/* DSBlocks manifest: базовый организм «column-filter» — колоночный фильтр (чек-лист колонок).
   Единственный источник HTML, CSS и поведения — organisms/base/column-filter/.
   Страница задаёт пустой хост data-ds-block="organisms.base.column-filter" и параметры data-cf-*;
   разметку строит ColumnFilter.render/mount/update. Продуктовые разновидности (например,
   organisms.documents.column-filter) задают профили, списки колонок и подписи в config.js. */
DSBlocks.register({
  id: 'organisms.base.column-filter',
  title: 'Column Filter — базовый организм',
  description: 'Колоночный фильтр (поповер 250px): чек-лист «Все» + опции колонок, необязательный поиск, «Сбросить» / «Применить», клавиатурная навигация и ARIA listbox. База для organisms.documents.column-filter и других разделов.',
  level: 'organism',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['column-filter.css'],
    js: ['../../../blocks/shared/block-util.js', 'column-filter.js'],
    assets: []
  },
  settings: {
    ariaLabel: 'Колонки',
    width: '250px',
    open: true,
    closeOnApply: true,
    closeOnEsc: true,
    searchPlaceholder: 'Поиск',
    options: [],
    value: [],
    defaultValue: null,
    labels: { selectAll: 'Все', empty: 'Ничего не найдено', reset: 'Сбросить', apply: 'Применить' },
    parts: { selectAll: true, search: false, footer: false },
    slots: {},
    hooks: null
  },
  keywords: ['column-filter', 'колоночный фильтр', 'колонки', 'чек-лист', 'таблица', 'поповер', 'организм', 'базовый'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
