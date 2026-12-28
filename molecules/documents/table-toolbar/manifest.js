/* DSBlocks manifest: продуктовая конфигурация «table-toolbar» раздела «Документы».
   Одна конфигурация на раздел: использует базовую молекулу molecules.base.table-toolbar (parent)
   и не дублирует её HTML/CSS/поведение. Продуктовые правила (профили панели, действия, подписи,
   совместимые id страницы documents.html) — в config.js (window.DocumentsTableToolbarConfig),
   table-toolbar.js — тонкий адаптер. Формат — docs/ds-blocks.md. */
DSBlocks.register({
  id: 'molecules.documents.table-toolbar',
  title: 'Table Toolbar — «Документы»',
  description: 'Продуктовая конфигурация панели управления таблицей для «Документов»: панель журнала (фильтры, чипсы, выделение, «Провести: N») и панели таблиц карточки (Товары/Услуги/Продукты/Ингредиенты с действиями). База — molecules.base.table-toolbar.',
  level: 'molecule',
  scope: 'documents',
  parent: 'molecules.base.table-toolbar',
  deps: [],
  version: '1.2.13',
  platforms: ['desktop'],
  resources: {
    css: ['table-toolbar.css'],
    js: ['../../../blocks/shared/block-util.js', 'config.js', 'table-toolbar.js'],
    assets: []
  },
  settings: {
    mode: 'default',
    parts: { title: true, after: false, filters: true, chips: true, selection: true, actions: true }
  },
  keywords: ['documents', 'документы', 'table-toolbar', 'панель таблицы', 'действия таблицы', 'выделение строк', 'массовые действия', 'провести', 'товары', 'услуги', 'продукты', 'dsblocks'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
