/* ds-blocks-demo-badge — базовая молекула-зависимость (технический пример DSBlocks).
   Оформляет элементы [data-dsb-badge] по своим настройкам DSBlocks.config(id). */
(function () {
  'use strict';

  if (window.DsBlocksDemoBadge) return;

  var ID = 'molecules.base.ds-blocks-demo-badge';

  function apply(root) {
    var cfg = window.DSBlocks ? (window.DSBlocks.config(ID) || {}) : {};
    var tone = cfg.tone || 'accent';
    var list = (root || document).querySelectorAll('[data-dsb-badge]');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      el.classList.add('dsb-badge');
      el.classList.add('dsb-badge--' + tone);
      if (!el.getAttribute('data-dsb-tone')) el.setAttribute('data-dsb-tone', tone);
      el.setAttribute('data-dsb-ready', '1');
    }
  }

  function boot() { apply(document); }

  window.DsBlocksDemoBadge = { id: ID, apply: apply };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('dsblocks:ready', boot);
})();
