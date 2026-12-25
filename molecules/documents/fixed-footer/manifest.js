/* DSBlocks manifest: продуктовая молекула «Документы» — фиксированный подвал (fixed-footer).
   Закреплённый к низу рабочей области подвал итогов: тот же molecules.documents.totals (база —
   molecules.base.totals-footer), плюс прилипание к низу, резерв под контент страницы и профили
   данных по типу документа (config.js → window.DocumentsFixedFooterConfig). */
DSBlocks.register({
  id: 'molecules.documents.fixed-footer',
  title: 'Fixed Footer — «Документы»',
  description: 'Фиксированный подвал «Документов»: подвал итогов (содержимое — molecules.documents.totals), закреплённый к низу рабочей области (position: fixed, отступы --app-pf-left/right, нижний зазор 24 px), с резервом под контент (класс dff-on на body). Данные зависят от типа документа: профили expense-invoice, income-invoice, writeoff, movement, inventory, journal, services, products. База — molecules.base.totals-footer (родитель), содержимое — molecules.documents.totals (deps).',
  level: 'molecule',
  scope: 'documents',
  parent: 'molecules.base.totals-footer',
  deps: ['molecules.documents.totals'],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['fixed-footer.css'],
    js: ['../../../blocks/shared/block-util.js', 'config.js', 'fixed-footer.js'],
    assets: []
  },
  settings: {
    docType: 'expense-invoice',
    gapBottom: 24,
    zIndex: 3,
    hidden: false
  },
  keywords: ['documents', 'документы', 'fixed-footer', 'фиксированный подвал', 'подвал', 'итоги', 'totals', 'фикс футер', 'dsblocks'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
