/* Продуктовая конфигурация «Документы» для molecules.documents.totals.
   Продуктовые правила: профили подвала (журнал, карточка, услуги, продукты/ингредиенты),
   подписи ячеек, форматы чисел. Разметка, CSS и поведение — в molecules.base.totals-footer. */
(function () {
  'use strict';

  var CELLS = {
    sum: { label: 'Сумма', format: 'money' },
    sumVat: { label: 'Сумма (с НДС)', format: 'money' },
    sumVatService: { label: 'Сумма с НДС', format: 'money' },
    vat: { label: 'Сумма НДС', format: 'money' },
    noVat: { label: 'Сумма без НДС', format: 'money' },
    count: { label: 'Кол-во позиций', format: 'int' },
    costPercent: { label: 'Процент себестоимости', format: 'percent' },
    total: { label: 'Общая сумма', format: 'qty' }
  };

  var PROFILES = {
    journal: {
      variant: 'cells', align: 'end',
      head: 'Итого:',
      items: [{ key: 'sum', cell: 'sum' }],
      ids: { totals: 'pfTotals' }
    },
    card: {
      variant: 'cells', align: 'end',
      head: 'Итого:',
      items: [{ key: 'sumVat', cell: 'sumVat' }, { key: 'vat', cell: 'vat' }, { key: 'noVat', cell: 'noVat' }]
    },
    services: {
      variant: 'cells', align: 'end',
      head: 'Итого:',
      items: [
        { key: 'count', cell: 'count' },
        { key: 'sumVat', cell: 'sumVatService' },
        { key: 'vat', cell: 'vat' },
        { key: 'noVat', cell: 'noVat' }
      ]
    },
    products: {
      variant: 'cells', align: 'end',
      head: 'Итого:',
      items: [{ key: 'costPercent', cell: 'costPercent' }, { key: 'total', cell: 'total' }]
    }
  };

  function formatValue(v, format) {
    if (v === null || v === undefined || v === '') return '';
    if (typeof v === 'string' && /[^\d.,\s\u00a0-]/.test(v)) return v; /* уже отформатировано страницей */
    var num = typeof v === 'number' ? v : Number(String(v).replace(/\s|\u00a0/g, '').replace(',', '.'));
    if (!isFinite(num)) return String(v);
    if (format === 'int') return Math.round(num).toLocaleString('ru-RU');
    if (format === 'percent') return num.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
    if (format === 'qty') return num.toLocaleString('ru-RU', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' кг';
    return num.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₽';
  }

  function resolve(input) {
    input = input || {};
    var profileKey = String(input.profile || 'journal');
    var profile = PROFILES[profileKey];
    var needs = [];
    if (!profile) {
      needs.push('Профиль подвала «' + profileKey + '» не описан в конфигурации «Документы» — требуется уточнение.');
      profile = PROFILES.journal;
    }
    var items = [];
    if (Object.prototype.toString.call(input.items) === '[object Array]') {
      items = JSON.parse(JSON.stringify(input.items));
    } else {
      var values = input.values || {};
      if (profile.head) items.push({ kind: 'head', text: profile.head });
      (profile.items || []).forEach(function (it) {
        var def = CELLS[it.cell] || { label: it.key, format: 'money' };
        items.push({
          kind: 'cell', id: it.key, label: def.label,
          value: values[it.key] !== undefined ? formatValue(values[it.key], def.format) : (input.placeholders ? '—' : '')
        });
      });
    }
    return {
      variant: input.variant || profile.variant || 'cells',
      align: input.align || profile.align || 'end',
      parts: Object.assign({ divider: true, totals: true, actions: true }, input.parts || {}),
      items: items,
      actions: Array.isArray(input.actions) ? input.actions : [],
      ids: Object.assign({}, profile.ids || {}, input.ids || {}),
      hooks: input.hooks || null,
      needsClarification: needs
    };
  }

  window.DocumentsTotalsConfig = {
    profiles: PROFILES,
    cells: CELLS,
    formatValue: formatValue,
    resolve: resolve
  };
})();
