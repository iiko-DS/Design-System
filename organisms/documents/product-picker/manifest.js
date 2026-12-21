/* DSBlocks manifest: продуктовая конфигурация «product-picker» раздела «Документы».
   Профили: products («Выберите товары iiko»), products-dish, ingredients, services («Добавить услугу»,
   одиночный выбор), replace-product («Заменить продукт»). База — organisms.base.picker-panel;
   продуктовые правила — config.js (window.DocumentsProductPickerConfig), адаптер — product-picker.js. */
DSBlocks.register({
  id: 'organisms.documents.product-picker',
  title: 'Product Picker — «Документы»',
  description: 'Продуктовая панель выбора «Документов»: товары/продукты (мультивыбор), услуги и замена продукта (одиночный выбор). База — organisms.base.picker-panel (Right Panel + Search + Checkbox + Table_DS).',
  level: 'organism',
  scope: 'documents',
  parent: 'organisms.base.picker-panel',
  deps: ['organisms.base.right-panel'],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: [],
    js: ['../../../blocks/shared/block-util.js', 'config.js', 'product-picker.js'],
    assets: []
  },
  settings: {
    title: 'Выберите товары iiko',
    width: '720px',
    selection: 'multi'
  },
  keywords: ['documents', 'документы', 'product-picker', 'picker-panel', 'выберите товары', 'добавить товары', 'добавить услугу', 'заменить продукт', 'dsblocks'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
