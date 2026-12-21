/* ds-blocks.js — DSBlocks: единый реестр и загрузчик молекул и организмов дизайн-системы.

   Что делает:
     • хранит описания сущностей (manifest.js) — базовые и продуктовые разновидности;
     • по списку id подгружает манифесты, зависимости и родительскую базовую сущность;
     • подключает ресурсы блоков (css + js) в правильном порядке: зависимости → родитель → блок;
     • не дублирует ресурсы, уже подключённые на странице (вручную или другим блоком);
     • перехватывает отсутствующие зависимости и циклы — сообщает в DSBlocks.errors(), не падая;
     • работает по file:// — только классические <script src> и <link rel="stylesheet">,
       без fetch / XHR / ES-модулей / сборщиков.

   Манифест блока (manifest.js в папке блока) вызывает DSBlocks.register({ ... }).
   Формат и правила — docs/ds-blocks.md (канон архитектуры — docs/blocks-architecture.md).

   Публичный API — window.DSBlocks:
     register(def) / define(def)     зарегистрировать описание блока
     get(id) / has(id) / list()      реестр
     config(id) / configFor(el, id)  итоговые настройки: база ← переопределения разновидности
     catalog()                       снимок для будущего blocks/catalog.json
     load(ids, opts)                 загрузить блоки: opts { app, root, onDone, onError }
     resolve(ids)                    порядок загрузки по уже зарегистрированным манифестам
     errors() / status(id)           диагностика и статусы
     parseId(id) / folderFor(id) / manifestPathFor(id)   разбор id и пути

   ID блока: <molecules|organisms>.<область>.<имя>, например molecules.documents.journal-header.
   Путь манифеста выводится из id: molecules/documents/journal-header/manifest.js. */
