# Fixed Footer — «Документы» (выжимка для AI)

Продуктовая молекула DSBlocks `molecules.documents.fixed-footer`
(папка `molecules/documents/fixed-footer/`). Родитель — `molecules.documents.totals`,
база — `molecules.base.totals-footer`. Правила — `config.js`
(`window.DocumentsFixedFooterConfig`), адаптер — `fixed-footer.js`, стили — `fixed-footer.css`.
Полное описание — [readme.md](readme.md).

## Когда брать

Нужен подвал итогов, закреплённый у низа рабочей области (журнал, карточка документа,
табличная часть) — берём этот блок, а не `molecules.documents.totals` + ручной `position: fixed`
на странице.

## Тип документа → профиль итогов

| `docType` | Профиль итогов |
|---|---|
| `journal` | `journal` (Итого: · Сумма) |
| `expense-invoice` (по умолчанию), `income-invoice`, `writeoff`, `movement`, `inventory` | `card` (Итого: · Сумма (с НДС) · Сумма НДС · Сумма без НДС) |
| `services` | `services` |
| `products` | `products` |

## Подключение

```html
<script src="../../../connect.js" data-app="documents"
        data-blocks="molecules.documents.fixed-footer" defer></script>

<div id="goodsTotals" data-ds-block="molecules.documents.fixed-footer"
     data-dff-doc="expense-invoice" data-dff-values='{"sumVat":700,"vat":140,"noVat":560}' hidden></div>
```

- Программно: `DocumentsFixedFooter.apply(host, {docType:'expense-invoice', values:{…}})`,
  затем `DocumentsFixedFooter.open(host)` / `.close(host)`.
- Резерв контента: `body.dff-on` + `--dff-height` (высоту считает сам блок).
- Отступы от краёв рабочей области: переменные `--app-pf-left` / `--app-pf-right` на `html`
  (выставляет страница); нижний зазор — параметр `gapBottom` (по умолчанию 24 px).
- API: `apply(root, input?)`, `applyAll(scope?)`, `open(root)`, `close(root)`,
  `getConfig(root)`, `syncReserve()`.

## Демо и гайд

[`demo.html`](demo.html), [`preview.html`](preview.html).
