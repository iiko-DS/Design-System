# fixed-footer — фиксированный подвал «Документов» — молекула

Продуктовая молекула DSBlocks `molecules.documents.fixed-footer`
(папка `molecules/documents/fixed-footer/`). Родитель — `molecules.documents.totals`
(подвал итогов «Документов»), база — `molecules.base.totals-footer`.

## Что делает

Закрепляет подвал итогов у низа рабочей области и держит резерв под контент страницы:

- `position: fixed`, отступы от краёв рабочей области — `--app-pf-left` / `--app-pf-right`
  (их выставляет страница по границам `.frame`), нижний зазор — `gapBottom` (по умолчанию 24 px);
- пока подвал открыт, на `body` стоит класс `dff-on`, а высота подвала лежит в `--dff-height`
  (считается по факту, после рендера) — страница получает резерв
  `body.dff-on .page { padding-bottom: calc(var(--dff-height) + зазор) }`;
- содержимое строит `molecules.documents.totals` по профилю итогов, который выбирается
  **по типу документа** (`config.js`, `window.DocumentsFixedFooterConfig`).

## Типы документов → профиль итогов

| Тип документа (`docType`) | Профиль итогов | Ячейки |
|---|---|---|
| `journal` | `journal` | Итого: · Сумма |
| `expense-invoice` (по умолчанию) | `card` | Итого: · Сумма (с НДС) · Сумма НДС · Сумма без НДС |
| `income-invoice` | `card` | то же |
| `writeoff` | `card` | то же |
| `movement` | `card` | то же |
| `inventory` | `card` | то же |
| `services` | `services` | Итого: · Кол-во позиций · Сумма с НДС · Сумма НДС · Сумма без НДС |
| `products` | `products` | Итого: · Процент себестоимости · Общая сумма |

Состав ячеек по типам, кроме перечисленных отличий, пока один (профиль `card`) — если у типа
документа другой состав итогов, добавляется отдельный профиль в `molecules.documents.totals`
и строка в таблице `config.js` этого блока.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="molecules.documents.fixed-footer" defer></script>

<div id="goodsTotals" data-ds-block="molecules.documents.fixed-footer"
     data-dff-doc="expense-invoice" data-dff-values='{"sumVat":700,"vat":140,"noVat":560}' hidden></div>
```

Программно:

```js
DocumentsFixedFooter.apply(host, { docType: 'expense-invoice', values: { sumVat: 700, vat: 140, noVat: 560 } });
DocumentsFixedFooter.open(host);
DocumentsFixedFooter.close(host);
```

API: `apply(root, input?)`, `applyAll(scope?)`, `open(root)`, `close(root)`,
`getConfig(root)`, `syncReserve()`.

## Что демонстрирует

[`demo.html`](demo.html) — переключатель типа документа и «показать/скрыть»;
[`preview.html`](preview.html) — гайд блока. Базовая молекула `molecules.base.totals-footer`
не меняется: её отступы 12 / 64, а «документовские» 8 / 56 и `row-gap: 0` лежат в
`molecules.documents.totals/totals.css`.
