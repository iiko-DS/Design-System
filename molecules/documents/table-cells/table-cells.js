/* ============================================================================
   iiko DS · Документы · Table Cells — редактируемые и нередактируемые ячейки таблиц
   (копия раздела «Документы», 28.12.2026)
   ----------------------------------------------------------------------------
   Один источник правды: какие колонки таблиц «Документов» редактируются и каким
   контролом ДС (Input cell / Select cell), а какие — только текст.

   Сверено с админ-панелью iikoWeb (демка, v9.9.7, 28.12.2026): создан новый документ
   каждого из 13 типов (CREATE → тип → вкладка «Продукты» / «Услуги» → ADD → первая
   позиция), сняты состав колонок и состояние контролов в строке.

   Наполняемость таблицы «Продукты» РАЗНАЯ по типам документов (от 5 до 20 колонок),
   поэтому у каждого типа свой профиль: columns — колонки как в админке (в порядке
   админки), editable — что редактируется ({ ключ: 'input' | 'select' }, остальное —
   текст). Суммы (Amount excl. VAT, Amount incl. VAT и т.п.) в админке — недоступные
   поля (disabled) и не редактируются.

   Общая логика правки в админке: размер и фасовка (select), количество, фактическое
   количество, цена, ставка НДС, скидка, комментарий (input). Storage (Склад) — select,
   когда в документе не задан один склад (Storage for all products); если склад один на
   документ — в строке текст.

   Профили (window.DocumentsTableCells.profiles):
     purchase-products         Purchase Invoice (16)          pack, qty, fact, price, vat
     return-products           Return Invoice (17)            pack, qty, price, vat
     expense-products          Expenditure Invoice (17)       size, pack, qty, price, vat
     customer-return-products  Customer Return (18)           size, pack, qty, price, vat, receiptPrice, totalIncome
     inventory-products        Inventory Count (16)           qty, comment
     writeoff-products         Write-off Record (10)          size, pack, qty
     transfer-products         Internal Transfers (11)        pack, qty
     cooking-products          Cooking Record (11)            size, pack, qty
     sales-products            Sales record (20)              size, pack, qty, storage, price, discount, vat
     apportion-products        Apportion Record (6)           qty
     substitution-products     Substitution Record (5)        qty
     service-acceptance        Service Acceptance Record (10) qty, account, price, vat
     service-provision         Service Provision Record (11)  qty, account, price, discount, vat
     journal                   журнал «Документы»              нет (чекбокс строки — выбор, не правка)
     postings                  «Счета и проводки»              нет

   Колонки «Склад» в таблице «Продукты» наших РН-прототипов нет (16 колонок по ТЗ и
   спеке 126256757) — когда появится, в профиль добавить 'wh: select', как Storage.

   API (window.DocumentsTableCells):
     profiles                 — все профили (у профиля есть columns — колонки как в админке)
     profile(name)            — профиль целиком
     editable(profile)        — карта { колонка: 'input' | 'select' } (копия)
     control(profile, key)    — 'input' | 'select' | null
     isEditable(profile, key) — true/false
     options(profile, key)    — варианты Select cell (массив строк)
     readonlyTip              — подсказка недоступного элемента

   Подключение — одной строкой до своего скрипта прототипа:
     <script src="../../../Design-System/molecules/documents/table-cells/table-cells.js?v=2"></script>
   Контролы в ячейках — атомы ДС Table_DS: .ds-input-cell / .ds-select-cell
   (своих визуалов не рисовать). Редактируется только черновик и при праве
   (проведённый документ / нет права — ячейка показывается текстом).
   ========================================================================== */
