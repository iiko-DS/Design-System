/* DSBlocks manifest: базовая молекула «ds-blocks-demo» — технический пример механизма DSBlocks.
   Не продуктовая молекула: образец формата манифеста и проверка загрузчика (docs/ds-blocks.md). */
DSBlocks.register({
  id: 'molecules.base.ds-blocks-demo',
  title: 'DSBlocks Demo — базовая молекула',
  description: 'Технический пример базовой молекулы: плашка с заголовком, заметкой, бейджем и действиями. От неё создаются продуктовые разновидности.',
  level: 'molecule',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['ds-blocks-demo.css'],
    js: ['../../../blocks/shared/block-util.js', 'ds-blocks-demo.js'],
    assets: []
  },
  settings: {
    title: 'Базовая молекула',
    note: 'Базовая реализация: разновидность переопределяет только нужные настройки.',
    parts: { badge: false, actions: true },
    badge: 'base',
    actions: [{ label: 'Действие' }]
  },
  keywords: ['dsblocks', 'demo', 'пример', 'базовая молекула'],
  demo: 'demo.html'
});
