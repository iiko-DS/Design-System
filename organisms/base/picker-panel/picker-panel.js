/* picker-panel — базовый организм DSBlocks: правая панель выбора из таблицы.
   Единственный источник HTML, CSS и поведения: organisms/base/picker-panel/.
   Каркас — organisms.base.right-panel; поиск — Search ДС; выбор — Checkbox ДС; таблица — классы Table_DS.
   Публичный API: window.PickerPanel
     render/mount/update(host, config, slots), open(host), close(host), isOpen(host),
     getSelected(host), setSelected(host, ids), setRows(host, rows), setSearch(host, query), getConfig(host).
   События (bubbles): picker-change {selectedIds,selectedRows}, picker-search {query,visibleIds},
     picker-apply {selectedIds,selectedRows}, picker-cancel, picker-close {reason}. */
(function () {
  'use strict';

  if (window.PickerPanel && window.PickerPanel.__impl === 'picker-panel') return;

  var IMPL = 'picker-panel';
  var BASE_ID = 'organisms.base.picker-panel';
  var hasOwn = Object.prototype.hasOwnProperty;

  var U = window.DSBlockUtil;
  var isEl = U.isEl, toList = U.toList, clone = U.clone, merge = U.merge, esc = U.esc;
  function baseConfig() { return U.config(BASE_ID); }
  function cellText(c) {
    if (c === null || c === undefined) return '';
    if (typeof c === 'object') return c.text !== undefined ? String(c.text) : (c.label !== undefined ? String(c.label) : '');
    return String(c);
  }
  function normalizeRows(rows) {
    var out = [];
    if (Object.prototype.toString.call(rows) !== '[object Array]') return out;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r === null || r === undefined) continue;
      var cells = [];
      if (Object.prototype.toString.call(r.cells) === '[object Array]') {
        for (var j = 0; j < r.cells.length; j++) cells.push(cellText(r.cells[j]));
      }
      var id = r.id !== undefined ? String(r.id) : String(i);
      var label = r.label !== undefined ? String(r.label) : (cells[0] || '');
      out.push({ id: id, label: label, cells: cells, search: r.search !== undefined ? String(r.search) : '', raw: clone(r) });
    }
    return out;
  }
  function normalizeColumns(cols, rows) {
    var out = [];
    if (Object.prototype.toString.call(cols) === '[object Array]') {
      for (var i = 0; i < cols.length; i++) {
        var c = cols[i];
        if (c === null || c === undefined) continue;
        if (typeof c === 'object') out.push({ key: c.key !== undefined ? String(c.key) : String(i), title: c.title !== undefined ? String(c.title) : String(c.key || ''), width: c.width || '' });
        else out.push({ key: String(i), title: String(c), width: '' });
      }
    }
    if (!out.length) out.push({ key: 'name', title: 'Наименование', width: '' });
    return out;
  }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    if (!cfg.labels || typeof cfg.labels !== 'object') cfg.labels = {};
    ['cancel', 'apply', 'empty', 'selectAll'].forEach(function (k) {
      if (!cfg.labels[k]) cfg.labels[k] = { cancel: 'Отменить', apply: 'Добавить', empty: 'Нет данных для отображения', selectAll: 'Выбрать все' }[k];
    });
    if (!cfg.actions || typeof cfg.actions !== 'object') cfg.actions = { cancel: true, apply: true };
    if (!cfg.parts || typeof cfg.parts !== 'object') cfg.parts = { close: true, search: true, footer: true, selectAll: true, filter: false };
    if (cfg.parts.filter === undefined) cfg.parts.filter = false;
    if (cfg.subtitle === undefined) cfg.subtitle = '';
    if (!cfg.ids || typeof cfg.ids !== 'object') cfg.ids = {};
    if (!cfg.title) cfg.title = 'Выберите элементы';
    if (!cfg.ariaLabel) cfg.ariaLabel = cfg.title;
    if (!cfg.width) cfg.width = '720px';
    if (cfg.selection !== 'single' && cfg.selection !== 'none') cfg.selection = 'multi';
    cfg.columns = normalizeColumns(cfg.columns, cfg.rows);
    cfg._rows = normalizeRows(cfg.rows);
    if (cfg.selection === 'multi') {
      var sel = [];
      if (Object.prototype.toString.call(cfg.selected) === '[object Array]') for (var i = 0; i < cfg.selected.length; i++) sel.push(String(cfg.selected[i]));
      else if (cfg.selected !== undefined && cfg.selected !== null && String(cfg.selected) !== '') sel.push(String(cfg.selected));
      cfg._selected = sel;
    } else if (cfg.selection === 'single') {
      cfg._selected = cfg.selected !== undefined && cfg.selected !== null && String(cfg.selected) !== '' ? String(cfg.selected) : '';
    } else cfg._selected = null;
    cfg.query = cfg.query !== undefined && cfg.query !== null ? String(cfg.query) : '';
    if (cfg.searchPlaceholder === undefined) cfg.searchPlaceholder = 'Поиск';
    if (cfg.emptyText === undefined) cfg.emptyText = cfg.labels.empty;
    return cfg;
  }

  function queryLower(host) {
    var q = host.__pkState ? host.__pkState.query : '';
    return String(q || '').trim().toLowerCase();
  }
  function visibleRows(host) {
    var cfg = host.__pkConfig;
    var q = queryLower(host);
    var rows = cfg._rows || [];
    if (!q) return rows.slice();
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var hay = (r.label + ' ' + r.cells.join(' ') + ' ' + r.search).toLowerCase();
      if (hay.indexOf(q) !== -1) out.push(r);
    }
    return out;
  }
  function selectedIds(host) {
    var cfg = host.__pkConfig;
    if (cfg.selection === 'multi') return (cfg._selected || []).slice();
    if (cfg.selection === 'single') return cfg._selected ? [cfg._selected] : [];
    return [];
  }
  function selectedRows(host) {
    var ids = selectedIds(host);
    var out = [];
    var rows = host.__pkConfig._rows || [];
    for (var i = 0; i < ids.length; i++) {
      for (var j = 0; j < rows.length; j++) if (rows[j].id === ids[i]) { out.push(clone(rows[j].raw)); break; }
    }
    return out;
  }
  function isSelected(host, id) {
    var cfg = host.__pkConfig;
    if (cfg.selection === 'multi') return (cfg._selected || []).indexOf(id) !== -1;
    if (cfg.selection === 'single') return cfg._selected === id;
    return false;
  }
  function columnsCss(cfg) {
    var parts = [];
    if (cfg.selection === 'multi' || cfg.selection === 'single') parts.push('44px');
    for (var i = 0; i < cfg.columns.length; i++) {
      var c = cfg.columns[i];
      if (c.width) parts.push(String(c.width));
      else if (i === 0) parts.push('minmax(160px, 1.7fr)');
      else parts.push('minmax(100px, 1fr)');
    }
    return parts.join(' ');
  }
  function cellHtml(text, cls, icon) {
    var iconHtml = icon ? '<span class="material-icons pk__row-icon" aria-hidden="true">' + esc(icon) + '</span>' : '';
    return '<div class="ds-table-content-cell ' + (cls || '') + '">' + iconHtml + '<div class="ds-element-cell ds-element-cell--text-ui"><div class="ds-text-ui"><div class="ds-text-ui__content"><span class="ds-text-ui__list-item">' + esc(text) + '</span></div></div></div></div>';
  }
  function headCellHtml(text, cls) {
    return '<div class="ds-table-header-cell ' + (cls || '') + '"><div class="ds-element-cell ds-element-cell--text-ui"><div class="ds-text-ui"><div class="ds-text-ui__content"><span class="ds-text-ui__list-item">' + esc(text) + '</span></div></div></div></div>';
  }
  function rowHtml(host, row) {
    var cfg = host.__pkConfig;
    var ids = selectedIds(host);
    var html = '';
    if (cfg.selection === 'multi') {
      var on = ids.indexOf(row.id) !== -1;
      html += '<div class="ds-table-content-cell pk__cell--check"><label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox" data-pk-check="' + esc(row.id) + '" tabindex="-1" aria-hidden="true"' + (on ? ' checked' : '') + '><span class="ds-checkbox__box"></span></label></div>';
    } else if (cfg.selection === 'single') {
      html += '<div class="ds-table-content-cell pk__cell--check"><span class="pk__radio" aria-hidden="true"></span></div>';
    }
    for (var i = 0; i < cfg.columns.length; i++) {
      var c = cfg.columns[i];
      var val = row.cells[i] !== undefined && row.cells[i] !== '' ? row.cells[i] : (row.raw && row.raw[c.key] !== undefined ? String(row.raw[c.key]) : '');
      html += cellHtml(val, i === 0 ? 'pk__cell--name' : '', i === 0 && row.raw && row.raw.icon ? String(row.raw.icon) : '');
    }
    var selected = isSelected(host, row.id);
    return '<div class="ds-table-content-row pk__row' + (selected ? ' ds-table-content-row--selected pk__row--selected' : '') + '" data-pk-row="' + esc(row.id) + '" tabindex="0"' + (cfg.selection !== 'none' ? ' role="option" aria-selected="' + (selected ? 'true' : 'false') + '"' : '') + '>' + html + '</div>';
  }
  function rowsHtml(host) {
    var cfg = host.__pkConfig;
    var rows = visibleRows(host);
    var html = '';
    for (var i = 0; i < rows.length; i++) html += rowHtml(host, rows[i]);
    return html;
  }
  function tableHtml(host) {
    var cfg = host.__pkConfig;
    var head = '';
    if (cfg.selection === 'multi') {
      head += '<div class="ds-table-header-cell pk__cell--check">' + (cfg.parts.selectAll !== false ? '<label class="ds-checkbox"><input class="ds-checkbox__input" type="checkbox" data-pk-all aria-label="' + esc(cfg.labels.selectAll) + '"><span class="ds-checkbox__box"></span></label>' : '') + '</div>';
    } else if (cfg.selection === 'single') {
      head += '<div class="ds-table-header-cell pk__cell--check"></div>';
    }
    for (var i = 0; i < cfg.columns.length; i++) head += headCellHtml(cfg.columns[i].title);
    return '<div class="ds-table-header-row pk__head">' + head + '</div>' +
      '<div class="pk__rows" data-pk-rows></div>' +
      '<div class="pk__empty" data-pk-empty hidden>' + esc(cfg.emptyText) + '</div>';
  }
  function searchHtml(cfg) {
    return '<div class="pk__search-wrap">' +
      '<div class="ds-search pk__search">' +
        '<span class="ds-search__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">search</span></span></span>' +
        '<input class="ds-search__label" type="text" data-pk-search placeholder="' + esc(cfg.searchPlaceholder) + '" aria-label="' + esc(cfg.searchPlaceholder || 'Поиск') + '" autocomplete="off">' +
        '<button type="button" class="pk__clear" data-pk-clear aria-label="Очистить поиск" hidden><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">close</span></span></button>' +
      '</div>' +
    '</div>';
  }
  function subheadHtml(cfg) {
    var showFilter = cfg.parts.filter === true;
    if (!cfg.subtitle && !showFilter) return '';
    return '<div class="pk__subhead">' +
      '<span class="pk__subtitle ds-text-body-m-16-normal-medium">' + esc(cfg.subtitle || '') + '</span>' +
      (showFilter ? '<button type="button" class="ds-btn-icon ds-btn-icon--s ds-btn-icon--neutral ds-btn-icon--text pk__filter" data-pk-filter aria-label="Фильтр" title="Фильтр"><span class="ds-btn-icon__icon"><span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">filter_list</span></span></span></button>' : '') +
    '</div>';
  }
  function bodyHtml(host) {
    var cfg = host.__pkConfig;
    return '<div class="pk" data-pk-root>' +
      (cfg.parts.search !== false ? searchHtml(cfg) : '') +
      subheadHtml(cfg) +
      '<div class="pk__table-wrap"><div class="pk__table" style="--pk-cols:' + esc(columnsCss(cfg)) + ';"' + (cfg.selection !== 'none' ? ' role="listbox" aria-multiselectable="' + (cfg.selection === 'multi' ? 'true' : 'false') + '"' : '') + '>' + tableHtml(host) + '</div></div>' +
    '</div>';
  }
  function footerHtml(cfg) {
    if (cfg.actions.cancel === false && cfg.actions.apply === false) return '';
    return '<div class="pk__footer">' +
      (cfg.actions.cancel !== false ? '<button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined" data-pk-cancel><span class="ds-btn__label">' + esc(cfg.labels.cancel) + '</span></button>' : '') +
      (cfg.actions.apply !== false ? '<button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" data-pk-apply><span class="ds-btn__label">' + esc(cfg.labels.apply) + '</span></button>' : '') +
    '</div>';
  }

  function syncFooter(host) {
    var cfg = host.__pkConfig;
    var btn = host.querySelector('[data-pk-apply]');
    if (!btn) return;
    var empty = selectedIds(host).length === 0;
    var dis = cfg.applyDisabledWhenEmpty !== false && empty;
    btn.disabled = dis;
    btn.setAttribute('aria-disabled', dis ? 'true' : 'false');
  }
  function syncSelectAll(host) {
    var cfg = host.__pkConfig;
    var all = host.querySelector('[data-pk-all]');
    if (!all) return;
    var vis = visibleRows(host);
    var ids = selectedIds(host);
    var count = 0;
    for (var i = 0; i < vis.length; i++) if (ids.indexOf(vis[i].id) !== -1) count++;
    all.checked = vis.length > 0 && count === vis.length;
    try { all.indeterminate = count > 0 && count < vis.length; } catch (e) { /* indeterminate */ }
    if (cfg.query) all.disabled = false;
  }
  function renderRows(host) {
    var rowsEl = host.querySelector('[data-pk-rows]');
    if (!rowsEl) return;
    var rows = visibleRows(host);
    var html = '';
    for (var i = 0; i < rows.length; i++) html += rowHtml(host, rows[i]);
    rowsEl.innerHTML = html;
    var empty = host.querySelector('[data-pk-empty]');
    if (empty) empty.hidden = rows.length > 0;
    syncSelectAll(host);
    syncFooter(host);
  }
  function searchInput(host) { return host.querySelector('[data-pk-search]'); }
  function syncClear(host) {
    var c = host.querySelector('[data-pk-clear]');
    var inp = searchInput(host);
    if (c) c.hidden = !inp || !inp.value;
  }

  function emit(host, name, detail) {
    return window.DSBlockUtil.emit(host, name, detail, host.getAttribute('data-ds-block') || BASE_ID);
  }
  function emitChange(host) {
    var detail = { selectedIds: selectedIds(host), selectedRows: selectedRows(host), blockId: host.getAttribute('data-ds-block') || BASE_ID };
    emit(host, 'picker-change', detail);
    var hk = host.__pkConfig.hooks;
    if (hk && typeof hk.onChange === 'function') { try { hk.onChange(detail, host); } catch (e) { /* hook */ } }
  }
  function toggleRow(host, id) {
    var cfg = host.__pkConfig;
    id = String(id);
    if (cfg.selection === 'multi') {
      var arr = cfg._selected || [];
      var ix = arr.indexOf(id);
      if (ix === -1) arr.push(id); else arr.splice(ix, 1);
      cfg._selected = arr;
    } else if (cfg.selection === 'single') {
      cfg._selected = cfg._selected === id ? '' : id;
    } else return;
    renderRows(host);
    emitChange(host);
  }
  function setAllVisible(host, checked) {
    var cfg = host.__pkConfig;
    if (cfg.selection !== 'multi') return;
    var vis = visibleRows(host);
    var arr = (cfg._selected || []).slice();
    for (var i = 0; i < vis.length; i++) {
      var ix = arr.indexOf(vis[i].id);
      if (checked && ix === -1) arr.push(vis[i].id);
      if (!checked && ix !== -1) arr.splice(ix, 1);
    }
    cfg._selected = arr;
    renderRows(host);
    emitChange(host);
  }

  function apply(host) {
    if (!host || !host.__pkConfig) return;
    var cfg = host.__pkConfig;
    if (cfg.applyDisabledWhenEmpty !== false && selectedIds(host).length === 0) return;
    var detail = { selectedIds: selectedIds(host), selectedRows: selectedRows(host), blockId: host.getAttribute('data-ds-block') || BASE_ID };
    emit(host, 'picker-apply', detail);
    var hk = cfg.hooks;
    if (hk && typeof hk.onApply === 'function') { try { hk.onApply(detail, host); } catch (e) { /* hook */ } }
    if (cfg.closeOnApply !== false) close(host, 'apply');
  }
  function cancel(host) {
    if (!host || !host.__pkConfig) return;
    emit(host, 'picker-cancel', { blockId: host.getAttribute('data-ds-block') || BASE_ID });
    var hk = host.__pkConfig.hooks;
    if (hk && typeof hk.onCancel === 'function') { try { hk.onCancel({}, host); } catch (e) { /* hook */ } }
    close(host, 'cancel');
  }

  function render(host, config, slots) {
    if (!host) return null;
    var RP = window.RightPanel;
    if (!RP || typeof RP.render !== 'function') return null;
    var cfg = normalizeConfig(config);
    host.__pkConfig = cfg;
    host.__pkState = { query: cfg.query || '' };
    host.setAttribute('data-pk-rendered', '1');
    var rpCfg = {
      title: cfg.title, ariaLabel: cfg.ariaLabel, width: cfg.width, open: !!cfg.open, fixed: !!cfg.fixed,
      closeOnEsc: cfg.closeOnEsc !== false, closeOnBackdrop: cfg.closeOnBackdrop !== false,
      parts: { close: cfg.parts.close !== false, footer: cfg.parts.footer !== false },
      hooks: {}
    };
    RP.render(host, rpCfg, { body: bodyHtml(host), footer: footerHtml(cfg) });
    bindHost(host);
    var inp = searchInput(host);
    if (inp) inp.value = host.__pkState.query || '';
    syncClear(host);
    renderRows(host);
    emit(host, 'picker-rendered', { blockId: host.getAttribute('data-ds-block') || BASE_ID, config: cfg });
    if (cfg.open) emit(host, 'picker-open', { blockId: host.getAttribute('data-ds-block') || BASE_ID });
    return cfg;
  }
  function update(host, config, slots) { return render(host, config, slots); }

  function bindHost(host) {
    if (host.__pkBound) return;
    host.__pkBound = true;
    host.addEventListener('right-panel-close', function (e) {
      var d = e.detail || {};
      emit(host, 'picker-close', { reason: d.reason || 'close', blockId: host.getAttribute('data-ds-block') || BASE_ID });
    });
  }

  function open(host) {
    if (!host || !host.__pkConfig) return;
    host.__pkState.query = '';
    var inp = searchInput(host);
    if (inp) inp.value = '';
    syncClear(host);
    renderRows(host);
    if (window.RightPanel) window.RightPanel.open(host);
    emit(host, 'picker-open', { blockId: host.getAttribute('data-ds-block') || BASE_ID });
  }
  function close(host, reason) {
    if (!host) return;
    if (window.RightPanel) window.RightPanel.close(host, reason || 'close');
  }
  function isOpen(host) { return !!(host && !host.hidden); }
  function getSelected(host) { return host ? selectedIds(host) : []; }
  function getSelectedRows(host) { return host ? selectedRows(host) : []; }
  function setSelected(host, ids) {
    if (!host || !host.__pkConfig) return null;
    var cfg = host.__pkConfig;
    if (cfg.selection === 'multi') cfg._selected = Object.prototype.toString.call(ids) === '[object Array]' ? ids.map(String) : (ids ? [String(ids)] : []);
    else if (cfg.selection === 'single') cfg._selected = Object.prototype.toString.call(ids) === '[object Array]' ? (ids.length ? String(ids[0]) : '') : (ids ? String(ids) : '');
    renderRows(host);
    return selectedIds(host);
  }
  function setRows(host, rows) {
    if (!host || !host.__pkConfig) return;
    host.__pkConfig._rows = normalizeRows(rows);
    host.__pkConfig.rows = clone(rows);
    renderRows(host);
  }
  function setSearch(host, query) {
    if (!host || !host.__pkConfig) return;
    host.__pkState.query = query === null || query === undefined ? '' : String(query);
    var inp = searchInput(host);
    if (inp) inp.value = host.__pkState.query;
    syncClear(host);
    renderRows(host);
    emit(host, 'picker-search', { query: host.__pkState.query, visibleIds: visibleRows(host).map(function (r) { return r.id; }), blockId: host.getAttribute('data-ds-block') || BASE_ID });
  }
  function getConfig(host) { return host && host.__pkConfig ? clone(host.__pkConfig) : null; }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var host = t.closest('.rp[data-pk-rendered]');
      if (!host || !host.__pkConfig) return;
      if (t.closest('[data-pk-clear]')) {
        e.preventDefault();
        setSearch(host, '');
        var inp = searchInput(host);
        if (inp) inp.focus();
        return;
      }
      if (t.closest('[data-pk-filter]')) {
        e.preventDefault();
        emit(host, 'picker-filter', { blockId: host.getAttribute('data-ds-block') || BASE_ID });
        var hkf = host.__pkConfig.hooks;
        if (hkf && typeof hkf.onFilter === 'function') { try { hkf.onFilter({}, host); } catch (ef) { /* hook */ } }
        return;
      }
      if (t.closest('[data-pk-cancel]')) { e.preventDefault(); cancel(host); return; }
      if (t.closest('[data-pk-apply]')) { e.preventDefault(); apply(host); return; }
      if (t.closest('.ds-checkbox')) return;
      var row = t.closest('[data-pk-row]');
      if (row && host.contains(row)) toggleRow(host, row.getAttribute('data-pk-row'));
    });
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var host = t.closest('.rp[data-pk-rendered]');
      if (!host || !host.__pkConfig) return;
      if (t.hasAttribute && t.hasAttribute('data-pk-all')) { setAllVisible(host, !!t.checked); return; }
      if (t.hasAttribute && t.hasAttribute('data-pk-check')) toggleRow(host, t.getAttribute('data-pk-check'));
    });
    document.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.hasAttribute || !t.hasAttribute('data-pk-search')) return;
      var host = t.closest('.rp[data-pk-rendered]');
      if (!host || !host.__pkConfig) return;
      host.__pkState.query = t.value;
      syncClear(host);
      renderRows(host);
      emit(host, 'picker-search', { query: host.__pkState.query, visibleIds: visibleRows(host).map(function (r) { return r.id; }), blockId: host.getAttribute('data-ds-block') || BASE_ID });
      var hk = host.__pkConfig.hooks;
      if (hk && typeof hk.onSearch === 'function') { try { hk.onSearch({ query: host.__pkState.query }, host); } catch (er) { /* hook */ } }
    });
    document.addEventListener('keydown', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var row = t.closest('[data-pk-row]');
      if (!row) return;
      var host = row.closest('.rp[data-pk-rendered]');
      if (!host || !host.__pkConfig) return;
      if (e.key === 'Enter' || e.key === ' ') {
        if (!t.closest('.ds-checkbox')) { e.preventDefault(); toggleRow(host, row.getAttribute('data-pk-row')); }
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        var rows = toList(host.querySelectorAll('[data-pk-row]'));
        var idx = rows.indexOf(row);
        if (idx === -1) return;
        var next = idx;
        if (e.key === 'ArrowDown') next = idx < rows.length - 1 ? idx + 1 : 0;
        else if (e.key === 'ArrowUp') next = idx > 0 ? idx - 1 : rows.length - 1;
        else if (e.key === 'Home') next = 0;
        else next = rows.length - 1;
        if (rows[next]) { e.preventDefault(); rows[next].focus(); }
      }
    });
  }

  function readHostConfig(host) {
    var cfg = baseConfig();
    var raw = host.getAttribute('data-pk-config');
    if (raw) { try { var p = JSON.parse(raw); if (p && typeof p === 'object') cfg = merge(cfg, p); } catch (e) { /* дефолты */ } }
    var rows = host.getAttribute('data-pk-rows');
    if (rows) { try { var r = JSON.parse(rows); if (Object.prototype.toString.call(r) === '[object Array]') cfg.rows = r; } catch (e) { /* дефолты */ } }
    var cols = host.getAttribute('data-pk-columns');
    if (cols) { try { var c = JSON.parse(cols); if (Object.prototype.toString.call(c) === '[object Array]') cfg.columns = c; } catch (e) { /* дефолты */ } }
    var selected = host.getAttribute('data-pk-selected');
    if (selected) { try { var s = JSON.parse(selected); cfg.selected = s; } catch (e) { /* дефолты */ } }
    if (host.hasAttribute('data-pk-title')) cfg.title = host.getAttribute('data-pk-title');
    if (host.hasAttribute('data-pk-width')) cfg.width = host.getAttribute('data-pk-width');
    if (host.hasAttribute('data-pk-selection')) cfg.selection = host.getAttribute('data-pk-selection');
    if (host.hasAttribute('data-pk-search-placeholder')) cfg.searchPlaceholder = host.getAttribute('data-pk-search-placeholder');
    if (host.hasAttribute('data-pk-open')) cfg.open = true;
    if (host.hasAttribute('data-pk-fixed')) cfg.fixed = true;
    return cfg;
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-pk-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-pk-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], readHostConfig(list[i]));
  }

  function init() { bind(); mountHosts(document); }

  window.PickerPanel = {
    __impl: IMPL,
    id: BASE_ID,
    render: render,
    mount: render,
    update: update,
    open: open,
    close: close,
    isOpen: isOpen,
    getSelected: getSelected,
    getSelectedRows: getSelectedRows,
    setSelected: setSelected,
    setRows: setRows,
    setSearch: setSearch,
    getConfig: getConfig
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
