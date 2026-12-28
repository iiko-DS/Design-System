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
     kindLabel(kind)          — подпись вида номенклатуры («Товар», «Изделие», …)
     kindIcon(kind)           — иконка вида номенклатуры (элемент; null — вида нет)
     nameCell(kind, text)     — готовый элемент ячейки «Название»: иконка вида + подпись
     kinds                    — карта видов (product, item, semi, modifier, service, rate)
     readonlyTip              — подсказка недоступного элемента
     unitOf(row)              — единица измерения позиции строки («шт», «кг», «л», «уп»…; '' — нет)
     qtyUnit(text, unit)      — число с единицей: «1,000 кг», «1 шт»; без единицы — как есть

   Вид номенклатуры: админка iikoWeb ставит перед названием позиции иконку вида
   (размер 16×16 — Icon size 4x ДС, решение заказчика 28.12.2026; цвет #757575, зазор 6);
   иконки считаны из SVG-иконок админки 28.12.2026.

   Единицы у чисел в таблицах раздела (заказчик 28.12.2026): деньги — «₽», ставки — «%»,
   количества и фасовки — единица измерения позиции строки (unitOf/qtyUnit → «1,000 кг»,
   «1 шт»). Коэффициент списания — без единицы.

   Подключение — одной строкой до своего скрипта прототипа:
     <script src="../../../Design-System/molecules/documents/table-cells/table-cells.js?v=4"></script>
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

  /* ── Вид номенклатуры: иконка у названия позиции ──────────────────────────
     Как в админке iikoWeb (таблица «Продукты»): перед названием — иконка вида
     номенклатуры 16×16 (Icon size 4x ДС — решение заказчика 28.12.2026: «иконки типов
     16 пикселей, не 24»), цвет #757575, зазор до названия 6 px.
     Иконки — точная выгрузка из SVG-иконок админки iikoWeb (одна иконка на вид):
       product  → GOODS    «Товар»
       item     → DISH     «Изделие»
       semi     → PREPARED «Полуфабрикат»
       modifier → MODIFIER «Модификатор»
       service  → SERVICE  «Услуга»
       rate     → RATE     «Тариф»
     API: kindLabel(kind), kindIcon(kind) → элемент иконки, nameCell(kind, text) →
     готовый элемент ячейки «Название» (иконка + подпись). */
  var KIND_ICONS = {
    product: {
      label: 'Товар', code: 'GOODS',
      d: 'M20.5072 9.46666C18.9972 6.72615 15.7219 5.73371 13.0634 7.2111V1.57221H10.9366V7.2111C8.27809 5.73371 5.00281 6.72615 3.49278 9.46666C1.36597 12.85 6.68299 23 8.80979 23C10.9366 23 10.9366 21.8722 12 21.8722C13.0634 21.8722 13.0634 23 15.1902 23C17.317 23 22.634 12.85 20.5072 9.46666ZM18.6463 13.2785C17.987 16.0642 16.6896 18.6242 14.8712 20.7444C14.6585 20.7444 14.4139 20.6317 14.2331 20.4625C12.9252 19.346 11.0748 19.346 9.76685 20.4625C9.58608 20.6317 9.34149 20.7444 9.12881 20.7444C7.31039 18.6355 6.00241 16.0642 5.35373 13.2898C5.08788 12.4665 5.03471 11.5756 5.25802 10.7298C5.8748 9.56816 7.02327 8.82382 8.27809 8.78999C8.8736 8.80127 9.45847 8.94788 9.99017 9.22982L10.9366 9.73732H13.0634L14.0098 9.22982C14.5415 8.94788 15.1264 8.80127 15.7219 8.78999C16.9767 8.82382 18.1252 9.55688 18.742 10.7185C18.9653 11.5643 18.9121 12.4553 18.6463 13.2785ZM10.9366 3.82776C4.96027 7.29004 3.60975 2.45187 3.60975 2.45187C3.60975 2.45187 6.4384 -1.59685 10.9366 3.82776Z'
    },
    item: {
      label: 'Изделие', code: 'DISH',
      d: 'M22 11H19.7C19.4 9.9 18.9 8.8 18.2 8L21.6 2.6L19.9 1.5L16.7 6.6C16.3 6.3 16 6.1 15.5 5.9L16.4 2.3L14.5 1.8L13.7 5.2C13.1 5.1 12.6 5 12 5C8.3 5 5.2 7.6 4.3 11H2C2 15.1 4.5 18.6 8 20.2V22H16V20.2C19.5 18.6 22 15.1 22 11ZM12 7C14.6 7 16.8 8.7 17.6 11H6.4C7.2 8.7 9.4 7 12 7Z'
    },
    semi: {
      label: 'Полуфабрикат', code: 'PREPARED',
      d: 'M20.7902 13.95L18.4602 14.57L16.4602 13.44V10.56L18.4602 9.43L20.7902 10.05L21.3102 8.12L19.5402 7.65L20.0002 5.88L18.0702 5.36L17.4502 7.69L15.4502 8.82L13.0002 7.38V5.12L14.7102 3.41L13.2902 2L12.0002 3.29L10.7102 2L9.2902 3.41L11.0002 5.12V7.38L8.5002 8.82L6.5002 7.69L5.9202 5.36L4.0002 5.88L4.4702 7.65L2.7002 8.12L3.2202 10.05L5.5502 9.43L7.5502 10.56V13.45L5.5502 14.58L3.2202 13.96L2.7002 15.89L4.4702 16.36L4.0002 18.12L5.9302 18.64L6.5502 16.31L8.5502 15.18L11.0002 16.62V18.88L9.2902 20.59L10.7102 22L12.0002 20.71L13.2902 22L14.7002 20.59L13.0002 18.88V16.62L15.5002 15.17L17.5002 16.3L18.1202 18.63L20.0002 18.12L19.5302 16.35L21.3002 15.88L20.7902 13.95ZM9.5002 10.56L12.0002 9.11L14.5002 10.56V13.44L12.0002 14.89L9.5002 13.44V10.56Z'
    },
    modifier: {
      label: 'Модификатор', code: 'MODIFIER',
      d: 'M7.49957 5.6L4.99957 7L6.39957 4.5L4.99957 2L7.49957 3.4L9.99957 2L8.59957 4.5L9.99957 7L7.49957 5.6ZM19.4996 15.4L21.9996 14L20.5996 16.5L21.9996 19L19.4996 17.6L16.9996 19L18.3996 16.5L16.9996 14L19.4996 15.4ZM21.9996 2L20.5996 4.5L21.9996 7L19.4996 5.6L16.9996 7L18.3996 4.5L16.9996 2L19.4996 3.4L21.9996 2ZM13.3396 12.78L15.7796 10.34L13.6596 8.22L11.2196 10.66L13.3396 12.78ZM14.3696 7.29L16.7096 9.63C17.0996 10 17.0996 10.65 16.7096 11.04L5.03957 22.71C4.64957 23.1 3.99957 23.1 3.62957 22.71L1.28957 20.37C0.89957 20 0.89957 19.35 1.28957 18.96L12.9596 7.29C13.3496 6.9 13.9996 6.9 14.3696 7.29Z'
    },
    service: {
      label: 'Услуга', code: 'SERVICE',
      d: 'M8.58 17.25L9.5 13.36L6.5 10.78L10.45 10.41L12 6.8L13.55 10.45L17.5 10.78L14.5 13.36L15.42 17.25L12 15.19L8.58 17.25ZM12 2C13.3132 2 14.6136 2.25866 15.8268 2.7612C17.0401 3.26375 18.1425 4.00035 19.0711 4.92893C19.9997 5.85752 20.7362 6.95991 21.2388 8.17317C21.7413 9.38642 22 10.6868 22 12C22 14.6522 20.9464 17.1957 19.0711 19.0711C17.1957 20.9464 14.6522 22 12 22C10.6868 22 9.38642 21.7413 8.17317 21.2388C6.95991 20.7362 5.85752 19.9997 4.92893 19.0711C3.05357 17.1957 2 14.6522 2 12C2 9.34784 3.05357 6.8043 4.92893 4.92893C6.8043 3.05357 9.34784 2 12 2ZM12 4C9.87827 4 7.84344 4.84285 6.34315 6.34315C4.84285 7.84344 4 9.87827 4 12C4 14.1217 4.84285 16.1566 6.34315 17.6569C7.84344 19.1571 9.87827 20 12 20C14.1217 20 16.1566 19.1571 17.6569 17.6569C19.1571 16.1566 20 14.1217 20 12C20 9.87827 19.1571 7.84344 17.6569 6.34315C16.1566 4.84285 14.1217 4 12 4Z'
    },
    rate: {
      label: 'Тариф', code: 'RATE',
      d: 'M19 14V6C19 4.9 18.1 4 17 4H3C1.9 4 1 4.9 1 6V14C1 15.1 1.9 16 3 16H17C18.1 16 19 15.1 19 14ZM17 14H3V6H17V14ZM10 7C8.34 7 7 8.34 7 10C7 11.66 8.34 13 10 13C11.66 13 13 11.66 13 10C13 8.34 11.66 7 10 7ZM23 7V18C23 19.1 22.1 20 21 20H4C4 19 4 19.1 4 18H21V7C22.1 7 22 7 23 7Z'
    }
  };
  var KIND_CSS =
    '.ds-prod-name{display:flex;align-items:center;gap:6px;min-width:0}' +
    '.ds-prod-name>.ds-table-content-cell__label{min-width:0;overflow:hidden;text-overflow:ellipsis}' +
    '.ds-prod-kind{color:var(--ds-color-brand-neutral-dark,#757575)}' +
    '.ds-prod-kind svg{display:block;width:100%;height:100%}';
  function ensureKindCss() {
    if (document.getElementById('ds-prod-kind-css')) return;
    var st = document.createElement('style');
    st.id = 'ds-prod-kind-css';
    st.textContent = KIND_CSS;
    (document.head || document.documentElement).appendChild(st);
  }
  function kindInfo(kind) {
    return KIND_ICONS[String(kind === undefined || kind === null ? '' : kind)] || null;
  }
  function kindLabel(kind) {
    var info = kindInfo(kind);
    return info ? info.label : '';
  }
  function kindIcon(kind) {
    var info = kindInfo(kind);
    if (!info) return null;
    ensureKindCss();
    var s = document.createElement('span');
    s.className = 'ds-icon-size ds-icon-size--4x ds-prod-kind';
    s.setAttribute('data-prod-kind', String(kind));
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" aria-hidden="true" focusable="false"><path d="' + info.d + '" fill="currentColor"></path></svg>';
    return s;
  }
  function nameCell(kind, text) {
    ensureKindCss();
    var box = document.createElement('div');
    box.className = 'ds-table-content-cell__element ds-prod-name';
    var ic = kindIcon(kind);
    if (ic) box.appendChild(ic);
    var lbl = document.createElement('span');
    lbl.className = 'ds-table-content-cell__label';
    lbl.textContent = text === undefined || text === null ? '' : String(text);
    box.appendChild(lbl);
    return box;
  }

  /* ── Единицы у чисел в таблицах раздела ────────────────────────────────────
     Заказчик 28.12.2026: «если у нас есть колонка со стоимостью, с ценой, суммой — нужно
     везде проставлять рубли; если ставки — проценты; если фасовки — килограммы, граммы,
     коробки…». Деньги — «₽» (fmtMoney страницы), ставки — «%», количества и фасовки —
     единица измерения позиции строки: unitOf(row) → «шт», «кг», «л», «уп» ('' — не единица),
     qtyUnit(text, unit) → «1,000 кг», «1 шт». Коэффициент списания — без единицы. */
  var UNIT_RE = /^[а-яёa-z][а-яёa-z.]*$/i;
  function unitOf(row) {
    if (!row) return '';
    var u = row.unit || row.pack || '';
    u = typeof u === 'string' ? u.trim() : '';
    return UNIT_RE.test(u) ? u : '';
  }
  function qtyUnit(text, unit) {
    var t = text === undefined || text === null ? '' : String(text);
    return unit && t && t !== '—' ? t + ' ' + unit : t;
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
    kinds: KIND_ICONS,
    kindLabel: kindLabel,
    kindIcon: kindIcon,
    nameCell: nameCell,
    unitOf: unitOf,
    qtyUnit: qtyUnit,
    readonlyTip: READONLY_TIP
  };
})();
