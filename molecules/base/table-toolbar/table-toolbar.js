/* table-toolbar — базовая молекула DSBlocks: панель управления таблицей.
   Единственный источник HTML, CSS и поведения блока: molecules/base/table-toolbar/.
   Контракт (docs/blocks-architecture.md, раздел 12):
     • разметку строит TableToolbar.render(host, config, slots) / mount / update;
     • страница задаёт пустой хост [data-ds-block="molecules.base.table-toolbar"] и параметры data-tt-*;
     • расширение — Settings → Slots → Hooks: settings/config (parts, title, mode, actions, primaryAction),
       slots (config.slots или дочерние узлы [data-tt-slot]) и hooks (onAction / onClearSelection);
     • режимы default | selection: один блок, два состояния полосы.
   Публичный API: window.TableToolbar
     render/mount/update(host, config, slots), setMode(host, mode), setSelectedCount(host, n),
     setState(host, state), getState(host), setTitle(host, title), apply(root).
   События (bubbles): table-toolbar-action {action,label,kind,blockId,config,state},
                       table-toolbar-clear-selection {count,blockId,config,state},
                       table-toolbar-state {mode,selectedCount,blockId},
                       table-toolbar-rendered {blockId,config,state}. */
(function () {
  'use strict';

  if (window.TableToolbar && window.TableToolbar.__impl === 'table-toolbar') return;

  var IMPL = 'table-toolbar';
  var BASE_ID = 'molecules.base.table-toolbar';
  var PARTS = ['title', 'after', 'filters', 'chips', 'selection', 'actions'];
  var FALLBACK_PARTS = { title: true, after: true, filters: true, chips: false, selection: true, actions: true };
  var hasOwn = Object.prototype.hasOwnProperty;

  var U = window.DSBlockUtil;
  var isEl = U.isEl, toList = U.toList, clone = U.clone, merge = U.merge, esc = U.esc;
  function baseConfig() { return U.config(BASE_ID); }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = clone(FALLBACK_PARTS);
    for (var i = 0; i < PARTS.length; i++) if (cfg.parts[PARTS[i]] === undefined) cfg.parts[PARTS[i]] = FALLBACK_PARTS[PARTS[i]];
    if (Object.prototype.toString.call(cfg.actions) !== '[object Array]') cfg.actions = [];
    if (cfg.primaryAction && typeof cfg.primaryAction !== 'object') cfg.primaryAction = null;
    if (cfg.mode !== 'selection') cfg.mode = 'default';
    var n = Number(cfg.selectedCount);
    cfg.selectedCount = isFinite(n) && n > 0 ? Math.floor(n) : 0;
    if (!cfg.ids || typeof cfg.ids !== 'object') cfg.ids = {};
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
    if (v.source === 'material') return '<span class="material-icons" aria-hidden="true">' + esc(v.name) + '</span>';
    var url = iconUrl(v.name);
    if (!url) return '<span class="material-icons" aria-hidden="true">' + esc(v.name) + '</span>';
    return '<img data-tt-icon="' + esc(v.name) + '" width="20" height="20" alt="" src="' + esc(url) + '">';
  }
  function iconUrl(name) {
    /* Базовые SVG-иконки берём из molecules/base/header-content только если она уже подключена;
       у table-toolbar своих SVG нет — по умолчанию используются Material Icons ДС. */
    if (window.HeaderContent && window.HeaderContent.__impl === 'header-content') {
      var ss = document.getElementsByTagName('script');
      for (var i = ss.length - 1; i >= 0; i--) {
        if (/molecules\/base\/header-content\/header-content\.js/.test(ss[i].src || '')) {
          return ss[i].src.replace(/header-content\.js.*$/, '') + 'icon-' + name + '.svg';
        }
      }
    }
    return '';
  }
  var attrsHtml = U.attrsHtml;
  function buttonClasses(style, iconOnly, size) {
    var p = String(style || (iconOnly ? 'neutral-outlined' : 'neutral-filled')).split('-');
    var color = p[0] || 'neutral';
    var kind = p[1] || (iconOnly ? 'outlined' : 'filled');
    /* размер по умолчанию — s (кнопки 28 px, полоса 28 px); size: 'm' возвращает прежний M (36 px) */
    var sz = size === 'm' ? 'm' : 's';
    return iconOnly
      ? 'ds-btn-icon ds-btn-icon--' + sz + ' ds-btn-icon--' + color + ' ds-btn-icon--' + kind
      : 'ds-btn ds-btn--' + sz + ' ds-btn--' + color + ' ds-btn--' + kind;
  }
  function applyLabel(template, n) {
    return String(template === null || template === undefined ? '' : template).replace(/\{n\}/g, String(n));
  }
  function renderAction(a, index, extraAttr, cfgSize) {
    if (!a || typeof a !== 'object') return '';
    var key = a.key || a.action || ('action-' + index);
    var icon = iconValue(a.icon);
    var iconOnly = !!a.iconOnly;
    var attrs = {};
    if (a.attrs && typeof a.attrs === 'object') for (var k in a.attrs) if (hasOwn.call(a.attrs, k)) attrs[k] = a.attrs[k];
    if (a.elId) attrs.id = a.elId;
    if (a.hidden) attrs.hidden = true;
    if (a.disabled) attrs.disabled = true;
    if (a.title) attrs.title = a.title;
    if (a.ariaLabel) attrs['aria-label'] = a.ariaLabel;
    if (iconOnly && !attrs['aria-label']) attrs['aria-label'] = a.label || key;
    if (iconOnly && !attrs.title) attrs.title = a.label || key;
    attrs[extraAttr || 'data-tt-action'] = key;
    var sz = a.size === 'm' ? 'm' : (a.size === 's' ? 's' : (cfgSize === 'm' ? 'm' : 's'));
    var html = '<button type="button" class="' + esc(buttonClasses(a.style, iconOnly, sz)) + '"' + attrsHtml(attrs) + '>';
    if (iconOnly) {
      html += '<span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(a.icon) + '</span></span>';
    } else {
      if (icon && a.iconPosition !== 'right') html += '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(a.icon) + '</span></span>';
      html += '<span class="ds-btn__label">' + esc(a.label || key) + '</span>';
      if (icon && a.iconPosition === 'right') html += '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(a.icon) + '</span></span>';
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
      var key = node.getAttribute && node.getAttribute('data-tt-slot');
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
      var target = host.querySelector('[data-tt-slot="' + String(key).replace(/"/g, '') + '"]');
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

  function selectionVisible(mode, cfg) {
    return mode === 'selection' && !!cfg.parts.selection;
  }
  function primaryVisible(mode, cfg) {
    var p = cfg.primaryAction;
    if (!p) return false;
    if (!cfg.parts.actions) return false;
    return mode === 'selection' || !!p.showInDefault;
  }

  function template(cfg, mode, count) {
    var ids = cfg.ids || {};
    var titleId = ids.title ? ' id="' + esc(ids.title) + '"' : '';
    var selId = ids.selection ? ' id="' + esc(ids.selection) + '"' : '';
    var countId = ids.count ? ' id="' + esc(ids.count) + '"' : '';
    var clearId = ids.clear ? ' id="' + esc(ids.clear) + '"' : '';
    var primaryId = ids.primary ? ' id="' + esc(ids.primary) + '"' : '';
    var filtersId = ids.filters ? ' id="' + esc(ids.filters) + '"' : '';
    var chipsId = ids.chips ? ' id="' + esc(ids.chips) + '"' : '';
    var actionsId = ids.actions ? ' id="' + esc(ids.actions) + '"' : '';
    var afterId = ids.after ? ' id="' + esc(ids.after) + '"' : '';
    var selAfterId = ids.selectionAfter ? ' id="' + esc(ids.selectionAfter) + '"' : '';

    var titleText = esc(cfg.title || '');
    var selTpl = String(cfg.selectionLabel || 'Выбрано: {n}');
    var selIdx = selTpl.indexOf('{n}');
    var selPrefix = selIdx === -1 ? selTpl : selTpl.slice(0, selIdx);
    var selSuffix = selIdx === -1 ? '' : selTpl.slice(selIdx + 3);
    var selLabelHtml = (selPrefix ? '<span data-tt-selection-prefix>' + esc(selPrefix) + '</span>' : '') +
      '<span data-tt-count-el' + countId + '>' + esc(String(count)) + '</span>' +
      (selSuffix ? '<span data-tt-selection-suffix>' + esc(selSuffix) + '</span>' : '');
    var clearLabel = esc(cfg.clearLabel || 'Очистить выбор');
    var clearIcon = iconMarkup(cfg.clearIcon || { source: 'material', name: 'close' });

    var actionsHtml = '';
    for (var i = 0; i < cfg.actions.length; i++) actionsHtml += renderAction(cfg.actions[i], i, 'data-tt-action', cfg.size);

    var primaryHtml = '';
    if (cfg.primaryAction) {
      var p = cfg.primaryAction;
      var pAttrs = {};
      if (p.attrs && typeof p.attrs === 'object') for (var k in p.attrs) if (hasOwn.call(p.attrs, k)) pAttrs[k] = p.attrs[k];
      if (p.elId && !primaryId) primaryId = ' id="' + esc(p.elId) + '"';
      if (p.key || p.action) pAttrs['data-tt-primary'] = p.key || p.action;
      if (p.disabled) pAttrs.disabled = true;
      var pLabel = p.countTemplate ? applyLabel(p.countTemplate, count) : applyLabel(p.label || p.key || '', count);
      var pIcon = iconValue(p.icon);
      var pStyle = p.style || 'accent-outlined';
      primaryHtml = '<button type="button"' + primaryId + ' class="' + esc(buttonClasses(pStyle, false, p.size === 'm' ? 'm' : (cfg.size === 'm' ? 'm' : 's'))) + ' tha__primary"' + attrsHtml(pAttrs) + '>' +
        (pIcon && p.iconPosition !== 'right' ? '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(p.icon) + '</span></span>' : '') +
        '<span class="ds-btn__label">' + esc(pLabel) + '</span>' +
        (pIcon && p.iconPosition === 'right' ? '<span class="ds-btn__icon"><span class="ds-icon-size ds-icon-size--5x">' + iconMarkup(p.icon) + '</span></span>' : '') +
        '</button>';
    }

    return '<div class="tha__left">' +
        '<span class="tha__title"' + titleId + ' data-tt-title>' + titleText + '</span>' +
        '<div class="tha__after"' + afterId + ' data-tt-slot="afterTitle"></div>' +
        '<div class="tha__filters"' + filtersId + ' data-tt-slot="filters"></div>' +
        '<div class="tha__chips"' + chipsId + ' data-tt-slot="chips"></div>' +
        '<span class="tha__sel"' + selId + ' data-tt-selection>' +
          '<span class="tha__title" data-tt-selection-label>' + selLabelHtml + '</span>' +
          '<span class="tha__after"' + selAfterId + ' data-tt-slot="selectionLeft"></span>' +
          '<button type="button" class="tha__text-action"' + clearId + ' data-tt-clear aria-label="' + clearLabel + '" title="' + clearLabel + '">' +
            '<span class="ds-icon-size ds-icon-size--5x ds-icon-size--state">' + clearIcon + '</span>' +
          '</button>' +
        '</span>' +
      '</div>' +
      '<div class="tha__right">' +
        '<span class="tha__actions"' + actionsId + ' data-tt-slot="actions">' + actionsHtml + '</span>' +
        primaryHtml +
      '</div>';
  }

  function syncVisibility(host) {
    var cfg = host.__ttConfig;
    var state = host.__ttState;
    if (!cfg || !state) return;
    var selection = selectionVisible(state.mode, cfg);
    host.classList.toggle('tha--selection', selection);
    host.setAttribute('data-tt-mode', state.mode);
    host.setAttribute('data-tt-count', String(state.selectedCount));
    var selEl = host.querySelector('[data-tt-selection]');
    if (selEl) selEl.setAttribute('aria-hidden', selection ? 'false' : 'true');
    var labelEl = host.querySelector('[data-tt-selection-label]');
    if (labelEl) {
      var tpl = String(cfg.selectionLabel || 'Выбрано: {n}');
      var idx = tpl.indexOf('{n}');
      var pre = labelEl.querySelector('[data-tt-selection-prefix]');
      var suf = labelEl.querySelector('[data-tt-selection-suffix]');
      var cnt = labelEl.querySelector('[data-tt-count-el]');
      if (pre) pre.textContent = idx === -1 ? tpl : tpl.slice(0, idx);
      if (suf) suf.textContent = idx === -1 ? '' : tpl.slice(idx + 3);
      if (cnt) cnt.textContent = String(state.selectedCount);
      if (!pre && !suf && !cnt) labelEl.textContent = applyLabel(tpl, state.selectedCount);
    }
    var primary = host.querySelector('[data-tt-primary]');
    if (primary) {
      var visible = primaryVisible(state.mode, cfg);
      primary.hidden = !visible;
      var p = cfg.primaryAction || {};
      var text = p.countTemplate ? applyLabel(p.countTemplate, state.selectedCount) : applyLabel(p.label || p.key || '', state.selectedCount);
      var label = primary.querySelector('.ds-btn__label');
      if (label) label.textContent = text;
      primary.disabled = (state.selectedCount === 0 && !p.allowEmpty) || !!p.forceDisabled;
    }
    for (var i = 0; i < PARTS.length; i++) {
      var part = PARTS[i];
      if (cfg.parts[part]) host.removeAttribute('data-tt-' + part);
      else host.setAttribute('data-tt-' + part, 'off');
    }
  }

  function render(host, config, slots) {
    if (!host) return null;
    var freshLight = collectLightSlots(host);
    if (Object.keys(freshLight).length) host.__ttLightSlots = freshLight;
    var lightSlots = host.__ttLightSlots || freshLight;
    var cfg = normalizeConfig(config);
    var allSlots = collectSlots(cfg, slots, lightSlots);
    var count = cfg.selectedCount;
    var mode = cfg.mode === 'selection' || (cfg.autoMode !== false && count > 0) ? 'selection' : 'default';
    host.innerHTML = template(cfg, mode, count);
    host.classList.add('tha');
    host.classList.toggle('tha--s', cfg.size !== 'm');
    host.setAttribute('data-tt-rendered', '1');
    host.__ttConfig = cfg;
    host.__ttSlots = allSlots;
    host.__ttState = { mode: mode, selectedCount: count };
    syncVisibility(host);
    fillSlots(host, allSlots);
    var detail = { blockId: host.getAttribute('data-ds-block') || BASE_ID, config: cfg, state: clone(host.__ttState) };
    emit(host, 'table-toolbar-rendered', detail);
    return cfg;
  }
  function update(host, config, slots) { return render(host, config, slots); }

  function setState(host, state) {
    if (!host || !host.__ttState) return null;
    state = state || {};
    var cfg = host.__ttConfig;
    if (state.selectedCount !== undefined) {
      var n = Number(state.selectedCount);
      host.__ttState.selectedCount = isFinite(n) && n > 0 ? Math.floor(n) : 0;
    }
    if (state.mode === 'selection' || state.mode === 'default') host.__ttState.mode = state.mode;
    else if (state.selectedCount !== undefined && cfg.autoMode !== false) {
      host.__ttState.mode = host.__ttState.selectedCount > 0 ? 'selection' : 'default';
    }
    if (state.title !== undefined) {
      var titleEl = host.querySelector('[data-tt-title]');
      if (titleEl) titleEl.textContent = String(state.title);
    }
    syncVisibility(host);
    var detail = { blockId: host.getAttribute('data-ds-block') || BASE_ID, mode: host.__ttState.mode, selectedCount: host.__ttState.selectedCount };
    emit(host, 'table-toolbar-state', detail);
    return clone(host.__ttState);
  }
  function setMode(host, mode) { return setState(host, { mode: mode === 'selection' ? 'selection' : 'default' }); }
  function setSelectedCount(host, n) { return setState(host, { selectedCount: n }); }
  function getState(host) { return host && host.__ttState ? clone(host.__ttState) : null; }
  function setTitle(host, title) { return setState(host, { title: title === null || title === undefined ? '' : String(title) }); }

  function emit(host, name, detail) {
    return window.DSBlockUtil.emit(host, name, detail, host.getAttribute('data-ds-block') || BASE_ID);
  }
  function emitAction(host, detail) {
    var cfg = host.__ttConfig;
    detail.blockId = host.getAttribute('data-ds-block') || BASE_ID;
    detail.config = cfg || null;
    detail.state = host.__ttState ? clone(host.__ttState) : null;
    emit(host, 'table-toolbar-action', detail);
    var hooks = cfg && cfg.hooks;
    if (hooks && typeof hooks.onAction === 'function') { try { hooks.onAction(detail, host); } catch (e) { /* hook не должен ломать блок */ } }
  }
  function emitClear(host) {
    var cfg = host.__ttConfig;
    var detail = {
      blockId: host.getAttribute('data-ds-block') || BASE_ID,
      config: cfg || null,
      state: host.__ttState ? clone(host.__ttState) : null,
      count: host.__ttState ? host.__ttState.selectedCount : 0
    };
    emit(host, 'table-toolbar-clear-selection', detail);
    var hooks = cfg && cfg.hooks;
    if (hooks && typeof hooks.onClearSelection === 'function') { try { hooks.onClearSelection(detail, host); } catch (e) { /* hook */ } }
    if (!cfg || cfg.autoReset !== false) setState(host, { selectedCount: 0, mode: 'default' });
  }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var host = t.closest('.tha[data-tt-rendered]');
      if (!host) return;
      var clear = t.closest('[data-tt-clear]');
      if (clear && host.contains(clear)) { e.preventDefault(); emitClear(host); return; }
      var primary = t.closest('[data-tt-primary]');
      if (primary && host.contains(primary)) {
        if (primary.disabled || primary.hasAttribute('hidden')) return;
        emitAction(host, {
          action: primary.getAttribute('data-tt-primary') || 'primary',
          label: (primary.querySelector('.ds-btn__label') ? primary.querySelector('.ds-btn__label').textContent : primary.textContent || '').replace(/^\s+|\s+$/g, ''),
          kind: 'primary'
        });
        return;
      }
      var actionBtn = t.closest('[data-tt-action]');
      if (actionBtn && host.contains(actionBtn)) {
        if (actionBtn.disabled || actionBtn.hasAttribute('hidden')) return;
        var lblEl = actionBtn.querySelector('.ds-btn__label');
        emitAction(host, {
          action: actionBtn.getAttribute('data-tt-action') || '',
          label: (lblEl ? lblEl.textContent : (actionBtn.getAttribute('aria-label') || actionBtn.textContent || '')).replace(/^\s+|\s+$/g, ''),
          kind: 'action'
        });
      }
    });
  }

  function readHostConfig(host) {
    var cfg = baseConfig();
    var raw = host.getAttribute('data-tt-config');
    if (raw) {
      try { var parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object') cfg = merge(cfg, parsed); } catch (e) { /* некорректный JSON — дефолты */ }
    }
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = clone(FALLBACK_PARTS);
    for (var i = 0; i < PARTS.length; i++) {
      var p = PARTS[i];
      if (host.hasAttribute('data-tt-' + p)) {
        var v = String(host.getAttribute('data-tt-' + p));
        cfg.parts[p] = !(v === 'off' || v === 'false');
      }
    }
    if (host.hasAttribute('data-tt-mode')) cfg.mode = host.getAttribute('data-tt-mode');
    if (host.hasAttribute('data-tt-count')) cfg.selectedCount = Number(host.getAttribute('data-tt-count')) || 0;
    if (host.hasAttribute('data-tt-title')) cfg.title = host.getAttribute('data-tt-title');
    if (host.hasAttribute('data-tt-selection-label')) cfg.selectionLabel = host.getAttribute('data-tt-selection-label');
    if (host.hasAttribute('data-tt-clear-label')) cfg.clearLabel = host.getAttribute('data-tt-clear-label');
    return normalizeConfig(cfg);
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-tt-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-tt-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], readHostConfig(list[i]));
  }

  function init() { bind(); mountHosts(document); }

  window.TableToolbar = {
    __impl: IMPL,
    id: BASE_ID,
    parts: PARTS,
    render: render,
    mount: render,
    update: update,
    setMode: setMode,
    setSelectedCount: setSelectedCount,
    setState: setState,
    getState: getState,
    setTitle: setTitle
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
