/* requisites — продуктовая конфигурация «Документы» для organisms.base.requisites.
   Читает правила config.js (window.DocumentsRequisitesConfig), передаёт настройки в базовый
   Requisites.render(host, config) и транслирует события в documents-requisites-*.
   Публичный API: window.DocumentsRequisites
     resolve(input), apply(root, input), applyAll(scope), getValues(root), setValues(root, values),
     getField(root, id), setField(root, id, value), setReadonly(root, flag), getConfig(root). */
(function () {
  'use strict';

  if (window.DocumentsRequisites && window.DocumentsRequisites.__impl === 'documents-requisites') return;

  var ID = 'organisms.documents.requisites';
  var BASE_ID = 'organisms.base.requisites';

  function resolve(input) {
    var c = window.DocumentsRequisitesConfig;
    if (!c || typeof c.resolve !== 'function') return null;
    return c.resolve(input);
  }
  function readHost(root) {
    var input = { profile: root.getAttribute('data-doc-requisites') || 'purchase-invoice' };
    var raw = root.getAttribute('data-doc-config');
    if (raw) { try { var p = JSON.parse(raw); if (p && typeof p === 'object') for (var k in p) input[k] = p[k]; } catch (e) { /* дефолты */ } }
    var opts = root.getAttribute('data-doc-options');
    if (opts) { try { var o = JSON.parse(opts); if (o && typeof o === 'object') input.options = o; } catch (e) { /* дефолты */ } }
    var vals = root.getAttribute('data-doc-values');
    if (vals) { try { var v = JSON.parse(vals); if (v && typeof v === 'object') input.values = v; } catch (e) { /* дефолты */ } }
    if (root.hasAttribute('data-doc-readonly')) {
      var ro = String(root.getAttribute('data-doc-readonly'));
      if (ro !== 'off' && ro !== 'false') input.readonly = true;
    }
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
    if (root.__docReqBound) return;
    root.__docReqBound = true;
    root.addEventListener('requisites-change', function (e) {
      var d = e.detail || {};
      emit(root, 'documents-requisites-change', { profile: root.__docReqProfile || '', id: d.id || '', value: d.value, values: d.values || {} });
    });
    root.addEventListener('requisites-action', function (e) {
      var d = e.detail || {};
      emit(root, 'documents-requisites-action', { profile: root.__docReqProfile || '', action: d.action || '', label: d.label || '', field: d.field || '', value: d.value });
    });
  }
  function apply(root, input) {
    if (!root) return null;
    var inp = input || readHost(root);
    var resolved = resolve(inp);
    if (!resolved) return null;
    var RQ = window.Requisites;
    if (!RQ || typeof RQ.render !== 'function') return null;
    root.__docReqProfile = inp.profile || 'purchase-invoice';
    root.__docReqInput = inp;
    bindRoot(root);
    RQ.render(root, resolved);
    root.setAttribute('data-doc-requisites', root.__docReqProfile);
    return resolved;
  }
  function applyAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    var list = root.querySelectorAll('[data-ds-block="' + ID + '"]:not([data-rq-rendered])');
    for (var i = 0; i < list.length; i++) apply(list[i]);
  }
  function getValues(root) { return window.Requisites ? window.Requisites.getValues(root) : {}; }
  function setValues(root, values) { return window.Requisites ? window.Requisites.setValues(root, values) : null; }
  function getField(root, id) { return window.Requisites ? window.Requisites.getField(root, id) : undefined; }
  function setField(root, id, value) { if (window.Requisites) window.Requisites.setField(root, id, value); }
  function setReadonly(root, flag) { if (window.Requisites) window.Requisites.setReadonly(root, flag); }
  function getConfig(root) { return window.Requisites ? window.Requisites.getConfig(root) : null; }

  window.DocumentsRequisites = {
    __impl: 'documents-requisites',
    id: ID,
    baseId: BASE_ID,
    resolve: resolve,
    apply: apply,
    applyAll: applyAll,
    getValues: getValues,
    setValues: setValues,
    getField: getField,
    setField: setField,
    setReadonly: setReadonly,
    getConfig: getConfig
  };

  function init() { applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
