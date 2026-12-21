/* Варианты состояний демостенда organisms.base.right-panel.
   Используются стойкой предпросмотра (preview.html) и дизайн-проверкой. */
(function () {
  'use strict';
  var host = document.getElementById('rpHost');
  if (!host || !window.RightPanel) return;
  var params = new URLSearchParams(location.search);
  var state = params.get('state') || 'default';
  if (state === 'open') window.RightPanel.open(host);
  if (state === 'notitle') window.RightPanel.setTitle(host, '');
  if (state === 'nofooter') {
    var f = host.querySelector('[data-rp-slot="footer"]');
    if (f) f.hidden = true;
  }
})();
