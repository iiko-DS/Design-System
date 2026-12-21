# Range Filter — выжимка для сборки прототипов

Базовый организм ДС (DSBlocks id `organisms.base.range-filter`): диапазонный фильтр числового
столбца — поля «От»/«До», «Нулевая сумма», «Сбросить» / «Применить». Демо — [`demo.html`](demo.html),
гайд — [`preview.html`](preview.html).

## Быстрый старт

1. `<script src="…/connect.js" data-app="documents" data-blocks="organisms.base.range-filter" defer></script>`
2. Хост: `<div id="sumMenu" data-ds-block="organisms.base.range-filter"></div>`.
3. Открытие у иконки столбца: `RangeFilter.open(sumMenu, anchor, { ariaLabel: 'Фильтр: Сумма', zero: false, fromRaw: '', toRaw: '', labels: { fromAria: 'Сумма от', toAria: 'Сумма до' } })`.
4. На `range-filter-apply` — `e.detail = {zero, from, to, fromRaw, toRaw}`: применить фильтр;
   на `range-filter-reset` — снять фильтр.
5. API: `render/mount/update`, `open`, `close`, `isOpen`, `getConfig`.
   События: `range-filter-apply`, `range-filter-reset`, `range-filter-open`, `range-filter-close`.

## Правила для ИИ

- Не пиши поля «От/До» и кнопки вручную — используй блок.
- Для столбца «Сумма» журнала: `ariaLabel: 'Фильтр: Сумма'`, `labels: {fromAria:'Сумма от', toAria:'Сумма до', zero:'Нулевая сумма'}`.
- `fromRaw`/`toRaw` — строки как введены (с пробелами); `from`/`to` — числа или `null`.
- Проверки: не число → «Введите число»; «От» > «До» → «Больше «До»»; при «Нулевой сумме» поля отключены.

## Где смотреть

[`demo.html`](demo.html), [`preview.html`](preview.html).
