/* DSBlocks manifest: базовая молекула «search-select» — поисковый мультивыбор.
   Единственный источник HTML, CSS и поведения — molecules/base/search-select/.
   Страница задаёт пустой хост data-ds-block="molecules.base.search-select" и параметры data-ss-*;
   разметку строит SearchSelect.render/mount/update. Продуктовые разновидности (например,
   molecules.documents.search-select) задают профили и подписи в config.js. */
DSBlocks.register({
  id: 'molecules.base.search-select',
  title: 'Search Select — базовая молекула',
  description: 'Поисковый мультивыбор (и одиночный выбор): поле-триггер, поиск по опциям, чекбоксы, «Выбрать все», необязательный футер «Отмена/Применить», клавиатура и ARIA listbox. База для molecules.documents.search-select и других разделов.',
  level: 'molecule',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['search-select.css'],
    js: ['../../../blocks/shared/block-util.js', 'search-select.js'],
    assets: []
  },
  settings: {
    label: 'Поле',
    placeholder: 'Выберите значение',
    searchPlaceholder: 'Поиск',
    multiple: true,
    disabled: false,
    embedded: false,
    open: false,
    width: '',
    panelMaxHeight: '',
    options: [],
    value: [],
    labels: { empty: 'Ничего не найдено', selectAll: 'Выбрать все', cancel: 'Отмена', apply: 'Применить' },
    parts: { trigger: true, search: true, selectAll: false, footer: false },
    slots: {},
    hooks: null
  },
  keywords: ['search-select', 'поисковый мультивыбор', 'мультивыбор', 'поиск', 'чекбоксы', 'select', 'молекула', 'базовая'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
