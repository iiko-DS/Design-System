/* DSBlocks manifest: базовая молекула «table-toolbar» — панель управления таблицей.
   Один блок с режимами default | selection (решение 20.12.2026, раздел 12 docs/blocks-architecture.md):
   слева заголовок / слоты и группа выделения, справа действия и основное действие со счётчиком.
   Единственный источник HTML, CSS и поведения — molecules/base/table-toolbar/.
   Страница задаёт пустой хост data-ds-block="molecules.base.table-toolbar" и параметры data-tt-*;
   разметку строит TableToolbar.render/mount/update. Продуктовые разновидности (например,
   molecules.documents.table-toolbar) регистрируются с parent и задают правила в config.js. */
DSBlocks.register({
  id: 'molecules.base.table-toolbar',
  title: 'Table Toolbar — базовая молекула',
  description: 'Панель управления таблицей в двух режимах: default (заголовок, слоты фильтров/чипов, действия) и selection (счётчик выбранного, очистка выбора, основное действие «Провести: N»). База для продуктовых разновидностей (molecules.documents.table-toolbar и другие разделы).',
  level: 'molecule',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['table-toolbar.css'],
    js: ['../../../blocks/shared/block-util.js', 'table-toolbar.js'],
    assets: []
  },
  settings: {
    parts: {
      title: true,
      after: true,
      filters: true,
      chips: false,
      selection: true,
      actions: true
    },
    mode: 'default',
    selectedCount: 0,
    title: 'Заголовок таблицы',
    selectionLabel: 'Выбрано: {n}',
    clearLabel: 'Очистить выбор',
    clearIcon: { source: 'material', name: 'close' },
    primaryAction: null,
    actions: [],
    slots: {}
  },
  keywords: ['table-toolbar', 'панель таблицы', 'шапка таблицы', 'действия таблицы', 'массовые действия', 'выделение строк', 'молекула', 'базовая'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