(function (global) {
  'use strict';

  if (global.DSBlocks && global.DSBlocks.__impl === 'ds-blocks') return;

  var VERSION = '1.0.0';
  var LEVELS = ['molecules', 'organisms'];
  var LEVEL_NAMES = { molecules: 'molecule', organisms: 'organism' };
  var ID_PART = /^[a-z0-9][a-z0-9-]*$/;

  /* ── База (папка Design-System) — по адресу самого скрипта ───────────────── */
  var BASE = (function () {
    var cs = document.currentScript;
    if (!cs) {
      var ss = document.getElementsByTagName('script');
      for (var i = ss.length - 1; i >= 0; i--) {
        if (/ds-blocks\.js/.test(ss[i].src || '')) { cs = ss[i]; break; }
      }
    }
    return (cs && cs.src) ? cs.src.replace(/ds-blocks\.js.*$/, '') : '';
  })();

  var hasOwn = Object.prototype.hasOwnProperty;

  /* ── Состояние ──────────────────────────────────────────────────────────── */
  var registry = {};          /* id -> нормализованное описание блока */
  var diagnostics = [];       /* [{ code, message, block, ... }] */
  var statuses = {};          /* id -> 'loaded' | 'error' | 'failed' | 'missing' */
  var manifestCache = {};     /* url -> true|false (файл манифеста найден / нет) */
  var manifestState = {};     /* url -> 'loading' (идёт загрузка) */
  var manifestWaiters = {};   /* url -> [function(ok)] — ждут ту же загрузку */
  var addedCss = {};          /* rel-путь -> true (уже добавлен этим загрузчиком) */
  var addedJs = {};           /* rel-путь -> true */
  var loadQueue = [];
  var loadingNow = false;

  /* ── Утилиты ────────────────────────────────────────────────────────────── */
  function isArr(v) { return Object.prototype.toString.call(v) === '[object Array]'; }
  function isObj(v) { return !!v && typeof v === 'object' && !isArr(v); }
  function toArray(v) {
    if (v === null || v === undefined || v === '') return [];
    return isArr(v) ? v.slice() : [v];
  }
  function trim(s) { return String(s === null || s === undefined ? '' : s).replace(/^\s+|\s+$/g, ''); }

  function clone(v) {
    if (isArr(v)) {
      var a = [];
      for (var i = 0; i < v.length; i++) a.push(clone(v[i]));
      return a;
    }
    if (isObj(v)) {
      var o = {};
      for (var k in v) if (hasOwn.call(v, k)) o[k] = clone(v[k]);
      return o;
    }
    return v;
  }

  function deepMerge(target, source) {
    for (var k in source) {
      if (!hasOwn.call(source, k)) continue;
      if (isObj(source[k]) && isObj(target[k])) deepMerge(target[k], source[k]);
      else target[k] = clone(source[k]);
    }
    return target;
  }

  function diag(code, message, extra) {
    var d = { code: code, message: message };
    if (extra) for (var k in extra) if (hasOwn.call(extra, k)) d[k] = extra[k];
    diagnostics.push(d);
    if (global.console && global.console.warn) {
      global.console.warn('[DSBlocks] ' + code + ': ' + message);
    }
    return d;
  }

  function ensureSlash(url) {
    var s = String(url || '');
    return s && s.charAt(s.length - 1) !== '/' ? s + '/' : s;
  }

  /* ── ID и пути ──────────────────────────────────────────────────────────── */
  function parseId(id) {
    var parts = String(id || '').split('.');
    if (parts.length !== 3) return null;
    if (LEVELS.indexOf(parts[0]) === -1) return null;
    if (!ID_PART.test(parts[1]) || !ID_PART.test(parts[2])) return null;
    return { levelKey: parts[0], scope: parts[1], name: parts[2] };
  }
  function folderFor(id) {
    var p = parseId(id);
    return p ? p.levelKey + '/' + p.scope + '/' + p.name + '/' : null;
  }
  function manifestPathFor(id) {
    var f = folderFor(id);
    return f ? f + 'manifest.js' : null;
  }

  /* ── Реестр: регистрация манифеста ──────────────────────────────────────── */
  function normalize(def) {
    var id = trim(def.id);
    var p = parseId(id);
    return {
      id: id,
      title: def.title || id,
      description: def.description || '',
      level: def.level || (p ? LEVEL_NAMES[p.levelKey] : ''),
      scope: def.scope || (p ? p.scope : ''),
      parent: def.parent || null,
      deps: toArray(def.deps),
      version: String(def.version || '0.0.0'),
      resources: {
        css: toArray(def.resources && def.resources.css),
        js: toArray(def.resources && def.resources.js),
        assets: toArray(def.resources && def.resources.assets)
      },
      settings: isObj(def.settings) ? clone(def.settings) : {},
      keywords: toArray(def.keywords),
      platforms: def.platforms ? toArray(def.platforms) : ['desktop'],
      demo: def.demo || null,
      guide: def.guide || null,
      forAi: def.forAi || null,
      path: folderFor(id) || ''
    };
  }

  function validate(d) {
    var p = parseId(d.id);
    if (!p) return 'некорректный id «' + d.id + '»: нужен формат <molecules|organisms>.<область>.<имя>';
    if (d.level !== LEVEL_NAMES[p.levelKey]) {
      return 'level="' + d.level + '" не совпадает с id «' + d.id + '» (ожидается ' + LEVEL_NAMES[p.levelKey] + ')';
    }
    if (d.scope !== p.scope) {
      return 'scope="' + d.scope + '" не совпадает с id «' + d.id + '» (ожидается ' + p.scope + ')';
    }
    if (d.scope === 'base' && d.parent) {
      return 'базовая сущность «' + d.id + '» не может иметь parent';
    }
    if (d.scope !== 'base' && !d.parent) {
      return 'у разновидности «' + d.id + '» обязателен parent — базовая сущность';
    }
    if (d.parent) {
      var pp = parseId(d.parent);
      if (!pp) return 'некорректный parent «' + d.parent + '»';
      if (pp.levelKey !== p.levelKey) return 'parent «' + d.parent + '» другого уровня';
      if (pp.scope !== 'base') return 'parent «' + d.parent + '» должен быть базовой сущностью (scope base)';
      if (d.parent === d.id) return 'parent не может совпадать с id';
    }
    for (var i = 0; i < d.deps.length; i++) {
      if (!parseId(d.deps[i])) return 'некорректная зависимость «' + d.deps[i] + '»';
      if (d.deps[i] === d.id) return 'зависимость не может совпадать с самим блоком';
    }
    for (var j = 0; j < d.resources.css.length; j++) {
      if (typeof d.resources.css[j] !== 'string' || !d.resources.css[j]) return 'некорректный resources.css';
    }
    for (var k = 0; k < d.resources.js.length; k++) {
      if (typeof d.resources.js[k] !== 'string' || !d.resources.js[k]) return 'некорректный resources.js';
    }
    for (var p = 0; p < d.platforms.length; p++) {
      if (d.platforms[p] !== 'desktop' && d.platforms[p] !== 'mobile') return 'некорректная платформа «' + d.platforms[p] + '» (допустимо desktop, mobile)';
    }
    return null;
  }

  function register(def) {
    if (!isObj(def)) { diag('invalid-manifest', 'манифест должен быть объектом'); return null; }
    var d = normalize(def);
    var err = validate(d);
    if (err) { diag('invalid-manifest', err, { block: d.id || null }); return null; }
    var existing = registry[d.id];
    if (existing) {
      if (existing.version === d.version) return d.id;   /* повторная регистрация того же манифеста */
      diag('duplicate-id', 'блок «' + d.id + '» уже зарегистрирован (версия ' + existing.version + '); манифест версии ' + d.version + ' отклонён', { block: d.id });
      return existing.id;
    }
    registry[d.id] = d;
    return d.id;
  }

  /* ── Конфигурация: настройки базы ← переопределения разновидности ───────── */
  function config(id) {
    var d = registry[id];
    if (!d) return null;
    var out = {};
    if (d.parent && registry[d.parent]) deepMerge(out, clone(registry[d.parent].settings));
    deepMerge(out, clone(d.settings));
    return out;
  }

  function configFor(el, defaultId) {
    var node = el;
    while (node && node !== document) {
      if (node.getAttribute) {
        var id = node.getAttribute('data-ds-block');
        if (id) {
          var c = config(id);
          if (c) return c;
        }
      }
      node = node.parentNode;
    }
    return defaultId ? config(defaultId) : null;
  }

  /* ── Каталог (формат будущего blocks/catalog.json) ──────────────────────── */
  function catalog() {
    var ids = Object.keys(registry).sort();
    var blocks = [];
    for (var i = 0; i < ids.length; i++) {
      var d = registry[ids[i]];
      blocks.push({
        id: d.id,
        title: d.title,
        description: d.description,
        level: d.level,
        scope: d.scope,
        app: d.scope === 'base' ? null : d.scope,
        parent: d.parent,
        deps: d.deps.slice(),
        version: d.version,
        path: d.path,
        manifest: d.path + 'manifest.js',
        resources: clone(d.resources),
        keywords: d.keywords.slice(),
        platforms: d.platforms.slice(),
        demo: d.demo ? (d.demo.indexOf('/') === -1 ? d.path + d.demo : d.demo) : null,
        guide: d.guide ? (d.guide.indexOf('/') === -1 ? d.path + d.guide : d.guide) : null,
        forAi: d.forAi ? (d.forAi.indexOf('/') === -1 ? d.path + d.forAi : d.forAi) : null,
        readme: d.path + 'readme.md',
        config: config(d.id)
      });
    }
    return { schemaVersion: 1, generator: 'DSBlocks', blocks: blocks };
  }

  /* ── Разрешение порядка загрузки (зависимости → родитель → блок) ─────────── */
  function resolveOrder(ids) {
    var order = [];
    var color = {};      /* 1 — в стеке, 2 — обработан */
    var failed = {};
    var failedList = [];
    var stack = [];
    var errStart = diagnostics.length;

    function fail(id) {
      if (!failed[id]) { failed[id] = true; failedList.push(id); }
    }

    function visit(id, owner) {
      if (!registry[id]) {
        if (owner) diag('dependency-missing', 'у блока «' + owner + '» не найдена зависимость «' + id + '»', { block: owner, dep: id });
        return false;
      }
      if (failed[id]) return false;
      if (color[id] === 2) return true;
      if (color[id] === 1) {
        var idx = stack.indexOf(id);
        var cycle = stack.slice(idx).concat(id);
        diag('cycle', 'циклическая зависимость: ' + cycle.join(' → '), { block: id, cycle: cycle });
        for (var c = idx; c < stack.length; c++) fail(stack[c]);
        return false;
      }
      var d = registry[id];
      if (d.scope !== 'base' && !d.parent) {
        diag('variant-without-parent', 'блок «' + id + '» области «' + d.scope + '» должен указывать parent — базовую сущность', { block: id });
        fail(id);
        return false;
      }
      if (d.parent) {
        var pd = registry[d.parent];
        if (pd && (pd.scope !== 'base' || pd.parent)) {
          diag('parent-not-base', 'блок «' + id + '»: родитель «' + d.parent + '» не является базовой сущностью (допустим один уровень: base → разновидность)', { block: id, parent: d.parent });
          fail(id);
          return false;
        }
      }
      color[id] = 1;
      stack.push(id);
      var ok = true;
      if (d.parent) { if (!visit(d.parent, id)) ok = false; }
      for (var i = 0; i < d.deps.length; i++) {
        if (!visit(d.deps[i], id)) ok = false;
      }
      stack.pop();
      color[id] = 2;
      if (!ok) { fail(id); return false; }
      order.push(id);
      return true;
    }

    for (var n = 0; n < ids.length; n++) visit(ids[n], null);
    return { order: order, failed: failedList, errors: diagnostics.slice(errStart) };
  }

  /* ── Загрузка манифестов и ресурсов ────────────────────────────────────── */
  function hasResourceCss(rel) {
    var ls = document.querySelectorAll('link[href]');
    for (var i = 0; i < ls.length; i++) {
      if ((ls[i].getAttribute('href') || '').indexOf(rel) >= 0) return true;
    }
    return false;
  }
  function hasResourceJs(rel) {
    var ss = document.getElementsByTagName('script');
    for (var i = 0; i < ss.length; i++) {
      if ((ss[i].getAttribute('src') || '').indexOf(rel) >= 0) return true;
    }
    return false;
  }
  function versionQuery(v) {
    return v && v !== '0.0.0' ? '?v=' + encodeURIComponent(v) : '';
  }
  function insertCss(link) {
    var head = document.head || document.documentElement;
    var ref = (global.DSConnect && global.DSConnect.headRef && global.DSConnect.headRef.parentNode === head)
      ? global.DSConnect.headRef : null;
    head.insertBefore(link, ref);   /* ref === null → в конец head */
  }

  function normalizeRequestList(ids) {
    var list = isArr(ids) ? ids : String(ids === null || ids === undefined ? '' : ids).split(',');
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var s = trim(list[i]);
      if (s) out.push(s);
    }
    return out;
  }

  /* Кандидаты id для запроса: полный id — как есть; короткий (molecules.<имя> или <имя>)
     разворачивается в разновидность приложения (data-app) → базовую сущность. */
  function candidatesFor(raw, app) {
    var s = trim(raw);
    if (!s) return [];
    if (parseId(s)) return [s];
    var parts = s.split('.');
    var levelKey, name;
    if (parts.length === 2 && LEVELS.indexOf(parts[0]) !== -1) { levelKey = parts[0]; name = parts[1]; }
    else if (parts.length === 1) { levelKey = 'molecules'; name = parts[0]; }
    else return [];
    if (!ID_PART.test(name)) return [];
    var out = [];
    if (app && app !== 'base') out.push(levelKey + '.' + app + '.' + name);
    var baseId = levelKey + '.base.' + name;
    if (out.indexOf(baseId) === -1) out.push(baseId);
    return out;
  }

  /* Загружает манифест по первому существующему кандидату id. Один и тот же URL
     (например, id запрошен и коротко, и полностью) грузится один раз: ждущие
     получают результат общей загрузки. */
  function probeManifest(candidates, root, cb) {
    var i = 0;
    function next() {
      if (i >= candidates.length) { cb(null); return; }
      var id = candidates[i++];
      var path = manifestPathFor(id);
      if (!path) { next(); return; }
      var url = root + path;

      function handle(ok) {
        if (ok && registry[id]) { cb(id); return; }
        if (ok) {
          diag('manifest-id-mismatch', 'манифест «' + path + '» загрузился, но не зарегистрировал блок «' + id + '»', { block: id, path: path });
        }
        next();
      }

      if (manifestCache[url] === true) { handle(true); return; }
      if (manifestCache[url] === false) { handle(false); return; }
      if (manifestState[url] === 'loading') {
        if (!manifestWaiters[url]) manifestWaiters[url] = [];
        manifestWaiters[url].push(handle);
        return;
      }

      manifestState[url] = 'loading';
      manifestWaiters[url] = [handle];
      var s = document.createElement('script');
      s.src = url;
      s.async = false;
      s.setAttribute('data-ds-block-manifest', id);
      var finished = false;
      function flush(ok) {
        if (finished) return;
        finished = true;
        manifestState[url] = 'done';
        manifestCache[url] = ok;
        var ws = manifestWaiters[url] || [];
        manifestWaiters[url] = [];
        for (var w = 0; w < ws.length; w++) ws[w](ok);
      }
      s.onload = function () { flush(true); };
      s.onerror = function () { flush(false); };
      (document.head || document.documentElement).appendChild(s);
    }
    next();
  }

  /* Подгружает манифесты запрошенных id и рекурсивно — их parent / deps. */
  function collectClosure(candidateLists, root, cb) {
    var requestedIds = [];
    var missing = [];
    var pendingReq = candidateLists.length;
    var probed = {};      /* id, для которого уже пробовали загрузить манифест */
    var closureIds = [];  /* успешно загруженные зависимости/родители */

    if (!pendingReq) { cb({ requested: [], refs: [], missing: [] }); return; }

    function onRequest(cands, idx) {
      return function (id) {
        requestedIds[idx] = id || null;
        if (!id) {
          missing.push(cands);
          diag('manifest-missing', 'манифест блока не найден: ' + cands.join(' | '), { block: cands[cands.length - 1] || null, candidates: cands.slice() });
        }
        if (--pendingReq === 0) expand();
      };
    }
    for (var i = 0; i < candidateLists.length; i++) probeManifest(candidateLists[i], root, onRequest(candidateLists[i], i));

    function expand() {
      var seen = {};
      var queue = [];
      var toLoad = [];
      var i;
      for (i = 0; i < requestedIds.length; i++) if (requestedIds[i]) queue.push(requestedIds[i]);
      for (i = 0; i < closureIds.length; i++) queue.push(closureIds[i]);

      while (queue.length) {
        var id = queue.pop();
        if (seen[id]) continue;
        seen[id] = true;
        var d = registry[id];
        if (!d) continue;
        var refs = [];
        if (d.parent) refs.push(d.parent);
        for (i = 0; i < d.deps.length; i++) refs.push(d.deps[i]);
        for (i = 0; i < refs.length; i++) {
          var ref = refs[i];
          if (registry[ref]) { if (!seen[ref]) queue.push(ref); continue; }
          if (probed[ref]) continue;
          probed[ref] = true;
          toLoad.push(ref);
        }
      }

      if (!toLoad.length) { cb({ requested: requestedIds, refs: closureIds, missing: missing }); return; }
      var pending = toLoad.length;
      for (var t = 0; t < toLoad.length; t++) {
        (function (ref) {
          probeManifest([ref], root, function (id) {
            if (id) closureIds.push(id);
            if (--pending === 0) expand();
          });
        })(toLoad[t]);
      }
    }
  }

  /* Подключает CSS и JS блоков в порядке order (зависимости → родитель → блок).
     JS вставляются с async=false — браузер исполняет их в порядке вставки. */
  function loadResources(order, root, cb) {
    var pending = 0;
    var finished = false;
    var errorBlocks = {};

    function finish() {
      if (finished) return;
      finished = true;
      cb(errorBlocks);
    }
    function tick() { if (--pending <= 0) finish(); }

    if (!order.length) { finish(); return; }

    for (var i = 0; i < order.length; i++) {
      var id = order[i];
      var d = registry[id];
      if (!d) continue;

      for (var c = 0; c < d.resources.css.length; c++) {
        var relCss = d.path + d.resources.css[c];
        if (addedCss[relCss] || hasResourceCss(relCss)) continue;
        addedCss[relCss] = true;
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = root + relCss + versionQuery(d.version);
        link.setAttribute('data-ds-block-css', id);
        pending++;
        (function (bid, rel, el) {
          el.addEventListener('load', tick);
          el.addEventListener('error', function () {
            errorBlocks[bid] = true;
            diag('resource-missing', 'не загрузился CSS «' + rel + '» блока «' + bid + '»', { block: bid, resource: rel });
            tick();
          });
        })(id, relCss, link);
        insertCss(link);
      }

      for (var j = 0; j < d.resources.js.length; j++) {
        var relJs = d.path + d.resources.js[j];
        if (addedJs[relJs] || hasResourceJs(relJs)) continue;
        addedJs[relJs] = true;
        var script = document.createElement('script');
        script.src = root + relJs + versionQuery(d.version);
        script.async = false;
        script.setAttribute('data-ds-block-js', id);
        pending++;
        (function (bid, rel, el) {
          el.addEventListener('load', tick);
          el.addEventListener('error', function () {
            errorBlocks[bid] = true;
            diag('resource-missing', 'не загрузился JS «' + rel + '» блока «' + bid + '»', { block: bid, resource: rel });
            tick();
          });
        })(id, relJs, script);
        (document.body || document.head || document.documentElement).appendChild(script);
      }
    }

    if (pending === 0) finish();
  }

  function runLoad(idsInput, opts, done) {
    opts = opts || {};
    var rawList = normalizeRequestList(idsInput);
    var app = opts.app !== undefined ? opts.app : (api.app || null);
    if (opts.app !== undefined) api.app = opts.app;
    var root = ensureSlash(opts.root || BASE);
    var errStart = diagnostics.length;

    var candidateLists = [];
    var validRaw = [];
    var invalid = [];
    for (var i = 0; i < rawList.length; i++) {
      var cands = candidatesFor(rawList[i], app);
      if (cands.length) { candidateLists.push(cands); validRaw.push(rawList[i]); }
      else {
        invalid.push(rawList[i]);
        diag('invalid-id', 'некорректный id блока «' + rawList[i] + '»', { block: rawList[i] });
      }
    }

    collectClosure(candidateLists, root, function (closure) {
      for (var c = 0; c < candidateLists.length; c++) {
        var chosen = closure.requested[c];
        var cands = candidateLists[c];
        if (chosen && cands.length > 1 && chosen === cands[cands.length - 1]) {
          diag('base-fallback', 'для короткого id «' + validRaw[c] + '» не найден вариант приложения, загружена база «' + chosen + '»', { block: chosen, app: app, candidates: cands.slice() });
        }
      }
      var resolved = [];
      for (var k = 0; k < closure.requested.length; k++) {
        if (closure.requested[k]) resolved.push(closure.requested[k]);
      }
      var res = resolveOrder(resolved);
      loadResources(res.order, root, function (errorBlocks) {
        for (var a = 0; a < res.order.length; a++) {
          statuses[res.order[a]] = errorBlocks[res.order[a]] ? 'error' : 'loaded';
        }
        for (var b = 0; b < res.failed.length; b++) statuses[res.failed[b]] = 'failed';
        var missingIds = [];
        for (var m = 0; m < closure.missing.length; m++) {
          var last = closure.missing[m][closure.missing[m].length - 1];
          if (last) { statuses[last] = 'missing'; missingIds.push(last); }
        }
        var result = {
          requested: rawList.slice(),
          order: res.order.slice(),
          blocks: res.order.slice(),
          failed: res.failed.slice(),
          missing: missingIds,
          invalid: invalid.slice(),
          errors: diagnostics.slice(errStart)
        };
        if (global.DSConnect) {
          global.DSConnect.blocks = result.order.slice();
          global.DSConnect.blockErrors = result.errors.slice();
        }
        try {
          document.dispatchEvent(new CustomEvent('dsblocks:ready', { detail: result }));
        } catch (e) { /* окружение без CustomEvent — молча пропускаем событие */ }
        api._lastResult = result;
        done(result);
      });
    });
  }

  function drainQueue() {
    var job = loadQueue.shift();
    if (!job) { loadingNow = false; return; }
    loadingNow = true;
    runLoad(job.ids, job.opts, function (result) {
      try {
        if (typeof job.opts.onDone === 'function') job.opts.onDone(result);
      } catch (e) {
        if (global.console && global.console.warn) global.console.warn('[DSBlocks] onDone: ' + (e && e.message));
      }
      if (result.errors.length && typeof job.opts.onError === 'function') {
        try { job.opts.onError(result.errors); } catch (e2) { /* ошибка обработчика не должна ронять очередь */ }
      }
      drainQueue();
    });
  }

  function load(ids, opts) {
    loadQueue.push({ ids: ids, opts: opts || {} });
    if (!loadingNow) drainQueue();
  }

  /* Синхронный порядок загрузки по уже зарегистрированным манифестам (для инструментов/тестов). */
  function resolve(ids) {
    var raw = normalizeRequestList(ids);
    var known = [];
    for (var i = 0; i < raw.length; i++) {
      if (registry[raw[i]]) known.push(raw[i]);
    }
    var res = resolveOrder(known);
    return { order: res.order, failed: res.failed, errors: res.errors };
  }

  /* ── Публичный API ──────────────────────────────────────────────────────── */
  var api = {
    __impl: 'ds-blocks',
    version: VERSION,
    base: BASE,
    app: null,
    register: register,
    define: register,
    get: function (id) { return registry[id] || null; },
    has: function (id) { return !!registry[id]; },
    list: function () { return Object.keys(registry); },
    config: config,
    configFor: configFor,
    catalog: catalog,
    load: load,
    resolve: resolve,
    errors: function () { return diagnostics.slice(); },
    status: function (id) { return statuses[id] || null; },
    parseId: parseId,
    folderFor: folderFor,
    manifestPathFor: manifestPathFor,
    _lastResult: null
  };

  global.DSBlocks = api;
})(window);
