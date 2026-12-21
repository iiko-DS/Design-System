/* DSBlocks manifest: продуктовая конфигурация «column-filter» раздела «Документы».
   Профили колоночного фильтра таблиц: товары (13 колонок из макета, 5 закреплённых),
   услуги, продукты, расширенный (поиск + «Сбросить»/«Применить»), компактный.
   База — organisms.base.column-filter, продуктовые правила — config.js
   (window.DocumentsColumnFilterConfig), адаптер — column-filter.js. */
DSBlocks.register({
  id: 'organisms.documents.column-filter',
  title: 'Column Filter — «Документы»',
  description: 'Продуктовая конфигурация колоночного фильтра «Документов»: профили goods (таблица товаров из макета), goods-extended, services, products, compact; закреплённые колонки, поиск, «Сбросить» / «Применить». База — organisms.base.column-filter.',
  level: 'organism',
  scope: 'documents',
  parent: 'organisms.base.column-filter',
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: [],
    js: ['../../../blocks/shared/block-util.js', 'config.js', 'column-filter.js'],
    assets: []
  },
  settings: {
    width: '250px',
    ariaLabel: 'Колонки таблицы',
    labels: { selectAll: 'Все', empty: 'Колонки не найдены', reset: 'Сбросить', apply: 'Применить' }
  },
  keywords: ['documents', 'документы', 'column-filter', 'колоночный фильтр', 'колонки', 'товары', 'таблица', 'скрыть колонки', 'dsblocks'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
