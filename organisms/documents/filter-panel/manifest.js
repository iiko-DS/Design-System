/* DSBlocks manifest: продуктовая конфигурация «filter-panel» раздела «Документы».
   Панель «Фильтры»: профиль journal (3 поля из макета), journal-extended (4 поля с получателем),
   journal-short (алиас journal). Floating label, «Сбросить фильтры» с красным крестиком, «Отмена» / «Применить».
   База — organisms.base.filter-panel (deps: organisms.base.right-panel), продуктовые правила —
   config.js (window.DocumentsFilterPanelConfig), адаптер — filter-panel.js. */
DSBlocks.register({
  id: 'organisms.documents.filter-panel',
  title: 'Filter Panel — «Документы»',
  description: 'Продуктовая конфигурация панели фильтров «Документов»: Тип документа, Статус, Поставщик, Получатель (мультивыбор), сброс/Отмена/Применить. База — organisms.base.filter-panel.',
  level: 'organism',
  scope: 'documents',
  parent: 'organisms.base.filter-panel',
  deps: ['organisms.base.right-panel'],
  version: '1.1.0',
  platforms: ['desktop'],
  resources: {
    css: [],
    js: ['../../../blocks/shared/block-util.js', 'config.js', 'filter-panel.js'],
    assets: []
  },
  settings: {
    title: 'Фильтры',
    width: '500px',
    actions: { reset: true, cancel: true, apply: true },
    clearable: true,
    selectAll: true
  },
  keywords: ['documents', 'документы', 'filter-panel', 'фильтры', 'тип документа', 'статус', 'поставщик', 'получатель', 'dsblocks'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
