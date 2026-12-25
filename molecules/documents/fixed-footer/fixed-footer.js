/* fixed-footer — продуктовая молекула «Документы» (molecules.documents.fixed-footer).
   Закреплённый к низу рабочей области подвал итогов «Документов»: содержимое — molecules.documents.totals
   (профиль по типу документа из config.js), поведение — фиксация у низа, резерв под контент страницы
   (класс dff-on на body + --dff-height) и открытие/закрытие.
   Публичный API: window.DocumentsFixedFooter
     apply(root, input), applyAll(scope), open(root), close(root), getConfig(root), syncReserve(). */
(function () {
  'use strict';

  if (window.DocumentsFixedFooter && window.DocumentsFixedFooter.__impl === 'documents-fixed-footer') return;

  var ID = 'molecules.documents.fixed-footer';
  var BASE_ID = 'molecules.documents.totals';

  function cfg() { return window.DocumentsFixedFooterConfig || null; }

  function readHost(root) {
    var input = {
      docType: root.getAttribute('data-dff-doc') || root.getAttribute('data-doc-totals') || undefined,
      hidden: root.hasAttribute('hidden')
    };
    var raw = root.getAttribute('data-dff-config');
    if (raw) {
      try { var p = JSON.parse(raw); if (p && typeof p === 'object') for (var k in p) input[k] = p[k]; } catch (e) { /* дефолты */ }
    }
    var vals = root.getAttribute('data-dff-values');
    if (vals) {
      try { var v = JSON.parse(vals); if (v && typeof v === 'object') input.values = v; } catch (e) { /* дефолты */ }
    }
    return input;
  }

  function apply(root, input) {
    if (!root) return null;
    var inp = input || readHost(root);
    var c = cfg();
    if (!c) return null;
    var norm = c.normalize(inp);
    root.__dffConfig = norm;
    root.classList.add('dff');
    root.style.setProperty('--dff-gap-bottom', norm.gapBottom + 'px');
    root.style.setProperty('--dff-z', String(norm.zIndex));

    var totalsInput = { profile: norm.totalsProfile };
    if (inp.values) totalsInput.values = inp.values;
    if (inp.items) totalsInput.items = inp.items;
    if (inp.actions) totalsInput.actions = inp.actions;
    if (inp.parts) totalsInput.parts = inp.parts;
    if (inp.align) totalsInput.align = inp.align;
    if (inp.ids) totalsInput.ids = inp.ids;
    if (window.DocumentsTotals) window.DocumentsTotals.apply(root, totalsInput);

    root.setAttribute('data-dff-doc', norm.docType);
    root.setAttribute('data-dff-totals', norm.totalsProfile);
    root.setAttribute('data-dff-title', norm.title);
    setOpen(root, !norm.hidden && inp.open !== false);
    return norm;
  }

  /* повторный автопроход (dsblocks:ready) не перетирает уже отрисованный подвал с данными */
  function applyAll(scope) {
    var host = scope && scope.querySelectorAll ? scope : document;
    var list = host.querySelectorAll('[data-ds-block="' + ID + '"]');
    for (var i = 0; i < list.length; i++) if (!list[i].__dffConfig) apply(list[i]);
  }

  function setOpen(root, on) {
    if (!root) return;
    root.hidden = !on;
    root.classList.toggle('dff--open', !!on);
    root.setAttribute('data-dff-open', on ? 'true' : 'false');
    syncReserve();
  }
  function open(root) { setOpen(root, true); return root; }
  function close(root) { setOpen(root, false); return root; }

  /* резерв под контент страницы: body.dff-on + --dff-height (высота открытого подвала) */
  function syncReserve() {
    var list = document.querySelectorAll('.dff.dff--open');
    var any = false;
    var h = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].hidden) continue;
      any = true;
      var r = list[i].getBoundingClientRect();
      if (r.height > h) h = Math.ceil(r.height);
    }
    if (h > 0) document.documentElement.style.setProperty('--dff-height', h + 'px');
    if (document.body) document.body.classList.toggle('dff-on', any);
  }

  function getConfig(root) {
    if (!root || !root.__dffConfig) return null;
    return JSON.parse(JSON.stringify(root.__dffConfig));
  }

  window.DocumentsFixedFooter = {
    __impl: 'documents-fixed-footer',
    id: ID,
    baseId: BASE_ID,
    apply: apply,
    applyAll: applyAll,
    open: open,
    close: close,
    getConfig: getConfig,
    syncReserve: syncReserve
  };

  window.addEventListener('resize', function () { syncReserve(); });

  function init() { applyAll(document); }
  init();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('dsblocks:ready', init);
})();
