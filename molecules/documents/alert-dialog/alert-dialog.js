/* alert-dialog — продуктовая конфигурация «Документы» для базовой молекулы molecules.base.alert-dialog.
   Читает правила config.js (window.DocumentsAlertDialogConfig), передаёт настройки в базовый
   AlertDialog.render(host, config) и транслирует события в documents-dialog-*.
   Публичный API: window.DocumentsAlertDialog
     resolve(input), apply(root, input), applyAll(scope), open(root, input?), close(root),
     isOpen(root), setTitle(root, title), setDescription(root, text). */
(function () {
  'use strict';

  if (window.DocumentsAlertDialog && window.DocumentsAlertDialog.__impl === 'documents-alert-dialog') return;

  var ID = 'molecules.documents.alert-dialog';
  var BASE_ID = 'molecules.base.alert-dialog';

  function resolve(input) {
    var c = window.DocumentsAlertDialogConfig;
    if (!c || typeof c.resolve !== 'function') return null;
    return c.resolve(input);
  }
  function readHost(root) {
    var input = { profile: root.getAttribute('data-doc-dialog') || 'confirm' };
    if (root.hasAttribute('data-ad-title')) input.title = root.getAttribute('data-ad-title');
    if (root.hasAttribute('data-ad-description')) input.description = root.getAttribute('data-ad-description');
    var raw = root.getAttribute('data-doc-config');
    if (raw) { try { var p = JSON.parse(raw); if (p && typeof p === 'object') for (var k in p) input[k] = p[k]; } catch (e) { /* дефолты */ } }
    return input;
  }
  function bindRoot(root) {
    if (root.__docDialogBound) return;
    root.__docDialogBound = true;
    root.addEventListener('alert-dialog-action', function (e) {
      var d = e.detail || {};
      run('documents-dialog-action', root, { action: d.action || '', label: d.label || '', kind: d.kind || 'action', profile: root.__docDialogProfile || '' });
    });
    root.addEventListener('alert-dialog-close', function (e) {
      var d = e.detail || {};
      run('documents-dialog-close', root, { reason: d.reason || 'close', profile: root.__docDialogProfile || '' });
    });
  }
  function run(name, root, detail) {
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
    var AD = window.AlertDialog;
    if (!AD || typeof AD.render !== 'function') return null;
    root.__docDialogProfile = inp.profile || 'confirm';
    bindRoot(root);
    AD.render(root, resolved);
    root.setAttribute('data-doc-dialog', root.__docDialogProfile);
    return resolved;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + ID + '"]:not([data-ad-rendered])');
    for (var i = 0; i < list.length; i++) apply(list[i]);
  }
  function open(root, input) {
    if (!root) return;
    if (input) apply(root, Object.assign({}, input, { open: true }));
    else {
      if (!root.__adConfig) apply(root);
      var AD = window.AlertDialog;
      if (AD && AD.open) AD.open(root);
    }
  }
  function close(root, reason) {
    var AD = window.AlertDialog;
    if (AD && AD.close) AD.close(root, reason);
  }
  function isOpen(root) {
    var AD = window.AlertDialog;
    return AD && AD.isOpen ? AD.isOpen(root) : false;
  }
  function setTitle(root, title) {
    var AD = window.AlertDialog;
    return AD && AD.setTitle ? AD.setTitle(root, title) : null;
  }
  function setDescription(root, text) {
    var AD = window.AlertDialog;
    return AD && AD.setDescription ? AD.setDescription(root, text) : null;
  }
  function setSummary(root, text) {
    var AD = window.AlertDialog;
    return AD && AD.setSummary ? AD.setSummary(root, text) : null;
  }

  window.DocumentsAlertDialog = {
    __impl: 'documents-alert-dialog',
    id: ID,
    baseId: BASE_ID,
    resolve: resolve,
    apply: apply,
    applyAll: applyAll,
    open: open,
    close: close,
    isOpen: isOpen,
    setTitle: setTitle,
    setDescription: setDescription,
    setSummary: setSummary
  };

  function init() { applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
