/* DSBlocks manifest: базовый организм «picker-panel» — правая панель выбора из таблицы.
   Каркас — organisms.base.right-panel; поиск — Search ДС; выбор — Checkbox ДС; таблица — классы Table_DS.
   Страница задаёт пустой хост data-ds-block="organisms.base.picker-panel" и параметры data-pk-*;
   разметку строит PickerPanel.render/mount/update. Продуктовые разновидности (например,
   organisms.documents.product-picker) задают заголовок, колонки и профили в config.js. */
DSBlocks.register({
  id: 'organisms.base.picker-panel',
  title: 'Picker Panel — базовый организм',
  description: 'Правая панель выбора записей из таблицы: Search ДС, таблица с Checkbox (мульти/одиночный выбор, «выбрать все»), пустое состояние, действия Отменить/Добавить. События picker-change/search/apply/cancel/close. База для organisms.documents.product-picker.',
  level: 'organism',
  scope: 'base',
  parent: null,
  deps: ['organisms.base.right-panel'],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['picker-panel.css'],
    js: ['../../../blocks/shared/block-util.js', 'picker-panel.js'],
    assets: []
  },
  settings: {
    title: 'Выберите элементы',
    ariaLabel: 'Выбор элементов',
    width: '720px',
    open: false,
    fixed: false,
    selection: 'multi',
    columns: [{ key: 'name', title: 'Наименование' }],
    rows: [],
    selected: [],
    query: '',
    searchPlaceholder: 'Поиск',
    labels: { cancel: 'Отменить', apply: 'Добавить', empty: 'Нет данных для отображения', selectAll: 'Выбрать все' },
    actions: { cancel: true, apply: true },
    applyDisabledWhenEmpty: true,
    closeOnApply: true,
    parts: { close: true, search: true, footer: true, selectAll: true },
    slots: {}
  },
  keywords: ['picker-panel', 'выбор', 'таблица выбора', 'добавить товары', 'добавить продукты', 'добавить услугу', 'панель выбора', 'организм', 'базовый'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
