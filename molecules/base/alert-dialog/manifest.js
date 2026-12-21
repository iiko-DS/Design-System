/* DSBlocks manifest: базовая молекула «alert-dialog» — модальное окно подтверждения/сообщения.
   Собрана из компонентов Dialog ДС (ds-dialog-view/header/content/footer) и Backdrop (ds-backdrop).
   Единственный источник HTML, CSS и поведения — molecules/base/alert-dialog/.
   Страница задаёт пустой хост data-ds-block="molecules.base.alert-dialog" и параметры data-ad-*;
   разметку строит AlertDialog.render/mount/update, открытие/закрытие — open/close. Продуктовые
   разновидности (например, molecules.documents.alert-dialog) задают наборы действий в config.js. */
DSBlocks.register({
  id: 'molecules.base.alert-dialog',
  title: 'Alert Dialog — базовая молекула',
  description: 'Модальное окно подтверждения или сообщения: заголовок, описание, слот содержимого, действия; закрытие по Esc/крестику/подложке, фокус-ловушка, возврат фокуса. База для molecules.documents.alert-dialog и других разделов.',
  level: 'molecule',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.2',
  platforms: ['desktop'],
  resources: {
    css: ['alert-dialog.css'],
    js: ['../../../blocks/shared/block-util.js', 'alert-dialog.js'],
    assets: []
  },
  settings: {
    open: false,
    title: 'Заголовок',
    description: '',
    summary: '',
    parts: { close: true, description: true, content: true, footer: true, summary: false },
    closeOnBackdrop: true,
    closeOnEsc: true,
    actions: [
      { key: 'cancel', label: 'Отмена', style: 'neutral-outlined' },
      { key: 'confirm', label: 'Подтвердить', style: 'accent-filled', primary: true }
    ],
    slots: {}
  },
  keywords: ['alert-dialog', 'диалог', 'подтверждение', 'модальное окно', 'dialog', 'подтвердить', 'удалить', 'молекула', 'базовая'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
