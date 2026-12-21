/* tabs-bar — базовая молекула DSBlocks: строка вкладок (Tabs ДС).
   Единственный источник HTML, CSS и поведения: molecules/base/tabs-bar/.
   Контракт (docs/blocks-architecture.md, раздел 12):
     • разметку строит TabsBar.render(host, config) / mount / update;
     • страница задаёт пустой хост [data-ds-block="molecules.base.tabs-bar"] и параметры data-tb-*;
     • расширение — Settings → Slots → Hooks: items/active/level/counters, hooks.onChange.
   Публичный API: window.TabsBar
     render/mount/update(host, config), setActive(host, id), setItems(host, items),
     setCount(host, id, n), getActive(host), getItems(host).
   Событие (bubbles): tabs-bar-change {id, label, index, item, blockId}. */
(function () {
  'use strict';

  if (window.TabsBar && window.TabsBar.__impl === 'tabs-bar') return;

  var IMPL = 'tabs-bar';
  var BASE_ID = 'molecules.base.tabs-bar';
  var hasOwn = Object.prototype.hasOwnProperty;

  var U = window.DSBlockUtil;
  var isEl = U.isEl, toList = U.toList, clone = U.clone, merge = U.merge, esc = U.esc;
  function baseConfig() { return U.config(BASE_ID); }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    if (Object.prototype.toString.call(cfg.items) !== '[object Array]') cfg.items = [];
    cfg.items = cfg.items.filter(function (it) { return it && typeof it === 'object' && it.id !== undefined && it.id !== null; });
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = { counters: true };
    if (cfg.parts.counters === undefined) cfg.parts.counters = true;
    cfg.level = Number(cfg.level) === 2 ? 2 : 1;
    if (!cfg.ariaLabel) cfg.ariaLabel = 'Вкладки';
    var hasActive = false;
    for (var i = 0; i < cfg.items.length; i++) if (String(cfg.items[i].id) === String(cfg.active)) { hasActive = true; break; }
    if (!hasActive) cfg.active = cfg.items.length ? String(cfg.items[0].id) : '';
    else cfg.active = String(cfg.active);
    return cfg;
  }

  function itemHtml(it, active, counters, blockId) {
    var id = String(it.id);
    var isActive = id === active;
    var domId = it.elId || it.domId;
    var attrs = ' type="button" class="ds-tab' + (isActive ? ' ds-tab--active' : '') + '" role="tab"' +
      (domId ? ' id="' + esc(domId) + '"' : '') +
      ' data-tb-id="' + esc(id) + '" aria-selected="' + (isActive ? 'true' : 'false') + '"' +
      ' tabindex="' + (isActive ? '0' : '-1') + '"' +
      (it.disabled ? ' disabled aria-disabled="true"' : '');
    var html = '<button' + attrs + '>';
    if (it.icon) html += '<span class="ds-tab__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">' + esc(it.icon) + '</span></span></span>';
    html += '<span class="ds-tab__label">' + esc(it.label === undefined ? id : it.label) + '</span>';
    if (counters && it.count !== undefined && it.count !== null && it.count !== '' && it.showCount !== false) {
      html += '<span class="ds-tab__counter">' + esc(it.count) + '</span>';
    }
    html += '</button>';
    return html;
  }

  function render(host, config) {
    if (!host) return null;
    var cfg = normalizeConfig(config);
    host.classList.add('ds-tabs');
    host.classList.toggle('ds-tabs--lvl2', cfg.level === 2);
    host.setAttribute('role', 'tablist');
    host.setAttribute('aria-label', cfg.ariaLabel);
    host.setAttribute('data-tb-rendered', '1');
    host.setAttribute('data-tb-active', cfg.active);
    var html = '';
    for (var i = 0; i < cfg.items.length; i++) html += itemHtml(cfg.items[i], cfg.active, cfg.parts.counters, BASE_ID);
    host.innerHTML = html;
    host.__tbConfig = cfg;
    emit(host, 'tabs-bar-rendered', { blockId: host.getAttribute('data-ds-block') || BASE_ID, active: cfg.active, config: cfg });
    return cfg;
  }
  function update(host, config) { return render(host, config); }

  function syncActive(host, active, focus) {
    var cfg = host.__tbConfig;
    if (!cfg) return;
    cfg.active = String(active);
    host.setAttribute('data-tb-active', cfg.active);
    var tabs = toList(host.querySelectorAll('[data-tb-id]'));
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-tb-id') === cfg.active;
      tabs[i].classList.toggle('ds-tab--active', on);
      tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
      tabs[i].setAttribute('tabindex', on ? '0' : '-1');
      if (on && focus) tabs[i].focus();
    }
  }
  function setActive(host, id, opts) {
    if (!host || !host.__tbConfig) return null;
    var found = null, idx = -1;
    for (var i = 0; i < host.__tbConfig.items.length; i++) {
      if (String(host.__tbConfig.items[i].id) === String(id)) { found = host.__tbConfig.items[i]; idx = i; break; }
    }
    if (!found || found.disabled) return host.__tbConfig.active;
    var changed = host.__tbConfig.active !== String(id);
    syncActive(host, id, opts && opts.focus);
    if (changed) emit(host, 'tabs-bar-change', {
      id: String(id), label: found.label === undefined ? String(id) : found.label, index: idx,
      item: clone(found), blockId: host.getAttribute('data-ds-block') || BASE_ID
    });
    return String(id);
  }
  function setItems(host, items) {
    if (!host || !host.__tbConfig) return null;
    host.__tbConfig.items = Object.prototype.toString.call(items) === '[object Array]' ? clone(items) : [];
    var active = host.__tbConfig.active;
    var exists = false;
    for (var i = 0; i < host.__tbConfig.items.length; i++) if (String(host.__tbConfig.items[i].id) === String(active)) exists = true;
    if (!exists) host.__tbConfig.active = host.__tbConfig.items.length ? String(host.__tbConfig.items[0].id) : '';
    return render(host, host.__tbConfig);
  }
  function setCount(host, id, n) {
    if (!host || !host.__tbConfig) return null;
    var items = host.__tbConfig.items;
    for (var i = 0; i < items.length; i++) if (String(items[i].id) === String(id)) items[i].count = n;
    return render(host, host.__tbConfig);
  }
  function getActive(host) { return host && host.__tbConfig ? host.__tbConfig.active : null; }
  function getItems(host) { return host && host.__tbConfig ? clone(host.__tbConfig.items) : []; }

  function emit(host, name, detail) {
    return window.DSBlockUtil.emit(host, name, detail, host.getAttribute('data-ds-block') || BASE_ID);
  }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var tab = t.closest('[data-tb-id]');
      if (!tab) return;
      var host = tab.closest('.ds-tabs[data-tb-rendered]');
      if (!host || !host.contains(tab)) return;
      if (tab.disabled || tab.getAttribute('aria-disabled') === 'true') return;
      setActive(host, tab.getAttribute('data-tb-id'));
    });
    /* capture: перехватываем стрелки до глобальных обработчиков страницы/ревью,
       иначе e.preventDefault() не успевает отменить их навигацию */
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var tab = t.closest('[data-tb-id]');
      if (!tab) return;
      var host = tab.closest('.ds-tabs[data-tb-rendered]');
      if (!host) return;
      var tabs = toList(host.querySelectorAll('[data-tb-id]')).filter(function (x) { return !x.disabled; });
      var idx = tabs.indexOf(tab);
      if (idx === -1) return;
      var next = -1;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      else return;
      e.preventDefault();
      if (next >= 0 && tabs[next]) setActive(host, tabs[next].getAttribute('data-tb-id'), { focus: true });
    }, true);
  }

  function readHostConfig(host) {
    var cfg = baseConfig();
    var raw = host.getAttribute('data-tb-config');
    if (raw) {
      try { var parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object') cfg = merge(cfg, parsed); } catch (e) { /* дефолты */ }
    }
    var itemsRaw = host.getAttribute('data-tb-items');
    if (itemsRaw) { try { var items = JSON.parse(itemsRaw); if (Object.prototype.toString.call(items) === '[object Array]') cfg.items = items; } catch (e) { /* дефолты */ } }
    if (host.hasAttribute('data-tb-active')) cfg.active = host.getAttribute('data-tb-active');
    if (host.hasAttribute('data-tb-label')) cfg.ariaLabel = host.getAttribute('data-tb-label');
    if (host.hasAttribute('data-tb-level')) cfg.level = Number(host.getAttribute('data-tb-level')) === 2 ? 2 : 1;
    if (host.hasAttribute('data-tb-counters')) {
      var v = String(host.getAttribute('data-tb-counters'));
      cfg.parts = cfg.parts || {}; cfg.parts.counters = !(v === 'off' || v === 'false');
    }
    return normalizeConfig(cfg);
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-tb-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-tb-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], readHostConfig(list[i]));
  }

  function init() { bind(); mountHosts(document); }

  window.TabsBar = {
    __impl: IMPL,
    id: BASE_ID,
    render: render,
    mount: render,
    update: update,
    setActive: setActive,
    setItems: setItems,
    setCount: setCount,
    getActive: getActive,
    getItems: getItems
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
