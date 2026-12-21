/* ds-blocks-demo — базовая молекула (технический пример DSBlocks).
   Общая реализация для всех разновидностей: применяет итоговые настройки
   DSBlocks.config(id) к разметке-хосту [data-ds-block-demo]. Разновидность
   не копирует этот скрипт — она переопределяет только settings в манифесте. */
(function () {
  'use strict';

  if (window.DsBlocksDemo) return;

  var DEFAULT_ID = 'molecules.base.ds-blocks-demo';

  function apply(root) {
    var list = (root || document).querySelectorAll('[data-ds-block-demo]');
    for (var i = 0; i < list.length; i++) {
      var host = list[i];
      var id = host.getAttribute('data-ds-block') || DEFAULT_ID;
      var cfg = window.DSBlocks ? window.DSBlocks.config(id) : null;
      if (!cfg) continue;
      host.setAttribute('data-dsb-applied', 'base');
      var parts = cfg.parts || {};

      var titleEl = host.querySelector('[data-dsb-title]');
      if (titleEl) titleEl.textContent = cfg.title || '';

      var noteEl = host.querySelector('[data-dsb-note]');
      if (noteEl) noteEl.textContent = cfg.note || '';

      var badgeEl = host.querySelector('[data-dsb-badge]');
      if (badgeEl) {
        badgeEl.hidden = !parts.badge;
        badgeEl.textContent = cfg.badge || '';
      }

      var actionsEl = host.querySelector('[data-dsb-actions]');
      if (actionsEl) {
        actionsEl.hidden = !parts.actions;
        actionsEl.innerHTML = '';
        var actions = cfg.actions || [];
        for (var a = 0; a < actions.length; a++) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'dsb-demo__action';
          btn.textContent = (actions[a] && actions[a].label) || actions[a] || '';
          actionsEl.appendChild(btn);
        }
      }
    }
  }

  function boot() { apply(document); }

  window.DsBlocksDemo = { id: DEFAULT_ID, apply: apply };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  /* если скрипт подключён вручную до загрузки манифестов DSBlocks — применить при готовности реестра */
  document.addEventListener('dsblocks:ready', boot);
})();
