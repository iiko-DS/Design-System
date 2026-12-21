/* DSBlocks manifest: базовая молекула «menu» — всплывающее меню на Menu container ДС.
   Единственный источник HTML, CSS и поведения — molecules/base/menu/.
   Страница задаёт пустой хост data-ds-block="molecules.base.menu"; открытие — Menu.open(host, anchor)
   с данными меню (items) или параметрами data-mn-*; закрытие — клик снаружи/Esc/прокрутка/выбор.
   Режимы: список действий (как «Создать»), чек-лист с поиском, «Выбрать все», группами и футером
   «Сбросить/Применить», перетаскивание пунктов (как «Столбцы»). */
DSBlocks.register({
  id: 'molecules.base.menu',
  title: 'Menu — базовая молекула',
  description: 'Всплывающее меню на Menu container ДС у якоря: список действий; чек-лист с поиском, «Выбрать все», группами, перетаскиванием пунктов и футером «Сбросить / Применить» (применить недоступно, пока не изменили). Закрытие по Esc, клику снаружи, прокрутке и выбору. База для мероприятий «Создать», «Столбцы», фильтров столбца.',
  level: 'molecule',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['menu.css'],
    js: ['../../../blocks/shared/block-util.js', 'menu.js'],
    assets: []
  },
  settings: {
    open: false,
    ariaLabel: 'Меню',
    title: '',
    width: '240px',
    align: 'start',
    gap: 4,
    zIndex: 440,
    items: [],
    checkable: false,
    reorderable: false,
    markChecked: false,
    groupDividers: false,
    search: false,
    searchPick: false,
    keyboardNav: false,
    searchPlaceholder: 'Поиск',
    selectAll: false,
    emptyText: 'Ничего не найдено',
    footer: null,
    defaults: null,
    requireOne: false,
    closeOnApply: true,
    closeOnSelect: true,
    closeOnReset: false,
    closeOnEsc: true,
    closeOnOutside: true,
    closeOnScroll: false,
    labels: { selectAll: 'Выбрать все', reset: 'Сбросить', apply: 'Применить', drag: 'Перетащить', dragItem: 'Перетащить «{label}»' },
    parts: {},
    slots: {}
  },
  keywords: ['menu', 'меню', 'всплывающее меню', 'menu container', 'чек-лист', 'поиск', 'выбрать все', 'сбросить', 'применить', 'перетаскивание', 'молекула', 'базовая'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
