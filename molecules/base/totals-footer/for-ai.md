# Totals Footer — выжимка для сборки прототипов

Базовая молекула ДС (DSBlocks id `molecules.base.totals-footer`): подвал таблицы/страницы с итогами.
Для «Документов» используй продуктовую разновидность `molecules.documents.totals`
([выжимка](../../documents/totals/for-ai.md)). Демо — [`demo.html`](demo.html), гайд — [`preview.html`](preview.html),
полное описание — [`readme.md`](readme.md).

## Быстрый старт

1. `<script src="…/connect.js" data-app="documents" data-blocks="molecules.base.totals-footer" defer></script>`
2. Пустой хост: `<div data-ds-block="molecules.base.totals-footer" data-tf-items='[…]'></div>`.
3. Параметры: `data-tf-variant="cells|blocks"`, `data-tf-align="start|end|center"`,
   `data-tf-items` (JSON), `data-tf-config` (JSON), части `data-tf-divider|totals|actions="off"`.
4. Элементы `items`: `{kind:"head",text:"Итого:"}`, `{kind:"cell",label,value,col?,negative?}`,
   `{kind:"block",label,text,value}`. Слоты: `[data-tf-slot="totals"|"actions"]`.
5. API: `TotalsFooter.render/mount/update`, `setItems`, `setActions`, `setAlign`, `setVariant`.
   События: `totals-footer-action`, `totals-footer-rendered`.

## Где смотреть

- [`demo.html`](demo.html), [`preview.html`](preview.html);
- продуктовая конфигурация — [`molecules/documents/totals`](../../documents/totals/for-ai.md).
