/* DSBlocks manifest: базовый организм «requisites» — форма реквизитов документа.
   Секции («Основная информация», «Дополнительные данные») и поля: input, select, date, datetime,
   textarea, checkbox, link, static; сетка 2/1 колонки, обязательные поля, только чтение, действия.
   Страница задаёт пустой хост data-ds-block="organisms.base.requisites" и data-rq-*;
   разметку строит Requisites.render/mount/update. Продуктовые наборы полей — в
   organisms.documents.requisites (config.js). */
DSBlocks.register({
  id: 'organisms.base.requisites',
  title: 'Requisites — базовый организм',
  description: 'Форма реквизитов документа: секции и поля Input/Select/Date/Textarea/Checkbox/ссылка, сетка в 2 колонки, обязательные поля, режим только чтения, действия («Скачать PDF» и др.). События requisites-change/action. База для organisms.documents.requisites.',
  level: 'organism',
  scope: 'base',
  parent: null,
  deps: ['molecules.base.table-toolbar'],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['requisites.css'],
    js: ['../../../blocks/shared/block-util.js', 'requisites.js'],
    assets: []
  },
  settings: {
    sections: [],
    columns: 2,
    readonly: false,
    flat: false,
    actions: [],
    labels: {},
    slots: {},
    hooks: {}
  },
  keywords: ['requisites', 'реквизиты', 'форма документа', 'поля документа', 'основная информация', 'дополнительные данные', 'организм', 'базовый'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
