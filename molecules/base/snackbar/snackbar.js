/* snackbar — базовая молекула DSBlocks: всплывающее сообщение внизу экрана (Snackbar ДС).
   Единственный источник HTML, CSS и поведения: molecules/base/snackbar/.
   Контракт (docs/blocks-architecture.md, раздел 12):
     • разметку строит Snackbar.render(host, config) / mount / update;
     • страница задаёт пустой хост [data-ds-block="molecules.base.snackbar"] и параметры data-sb-*;
     • показ/скрытие — Snackbar.show(host, config) / hide(host); расширение — Settings → Hooks.
   Режимы: single — короткое сообщение результата; complex — ход операции: описание, полоса
   прогресса, вращающаяся иконка. Иконка меняется на лету (autorenew ↔ check_circle).
   Публичный API: window.Snackbar
     render/mount/update(host, config), show(host, config), hide(host, reason), isOpen(host),
     setProgress(host, percent, text), setTitle(host, text), setDescription(host, text),
     setIcon(host, name, spin), getConfig(host).
   События (bubbles): snackbar-show {kind,title,blockId}, snackbar-hide {reason,blockId}. */
(function () {
  'use strict';

  if (window.Snackbar && window.Snackbar.__impl === 'snackbar') return;

  var IMPL = 'snackbar';
  var BASE_ID = 'molecules.base.snackbar';
  var hasOwn = Object.prototype.hasOwnProperty;
  var U = window.DSBlockUtil;
  if (!U) throw new Error('snackbar: DSBlockUtil не загружен');
  var esc = U.esc, clone = U.clone, merge = U.merge, toList = U.toList, isEl = U.isEl;

  function baseConfig() { return U.config(BASE_ID); }
  function normKind(v) { return v === 'complex' ? 'complex' : 'single'; }
  /* Статус сообщения — по гайду Snackbar ДС иконка слева показывает характер сообщения:
     успех (check_circle), ошибка (error), предупреждение (warning), информация (info).
     status необязателен; явная иконка (icon) важнее статуса. */
  var STATUS_ICON = { success: 'check_circle', error: 'error', warning: 'warning', info: 'info' };
  function normStatus(v) { return STATUS_ICON[v] ? String(v) : ''; }
  function normIcon(kind, icon, status) {
    if (icon !== undefined && icon !== null && icon !== '') return String(icon);
    if (status && STATUS_ICON[status]) return STATUS_ICON[status];
    return kind === 'complex' ? 'autorenew' : 'check_circle';
  }
  function normProgress(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = Number(v);
    if (!isFinite(n)) return null;
    return Math.max(0, Math.min(100, n));
  }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    var rawObj = raw && typeof raw === 'object' ? raw : {};
    cfg = merge(cfg, rawObj);
    cfg.kind = normKind(cfg.kind);
    cfg.theme = cfg.theme === 'light' ? 'light' : 'dark';
    cfg.status = normStatus(cfg.status);
    cfg.title = cfg.title === null || cfg.title === undefined ? '' : String(cfg.title);
    cfg.description = cfg.description === null || cfg.description === undefined ? '' : String(cfg.description);
    if (!cfg.ids || typeof cfg.ids !== 'object') cfg.ids = {};
    if (cfg.duration === undefined || cfg.duration === null || cfg.duration === '') cfg.duration = 5000;
    cfg.duration = Math.max(0, Number(cfg.duration) || 0);
    cfg.pauseOnHover = cfg.pauseOnHover !== false;
    cfg.progress = normProgress(cfg.progress);
    /* иконка: явный icon важнее статуса; в дефолтах манифеста icon задан всегда, поэтому берём
       его только когда он действительно передан (raw.icon) — иначе иконку выбирает статус */
    var explicitIcon = rawObj.icon !== undefined && rawObj.icon !== null && rawObj.icon !== '' ? cfg.icon : '';
    cfg.icon = normIcon(cfg.kind, explicitIcon, cfg.status);
    cfg.spin = cfg.spin === undefined ? cfg.kind === 'complex' : !!cfg.spin;
    cfg.open = !!cfg.open;
    return cfg;
  }

  function blockId(host) { return host.getAttribute('data-ds-block') || BASE_ID; }
  function emit(host, name, detail) { return U.emit(host, name, detail || {}, blockId(host)); }
  function idAttr(ids, key) { return ids[key] ? ' id="' + esc(ids[key]) + '"' : ''; }

  function template(cfg) {
    var ids = cfg.ids || {};
    return '<div class="sb' + (cfg.open ? ' is-open' : '') + '" data-sb-root role="status" aria-live="polite"'
      + (cfg.status ? ' data-sb-status="' + esc(cfg.status) + '"' : '') + '>' +
      '<div class="ds-snackbar sb__box ds-snackbar--' + cfg.kind + ' ds-snackbar--' + cfg.theme + '" data-sb-box' + idAttr(ids, 'box') + '>' +
        '<div class="ds-snackbar__body">' +
          '<span class="ds-snackbar__icon"><span class="ds-icon-size ds-icon-size--5x">' +
            '<span class="material-icons" aria-hidden="true" data-sb-icon' + idAttr(ids, 'icon') + '>' + esc(cfg.icon) + '</span>' +
          '</span></span>' +
          '<div class="ds-snackbar__content sb__col">' +
            '<span class="ds-snackbar__label" data-sb-title' + idAttr(ids, 'title') + '></span>' +
            '<span class="sb__desc" data-sb-desc' + idAttr(ids, 'description') + ' hidden></span>' +
          '</div>' +
        '</div>' +
        '<div class="ds-snackbar__progress" data-sb-progress' + idAttr(ids, 'progress') + ' hidden></div>' +
      '</div>' +
    '</div>';
  }

  function setIcon(host, name, spin) {
    var cfg = host.__sbConfig;
    var icon = host.querySelector('[data-sb-icon]');
    if (!cfg || !icon) return null;
    if (name !== undefined && name !== null && name !== '') cfg.icon = String(name);
    if (spin !== undefined) cfg.spin = !!spin;
    icon.textContent = cfg.icon;
    if (window.DSIcons && typeof window.DSIcons.apply === 'function') window.DSIcons.apply(icon);
    icon.classList.toggle('sb__spin', !!cfg.spin);
    return icon;
  }

  function sync(host) {
    var cfg = host.__sbConfig;
    var root = host.querySelector('[data-sb-root]');
    if (!root) return;
    var box = root.querySelector('[data-sb-box]');
    if (box) box.className = 'ds-snackbar sb__box ds-snackbar--' + cfg.kind + ' ds-snackbar--' + cfg.theme;
    /* статус — для подкраски иконки цветами Element-left из Snackbar ДС */
    if (cfg.status) root.setAttribute('data-sb-status', cfg.status);
    else root.removeAttribute('data-sb-status');
    var title = root.querySelector('[data-sb-title]');
    if (title) title.textContent = cfg.title;
    var desc = root.querySelector('[data-sb-desc]');
    if (desc) {
      var hasDesc = cfg.kind === 'complex' && cfg.description !== '';
      desc.hidden = !hasDesc;
      desc.textContent = hasDesc ? cfg.description : '';
    }
    var bar = root.querySelector('[data-sb-progress]');
    if (bar) {
      var hasBar = cfg.kind === 'complex' && cfg.progress !== null;
      bar.hidden = !hasBar;
      bar.style.width = hasBar ? cfg.progress + '%' : '0';
    }
    setIcon(host, cfg.icon, cfg.spin);
    root.classList.toggle('is-open', !!cfg.open);
    /* is-open на хосте — совместимость со страницами/проверками, которые ищут открытый снекбар по хосту */
    host.classList.toggle('is-open', !!cfg.open);
  }

  function clearTimer(host) {
    if (host.__sbTimer) { clearTimeout(host.__sbTimer); host.__sbTimer = null; }
  }
  function scheduleHide(host) {
    clearTimer(host);
    var cfg = host.__sbConfig;
    if (!cfg || !cfg.open || !cfg.duration) return;
    host.__sbTimer = setTimeout(function () { host.__sbTimer = null; hide(host, 'timeout'); }, cfg.duration);
  }

  function idsKey(cfg) { return JSON.stringify(cfg.ids || {}); }

  function render(host, config) {
    if (!host) return null;
    clearTimer(host);
    var cfg = normalizeConfig(config);
    host.__sbConfig = cfg;
    host.__sbIdsKey = idsKey(cfg);
    host.innerHTML = template(cfg);
    host.setAttribute('data-sb-rendered', '1');
    host.classList.add('sb-host');
    var root = host.querySelector('[data-sb-root]');
    if (root) root.__sbHost = host;
    sync(host);
    if (cfg.open) scheduleHide(host);
    return cfg;
  }
  function mount(host, config) { return render(host, config); }
  function update(host, config) { return render(host, config); }

  /* show — показать сообщение: совмещает render (если хост ещё не отрисован или сменились ids)
     и обновление настроек уже отрисованного снекбара */
  function show(host, config) {
    if (!host) return null;
    config = config && typeof config === 'object' ? config : {};
    var cfg = normalizeConfig(merge(host.__sbConfig || {}, config));
    /* статус и иконка — из этого вызова: статус прошлого сообщения не подкрашивает новое
       (иначе после «success» спиннер хода операции стал бы зелёным) */
    cfg.status = config.status ? normStatus(String(config.status)) : '';
    /* иконка по умолчанию: статус сообщения (success/error/warning/info), иначе по режиму —
       complex «autorenew», single «check_circle» */
    if (!config.icon) cfg.icon = normIcon(cfg.kind, null, cfg.status);
    if (config.spin === undefined) cfg.spin = cfg.kind === 'complex';
    cfg.open = true;
    if (!host.__sbConfig || !host.querySelector('[data-sb-root]') || idsKey(cfg) !== host.__sbIdsKey) {
      var fresh = render(host, cfg);
      emit(host, 'snackbar-show', { kind: fresh.kind, title: fresh.title });
      return fresh;
    }
    host.__sbConfig = cfg;
    sync(host);
    scheduleHide(host);
    emit(host, 'snackbar-show', { kind: cfg.kind, title: cfg.title });
    return cfg;
  }

  function hide(host, reason) {
    if (!host || !host.__sbConfig) return null;
    var cfg = host.__sbConfig;
    clearTimer(host);
    var was = cfg.open;
    cfg.open = false;
    sync(host);
    if (was) emit(host, 'snackbar-hide', { reason: reason || 'api' });
    return cfg;
  }
  function isOpen(host) { return !!(host && host.__sbConfig && host.__sbConfig.open); }

  function setTitle(host, text) {
    if (!host || !host.__sbConfig) return null;
    host.__sbConfig.title = text === null || text === undefined ? '' : String(text);
    sync(host);
    return host.__sbConfig.title;
  }
  function setDescription(host, text) {
    if (!host || !host.__sbConfig) return null;
    host.__sbConfig.description = text === null || text === undefined ? '' : String(text);
    sync(host);
    return host.__sbConfig.description;
  }
  function setProgress(host, percent, text) {
    if (!host || !host.__sbConfig) return null;
    host.__sbConfig.progress = normProgress(percent);
    if (text !== undefined && text !== null) host.__sbConfig.description = String(text);
    sync(host);
    return host.__sbConfig.progress;
  }
  function getConfig(host) { return host && host.__sbConfig ? clone(host.__sbConfig) : null; }

  function readHostConfig(host) {
    var cfg = baseConfig();
    var raw = host.getAttribute('data-sb-config');
    if (raw) { try { var parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object') cfg = merge(cfg, parsed); } catch (e) { /* дефолты */ } }
    if (host.hasAttribute('data-sb-kind')) cfg.kind = host.getAttribute('data-sb-kind');
    if (host.hasAttribute('data-sb-theme')) cfg.theme = host.getAttribute('data-sb-theme');
    if (host.hasAttribute('data-sb-title')) cfg.title = host.getAttribute('data-sb-title');
    if (host.hasAttribute('data-sb-description')) cfg.description = host.getAttribute('data-sb-description');
    if (host.hasAttribute('data-sb-icon')) cfg.icon = host.getAttribute('data-sb-icon');
    if (host.hasAttribute('data-sb-status')) cfg.status = host.getAttribute('data-sb-status');
    if (host.hasAttribute('data-sb-progress')) cfg.progress = host.getAttribute('data-sb-progress');
    if (host.hasAttribute('data-sb-duration')) cfg.duration = host.getAttribute('data-sb-duration');
    if (host.hasAttribute('data-sb-open')) cfg.open = true;
    if (host.hasAttribute('data-sb-spin')) cfg.spin = !/^(off|false|0)$/.test(host.getAttribute('data-sb-spin'));
    return normalizeConfig(cfg);
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-sb-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-sb-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], readHostConfig(list[i]));
  }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('mouseover', function (e) {
      var t = e.target;
      var root = t && t.closest ? t.closest('[data-sb-root]') : null;
      if (!root) return;
      var host = root.__sbHost;
      if (!host || !host.__sbConfig || !host.__sbConfig.open || !host.__sbConfig.pauseOnHover) return;
      clearTimer(host);
    });
    document.addEventListener('mouseout', function (e) {
      var t = e.target;
      var root = t && t.closest ? t.closest('[data-sb-root]') : null;
      if (!root) return;
      var to = e.relatedTarget;
      if (to && root.contains(to)) return;
      var host = root.__sbHost;
      if (!host || !host.__sbConfig || !host.__sbConfig.open) return;
      scheduleHide(host);
    });
  }

  function init() { bind(); mountHosts(document); }

  window.Snackbar = {
    __impl: IMPL,
    id: BASE_ID,
    render: render,
    mount: mount,
    update: update,
    show: show,
    hide: hide,
    isOpen: isOpen,
    setTitle: setTitle,
    setDescription: setDescription,
    setProgress: setProgress,
    setIcon: setIcon,
    getConfig: getConfig
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
