/* search-select — продуктовая конфигурация «Документы» для molecules.base.search-select.
   Читает правила config.js (window.DocumentsSearchSelectConfig), передаёт настройки в базовый
   SearchSelect.render(host, config) и транслирует события в documents-search-select-*.
   Публичный API: window.DocumentsSearchSelect
     resolve(input), apply(root, input), applyAll(scope), open(root), close(root),
     getValue(root), setValue(root, value), getConfig(root). */
(function () {
  'use strict';

  if (window.DocumentsSearchSelect && window.DocumentsSearchSelect.__impl === 'documents-search-select') return;

  var ID = 'molecules.documents.search-select';
  var BASE_ID = 'molecules.base.search-select';

  function resolve(input) {
    var c = window.DocumentsSearchSelectConfig;
    if (!c || typeof c.resolve !== 'function') return null;
    return c.resolve(input);
  }
  function readHost(root) {
    var input = { profile: root.getAttribute('data-dss-profile') || root.getAttribute('data-ss-profile') || 'invoices' };
    var cfgRaw = root.getAttribute('data-dss-config');
    if (cfgRaw) { try { var p = JSON.parse(cfgRaw); if (p && typeof p === 'object') for (var k in p) input[k] = p[k]; } catch (e) { /* дефолты */ } }
    var opts = root.getAttribute('data-dss-options');
    if (opts) { try { var o = JSON.parse(opts); if (o) input.options = o; } catch (e2) { /* дефолты */ } }
    var val = root.getAttribute('data-dss-value');
    if (val) { try { var v = JSON.parse(val); if (v !== null && v !== undefined) input.value = v; } catch (e3) { /* дефолты */ } }
    if (root.hasAttribute('data-ss-label')) input.label = root.getAttribute('data-ss-label');
    if (root.hasAttribute('data-ss-placeholder')) input.placeholder = root.getAttribute('data-ss-placeholder');
    if (root.hasAttribute('data-ss-width')) input.width = root.getAttribute('data-ss-width');
    if (root.hasAttribute('data-ss-max-height')) input.panelMaxHeight = root.getAttribute('data-ss-max-height');
    if (root.hasAttribute('data-ss-open')) input.open = root.getAttribute('data-ss-open') !== 'false';
    if (root.hasAttribute('data-ss-embedded')) input.embedded = root.getAttribute('data-ss-embedded') !== 'false';
    var parts = root.getAttribute('data-ss-parts');
    if (parts) { try { var pt = JSON.parse(parts); if (pt && typeof pt === 'object') input.parts = pt; } catch (e4) { /* дефолты */ } }
    var labels = root.getAttribute('data-ss-labels');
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
    if (root.__dssBound) return;
    root.__dssBound = true;
    var profileOf = function () { return root.__dssProfile || ''; };
    root.addEventListener('search-select-change', function (e) { var d = e.detail || {}; run(root, 'documents-search-select-change', { value: d.value || [], draft: !!d.draft, profile: profileOf() }); });
    root.addEventListener('search-select-apply', function (e) { var d = e.detail || {}; run(root, 'documents-search-select-apply', { value: d.value || [], profile: profileOf() }); });
    root.addEventListener('search-select-cancel', function () { run(root, 'documents-search-select-cancel', { profile: profileOf() }); });
    root.addEventListener('search-select-search', function (e) { var d = e.detail || {}; run(root, 'documents-search-select-search', { query: d.query || '', visible: d.visible || [], profile: profileOf() }); });
  }
  function apply(root, input) {
    if (!root) return null;
    var inp = input || readHost(root);
    var resolved = resolve(inp);
    if (!resolved) return null;
    var SS = window.SearchSelect;
    if (!SS || typeof SS.render !== 'function') return null;
    root.__dssProfile = resolved.profile || inp.profile || 'invoices';
    bindRoot(root);
    SS.render(root, resolved);
    if (root.getAttribute('data-ds-block') !== ID) root.setAttribute('data-dss-profile', root.__dssProfile);
    return resolved;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + ID + '"]:not([data-ss-rendered])');
    for (var i = 0; i < list.length; i++) apply(list[i]);
  }
  function open(root) { if (window.SearchSelect) window.SearchSelect.open(root); }
  function close(root) { if (window.SearchSelect) window.SearchSelect.close(root, 'api'); }
  function getValue(root) { return window.SearchSelect ? window.SearchSelect.getValue(root) : []; }
  function setValue(root, value) { return window.SearchSelect ? window.SearchSelect.setValue(root, value) : null; }
  function getConfig(root) { return window.SearchSelect ? window.SearchSelect.getConfig(root) : null; }

  window.DocumentsSearchSelect = {
    __impl: 'documents-search-select',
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
