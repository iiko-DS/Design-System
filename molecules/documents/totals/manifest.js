/* DSBlocks manifest: продуктовая конфигурация «totals» раздела «Документы».
   Подвал таблицы/страницы с итогами: база molecules.base.totals-footer (parent), продуктовые
   правила — config.js (window.DocumentsTotalsConfig) и тонкий адаптер totals.js. */
DSBlocks.register({
  id: 'molecules.documents.totals',
  title: 'Totals Footer — «Документы»',
  description: 'Продуктовая конфигурация подвала с итогами для «Документов»: журнал (Итого + сумма), карточка (суммы с НДС/НДС/без НДС), услуги (кол-во позиций и суммы), продукты/ингредиенты (процент себестоимости, общая сумма). База — molecules.base.totals-footer.',
  level: 'molecule',
  scope: 'documents',
  parent: 'molecules.base.totals-footer',
  deps: [],
  version: '1.0.1',
  platforms: ['desktop'],
  resources: {
    css: ['totals.css'],
    js: ['../../../blocks/shared/block-util.js', 'config.js', 'totals.js'],
    assets: []
  },
  settings: {
    variant: 'cells',
    align: 'end',
    parts: { divider: true, totals: true, actions: true }
  },
  keywords: ['documents', 'документы', 'totals', 'totals-footer', 'итоги', 'подвал таблицы', 'сумма', 'ндс', 'dsblocks'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
