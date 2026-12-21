/* tabs-bar — продуктовая конфигурация «Документы» для базовой молекулы molecules.base.tabs-bar.
   Читает правила config.js (window.DocumentsTabsBarConfig), передаёт настройки в базовый
   TabsBar.render(host, config) и транслирует событие в documents-tabs-change.
   Публичный API: window.DocumentsTabsBar
     resolve(input), apply(root, input), applyAll(scope), setActive(root, id), setCount(root, id, n). */
(function () {
  'use strict';

  if (window.DocumentsTabsBar && window.DocumentsTabsBar.__impl === 'documents-tabs-bar') return;

  var ID = 'molecules.documents.tabs-bar';
  var BASE_ID = 'molecules.base.tabs-bar';

  function resolve(input) {
    var c = window.DocumentsTabsBarConfig;
    if (!c || typeof c.resolve !== 'function') return null;
    return c.resolve(input);
  }
  function readHost(root) {
    var input = { profile: root.getAttribute('data-doc-tabs') || 'journal' };
    var raw = root.getAttribute('data-doc-config');
    if (raw) { try { var p = JSON.parse(raw); if (p && typeof p === 'object') for (var k in p) input[k] = p[k]; } catch (e) { /* дефолты */ } }
    var counts = root.getAttribute('data-doc-counts');
    if (counts) { try { var c = JSON.parse(counts); if (c && typeof c === 'object') input.counts = c; } catch (e) { /* дефолты */ } }
    if (root.hasAttribute('data-doc-active')) input.active = root.getAttribute('data-doc-active');
    return input;
  }
  function bindRoot(root) {
    if (root.__docTabsBound) return;
    root.__docTabsBound = true;
    root.addEventListener('tabs-bar-change', function (e) {
      var d = e.detail || {};
      root.setAttribute('data-doc-active', d.id || '');
      var detail = { id: d.id || '', label: d.label || '', index: d.index, item: d.item || null, blockId: ID };
      var ev = null;
      try { ev = new CustomEvent('documents-tabs-change', { bubbles: true, detail: detail }); }
      catch (err) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('documents-tabs-change', true, false, detail); }
      root.dispatchEvent(ev);
    });
  }
  function apply(root, input) {
    if (!root) return null;
    var inp = input || readHost(root);
    var resolved = resolve(inp);
    if (!resolved) return null;
    var TB = window.TabsBar;
    if (!TB || typeof TB.render !== 'function') return null;
    bindRoot(root);
    TB.render(root, resolved);
    root.setAttribute('data-doc-tabs', String(inp.profile || 'journal'));
    root.setAttribute('data-doc-active', resolved.active);
    return resolved;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + ID + '"]:not([data-tb-rendered])');
    for (var i = 0; i < list.length; i++) apply(list[i]);
  }
  function setActive(root, id) {
    var TB = window.TabsBar;
    return TB && TB.setActive ? TB.setActive(root, id) : null;
  }
  function setCount(root, id, n) {
    var TB = window.TabsBar;
    return TB && TB.setCount ? TB.setCount(root, id, n) : null;
  }

  window.DocumentsTabsBar = {
    __impl: 'documents-tabs-bar',
    id: ID,
    baseId: BASE_ID,
    resolve: resolve,
    apply: apply,
    applyAll: applyAll,
    setActive: setActive,
    setCount: setCount
  };

  function init() { applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
