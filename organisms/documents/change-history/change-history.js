/* change-history — продуктовая конфигурация «Документы» для organisms.base.change-history.
   Читает правила config.js (window.DocumentsChangeHistoryConfig), передаёт настройки в базовый
   ChangeHistory.render(host, config) и транслирует события в documents-history-*.
   Публичный API: window.DocumentsChangeHistory
     resolve(input), apply(root, input), applyAll(scope), setRows(root, rows), getRows(root), getConfig(root). */
(function () {
  'use strict';

  if (window.DocumentsChangeHistory && window.DocumentsChangeHistory.__impl === 'documents-change-history') return;

  var ID = 'organisms.documents.change-history';
  var BASE_ID = 'organisms.base.change-history';

  function resolve(input) {
    var c = window.DocumentsChangeHistoryConfig;
    if (!c || typeof c.resolve !== 'function') return null;
    return c.resolve(input);
  }
  function readHost(root) {
    var input = { profile: root.getAttribute('data-doc-history') || 'document' };
    var raw = root.getAttribute('data-doc-config');
    if (raw) { try { var p = JSON.parse(raw); if (p && typeof p === 'object') for (var k in p) input[k] = p[k]; } catch (e) { /* дефолты */ } }
    var rows = root.getAttribute('data-doc-rows');
    if (rows) { try { var r = JSON.parse(rows); if (Object.prototype.toString.call(r) === '[object Array]') input.rows = r; } catch (e) { /* дефолты */ } }
    if (root.hasAttribute('data-ch-hide-title')) input.showTitle = false;
    if (root.hasAttribute('data-ch-title')) input.title = root.getAttribute('data-ch-title');
    return input;
  }
  function emit(root, name, detail) {
    detail = detail || {};
    detail.blockId = ID;
    var ev = null;
    try { ev = new CustomEvent(name, { bubbles: true, detail: detail }); }
    catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent(name, true, false, detail); }
    root.dispatchEvent(ev);
  }
  function bindRoot(root) {
    if (root.__docHistoryBound) return;
    root.__docHistoryBound = true;
    root.addEventListener('change-history-row-click', function (e) {
      var d = e.detail || {};
      emit(root, 'documents-history-row-click', { row: d.row || null, index: d.index, id: d.id, profile: root.__docHistoryProfile || '' });
    });
  }
  function apply(root, input) {
    if (!root) return null;
    var inp = input || readHost(root);
    var resolved = resolve(inp);
    if (!resolved) return null;
    var CH = window.ChangeHistory;
    if (!CH || typeof CH.render !== 'function') return null;
    root.__docHistoryProfile = inp.profile || 'document';
    root.__docHistoryInput = inp;
    bindRoot(root);
    CH.render(root, resolved);
    root.setAttribute('data-doc-history', root.__docHistoryProfile);
    return resolved;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + ID + '"]:not([data-ch-rendered])');
    for (var i = 0; i < list.length; i++) apply(list[i]);
  }
  function setRows(root, rows) { if (window.ChangeHistory) window.ChangeHistory.setRows(root, rows); }
  function getRows(root) { return window.ChangeHistory ? window.ChangeHistory.getRows(root) : []; }
  function getConfig(root) { return window.ChangeHistory ? window.ChangeHistory.getConfig(root) : null; }

  window.DocumentsChangeHistory = {
    __impl: 'documents-change-history',
    id: ID,
    baseId: BASE_ID,
    resolve: resolve,
    apply: apply,
    applyAll: applyAll,
    setRows: setRows,
    getRows: getRows,
    getConfig: getConfig
  };

  function init() { applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
