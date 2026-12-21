/* Варианты состояний демостенда organisms.base.picker-panel. */
(function () {
  'use strict';
  var host = document.getElementById('pkHost');
  if (!host || !window.PickerPanel) return;
  var params = new URLSearchParams(location.search);
  var state = params.get('state') || 'default';
  var rows = [
    { id: '1', name: 'Молоко 3,2%', sku: 'SKU-001', category: 'Молочные продукты' },
    { id: '2', name: 'Мука пшеничная', sku: 'SKU-002', category: 'Бакалея' },
    { id: '3', name: 'Сахар-песок', sku: 'SKU-003', category: 'Бакалея' }
  ];
  var columns = [
    { key: 'name', title: 'Наименование', width: 'minmax(180px, 1.8fr)' },
    { key: 'sku', title: 'Артикул', width: 'minmax(90px, 0.8fr)' },
    { key: 'category', title: 'Категория', width: 'minmax(120px, 1fr)' }
  ];
  function run() {
    if (!window.PickerPanel || host.getAttribute('data-pk-rendered')) return;
    var cfg = { title: state === 'single' ? 'Выберите элемент' : 'Выберите элементы', width: '720px', selection: state === 'single' ? 'single' : 'multi', columns: columns, rows: rows, selected: state === 'selected' ? ['1', '3'] : (state === 'single' ? '2' : []) };
    window.PickerPanel.render(host, cfg);
    if (state !== 'default') window.PickerPanel.open(host);
    if (state === 'search') window.PickerPanel.setSearch(host, 'мука');
    if (state === 'empty') window.PickerPanel.setSearch(host, 'нет такого');
  }
  run();
  document.addEventListener('dsblocks:ready', run);
})();
