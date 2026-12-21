/* search-select — базовая молекула DSBlocks: поисковый мультивыбор.
   Единственный источник разметки, CSS и поведения — molecules/base/search-select/.
   Публичный API: window.SearchSelect
     render / mount / update(host, config), open(host), close(host, reason), isOpen(host),
     getValue(host), setValue(host, value), setOptions(host, options), getQuery(host), setQuery(host, q),
     getConfig(host), applyAll(scope).
   События (bubbles): search-select-change {value, blockId},
                       search-select-apply {value, blockId},
                       search-select-cancel {blockId},
                       search-select-open / search-select-close {reason, blockId}. */
(function () {
  'use strict';

  if (window.SearchSelect && window.SearchSelect.__impl === 'search-select') return;

  var IMPL = 'search-select';
  var BASE_ID = 'molecules.base.search-select';
  var hasOwn = Object.prototype.hasOwnProperty;
  var U = window.DSBlockUtil;
  if (!U) throw new Error('search-select: DSBlockUtil не загружен');
  var clone = U.clone, merge = U.merge, esc = U.esc, toList = U.toList, emitU = U.emit;

  var LABEL_FALLBACK = { empty: 'Ничего не найдено', selectAll: 'Выбрать все', cancel: 'Отмена', apply: 'Применить' };
  var PARTS_FALLBACK = { trigger: true, search: true, selectAll: false, footer: false };

  function baseConfig() { return U.config(BASE_ID); }
  function normOptions(list) {
    var out = [];
    if (Object.prototype.toString.call(list) !== '[object Array]') return out;
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      if (o === null || o === undefined) continue;
      if (typeof o === 'object') {
        var v = o.value !== undefined ? o.value : (o.id !== undefined ? o.id : i);
        var l = o.label !== undefined ? o.label : (o.title !== undefined ? o.title : v);
        out.push({ value: String(v), label: String(l) });
      } else out.push({ value: String(o), label: String(o) });
    }
    return out;
  }
  function normValue(raw, multiple) {
    var arr = [];
    if (Object.prototype.toString.call(raw) === '[object Array]') arr = raw;
    else if (raw !== undefined && raw !== null && raw !== '') arr = [raw];
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] === null || arr[i] === undefined) continue;
      var v = String(arr[i]);
      if (out.indexOf(v) === -1) out.push(v);
    }
    if (multiple === false) return out.length ? [out[0]] : [];
    return out;
  }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    cfg.options = normOptions(cfg.options);
    if (!cfg.labels || typeof cfg.labels !== 'object') cfg.labels = {};
    for (var k in LABEL_FALLBACK) if (hasOwn.call(LABEL_FALLBACK, k) && !cfg.labels[k]) cfg.labels[k] = LABEL_FALLBACK[k];
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = clone(PARTS_FALLBACK);
    for (var p in PARTS_FALLBACK) if (hasOwn.call(PARTS_FALLBACK, p) && cfg.parts[p] === undefined) cfg.parts[p] = PARTS_FALLBACK[p];
    cfg.multiple = cfg.multiple !== false;
    cfg.disabled = cfg.disabled === true;
    cfg.embedded = cfg.embedded === true;
    if (cfg.label === undefined || cfg.label === null) cfg.label = '';
    if (cfg.placeholder === undefined || cfg.placeholder === null) cfg.placeholder = '';
    if (cfg.searchPlaceholder === undefined || cfg.searchPlaceholder === null) cfg.searchPlaceholder = 'Поиск';
    if (cfg.width === undefined || cfg.width === null) cfg.width = '';
    if (cfg.panelMaxHeight === undefined || cfg.panelMaxHeight === null) cfg.panelMaxHeight = '';
    if (!cfg.ids || typeof cfg.ids !== 'object') cfg.ids = {};
    cfg.value = normValue(cfg.value, cfg.multiple);
    return cfg;
  }

  function hostOf(el) { return el && el.closest ? el.closest('[data-ss-rendered]') : null; }
  function blockId(host) { return host.getAttribute('data-ds-block') || BASE_ID; }
  function emit(host, name, detail) { return emitU(host, name, detail || {}, blockId(host)); }
  function opts(host) { return (host.__ssConfig && host.__ssConfig.options) || []; }
  function labelOf(host, value) {
    var list = opts(host);
    for (var i = 0; i < list.length; i++) if (list[i].value === value) return list[i].label;
    return value;
  }
  function displayValue(host, values, cfg) {
    if (!values.length) return { text: cfg.placeholder || '', filled: false };
    var labels = [];
    for (var i = 0; i < values.length; i++) labels.push(labelOf(host, values[i]));
    return { text: labels.join(', '), filled: true };
  }
  function visibleOptions(host) {
    var q = String(host.__ssQuery || '').replace(/^\s+|\s+$/g, '').toLowerCase();
    if (!q) return opts(host).slice();
    var out = [];
    var list = opts(host);
    for (var i = 0; i < list.length; i++) {
      if (list[i].label.toLowerCase().indexOf(q) !== -1 || list[i].value.toLowerCase().indexOf(q) !== -1) out.push(list[i]);
    }
    return out;
  }
  function currentSelection(host) {
    var cfg = host.__ssConfig;
    if (cfg.parts.footer === true) return (host.__ssDraft || []).slice();
    return (cfg.value || []).slice();
  }
  function triggerHtml(host, cfg, values) {
    var dv = displayValue(host, values, cfg);
    return '<div class="ss__trigger" role="combobox" tabindex="' + (cfg.disabled ? '-1' : '0') + '" aria-haspopup="listbox" aria-expanded="' + (host.__ssOpen ? 'true' : 'false') + '"' + (cfg.disabled ? ' aria-disabled="true"' : '') + (cfg.label ? ' aria-label="' + esc(cfg.label) + '"' : '') + ' data-ss-trigger>' +
      '<div class="ds-input ds-input--m ' + (dv.filled ? 'ds-input--populated' : 'ds-input--empty') + '">' +
        '<div class="ds-input__frame"><div class="ds-input__content">' +
          (cfg.label ? '<span class="ds-input__label">' + esc(cfg.label) + '</span>' : '') +
          '<span class="ds-input__field" data-ss-value>' + esc(dv.text) + '</span>' +
        '</div>' +
        '<span class="ds-input__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">arrow_drop_down</span></span></span></div>' +
      '</div>' +
    '</div>';
  }
  function footerHtml(cfg) {
    if (cfg.parts.footer !== true) return '';
    return '<div class="ss__footer">' +
      '<button type="button" class="ds-btn ds-btn--s ds-btn--neutral ds-btn--outlined" data-ss-cancel><span class="ds-btn__label">' + esc(cfg.labels.cancel) + '</span></button>' +
      '<button type="button" class="ds-btn ds-btn--s ds-btn--accent ds-btn--filled" data-ss-apply><span class="ds-btn__label">' + esc(cfg.labels.apply) + '</span></button>' +
    '</div>';
  }
  function template(host, cfg) {
    var styleAttr = cfg.panelMaxHeight ? ' style="max-height:' + esc(cfg.panelMaxHeight) + ';"' : '';
    var wrapStyle = cfg.width ? ' style="width:' + esc(cfg.width) + ';"' : '';
    var panel = cfg.embedded
      ? '<div class="ss__panel ss__panel--inline" data-ss-panel' + styleAttr + '>'
      : '<div class="ss__panel" data-ss-panel' + styleAttr + (host.__ssOpen ? '' : ' hidden') + '>';
    return '<div class="ss' + (host.__ssOpen ? ' ss--open' : '') + (cfg.embedded ? ' ss--embedded' : '') + '" data-ss-root' + wrapStyle + '>' +
      (!cfg.embedded && cfg.parts.trigger !== false ? triggerHtml(host, cfg, currentSelection(host)) : '') +
      panel +
        (cfg.parts.search !== false ? '<div class="ss__search"><div class="ds-search">' +
          '<span class="ds-search__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">search</span></span></span>' +
          '<input class="ds-search__label ss__search-input" type="text" data-ss-search value="' + esc(host.__ssQuery || '') + '" placeholder="' + esc(cfg.searchPlaceholder) + '" aria-label="' + esc(cfg.searchPlaceholder || 'Поиск') + '" autocomplete="off">' +
          '<button type="button" class="ss__clear" data-ss-clear aria-label="Очистить поиск" hidden><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">close</span></span></button>' +
        '</div></div>' : '') +
        (cfg.parts.selectAll === true ? '<div class="ss__all" data-ss-all-wrap>' +
          '<div class="ss__opt ss__opt--all" data-ss-all-row>' +
            '<label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox" data-ss-all tabindex="-1" aria-hidden="true"><span class="ds-checkbox__box"></span></label>' +
            '<span class="ss__opt-label">' + esc(cfg.labels.selectAll) + '</span>' +
          '</div>' +
        '</div>' : '') +
        '<div class="ss__list" role="listbox"' + (cfg.multiple ? ' aria-multiselectable="true"' : '') + ' data-ss-list></div>' +
        '<div class="ss__empty" data-ss-empty hidden>' + esc(cfg.labels.empty) + '</div>' +
        footerHtml(cfg) +
      '</div>' +
    '</div>';
  }
  function optionRowHtml(sel, multiple, active, value, label) {
    var mark = multiple
      ? '<label class="ds-checkbox ss__check"><input class="ds-checkbox__input" type="checkbox" tabindex="-1" aria-hidden="true"' + (sel ? ' checked' : '') + '><span class="ds-checkbox__box"></span></label>'
      : '<span class="ss__radio" aria-hidden="true"></span>';
    return '<div class="ss__opt' + (active ? ' ss__opt--active' : '') + '" role="option" tabindex="-1" data-ss-opt="' + esc(value) + '" aria-selected="' + (sel ? 'true' : 'false') + '">' +
      mark + '<span class="ss__opt-label">' + esc(label) + '</span></div>';
  }
  function listHtml(host) {
    var cfg = host.__ssConfig;
    var sel = currentSelection(host);
    var list = visibleOptions(host);
    var html = '';
    for (var i = 0; i < list.length; i++) {
      html += optionRowHtml(sel.indexOf(list[i].value) !== -1, cfg.multiple, i === host.__ssActive, list[i].value, list[i].label);
    }
    return html;
  }
  function syncPanel(host) {
    var cfg = host.__ssConfig;
    var root = host.querySelector('[data-ss-root]');
    if (!root) return;
    var sel = currentSelection(host);
    var visible = visibleOptions(host);
    var listEl = root.querySelector('[data-ss-list]');
    if (listEl) { listEl.innerHTML = listHtml(host); listEl.hidden = visible.length === 0; }
    var emptyEl = root.querySelector('[data-ss-empty]');
    if (emptyEl) emptyEl.hidden = visible.length > 0;
    if (cfg.parts.selectAll === true) {
      var all = root.querySelector('[data-ss-all]');
      if (all) {
        var count = 0;
        for (var i = 0; i < visible.length; i++) if (sel.indexOf(visible[i].value) !== -1) count++;
        all.checked = visible.length > 0 && count === visible.length;
        all.indeterminate = count > 0 && count < visible.length;
      }
    }
    var trig = root.querySelector('[data-ss-trigger]');
    if (trig) {
      trig.setAttribute('aria-expanded', host.__ssOpen ? 'true' : 'false');
      var dv = displayValue(host, sel, cfg);
      var valEl = trig.querySelector('[data-ss-value]');
      if (valEl) valEl.textContent = dv.text;
      var inp = trig.querySelector('.ds-input');
      if (inp) {
        inp.classList.toggle('ds-input--populated', dv.filled);
        inp.classList.toggle('ds-input--empty', !dv.filled);
      }
    }
    var clear = root.querySelector('[data-ss-clear]');
    if (clear) clear.hidden = !host.__ssQuery;
    var search = root.querySelector('[data-ss-search]');
    if (search && search.value !== (host.__ssQuery || '')) search.value = host.__ssQuery || '';
    root.classList.toggle('ss--open', !!host.__ssOpen);
    var panel = root.querySelector('[data-ss-panel]');
    if (panel && !cfg.embedded) panel.hidden = !host.__ssOpen;
  }
  function render(host, raw) {
    if (!host) return null;
    var cfg = normalizeConfig(raw);
    host.__ssConfig = cfg;
    host.__ssOpen = cfg.embedded ? true : (cfg.open === true);
    host.__ssQuery = '';
    host.__ssActive = -1;
    host.__ssDraft = cfg.value.slice();
    host.innerHTML = template(host, cfg);
    host.setAttribute('data-ss-rendered', '1');
    host.classList.add('ss-host');
    syncPanel(host);
    return cfg;
  }
  function mount(host, raw) { return render(host, raw); }
  function update(host, raw) { return render(host, raw); }

  function setOpen(host, on, reason) {
    var cfg = host.__ssConfig;
    if (!cfg || cfg.embedded) return;
    if (on && cfg.disabled) return;
    var was = !!host.__ssOpen;
    host.__ssOpen = !!on;
    if (on) {
      host.__ssDraft = (cfg.value || []).slice();
      host.__ssQuery = '';
      host.__ssActive = -1;
    }
    syncPanel(host);
    if (on && !was) {
      emit(host, 'search-select-open', { blockId: blockId(host) });
      var s = host.querySelector('[data-ss-search]');
      if (s && cfg.parts.search !== false) { try { s.focus(); } catch (e) { /* focus */ } }
    }
    if (!on && was) emit(host, 'search-select-close', { reason: reason || 'api', blockId: blockId(host) });
  }
  function open(host) { setOpen(host, true); }
  function close(host, reason) { setOpen(host, false, reason); }
  function isOpen(host) { return !!(host && host.__ssOpen); }
  function getValue(host) { return host && host.__ssConfig ? host.__ssConfig.value.slice() : []; }
  function setValue(host, value) {
    if (!host || !host.__ssConfig) return null;
    var cfg = host.__ssConfig;
    cfg.value = normValue(value, cfg.multiple);
    host.__ssDraft = cfg.value.slice();
    syncPanel(host);
    return cfg.value.slice();
  }
  function setOptions(host, list) {
    if (!host || !host.__ssConfig) return null;
    host.__ssConfig.options = normOptions(list);
    syncPanel(host);
    return host.__ssConfig.options.slice();
  }
  function getQuery(host) { return host && host.__ssQuery ? host.__ssQuery : ''; }
  function setQuery(host, q) { if (host) { host.__ssQuery = q === undefined || q === null ? '' : String(q); host.__ssActive = -1; syncPanel(host); } }
  function getConfig(host) { return host && host.__ssConfig ? clone(host.__ssConfig) : null; }

  function toggleValue(host, value, forceOn) {
    var cfg = host.__ssConfig;
    if (!cfg) return;
    value = String(value);
    var cur = currentSelection(host);
    var idx = cur.indexOf(value);
    var on = forceOn !== undefined ? !!forceOn : idx === -1;
    if (!cfg.multiple) cur = on ? [value] : [];
    else if (on && idx === -1) cur.push(value);
    else if (!on && idx !== -1) cur.splice(idx, 1);
    if (cfg.parts.footer === true) {
      host.__ssDraft = cur;
      syncPanel(host);
      emit(host, 'search-select-change', { value: cur.slice(), draft: true, blockId: blockId(host) });
    } else {
      cfg.value = cur.slice();
      host.__ssDraft = cur.slice();
      syncPanel(host);
      emit(host, 'search-select-change', { value: cur.slice(), blockId: blockId(host) });
      if (!cfg.multiple) setOpen(host, false, 'select');
    }
  }
  function toggleAllVisible(host, forceOn) {
    var cfg = host.__ssConfig;
    var visible = visibleOptions(host);
    var cur = currentSelection(host);
    var allOn = forceOn !== undefined ? !!forceOn : true;
    for (var i = 0; i < visible.length; i++) {
      var v = visible[i].value;
      var idx = cur.indexOf(v);
      if (allOn && idx === -1) cur.push(v);
      if (!allOn && idx !== -1) cur.splice(idx, 1);
    }
    if (!cfg.multiple) cur = cur.slice(0, 1);
    if (cfg.parts.footer === true) { host.__ssDraft = cur; syncPanel(host); }
    else { cfg.value = cur.slice(); host.__ssDraft = cur.slice(); syncPanel(host); emit(host, 'search-select-change', { value: cur.slice(), blockId: blockId(host) }); }
  }
  function apply(host) {
    var cfg = host.__ssConfig;
    if (!cfg) return;
    cfg.value = (host.__ssDraft || []).slice();
    syncPanel(host);
    emit(host, 'search-select-apply', { value: cfg.value.slice(), blockId: blockId(host) });
    var hk = cfg.hooks;
    if (hk && typeof hk.onApply === 'function') { try { hk.onApply({ value: cfg.value.slice() }, host); } catch (e) { /* hook */ } }
    setOpen(host, false, 'apply');
  }
  function cancel(host) {
    var cfg = host.__ssConfig;
    if (!cfg) return;
    host.__ssDraft = cfg.value.slice();
    emit(host, 'search-select-cancel', { blockId: blockId(host) });
    setOpen(host, false, 'cancel');
  }
  function visibleOptEls(host) {
    var list = host.querySelector('[data-ss-list]');
    return list ? toList(list.querySelectorAll('[data-ss-opt]')) : [];
  }
  function moveActive(host, delta) {
    var els = visibleOptEls(host);
    if (!els.length) { host.__ssActive = -1; return; }
    var idx = host.__ssActive;
    idx = idx < 0 ? (delta > 0 ? 0 : els.length - 1) : (idx + delta + els.length) % els.length;
    host.__ssActive = idx;
    for (var i = 0; i < els.length; i++) els[i].classList.toggle('ss__opt--active', i === idx);
    try { els[idx].scrollIntoView({ block: 'nearest' }); } catch (e) { /* scroll */ }
  }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var host = t.closest('[data-ss-rendered]');
      if (!host) {
        var opened = toList(document.querySelectorAll('[data-ss-rendered]'));
        for (var i = 0; i < opened.length; i++) if (opened[i].__ssOpen && !(opened[i].__ssConfig && opened[i].__ssConfig.embedded)) setOpen(opened[i], false, 'outside');
        return;
      }
      var cfg = host.__ssConfig;
      if (!cfg || cfg.disabled) return;
      if (t.closest('[data-ss-trigger]')) { e.preventDefault(); setOpen(host, !host.__ssOpen, 'trigger'); return; }
      if (t.closest('[data-ss-clear]')) {
        e.preventDefault(); host.__ssQuery = ''; host.__ssActive = -1; syncPanel(host);
        var si = host.querySelector('[data-ss-search]'); if (si) si.focus();
        return;
      }
      if (t.closest('[data-ss-cancel]')) { e.preventDefault(); cancel(host); return; }
      if (t.closest('[data-ss-apply]')) { e.preventDefault(); apply(host); return; }
      if (t.closest('[data-ss-all-row]') || t.closest('[data-ss-all]')) {
        e.preventDefault();
        var all = host.querySelector('[data-ss-all]');
        toggleAllVisible(host, all ? !all.checked : true);
        return;
      }
      var optEl = t.closest('[data-ss-opt]');
      if (optEl && host.contains(optEl)) {
        e.preventDefault();
        host.__ssActive = visibleOptEls(host).indexOf(optEl);
        toggleValue(host, optEl.getAttribute('data-ss-opt'));
        var s = host.querySelector('[data-ss-search]');
        if (s && cfg.parts.search !== false) { try { s.focus(); } catch (e2) { /* focus */ } }
      }
    });
    document.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.hasAttribute || !t.hasAttribute('data-ss-search')) return;
      var host = hostOf(t);
      if (!host || !host.__ssConfig) return;
      host.__ssQuery = t.value || '';
      host.__ssActive = -1;
      syncPanel(host);
      var inp = host.querySelector('[data-ss-search]');
      if (inp) { if (inp.value !== host.__ssQuery) inp.value = host.__ssQuery; try { inp.focus(); } catch (e2) { /* focus */ } }
      emit(host, 'search-select-search', { query: host.__ssQuery, visible: visibleOptions(host).map(function (o) { return o.value; }), blockId: blockId(host) });
    });
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var host = t.closest('[data-ss-rendered]');
      if (!host || !host.__ssConfig) return;
      var cfg = host.__ssConfig;
      var key = e.key;
      if (key === 'Escape') {
        if (host.__ssOpen && !cfg.embedded) { e.preventDefault(); setOpen(host, false, 'escape'); var tr = host.querySelector('[data-ss-trigger]'); if (tr) tr.focus(); }
        return;
      }
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        if (cfg.embedded || !host.__ssOpen) { if (t.closest('[data-ss-trigger]') && !cfg.disabled) { e.preventDefault(); setOpen(host, true, 'key'); } return; }
        e.preventDefault();
        moveActive(host, key === 'ArrowDown' ? 1 : -1);
        return;
      }
      if (key === 'Enter' || key === ' ') {
        if (t.closest('[data-ss-trigger]')) { e.preventDefault(); if (!cfg.disabled) setOpen(host, !host.__ssOpen, 'key'); return; }
        if (t.hasAttribute('data-ss-search') || t.closest('[data-ss-opt]')) {
          var els = visibleOptEls(host);
          if (els.length && host.__ssActive >= 0 && host.__ssActive < els.length) {
            e.preventDefault();
            toggleValue(host, els[host.__ssActive].getAttribute('data-ss-opt'));
          }
        }
      }
    });
    document.addEventListener('focusin', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var opened = toList(document.querySelectorAll('[data-ss-rendered]'));
      for (var i = 0; i < opened.length; i++) {
        var h = opened[i];
        if (!h.__ssOpen || (h.__ssConfig && h.__ssConfig.embedded)) continue;
        if (h.contains(t)) continue;
        setOpen(h, false, 'blur');
      }
    });
  }
  function readHost(host) {
    var cfg = {};
    var attrs = [['data-ss-label', 'label'], ['data-ss-placeholder', 'placeholder'], ['data-ss-search-placeholder', 'searchPlaceholder'], ['data-ss-width', 'width'], ['data-ss-max-height', 'panelMaxHeight']];
    for (var i = 0; i < attrs.length; i++) if (host.hasAttribute(attrs[i][0])) cfg[attrs[i][1]] = host.getAttribute(attrs[i][0]);
    if (host.hasAttribute('data-ss-multiple')) cfg.multiple = host.getAttribute('data-ss-multiple') !== 'false' && host.getAttribute('data-ss-multiple') !== '0';
    if (host.hasAttribute('data-ss-embedded')) cfg.embedded = host.getAttribute('data-ss-embedded') !== 'false';
    if (host.hasAttribute('data-ss-open')) cfg.open = host.getAttribute('data-ss-open') !== 'false';
    ['options', 'value', 'labels', 'parts'].forEach(function (key) {
      var attr = 'data-ss-' + key;
      if (!host.hasAttribute(attr)) return;
      try { cfg[key] = JSON.parse(host.getAttribute(attr)); } catch (e) { /* default */ }
    });
    if (host.hasAttribute('data-ss-config')) { try { var extra = JSON.parse(host.getAttribute('data-ss-config')); if (extra && typeof extra === 'object') for (var k in extra) if (hasOwn.call(extra, k)) cfg[k] = extra[k]; } catch (e2) { /* default */ } }
    return cfg;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-ss-rendered])');
    for (var i = 0; i < list.length; i++) render(list[i], readHost(list[i]));
  }
  function init() { bind(); applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);

  window.SearchSelect = {
    __impl: IMPL,
    id: BASE_ID,
    render: render,
    mount: mount,
    update: update,
    open: open,
    close: close,
    isOpen: isOpen,
    getValue: getValue,
    setValue: setValue,
    setOptions: setOptions,
    getQuery: getQuery,
    setQuery: setQuery,
    getConfig: getConfig,
    applyAll: applyAll
  };
})();
