/* filter-panel — продуктовая конфигурация «Документы» для organisms.base.filter-panel.
   Читает правила config.js (window.DocumentsFilterPanelConfig), передаёт настройки в базовый
   FilterPanel.render(host, config) и транслирует события в documents-filters-*.
   Публичный API: window.DocumentsFilterPanel
     resolve(input), apply(root, input), applyAll(scope), open(root), close(root),
     getValues(root), setValues(root, values), reset(root). */
(function () {
  'use strict';

  if (window.DocumentsFilterPanel && window.DocumentsFilterPanel.__impl === 'documents-filter-panel') return;

  var ID = 'organisms.documents.filter-panel';
  var BASE_ID = 'organisms.base.filter-panel';

  function resolve(input) {
    var c = window.DocumentsFilterPanelConfig;
    if (!c || typeof c.resolve !== 'function') return null;
    return c.resolve(input);
  }
  function readHost(root) {
    var input = { profile: root.getAttribute('data-doc-filters') || 'journal' };
    var raw = root.getAttribute('data-doc-config');
    if (raw) { try { var p = JSON.parse(raw); if (p && typeof p === 'object') for (var k in p) input[k] = p[k]; } catch (e) { /* дефолты */ } }
    var opts = root.getAttribute('data-doc-options');
    if (opts) { try { var o = JSON.parse(opts); if (o && typeof o === 'object') input.options = o; } catch (e) { /* дефолты */ } }
    var vals = root.getAttribute('data-doc-values');
    if (vals) { try { var v = JSON.parse(vals); if (v && typeof v === 'object') input.values = v; } catch (e) { /* дефолты */ } }
    if (root.hasAttribute('data-fp-open')) input.open = true;
    return input;
  }
  function bindRoot(root) {
    if (root.__docFilterBound) return;
    root.__docFilterBound = true;
    root.addEventListener('filter-panel-apply', function (e) {
      var d = e.detail || {};
      run(root, 'documents-filters-apply', { values: d.values || {}, profile: root.__docFilterProfile || '' });
    });
    root.addEventListener('filter-panel-reset', function () {
      run(root, 'documents-filters-reset', { profile: root.__docFilterProfile || '' });
    });
    root.addEventListener('filter-panel-cancel', function () {
      run(root, 'documents-filters-cancel', { profile: root.__docFilterProfile || '' });
    });
    root.addEventListener('filter-panel-change', function (e) {
      var d = e.detail || {};
      run(root, 'documents-filters-change', { id: d.id || '', value: d.value, values: d.values || {}, profile: root.__docFilterProfile || '' });
    });
  }
  function run(root, name, detail) {
    detail.blockId = ID;
    var ev = null;
    try { ev = new CustomEvent(name, { bubbles: true, detail: detail }); }
    catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent(name, true, false, detail); }
    root.dispatchEvent(ev);
  }
  function apply(root, input) {
    if (!root) return null;
    var inp = input || readHost(root);
    var resolved = resolve(inp);
    if (!resolved) return null;
    var FP = window.FilterPanel;
    if (!FP || typeof FP.render !== 'function') return null;
    root.__docFilterProfile = inp.profile || 'journal';
    bindRoot(root);
    FP.render(root, resolved);
    root.setAttribute('data-doc-filters', root.__docFilterProfile);
    return resolved;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + ID + '"]:not([data-fp-rendered])');
    for (var i = 0; i < list.length; i++) apply(list[i]);
  }
  function open(root) { if (window.FilterPanel) window.FilterPanel.open(root); }
  function close(root) { if (window.FilterPanel) window.FilterPanel.close(root); }
  function getValues(root) { return window.FilterPanel ? window.FilterPanel.getValues(root) : {}; }
  function setValues(root, values) { return window.FilterPanel ? window.FilterPanel.setValues(root, values) : null; }
  function reset(root) { return window.FilterPanel ? window.FilterPanel.reset(root) : null; }

  window.DocumentsFilterPanel = {
    __impl: 'documents-filter-panel',
    id: ID,
    baseId: BASE_ID,
    resolve: resolve,
    apply: apply,
    applyAll: applyAll,
    open: open,
    close: close,
    getValues: getValues,
    setValues: setValues,
    reset: reset
  };

  function init() { applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
