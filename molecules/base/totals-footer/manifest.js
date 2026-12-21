/* DSBlocks manifest: базовая молекула «totals-footer» — подвал таблицы/страницы с итогами.
   Выделена из organisms/app-page-footer (легаси-организм остаётся для существующих страниц).
   Единственный источник HTML, CSS и поведения — molecules/base/totals-footer/.
   Страница задаёт пустой хост data-ds-block="molecules.base.totals-footer" и параметры data-tf-*;
   разметку строит TotalsFooter.render/mount/update. Продуктовые разновидности (например,
   molecules.documents.totals) задают состав ячеек и формат значений в config.js. */
DSBlocks.register({
  id: 'molecules.base.totals-footer',
  title: 'Totals Footer — базовая молекула',
  description: 'Подвал таблицы/страницы с итогами: ячейки «подпись + значение», блоки итогов, строка «Итого:» и действия. Варианты cells/blocks, выравнивание start/end/center. База для molecules.documents.totals и других разделов.',
  level: 'molecule',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['totals-footer.css'],
    js: ['../../../blocks/shared/block-util.js', 'totals-footer.js'],
    assets: ['icon-info.svg', 'icon-info-negative.svg']
  },
  settings: {
    variant: 'cells',
    align: 'end',
    parts: { divider: true, totals: true, actions: true },
    items: [],
    actions: [],
    slots: {}
  },
  keywords: ['totals-footer', 'итоги', 'подвал таблицы', 'table footer', 'page footer', 'строка итогов', 'молекула', 'базовая'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
