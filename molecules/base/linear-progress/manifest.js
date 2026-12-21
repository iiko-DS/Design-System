/* DSBlocks manifest: базовая молекула «linear-progress» — полоса хода операции.
   Единственный источник HTML, CSS и поведения — molecules/base/linear-progress/.
   Страница задаёт пустой хост data-ds-block="molecules.base.linear-progress" и параметры data-lp-*;
   разметку строит LinearProgress.render/mount/update, значение — LinearProgress.set/show/hide.
   Паттерн — Linear progress Angular Material (.mdc-linear-progress), цвета и типографика — токены ДС. */
DSBlocks.register({
  id: 'molecules.base.linear-progress',
  title: 'Linear Progress — базовая молекула',
  description: 'Карточка хода операции: заголовок, счётчик, процент и полоса прогресса 4 px (Linear progress Angular Material на токенах ДС). Показывает ход массовой операции вместо снекбара, обновляется по значению 0…100.',
  level: 'molecule',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['linear-progress.css'],
    js: ['../../../blocks/shared/block-util.js', 'linear-progress.js'],
    assets: []
  },
  settings: {
    open: false,
    value: 0,
    title: '',
    count: '',
    percentText: null,
    ariaLabel: 'Ход операции',
    parts: { head: true, count: true, percent: true },
    ids: {},
    slots: {}
  },
  keywords: ['linear-progress', 'прогресс', 'progress', 'progressbar', 'полоса прогресса', 'ход операции', 'молекула', 'базовая'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
