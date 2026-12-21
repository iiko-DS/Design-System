/* alert-dialog — базовая молекула DSBlocks: модальное окно подтверждения/сообщения.
   Единственный источник HTML, CSS и поведения: molecules/base/alert-dialog/.
   Контракт (docs/blocks-architecture.md, раздел 12):
     • разметку строит AlertDialog.render(host, config, slots) / mount / update;
     • страница задаёт пустой хост [data-ds-block="molecules.base.alert-dialog"] и параметры data-ad-*;
     • открытие/закрытие — AlertDialog.open(host)/close(host); расширение — Settings → Slots → Hooks.
   Публичный API: window.AlertDialog
     render/mount/update(host, config, slots), open(host), close(host, reason), isOpen(host),
     setTitle(host, title), setDescription(host, text), getConfig(host).
   События (bubbles): alert-dialog-action {action,label,kind,blockId},
                       alert-dialog-close {reason,blockId},
                       alert-dialog-open {blockId}. */
(function () {
  'use strict';

  if (window.AlertDialog && window.AlertDialog.__impl === 'alert-dialog') return;

  var IMPL = 'alert-dialog';
  var BASE_ID = 'molecules.base.alert-dialog';
  var PARTS = ['close', 'description', 'content', 'footer', 'summary'];
  var FALLBACK_PARTS = { close: true, description: true, content: true, footer: true, summary: false };
  var hasOwn = Object.prototype.hasOwnProperty;
  var dialogSeq = 0;

  var U = window.DSBlockUtil;
  var isEl = U.isEl, toList = U.toList, clone = U.clone, merge = U.merge, esc = U.esc;
  function baseConfig() { return U.config(BASE_ID); }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = clone(FALLBACK_PARTS);
    for (var i = 0; i < PARTS.length; i++) if (cfg.parts[PARTS[i]] === undefined) cfg.parts[PARTS[i]] = FALLBACK_PARTS[PARTS[i]];
    if (Object.prototype.toString.call(cfg.actions) !== '[object Array]') cfg.actions = [];
    if (!cfg.ids || typeof cfg.ids !== 'object') cfg.ids = {};
    cfg.actionsLayout = cfg.actionsLayout === 'column' ? 'column' : 'row';
    cfg.summary = cfg.summary === undefined || cfg.summary === null ? '' : String(cfg.summary);
    return cfg;
  }

  function iconValue(icon) {
    if (!icon) return null;
    if (typeof icon === 'string') return { source: 'base', name: icon };
    if (typeof icon === 'object') {
      var source = icon.source || icon.iconSource || 'base';
      var name = icon.name || icon.icon || '';
      if (!name) return null;
      return { source: source === 'material' ? 'material' : 'base', name: String(name) };
    }
    return null;
  }
  function iconMarkup(icon) {
    var v = iconValue(icon);
    if (!v) return '';
    return '<span class="material-icons" aria-hidden="true">' + esc(v.name) + '</span>';
  }
  var attrsHtml = U.attrsHtml;
  function buttonClasses(style, iconOnly) {
    var p = String(style || (iconOnly ? 'neutral-outlined' : 'neutral-filled')).split('-');
    var color = p[0] || 'neutral';
    var kind = p[1] || (iconOnly ? 'outlined' : 'filled');
    return iconOnly
      ? 'ds-btn-icon ds-btn-icon--m ds-btn-icon--' + color + ' ds-btn-icon--' + kind
      : 'ds-btn ds-btn--m ds-btn--' + color + ' ds-btn--' + kind;
  }
  function renderAction(a, index) {
    if (!a || typeof a !== 'object') return '';
    var key = a.key || a.action || ('action-' + index);
    var iconOnly = !!a.iconOnly;
    var attrs = {};
    if (a.attrs && typeof a.attrs === 'object') for (var k in a.attrs) if (hasOwn.call(a.attrs, k)) attrs[k] = a.attrs[k];
    if (a.elId) attrs.id = a.elId;
    if (a.disabled) attrs.disabled = true;
    if (a.title) attrs.title = a.title;
    if (a.ariaLabel) attrs['aria-label'] = a.ariaLabel;
    if (iconOnly && !attrs['aria-label']) attrs['aria-label'] = a.label || key;
    if (iconOnly && !attrs.title) attrs.title = a.label || key;
    attrs['data-ad-action'] = key;
    var html = '<button type="button" class="' + esc(buttonClasses(a.style, iconOnly)) + '"' + attrsHtml(attrs) + '>';
    if (iconOnly) {
      html += '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(a.icon) + '</span></span>';
    } else {
      if (iconValue(a.icon) && a.iconPosition !== 'right') html += '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(a.icon) + '</span></span>';
      html += '<span class="ds-btn__label">' + esc(a.label || key) + '</span>';
      if (iconValue(a.icon) && a.iconPosition === 'right') html += '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(a.icon) + '</span></span>';
    }
    html += '</button>';
    return html;
  }

  function collectLightSlots(host) {
    var out = {};
    if (!host || !host.children) return out;
    var kids = toList(host.children);
    for (var i = 0; i < kids.length; i++) {
      var node = kids[i];
      var key = node.getAttribute && node.getAttribute('data-ad-slot');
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
      var target = host.querySelector('[data-ad-slot="' + String(key).replace(/"/g, '') + '"]');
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

  function template(host, cfg) {
    if (!host.__adUid) host.__adUid = 'ad-' + (++dialogSeq);
    var uid = host.__adUid;
    var ids = cfg.ids || {};
    var titleId = ids.title || (uid + '-title');
    var descId = ids.description || (uid + '-desc');
    var actionsHtml = '';
    for (var i = 0; i < cfg.actions.length; i++) actionsHtml += renderAction(cfg.actions[i], i);
    var closeHtml = (cfg.parts.close ? '<span class="ds-dialog-header__icon ad__close" role="button" tabindex="0" aria-label="Закрыть" title="Закрыть" data-ad-close><span class="ds-icon-size ds-icon-size--6x ds-icon-size--state"><span class="material-icons" aria-hidden="true">close</span></span></span>' : '');
    var descHtml = cfg.description ? '<span class="ds-dialog-header__description"' + (cfg.parts.description ? '' : ' hidden') + ' id="' + esc(descId) + '"></span>' : '';
    return '<div class="ds-backdrop ad__backdrop" data-ad-backdrop></div>' +
      '<div class="ad__positioner">' +
        '<div class="ds-dialog-view ad__dialog" role="dialog" aria-modal="true" tabindex="-1" aria-labelledby="' + esc(titleId) + '"' + (cfg.description ? ' aria-describedby="' + esc(descId) + '"' : '') + '>' +
          '<div class="ds-dialog-header">' +
            '<div class="ds-dialog-header__title-container">' +
              '<span class="ds-dialog-header__label" id="' + esc(titleId) + '"></span>' +
              closeHtml +
            '</div>' +
            descHtml +
          '</div>' +
          '<div class="ds-dialog-content ad__content" data-ad-slot="content"' + (cfg.parts.content ? '' : ' hidden') + '></div>' +
          '<div class="ds-dialog-view__footer"' + (cfg.parts.footer ? '' : ' hidden') + '>' +
            '<div class="ds-dialog-view__action">' +
              (cfg.parts.summary ? '<span class="ad__summary ds-text-body-s-14-normal-regular" data-ad-slot="summary"' + (cfg.summary ? '' : ' hidden') + '></span>' : '') +
              '<div class="ad__actions' + (cfg.actionsLayout === 'column' ? ' ad__actions--column' : '') + '" data-ad-slot="actions">' + actionsHtml + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function render(host, config, slots) {
    if (!host) return null;
    var freshLight = collectLightSlots(host);
    if (Object.keys(freshLight).length) host.__adLightSlots = freshLight;
    var lightSlots = host.__adLightSlots || freshLight;
    var cfg = normalizeConfig(config);
    var allSlots = collectSlots(cfg, slots, lightSlots);
    host.classList.add('ad');
    host.setAttribute('data-ad-rendered', '1');
    host.hidden = !cfg.open;
    host.innerHTML = template(host, cfg);
    var titleEl = host.querySelector('.ds-dialog-header__label');
    if (titleEl) titleEl.textContent = cfg.title === null || cfg.title === undefined ? '' : String(cfg.title);
    var descEl = host.querySelector('.ds-dialog-header__description');
    if (descEl) descEl.textContent = cfg.description === null || cfg.description === undefined ? '' : String(cfg.description);
    var sumEl = host.querySelector('.ad__summary');
    if (sumEl) { sumEl.textContent = cfg.summary; sumEl.hidden = !cfg.summary; }
    host.__adConfig = cfg;
    host.__adSlots = allSlots;
    fillSlots(host, allSlots);
    emit(host, 'alert-dialog-rendered', { blockId: host.getAttribute('data-ds-block') || BASE_ID, config: cfg });
    /* open() сам показывает окно, ставит фокус и шлёт alert-dialog-open — сюда приходим из скрытого состояния */
    if (cfg.open) { host.hidden = true; open(host); }
    return cfg;
  }
  function update(host, config, slots) { return render(host, config, slots); }

  function focusables(host) {
    return toList(host.querySelectorAll('button:not([disabled]):not([hidden]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return !el.hasAttribute('hidden') && el.offsetParent !== null; });
  }
  function open(host) {
    if (!host || !host.__adConfig) return;
    if (!host.hidden) return;
    host.__adLastFocus = document.activeElement;
    host.hidden = false;
    var cfg = host.__adConfig;
    cfg.open = true;
    host.setAttribute('data-ad-open', '1');
    var target = null;
    var preferred = cfg.actions.filter(function (a) { return a && a.primary; })[0];
    if (preferred && preferred.key) target = host.querySelector('[data-ad-action="' + String(preferred.key).replace(/"/g, '') + '"]');
    if (!target) {
      var list = focusables(host);
      target = list.length ? list[0] : host.querySelector('.ad__dialog');
    }
    if (target && target.focus) { try { target.focus({ preventScroll: true }); } catch (e) { try { target.focus(); } catch (e2) { /* фокус */ } } }
    var dlg = host.querySelector('.ds-dialog-view');
    if (dlg) dlg.scrollTop = 0;
    emit(host, 'alert-dialog-open', { blockId: host.getAttribute('data-ds-block') || BASE_ID });
  }
  function close(host, reason) {
    if (!host || !host.__adConfig) return;
    if (host.hidden) return;
    host.hidden = true;
    host.__adConfig.open = false;
    host.removeAttribute('data-ad-open');
    var last = host.__adLastFocus;
    host.__adLastFocus = null;
    if (last && typeof last.focus === 'function') { try { last.focus(); } catch (e) { /* фокус */ } }
    emit(host, 'alert-dialog-close', { reason: reason || 'close', blockId: host.getAttribute('data-ds-block') || BASE_ID });
    var hooks = host.__adConfig.hooks;
    if (hooks && typeof hooks.onClose === 'function') { try { hooks.onClose({ reason: reason || 'close' }, host); } catch (e) { /* hook */ } }
  }
  function isOpen(host) { return !!(host && !host.hidden && host.__adConfig && host.__adConfig.open); }
  function setTitle(host, title) {
    if (!host || !host.__adConfig) return null;
    host.__adConfig.title = title === null || title === undefined ? '' : String(title);
    var el = host.querySelector('.ds-dialog-header__label');
    if (el) el.textContent = host.__adConfig.title;
    return host.__adConfig.title;
  }
  function setDescription(host, text) {
    if (!host || !host.__adConfig) return null;
    host.__adConfig.description = text === null || text === undefined ? '' : String(text);
    var el = host.querySelector('.ds-dialog-header__description');
    if (el) el.textContent = host.__adConfig.description;
    return host.__adConfig.description;
  }
  function getConfig(host) { return host && host.__adConfig ? clone(host.__adConfig) : null; }
  /* итог в подвале слева от кнопок (часть summary): сумма/счётчик окна проверки и сводки */
  function setSummary(host, text) {
    if (!host || !host.__adConfig) return null;
    host.__adConfig.summary = text === null || text === undefined ? '' : String(text);
    var el = host.querySelector('.ad__summary');
    if (el) { el.textContent = host.__adConfig.summary; el.hidden = !host.__adConfig.summary; }
    return host.__adConfig.summary;
  }

  function emit(host, name, detail) {
    return window.DSBlockUtil.emit(host, name, detail, host.getAttribute('data-ds-block') || BASE_ID);
  }
  function emitAction(host, detail) {
    var cfg = host.__adConfig;
    detail.blockId = host.getAttribute('data-ds-block') || BASE_ID;
    detail.config = cfg || null;
    emit(host, 'alert-dialog-action', detail);
    var hooks = cfg && cfg.hooks;
    if (hooks && typeof hooks.onAction === 'function') { try { hooks.onAction(detail, host); } catch (e) { /* hook */ } }
  }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var host = t.closest('.ad[data-ad-rendered]');
      if (!host) return;
      if (t.closest('[data-ad-backdrop]')) {
        if (host.__adConfig && host.__adConfig.closeOnBackdrop !== false) close(host, 'backdrop');
        return;
      }
      if (t.closest('[data-ad-close]')) { close(host, 'close-button'); return; }
      var btn = t.closest('[data-ad-action]');
      if (btn && host.contains(btn)) {
        if (btn.disabled) return;
        var lbl = btn.querySelector('.ds-btn__label');
        var action = btn.getAttribute('data-ad-action') || '';
        var detail = { action: action, label: (lbl ? lbl.textContent : (btn.getAttribute('aria-label') || btn.textContent || '')).replace(/^\s+|\s+$/g, ''), kind: 'action' };
        var cfg = host.__adConfig || {};
        var def = null;
        for (var i = 0; i < (cfg.actions || []).length; i++) if (String(cfg.actions[i].key || cfg.actions[i].action) === String(action)) def = cfg.actions[i];
        emitAction(host, detail);
        if (!def || def.close !== false) close(host, 'action:' + action);
      }
    });
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      var host = t && t.closest ? t.closest('.ad[data-ad-rendered]') : null;
      /* фокус мог уйти из диалога (программный фокус, событие на document) — берём открытый модал */
      if (!host && e.key === 'Escape') {
        var openList = document.querySelectorAll('.ad[data-ad-rendered]:not([hidden])');
        for (var i = 0; i < openList.length; i++) {
          if (openList[i].__adConfig && openList[i].__adConfig.open) { host = openList[i]; break; }
        }
      }
      if (!host) return;
      var cfg = host.__adConfig || {};
      if (e.key === 'Escape') {
        if (cfg.closeOnEsc !== false) { e.preventDefault(); close(host, 'escape'); }
        return;
      }
      if (e.key === 'Tab') {
        var list = focusables(host);
        if (!list.length) { e.preventDefault(); return; }
        var first = list[0], last = list[list.length - 1];
        if (e.shiftKey && (t === first || !host.contains(t))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && t === last) { e.preventDefault(); first.focus(); }
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && t && t.closest && t.closest('[data-ad-close]')) {
        e.preventDefault(); close(host, 'close-button');
      }
    });
  }

  function readHostConfig(host) {
    var cfg = baseConfig();
    var raw = host.getAttribute('data-ad-config');
    if (raw) { try { var parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object') cfg = merge(cfg, parsed); } catch (e) { /* дефолты */ } }
    if (host.hasAttribute('data-ad-title')) cfg.title = host.getAttribute('data-ad-title');
    if (host.hasAttribute('data-ad-description')) cfg.description = host.getAttribute('data-ad-description');
    if (host.hasAttribute('data-ad-open')) cfg.open = true;
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = clone(FALLBACK_PARTS);
    for (var i = 0; i < PARTS.length; i++) {
      var p = PARTS[i];
      if (host.hasAttribute('data-ad-' + p)) {
        var v = String(host.getAttribute('data-ad-' + p));
        cfg.parts[p] = !(v === 'off' || v === 'false');
      }
    }
    return normalizeConfig(cfg);
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-ad-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-ad-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], readHostConfig(list[i]));
  }

  function init() { bind(); mountHosts(document); }

  window.AlertDialog = {
    __impl: IMPL,
    id: BASE_ID,
    parts: PARTS,
    render: render,
    mount: render,
    update: update,
    open: open,
    close: close,
    isOpen: isOpen,
    setTitle: setTitle,
    setDescription: setDescription,
    setSummary: setSummary,
    getConfig: getConfig
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
