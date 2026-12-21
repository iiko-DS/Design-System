/* totals — продуктовая конфигурация «Документы» для базовой молекулы molecules.base.totals-footer.
   Не дублирует HTML/CSS/поведение базы: читает правила config.js (window.DocumentsTotalsConfig),
   передаёт вычисленные Settings в TotalsFooter.render(host, config) и транслирует события.
   Публичный API: window.DocumentsTotals
     resolve(input), apply(root, input), applyAll(scope), setItems(root, items), getConfig(root). */
(function () {
  'use strict';

  if (window.DocumentsTotals && window.DocumentsTotals.__impl === 'documents-totals') return;

  var ID = 'molecules.documents.totals';
  var BASE_ID = 'molecules.base.totals-footer';

  function resolve(input) {
    var c = window.DocumentsTotalsConfig;
    if (!c || typeof c.resolve !== 'function') return null;
    return c.resolve(input);
  }
  function readHost(root) {
    var input = { profile: root.getAttribute('data-doc-totals') || 'journal' };
    var raw = root.getAttribute('data-doc-config');
    if (raw) { try { var p = JSON.parse(raw); if (p && typeof p === 'object') for (var k in p) input[k] = p[k]; } catch (e) { /* дефолты */ } }
    var vals = root.getAttribute('data-doc-values');
    if (vals) { try { var v = JSON.parse(vals); if (v && typeof v === 'object') input.values = v; } catch (e) { /* дефолты */ } }
    return input;
  }
  function bindRoot(root) {
    if (root.__docTotalsBound) return;
    root.__docTotalsBound = true;
    root.addEventListener('totals-footer-action', function (e) {
      var d = e.detail || {};
      var detail = { action: d.action || '', label: d.label || '', kind: d.kind || 'action', blockId: ID, profile: root.__docTotalsProfile || '' };
      var ev = null;
      try { ev = new CustomEvent('documents-totals-action', { bubbles: true, detail: detail }); }
      catch (err) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('documents-totals-action', true, false, detail); }
      root.dispatchEvent(ev);
    });
  }
  function apply(root, input) {
    if (!root) return null;
    var inp = input || readHost(root);
    var resolved = resolve(inp);
    if (!resolved) return null;
    var TF = window.TotalsFooter;
    if (!TF || typeof TF.render !== 'function') return null;
    root.__docTotalsProfile = inp.profile || 'journal';
    bindRoot(root);
    TF.render(root, resolved);
    root.setAttribute('data-doc-totals', root.__docTotalsProfile);
    return resolved;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + ID + '"]:not([data-tf-rendered])');
    for (var i = 0; i < list.length; i++) apply(list[i]);
  }
  function setItems(root, items) {
    var TF = window.TotalsFooter;
    return TF && TF.setItems ? TF.setItems(root, items) : null;
  }
  function getConfig(root) {
    var TF = window.TotalsFooter;
    return TF && TF.getConfig ? TF.getConfig(root) : null;
  }

  window.DocumentsTotals = {
    __impl: 'documents-totals',
    id: ID,
    baseId: BASE_ID,
    resolve: resolve,
    apply: apply,
    applyAll: applyAll,
    setItems: setItems,
    getConfig: getConfig
  };

  function init() { applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
