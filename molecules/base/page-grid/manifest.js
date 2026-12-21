/* DSBlocks manifest: базовая молекула «page-grid» — сетка страницы (контент-зона и шаг блоков).
   Единственный источник значений сетки — molecules/base/page-grid/page-grid.css; блок только CSS,
   разметку не строит: подключается data-blocks и применяется к .frame (поля) и .page (колонка).
   Страница, у которой .page — сам слой прокрутки и держит поля (Документы), помечает его
   data-page-scroll. Значения — гайд «Принципы группировки контента». */
DSBlocks.register({
  id: 'molecules.base.page-grid',
  title: 'Page Grid — сетка страницы (контент-зона)',
  description: 'Одна сетка страницы на все прототипы по гайду «Принципы группировки контента»: поля контент-зоны 20 / 30 / 24 (на ≤1160 — 16 по бокам), шаг между блоками страницы 16, перед таблицей — 8. Только CSS: подключается data-blocks, разметку не строит.',
  level: 'molecule',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.2.0',
  platforms: ['desktop'],
  resources: {
    css: ['page-grid.css'],
    js: [],
    assets: []
  },
  settings: {},
  keywords: ['page-grid', 'сетка', 'контент-зона', 'отступы', 'page', 'frame', 'gap', 'молекула', 'базовая'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
