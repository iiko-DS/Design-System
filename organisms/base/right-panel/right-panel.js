/* right-panel — базовый организм DSBlocks: правая панель-контейнер.
   Единственный источник HTML, CSS и поведения: organisms/base/right-panel/.
   Контракт (docs/blocks-architecture.md, раздел 12):
     • разметку строит RightPanel.render(host, config, slots) / mount / update;
     • страница задаёт пустой хост [data-ds-block="organisms.base.right-panel"] и параметры data-rp-*;
     • расширение — Settings → Slots → Hooks: title/width/slots(body, footer), hooks.onClose.
   Публичный API: window.RightPanel
     render/mount/update(host, config, slots), open(host), close(host), closeAll(), isOpen(host),
     setTitle(host, text), getConfig(host).
   События (bubbles): right-panel-open {blockId}, right-panel-close {reason,blockId}. */
(function () {
  'use strict';

  if (window.RightPanel && window.RightPanel.__impl === 'right-panel') return;

  var IMPL = 'right-panel';
  var BASE_ID = 'organisms.base.right-panel';
  var PARTS = ['close', 'footer'];
  var FALLBACK_PARTS = { close: true, footer: true };
  var hasOwn = Object.prototype.hasOwnProperty;

  var U = window.DSBlockUtil;
  var isEl = U.isEl, toList = U.toList, clone = U.clone, merge = U.merge, esc = U.esc;
  function baseConfig() { return U.config(BASE_ID); }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = clone(FALLBACK_PARTS);
    for (var i = 0; i < PARTS.length; i++) if (cfg.parts[PARTS[i]] === undefined) cfg.parts[PARTS[i]] = FALLBACK_PARTS[PARTS[i]];
    if (!cfg.ariaLabel) cfg.ariaLabel = cfg.title || 'Панель';
    if (!cfg.width) cfg.width = '500px';
    return cfg;
  }

  function collectLightSlots(host) {
    var out = {};
    if (!host || !host.children) return out;
    var kids = toList(host.children);
    for (var i = 0; i < kids.length; i++) {
      var node = kids[i];
      var key = node.getAttribute && node.getAttribute('data-rp-slot');
      if (!key) continue;
      host.removeChild(node);
      if (!out[key]) out[key] = [];
      out[key].push(node);
    }
    return out;
  }
  function collectSlots(cfg, passed, light) {
    var out = {};
    function add(key, value) {
      if (value === undefined || value === null) return;
      if (!out[key]) out[key] = [];
      if (Object.prototype.toString.call(value) === '[object Array]') {
        for (var i = 0; i < value.length; i++) out[key].push(value[i]);
      } else out[key].push(value);
    }
    var sources = [cfg && cfg.slots, passed, light];
    for (var s = 0; s < sources.length; s++) {
      var src = sources[s];
      if (!src || typeof src !== 'object') continue;
      for (var k in src) if (hasOwn.call(src, k)) add(k, src[k]);
    }
    return out;
  }
  function fillSlots(host, slots) {
    for (var key in slots) {
      if (!hasOwn.call(slots, key)) continue;
      var target = host.querySelector('[data-rp-slot="' + String(key).replace(/"/g, '') + '"]');
      if (!target) continue;
      var values = slots[key];
      for (var i = 0; i < values.length; i++) {
        var v = values[i];
        if (v && v.nodeType) target.appendChild(v);
        else if (typeof v === 'string') target.insertAdjacentHTML('beforeend', v);
        else if (v !== null && v !== undefined) target.appendChild(document.createTextNode(String(v)));
      }
    }
  }

  function template(cfg) {
    var closeHtml = cfg.parts.close
      ? '<span class="rp__close" role="button" tabindex="0" aria-label="Закрыть" title="Закрыть" data-rp-close><span class="ds-icon-size ds-icon-size--5x ds-icon-size--state"><span class="material-icons" aria-hidden="true">close</span></span></span>'
      : '';
    return '<div class="rp-scrim ds-backdrop" data-rp-scrim></div>' +
      '<aside class="rp__panel" role="dialog" aria-modal="true" aria-label="' + esc(cfg.ariaLabel || cfg.title || 'Панель') + '">' +
        '<div class="ds-card ds-card--shadow rp__frame">' +
          '<div class="ds-card__header">' +
            '<p class="ds-card__title rp__title"></p>' + closeHtml +
          '</div>' +
          '<div class="ds-card__content" data-rp-slot="body"></div>' +
          '<div class="ds-card__footer ds-card__footer--right"' + (cfg.parts.footer ? '' : ' hidden') + ' data-rp-slot="footer"></div>' +
        '</div>' +
      '</aside>';
  }

  function render(host, config, slots) {
    if (!host) return null;
    var freshLight = collectLightSlots(host);
    if (Object.keys(freshLight).length) host.__rpLightSlots = freshLight;
    var lightSlots = host.__rpLightSlots || freshLight;
    var cfg = normalizeConfig(config);
    var allSlots = collectSlots(cfg, slots, lightSlots);
    var wasOpen = host.__rpConfig && host.__rpConfig.open;
    host.classList.add('rp');
    host.classList.toggle('rp--fixed', !!cfg.fixed);
    host.style.setProperty('--rp-width', cfg.width || '500px');
    host.setAttribute('data-rp-rendered', '1');
    host.innerHTML = template(cfg);
    var titleEl = host.querySelector('.rp__title');
    if (titleEl) titleEl.textContent = cfg.title === null || cfg.title === undefined ? '' : String(cfg.title);
    host.__rpConfig = cfg;
    host.__rpSlots = allSlots;
    host.hidden = !(cfg.open || wasOpen);
    if (!host.hidden) host.setAttribute('data-rp-open', '1'); else host.removeAttribute('data-rp-open');
    fillSlots(host, allSlots);
    emit(host, 'right-panel-rendered', { blockId: host.getAttribute('data-ds-block') || BASE_ID, config: cfg });
    return cfg;
  }
  function update(host, config, slots) { return render(host, config, slots); }

  function open(host) {
    if (!host || !host.__rpConfig) return;
    if (!host.hidden) return;
    host.__rpLastFocus = document.activeElement;
    host.hidden = false;
    host.__rpConfig.open = true;
    host.setAttribute('data-rp-open', '1');
    var closeBtn = host.querySelector('[data-rp-close]');
    if (closeBtn && closeBtn.focus) { try { closeBtn.focus(); } catch (e) { /* фокус */ } }
    emit(host, 'right-panel-open', { blockId: host.getAttribute('data-ds-block') || BASE_ID });
  }
  function close(host, reason) {
    if (!host || !host.__rpConfig) return;
    if (host.hidden) return;
    host.hidden = true;
    host.__rpConfig.open = false;
    host.removeAttribute('data-rp-open');
    var last = host.__rpLastFocus;
    host.__rpLastFocus = null;
    if (last && typeof last.focus === 'function') { try { last.focus(); } catch (e) { /* фокус */ } }
    emit(host, 'right-panel-close', { reason: reason || 'close', blockId: host.getAttribute('data-ds-block') || BASE_ID });
    var hooks = host.__rpConfig.hooks;
    if (hooks && typeof hooks.onClose === 'function') { try { hooks.onClose({ reason: reason || 'close' }, host); } catch (e) { /* hook */ } }
  }
  function closeAll(except) {
    var list = document.querySelectorAll('.rp[data-rp-rendered]');
    for (var i = 0; i < list.length; i++) if (list[i] !== except) close(list[i], 'other-opened');
  }
  function isOpen(host) { return !!(host && !host.hidden && host.__rpConfig && host.__rpConfig.open); }
  function setTitle(host, text) {
    if (!host || !host.__rpConfig) return null;
    host.__rpConfig.title = text === null || text === undefined ? '' : String(text);
    var el = host.querySelector('.rp__title');
    if (el) el.textContent = host.__rpConfig.title;
    return host.__rpConfig.title;
  }
  function getConfig(host) { return host && host.__rpConfig ? clone(host.__rpConfig) : null; }

  function emit(host, name, detail) {
    return window.DSBlockUtil.emit(host, name, detail, host.getAttribute('data-ds-block') || BASE_ID);
  }

  var FOCUSABLE = 'button:not([disabled]):not([hidden]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  function focusables(panel) {
    return toList(panel.querySelectorAll(FOCUSABLE)).filter(function (el) {
      return !el.hidden && el.getAttribute('aria-hidden') !== 'true' && (el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement);
    });
  }
  function openPanels() {
    return toList(document.querySelectorAll('.rp[data-rp-rendered]:not([hidden])'));
  }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var host = t.closest('.rp[data-rp-rendered]');
      if (!host) return;
      if (t.closest('[data-rp-close]')) { close(host, 'close-button'); return; }
      if (t.closest('[data-rp-scrim]') && host.__rpConfig && host.__rpConfig.closeOnBackdrop !== false) close(host, 'backdrop');
    });
    document.addEventListener('keydown', function (e) {
      var opened = openPanels();
      if (e.key === 'Escape') {
        for (var i = 0; i < opened.length; i++) if (!opened[i].__rpConfig || opened[i].__rpConfig.closeOnEsc !== false) close(opened[i], 'escape');
        return;
      }
      if (e.key === 'Tab' && opened.length) {
        var host = opened[opened.length - 1];
        var panel = host.querySelector('.rp__panel');
        if (!panel) return;
        var list = focusables(panel);
        if (!list.length) { e.preventDefault(); panel.focus(); return; }
        var active = document.activeElement;
        var first = list[0], last = list[list.length - 1];
        if (!panel.contains(active)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); return; }
        if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); return; }
        if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
        return;
      }
      var t = e.target;
      if ((e.key === 'Enter' || e.key === ' ') && t && t.closest && t.closest('[data-rp-close]')) {
        var host = t.closest('.rp[data-rp-rendered]');
        if (host) { e.preventDefault(); close(host, 'close-button'); }
      }
    });
  }

  function readHostConfig(host) {
    var cfg = baseConfig();
    var raw = host.getAttribute('data-rp-config');
    if (raw) { try { var parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object') cfg = merge(cfg, parsed); } catch (e) { /* дефолты */ } }
    if (host.hasAttribute('data-rp-title')) cfg.title = host.getAttribute('data-rp-title');
    if (host.hasAttribute('data-rp-aria-label')) cfg.ariaLabel = host.getAttribute('data-rp-aria-label');
    if (host.hasAttribute('data-rp-width')) cfg.width = host.getAttribute('data-rp-width');
    if (host.hasAttribute('data-rp-open')) cfg.open = true;
    if (host.hasAttribute('data-rp-fixed')) cfg.fixed = true;
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = clone(FALLBACK_PARTS);
    for (var i = 0; i < PARTS.length; i++) {
      var p = PARTS[i];
      if (host.hasAttribute('data-rp-' + p)) {
        var v = String(host.getAttribute('data-rp-' + p));
        cfg.parts[p] = !(v === 'off' || v === 'false');
      }
    }
    return normalizeConfig(cfg);
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-rp-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-rp-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], readHostConfig(list[i]));
  }

  function init() { bind(); mountHosts(document); }

  window.RightPanel = {
    __impl: IMPL,
    id: BASE_ID,
    parts: PARTS,
    render: render,
    mount: render,
    update: update,
    open: open,
    close: close,
    closeAll: closeAll,
    isOpen: isOpen,
    setTitle: setTitle,
    getConfig: getConfig
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
