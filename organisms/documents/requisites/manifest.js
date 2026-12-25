/* DSBlocks manifest: продуктовая конфигурация «requisites» раздела «Документы».
   12 типов документов (приходная/расходная накладные, возвраты, акты, внутреннее перемещение)
   с секциями «Основная информация» / «Дополнительные данные», обязательными полями, ссылками
   и действием «Скачать PDF». База — organisms.base.requisites; правила — config.js
   (window.DocumentsRequisitesConfig), адаптер — requisites.js. */
DSBlocks.register({
  id: 'organisms.documents.requisites',
  title: 'Requisites — «Документы»',
  description: 'Продуктовые реквизиты документов: 13 профилей (purchase-invoice, expense-invoice, expense-invoice-admin, return-supplier, return-customer, cooking-act, write-off-act, internal-transfer, service-acceptance, service-provision, sale-act, processing-act, disassembly-act). База — organisms.base.requisites.',
  level: 'organism',
  scope: 'documents',
  parent: 'organisms.base.requisites',
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: [],
    js: ['../../../blocks/shared/block-util.js', 'config.js', 'requisites.js'],
    assets: []
  },
  settings: {
    profile: 'purchase-invoice',
    columns: 2,
    readonly: false,
    flat: false
  },
  keywords: ['documents', 'документы', 'requisites', 'реквизиты', 'приходная накладная', 'расходная накладная', 'акт списания', 'основная информация', 'дополнительные данные', 'dsblocks'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
