/* DSBlocks manifest: базовый организм «range-filter» — диапазонный фильтр столбца.
   Единственный источник HTML, CSS и поведения — organisms/base/range-filter/.
   Меню на Menu container ДС у якоря: поля Input-Number S «От»/«До» с проверкой числа и диапазона,
   пункт «Нулевая сумма» и футер «Сбросить / Применить» (применить недоступно, пока не изменили).
   Страница задаёт пустой хост data-ds-block="organisms.base.range-filter"; открытие —
   RangeFilter.open(host, anchor, config). */
DSBlocks.register({
  id: 'organisms.base.range-filter',
  title: 'Range Filter — базовый организм',
  description: 'Диапазонный фильтр числового столбца: меню у якоря с полями «От»/«До» (Input-Number S, проверка числа и диапазона «От» ≤ «До»), пунктом «Нулевая сумма» (поля отключаются) и футером «Сбросить / Применить». Закрытие по Esc, клику снаружи, прокрутке и resize.',
  level: 'organism',
  scope: 'base',
  parent: null,
  deps: [],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: {
    css: ['range-filter.css'],
    js: ['../../../blocks/shared/block-util.js', 'range-filter.js'],
    assets: []
  },
  settings: {
    open: false,
    ariaLabel: 'Фильтр',
    width: '240px',
    align: 'start',
    gap: 4,
    zIndex: 440,
    zero: false,
    from: null,
    to: null,
    fromRaw: '',
    toRaw: '',
    labels: {
      from: 'От', to: 'До',
      fromAria: 'Значение от', toAria: 'Значение до',
      zero: 'Нулевая сумма',
      reset: 'Сбросить', apply: 'Применить',
      errorNumber: 'Введите число', errorRange: 'Больше «До»'
    },
    footer: { resetStyle: 'neutral-outlined', applyStyle: 'accent-filled' },
    closeOnApply: true,
    closeOnReset: true,
    closeOnEsc: true,
    closeOnOutside: true,
    closeOnScroll: false,
    parts: {},
    slots: {}
  },
  keywords: ['range-filter', 'диапазон', 'фильтр суммы', 'от', 'до', 'нулевая сумма', 'числовой фильтр', 'меню', 'организм', 'базовый'],
  demo: 'demo.html',
  guide: 'preview.html',
  forAi: 'for-ai.md'
});
