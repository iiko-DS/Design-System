/* DSBlocks manifest: базовый организм «right-panel» — правая выезжающая панель-контейнер.
   Выделена из organisms/app-right-panel (легаси остаётся для существующих страниц).
   Каркас — Card ДС (ds-card ds-card--shadow); шапка с заголовком и крестиком, слоты тела и подвала,
   затемнение Backdrop (ds-backdrop), открытие/закрытие по триггеру/крестику/Esc/подложке.
   Единственный источник HTML, CSS и поведения — organisms/base/right-panel/. */
DSBlocks.register({
  id: 'organisms.base.right-panel',
  title: 'Right Panel — базовый организм',
  description: 'Правая панель-контейнер: заголовок с крестиком, слоты тела и подвала, затемнение, закрытие по Esc/подложке. Используется как каркас для filter-panel и picker-panel; продуктовые разновидности не требуются.',
  level: 'organism',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['right-panel.css'],
    js: ['../../../blocks/shared/block-util.js', 'right-panel.js'],
    assets: []
  },
  settings: {
    title: '',
    ariaLabel: 'Панель',
    width: '500px',
    open: false,
    fixed: false,
    closeOnEsc: true,
    closeOnBackdrop: true,
    parts: { close: true, footer: true },
    slots: {}
  },
  keywords: ['right-panel', 'правая панель', 'side panel', 'drawer', 'шторка', 'контейнер', 'организм', 'базовый'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
