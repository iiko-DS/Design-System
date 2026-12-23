/* Комментарии к странице ДС: выделил текст → «＋ Комментарий» → заметка.
   Подключение (одна строка на страницу):
     <script src="../../guide/comments.js" data-page="components-web/components/Button_DS/preview.html"></script>
   Необязательно: data-src="comments/<page>.comments.json" — подтянуть закоммиченные комментарии.
   Прототипы (ProtoApp-Draft): data-page="proto/<путь>" (от корня ProtoApp-Draft), data-state="1" —
   страница = файл + ?state=… (меняется вместе с экраном прототипа), data-bus / data-snapshot — своя шина
   и снимок истории, data-ns="proto" — отдельный ключ кэша снимка и очереди. Экран прототипа (страница
   заказчика) — без постоянной жёлтой подсветки: выделенный текст вспыхивает только при переходе к
   комментарию — клик по цитате в карточке или ссылка ?dscomment=<id> (с общей страницы комментариев);
   в карточке комментария только «Удалить». Иконка встаёт в шапку
   страницы: .g-topbar/.demo-bar (ДС), .dsr-bar (шапка страницы прототипа — панель ревью);
   если шапки нет — плавающая кнопка.
   Хранение: localStorage (моментально) + шина ntfy + снимок истории; экспорт/импорт JSON.
   Разметка страницы не меняется: UI в Shadow DOM, подсветка — CSS Custom Highlight API. */
