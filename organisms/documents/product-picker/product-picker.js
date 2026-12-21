/* product-picker — продуктовая конфигурация «Документы» для organisms.base.picker-panel.
   Читает правила config.js (window.DocumentsProductPickerConfig), передаёт настройки в базовый
   PickerPanel.render(host, config) и транслирует события в documents-picker-*.
   Публичный API: window.DocumentsProductPicker
     resolve(input), apply(root, input), applyAll(scope), open(root), close(root),
     getSelected(root), getSelectedRows(root), setSelected(root, ids), setRows(root, rows),
     setSearch(root, query), getConfig(root). */
(function () {
  'use strict';

  if (window.DocumentsProductPicker && window.DocumentsProductPicker.__impl === 'documents-picker') return;

  var ID = 'organisms.documents.product-picker';
  var BASE_ID = 'organisms.base.picker-panel';

  function resolve(input) {
    var c = window.DocumentsProductPickerConfig;
    if (!c || typeof c.resolve !== 'function') return null;
    return c.resolve(input);
  }
  function readHost(root) {
    var input = { profile: root.getAttribute('data-doc-picker') || 'products' };
    var raw = root.getAttribute('data-doc-config');
    if (raw) { try { var p = JSON.parse(raw); if (p && typeof p === 'object') for (var k in p) input[k] = p[k]; } catch (e) { /* дефолты */ } }
    var rows = root.getAttribute('data-doc-rows');
    if (rows) { try { var r = JSON.parse(rows); if (Object.prototype.toString.call(r) === '[object Array]') input.rows = r; } catch (e) { /* дефолты */ } }
    var sel = root.getAttribute('data-doc-selected');
    if (sel) { try { input.selected = JSON.parse(sel); } catch (e) { /* дефолты */ } }
    if (root.hasAttribute('data-pk-open')) input.open = true;
    return input;
  }
  function emit(root, name, detail) {
    detail = detail || {};
    detail.blockId = ID;
    var ev = null;
    try { ev = new CustomEvent(name, { bubbles: true, detail: detail }); }
    catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent(name, true, false, detail); }
    root.dispatchEvent(ev);
    var hooks = root.__docPickerInput && root.__docPickerInput.hooks;
    if (hooks) {
      var map = { 'documents-picker-apply': 'onApply', 'documents-picker-change': 'onChange', 'documents-picker-search': 'onSearch', 'documents-picker-cancel': 'onCancel', 'documents-picker-close': 'onClose', 'documents-picker-filter': 'onFilter' };
      var hk = map[name];
      if (hk && typeof hooks[hk] === 'function') { try { hooks[hk](detail, root); } catch (e) { /* hook */ } }
    }
  }
  function bindRoot(root) {
    if (root.__docPickerBound) return;
    root.__docPickerBound = true;
    root.addEventListener('picker-apply', function (e) {
      var d = e.detail || {};
      emit(root, 'documents-picker-apply', { selectedIds: d.selectedIds || [], selectedRows: d.selectedRows || [], profile: root.__docPickerProfile || '' });
    });
    root.addEventListener('picker-change', function (e) {
      var d = e.detail || {};
      emit(root, 'documents-picker-change', { selectedIds: d.selectedIds || [], selectedRows: d.selectedRows || [], profile: root.__docPickerProfile || '' });
    });
    root.addEventListener('picker-search', function (e) {
      var d = e.detail || {};
      emit(root, 'documents-picker-search', { query: d.query || '', visibleIds: d.visibleIds || [], profile: root.__docPickerProfile || '' });
    });
    root.addEventListener('picker-cancel', function () {
      emit(root, 'documents-picker-cancel', { profile: root.__docPickerProfile || '' });
    });
    root.addEventListener('picker-filter', function () {
      emit(root, 'documents-picker-filter', { profile: root.__docPickerProfile || '' });
    });
    root.addEventListener('picker-close', function (e) {
      var d = e.detail || {};
      emit(root, 'documents-picker-close', { reason: d.reason || 'close', profile: root.__docPickerProfile || '' });
    });
  }
  function apply(root, input) {
    if (!root) return null;
    var inp = input || readHost(root);
    var resolved = resolve(inp);
    if (!resolved) return null;
    var PP = window.PickerPanel;
    if (!PP || typeof PP.render !== 'function') return null;
    root.__docPickerProfile = inp.profile || 'products';
    root.__docPickerInput = inp;
    bindRoot(root);
    PP.render(root, resolved);
    root.setAttribute('data-doc-picker', root.__docPickerProfile);
    return resolved;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + ID + '"]:not([data-pk-rendered])');
    for (var i = 0; i < list.length; i++) apply(list[i]);
  }
  function open(root) { if (window.PickerPanel) window.PickerPanel.open(root); }
  function close(root) { if (window.PickerPanel) window.PickerPanel.close(root); }
  function getSelected(root) { return window.PickerPanel ? window.PickerPanel.getSelected(root) : []; }
  function getSelectedRows(root) { return window.PickerPanel ? window.PickerPanel.getSelectedRows(root) : []; }
  function setSelected(root, ids) { return window.PickerPanel ? window.PickerPanel.setSelected(root, ids) : null; }
  function setRows(root, rows) { if (window.PickerPanel) window.PickerPanel.setRows(root, rows); }
  function setSearch(root, q) { if (window.PickerPanel) window.PickerPanel.setSearch(root, q); }
  function getConfig(root) { return window.PickerPanel ? window.PickerPanel.getConfig(root) : null; }

  window.DocumentsProductPicker = {
    __impl: 'documents-picker',
    id: ID,
    baseId: BASE_ID,
    resolve: resolve,
    apply: apply,
    applyAll: applyAll,
    open: open,
    close: close,
    getSelected: getSelected,
    getSelectedRows: getSelectedRows,
    setSelected: setSelected,
    setRows: setRows,
    setSearch: setSearch,
    getConfig: getConfig
  };

  function init() { applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
