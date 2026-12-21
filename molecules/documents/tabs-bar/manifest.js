/* DSBlocks manifest: продуктовая конфигурация «tabs-bar» раздела «Документы».
   Наборы вкладок журнала (Активные/Неактивные/Удалённые, Распределено/Не распределено/Удалённые)
   и карточки (Детали/Товары/История, Детали/Продукты/История). База — molecules.base.tabs-bar,
   продуктовые правила — config.js (window.DocumentsTabsBarConfig), адаптер — tabs-bar.js. */
DSBlocks.register({
  id: 'molecules.documents.tabs-bar',
  title: 'Tabs Bar — «Документы»',
  description: 'Продуктовая конфигурация строки вкладок для «Документов»: журнал (Активные/Неактивные/Удалённые или Распределено/Не распределено/Удалённые) и карточка документа (Детали/Товары/История, Детали/Продукты/История) со счётчиками. База — molecules.base.tabs-bar.',
  level: 'molecule',
  scope: 'documents',
  parent: 'molecules.base.tabs-bar',
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: [],
    js: ['../../../blocks/shared/block-util.js', 'config.js', 'tabs-bar.js'],
    assets: []
  },
  settings: {
    ariaLabel: 'Документы',
    level: 1,
    parts: { counters: true }
  },
  keywords: ['documents', 'документы', 'tabs-bar', 'вкладки', 'активные', 'неактивные', 'удалённые', 'детали', 'товары', 'история', 'dsblocks'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
