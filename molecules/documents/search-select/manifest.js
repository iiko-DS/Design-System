/* DSBlocks manifest: продуктовая конфигурация «search-select» раздела «Документы».
   Профили поискового мультивыбора: накладные (панель 270×480 из макета выбора накладных),
   поставщики, документы, одиночный выбор. База — molecules.base.search-select,
   продуктовые правила — config.js (window.DocumentsSearchSelectConfig), адаптер — search-select.js. */
DSBlocks.register({
  id: 'molecules.documents.search-select',
  title: 'Search Select — «Документы»',
  description: 'Продуктовая конфигурация поискового мультивыбора «Документов»: профили invoices, invoices-panel (270×480), suppliers, documents, single; подписи «Поиск», «Выбрать все», «Отмена», «Применить». База — molecules.base.search-select.',
  level: 'molecule',
  scope: 'documents',
  parent: 'molecules.base.search-select',
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: [],
    js: ['../../../blocks/shared/block-util.js', 'config.js', 'search-select.js'],
    assets: []
  },
  settings: {
    profile: 'invoices',
    searchPlaceholder: 'Поиск',
    multiple: true,
    labels: { empty: 'Ничего не найдено', selectAll: 'Выбрать все', cancel: 'Отмена', apply: 'Применить' }
  },
  keywords: ['documents', 'документы', 'search-select', 'поисковый мультивыбор', 'накладные', 'поставщики', 'поиск', 'выбрать все', 'dsblocks'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
