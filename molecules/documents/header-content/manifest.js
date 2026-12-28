/* DSBlocks manifest: продуктовая конфигурация «header-content» области «Документы».
   Одна конфигурация на весь раздел: использует базовую молекулу molecules.base.header-content
   (parent) и не дублирует её HTML/CSS/поведение. Продуктовые правила (журнал, типы документов,
   режимы create/edit/view, статусы, состав/порядок/приоритет кнопок и иконки) — в config.js
   (window.DocumentsHeaderContentConfig); header-content.js — тонкий адаптер Settings → Slots → Hooks,
   передающий их базовому HeaderContent.render/mount/update и событиям. Формат — docs/ds-blocks.md. */
DSBlocks.register({
  id: 'molecules.documents.header-content',
  title: 'Header Content — «Документы»',
  description: 'Продуктовая конфигурация шапки раздела/документа для «Документов»: журнал документов и карточки (создание, редактирование, просмотр) по типу и статусу документа. База — molecules.base.header-content.',
  level: 'molecule',
  scope: 'documents',
  parent: 'molecules.base.header-content',
  deps: [],
  version: '1.1.10',
  platforms: ['desktop'],
  resources: {
    css: ['header-content.css'],
    js: ['../../../blocks/shared/block-util.js', 'config.js', 'header-content.js'],
    assets: []
  },
  settings: {
    parts: {
      arrow: true,
      subtitle: false,
      status: true,
      after: false,
      search: true,
      actions: true,
      menu: true
    }
  },
  keywords: ['documents', 'документы', 'header-content', 'шапка документа', 'журнал документов', 'карточка документа', 'продуктовая конфигурация', 'типы документов', 'статусы', 'dsblocks'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