(function () {
  'use strict';
  if (window.DSComments) return;

  var SCRIPT = document.currentScript;
  var PAGE_ATTR = (SCRIPT && SCRIPT.getAttribute('data-page')) || '';
  var PAGE_STATE = !!(SCRIPT && SCRIPT.getAttribute('data-state'));   /* прототип: page = файл + ?state=… */
  var PAGE_BASE = PAGE_ATTR || pageIdFromPath();
  var PAGE_ID = PAGE_STATE ? pageIdWithState(PAGE_BASE) : PAGE_BASE;
  var IS_PROTO = PAGE_ID.indexOf('proto/') === 0;   /* прототип ProtoApp-Draft: экран заказчика — без подсветки */
  var SRC = (SCRIPT && SCRIPT.getAttribute('data-src')) || '';
  var API = (SCRIPT && SCRIPT.getAttribute('data-api')) || '';
  var BUS_ATTR = (SCRIPT && SCRIPT.getAttribute('data-bus')) || '';
  var SNAP_ATTR = (SCRIPT && SCRIPT.getAttribute('data-snapshot')) || '';
  var NS = (SCRIPT && SCRIPT.getAttribute('data-ns')) || '';
  /* облако доступно и с локального диска (file://): снимок и шина по https с CORS */
  var LOCAL_ONLY = false;
  // адрес облачного хранилища по умолчанию: работает и при открытии страницы файлом
  var DEFAULT_API = 'https://ds-comments.iiko-ds-comments.workers.dev';
  var AUTHOR_KEY = 'ds-comments:author';
  var OPEN_HL = 'ds-comment-open';
  var DONE_HL = 'ds-comment-done';
  var FLASH_HL = 'ds-comment-flash-hl';   /* временная подсветка при переходе к элементу комментария */
  var MAX_QUOTE = 300;

  var state = { items: load(), ranges: {}, orphan: {}, openId: null };

  function pageIdFromPath() {
    var p = location.pathname.replace(/^\/+/, '');
    return p || 'index.html';
  }

  function pageIdWithState(base, stateOverride) {
    var st = stateOverride != null ? String(stateOverride) : '';
    if (stateOverride == null) {
      var m = String(location.search || '').match(/[?&]state=([^&]*)/);
      if (m && m[1]) { try { st = decodeURIComponent(m[1]); } catch (e) { st = m[1]; } }
    }
    return base + (st ? '?state=' + encodeURIComponent(st) : '');
  }

  function storeKey() {
    return 'ds-comments:v1:' + PAGE_ID;
  }

  function pageFileId(page) {
    return String(page || '').split('?')[0];
  }
  /* на прототипе комментарии принадлежат файлу целиком: экраны ?state=… — один и тот же прототип */
  function isSamePage(page) {
    if (!page) return false;
    return IS_PROTO ? pageFileId(page) === PAGE_BASE : page === PAGE_ID;
  }

  function load() {
    var items = [];
    function addAll(arr) {
      if (arr && !Array.isArray(arr) && Array.isArray(arr.comments)) arr = arr.comments;
      if (Array.isArray(arr)) arr.forEach(function (c) { if (c && c.id) items.push(c); });
    }
    try {
      if (IS_PROTO) {
        /* собираем локальные комментарии со всех экранов этого прототипа (старые ключи ?state=… тоже) */
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i) || '';
          if (k.indexOf('ds-comments:v1:') !== 0) continue;
          var p = k.slice('ds-comments:v1:'.length);
          if (pageFileId(p) !== PAGE_BASE) continue;
          try { addAll(JSON.parse(localStorage.getItem(k) || '[]')); } catch (e2) {}
        }
      } else {
        var raw = localStorage.getItem(storeKey());
        addAll(raw ? JSON.parse(raw) : []);
      }
      /* до перехода на общий модуль ДС прототипы хранили заметки в карте protoComments:v1 */
      if (PAGE_ID.indexOf('proto/') === 0) {
        var legacy = JSON.parse(localStorage.getItem('protoComments:v1') || 'null');
        if (legacy && typeof legacy === 'object') {
          Object.keys(legacy).forEach(function (k) {
            if (pageFileId(k) !== PAGE_BASE) return;
            var arr = legacy[k];
            if (!Array.isArray(arr)) return;
            arr.forEach(function (c) { if (c && c.id) { if (!c.page) c.page = k; items.push(c); } });
          });
        }
      }
    } catch (e) {}
    var byId = {};
    items.forEach(function (c) {
      if (!c || !c.id) return;
      if (!c.page) c.page = PAGE_ID;
      var cur = byId[c.id];
      if (!cur) { byId[c.id] = c; return; }
      var a = String(c.updatedAt || c.createdAt || ''), b = String(cur.updatedAt || cur.createdAt || '');
      if (a > b) byId[c.id] = c;
      else if (a === b && cur.synced !== true && c.synced === true) byId[c.id] = c;
    });
    return Object.keys(byId).map(function (k) { return byId[k]; });
  }

  function persist() {
    try { localStorage.setItem(storeKey(), JSON.stringify(state.items)); } catch (e) {}
  }

  /* удалённый комментарий убираем и из старых локальных ключей других экранов, чтобы не вернулся */
  function removeLocalComment(id) {
    if (!IS_PROTO) return;
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (k.indexOf('ds-comments:v1:proto/') !== 0) continue;
        if (pageFileId(k.slice('ds-comments:v1:'.length)) === PAGE_BASE) keys.push(k);
      }
      keys.forEach(function (k) {
        try {
          var arr = JSON.parse(localStorage.getItem(k) || '[]');
          if (!Array.isArray(arr)) return;
          var next = arr.filter(function (c) { return !c || c.id !== id; });
          if (next.length !== arr.length) localStorage.setItem(k, JSON.stringify(next));
        } catch (e2) {}
      });
    } catch (e) {}
  }

  function uid() {
    return 'c-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  /* ── общее облако: шина событий ntfy + снимок истории (components-web/comments/data.json) ──
     Работает из офисной сети и снаружи: событие {v:1, op:'put'|'del', …} уходит POST-ом в шину,
     живые обновления приходят по SSE …/sse?since=…, история — из снимка data.json (GitHub Pages),
     который раз в 5 минут собирает GitHub Action comments/sync.mjs. */

  var DEFAULT_BUS = 'https://ntfy.envs.net/iikods-ds-comments-7k2m9x4q';
  var BUS = '';
  var SNAPSHOT_URL = '';
  var cloud = {};
  var tombstones = {};
  var lastEventTime = 0;
  var seenEvents = {};
  var es = null;
  var snapFetching = false;
  var snapshotReady = false;
  var SNAP_KEY = 'ds-comments:snap:v1' + (NS ? ':' + NS : '');
  var OUTBOX_KEY = 'ds-comments:out:v1' + (NS ? ':' + NS : '');
  var NET_TIMEOUT = 12000;
  var sending = {};
  var busBlockUntil = 0;
  var retryTimer = null;
  var liveTimer = null;
  var liveDelay = 15000;
  var liveBlockUntil = 0;

  function fetchTimeout(url, opts, ms) {
    opts = opts || {};
    if (typeof AbortController === 'undefined') return fetch(url, opts);
    var ctrl = new AbortController();
    var timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, ms || NET_TIMEOUT);
    opts.signal = ctrl.signal;
    return fetch(url, opts).then(function (r) { clearTimeout(timer); return r; },
      function (e) { clearTimeout(timer); throw e; });
  }

  function readOutbox() {
    try { var a = JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function writeOutbox(a) {
    try { if (a && a.length) localStorage.setItem(OUTBOX_KEY, JSON.stringify(a)); else localStorage.removeItem(OUTBOX_KEY); } catch (e) {}
  }
  function queueEvent(ev) {
    var a = readOutbox();
    a.push(ev);
    if (a.length > 200) a = a.slice(-200);
    writeOutbox(a);
  }
  function busPublish(ev, force) {
    if (!BUS) return Promise.resolve(false);
    if (!force && Date.now() < busBlockUntil) return Promise.resolve(false);
    return fetchTimeout(BUS, {
      method: 'POST',
      headers: { 'content-type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(ev),
      keepalive: true
    }, 20000).then(function (r) {
      if (r.ok) {
        busBlockUntil = 0;
        if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
        return true;
      }
      /* 429 — лимит запросов публичной шины: выдерживаем паузу, чтобы не долбить её и не копить дубли */
      busBlockUntil = Date.now() + (r.status === 429 ? 60000 : r.status >= 500 ? 20000 : 30000);
      scheduleSyncRetry();
      return false;
    }, function () {
      busBlockUntil = Date.now() + 15000;
      scheduleSyncRetry();
      return false;
    });
  }
  /* после паузы сами повторяем отправку, не дожидаясь следующего тика и без F5 */
  function scheduleSyncRetry() {
    if (retryTimer) clearTimeout(retryTimer);
    retryTimer = setTimeout(function () {
      retryTimer = null;
      if (!BUS || LOCAL_ONLY) return;
      syncPending();
      flushOutbox();
    }, Math.max(1000, busBlockUntil - Date.now() + 500));
  }
  function flushOutbox(force) {
    var list = readOutbox();
    if (!list.length || !BUS) return Promise.resolve(false);
    if (!force && Date.now() < busBlockUntil) return Promise.resolve(false);
    var changed = false;
    return list.reduce(function (p, ev) {
      return p.then(function () {
        return busPublish(ev, force).then(function (ok) {
          if (!ok) return;
          changed = true;
          var rest = readOutbox();
          var s = JSON.stringify(ev);
          for (var i = 0; i < rest.length; i++) { if (JSON.stringify(rest[i]) === s) { rest.splice(i, 1); break; } }
          writeOutbox(rest);
        });
      });
    }, Promise.resolve()).then(function () { return changed; });
  }
  function isTombstoned(id, c) {
    var ts = tombstones[id];
    if (!ts) return false;
    if (!c) return true;
    return String(ts) >= String(c.updatedAt || c.createdAt || '');
  }
  function busEventFor(c) {
    var p = {};
    Object.keys(c).forEach(function (k) { if (k !== 'synced' && k !== 'syncError') p[k] = c[k]; });
    if (!p.page) p.page = PAGE_ID;
    if (!p.updatedAt) p.updatedAt = p.createdAt || new Date().toISOString();
    var ev = { v: 1, op: 'put', c: p };
    /* ntfy принимает сообщение до 4 КБ: большие скриншоты в шину не влезают — шлём комментарий без них */
    if (p.shots && p.shots.length && JSON.stringify(ev).length > 3900) {
      delete p.shots;
      p.shotsDropped = true;
      ev = { v: 1, op: 'put', c: p };
    }
    if (JSON.stringify(ev).length > 3900) {
      p.body = String(p.body || '').slice(0, 2800) + '…';
    }
    return ev;
  }
  function saveSnap() {
    try {
      localStorage.setItem(SNAP_KEY, JSON.stringify({
        v: 1, at: Date.now(), lastEventTime: lastEventTime, deleted: tombstones,
        comments: Object.keys(cloud).map(function (k) { return cloud[k]; })
      }));
    } catch (e) {}
  }
  function readCachedSnap() {
    try { return JSON.parse(localStorage.getItem(SNAP_KEY) || 'null'); } catch (e) { return null; }
  }
  function applySnapshot(snap) {
    if (!snap) return;
    var arr = Array.isArray(snap) ? snap : snap.comments;
    if (Array.isArray(arr)) {
      arr.forEach(function (c) {
        if (!c || !c.id) return;
        if (isTombstoned(c.id, c)) return;
        var cur = cloud[c.id];
        if (cur && String(cur.updatedAt || cur.createdAt || '') > String(c.updatedAt || c.createdAt || '')) return;
        cloud[c.id] = c;
      });
    }
    if (snap && snap.deleted && typeof snap.deleted === 'object') {
      Object.keys(snap.deleted).forEach(function (id) {
        if (!tombstones[id] || String(snap.deleted[id]) > String(tombstones[id])) tombstones[id] = snap.deleted[id];
        if (cloud[id] && isTombstoned(id, cloud[id])) delete cloud[id];
      });
    }
    if (snap && snap.lastEventTime && snap.lastEventTime > lastEventTime) lastEventTime = snap.lastEventTime;
  }
  function mergeCloud() {
    var byId = {};
    state.items.forEach(function (c) { if (c && c.id) byId[c.id] = c; });
    Object.keys(cloud).forEach(function (id) {
      var c = cloud[id];
      if (!c || !isSamePage(c.page) || isTombstoned(id, c)) return;
      var cur = byId[id];
      var cTs = String(c.updatedAt || c.createdAt || '');
      var curTs = cur ? String(cur.updatedAt || cur.createdAt || '') : '';
      /* локальная версия новее облачной — она важнее; если в облаке та же или новее (отправка дошла,
         ответ потерялся) — считаем отправленной, чтобы не показывать ложное «не отправлено» */
      if (cur && cur.synced !== true && curTs > cTs) return;
      byId[id] = Object.assign({}, c, { synced: true });
    });
    Object.keys(byId).forEach(function (id) { if (isTombstoned(id, byId[id])) delete byId[id]; });
    state.items = Object.keys(byId).map(function (k) { return byId[k]; });
    persist();
  }
  function applyCloudEvent(ev, evTime) {
    if (!ev || ev.v !== 1) return false;
    if (ev.op === 'put' && ev.c && ev.c.id) {
      if (isTombstoned(ev.c.id, ev.c)) return false;
      var cur = cloud[ev.c.id];
      if (cur && String(ev.c.updatedAt || ev.c.createdAt || '') < String(cur.updatedAt || cur.createdAt || '')) return false;
      cloud[ev.c.id] = ev.c;
      return true;
    }
    if (ev.op === 'del' && ev.id) {
      tombstones[ev.id] = ev.ts || (evTime ? new Date(evTime * 1000).toISOString() : new Date().toISOString());
      delete cloud[ev.id];
      return true;
    }
    return false;
  }
  function handleBusMessage(msg) {
    if (!msg || msg.event !== 'message' || !msg.message) return;
    if (msg.id) {
      if (seenEvents[msg.id]) return;
      seenEvents[msg.id] = 1;
      if (Object.keys(seenEvents).length > 500) seenEvents = {};
    }
    if (msg.time && msg.time > lastEventTime) lastEventTime = msg.time;
    var ev = null;
    try { ev = JSON.parse(msg.message); } catch (e) { return; }
    if (!applyCloudEvent(ev, msg.time)) return;
    saveSnap();
    mergeCloud();
    render();
  }
  function loadSnapshot() {
    if (snapFetching || !SNAPSHOT_URL) return Promise.resolve(false);
    var cached = readCachedSnap();
    if (cached && cached.at && (Date.now() - cached.at) < 60000) return Promise.resolve(true);
    snapFetching = true;
    return fetchTimeout(SNAPSHOT_URL + '?ts=' + Date.now(), { cache: 'no-store' }, 30000)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (snap) {
        snapFetching = false;
        if (!snap) return false;
        applySnapshot(snap);
        saveSnap();
        mergeCloud();
        render();
        return true;
      }, function () { snapFetching = false; return false; });
  }
  function pollEvents() {
    if (!BUS) return Promise.resolve(false);
    var since = lastEventTime ? String(lastEventTime) : '12h';
    return fetchTimeout(BUS + '/json?poll=1&since=' + encodeURIComponent(since), { cache: 'no-store' }, 15000)
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (txt) {
        if (txt) {
          txt.split('\n').forEach(function (line) {
            line = line.trim();
            if (!line) return;
            var msg = null;
            try { msg = JSON.parse(line); } catch (e) { return; }
            handleBusMessage(msg);
          });
        }
        return true;
      })
      .catch(function () { return false; });
  }
  function liveVisible() {
    return !document.hidden && ui && ui.panel && ui.panel.getAttribute('data-open') === '1';
  }
  function scheduleLive(delay) {
    if (liveTimer) clearTimeout(liveTimer);
    liveTimer = setTimeout(function () {
      liveTimer = null;
      if (!liveVisible()) return;
      subscribeLive();
    }, Math.max(1000, delay));
  }
  /* живые комментарии других менеджеров подтягиваем, только пока открыта панель: одно SSE-подключение,
     при закрытии/скрытии вкладки закрываем; при ошибке — пауза с увеличением интервала */
  function subscribeLive() {
    if (!BUS || LOCAL_ONLY || typeof EventSource === 'undefined') return;
    if (!liveVisible() || es) return;
    if (Date.now() < liveBlockUntil) { scheduleLive(liveBlockUntil - Date.now()); return; }
    var since = lastEventTime ? String(lastEventTime) : '12h';
    try { es = new EventSource(BUS + '/sse?since=' + encodeURIComponent(since)); } catch (e) { es = null; liveBlockUntil = Date.now() + liveDelay; scheduleLive(liveDelay); return; }
    es.onopen = function () { liveDelay = 15000; };
    es.onmessage = function (e) {
      var msg = null;
      try { msg = JSON.parse(e.data); } catch (err) { return; }
      handleBusMessage(msg);
    };
    es.onerror = function () {
      try { es.close(); } catch (e) {}
      es = null;
      liveBlockUntil = Date.now() + liveDelay;
      scheduleLive(liveDelay);
      liveDelay = Math.min(liveDelay * 2, 120000);
    };
  }
  function stopLive() {
    if (liveTimer) { clearTimeout(liveTimer); liveTimer = null; }
    if (es) { try { es.close(); } catch (e) {} es = null; }
  }
  function pushComment(c, force) {
    if (!c) return Promise.resolve(false);
    if (LOCAL_ONLY) return Promise.resolve(false);
    if (sending[c.id]) return sending[c.id];
    var ev = busEventFor(c);
    var p = busPublish(ev, force).then(function (ok) {
      delete sending[c.id];
      if (ok) {
        c.synced = true;
        c.syncError = null;
        cloud[c.id] = ev.c;
        persist();
        render();
        return true;
      }
      c.synced = false;
      c.syncError = 'error';
      persist();
      render();
      return false;
    });
    sending[c.id] = p;
    return p;
  }
  function pendingItems() {
    if (LOCAL_ONLY) return [];
    /* только что созданный комментарий, пока POST в полёте, не показываем как «не отправлено» */
    return state.items.filter(function (c) {
      if (c.synced !== true) return !(c.synced === undefined && sending[c.id]);
      /* локальный «synced», но в облаке его нет (старый импорт до облака) — отправляем, иначе комментарий
         навсегда останется только в этом браузере */
      if (!snapshotReady || sending[c.id]) return false;
      return !inCloud(c) && !isTombstoned(c.id, c);
    });
  }
  function inCloud(c) {
    var cc = c ? cloud[c.id] : null;
    if (!cc) return false;
    return String(cc.updatedAt || cc.createdAt || '') >= String(c.updatedAt || c.createdAt || '');
  }
  function syncPending(force) {
    if (!force && Date.now() < busBlockUntil) return Promise.resolve(0);
    var list = pendingItems();
    if (!list.length) return Promise.resolve(0);
    var forceNext = !!force;
    return list.reduce(function (p, c) {
      return p.then(function (n) {
        if (inCloud(c)) { c.synced = true; c.syncError = null; persist(); return n + 1; }
        if (Date.now() < busBlockUntil && !forceNext) return n;
        var f = forceNext;
        forceNext = false;
        return pushComment(c, f).then(function (ok) { return n + (ok ? 1 : 0); });
      });
    }, Promise.resolve(0)).then(function (ok) {
      if (ok) render();
      return ok;
    });
  }
  function sendBeaconEvent(ev) {
    if (!BUS || LOCAL_ONLY || typeof navigator === 'undefined' || !navigator.sendBeacon) return false;
    try {
      var blob = new Blob([JSON.stringify(ev)], { type: 'text/plain;charset=UTF-8' });
      return navigator.sendBeacon(BUS, blob);
    } catch (e) { return false; }
  }
  /* уход со страницы/сворачивание вкладки: досылаем неотправленное через sendBeacon, чтобы не ждать F5 */
  function flushOnLeave() {
    if (!BUS || LOCAL_ONLY) return;
    pendingItems().forEach(function (c) {
      if (sending[c.id]) return;
      var ev = busEventFor(c);
      if (sendBeaconEvent(ev)) { c.synced = true; c.syncError = null; }
    });
    var box = readOutbox();
    if (box.length) {
      var keep = [];
      box.forEach(function (ev) { if (!sendBeaconEvent(ev)) keep.push(ev); });
      writeOutbox(keep);
    }
    try { persist(); } catch (e) {}
  }
  function pullComments() {
    mergeCloud();
    render();
    return loadSnapshot().then(function () { return 0; });
  }
  function startSync() {
    /* прототипы не открывают SSE/опрос ntfy на каждую страницу: облачные комментарии берём из снимка
       (GitHub Pages, обновляется Action раз в 5 минут), а пишем в шину только при сохранении/удалении —
       так не упираемся в лимит публичной шины при просмотре десятков прототипов */
    var cached = readCachedSnap();
    if (cached) applySnapshot(cached);
    mergeCloud();
    render();
    loadSnapshot().then(function () {
      snapshotReady = true;
      syncPending();
      flushOutbox();
    });
    syncPending();
    flushOutbox();
    setInterval(function () {
      syncPending();
      flushOutbox();
      if (!document.hidden) loadSnapshot();
    }, 15000);
  }
  function loadConfig() {
    if (BUS) return Promise.resolve(API);
    if (BUS_ATTR) {
      BUS = BUS_ATTR;
      API = BUS;
      if (location.protocol === 'file:') {
        SNAPSHOT_URL = IS_PROTO
          ? 'https://iiko-ds.github.io/ProtoApp-Draft/comments/data.json'
          : 'https://iiko-ds.github.io/Design-System/components-web/comments/data.json';
      } else if (SNAP_ATTR) {
        try { SNAPSHOT_URL = new URL(SNAP_ATTR, location.href).href; } catch (e) {}
      }
      startSync();
      return Promise.resolve(API);
    }
    BUS = DEFAULT_BUS;
    if (location.protocol === 'file:') {
      SNAPSHOT_URL = 'https://iiko-ds.github.io/Design-System/components-web/comments/data.json';
    } else {
      try { SNAPSHOT_URL = new URL('../comments/data.json', SCRIPT.src).href; } catch (e) {}
    }
    API = BUS;
    startSync();
    if (location.protocol === 'file:') return Promise.resolve(API);
    var url;
    try { url = new URL('../../comments/config.json', SCRIPT.src).href; } catch (e) { return Promise.resolve(API); }
    fetchTimeout(url + '?t=' + Date.now(), { cache: 'no-store' }, 30000)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cfg) {
        var bus = cfg && cfg.bus ? String(cfg.bus).trim() : '';
        var snap = cfg && cfg.snapshot ? String(cfg.snapshot).trim() : '';
        if (bus && bus !== BUS) BUS = bus;
        if (snap) { try { SNAPSHOT_URL = new URL(snap, url).href; } catch (e) {} }
      })
      .catch(function () {});
    return Promise.resolve(API);
  }

  /* ── текст и якоря ───────────────────────────────────────────────── */

  var SKIP_TAGS = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/;

  function textNodes(root) {
    var out = [];
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || SKIP_TAGS.test(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (!n.nodeValue) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = walker.nextNode())) out.push(n);
    return out;
  }

  function serialize(node) {
    if (!node) return '';
    if (node.nodeType === 3) return node.nodeValue || '';
    return textNodes(node).map(function (n) { return n.nodeValue; }).join('');
  }

  function blockOf(node) {
    var el = node.nodeType === 1 ? node : node.parentElement;
    while (el && el !== document.body) {
      if (el.id) return el;
      el = el.parentElement;
    }
    return document.querySelector('#main') || document.body;
  }

  function blockSelector(el) {
    if (!el) return null;
    if (!el.id) return null;
    return '#' + (window.CSS && CSS.escape ? CSS.escape(el.id) : el.id);
  }

  function offsetIn(root, node, offset) {
    var nodes = textNodes(root);
    var pos = 0, i;
    if (node.nodeType === 3) {
      for (i = 0; i < nodes.length; i++) {
        if (nodes[i] === node) return pos + offset;
        pos += nodes[i].nodeValue.length;
      }
      return -1;
    }
    var before = 0;
    for (i = 0; i < offset && i < node.childNodes.length; i++) {
      before += serialize(node.childNodes[i]);
    }
    pos = 0;
    for (i = 0; i < nodes.length; i++) {
      if (node.contains(nodes[i])) return pos + before;
      pos += nodes[i].nodeValue.length;
    }
    return serialize(root).length;
  }

  function rangeFromOffsets(root, start, end) {
    var nodes = textNodes(root);
    var pos = 0, range = document.createRange(), started = false;
    for (var i = 0; i < nodes.length; i++) {
      var len = nodes[i].nodeValue.length;
      if (!started && start <= pos + len) {
        range.setStart(nodes[i], Math.max(0, start - pos));
        started = true;
      }
      if (started && end <= pos + len) {
        range.setEnd(nodes[i], Math.max(0, end - pos));
        return range;
      }
      pos += len;
    }
    if (started) {
      var last = nodes[nodes.length - 1];
      range.setEnd(last, last.nodeValue.length);
      return range;
    }
    return null;
  }

  function anchorFromRange(range) {
    var block = blockOf(range.startContainer);
    var text = serialize(block);
    var start = offsetIn(block, range.startContainer, range.startOffset);
    var end = offsetIn(block, range.endContainer, range.endOffset);
    if (start < 0 || end <= start) return null;
    var quote = text.slice(start, Math.min(end, start + MAX_QUOTE));
    var quoteEnd = start + quote.length;
    return {
      blockId: blockSelector(block),
      quote: quote,
      prefix: text.slice(Math.max(0, start - 40), start),
      suffix: text.slice(quoteEnd, quoteEnd + 40),
      startOffset: start
    };
  }

  function commonSuffix(a, b) {
    var n = 0;
    while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++;
    return n;
  }

  function commonPrefix(a, b) {
    var n = 0;
    while (n < a.length && n < b.length && a[n] === b[n]) n++;
    return n;
  }

  function isPageAnchor(anchor) {
    return !anchor || anchor.scope === 'page' || !anchor.quote;
  }

  function resolveAnchor(anchor) {
    if (!anchor || !anchor.quote) return null;
    var roots = [];
    if (anchor.blockId) {
      try {
        var el = document.querySelector(anchor.blockId);
        if (el) roots.push(el);
      } catch (e) {}
    }
    var main = document.querySelector('#main') || document.body;
    if (roots.indexOf(main) === -1) roots.push(main);
    if (roots.indexOf(document.body) === -1) roots.push(document.body);

    for (var r = 0; r < roots.length; r++) {
      var text = serialize(roots[r]);
      var idx = text.indexOf(anchor.quote);
      if (idx === -1) continue;
      var best = idx, bestScore = -1;
      while (idx !== -1) {
        var head = text.slice(Math.max(0, idx - 40), idx);
        var tail = text.slice(idx + anchor.quote.length, idx + anchor.quote.length + 40);
        var score = commonSuffix(head, anchor.prefix || '') * 2 + commonPrefix(tail, anchor.suffix || '');
        if (score > bestScore) { bestScore = score; best = idx; }
        idx = text.indexOf(anchor.quote, idx + 1);
      }
      if (bestScore < 0) bestScore = 0;
      var range = rangeFromOffsets(roots[r], best, best + anchor.quote.length);
      if (range) return range;
    }
    return null;
  }

  /* ── подсветка ───────────────────────────────────────────────────── */

  function injectHighlightCSS() {
    if (document.getElementById('ds-comments-hl')) return;
    var st = document.createElement('style');
    st.id = 'ds-comments-hl';
    st.textContent =
      /* на экране прототипа постоянной жёлтой подсветки нет: выделенный текст вспыхивает
         только при переходе к комментарию (клик по цитате или ссылка ?dscomment=…) */
      (IS_PROTO ? '' :
        '::highlight(' + OPEN_HL + '){background-color:#fff1a8;text-decoration:underline;' +
        'text-decoration-color:#e3a008;text-decoration-thickness:1px;text-underline-offset:2px}' +
        '::highlight(' + DONE_HL + '){background-color:rgba(0,0,0,.06);color:#8a8a8a}') +
      '::highlight(' + FLASH_HL + '){background-color:#ffe082;text-decoration:underline;' +
      'text-decoration-color:#f9a825;text-decoration-thickness:2px;text-underline-offset:2px}' +
      '.ds-comment-flash{animation:ds-comment-flash .9s ease}' +
      '@keyframes ds-comment-flash{0%{outline:3px solid #448aff;outline-offset:2px}' +
      '100%{outline:0 solid transparent}}' +
      '.ds-comments-btn{position:relative}' +
      '.ds-comments-btn__badge{position:absolute;top:1px;right:1px;min-width:16px;height:16px;padding:0 4px;box-sizing:border-box;' +
      'border-radius:8px;background:#ff5252;color:#fff;font:600 10px/16px Roboto,Arial,sans-serif;text-align:center;' +
      'pointer-events:none;box-shadow:0 0 0 2px #fff}' +
      /* плавающая кнопка (страницы без шапки .dsr-bar/.g-topbar): самодостаточная — не зависит от CSS ДС на странице;
         выше кнопки инспектора measure.js (right:12px, bottom:12px, 28×28), чтобы не перекрывались */
      '.ds-comments-btn--float{position:fixed;right:12px;bottom:52px;z-index:2147483000;width:48px;height:48px;padding:0;' +
      'border:1px solid #dcdfe4;border-radius:50%;background:#fff;box-shadow:0 4px 12px rgba(0,0,0,.24);' +
      'display:inline-flex;align-items:center;justify-content:center;cursor:pointer}' +
      '.ds-comments-btn--float .ds-btn-icon__icon{display:inline-flex;align-items:center;justify-content:center}' +
      '.ds-comments-btn--float .material-icons{display:block;width:24px;height:24px;font-size:0;line-height:0;letter-spacing:0;' +
      'color:transparent;-webkit-mask-image:none;mask-image:none;' +
      'background:center/24px 24px no-repeat url("data:image/svg+xml,%3Csvg%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22%2320242c%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M22%2022L18%2018H4C3.45%2018%202.97917%2017.8042%202.5875%2017.4125C2.19583%2017.0208%202%2016.55%202%2016V4C2%203.45%202.19583%202.97917%202.5875%202.5875C2.97917%202.19583%203.45%202%204%202H20C20.55%202%2021.0208%202.19583%2021.4125%202.5875C21.8042%202.97917%2022%203.45%2022%204V22ZM4%2016H18.85L20%2017.125V4H4V16Z%22%2F%3E%3C%2Fsvg%3E")}' +
      '.ds-comments-btn--float .ds-comments-btn__badge{top:-2px;right:-2px}' +
      /* шапке страницы прототипа (.dsr-bar) нужно место для иконки комментариев: на узких окнах зазоры чуть плотнее */
      '@media (max-width:1520px){body .dsr-bar{column-gap:12px}body .dsr-bar .ds-btn-icon-group{gap:8px}}';
    (document.head || document.documentElement).appendChild(st);
  }

  function hasHighlightAPI() {
    return typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight === 'function';
  }

  function paint() {
    state.ranges = {};
    state.orphan = {};
    var openList = [], doneList = [];
    state.items.forEach(function (c) {
      if (IS_PROTO) return;   /* на экране прототипа якоря не подсвечиваются и комментарии не теряются между экранами */
      if (isPageAnchor(c.anchor)) return;
      var range = resolveAnchor(c.anchor);
      if (!range) { state.orphan[c.id] = true; return; }
      state.ranges[c.id] = range;
      if (!IS_PROTO) (c.done ? doneList : openList).push(range);
    });
    if (!hasHighlightAPI()) return;
    CSS.highlights.delete(OPEN_HL);
    CSS.highlights.delete(DONE_HL);
    if (IS_PROTO) return;   /* экран прототипа для заказчика — без жёлтой подсветки */
    if (openList.length) CSS.highlights.set(OPEN_HL, new Highlight(...openList));
    if (doneList.length) CSS.highlights.set(DONE_HL, new Highlight(...doneList));
  }

  function hitTest(x, y) {
    if (!hasHighlightAPI() || !document.caretRangeFromPoint) return null;
    var caret = document.caretRangeFromPoint(x, y);
    if (!caret) return null;
    for (var id in state.ranges) {
      var r = state.ranges[id];
      try {
        if (r.isPointInRange(caret.startContainer, caret.startOffset)) return id;
      } catch (e) {}
    }
    return null;
  }

  /* ── переход к элементу, который выделяли в комментарии ─────────────
     На прототипе постоянной жёлтой подсветки нет: выделенный текст показываем по требованию —
     прокручиваем к нему страницу и коротко подсвечиваем (потом подсветка гаснет). */

  var flashTimer = null;

  function flashRange(range) {
    if (!range) return false;
    if (hasHighlightAPI()) {
      try {
        CSS.highlights.set(FLASH_HL, new Highlight(range));
        clearTimeout(flashTimer);
        flashTimer = setTimeout(function () {
          try { CSS.highlights.delete(FLASH_HL); } catch (e) {}
        }, 2000);
        return true;
      } catch (e) {}
    }
    var n = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
    if (n && n.classList) {
      n.classList.add('ds-comment-flash');
      setTimeout(function () { n.classList.remove('ds-comment-flash'); }, 950);
      return true;
    }
    return false;
  }

  function scrollToRange(range) {
    if (!range) return;
    var n = range.startContainer;
    var el = n.nodeType === 1 ? n : n.parentElement;
    if (el && el.scrollIntoView) {
      try { el.scrollIntoView({ block: 'center', inline: 'nearest' }); }
      catch (e) { try { el.scrollIntoView(); } catch (e2) {} }
    }
  }

  function commentById(id) {
    for (var i = 0; i < state.items.length; i++) {
      if (state.items[i].id === id) return state.items[i];
    }
    return null;
  }

  function stateOfPage(page) {
    var m = String(page || '').match(/[?&]state=([^&]*)/);
    if (!m) return '';
    try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
  }

  function queryParam(name) {
    var m = String(location.search || '').match(new RegExp('[?&]' + name + '=([^&]*)'));
    if (!m) return '';
    try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return m[1]; }
  }

  /* экран прототипа переключаем через панель «Экраны» (ds-review.js), чтобы её счётчик и селект
     не расходились с содержимым; если панели нет — тем же событием dsreview:state, что и она */
  function switchProtoState(st) {
    if (window.DSReview && typeof window.DSReview.setState === 'function') {
      try { window.DSReview.setState(st); return true; } catch (e) {}
    }
    try {
      var url = new URL(location.href);
      url.searchParams.set('state', st);
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('dsreview:state', { detail: { id: st } })); } catch (e) {}
    if (typeof window.DSReviewState === 'function') { try { window.DSReviewState(st); } catch (e) {} }
    return true;
  }

  /* прототип: комментарий может быть с другого экрана того же прототипа — переключаем экран,
     затем ищем выделенный текст, прокручиваем к нему и коротко подсвечиваем */
  function locateProtoComment(c, attempt) {
    if (!c) return;
    if (isPageAnchor(c.anchor)) {
      if (!attempt) toast('Комментарий ко всему экрану — выделенного текста нет');
      return;
    }
    var tries = attempt || 0;
    if (!tries) {
      var want = stateOfPage(c.page);
      var cur = stateOfPage(PAGE_ID);
      if (want && want !== cur) switchProtoState(want);
      state.openId = c.id;
      render();
    }
    var range = resolveAnchor(c.anchor);
    if (range) { scrollToRange(range); flashRange(range); return; }
    if (tries < 12) { setTimeout(function () { locateProtoComment(c, tries + 1); }, 120); return; }
    toast('Выделенный текст не найден — возможно, он изменился или комментарий ко всему экрану');
  }

  /* ── UI ──────────────────────────────────────────────────────────── */

  var host, root;

  var CSS_UI = [
    ':host{all:initial;display:block;width:0;height:0;overflow:visible}',
    '*{box-sizing:border-box;font-family:Roboto,"Segoe UI",Arial,sans-serif}',
    '.layer{position:fixed;inset:0;pointer-events:none;z-index:2147483000}',
    '.btn{font:500 13px/18px Roboto,Arial,sans-serif;border:0;border-radius:6px;cursor:pointer;padding:6px 10px;background:#eef2ff;color:#2c4a9a}',
    '.btn:hover{background:#e0e7ff}',
    '.btn--primary{background:#448aff;color:#fff}',
    '.btn--primary:hover{background:#3d7de6}',
    '.btn--ghost{background:transparent;color:#5b6070;padding:4px 6px}',
    '.btn--ghost:hover{background:#eef0f4}',
    '.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%) translateY(8px);background:#333;color:#fff;' +
      'padding:8px 14px;border-radius:8px;font:500 13px/18px Roboto,Arial,sans-serif;opacity:0;transition:opacity .18s ease,transform .18s ease;pointer-events:none}' +
    '.toast.is-on{opacity:1;transform:translateX(-50%) translateY(0)}',
    '.bubble{position:fixed;pointer-events:auto;background:#333;color:#fff;border:0;border-radius:6px;' +
      'padding:6px 10px;font:500 12px/16px Roboto,Arial,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3)}',
    '.composer{position:fixed;pointer-events:auto;width:640px;max-width:calc(100vw - 24px);background:#fff;border:1px solid #dcdfe4;border-radius:10px;' +
      'box-shadow:0 12px 32px rgba(0,0,0,.18);padding:16px;display:flex;flex-direction:column;gap:10px}',
    '.composer[hidden],.bubble[hidden],.sync-bar[hidden]{display:none!important}',
    '.quote{font:400 13px/18px Roboto,Arial,sans-serif;color:#5b6070;background:#f6f7f9;border-left:3px solid #448aff;' +
      'padding:8px 10px;border-radius:4px;max-height:76px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}',
    'textarea{width:100%;min-height:160px;resize:vertical;border:1px solid #c8ccd4;border-radius:6px;padding:10px;' +
      'font:400 14px/20px Roboto,Arial,sans-serif;color:#222;outline:none}',
    'textarea:focus{border-color:#448aff;box-shadow:0 0 0 2px rgba(68,138,255,.18)}',
    'input[name=author]{width:100%;border:1px solid #dcdfe4;border-radius:6px;padding:6px 8px;font:400 12px/16px Roboto,Arial,sans-serif}',
    '.row{display:flex;gap:8px;justify-content:flex-end;align-items:center;flex-wrap:nowrap}',
    '.row--split{justify-content:space-between}',
    '.hint{font:400 11px/14px Roboto,Arial,sans-serif;color:#8a8f9c;flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.panel{position:fixed;top:0;right:0;bottom:0;width:340px;max-width:92vw;background:#fff;pointer-events:auto;' +
      'box-shadow:-8px 0 24px rgba(0,0,0,.14);display:flex;flex-direction:column;transform:translateX(102%);' +
      'transition:transform .18s ease}',
    '.panel[data-open="1"]{transform:none}',
    '.panel__head{display:flex;align-items:center;gap:8px;padding:14px 12px;border-bottom:1px solid #e6e8ec}',
    '.panel__title{font:400 14px/18px Roboto,Arial,sans-serif;color:#222;margin:0;flex:1}',
    '.panel__body{flex:1;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:10px;background:#fafbfc}',
    '.panel__compose{display:flex;flex-direction:column;gap:8px;padding:10px;border-top:1px solid #e6e8ec;background:#fff}',
    '.panel__compose .panel__input{min-height:64px;max-height:160px;padding:8px 10px;font:400 13px/18px Roboto,Arial,sans-serif}',
    '.panel__compose input[name=author]{flex:1 1 auto;width:auto;min-width:0}',
    '.panel__compose .btn{flex:none}',
    '.sync-bar{display:flex;align-items:center;gap:8px;padding:8px 12px;background:#fff4e5;border-bottom:1px solid #f0d9b5;' +
      'font:500 12px/16px Roboto,Arial,sans-serif;color:#8a5a00}',
    '.sync-bar__text{flex:1}',
    '.sync-bar .btn{padding:4px 10px}',
    '.ds-comments-btn__badge.is-warn{background:#e69500}',
    '.panel__foot{display:flex;gap:8px;padding:10px;border-top:1px solid #e6e8ec}',
    '.card{background:#fff;border:1px solid #e3e6ea;border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:6px}',
    '.card[data-active="1"]{border-color:#448aff;box-shadow:0 0 0 2px rgba(68,138,255,.18)}',
    '.card__quote{font:400 12px/16px Roboto,Arial,sans-serif;color:#6b7180;border-left:3px solid #ffd54f;padding-left:8px;' +
      'max-height:48px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}' +
    '.card__quote--link{cursor:pointer}' +
    '.card__quote--link:hover{color:#448aff;border-left-color:#448aff;text-decoration:underline}',
    '.card__body{font:400 13px/18px Roboto,Arial,sans-serif;color:#222;white-space:pre-wrap;word-break:break-word}',
    '.shots{display:flex;flex-wrap:wrap;gap:6px}',
    '.shots:empty{display:none}',
    '.shot{position:relative;width:96px;height:96px;border-radius:6px;overflow:hidden;border:1px solid #dcdfe4;background:#f6f7f9;flex:none}',
    '.shot img{width:100%;height:100%;object-fit:cover;display:block;cursor:zoom-in}',
    '.shot__x{position:absolute;top:2px;right:2px;width:18px;height:18px;border-radius:50%;border:0;background:rgba(0,0,0,.6);' +
      'color:#fff;font:600 11px/18px Roboto,Arial,sans-serif;cursor:pointer;padding:0}',
    '.card__shots{display:flex;flex-wrap:wrap;gap:4px}',
    '.card__shots img{width:72px;height:48px;object-fit:cover;border-radius:4px;border:1px solid #dcdfe4;cursor:zoom-in;display:block}',
    '.lightbox{position:fixed;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;' +
      'pointer-events:auto;z-index:2;cursor:zoom-out}',
    '.lightbox img{max-width:92vw;max-height:92vh;border-radius:8px;background:#fff}',
    '.card__meta{font:400 11px/14px Roboto,Arial,sans-serif;color:#8a8f9c}',
    '.card__tools{display:flex;gap:4px;align-items:center;flex-wrap:wrap}',
    '.card--done{opacity:.65}',
    '.empty{font:400 12px/18px Roboto,Arial,sans-serif;color:#8a8f9c;padding:8px 4px}',
    '.sep{font:600 11px/14px Roboto,Arial,sans-serif;color:#8a8f9c;text-transform:uppercase;letter-spacing:.04em;margin:6px 2px 0}'
  ].join('');

  function h(tag, attrs, text) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (text != null) el.textContent = text;
    return el;
  }

  function buildUI() {
    host = document.createElement('div');
    host.id = 'ds-comments-root';
    root = host.attachShadow({ mode: 'open' });

    var style = document.createElement('style');
    style.textContent = CSS_UI;
    root.appendChild(style);

    var layer = h('div', { class: 'layer' });

    var bubble = h('button', { class: 'bubble', type: 'button', hidden: '' }, '＋ Комментарий');
    bubble.addEventListener('mousedown', function (e) { e.preventDefault(); });
    bubble.addEventListener('click', function () { openComposer(bubble.__range); });

    var composer = h('div', { class: 'composer', hidden: '' });
    composer.innerHTML =
      '<div class="quote"></div>' +
      '<input name="author" type="text" placeholder="Ваше имя" maxlength="40">' +
      '<textarea placeholder="Что не так или что уточнить… (можно вставить скриншот: Ctrl+V)"></textarea>' +
      '<div class="shots"></div>' +
      '<div class="row row--split"><span class="hint">Ctrl+V — скриншот · Ctrl+Enter — сохранить</span><span class="row">' +
      '<button type="button" class="btn btn--ghost" data-act="shot" title="Прикрепить изображение">＋ Фото</button>' +
      '<button type="button" class="btn btn--ghost" data-act="cancel">Отмена</button>' +
      '<button type="button" class="btn btn--primary" data-act="save">Сохранить</button></span></div>' +
      '<input type="file" accept="image/*" multiple hidden>';
    var panel = h('div', { class: 'panel', role: 'dialog', 'aria-label': 'Комментарии к странице' });
    panel.innerHTML =
      '<div class="panel__head"><h2 class="panel__title">Комментарии</h2>' +
      '<button type="button" class="btn btn--ghost" data-act="close" aria-label="Закрыть">✕</button></div>' +
      '<div class="sync-bar" hidden><span class="sync-bar__text"></span>' +
      '<button type="button" class="btn btn--primary" data-act="retry">Отправить</button></div>' +
      '<div class="panel__body"></div>' +
      '<div class="panel__compose">' +
      '<textarea class="panel__input" placeholder="Общий комментарий ко всей странице…" aria-label="Общий комментарий ко всей странице"></textarea>' +
      '<div class="row row--split"><input name="author" class="panel__author" type="text" placeholder="Ваше имя" maxlength="40" aria-label="Ваше имя">' +
      '<button type="button" class="btn btn--primary" data-act="save-general">Сохранить</button></div>' +
      '<span class="hint">Ctrl+Enter — сохранить</span></div>' +
      '<div class="panel__foot"><button type="button" class="btn" data-act="export">Экспорт JSON</button>' +
      '<button type="button" class="btn" data-act="import">Импорт</button>' +
      '<button type="button" class="btn btn--primary" data-act="push-cloud">Отправить в облако</button>' +
      '<input type="file" accept="application/json,.json" hidden></div>';

    var toast = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });

    layer.appendChild(toast);
    layer.appendChild(bubble);
    layer.appendChild(composer);
    layer.appendChild(panel);
    root.appendChild(layer);

    var pageHeader = document.querySelector('.g-topbar') || document.querySelector('.demo-bar') || document.querySelector('.dsr-bar');
    if (pageHeader) panel.style.top = Math.round(pageHeader.getBoundingClientRect().height || 56) + 'px';

    document.body.appendChild(host);

    var ui = { bubble: bubble, composer: composer, panel: panel, toast: toast };
    ui.body = panel.querySelector('.panel__body');
    ui.textarea = composer.querySelector('textarea');
    ui.author = composer.querySelector('input[name=author]');
    ui.quote = composer.querySelector('.quote');
    ui.shots = composer.querySelector('.shots');
    ui.pending = [];
    ui.generalInput = panel.querySelector('.panel__input');
    ui.generalAuthor = panel.querySelector('.panel__author');
    ui.syncBar = panel.querySelector('.sync-bar');
    panel.querySelector('[data-act=retry]').addEventListener('click', retrySync);
    ui.pushCloud = panel.querySelector('[data-act=push-cloud]');
    ui.pushCloud.addEventListener('click', retrySync);

    var shotInput = composer.querySelector('input[type=file]');
    composer.querySelector('[data-act=shot]').addEventListener('click', function (e) {
      e.preventDefault();
      shotInput.click();
    });
    shotInput.addEventListener('change', function () {
      var files = Array.prototype.slice.call(shotInput.files || []);
      files.forEach(addPendingFile);
      shotInput.value = '';
    });
    ui.textarea.addEventListener('paste', function (e) {
      var items = (e.clipboardData && e.clipboardData.items) || [];
      var added = 0;
      for (var i = 0; i < items.length; i++) {
        if (items[i].kind === 'file' && /^image\//.test(items[i].type)) {
          var f = items[i].getAsFile();
          if (f) { addPendingFile(f); added++; }
        }
      }
      if (added) { e.preventDefault(); toast('Скриншот прикреплён'); }
    });

    composer.querySelector('[data-act=cancel]').addEventListener('click', closeComposer);
    composer.querySelector('[data-act=save]').addEventListener('click', saveComposer);
    ui.textarea.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); saveComposer(); }
      if (e.key === 'Escape') closeComposer();
    });
    panel.querySelector('[data-act=save-general]').addEventListener('click', saveGeneral);
    ui.generalInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); saveGeneral(); }
    });
    ui.generalAuthor.addEventListener('input', function () { ui.author.value = ui.generalAuthor.value; });
    ui.author.addEventListener('input', function () { ui.generalAuthor.value = ui.author.value; });
    panel.querySelector('[data-act=close]').addEventListener('click', togglePanel);
    panel.querySelector('[data-act=export]').addEventListener('click', exportJson);
    var file = panel.querySelector('input[type=file]');
    panel.querySelector('[data-act=import]').addEventListener('click', function () { file.click(); });
    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () { importJson(String(reader.result)); file.value = ''; };
      reader.readAsText(f);
    });

    try { ui.author.value = localStorage.getItem(AUTHOR_KEY) || ''; } catch (e) {}
    ui.generalAuthor.value = ui.author.value;

    return ui;
  }

  /* ── скриншоты в комментарии ──────────────────────────────────────── */

  var MAX_SHOT_SIDE = 1280;
  var MAX_SHOT_BYTES = 300 * 1024;
  var MAX_SHOTS = 3;

  function addPendingFile(file) {
    if (!file || !/^image\//.test(file.type)) return;
    if ((ui.pending || []).length >= MAX_SHOTS) { toast('Не больше ' + MAX_SHOTS + ' скриншотов'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, MAX_SHOT_SIDE / Math.max(img.width, img.height));
        var w = Math.max(1, Math.round(img.width * scale));
        var h = Math.max(1, Math.round(img.height * scale));
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        var quality = 0.82;
        var data = canvas.toDataURL('image/jpeg', quality);
        while (data.length > MAX_SHOT_BYTES * 1.37 && quality > 0.4) {
          quality -= 0.12;
          data = canvas.toDataURL('image/jpeg', quality);
        }
        ui.pending.push(data);
        renderPendingShots();
      };
      img.onerror = function () { toast('Не удалось прочитать изображение'); };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function renderPendingShots() {
    if (!ui || !ui.shots) return;
    ui.shots.innerHTML = '';
    ui.pending.forEach(function (src, i) {
      var box = h('span', { class: 'shot' });
      var img = h('img', { src: src, alt: 'Скриншот ' + (i + 1) });
      img.addEventListener('click', function () { openLightbox(src); });
      var x = h('button', { class: 'shot__x', type: 'button', title: 'Убрать' }, '✕');
      x.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        ui.pending.splice(i, 1);
        renderPendingShots();
      });
      box.appendChild(img);
      box.appendChild(x);
      ui.shots.appendChild(box);
    });
  }

  function openLightbox(src) {
    if (!root) return;
    var old = root.querySelector('.lightbox');
    if (old) old.remove();
    var box = h('div', { class: 'lightbox' });
    box.appendChild(h('img', { src: src, alt: 'Скриншот комментария' }));
    box.addEventListener('click', function () { box.remove(); });
    root.appendChild(box);
  }

  var headerBtns = [];

  /* куда встаёт иконка комментариев: шапка страницы ДС (.g-topbar/.demo-bar → .g-branch),
     шапка страницы прототипа (.dsr-bar — панель ревью); шапка самого макета (.hc, .kds-topbar) не трогается */
  function headerHosts() {
    var out = [];
    var dsBranch = document.querySelector('.g-topbar .g-branch') || document.querySelector('.demo-bar .g-branch');
    if (dsBranch) { out.push({ el: dsBranch, kind: 'ds' }); return out; }
    var dsHeader = document.querySelector('.g-topbar') || document.querySelector('.demo-bar');
    if (dsHeader) { out.push({ el: dsHeader, kind: 'ds' }); return out; }
    var dsr = document.querySelector('.dsr-bar');
    if (dsr) {
      /* в шапке страницы прототипа — кнопка-иконка в группе у правого края (слот .dsr-bar-comments
         перед иконкой «Что изменилось»); если слота нет — просто в группе иконок */
      var slot = document.querySelector('.dsr-bar-comments');
      out.push({ el: slot || dsr.querySelector('.ds-btn-icon-group') || dsr, kind: 'dsr' });
      return out;
    }
    return out;
  }

  function makeHeaderBtn(kind) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Комментарии к странице');
    btn.setAttribute('title', 'Комментарии к странице');
    if (kind === 'dsr-menu') {
      btn.className = 'dsr-more-item ds-comments-btn';
      btn.setAttribute('role', 'menuitem');
      btn.innerHTML =
        '<span class="material-icons" aria-hidden="true">comment</span>' +
        '<span class="dsr-more-item__label">Комментарии к странице</span>' +
        '<span class="ds-comments-btn__badge" hidden></span>';
    } else if (kind === 'dsr') {
      btn.className = 'ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text dsr-comments-btn ds-comments-btn';
      btn.innerHTML =
        '<span class="ds-btn-icon__icon"><span class="material-icons i-mode_comment" aria-hidden="true" data-ds-icon="1"></span></span>' +
        '<span class="ds-comments-btn__badge" hidden></span>';
    } else {
      btn.className = 'ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--text ds-comments-btn';
      btn.innerHTML =
        '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x">' +
        '<span class="material-icons i-mode_comment" data-ds-icon="1" aria-hidden="true"></span></span></span>' +
        '<span class="ds-comments-btn__badge" hidden></span>';
    }
    btn.addEventListener('click', togglePanel);
    return btn;
  }

  function mountHeaderButton() {
    var hosts = headerHosts();
    if (!hosts.length) {
      var alive = headerBtns.filter(function (b) { return b.isConnected; });
      if (alive.length) return headerBtns;
      var fb = makeHeaderBtn('ds');
      fb.classList.add('ds-comments-btn--float');
      document.body.appendChild(fb);
      headerBtns = [fb];
      return headerBtns;
    }
    /* шапка страницы появилась позже (ds-review.js строит .dsr-bar) — плавающую кнопку убираем */
    var floats = document.querySelectorAll('.ds-comments-btn--float');
    for (var f = 0; f < floats.length; f++) {
      if (floats[f].parentNode) floats[f].parentNode.removeChild(floats[f]);
    }
    var list = [];
    hosts.forEach(function (h) {
      var own = null;
      for (var i = 0; i < h.el.children.length; i++) {
        var ch = h.el.children[i];
        if (ch.classList && ch.classList.contains('ds-comments-btn')) { own = ch; break; }
      }
      if (!own) {
        own = makeHeaderBtn(h.kind);
        h.el.appendChild(own);   /* как в ДС — последним элементом шапки страницы (в .dsr-bar — в группе иконок) */
      }
      list.push(own);
    });
    headerBtns = list;
    return list;
  }

  /* шапка страницы может появиться/перерисоваться позже (ds-review.js) — возвращаем иконку на место */
  function watchHeader() {
    if (!window.MutationObserver || !document.body) return;
    var timer = null;
    var mo = new MutationObserver(function () {
      if (timer) return;
      timer = setTimeout(function () {
        timer = null;
        var hosts = headerHosts();
        var need = !headerBtns.length || headerBtns.some(function (b) { return !b.isConnected; });
        if (!need && hosts.length) need = headerBtns.some(function (b) { return b.classList.contains('ds-comments-btn--float'); });
        if (need) {
          mountHeaderButton();
          updateBadge(state.items.filter(function (c) { return !c.done; }).length);
        }
      }, 80);
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  function updateBadge(open) {
    if (!headerBtns.length) return;
    var pend = pendingItems().length;
    headerBtns.forEach(function (btn) {
      if (!btn) return;
      var badge = btn.querySelector('.ds-comments-btn__badge');
      if (!badge) return;
      badge.classList.remove('is-warn');
      if (pend) {
        badge.textContent = String(pend);
        badge.removeAttribute('hidden');
        badge.classList.add('is-warn');
        btn.setAttribute('title', 'Не отправлено в облако: ' + pend);
        return;
      }
      badge.textContent = String(open);
      if (open) badge.removeAttribute('hidden');
      else badge.setAttribute('hidden', '');
      btn.setAttribute('title', 'Комментарии к странице: ' + open + ' открытых');
    });
  }

  var toastTimer = null;

  function updateSyncBar() {
    if (!ui || !ui.syncBar) return;
    var n = pendingItems().length;
    if (ui.pushCloud) ui.pushCloud.textContent = n ? 'Отправить в облако (' + n + ')' : 'Отправить в облако';
    if (!n) {
      ui.syncBar.setAttribute('hidden', '');
      return;
    }
    ui.syncBar.removeAttribute('hidden');
    ui.syncBar.querySelector('.sync-bar__text').textContent = 'Отправляем в облако: ' + n;
  }

  function syncResultToast(ok) {
    var left = pendingItems().length;
    if (!left) { if (ok > 0) toast('Отправлено в облако: ' + ok); render(); return; }
    if (ok > 0) toast('Отправлено в облако: ' + ok + ' · осталось: ' + left);
    else toast('Облако недоступно — комментарии сохранены и отправятся автоматически, когда связь появится');
    render();
  }

  function retrySync() {
    if (!pendingItems().length) {
      render();
      toast(!snapshotReady ? 'Проверяем облако…' : (API ? 'Все комментарии уже в облаке' : 'Подключаемся к облаку…'));
      return;
    }
    syncPending(true).then(syncResultToast);
  }

  function toast(text) {
    if (!ui || !ui.toast) return;
    ui.toast.textContent = text;
    ui.toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { ui.toast.classList.remove('is-on'); }, 1800);
  }

  var ui;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function render() {
    var open = state.items.filter(function (c) { return !c.done; }).length;
    updateBadge(open);
    updateSyncBar();

    var body = ui.body;
    body.innerHTML = '';
    var live = state.items.filter(function (c) { return !state.orphan[c.id] && (!IS_PROTO || !c.done); });
    var lost = state.items.filter(function (c) { return state.orphan[c.id]; });

    if (!live.length && !lost.length) {
      body.appendChild(h('div', { class: 'empty' }, 'Пока нет комментариев. Напишите общий комментарий в поле ниже или выделите текст на странице — появится «＋ Комментарий».'));
    }
    live.sort(function (a, b) { return (a.done ? 1 : 0) - (b.done ? 1 : 0); });
    live.forEach(function (c) { body.appendChild(card(c, false)); });
    if (lost.length) {
      body.appendChild(h('div', { class: 'sep' }, 'Потерянные — текст изменён'));
      lost.forEach(function (c) { body.appendChild(card(c, true)); });
    }
    paint();
    if (deepId) tryDeepLink();
  }

  /* ссылка на комментарий (например, с общей страницы комментариев): ?dscomment=<id> —
     открыть панель, показать место комментария и коротко подсветить выделенный текст */
  var deepId = '';

  function tryDeepLink() {
    if (!deepId) return;
    var c = commentById(deepId);
    if (!c) return;                 /* комментарий ещё не пришёл из облака — попробуем после следующего render */
    deepId = '';
    state.openId = c.id;
    openPanel(true);
    render();
    if (IS_PROTO) {
      locateProtoComment(c, 0);
    } else {
      var r = state.ranges[c.id];
      if (r) { scrollToRange(r); flashRange(r); }
    }
  }

  function card(c, lost) {
    var el = h('div', { class: 'card' + (c.done ? ' card--done' : ''), 'data-id': c.id });
    if (state.openId === c.id) el.setAttribute('data-active', '1');
    if (c.anchor && c.anchor.quote) {
      var canLocate = IS_PROTO && !isPageAnchor(c.anchor);
      var quoteEl = h('div', { class: 'card__quote' + (canLocate ? ' card__quote--link' : '') }, '«' + c.anchor.quote + '»');
      if (canLocate) quoteEl.setAttribute('title', 'Показать на странице');
      el.appendChild(quoteEl);
    }
    el.appendChild(h('div', { class: 'card__body' }, c.body || ''));
    if (c.shots && c.shots.length) {
      var shots = h('div', { class: 'card__shots' });
      c.shots.forEach(function (src, i) {
        var img = h('img', { src: src, alt: 'Скриншот ' + (i + 1), title: 'Открыть' });
        img.addEventListener('click', function (e) { e.stopPropagation(); openLightbox(src); });
        shots.appendChild(img);
      });
      el.appendChild(shots);
    }
    el.appendChild(h('div', { class: 'card__meta' },
      (c.author || 'без имени') + ' · ' + fmtDate(c.createdAt) + (lost ? ' · якорь не найден' : '')));

    var tools = h('div', { class: 'card__tools' });
    /* на экране прототипа заказчик только оставляет или удаляет комментарий: «Снять» — в каталоге
       общих комментариев, «Копировать» в прототипе не нужно */
    if (!IS_PROTO) {
      var bDone = h('button', { type: 'button', class: 'btn btn--ghost' }, c.done ? 'Вернуть' : 'Снять');
      bDone.addEventListener('click', function () { setDone(c.id, !c.done); });
      var bCopy = h('button', { type: 'button', class: 'btn btn--ghost' }, 'Копировать');
      bCopy.addEventListener('click', function () { copyRich(c); });
      tools.appendChild(bDone);
      tools.appendChild(bCopy);
      if (lost) tools.appendChild(bShowPlace(c));
    }
    var bDel = h('button', { type: 'button', class: 'btn btn--ghost' }, 'Удалить');
    bDel.addEventListener('click', function () {
      deleteComment(c.id);
      render();
    });
    tools.appendChild(bDel);
    el.appendChild(tools);

    el.addEventListener('click', function (e) {
      if (e.target.closest('button')) return;
      focusComment(c.id);
    });
    return el;
  }

  function bShowPlace(c) {
    var b = h('button', { type: 'button', class: 'btn btn--ghost' }, 'Показать место');
    b.addEventListener('click', function () {
      var el = c.anchor && c.anchor.blockId ? document.querySelector(c.anchor.blockId) : null;
      if (!el) return;
      el.scrollIntoView({ block: 'center' });
      el.classList.add('ds-comment-flash');
      setTimeout(function () { el.classList.remove('ds-comment-flash'); }, 950);
    });
    return b;
  }

  function focusComment(id) {
    if (IS_PROTO) { locateProtoComment(commentById(id), 0); return; }
    var r = state.ranges[id];
    if (!r) return;
    var n = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement;
    if (n && n.scrollIntoView) n.scrollIntoView({ block: 'center' });
    state.openId = id;
    render();
  }

  function commentToText(c) {
    var q = c.anchor && c.anchor.quote ? '«' + c.anchor.quote + '»\n' : '';
    return q + (c.body || '') + '\n— ' + (c.author || 'без имени') + ', ' + fmtDate(c.createdAt) +
      '\nСтраница: ' + PAGE_ID + (c.anchor && c.anchor.blockId ? ' ' + c.anchor.blockId : '');
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  }

  function dataUrlToPngBlob(url) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        canvas.getContext('2d').drawImage(img, 0, 0);
        canvas.toBlob(function (b) { b ? resolve(b) : reject(new Error('toBlob')); }, 'image/png');
      };
      img.onerror = reject;
      img.src = url;
    });
  }

  /* текст заметки + первый скриншот картинкой — чтобы вставить в чат с ИИ */
  function copyRich(c) {
    var text = commentToText(c);
    var shot = c.shots && c.shots.length ? c.shots[0] : null;
    if (!shot || !navigator.clipboard || !window.ClipboardItem) { copyText(text); return; }
    dataUrlToPngBlob(shot).then(function (png) {
      var items = {};
      items['text/plain'] = new Blob([text], { type: 'text/plain' });
      items['image/png'] = png;
      return navigator.clipboard.write([new ClipboardItem(items)]);
    }).then(function () {
      toast('Скопировано: текст и скриншот');
    }).catch(function () {
      copyText(text);
      toast('Скопирован только текст');
    });
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  function setDone(id, done) {
    var changed = null;
    state.items.forEach(function (c) {
      if (c.id === id) {
        c.done = done;
        c.doneAt = done ? new Date().toISOString() : null;
        c.updatedAt = new Date().toISOString();
        changed = c;
      }
    });
    persist();
    if (changed) pushComment(changed);
    render();
  }

  /* удаление — локально + событие del в шину (надгробие, чтобы не вернулось из снимка/облака) */
  function deleteComment(id) {
    var cur = null;
    state.items = state.items.filter(function (c) { if (c.id === id) cur = c; return c.id !== id; });
    if (!cur) return;
    removeLocalComment(id);
    try { persist(); } catch (e) {}
    if (LOCAL_ONLY) return;
    var ts = new Date().toISOString();
    tombstones[id] = ts;
    delete cloud[id];
    saveSnap();
    var ev = { v: 1, op: 'del', id: id, ts: ts };
    if (BUS) busPublish(ev).then(function (ok) { if (!ok) queueEvent(ev); });
    else queueEvent(ev);
  }

  /* ── создание ───────────────────────────────────────────────────── */

  var pendingRange = null;

  function showBubble(range) {
    var rect = range.getBoundingClientRect();
    if (!rect || (!rect.width && !rect.height)) return;
    pendingRange = range.cloneRange();
    ui.bubble.hidden = false;
    ui.bubble.__range = pendingRange;
    var left = Math.min(window.innerWidth - 160, Math.max(8, rect.right + 6));
    var top = Math.max(8, rect.top - 34);
    ui.bubble.style.left = left + 'px';
    ui.bubble.style.top = top + 'px';
  }

  function hideBubble() {
    pendingRange = null;
    if (ui) {
      ui.bubble.hidden = true;
      ui.bubble.__range = null;
    }
  }

  function eventInsideUI(e) {
    var path = e.composedPath ? e.composedPath() : [];
    return path.indexOf(host) > -1;
  }

  function onSelectionEnd(e) {
    if (!ui) return;
    if (e && eventInsideUI(e)) return;
    setTimeout(function () {
      if (ui.composer && !ui.composer.hidden) return;
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) { hideBubble(); return; }
      var range = sel.getRangeAt(0);
      var node = range.commonAncestorContainer;
      var el = node.nodeType === 1 ? node : node.parentElement;
      if (!el || (host && host.contains(el))) { hideBubble(); return; }
      if (el.closest && el.closest('input,textarea,[contenteditable="true"]')) { hideBubble(); return; }
      if (!serialize(blockOf(range.startContainer)).trim()) { hideBubble(); return; }
      if (!String(sel).trim()) { hideBubble(); return; }
      showBubble(range);
    }, 0);
  }

  function openComposer(range) {
    if (!range) return;
    var anchor = anchorFromRange(range);
    if (!anchor || !anchor.quote.trim()) return;
    ui.composer.__anchor = anchor;
    ui.quote.textContent = '«' + anchor.quote + '»';
    ui.textarea.value = '';
    ui.pending = [];
    renderPendingShots();
    ui.composer.hidden = false;
    hideBubble();

    var rect = range.getBoundingClientRect();
    ui.composer.hidden = false;
    var cw = ui.composer.offsetWidth || 640;
    var chh = ui.composer.offsetHeight || 320;
    var left = Math.min(Math.max(8, rect.left), Math.max(8, window.innerWidth - cw - 12));
    var top = rect.bottom + 10;
    if (top + chh > window.innerHeight - 8) top = Math.max(8, rect.top - chh - 10);
    if (top + chh > window.innerHeight - 8) top = Math.max(8, window.innerHeight - chh - 8);
    ui.composer.style.left = left + 'px';
    ui.composer.style.top = top + 'px';
    ui.author.value = ui.author.value || '';
    ui.textarea.focus();
  }

  function closeComposer() {
    ui.composer.hidden = true;
    ui.composer.__anchor = null;
    ui.pending = [];
    renderPendingShots();
  }

  function saveComposer() {
    var anchor = ui.composer.__anchor;
    var body = ui.textarea.value.trim();
    var shots = (ui.pending || []).slice();
    if (!anchor || (!body && !shots.length)) { ui.textarea.focus(); return; }
    var author = ui.author.value.trim() || 'без имени';
    try { localStorage.setItem(AUTHOR_KEY, author); } catch (e) {}
    var now = new Date().toISOString();
    var created = {
      id: uid(), page: PAGE_ID, anchor: anchor, author: author,
      createdAt: now, updatedAt: now, body: body, done: false
    };
    if (shots.length) created.shots = shots;
    state.items.push(created);
    persist();
    var sent = API ? pushComment(created) : loadConfig().then(function () { return pushComment(created); });
    sent.then(function (ok) { toast(ok ? 'Комментарий отправлен в облако' : 'Комментарий сохранён — отправим в облако автоматически'); });
    closeComposer();
    var sel = window.getSelection();
    if (sel) sel.removeAllRanges();
    render();
  }

  function saveGeneral() {
    var body = ui.generalInput.value.trim();
    if (!body) { ui.generalInput.focus(); return; }
    var author = ui.generalAuthor.value.trim() || 'без имени';
    try { localStorage.setItem(AUTHOR_KEY, author); } catch (e) {}
    ui.author.value = author;
    ui.generalAuthor.value = author;
    var now = new Date().toISOString();
    var created = {
      id: uid(), page: PAGE_ID, anchor: { scope: 'page' }, author: author,
      createdAt: now, updatedAt: now, body: body, done: false
    };
    state.items.push(created);
    persist();
    var sent = API ? pushComment(created) : loadConfig().then(function () { return pushComment(created); });
    sent.then(function (ok) { toast(ok ? 'Комментарий отправлен в облако' : 'Комментарий сохранён — отправим в облако автоматически'); });
    ui.generalInput.value = '';
    render();
  }

  /* ── панель, экспорт, импорт ────────────────────────────────────── */

  /* панель начинается под шапкой страницы (её могли построить уже после создания панели) */
  function syncPanelTop() {
    if (!ui || !ui.panel) return;
    var pageHeader = document.querySelector('.g-topbar') || document.querySelector('.demo-bar') || document.querySelector('.dsr-bar');
    if (!pageHeader) return;
    var h = Math.round(pageHeader.getBoundingClientRect().height || 0);
    if (h) ui.panel.style.top = h + 'px';
  }

  function openPanel(force) {
    if (force === undefined) ui.panel.setAttribute('data-open', ui.panel.getAttribute('data-open') === '1' ? '0' : '1');
    else ui.panel.setAttribute('data-open', force ? '1' : '0');
    if (ui.panel.getAttribute('data-open') === '1') {
      syncPanelTop();
      if (BUS && !LOCAL_ONLY) { loadSnapshot(); subscribeLive(); }
    } else {
      stopLive();
    }
  }

  function togglePanel() {
    openPanel();
    if (ui.panel.getAttribute('data-open') === '1') render();
  }

  function exportJson() {
    var payload = { page: PAGE_ID, exportedAt: new Date().toISOString(), comments: state.items };
    var text = JSON.stringify(payload, null, 2);
    var blob = new Blob([text], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = PAGE_ID.replace(/[\\/]+/g, '__').replace(/[^\w.\-]/g, '_') + '.comments.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
    return text;
  }

  function importJson(raw) {
    var data;
    try { data = JSON.parse(raw); } catch (e) { return { ok: false, error: 'bad json' }; }
    var list = Array.isArray(data) ? data : (data && data.comments);
    if (!Array.isArray(list)) return { ok: false, error: 'no comments' };
    var byId = {};
    state.items.forEach(function (c) { byId[c.id] = c; });
    var added = 0, updated = 0;
    list.forEach(function (c) {
      if (!c || !c.id || !c.anchor) return;
      if (byId[c.id]) { updated++; } else { added++; }
      byId[c.id] = c;
    });
    state.items = Object.keys(byId).map(function (k) { return byId[k]; });
    persist();
    render();
    return { ok: true, added: added, updated: updated };
  }

  function mergeRemote() {
    if (!SRC) return;
    fetch(SRC, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        var res = importJson(JSON.stringify(data));
        if (res.ok && (res.added || res.updated)) render();
      })
      .catch(function () {});
  }

  /* ── запуск ─────────────────────────────────────────────────────── */

  /* смена экрана прототипа (панель «Экраны» → событие dsreview:state): страница комментариев = файл + ?state=… */
  function switchPage(nextId) {
    if (!nextId || nextId === PAGE_ID) return;
    closeComposer();
    hideBubble();
    if (ui && ui.generalInput) ui.generalInput.value = '';
    PAGE_ID = nextId;
    state = { items: load(), ranges: {}, orphan: {}, openId: null };
    render();
    mergeCloud();
    render();
    if (BUS) pullComments();
  }

  function init() {
    deepId = queryParam('dscomment');
    ui = buildUI();
    mountHeaderButton();
    watchHeader();
    injectHighlightCSS();
    document.addEventListener('mouseup', onSelectionEnd, true);
    document.addEventListener('keyup', function (e) {
      if (e.key === 'Shift' || e.shiftKey) onSelectionEnd(e);
    }, true);
    document.addEventListener('mousedown', function (e) {
      if (eventInsideUI(e)) return;
      hideBubble();
      if (ui.panel.getAttribute('data-open') === '1' && !(e.target && e.target.closest && e.target.closest('.ds-comments-btn'))) {
        openPanel(false);
      }
    }, true);
    document.addEventListener('click', function (e) {
      if (eventInsideUI(e) || IS_PROTO) return;   /* на экране прототипа подсветки нет — и клик по тексту не ловим */
      var hit = hitTest(e.clientX, e.clientY);
      if (hit) { state.openId = hit; openPanel(true); render(); }
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeComposer(); hideBubble(); }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stopLive(); flushOnLeave(); return; }
      if (BUS && !LOCAL_ONLY) { syncPending(); flushOutbox(); }
      if (liveVisible() && BUS && !LOCAL_ONLY) { loadSnapshot(); subscribeLive(); }
    });
    window.addEventListener('pagehide', flushOnLeave);
    window.addEventListener('pageshow', function () { if (BUS && !LOCAL_ONLY) { syncPending(); flushOutbox(); } });
    window.addEventListener('focus', function () { if (BUS && !LOCAL_ONLY) { syncPending(); flushOutbox(); } });
    if (PAGE_STATE) {
      document.addEventListener('dsreview:state', function (e) {
        var id = e && e.detail ? e.detail.id : null;
        switchPage(pageIdWithState(PAGE_BASE, id == null ? null : id));
        setTimeout(render, 0);
        setTimeout(render, 150);
      });
    }
    render();
    mergeRemote();
    loadConfig().then(function () { syncPending(); flushOutbox(); });
    window.addEventListener('online', function () { busBlockUntil = 0; syncPending(true); flushOutbox(true); });
  }

  window.DSComments = {
    version: '1.0.0',
    get pageId() { return PAGE_ID; },
    list: function () { return state.items.slice(); },
    add: function (quoteOrAnchor, body, author) {
      var anchor = typeof quoteOrAnchor === 'string' ? { blockId: null, quote: quoteOrAnchor, prefix: '', suffix: '', startOffset: 0 } : quoteOrAnchor;
      var now = new Date().toISOString();
      var c = { id: uid(), page: PAGE_ID, anchor: anchor, author: author || 'без имени', createdAt: now, updatedAt: now, body: body || '', done: false };
      state.items.push(c); persist();
      if (API) pushComment(c);
      else loadConfig().then(function () { pushComment(c); });
      render(); return c;
    },
    remove: function (id) { deleteComment(id); render(); },
    setDone: setDone,
    exportJson: exportJson,
    importJson: importJson,
    orphanIds: function () { return Object.keys(state.orphan || {}); },
    resolvedIds: function () { return Object.keys(state.ranges || {}); },
    open: function () { openPanel(true); render(); },
    close: function () { openPanel(false); },
    toggle: function () { togglePanel(); },
    loadConfig: function () { loadConfig(); },
    clearAll: function () { state.items = []; persist(); render(); },
    sync: {
      pull: pullComments,
      push: pushComment,
      pending: function () { return pendingItems().length; },
      retry: syncPending,
      api: function () { return API; }
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Визуальный инспектор размеров: автоподключение _prototype/measure.js (локально; на опубликованных копиях не грузим) */
(function () {
  if (window.dsMeasure || window.__dsmLoader) return;
  var h = location.hostname;
  if (location.protocol !== 'file:' && h !== 'localhost' && h !== '127.0.0.1') return;
  var src = document.currentScript && document.currentScript.src;
  if (!src) return;
  window.__dsmLoader = true;
  var s = document.createElement('script');
  s.src = new URL('../../../_prototype/measure.js', src).href;
  s.async = true;
  (document.head || document.documentElement).appendChild(s);
})();