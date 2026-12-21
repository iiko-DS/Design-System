/* Варианты состояний демостенда organisms.documents.filter-panel. */
(function () {
  'use strict';
  var host = document.getElementById('fpHost');
  if (!host || !window.DocumentsFilterPanel) return;
  var params = new URLSearchParams(location.search);
  var state = params.get('state') || 'default';
  if (state === 'open' || state === 'short' || state === 'filled') {
    var profile = state === 'short' ? 'journal-short' : 'journal';
    var opts = {
      documentType: ['Приходная накладная', 'Расходная накладная', 'Возврат поставщику', 'Акт списания', 'Внутреннее перемещение'],
      status: ['Черновик', 'Проведён', 'Удалён'],
      supplier: ['ООО «Поставщик»', 'ИП Петров', 'АО «Склад-Сервис»'],
      recipient: ['Склад ресторана', 'Производство', 'Бар']
    };
    var input = { profile: profile, options: opts, open: true };
    if (state === 'filled') input.values = { documentType: ['Приходная накладная'], status: ['Проведён'] };
    window.DocumentsFilterPanel.apply(host, input);
  }
})();