(function () {
  'use strict';
  if (window.DocumentsTableCells) return;

  var PROFILES = {
    'purchase-products': {
      title: 'Продукты приходной накладной (Purchase Invoice)',
      doc: 'Purchase Invoice',
      columns: ['№', 'Name', 'SKU', 'Supplier item name', 'Supplier code', 'Packing unit', 'Base units per packing unit', 'Number of packing units', 'Quantity in base U/M', 'Actual quantity', 'Storage', 'Packaging price incl. VAT', 'VAT Rate', 'Amount excl. VAT', 'VAT amount', 'Amount incl. VAT'],
      editable: { pack: 'select', qty: 'input', fact: 'input', price: 'input', vat: 'input' },
    },
    'return-products': {
      title: 'Продукты накладной возврата поставщику (Return Invoice)',
      doc: 'Return Invoice',
      columns: ['№', 'Name', 'SKU', 'Supplier item name', 'Supplier code', 'Packing unit', 'Base units per packing unit', 'Number of packing units', 'Quantity in base U/M', 'Storage', 'Packaging price incl. VAT', 'VAT Rate', 'Amount excl. VAT', 'VAT amount', 'Amount incl. VAT', 'Unit cost', 'Total cost'],
      editable: { pack: 'select', qty: 'input', price: 'input', vat: 'input' },
    },
    'expense-products': {
      title: 'Продукты расходной накладной (Expenditure Invoice)',
      doc: 'Expenditure Invoice',
      columns: ['№', 'Name', 'SKU', 'Size', 'Packing unit', 'Number of packing units', 'Base units per packing unit', 'Quantity in base U/M', 'Storage', 'Packaging price incl. VAT', 'VAT Rate', 'Amount excl. VAT', 'VAT amount', 'Amount incl. VAT', 'Write-off ratio', 'Unit cost', 'Total cost'],
      editable: { size: 'select', pack: 'select', qty: 'input', price: 'input', vat: 'input' },
    },
    'customer-return-products': {
      title: 'Продукты возврата от клиента (Customer Return)',
      doc: 'Customer Return',
      columns: ['№', 'Name', 'SKU', 'Supplier item name', 'Supplier code', 'Size', 'Packing unit', 'Base units per packing unit', 'Number of packing units', 'Quantity in base U/M', 'Storage', 'Packaging price incl. VAT', 'VAT Rate', 'Amount excl. VAT', 'VAT amount', 'Amount incl. VAT', 'Receipt unit price', 'Total income'],
      editable: { size: 'select', pack: 'select', qty: 'input', price: 'input', vat: 'input', receiptPrice: 'input', totalIncome: 'input' },
    },
    'inventory-products': {
      title: 'Продукты инвентаризации (Inventory Count)',
      doc: 'Inventory Count',
      columns: ['№', 'Name', 'SKU', 'Size', 'Packing unit', 'Base units per packing unit', 'Number of packing units', 'Quantity in base U/M', 'Actual qty, U/M', 'Book qty, U/M', 'Unit cost', 'Actual amount', 'Book amount', 'Difference, U/M', 'Difference, amount', 'Comment'],
      editable: { qty: 'input', comment: 'input' },
    },
    'writeoff-products': {
      title: 'Продукты списания (Write-off Record)',
      doc: 'Write-off Record',
      columns: ['№', 'Name', 'SKU', 'Size', 'Packing unit', 'Base units per packing unit', 'Number of packing units', 'Quantity in base U/M', 'Unit cost', 'Total cost'],
      editable: { size: 'select', pack: 'select', qty: 'input' },
    },
    'transfer-products': {
      title: 'Продукты перемещения (Internal Transfers)',
      doc: 'Internal Transfers',
      columns: ['№', 'Name', 'SKU', 'Packing unit', 'Base units per packing unit', 'Number of packing units', 'Quantity in base U/M', 'Unit cost', 'Total cost', 'Stock Balance <склад 1>', 'Stock Balance <склад 2>'],
      editable: { pack: 'select', qty: 'input' },
    },
    'cooking-products': {
      title: 'Продукты приготовления (Cooking Record)',
      doc: 'Cooking Record',
      columns: ['№', 'Name', 'SKU', 'Size', 'Packing unit', 'Base units per packing unit', 'Number of packing units', 'Quantity in base U/M', 'Write-off ratio', 'Unit cost', 'Total cost'],
      editable: { size: 'select', pack: 'select', qty: 'input' },
    },
    'sales-products': {
      title: 'Продукты реализации (Sales record)',
      doc: 'Sales record',
      columns: ['№', 'Name', 'SKU', 'Size', 'Packing unit', 'Base units per packing unit', 'Number of packing units', 'Quantity in base U/M', 'Storage', 'Packaging price incl. VAT', 'Amount incl. VAT', 'Discount', 'VAT Rate', 'VAT amount', 'Amount excl. VAT', 'Write-off ratio', 'Unit cost', 'Total cost', 'Stock balance before sale, units', 'Stock balance after sale, units'],
      editable: { size: 'select', pack: 'select', qty: 'input', storage: 'select', price: 'input', discount: 'input', vat: 'input' },
    },
    'apportion-products': {
      title: 'Продукты разбора (Apportion Record)',
      doc: 'Apportion Record',
      columns: ['Name', 'SKU', 'Quantity in base U/M', 'Unit cost', 'Total cost', 'Stock Balance <склад>'],
      editable: { qty: 'input' },
    },
    'substitution-products': {
      title: 'Продукты замены (Substitution Record)',
      doc: 'Substitution Record',
      columns: ['Name', 'SKU', 'Quantity in base U/M', 'Unit cost', 'Total cost'],
      editable: { qty: 'input' },
    },
    'service-acceptance': {
      title: 'Услуги — приёмка услуг (Service Acceptance Record)',
      doc: 'Service Acceptance Record',
      columns: ['№', 'Name', 'SKU', 'Quantity', 'Write-off account', 'Price per unit incl. VAT', 'Amount incl. VAT', 'VAT Rate', 'VAT amount', 'Amount excl. VAT'],
      editable: { qty: 'input', account: 'select', price: 'input', vat: 'input' },
    },
    'service-provision': {
      title: 'Услуги — оказание услуг (Service Provision Record)',
      doc: 'Service Provision Record',
      columns: ['№', 'Name', 'SKU', 'Quantity', 'Revenue account', 'Price per unit incl. VAT', 'Amount incl. VAT', 'Discount', 'VAT Rate', 'VAT amount', 'Amount excl. VAT'],
      editable: { qty: 'input', account: 'select', price: 'input', discount: 'input', vat: 'input' },
    },
    journal: {
      title: 'Журнал «Документы»',
      editable: {}
    },
    postings: {
      title: 'Счета и проводки',
      editable: {}
    }
  };

  var READONLY_TIP = 'Документ проведён — редактирование недоступно';

  function profile(name) {
    return PROFILES[name] || null;
  }
  function editable(name) {
    var p = profile(name);
    var out = {};
    if (!p) return out;
    for (var k in p.editable) if (Object.prototype.hasOwnProperty.call(p.editable, k)) out[k] = p.editable[k];
    return out;
  }
  function control(name, key) {
    var p = profile(name);
    return p && p.editable && p.editable[key] ? p.editable[key] : null;
  }
  function isEditable(name, key) {
    return !!control(name, key);
  }
  /* профиль требований документа (Детали) → профиль табличной части «Продукты» */
  var FOR_REQUISITES = {
    'purchase-invoice': 'purchase-products',
    'expense-invoice': 'expense-products',
    'expense-invoice-admin': 'expense-products',
    'return-supplier': 'return-products',
    'return-customer': 'customer-return-products',
    'cooking-act': 'cooking-products',
    'write-off-act': 'writeoff-products',
    'internal-transfer': 'transfer-products',
    'service-acceptance': 'service-acceptance',
    'service-provision': 'service-provision',
    'sale-act': 'sales-products',
    'processing-act': 'cooking-products',
    'disassembly-act': 'apportion-products'
  };
  var DEFAULT_OPTIONS = {
    pack: ['шт', 'кг', 'л', 'уп'],
    size: ['500 г', '1 кг', '2 кг', '10 кг', '1 л'],
    storage: ['Основной', 'Бар', 'Кухня']
  };
  function forRequisites(reqProfile) {
    return FOR_REQUISITES[reqProfile] || null;
  }
    function options(name, key) {
    var p = profile(name);
    var list = p && p.options && p.options[key];
    if (list) return list.slice();
    return DEFAULT_OPTIONS[key] ? DEFAULT_OPTIONS[key].slice() : [];
  }

  window.DocumentsTableCells = {
    __impl: 'documents-table-cells',
    profiles: PROFILES,
    profile: profile,
    editable: editable,
    control: control,
    isEditable: isEditable,
    options: options,
    forRequisites: forRequisites,
    readonlyTip: READONLY_TIP
  };
})();
