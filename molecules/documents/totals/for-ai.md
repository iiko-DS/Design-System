# Totals — продуктовая конфигурация «Документы» (выжимка для AI)

Продуктовая молекула DSBlocks `molecules.documents.totals` (папка `molecules/documents/totals/`).
База — `molecules.base.totals-footer` (приходит по `parent`). Правила — `config.js`
(`window.DocumentsTotalsConfig`), адаптер — `totals.js`. Полное описание — [readme.md](readme.md).

## Профили

| Профиль | Значения (`values`) | Ячейки |
|---|---|---|
| `journal` | `sum` | Итого: · Сумма |
| `card` | `sumVat`, `vat`, `noVat` | Итого: · Сумма (с НДС) · Сумма НДС · Сумма без НДС |
| `services` | `count`, `sumVat`, `vat`, `noVat` | Итого: · Кол-во позиций · Сумма с НДС · Сумма НДС · Сумма без НДС |
| `products` | `costPercent`, `total` | Итого: · Процент себестоимости · Общая сумма |

## Подключение

```html
<script src="../../../connect.js" data-app="documents"
        data-blocks="molecules.documents.totals" defer></script>

<div id="tblFooter" data-ds-block="molecules.documents.totals"
     data-doc-totals="journal" data-doc-values='{"sum":100000}' hidden></div>
```

- Или программно: `DocumentsTotals.apply(host, {profile:'card', values:{sumVat:700, vat:140, noVat:560}})`;
- готовые ячейки: `DocumentsTotals.apply(host, {items:[{kind:'head',text:'Итого:'},{kind:'cell',label:'Сумма',value:'100 000,00 ₽'}]})`.
- API: `resolve(input)`, `apply(root, input?)`, `applyAll(scope?)`, `setItems(root, items)`, `getConfig(root)`.
- Событие: `documents-totals-action`.

## Демо и гайд

[`demo.html`](demo.html), [`preview.html`](preview.html), реальная страница —
`ProtoApp-Draft/Склад/Документы/documents.html`.
