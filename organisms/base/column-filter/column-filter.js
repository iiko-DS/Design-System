/* column-filter — базовый организм DSBlocks: колоночный фильтр (чек-лист колонок).
   Единственный источник разметки, CSS и поведения — organisms/base/column-filter/.
   Публичный API: window.ColumnFilter
     render / mount / update(host, config), open(host), close(host, reason), isOpen(host),
     getValue(host), setValue(host, value), setOptions(host, options), getConfig(host), applyAll(scope).
   События (bubbles): column-filter-change {value, draft?, blockId},
                       column-filter-apply {value, blockId},
                       column-filter-reset {value, blockId},
                       column-filter-cancel {blockId},
                       column-filter-open / column-filter-close {reason, blockId}. */
(function () {
  'use strict';

  if (window.ColumnFilter && window.ColumnFilter.__impl === 'column-filter') return;

  var IMPL = 'column-filter';
  var BASE_ID = 'organisms.base.column-filter';
  var hasOwn = Object.prototype.hasOwnProperty;
  var U = window.DSBlockUtil;
  if (!U) throw new Error('column-filter: DSBlockUtil не загружен');
  var clone = U.clone, merge = U.merge, esc = U.esc, toList = U.toList, emitU = U.emit;

  var LABEL_FALLBACK = { selectAll: 'Все', empty: 'Ничего не найдено', reset: 'Сбросить', apply: 'Применить' };
  var PARTS_FALLBACK = { selectAll: true, search: false, footer: false };

  function baseConfig() { return U.config(BASE_ID); }
  function normOptions(list) {
    var out = [];
    if (Object.prototype.toString.call(list) !== '[object Array]') return out;
    for (var i = 0; i < list.length; i++) {
      var o = list[i];
      if (o === null || o === undefined) continue;
      if (typeof o === 'object') {
        var v = o.value !== undefined ? o.value : (o.id !== undefined ? o.id : (o.key !== undefined ? o.key : i));
        var l = o.label !== undefined ? o.label : (o.title !== undefined ? o.title : v);
        out.push({ value: String(v), label: String(l), disabled: o.disabled === true });
      } else out.push({ value: String(o), label: String(o), disabled: false });
    }
    return out;
  }
  function normValue(raw) {
    var arr = Object.prototype.toString.call(raw) === '[object Array]' ? raw : (raw !== undefined && raw !== null && raw !== '' ? [raw] : []);
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] === null || arr[i] === undefined) continue;
      var v = String(arr[i]);
      if (out.indexOf(v) === -1) out.push(v);
    }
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
    if (cfg.width === undefined || cfg.width === null) cfg.width = '250px';
    if (cfg.ariaLabel === undefined || cfg.ariaLabel === null) cfg.ariaLabel = 'Колонки';
    if (cfg.searchPlaceholder === undefined || cfg.searchPlaceholder === null) cfg.searchPlaceholder = 'Поиск';
    cfg.closeOnApply = cfg.closeOnApply !== false;
    cfg.closeOnEsc = cfg.closeOnEsc !== false;
    cfg.value = normValue(cfg.value);
    cfg.defaultValue = Object.prototype.toString.call(cfg.defaultValue) === '[object Array]' ? normValue(cfg.defaultValue) : null;
    return cfg;
  }

  function hostOf(el) { return el && el.closest ? el.closest('[data-cf-rendered]') : null; }
  function blockId(host) { return host.getAttribute('data-ds-block') || BASE_ID; }
  function emit(host, name, detail) { return emitU(host, name, detail || {}, blockId(host)); }
  function opts(host) { return (host.__cfConfig && host.__cfConfig.options) || []; }
  function visibleOptions(host) {
    var q = String(host.__cfQuery || '').replace(/^\s+|\s+$/g, '').toLowerCase();
    if (!q) return opts(host).slice();
    var out = [];
    var list = opts(host);
    for (var i = 0; i < list.length; i++) {
      if (list[i].label.toLowerCase().indexOf(q) !== -1 || list[i].value.toLowerCase().indexOf(q) !== -1) out.push(list[i]);
    }
    return out;
  }
  function currentSelection(host) {
    var cfg = host.__cfConfig;
    if (cfg.parts.footer === true) return (host.__cfDraft || []).slice();
    return (cfg.value || []).slice();
  }
  function rowHtml(sel, active, value, label, disabled, extraCls) {
    return '<div class="cf__opt' + (extraCls ? ' ' + extraCls : '') + (active ? ' cf__opt--active' : '') + (!disabled && extraCls === undefined ? '' : '') + '" role="option" tabindex="' + (disabled ? '-1' : '0') + '" data-cf-opt="' + esc(value) + '" aria-selected="' + (sel ? 'true' : 'false') + '"' + (disabled ? ' aria-disabled="true"' : '') + '>' +
      '<label class="ds-checkbox cf__check"><input class="ds-checkbox__input" type="checkbox" tabindex="-1" aria-hidden="true"' + (sel ? ' checked' : '') + (disabled ? ' disabled' : '') + '><span class="ds-checkbox__box"></span></label>' +
      '<span class="cf__opt-label">' + esc(label) + '</span>' +
    '</div>';
  }
  function optionsHtml(host) {
    var cfg = host.__cfConfig;
    var sel = currentSelection(host);
    var list = visibleOptions(host);
    var html = '';
    for (var i = 0; i < list.length; i++) {
      html += rowHtml(sel.indexOf(list[i].value) !== -1, i === host.__cfActive, list[i].value, list[i].label, list[i].disabled, '');
    }
    return html;
  }
  function template(host, cfg) {
    var style = ' style="width:' + esc(cfg.width) + ';"';
    return '<div class="cf" data-cf-root role="group" aria-label="' + esc(cfg.ariaLabel) + '"' + style + (host.__cfOpen ? '' : ' hidden') + '>' +
      (cfg.parts.search === true ? '<div class="cf__search"><div class="ds-search">' +
        '<span class="ds-search__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">search</span></span></span>' +
        '<input class="ds-search__label cf__search-input" type="text" data-cf-search value="' + esc(host.__cfQuery || '') + '" placeholder="' + esc(cfg.searchPlaceholder) + '" aria-label="' + esc(cfg.searchPlaceholder || 'Поиск') + '" autocomplete="off">' +
        '<button type="button" class="cf__clear" data-cf-clear aria-label="Очистить поиск" hidden><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">close</span></span></button>' +
      '</div></div>' : '') +
      (cfg.parts.selectAll === true ? '<div class="cf__all">' +
        '<div class="cf__opt cf__opt--all" role="option" tabindex="0" data-cf-all-row aria-selected="false">' +
          '<label class="ds-checkbox cf__check"><input class="ds-checkbox__input" type="checkbox" data-cf-all tabindex="-1" aria-hidden="true"><span class="ds-checkbox__box"></span></label>' +
          '<span class="cf__opt-label">' + esc(cfg.labels.selectAll) + '</span>' +
        '</div>' +
      '</div>' : '') +
      '<div class="cf__opts" role="listbox" aria-multiselectable="true" aria-label="' + esc(cfg.ariaLabel) + '" data-cf-list></div>' +
      '<div class="cf__empty" data-cf-empty hidden>' + esc(cfg.labels.empty) + '</div>' +
      (cfg.parts.footer === true ? '<div class="cf__footer">' +
        '<button type="button" class="ds-btn ds-btn--s ds-btn--neutral ds-btn--text" data-cf-reset><span class="ds-btn__label">' + esc(cfg.labels.reset) + '</span></button>' +
        '<button type="button" class="ds-btn ds-btn--s ds-btn--accent ds-btn--filled" data-cf-apply><span class="ds-btn__label">' + esc(cfg.labels.apply) + '</span></button>' +
      '</div>' : '') +
    '</div>';
  }
  function sync(host) {
    var cfg = host.__cfConfig;
    var root = host.querySelector('[data-cf-root]');
    if (!root) return;
    var sel = currentSelection(host);
    var visible = visibleOptions(host);
    var listEl = root.querySelector('[data-cf-list]');
    if (listEl) { listEl.innerHTML = optionsHtml(host); listEl.hidden = visible.length === 0; }
    var emptyEl = root.querySelector('[data-cf-empty]');
    if (emptyEl) emptyEl.hidden = visible.length > 0;
    if (cfg.parts.selectAll === true) {
      var all = root.querySelector('[data-cf-all]');
      var allRow = root.querySelector('[data-cf-all-row]');
      var count = 0;
      for (var i = 0; i < visible.length; i++) if (sel.indexOf(visible[i].value) !== -1) count++;
      var allOn = visible.length > 0 && count === visible.length;
      if (all) { all.checked = allOn; all.indeterminate = count > 0 && count < visible.length; }
      if (allRow) allRow.setAttribute('aria-selected', allOn ? 'true' : 'false');
    }
    var clear = root.querySelector('[data-cf-clear]');
    if (clear) clear.hidden = !host.__cfQuery;
    var search = root.querySelector('[data-cf-search]');
    if (search && search.value !== (host.__cfQuery || '')) search.value = host.__cfQuery || '';
    root.hidden = !host.__cfOpen;
  }
  function render(host, raw) {
    if (!host) return null;
    var cfg = normalizeConfig(raw);
    host.__cfConfig = cfg;
    host.__cfDraft = cfg.value.slice();
    host.__cfQuery = '';
    host.__cfActive = -1;
    host.__cfOpen = cfg.open !== false;
    host.innerHTML = template(host, cfg);
    host.setAttribute('data-cf-rendered', '1');
    host.classList.add('cf-host');
    sync(host);
    return cfg;
  }
  function mount(host, raw) { return render(host, raw); }
  function update(host, raw) { return render(host, raw); }
  function open(host) {
    if (!host || !host.__cfConfig) return;
    var was = !!host.__cfOpen;
    host.__cfOpen = true;
    sync(host);
    if (!was) emit(host, 'column-filter-open', { blockId: blockId(host) });
  }
  function close(host, reason) {
    if (!host || !host.__cfConfig) return;
    var was = !!host.__cfOpen;
    host.__cfOpen = false;
    sync(host);
    if (was) emit(host, 'column-filter-close', { reason: reason || 'api', blockId: blockId(host) });
  }
  function isOpen(host) { return !!(host && host.__cfOpen); }
  function getValue(host) { return host && host.__cfConfig ? host.__cfConfig.value.slice() : []; }
  function setValue(host, value) {
    if (!host || !host.__cfConfig) return null;
    host.__cfConfig.value = normValue(value);
    host.__cfDraft = host.__cfConfig.value.slice();
    sync(host);
    return host.__cfConfig.value.slice();
  }
  function setOptions(host, list) {
    if (!host || !host.__cfConfig) return null;
    host.__cfConfig.options = normOptions(list);
    sync(host);
    return host.__cfConfig.options.slice();
  }
  function getConfig(host) { return host && host.__cfConfig ? clone(host.__cfConfig) : null; }

  function toggleValue(host, value) {
    var cfg = host.__cfConfig;
    if (!cfg) return;
    var list = opts(host);
    var def = null;
    for (var i = 0; i < list.length; i++) if (list[i].value === value) def = list[i];
    if (def && def.disabled) return;
    var cur = currentSelection(host);
    var idx = cur.indexOf(value);
    if (idx === -1) cur.push(value); else cur.splice(idx, 1);
    if (cfg.parts.footer === true) {
      host.__cfDraft = cur;
      sync(host);
      emit(host, 'column-filter-change', { value: cur.slice(), draft: true, blockId: blockId(host) });
    } else {
      cfg.value = cur.slice();
      host.__cfDraft = cur.slice();
      sync(host);
      emit(host, 'column-filter-change', { value: cur.slice(), blockId: blockId(host) });
    }
  }
  function toggleAllVisible(host, forceOn) {
    var cfg = host.__cfConfig;
    if (!cfg) return;
    var visible = visibleOptions(host);
    var cur = currentSelection(host);
    var allOn = forceOn !== undefined ? !!forceOn : true;
    for (var i = 0; i < visible.length; i++) {
      if (visible[i].disabled) continue;
      var idx = cur.indexOf(visible[i].value);
      if (allOn && idx === -1) cur.push(visible[i].value);
      if (!allOn && idx !== -1) cur.splice(idx, 1);
    }
    if (cfg.parts.footer === true) {
      host.__cfDraft = cur;
      sync(host);
      emit(host, 'column-filter-change', { value: cur.slice(), draft: true, blockId: blockId(host) });
    } else {
      cfg.value = cur.slice();
      host.__cfDraft = cur.slice();
      sync(host);
      emit(host, 'column-filter-change', { value: cur.slice(), blockId: blockId(host) });
    }
  }
  function resetAll(host) {
    var cfg = host.__cfConfig;
    if (!cfg) return;
    var next = cfg.defaultValue ? cfg.defaultValue.slice() : opts(host).map(function (o) { return o.value; });
    if (cfg.parts.footer === true) {
      host.__cfDraft = next;
      sync(host);
      emit(host, 'column-filter-change', { value: next.slice(), draft: true, blockId: blockId(host) });
    } else {
      cfg.value = next.slice();
      host.__cfDraft = next.slice();
      sync(host);
      emit(host, 'column-filter-change', { value: next.slice(), blockId: blockId(host) });
    }
    emit(host, 'column-filter-reset', { value: next.slice(), blockId: blockId(host) });
  }
  function apply(host) {
    var cfg = host.__cfConfig;
    if (!cfg) return;
    var prev = cfg.value.slice();
    cfg.value = (host.__cfDraft || []).slice();
    sync(host);
    if (prev.join('\u0001') !== cfg.value.join('\u0001')) emit(host, 'column-filter-change', { value: cfg.value.slice(), blockId: blockId(host) });
    emit(host, 'column-filter-apply', { value: cfg.value.slice(), blockId: blockId(host) });
    var hk = cfg.hooks;
    if (hk && typeof hk.onApply === 'function') { try { hk.onApply({ value: cfg.value.slice() }, host); } catch (e) { /* hook */ } }
    if (cfg.closeOnApply) close(host, 'apply');
  }
  function cancel(host) {
    var cfg = host.__cfConfig;
    if (!cfg) return;
    host.__cfDraft = cfg.value.slice();
    sync(host);
    emit(host, 'column-filter-cancel', { blockId: blockId(host) });
    close(host, 'cancel');
  }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var host = t.closest('[data-cf-rendered]');
      if (!host || !host.__cfConfig) return;
      if (t.closest('[data-cf-clear]')) {
        e.preventDefault(); host.__cfQuery = ''; host.__cfActive = -1; sync(host);
        var si = host.querySelector('[data-cf-search]'); if (si) si.focus();
        return;
      }
      if (t.closest('[data-cf-reset]')) { e.preventDefault(); resetAll(host); return; }
      if (t.closest('[data-cf-apply]')) { e.preventDefault(); apply(host); return; }
      if (t.closest('[data-cf-cancel]')) { e.preventDefault(); cancel(host); return; }
      if (t.closest('[data-cf-all-row]') || t.closest('[data-cf-all]')) {
        e.preventDefault();
        var all = host.querySelector('[data-cf-all]');
        toggleAllVisible(host, all ? !all.checked : true);
        return;
      }
      var optEl = t.closest('[data-cf-opt]');
      if (optEl && host.contains(optEl)) {
        e.preventDefault();
        toggleValue(host, optEl.getAttribute('data-cf-opt'));
      }
    });
    document.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.hasAttribute || !t.hasAttribute('data-cf-search')) return;
      var host = hostOf(t);
      if (!host || !host.__cfConfig) return;
      host.__cfQuery = t.value || '';
      host.__cfActive = -1;
      sync(host);
      var inp = host.querySelector('[data-cf-search]');
      if (inp) { if (inp.value !== host.__cfQuery) inp.value = host.__cfQuery; try { inp.focus(); } catch (e2) { /* focus */ } }
    });
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var host = t.closest('[data-cf-rendered]');
      if (!host || !host.__cfConfig) return;
      var cfg = host.__cfConfig;
      if (e.key === 'Escape' && cfg.closeOnEsc && host.__cfOpen) { e.preventDefault(); close(host, 'escape'); return; }
      var row = t.closest ? t.closest('[data-cf-opt], [data-cf-all-row]') : null;
      if (!row || !host.contains(row)) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (row.hasAttribute('data-cf-all-row')) {
          var all = host.querySelector('[data-cf-all]');
          toggleAllVisible(host, all ? !all.checked : true);
        } else toggleValue(host, row.getAttribute('data-cf-opt'));
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        var rows = toList(host.querySelectorAll('[data-cf-all-row], [data-cf-opt]')).filter(function (el) { return el.getAttribute('aria-disabled') !== 'true'; });
        if (!rows.length) return;
        e.preventDefault();
        var idx = rows.indexOf(row);
        var next = idx;
        if (e.key === 'ArrowDown') next = (idx + 1) % rows.length;
        else if (e.key === 'ArrowUp') next = (idx - 1 + rows.length) % rows.length;
        else if (e.key === 'Home') next = 0;
        else next = rows.length - 1;
        if (rows[next] && rows[next].focus) rows[next].focus();
      }
    });
  }
  function readHost(host) {
    var cfg = {};
    if (host.hasAttribute('data-cf-label')) cfg.ariaLabel = host.getAttribute('data-cf-label');
    if (host.hasAttribute('data-cf-width')) cfg.width = host.getAttribute('data-cf-width');
    if (host.hasAttribute('data-cf-open')) cfg.open = host.getAttribute('data-cf-open') !== 'false';
    if (host.hasAttribute('data-cf-search-placeholder')) cfg.searchPlaceholder = host.getAttribute('data-cf-search-placeholder');
    ['options', 'value', 'labels', 'parts', 'defaultValue'].forEach(function (key) {
      var attr = 'data-cf-' + key.toLowerCase();
      if (!host.hasAttribute(attr)) return;
      try { cfg[key] = JSON.parse(host.getAttribute(attr)); } catch (e) { /* default */ }
    });
    if (host.hasAttribute('data-cf-config')) { try { var extra = JSON.parse(host.getAttribute('data-cf-config')); if (extra && typeof extra === 'object') for (var k in extra) if (hasOwn.call(extra, k)) cfg[k] = extra[k]; } catch (e2) { /* default */ } }
    return cfg;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-cf-rendered])');
    for (var i = 0; i < list.length; i++) render(list[i], readHost(list[i]));
  }
  function init() { bind(); applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);

  window.ColumnFilter = {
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
    getConfig: getConfig,
    applyAll: applyAll
  };
})();
