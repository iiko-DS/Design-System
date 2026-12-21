# Column Filter — выжимка для ИИ

`organisms.base.column-filter` — базовый организм колоночного фильтра (чек-лист колонок). Живой образец — [`demo.html`](demo.html), гайд — [`preview.html`](preview.html).

## Как подключить

1. Подключи блок: `data-blocks="organisms.base.column-filter"`.
2. Создай хост и вызови `ColumnFilter.render(host, config)`:

```js
ColumnFilter.render(host, {
  ariaLabel: "Колонки таблицы",
  width: "250px",
  options: [{ value: "product", label: "Товар у нас" }, { value: "price", label: "Цена" }],
  value: ["product", "price"],
  parts: { selectAll: true, search: true, footer: true }
});
```

## Настройки

| Поле | Назначение |
|---|---|
| `options` | `{value,label,disabled}` или строки |
| `value` | Выбранные колонки |
| `defaultValue` | Значения для «Сбросить» (по умолчанию все опции) |
| `parts` | `{selectAll,search,footer}` |
| `labels` | `{selectAll,empty,reset,apply}` |
| `width` | Ширина поповера (по умолчанию 250px) |
| `open` | Показан ли поповер (по умолчанию true) |
| `closeOnApply`, `closeOnEsc` | Закрытие после «Применить» / по Esc |

## API и события

- `ColumnFilter.render / mount / update(host, config)`, `open(host)`, `close(host, reason)`, `isOpen(host)`.
- `getValue(host)`, `setValue(host, value)`, `setOptions(host, options)`, `getConfig(host)`.
- События: `column-filter-change`, `column-filter-apply`, `column-filter-reset`, `column-filter-cancel`, `column-filter-open`, `column-filter-close`.

## Правила для ИИ

- В «Документах» бери `organisms.documents.column-filter` (профили `goods`, `services`, `products`, `compact`).
- Для компактного чек-листа из макета: `parts: { selectAll: true, search: false, footer: false }`.
- Список колонок передавай данными страницы или бери профиль продукта; разметку вручную не дублируй.
