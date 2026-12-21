/* change-history — базовый организм DSBlocks: таблица истории изменений.
   Единственный источник HTML, CSS и поведения: organisms/base/change-history/.
   Строки — классы Table_DS. Публичный API: window.ChangeHistory
     render/mount/update(host, config, slots), setRows(host, rows), getRows(host), getConfig(host).
   События (bubbles): change-history-rendered {blockId,config},
     change-history-row-click {row,index,blockId}. */
(function () {
  'use strict';

  if (window.ChangeHistory && window.ChangeHistory.__impl === 'change-history') return;

  var IMPL = 'change-history';
  var BASE_ID = 'organisms.base.change-history';
  var hasOwn = Object.prototype.hasOwnProperty;

  var U = window.DSBlockUtil;
  var isEl = U.isEl, toList = U.toList, clone = U.clone, merge = U.merge, esc = U.esc;
  function baseConfig() { return U.config(BASE_ID); }
  function cellText(c) {
    if (c === null || c === undefined) return '';
    if (typeof c === 'object') return c.text !== undefined ? String(c.text) : (c.label !== undefined ? String(c.label) : '');
    return String(c);
  }
  function normalizeColumns(cols) {
    var out = [];
    if (Object.prototype.toString.call(cols) === '[object Array]') {
      for (var i = 0; i < cols.length; i++) {
        var c = cols[i];
        if (c === null || c === undefined) continue;
        if (typeof c === 'object') out.push({ key: c.key !== undefined ? String(c.key) : String(i), title: c.title !== undefined ? String(c.title) : String(c.key || ''), width: c.width || '' });
        else out.push({ key: String(i), title: String(c), width: '' });
      }
    }
    if (!out.length) out.push({ key: 'date', title: 'Дата', width: '' }, { key: 'action', title: 'Действие', width: '' }, { key: 'responsible', title: 'Ответственный', width: '' });
    return out;
  }
  function normalizeRows(rows, columns) {
    var out = [];
    if (Object.prototype.toString.call(rows) !== '[object Array]') return out;
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (r === null || r === undefined) continue;
      var cells = [];
      if (Object.prototype.toString.call(r.cells) === '[object Array]') {
        for (var j = 0; j < r.cells.length; j++) cells.push(cellText(r.cells[j]));
      } else {
        for (var k = 0; k < columns.length; k++) {
          var key = columns[k].key;
          var v = r[key];
          if (v === undefined && key === 'responsible') v = r.user !== undefined ? r.user : r.author;
          if (v === undefined && key === 'action') v = r.event !== undefined ? r.event : r.title;
          if (v === undefined && key === 'date') v = r.datetime !== undefined ? r.datetime : r.createdAt;
          cells.push(v === undefined || v === null ? '' : String(v));
        }
      }
      out.push({ id: r.id !== undefined ? String(r.id) : String(i), cells: cells, raw: clone(r) });
    }
    return out;
  }
  function normalizeConfig(raw) {
    var cfg = baseConfig();
    if (raw && typeof raw === 'object') cfg = merge(cfg, raw);
    if (!cfg.slots || typeof cfg.slots !== 'object') cfg.slots = {};
    if (!cfg.ids || typeof cfg.ids !== 'object') cfg.ids = {};
    if (!cfg.title) cfg.title = 'История изменений';
    if (cfg.showTitle === undefined) cfg.showTitle = true;
    if (cfg.emptyText === undefined) cfg.emptyText = 'Нет данных для отображения';
    if (cfg.clickableRows === undefined) cfg.clickableRows = true;
    cfg.columns = normalizeColumns(cfg.columns);
    cfg.__rows = normalizeRows(cfg.rows, cfg.columns);
    return cfg;
  }
  function columnsCss(cfg) {
    var parts = [];
    for (var i = 0; i < cfg.columns.length; i++) {
      var c = cfg.columns[i];
      if (!c.width) continue;
      parts.push(String(c.width));
    }
    return parts.length ? parts.join(' ') : 'minmax(150px,1fr) minmax(220px,2fr) minmax(160px,1.2fr)';
  }
  function textCellHtml(text, tag) {
    var cls = tag === 'head' ? 'ds-table-header-cell' : 'ds-table-content-cell';
    var role = tag === 'head' ? 'columnheader' : 'cell';
    return '<div class="' + cls + '" role="' + role + '"><div class="ds-element-cell ds-element-cell--text-ui"><div class="ds-text-ui"><div class="ds-text-ui__content"><span class="ds-text-ui__list-item">' + esc(text) + '</span></div></div></div></div>';
  }
  function rowHtml(row, clickable) {
    var cells = '';
    for (var i = 0; i < row.cells.length; i++) cells += textCellHtml(row.cells[i], 'content');
    return '<div class="ds-table-content-row" role="row"' + (clickable ? ' data-ch-row="' + esc(row.id) + '" tabindex="0"' : '') + '>' + cells + '</div>';
  }
  function rowsHtml(host) {
    var cfg = host.__chConfig;
    var html = '';
    for (var i = 0; i < cfg.__rows.length; i++) html += rowHtml(cfg.__rows[i], cfg.clickableRows !== false);
    return html;
  }
  function template(host) {
    var cfg = host.__chConfig;
    var head = '';
    for (var i = 0; i < cfg.columns.length; i++) head += textCellHtml(cfg.columns[i].title, 'head');
    return '<div class="ch" data-ch-root>' +
      '<div data-ch-slot="before"></div>' +
      (cfg.showTitle !== false ? '<h3 class="ch__title ds-text-body-m-16-normal-medium" data-ch-title>' + esc(cfg.title) + '</h3>' : '') +
      '<div class="ch__table-wrap"><div class="ch__table" role="table" aria-label="' + esc(cfg.title || 'История изменений') + '" style="--ch-cols:' + esc(columnsCss(cfg)) + ';">' +
        '<div class="ds-table-header-row ch__head" role="row">' + head + '</div>' +
        '<div class="ch__rows" data-ch-rows></div>' +
        '<div class="ch__empty ds-text-body-s-14-normal-regular" data-ch-empty hidden>' + esc(cfg.emptyText) + '</div>' +
      '</div></div>' +
      '<div data-ch-slot="after"></div>' +
    '</div>';
  }

  function collectLightSlots(host) {
    var out = {};
    if (!host || !host.children) return out;
    var kids = toList(host.children);
    for (var i = 0; i < kids.length; i++) {
      var node = kids[i];
      var key = node.getAttribute && node.getAttribute('data-ch-slot');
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
      if (Object.prototype.toString.call(value) === '[object Array]') for (var i = 0; i < value.length; i++) out[key].push(value[i]);
      else out[key].push(value);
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
      var target = host.querySelector('[data-ch-slot="' + String(key).replace(/"/g, '') + '"]');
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
  function renderRows(host) {
    var rowsEl = host.querySelector('[data-ch-rows]');
    if (!rowsEl) return;
    var cfg = host.__chConfig;
    var html = '';
    for (var i = 0; i < cfg.__rows.length; i++) html += rowHtml(cfg.__rows[i], cfg.clickableRows !== false);
    rowsEl.innerHTML = html;
    var empty = host.querySelector('[data-ch-empty]');
    if (empty) empty.hidden = cfg.__rows.length > 0;
    var rows = toList(host.querySelectorAll('.ds-table-content-row'));
    for (var j = 0; j < rows.length; j++) rows[j].classList.toggle('is-last', j === rows.length - 1);
  }
  function emit(host, name, detail) {
    return window.DSBlockUtil.emit(host, name, detail, host.getAttribute('data-ds-block') || BASE_ID);
  }

  function render(host, config, slots) {
    if (!host) return null;
    var freshLight = collectLightSlots(host);
    if (Object.keys(freshLight).length) host.__chLightSlots = freshLight;
    var lightSlots = host.__chLightSlots || freshLight;
    var cfg = normalizeConfig(config);
    host.__chConfig = cfg;
    var allSlots = collectSlots(cfg, slots, lightSlots);
    host.__chSlots = allSlots;
    host.classList.add('ch-host');
    host.setAttribute('data-ch-rendered', '1');
    host.innerHTML = template(host);
    fillSlots(host, allSlots);
    renderRows(host);
    emit(host, 'change-history-rendered', { blockId: host.getAttribute('data-ds-block') || BASE_ID, config: cfg });
    return cfg;
  }
  function update(host, config, slots) { return render(host, config, slots); }
  function setRows(host, rows) {
    if (!host || !host.__chConfig) return;
    host.__chConfig.rows = clone(rows);
    host.__chConfig.__rows = normalizeRows(rows, host.__chConfig.columns);
    renderRows(host);
  }
  function getRows(host) { return host && host.__chConfig ? clone(host.__chConfig.__rows.map(function (r) { return r.raw; })) : []; }
  function getConfig(host) { return host && host.__chConfig ? clone(host.__chConfig) : null; }

  var bound = false;
  function bind() {
    if (bound) return;
    bound = true;
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var row = t.closest('[data-ch-row]');
      if (!row) return;
      var host = row.closest('.ch-host[data-ch-rendered]');
      if (!host || !host.__chConfig || host.__chConfig.clickableRows === false) return;
      var id = row.getAttribute('data-ch-row');
      var list = host.__chConfig.__rows;
      var idx = -1, rec = null;
      for (var i = 0; i < list.length; i++) if (list[i].id === id) { idx = i; rec = list[i]; break; }
      if (!rec) return;
      var detail = { row: clone(rec.raw), index: idx, id: id, blockId: host.getAttribute('data-ds-block') || BASE_ID };
      emit(host, 'change-history-row-click', detail);
      var hk = host.__chConfig.hooks;
      if (hk && typeof hk.onRowClick === 'function') { try { hk.onRowClick(detail, host); } catch (er) { /* hook */ } }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var t = e.target;
      if (!t || !t.closest) return;
      var row = t.closest('[data-ch-row]');
      if (!row) return;
      e.preventDefault();
      row.click();
    });
  }

  function readHostConfig(host) {
    var cfg = baseConfig();
    var raw = host.getAttribute('data-ch-config');
    if (raw) { try { var p = JSON.parse(raw); if (p && typeof p === 'object') cfg = merge(cfg, p); } catch (e) { /* дефолты */ } }
    var cols = host.getAttribute('data-ch-columns');
    if (cols) { try { var c = JSON.parse(cols); if (Object.prototype.toString.call(c) === '[object Array]') cfg.columns = c; } catch (e) { /* дефолты */ } }
    var rows = host.getAttribute('data-ch-rows');
    if (rows) { try { var r = JSON.parse(rows); if (Object.prototype.toString.call(r) === '[object Array]') cfg.rows = r; } catch (e) { /* дефолты */ } }
    if (host.hasAttribute('data-ch-title')) cfg.title = host.getAttribute('data-ch-title');
    if (host.hasAttribute('data-ch-hide-title')) cfg.showTitle = false;
    return cfg;
  }
  function mountHosts(scope) {
    var root = scope || document;
    var list = [];
    if (isEl(root) && root.matches && root.matches('[data-ds-block="' + BASE_ID + '"]:not([data-ch-rendered])')) list.push(root);
    if (root.querySelectorAll) list = list.concat(toList(root.querySelectorAll('[data-ds-block="' + BASE_ID + '"]:not([data-ch-rendered])')));
    for (var i = 0; i < list.length; i++) render(list[i], readHostConfig(list[i]));
  }

  function init() { bind(); mountHosts(document); }

  window.ChangeHistory = {
    __impl: IMPL,
    id: BASE_ID,
    render: render,
    mount: render,
    update: update,
    setRows: setRows,
    getRows: getRows,
    getConfig: getConfig
  };

  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
