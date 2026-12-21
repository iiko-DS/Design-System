/* column-filter — продуктовая конфигурация «Документы» для organisms.base.column-filter.
   Читает правила config.js (window.DocumentsColumnFilterConfig), передаёт настройки в базовый
   ColumnFilter.render(host, config) и транслирует события в documents-column-filter-*.
   Публичный API: window.DocumentsColumnFilter
     resolve(input), apply(root, input), applyAll(scope), open(root), close(root),
     getValue(root), setValue(root, value), getConfig(root). */
(function () {
  'use strict';

  if (window.DocumentsColumnFilter && window.DocumentsColumnFilter.__impl === 'documents-column-filter') return;

  var ID = 'organisms.documents.column-filter';
  var BASE_ID = 'organisms.base.column-filter';

  function resolve(input) {
    var c = window.DocumentsColumnFilterConfig;
    if (!c || typeof c.resolve !== 'function') return null;
    return c.resolve(input);
  }
  function readHost(root) {
    var input = { profile: root.getAttribute('data-dcf-profile') || 'goods' };
    var cfgRaw = root.getAttribute('data-dcf-config');
    if (cfgRaw) { try { var p = JSON.parse(cfgRaw); if (p && typeof p === 'object') for (var k in p) input[k] = p[k]; } catch (e) { /* дефолты */ } }
    var opts = root.getAttribute('data-dcf-options');
    if (opts) { try { var o = JSON.parse(opts); if (o) input.options = o; } catch (e2) { /* дефолты */ } }
    var val = root.getAttribute('data-dcf-value');
    if (val) { try { var v = JSON.parse(val); if (v) input.value = v; } catch (e3) { /* дефолты */ } }
    if (root.hasAttribute('data-cf-width')) input.width = root.getAttribute('data-cf-width');
    if (root.hasAttribute('data-cf-open')) input.open = root.getAttribute('data-cf-open') !== 'false';
    var parts = root.getAttribute('data-cf-parts');
    if (parts) { try { var pt = JSON.parse(parts); if (pt && typeof pt === 'object') input.parts = pt; } catch (e4) { /* дефолты */ } }
    var labels = root.getAttribute('data-cf-labels');
    if (labels) { try { var lb = JSON.parse(labels); if (lb && typeof lb === 'object') input.labels = lb; } catch (e5) { /* дефолты */ } }
    return input;
  }
  function run(root, name, detail) {
    detail.blockId = ID;
    var ev = null;
    try { ev = new CustomEvent(name, { bubbles: true, detail: detail }); }
    catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent(name, true, false, detail); }
    root.dispatchEvent(ev);
  }
  function bindRoot(root) {
    if (root.__dcfBound) return;
    root.__dcfBound = true;
    var profileOf = function () { return root.__dcfProfile || ''; };
    root.addEventListener('column-filter-change', function (e) { var d = e.detail || {}; run(root, 'documents-column-filter-change', { value: d.value || [], draft: !!d.draft, profile: profileOf() }); });
    root.addEventListener('column-filter-apply', function (e) { var d = e.detail || {}; run(root, 'documents-column-filter-apply', { value: d.value || [], profile: profileOf() }); });
    root.addEventListener('column-filter-reset', function (e) { var d = e.detail || {}; run(root, 'documents-column-filter-reset', { value: d.value || [], profile: profileOf() }); });
    root.addEventListener('column-filter-cancel', function () { run(root, 'documents-column-filter-cancel', { profile: profileOf() }); });
  }
  function apply(root, input) {
    if (!root) return null;
    var inp = input || readHost(root);
    var resolved = resolve(inp);
    if (!resolved) return null;
    var CF = window.ColumnFilter;
    if (!CF || typeof CF.render !== 'function') return null;
    root.__dcfProfile = resolved.profile || inp.profile || 'goods';
    bindRoot(root);
    CF.render(root, resolved);
    return resolved;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + ID + '"]:not([data-cf-rendered])');
    for (var i = 0; i < list.length; i++) apply(list[i]);
  }
  function open(root) { if (window.ColumnFilter) window.ColumnFilter.open(root); }
  function close(root) { if (window.ColumnFilter) window.ColumnFilter.close(root, 'api'); }
  function getValue(root) { return window.ColumnFilter ? window.ColumnFilter.getValue(root) : []; }
  function setValue(root, value) { return window.ColumnFilter ? window.ColumnFilter.setValue(root, value) : null; }
  function getConfig(root) { return window.ColumnFilter ? window.ColumnFilter.getConfig(root) : null; }

  window.DocumentsColumnFilter = {
    __impl: 'documents-column-filter',
    id: ID,
    baseId: BASE_ID,
    resolve: resolve,
    apply: apply,
    applyAll: applyAll,
    open: open,
    close: close,
    getValue: getValue,
    setValue: setValue,
    getConfig: getConfig
  };

  function init() { applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
