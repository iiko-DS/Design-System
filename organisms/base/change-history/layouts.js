/* Варианты состояний демостенда organisms.base.change-history. */
(function () {
  'use strict';
  var host = document.getElementById('chHost');
  var params = new URLSearchParams(location.search);
  var state = params.get('state') || 'default';
  function run() {
    if (!host || !window.ChangeHistory || host.getAttribute('data-ch-rendered')) return;
    if (state === 'empty') window.ChangeHistory.setRows(host, []);
    if (state === 'notitle') {
      host.innerHTML = '';
      host.removeAttribute('data-ch-rendered');
      window.ChangeHistory.render(host, { showTitle: false });
    }
  }
  run();
  document.addEventListener('dsblocks:ready', run);
})();
