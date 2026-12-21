/* DSBlocks manifest: продуктовая конфигурация «change-history» раздела «Документы».
   История изменений документа: колонки Дата / Действие / Ответственный, профили document и card.
   База — organisms.base.change-history; правила — config.js
   (window.DocumentsChangeHistoryConfig), адаптер — change-history.js. */
DSBlocks.register({
  id: 'organisms.documents.change-history',
  title: 'Change History — «Документы»',
  description: 'Продуктовая история изменений «Документов»: Дата / Действие / Ответственный, пустое состояние, клик по строке. База — organisms.base.change-history.',
  level: 'organism',
  scope: 'documents',
  parent: 'organisms.base.change-history',
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: [],
    js: ['../../../blocks/shared/block-util.js', 'config.js', 'change-history.js'],
    assets: []
  },
  settings: {
    title: 'История изменений',
    profile: 'document'
  },
  keywords: ['documents', 'документы', 'change-history', 'история изменений', 'история', 'дата', 'действие', 'ответственный', 'dsblocks'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
