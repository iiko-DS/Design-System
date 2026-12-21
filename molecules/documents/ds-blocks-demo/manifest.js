/* DSBlocks manifest: продуктовая разновидность «ds-blocks-demo» области «Документы».
   Технический пример: использует базовую молекулу molecules.base.ds-blocks-demo, переопределяет
   ТОЛЬКО настройки (settings) и переменные CSS базовой реализации; своего JS и разметки не имеет. */
DSBlocks.register({
  id: 'molecules.documents.ds-blocks-demo',
  title: 'DSBlocks Demo — разновидность «Документы»',
  description: 'Технический пример продуктовой разновидности: базовая молекула ds-blocks-demo + переопределённые настройки; собственного кода нет.',
  level: 'molecule',
  scope: 'documents',
  parent: 'molecules.base.ds-blocks-demo',
  deps: ['molecules.base.ds-blocks-demo-badge'],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['ds-blocks-demo.css'],
    js: ['../../../blocks/shared/block-util.js'],
    assets: []
  },
  settings: {
    title: 'Документы · разновидность',
    note: 'Переопределены только настройки: заголовок, заметка, бейдж и состав действий.',
    parts: { badge: true, actions: false },
    badge: 'Документы',
    actions: []
  },
  keywords: ['dsblocks', 'demo', 'пример', 'documents', 'разновидность'],
  demo: 'demo.html'
});
