/* DSBlocks manifest: базовый организм «change-history» — таблица истории изменений.
   Заголовок, таблица на классах Table_DS (шапка + строки), пустое состояние.
   Страница задаёт пустой хост data-ds-block="organisms.base.change-history" и data-ch-*;
   разметку строит ChangeHistory.render/mount/update. Продуктовые колонки и данные —
   в organisms.documents.change-history. */
DSBlocks.register({
  id: 'organisms.base.change-history',
  title: 'Change History — базовый организм',
  description: 'История изменений: заголовок, таблица Дата / Действие / Ответственный на классах Table_DS, пустое состояние, событие клика по строке. База для organisms.documents.change-history.',
  level: 'organism',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['change-history.css'],
    js: ['../../../blocks/shared/block-util.js', 'change-history.js'],
    assets: []
  },
  settings: {
    title: 'История изменений',
    showTitle: true,
    columns: [
      { key: 'date', title: 'Дата', width: 'minmax(150px, 1fr)' },
      { key: 'action', title: 'Действие', width: 'minmax(220px, 2fr)' },
      { key: 'responsible', title: 'Ответственный', width: 'minmax(160px, 1.2fr)' }
    ],
    rows: [],
    emptyText: 'Нет данных для отображения',
    clickableRows: true,
    slots: {}
  },
  keywords: ['change-history', 'история изменений', 'история', 'таблица истории', 'дата', 'действие', 'ответственный', 'организм', 'базовый'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
