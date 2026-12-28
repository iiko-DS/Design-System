/* DSBlocks manifest: базовый организм «filter-panel» — правая панель фильтров.
   Каркас панели и затемнение — organisms.base.right-panel (deps); поля — Select/Input ДС.
   Единственный источник HTML, CSS и поведения — organisms/base/filter-panel/.
   Страница задаёт пустой хост data-ds-block="organisms.base.filter-panel" и параметры data-fp-*;
   разметку строит FilterPanel.render/mount/update. Продуктовые разновидности (например,
   organisms.documents.filter-panel) задают состав полей и подписи в config.js. */
DSBlocks.register({
  id: 'organisms.base.filter-panel',
  title: 'Filter Panel — базовый организм',
  description: 'Правая панель фильтров: заголовок с крестиком, поля Select/Input (одиночный и множественный выбор), «Сбросить фильтры», действия Отмена/Применить. Черновик значений до применения, события apply/reset/cancel/change. База для organisms.documents.filter-panel.',
  level: 'organism',
  scope: 'base',
  parent: null,
  deps: ['organisms.base.right-panel'],
  version: '1.1.0',
  platforms: ['desktop'],
  resources: {
    css: ['filter-panel.css'],
    js: ['../../../blocks/shared/block-util.js', 'filter-panel.js'],
    assets: []
  },
  settings: {
    title: 'Фильтры',
    ariaLabel: 'Фильтры',
    width: '500px',
    open: false,
    fixed: false,
    fields: [],
    values: {},
    labels: { reset: 'Сбросить фильтры', cancel: 'Отмена', apply: 'Применить' },
    actions: {
      reset: true, cancel: true, apply: true
    },
    parts: { close: true, footer: true },
    clearable: false,
    selectAll: false,
    slots: {}
  },
  keywords: ['filter-panel', 'фильтры', 'панель фильтров', 'фильтрация', 'применить фильтры', 'сбросить фильтры', 'организм', 'базовый'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
