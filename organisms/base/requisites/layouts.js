/* Варианты состояний демостенда organisms.base.requisites. */
(function () {
  'use strict';
  var host = document.getElementById('rqHost');
  var params = new URLSearchParams(location.search);
  var state = params.get('state') || 'default';
  function run() {
    if (!host || !window.Requisites || host.getAttribute('data-rq-rendered')) return;
    if (state === 'readonly') window.Requisites.setReadonly(host, true);
    if (state === 'filled') window.Requisites.setValues(host, { number: '000-999', account: '20', comment: 'Пример комментария', credit: true });
  }
  run();
  document.addEventListener('dsblocks:ready', run);
})();
