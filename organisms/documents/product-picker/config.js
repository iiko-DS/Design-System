/* Продуктовая конфигурация «Документы» для organisms.documents.product-picker.
   Профили панелей выбора: товары (мультивыбор), продукты блюда/ингредиенты, услуги (одиночный),
   замена продукта (одиночный). Разметка/поведение — в organisms.base.picker-panel. */
(function () {
  'use strict';

  var COLUMNS = {
    products: [
      { key: 'name', title: 'Название продукта', width: 'minmax(180px, 1.8fr)' },
      { key: 'sku', title: 'Артикул', width: 'minmax(90px, 0.8fr)' },
      { key: 'category', title: 'Категория', width: 'minmax(120px, 1fr)' }
    ],
    services: [
      { key: 'name', title: 'Название услуги', width: 'minmax(180px, 1.8fr)' },
      { key: 'sku', title: 'Артикул', width: 'minmax(90px, 0.8fr)' },
      { key: 'category', title: 'Категория', width: 'minmax(120px, 1fr)' }
    ]
  };

  var PROFILES = {
    products: {
      title: 'Выберите товары iiko', subtitle: 'Товары', selection: 'multi',
      searchPlaceholder: 'Поиск',
      labels: { cancel: 'Отмена', apply: 'Добавить', empty: 'Товары не найдены', selectAll: 'Выбрать все' },
      columns: COLUMNS.products, applyDisabledWhenEmpty: true
    },
    'products-dish': {
      title: 'Выберите продукты', subtitle: 'Продукты', selection: 'multi',
      searchPlaceholder: 'Поиск',
      labels: { cancel: 'Отмена', apply: 'Добавить', empty: 'Продукты не найдены', selectAll: 'Выбрать все' },
      columns: COLUMNS.products, applyDisabledWhenEmpty: true
    },
    ingredients: {
      title: 'Выберите продукты', subtitle: 'Продукты', selection: 'multi',
      searchPlaceholder: 'Поиск',
      labels: { cancel: 'Отмена', apply: 'Добавить', empty: 'Продукты не найдены', selectAll: 'Выбрать все' },
      columns: COLUMNS.products, applyDisabledWhenEmpty: true
    },
    services: {
      title: 'Добавить услугу', subtitle: 'Услуги', selection: 'single',
      searchPlaceholder: 'Поиск',
      labels: { cancel: 'Отмена', apply: 'Добавить', empty: 'Услуги не найдены', selectAll: 'Выбрать все' },
      columns: COLUMNS.services, applyDisabledWhenEmpty: true
    },
    'replace-product': {
      title: 'Заменить продукт', subtitle: 'Товары', selection: 'single',
      searchPlaceholder: 'Поиск',
      labels: { cancel: 'Отмена', apply: 'Заменить', empty: 'Продукты не найдены', selectAll: 'Выбрать все' },
      columns: COLUMNS.products, applyDisabledWhenEmpty: true
    }
  };

  var clone = window.DSBlockUtil.clone;
  function normalizeRows(input, key) {
    var src = input.rows;
    if (Object.prototype.toString.call(src) !== '[object Array]' && input.options && Object.prototype.toString.call(input.options[key]) === '[object Array]') src = input.options[key];
    if (Object.prototype.toString.call(src) !== '[object Array]' && Object.prototype.toString.call(input.items) === '[object Array]') src = input.items;
    src = Object.prototype.toString.call(src) === '[object Array]' ? src : [];
    var out = [];
    for (var i = 0; i < src.length; i++) {
      var r = src[i];
      if (r === null || r === undefined) continue;
      if (typeof r === 'string') {
        out.push({ id: 'row-' + i, label: r, name: r, sku: '', category: '', cells: [r, '', ''], search: r });
      } else {
        var id = r.id !== undefined ? String(r.id) : (r.sku !== undefined ? String(r.sku) : 'row-' + i);
        var name = r.name !== undefined ? String(r.name) : (r.label !== undefined ? String(r.label) : (r.title !== undefined ? String(r.title) : ''));
        var sku = r.sku !== undefined ? String(r.sku) : (r.article !== undefined ? String(r.article) : (r.code !== undefined ? String(r.code) : ''));
        var category = r.category !== undefined ? String(r.category) : (r.group !== undefined ? String(r.group) : '');
        var cells = Object.prototype.toString.call(r.cells) === '[object Array]' ? r.cells.map(String) : [name, sku, category];
        var copy = clone(r);
        if (copy.id === undefined) copy.id = id;
        copy.label = name || cells[0] || id;
        copy.cells = cells;
        copy.search = (name + ' ' + sku + ' ' + category).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
        out.push(copy);
      }
    }
    return out;
  }

  function resolve(input) {
    input = input || {};
    var key = String(input.profile || 'products');
    var profile = PROFILES[key];
    var needs = [];
    if (!profile) {
      needs.push('Профиль панели выбора «' + key + '» не описан в конфигурации «Документы» — требуется уточнение.');
      profile = PROFILES.products;
    }
    var cols = input.columns || profile.columns;
    var labels = Object.assign({}, profile.labels, input.labels || {});
    return {
      title: input.title || profile.title,
      subtitle: input.subtitle !== undefined ? input.subtitle : (profile.subtitle || ''),
      ariaLabel: input.ariaLabel || input.title || profile.title,
      width: input.width || '720px',
      open: !!input.open,
      fixed: !!input.fixed,
      selection: input.selection || profile.selection,
      searchPlaceholder: input.searchPlaceholder !== undefined ? input.searchPlaceholder : profile.searchPlaceholder,
      columns: clone(cols),
      rows: normalizeRows(input, key),
      selected: input.selected !== undefined ? clone(input.selected) : (profile.selection === 'multi' ? [] : ''),
      labels: labels,
      emptyText: labels.empty,
      actions: Object.assign({ cancel: true, apply: true }, input.actions || {}),
      parts: Object.assign({ close: true, search: true, footer: true, selectAll: true, filter: true }, input.parts || {}),
      applyDisabledWhenEmpty: input.applyDisabledWhenEmpty !== undefined ? input.applyDisabledWhenEmpty : profile.applyDisabledWhenEmpty,
      closeOnApply: input.closeOnApply !== false,
      hooks: input.hooks || null,
      needsClarification: needs
    };
  }

  window.DocumentsProductPickerConfig = { profiles: PROFILES, columns: COLUMNS, resolve: resolve };
})();
