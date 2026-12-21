/* Варианты состояний демостенда organisms.documents.requisites. */
(function () {
  'use strict';
  var host = document.getElementById('rqHost');
  if (!host || !window.DocumentsRequisites) return;
  var params = new URLSearchParams(location.search);
  var state = params.get('state') || 'default';
  var map = {
    'purchase': 'purchase-invoice', 'write-off': 'write-off-act', 'return-customer': 'return-customer',
    'service': 'service-acceptance', 'sale': 'sale-act', 'processing': 'processing-act',
    'disassembly': 'disassembly-act', 'internal-transfer': 'internal-transfer', 'cooking': 'cooking-act',
    'expense': 'expense-invoice', 'return-supplier': 'return-supplier', 'service-provision': 'service-provision'
  };
  function run() {
    if (!window.DocumentsRequisites || host.getAttribute('data-rq-rendered')) return;
    var profile = map[state] || (state === 'default' ? null : state);
    if (profile) {
      host.setAttribute('data-doc-requisites', profile);
      window.DocumentsRequisites.apply(host, { profile: profile });
      if (state === 'write-off') window.DocumentsRequisites.setValues(host, { number: '000-321', warehouse: 'Склад ресторана', writeOffAccount: '44 — Расходы на продажу' });
      if (state === 'purchase') window.DocumentsRequisites.setValues(host, { number: '002-047', supplier: 'ООО «Поставщик»', warehouse: 'Склад ресторана' });
    }
  }
  run();
  document.addEventListener('dsblocks:ready', run);
})();
