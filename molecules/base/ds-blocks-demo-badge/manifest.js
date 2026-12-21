/* DSBlocks manifest: базовая молекула «ds-blocks-demo-badge» — технический пример зависимости.
   Не продуктовая молекула: её подключает разновидность documents.ds-blocks-demo через deps. */
DSBlocks.register({
  id: 'molecules.base.ds-blocks-demo-badge',
  title: 'DSBlocks Demo — бейдж (зависимость)',
  description: 'Технический пример базовой молекулы-зависимости: оформляет элемент [data-dsb-badge] по своим настройкам.',
  level: 'molecule',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['ds-blocks-demo-badge.css'],
    js: ['../../../blocks/shared/block-util.js', 'ds-blocks-demo-badge.js'],
    assets: []
  },
  settings: {
    tone: 'accent'
  },
  keywords: ['dsblocks', 'demo', 'пример', 'зависимость', 'бейдж'],
  demo: 'demo.html'
});
