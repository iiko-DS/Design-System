/* DSBlocks manifest: продуктовая конфигурация «alert-dialog» раздела «Документы».
   Подтверждения и сообщения «Документов» (сохранить изменения, провести накладную, удалить
   товар/позиции/документ, итог проведения). База — molecules.base.alert-dialog, продуктовые
   правила — config.js (window.DocumentsAlertDialogConfig), адаптер — alert-dialog.js. */
DSBlocks.register({
  id: 'molecules.documents.alert-dialog',
  title: 'Alert Dialog — «Документы»',
  description: 'Продуктовая конфигурация модальных окон «Документов»: профили save-changes, post-invoice, delete-product, delete-position, delete-document, delete-invoice, info-invoice, attention, result, confirm, check с наборами действий и стилями кнопок из макетов Dialog alert. База — molecules.base.alert-dialog.',
  level: 'molecule',
  scope: 'documents',
  parent: 'molecules.base.alert-dialog',
  deps: [],
  version: '1.0.1',
  platforms: ['desktop'],
  resources: {
    css: [],
    js: ['../../../blocks/shared/block-util.js', 'config.js', 'alert-dialog.js'],
    assets: []
  },
  settings: {
    open: false,
    summary: '',
    parts: { close: true, description: true, content: true, footer: true, summary: false }
  },
  keywords: ['documents', 'документы', 'alert-dialog', 'диалог', 'подтверждение', 'удалить', 'провести', 'сохранить изменения', 'проверка перед проведением', 'итог проведения', 'dsblocks'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
