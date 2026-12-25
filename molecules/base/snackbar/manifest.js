/* DSBlocks manifest: базовая молекула «snackbar» — всплывающее сообщение внизу экрана.
   Единственный источник HTML, CSS и поведения — molecules/base/snackbar/.
   Страница задаёт пустой хост data-ds-block="molecules.base.snackbar" и параметры data-sb-*;
   разметку строит Snackbar.render/mount/update, показ — Snackbar.show/hide. Режимы: single
   (короткое сообщение результата) и complex (ход операции: описание, полоса прогресса, иконка). */
DSBlocks.register({
  id: 'molecules.base.snackbar',
  title: 'Snackbar — базовая молекула',
  description: 'Всплывающее сообщение внизу экрана на компоненте Snackbar ДС: single (результат) и complex (ход операции с описанием, полосой прогресса и вращающейся иконкой), автозакрытие с паузой при наведении, смена иконки. База для разделов с массовыми операциями.',
  level: 'molecule',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.3.1',
  platforms: ['desktop'],
  resources: {
    css: ['snackbar.css'],
    js: ['../../../blocks/shared/block-util.js', 'snackbar.js'],
    assets: []
  },
  settings: {
    open: false,
    kind: 'single',
    theme: 'dark',
    status: '',
    title: '',
    description: '',
    icon: 'check_circle',
    spin: false,
    progress: null,
    duration: 5000,
    pauseOnHover: true,
    ids: {},
    slots: {}
  },
  keywords: ['snackbar', 'снекбар', 'тост', 'сообщение', 'уведомление', 'прогресс операции', 'single', 'complex', 'статус', 'success', 'error', 'warning', 'info', 'молекула', 'базовая'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
