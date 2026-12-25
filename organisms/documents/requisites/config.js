/* Продуктовая конфигурация «Документы» для organisms.documents.requisites.
   Наборы полей реквизитов по типам документов из макетов Figma: секции «Основная информация»
   и «Дополнительные данные», обязательные поля, ссылки и действия. Разметка/поведение — в
   organisms.base.requisites. */
(function () {
  'use strict';

  function inp(id, label, extra) { var o = { id: id, type: 'input', label: label }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  function dt(id, label, type, extra) { var o = { id: id, type: type, label: label }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  function sel(id, label, optionsKey, extra) { var o = { id: id, type: 'select', label: label, optionsKey: optionsKey }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  function ta(id, label, extra) { var o = { id: id, type: 'textarea', label: label }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  function chk(id, label, extra) { var o = { id: id, type: 'checkbox', label: label }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  function lnk(id, label, linkText, extra) { var o = { id: id, type: 'link', label: label, linkText: linkText, span: 2 }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  function req(o) { o.required = true; return o; }

  var MAIN = 'Основная информация';
  var EXTRA = 'Дополнительные данные';

  var PROFILES = {
    'purchase-invoice': {
      title: 'Приходная накладная',
      sections: [
        { key: 'main', title: MAIN, fields: [
          dt('date', 'Дата', 'datetime', { icon: 'event' }),
          inp('number', 'Номер накладной', { icon: 'format_list_numbered' }),
          req(sel('supplier', 'Поставщик', 'suppliers', { icon: 'local_shipping' })),
          req(sel('warehouse', 'Склад ресторана', 'warehouses', { icon: 'warehouse' }))
        ] },
        { key: 'extra', title: EXTRA, fields: [
          lnk('orderLink', 'Заказ поставщику', 'Заказ поставщику: 002-047', { icon: 'open_in_new' }),
          inp('vatInvoice', 'Счёт фактура', { icon: 'receipt_long' }),
          dt('vatDate', 'От', 'date'),
          inp('incomingNumber', 'Входящий номер'),
          inp('ttn', 'ТТН'),
          inp('paymentAccountNumber', 'Номер счета оплаты'),
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          chk('creditEmployee', 'Зачесть сотруднику'),
          ta('comment', 'Комментарий')
        ] }
      ],
      actionsPlacement: 'top',
      actions: [
        { key: 'download', label: 'Скачать', icon: 'download', style: 'neutral-text', size: 's' }
      ]
    },

    'expense-invoice': {
      title: 'Расходная накладная',
      sections: [
        { key: 'main', title: MAIN, fields: [
          dt('date', 'Дата', 'datetime'),
          inp('number', 'Номер накладной'),
          sel('supplier', 'Поставщик / Контрагент', 'counterparties'),
          sel('warehouse', 'Склад ресторана', 'warehouses'),
          sel('counterpartyType', 'Тип контрагента', 'counterpartyTypes')
        ] },
        { key: 'extra', title: EXTRA, fields: [
          sel('revenueAccount', 'Счёт выручки', 'accounts'),
          sel('expenseAccount', 'Расходный счёт', 'accounts'),
          inp('paymentAccountNumber', 'Номер счета оплаты'),
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          ta('comment', 'Комментарий')
        ] }
      ]
    },

    /* «Детали» расходной накладной как в админке (демка, РН № 510058, вкладка Details): порядок и состав
       полей, обязательные поля (*), подсказка секции. Подключается только прототипом
       documents-shipment-price.html — профиль expense-invoice (выше) не затронут. Иконок у полей нет. */
    'expense-invoice-admin': {
      title: 'Расходная накладная (поля как в админке)',
      sections: [
        { key: 'main', title: MAIN,
          note: 'Чтобы создать и сохранить документ, заполните обязательные поля: Тип контрагента, Контрагент и Склад. Поле «Склад» можно указать на вкладке «Детали» или на вкладке «Продукты».',
          fields: [
            req(dt('date', 'Дата', 'datetime')),
            inp('number', 'Номер документа'),
            req(sel('warehouse', 'Склад для всех продуктов', 'warehouses', { span: 2 })),
            req(sel('counterpartyType', 'Тип контрагента', 'counterpartyTypes')),
            req(sel('supplier', 'Контрагент', 'counterparties'))
          ] },
        { key: 'extra', title: EXTRA, fields: [
          sel('expenseAccount', 'Расходный счёт', 'accounts'),
          sel('revenueAccount', 'Счёт выручки', 'accounts'),
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          ta('comment', 'Комментарий')
        ] }
      ]
    },

    'return-supplier': {
      title: 'Возврат поставщику',
      sections: [
        { key: 'main', title: MAIN, fields: [
          dt('date', 'Дата', 'datetime'),
          inp('number', 'Номер накладной'),
          sel('supplier', 'Поставщик', 'suppliers'),
          sel('warehouse', 'Склад ресторана', 'warehouses')
        ] },
        { key: 'extra', title: EXTRA, fields: [
          sel('purchaseInvoice', 'Выберите приходную накладную', 'purchaseInvoices'),
          inp('invoicePeriod', 'Приходная накладная за период'),
          dt('invoiceDate', 'Дата для накладных', 'date'),
          sel('expenseAccount', 'Расходный счёт', 'accounts'),
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          ta('comment', 'Комментарий')
        ] }
      ]
    },

    'return-customer': {
      title: 'Возврат покупателя',
      sections: [
        { key: 'main', title: MAIN, fields: [
          dt('date', 'Дата', 'datetime'),
          inp('number', 'Номер накладной'),
          sel('customerType', 'Тип покупателя', 'customerTypes'),
          sel('customer', 'Покупатель', 'customers'),
          sel('warehouse', 'Склад ресторана', 'warehouses'),
          chk('returnDishes', 'Возврат блюд'),
          sel('postingMode', 'Режим проведения', 'postingModes'),
          lnk('expenseInvoiceLink', 'Расходная накладная', 'Расходная накладная № 000-123')
        ] },
        { key: 'extra', title: EXTRA, fields: [
          sel('revenueAccount', 'Счёт выручки', 'accounts'),
          sel('expenseAccount', 'Расходный счёт', 'accounts'),
          inp('paymentAccountNumber', 'Номер счета оплаты'),
          inp('orderNumber', 'Номер заказа'),
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          ta('comment', 'Комментарий')
        ] }
      ]
    },

    'cooking-act': {
      title: 'Акт приготовления',
      sections: [
        { key: 'main', title: MAIN, fields: [
          dt('date', 'Дата', 'datetime'),
          inp('number', 'Номер документа'),
          req(sel('fromWarehouse', 'Со склада', 'warehouses')),
          req(sel('toWarehouse', 'На склад', 'warehouses'))
        ] },
        { key: 'extra', title: EXTRA, fields: [
          lnk('productionOrderLink', 'Заказ на производство', 'Заказ на производство № 000-045'),
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          ta('comment', 'Комментарий')
        ] }
      ]
    },

    'write-off-act': {
      title: 'Акт списания',
      sections: [
        { key: 'main', title: MAIN, fields: [
          dt('date', 'Дата', 'datetime'),
          inp('number', 'Номер документа'),
          req(sel('warehouse', 'Склад', 'warehouses')),
          req(sel('writeOffAccount', 'Счёт списания', 'accounts'))
        ] },
        { key: 'extra', title: EXTRA, fields: [
          lnk('productionOrderLink', 'Заказ на производство', 'Заказ на производство № 000-045'),
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          ta('comment', 'Комментарий')
        ] }
      ],
      actionsPlacement: 'top',
      actions: [
        { key: 'download-pdf', label: 'Скачать PDF', icon: 'download', style: 'neutral-outlined', size: 's' }
      ]
    },

    'internal-transfer': {
      title: 'Внутреннее перемещение',
      sections: [
        { key: 'main', title: MAIN, fields: [
          dt('date', 'Дата', 'datetime'),
          inp('number', 'Номер документа'),
          req(sel('fromWarehouse', 'Со склада', 'warehouses')),
          req(sel('toWarehouse', 'На склад', 'warehouses'))
        ] },
        { key: 'extra', title: EXTRA, fields: [
          lnk('productionOrderLink', 'Заказ на производство', 'Заказ на производство № 000-045'),
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          ta('comment', 'Комментарий')
        ] }
      ]
    },

    'service-acceptance': {
      title: 'Акт приёма услуг',
      sections: [
        { key: 'main', title: MAIN, fields: [
          dt('dateTime', 'Дата и время', 'datetime'),
          req(sel('customerType', 'Тип покупателя', 'customerTypes')),
          req(sel('customer', 'Покупатель', 'customers')),
          req(sel('revenueAccount', 'Счёт выручки', 'accounts'))
        ] },
        { key: 'extra', title: EXTRA, fields: [
          dt('paymentDue', 'Срок оплаты', 'date'),
          inp('contractNumber', 'Номер договора'),
          dt('contractDate', 'Дата договора', 'date'),
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          ta('comment', 'Комментарий')
        ] }
      ]
    },

    'service-provision': {
      title: 'Акт оказания услуг',
      sections: [
        { key: 'main', title: MAIN, fields: [
          dt('dateTime', 'Дата и время', 'datetime'),
          req(sel('customerType', 'Тип покупателя', 'customerTypes')),
          req(sel('customer', 'Покупатель', 'customers')),
          req(sel('revenueAccount', 'Счёт выручки', 'accounts'))
        ] },
        { key: 'extra', title: EXTRA, fields: [
          dt('paymentDue', 'Срок оплаты', 'date'),
          inp('contractNumber', 'Номер договора'),
          dt('contractDate', 'Дата договора', 'date'),
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          ta('comment', 'Комментарий')
        ] }
      ]
    },

    'sale-act': {
      title: 'Акт реализации',
      sections: [
        { key: 'main', title: MAIN, fields: [
          inp('number', 'Номер документа'),
          dt('dateTime', 'Дата и время', 'datetime'),
          req(sel('warehouse', 'Склад ресторана для всех продуктов', 'warehouses')),
          sel('revenueAccount', 'Счёт выручки', 'accounts'),
          sel('expenseAccount', 'Расходный счет', 'accounts')
        ] },
        { key: 'extra', title: EXTRA, fields: [
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          ta('comment', 'Комментарий')
        ] }
      ]
    },

    'processing-act': {
      title: 'Акт переработки',
      sections: [
        { key: 'main', title: MAIN, fields: [
          inp('number', 'Номер документа'),
          dt('dateTime', 'Дата и время', 'datetime'),
          req(sel('fromWarehouse', 'Со склада', 'warehouses')),
          req(sel('toWarehouse', 'На склад', 'warehouses'))
        ] },
        { key: 'extra', title: EXTRA, fields: [
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          ta('comment', 'Комментарий')
        ] }
      ]
    },

    'disassembly-act': {
      title: 'Акт разбора',
      sections: [
        { key: 'main', title: MAIN, fields: [
          inp('number', 'Номер документа'),
          dt('dateTime', 'Дата и время', 'datetime'),
          req(sel('fromWarehouse', 'Со склада', 'warehouses')),
          req(sel('toWarehouse', 'На склад', 'warehouses'))
        ] },
        { key: 'extra', title: EXTRA, fields: [
          sel('concept', 'Концепция', 'concepts', { span: 2 }),
          ta('comment', 'Комментарий')
        ] }
      ]
    }
  };

  var ALIASES = {
    purchase: 'purchase-invoice',
    expense: 'expense-invoice',
    'return-supplier': 'return-supplier',
    'cooking': 'cooking-act',
    'write-off': 'write-off-act',
    'internal-transfer': 'internal-transfer',
    'service-acceptance': 'service-acceptance',
    'service-provision': 'service-provision',
    'sale': 'sale-act',
    'processing': 'processing-act',
    'disassembly': 'disassembly-act'
  };

  var clone = window.DSBlockUtil.clone;
  function resolveOptions(src) {
    var out = [];
    if (Object.prototype.toString.call(src) !== '[object Array]') return out;
    for (var i = 0; i < src.length; i++) {
      var o = src[i];
      if (o === null || o === undefined) continue;
      if (typeof o === 'object') out.push({ value: o.value !== undefined ? String(o.value) : String(o.id !== undefined ? o.id : i), label: o.label !== undefined ? String(o.label) : String(o.value !== undefined ? o.value : o.id) });
      else out.push(String(o));
    }
    return out;
  }
  function resolve(input) {
    input = input || {};
    var rawKey = String(input.profile || 'purchase-invoice');
    var key = ALIASES[rawKey] || rawKey;
    var profile = PROFILES[key];
    var needs = [];
    if (!profile) {
      needs.push('Профиль реквизитов «' + rawKey + '» не описан в конфигурации «Документы» — требуется уточнение.');
      key = 'purchase-invoice';
      profile = PROFILES[key];
    }
    var options = input.options && typeof input.options === 'object' ? input.options : {};
    var values = input.values && typeof input.values === 'object' ? clone(input.values) : {};
    var sectionsSrc = Object.prototype.toString.call(input.sections) === '[object Array]' ? input.sections : profile.sections;
    var sections = clone(sectionsSrc);
    for (var s = 0; s < sections.length; s++) {
      var fields = sections[s].fields || [];
      for (var f = 0; f < fields.length; f++) {
        var field = fields[f];
        if ((!field.options || !field.options.length) && field.optionsKey && options[field.optionsKey]) field.options = resolveOptions(options[field.optionsKey]);
        if (values[field.id] !== undefined) field.value = values[field.id];
      }
    }
    var actions = clone(Object.prototype.toString.call(input.actions) === '[object Array]' ? input.actions : (profile.actions || []));
    return {
      profile: key,
      title: input.title || profile.title,
      sections: sections,
      actions: actions,
      columns: input.columns === 1 ? 1 : 2,
      actionsPlacement: input.actionsPlacement || profile.actionsPlacement || 'bottom',
      readonly: !!input.readonly,
      flat: !!input.flat,
      values: values,
      labels: input.labels || {},
      slots: input.slots || {},
      hooks: input.hooks || null,
      needsClarification: needs
    };
  }

  window.DocumentsRequisitesConfig = {
    profiles: PROFILES,
    aliases: ALIASES,
    resolve: resolve
  };
})();
