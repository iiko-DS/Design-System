# totals — продуктовая конфигурация «Документы»

`molecules.documents.totals` (папка `molecules/documents/totals/`). База —
`molecules.base.totals-footer` (приходит по `parent`). Продуктовые правила — `config.js`
(`window.DocumentsTotalsConfig`), адаптер — `totals.js`.

## Профили

| Профиль | Где | Ячейки |
|---|---|---|
| `journal` | Журнал документов | «Итого:» + `Сумма` (`money`) |
| `card` | Карточка, товары/услуги | «Итого:» + `Сумма (с НДС)`, `Сумма НДС`, `Сумма без НДС` |
| `services` | Акт приёма/оказания услуг | «Итого:» + `Кол-во позиций` (`int`), `Сумма с НДС`, `Сумма НДС`, `Сумма без НДС` |
| `products` | Акт разбора/переработки | «Итого:» + `Процент себестоимости` (`percent`), `Общая сумма` (`qty`, кг) |

Форматы: `money` — «100 000,00 ₽», `int` — «5», `percent` — «20,00%», `qty` — «0,890 кг».
Уже отформатированные строки (со знаком валюты) возвращаются как есть.

## Выбор для ИИ

1. Журнал документов → профиль `journal`, `values: {sum}`.
2. Карточка, вкладка «Товары» (приходная/расходная/возврат/перемещение/списание/приготовление) →
   `card`, `values: {sumVat, vat, noVat}`.
3. Акт приёма/оказания услуг → `services`, `values: {count, sumVat, vat, noVat}`.
4. Акт разбора/переработки с блюдом → `products`, `values: {costPercent, total}`.
5. Если страница сама считает и форматирует значения — передай готовые `items` в
   `DocumentsTotals.apply(host, {items})`.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="molecules.documents.totals" defer></script>

<div id="tblFooter" data-ds-block="molecules.documents.totals"
     data-doc-totals="journal" data-doc-values='{"sum":100000}' hidden></div>
```

Атрибуты: `data-doc-totals` (профиль), `data-doc-values` (JSON значений), `data-doc-config`
(JSON-переопределения). Профиль `journal` задаёт `ids.totals = 'pfTotals'` для совместимости.

## API и события

- `DocumentsTotals.resolve(input)` → конфиг базы (`TotalsFooter.render`).
- `DocumentsTotals.apply(root, input?)` / `applyAll(scope?)`; `setItems(root, items)`; `getConfig(root)`.
- Событие `documents-totals-action` (`{action,label,kind,profile}`).

## Демо и гайд

[`demo.html`](demo.html) — профили; [`preview.html`](preview.html) — гайд. Реальная страница —
`ProtoApp-Draft/Склад/Документы/documents.html` (подвал `#tblFooter`, `updateTotals()` вызывает
`DocumentsTotals.apply`).


## Отличия от базовой молекулы

- Отступы подвала по вертикали — **8** вместо базовых 12, высота строки **56** вместо 64
  (правило в `totals.css`, база `molecules.base.totals-footer` не меняется).
- Свои профили данных — по типу/режиму «Документов»: `journal`, `card`, `services`, `products`
  (`config.js`, `window.DocumentsTotalsConfig`).
