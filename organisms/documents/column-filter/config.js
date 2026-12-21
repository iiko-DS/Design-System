/* Продуктовая конфигурация «Документы» для organisms.documents.column-filter.
   Списки колонок таблиц «Документов» и продуктовые правила: закреплённые (disabled) колонки,
   наборы для товаров/услуг/продуктов, расширенный и компактный режимы.
   Разметка/поведение — в organisms.base.column-filter. */
(function () {
  'use strict';

  var GOODS_COLUMNS = [
    { value: 'product', label: 'Товар у нас', disabled: true },
    { value: 'unit', label: 'Ед. изм.', disabled: true },
    { value: 'qty', label: 'Кол. общее', disabled: true },
    { value: 'price', label: 'Цена', disabled: true },
    { value: 'sumVat', label: 'Сумма (с НДС)', disabled: true },
    { value: 'code', label: 'Код у нас' },
    { value: 'supplierProduct', label: 'Товар у поставщика' },
    { value: 'supplierCode', label: 'Код у поставщика' },
    { value: 'qtyBase', label: 'Кол. в базовых ед. измерения' },
    { value: 'vatSum', label: 'Сумма НДС' },
    { value: 'vatRate', label: 'Ставка НДС %' },
    { value: 'sumNoVat', label: 'Сумма без НДС' },
    { value: 'store', label: 'Оприходовать на склад' }
  ];
  var PRODUCTS_COLUMNS = [
    { value: 'product', label: 'Продукт', disabled: true },
    { value: 'unit', label: 'Ед. изм.', disabled: true },
    { value: 'qty', label: 'Количество', disabled: true },
    { value: 'gross', label: 'Брутто' },
    { value: 'net', label: 'Нетто' },
    { value: 'output', label: 'Выход' },
    { value: 'price', label: 'Цена' },
    { value: 'sum', label: 'Сумма' }
  ];
  var SERVICES_COLUMNS = [
    { value: 'service', label: 'Услуга', disabled: true },
    { value: 'sku', label: 'Артикул', disabled: true },
    { value: 'category', label: 'Категория', disabled: true },
    { value: 'qty', label: 'Количество' },
    { value: 'price', label: 'Цена' },
    { value: 'sum', label: 'Сумма' },
    { value: 'vatRate', label: 'Ставка НДС %' },
    { value: 'vatSum', label: 'Сумма НДС' }
  ];

  var PROFILES = {
    goods: {
      ariaLabel: 'Колонки таблицы товаров', width: '250px',
      options: GOODS_COLUMNS,
      value: GOODS_COLUMNS.map(function (c) { return c.value; }),
      parts: { selectAll: true, search: false, footer: false }
    },
    'goods-extended': {
      ariaLabel: 'Колонки таблицы товаров', width: '250px',
      options: GOODS_COLUMNS,
      value: GOODS_COLUMNS.map(function (c) { return c.value; }),
      parts: { selectAll: true, search: true, footer: true }
    },
    products: {
      ariaLabel: 'Колонки таблицы продуктов', width: '250px',
      options: PRODUCTS_COLUMNS,
      value: PRODUCTS_COLUMNS.map(function (c) { return c.value; }),
      parts: { selectAll: true, search: false, footer: false }
    },
    services: {
      ariaLabel: 'Колонки таблицы услуг', width: '250px',
      options: SERVICES_COLUMNS,
      value: SERVICES_COLUMNS.map(function (c) { return c.value; }),
      parts: { selectAll: true, search: false, footer: false }
    },
    compact: {
      ariaLabel: 'Колонки', width: '250px', options: [], value: [],
      parts: { selectAll: true, search: false, footer: false }
    }
  };

  var clone = window.DSBlockUtil.clone;
  function resolve(input) {
    input = input || {};
    var key = String(input.profile || 'goods');
    var profile = PROFILES[key];
    var needs = [];
    if (!profile) {
      needs.push('Профиль колоночного фильтра «' + key + '» не описан в конфигурации «Документы» — требуется уточнение.');
      profile = PROFILES.compact;
    }
    var cfg = clone(profile);
    var direct = ['ariaLabel', 'width', 'open', 'closeOnApply', 'closeOnEsc', 'searchPlaceholder', 'options', 'value', 'defaultValue'];
    for (var i = 0; i < direct.length; i++) {
      var k = direct[i];
      if (input[k] !== undefined) cfg[k] = clone(input[k]);
    }
    cfg.labels = Object.assign({ selectAll: 'Все', empty: 'Колонки не найдены', reset: 'Сбросить', apply: 'Применить' }, profile.labels || {}, input.labels || {});
    cfg.parts = Object.assign({ selectAll: true, search: false, footer: false }, profile.parts || {}, input.parts || {});
    cfg.profile = key;
    cfg.hooks = input.hooks || null;
    cfg.needsClarification = needs;
    return cfg;
  }

  window.DocumentsColumnFilterConfig = { profiles: PROFILES, columns: { goods: GOODS_COLUMNS, products: PRODUCTS_COLUMNS, services: SERVICES_COLUMNS }, resolve: resolve };
})();
