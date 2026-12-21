/* Варианты состояний демостенда organisms.documents.change-history. */
(function () {
  'use strict';
  var host = document.getElementById('chHost');
  var params = new URLSearchParams(location.search);
  var state = params.get('state') || 'default';
  function run() {
    if (!host || !window.DocumentsChangeHistory || host.getAttribute('data-ch-rendered')) return;
    if (state === 'empty') window.DocumentsChangeHistory.setRows(host, []);
  }
  run();
  document.addEventListener('dsblocks:ready', run);
})();
