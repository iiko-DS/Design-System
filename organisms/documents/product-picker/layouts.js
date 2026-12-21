/* Варианты состояний демостенда organisms.documents.product-picker. */
(function () {
  'use strict';
  var host = document.getElementById('pkHost');
  if (!host || !window.DocumentsProductPicker) return;
  var params = new URLSearchParams(location.search);
  var state = params.get('state') || 'default';
  var products = [
    { id: 'p1', name: 'Молоко 3,2%', sku: 'SKU-001', category: 'Молочные продукты' },
    { id: 'p2', name: 'Мука пшеничная', sku: 'SKU-002', category: 'Бакалея' },
    { id: 'p3', name: 'Сахар-песок', sku: 'SKU-003', category: 'Бакалея' },
    { id: 'p4', name: 'Кофе в зёрнах', sku: 'SKU-004', category: 'Напитки' }
  ];
  var services = [
    { id: 's1', name: 'Доставка', sku: 'SRV-001', category: 'Логистика' },
    { id: 's2', name: 'Упаковка', sku: 'SRV-002', category: 'Сервис' }
  ];
  function run() {
    if (!window.DocumentsProductPicker || host.getAttribute('data-pk-rendered')) return;
    var profile = state === 'services' ? 'services' : (state === 'replace' ? 'replace-product' : 'products');
    host.setAttribute('data-doc-picker', profile);
    var input = { profile: profile, options: { products: products, services: services }, open: state !== 'default' };
    if (state === 'selected') input.selected = ['p1', 'p3'];
    window.DocumentsProductPicker.apply(host, input);
  }
  run();
  document.addEventListener('dsblocks:ready', run);
})();
