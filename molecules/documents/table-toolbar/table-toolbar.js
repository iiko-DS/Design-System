/* table-toolbar — продуктовая конфигурация «Документы» для базовой молекулы molecules.base.table-toolbar.
   Не дублирует HTML/CSS/поведение базы: читает правила из config.js (window.DocumentsTableToolbarConfig),
   передаёт вычисленные Settings в базовый TableToolbar.render(host, config) и транслирует события
   базовой молекулы в продуктовые события documents-toolbar-*.
   Публичный API: window.DocumentsTableToolbar
     resolve(input), apply(root, input), applyAll(scope),
     setMode(root, mode), setSelectedCount(root, count), setState(root, state), getState(root). */
(function () {
  'use strict';

  if (window.DocumentsTableToolbar && window.DocumentsTableToolbar.__impl === 'documents-table-toolbar') return;

  var ID = 'molecules.documents.table-toolbar';
  var BASE_ID = 'molecules.base.table-toolbar';
  var hasOwn = Object.prototype.hasOwnProperty;

  function cfg() { return window.DocumentsTableToolbarConfig || null; }
  function resolve(input) {
    var c = cfg();
    if (!c || typeof c.resolve !== 'function') return null;
    return c.resolve(input);
  }
  function readHost(root) {
    var input = {
      profile: root.getAttribute('data-doc-toolbar') || 'table',
      title: root.getAttribute('data-doc-title') || undefined,
      mode: root.getAttribute('data-doc-mode') || 'default',
      count: root.getAttribute('data-doc-count') || 0
    };
    var raw = root.getAttribute('data-doc-config');
    if (raw) {
      try { var parsed = JSON.parse(raw); if (parsed && typeof parsed === 'object') for (var k in parsed) input[k] = parsed[k]; } catch (e) { /* дефолты */ }
    }
    return input;
  }
  function bindRoot(root) {
    if (root.__docTtBound) return;
    root.__docTtBound = true;
    root.addEventListener('table-toolbar-action', function (e) {
      var d = e.detail || {};
      emit(root, 'documents-toolbar-action', {
        action: d.action || '', label: d.label || '', kind: d.kind || 'action',
        state: d.state || null, profile: root.__docTtProfile || ''
      });
    });
    root.addEventListener('table-toolbar-clear-selection', function (e) {
      var d = e.detail || {};
      emit(root, 'documents-toolbar-clear-selection', { count: d.count || 0, state: d.state || null });
    });
    root.addEventListener('table-toolbar-state', function (e) {
      var d = e.detail || {};
      root.setAttribute('data-doc-mode', d.mode || 'default');
      root.setAttribute('data-doc-count', String(d.selectedCount || 0));
    });
  }
  function emit(root, name, detail) {
    detail = detail || {};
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
    var TT = window.TableToolbar;
    if (!TT || typeof TT.render !== 'function') return null;
    root.__docTtProfile = inp.profile || 'journal';
    bindRoot(root);
    /* нет действий у таблицы — полосы нет (закон: Table action header только с действиями) */
    if (resolved.empty) {
      root.innerHTML = '';
      root.hidden = true;
      root.setAttribute('data-tt-rendered', '1');
      root.setAttribute('data-doc-toolbar', root.__docTtProfile);
      return resolved;
    }
    root.hidden = false;
    TT.render(root, resolved);
    root.setAttribute('data-doc-toolbar', root.__docTtProfile);
    root.setAttribute('data-doc-mode', resolved.mode || 'default');
    root.setAttribute('data-doc-count', String(resolved.selectedCount || 0));
    return resolved;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + ID + '"]:not([data-tt-rendered])');
    for (var i = 0; i < list.length; i++) apply(list[i]);
  }
  function setMode(root, mode) {
    var TT = window.TableToolbar;
    return TT && TT.setMode ? TT.setMode(root, mode) : null;
  }
  function setSelectedCount(root, count) {
    var TT = window.TableToolbar;
    return TT && TT.setSelectedCount ? TT.setSelectedCount(root, count) : null;
  }
  function setState(root, state) {
    var TT = window.TableToolbar;
    return TT && TT.setState ? TT.setState(root, state) : null;
  }
  function getState(root) {
    var TT = window.TableToolbar;
    return TT && TT.getState ? TT.getState(root) : null;
  }

  window.DocumentsTableToolbar = {
    __impl: 'documents-table-toolbar',
    id: ID,
    baseId: BASE_ID,
    resolve: resolve,
    apply: apply,
    applyAll: applyAll,
    setMode: setMode,
    setSelectedCount: setSelectedCount,
    setState: setState,
    getState: getState
  };

  function init() { applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
