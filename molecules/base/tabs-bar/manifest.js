/* DSBlocks manifest: базовая молекула «tabs-bar» — строка вкладок с переключением.
   Единственный источник HTML, CSS и поведения — molecules/base/tabs-bar/.
   Страница задаёт пустой хост data-ds-block="molecules.base.tabs-bar" и параметры data-tb-*;
   разметку строит TabsBar.render/mount/update. Продуктовые разновидности (например,
   molecules.documents.tabs-bar) задают наборы вкладок в config.js. */
DSBlocks.register({
  id: 'molecules.base.tabs-bar',
  title: 'Tabs Bar — базовая молекула',
  description: 'Строка вкладок раздела/карточки (Tabs ДС): пункты с подписями и счётчиками, активная вкладка, переключение кликом и стрелками. База для molecules.documents.tabs-bar и других разделов.',
  level: 'molecule',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.1',
  platforms: ['desktop'],
  resources: {
    css: ['tabs-bar.css'],
    js: ['../../../blocks/shared/block-util.js', 'tabs-bar.js'],
    assets: []
  },
  settings: {
    ariaLabel: 'Вкладки',
    level: 1,
    active: '',
    items: [],
    parts: { counters: true },
    slots: {}
  },
  keywords: ['tabs-bar', 'вкладки', 'tabs', 'переключение разделов', 'счётчик вкладки', 'молекула', 'базовая'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
