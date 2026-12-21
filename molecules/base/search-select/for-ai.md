# Search Select — выжимка для ИИ

`molecules.base.search-select` — базовая молекула поискового мультивыбора. Живой образец — [`demo.html`](demo.html), гайд — [`preview.html`](preview.html).

## Как подключить

1. Подключи блок через `connect.js`: `data-blocks="molecules.base.search-select"`.
2. Создай пустой хост `[data-ds-block="molecules.base.search-select"]` или вызови `SearchSelect.render(host, config)`.
3. Передай данные страницы:

```js
SearchSelect.render(host, {
  label: "Поставщик",
  placeholder: "Выберите поставщика",
  multiple: true,
  options: [{ value: "ozon", label: "Озон" }, { value: "metro", label: "Метро" }],
  value: [],
  parts: { trigger: true, search: true, selectAll: true, footer: true },
  labels: { selectAll: "Выбрать все", cancel: "Отмена", apply: "Применить", empty: "Ничего не найдено" }
});
```

## Настройки и атрибуты

| Атрибут / поле | Назначение |
|---|---|
| `data-ss-label` / `label` | Подпись поля |
| `data-ss-placeholder` / `placeholder` | Плейсхолдер пустого поля |
| `data-ss-search-placeholder` / `searchPlaceholder` | Плейсхолдер поиска (по умолчанию «Поиск») |
| `data-ss-options` / `options` | Массив `{value,label}` или строк |
| `data-ss-value` / `value` | Массив выбранных значений |
| `data-ss-parts` / `parts` | `{trigger,search,selectAll,footer}` |
| `data-ss-labels` / `labels` | `{empty,selectAll,cancel,apply}` |
| `data-ss-embedded` / `embedded` | Панель в потоке без триггера |
| `data-ss-open` / `open` | Открыть панель сразу |
| `data-ss-width`, `data-ss-max-height` | Ширина и макс. высота панели |
| `data-ss-config` | JSON настроек целиком |

## API и события

- `SearchSelect.render / mount / update(host, config)`, `open(host)`, `close(host, reason)`, `isOpen(host)`.
- `getValue(host)`, `setValue(host, value)`, `setOptions(host, options)`, `getQuery(host)`, `setQuery(host, q)`, `getConfig(host)`.
- События: `search-select-change` (`{value,draft?,blockId}`), `search-select-apply` (`{value,blockId}`), `search-select-cancel`, `search-select-search`, `search-select-open`, `search-select-close`.

## Правила для ИИ

- В «Документах» используй `molecules.documents.search-select` (профили `invoices`, `suppliers`, `documents`, `single`).
- Для панели 270×480 как в макете выбора накладных: `embedded: true`, `width: "270px"`, `panelMaxHeight: "480px"`, `parts: { search: true, selectAll: false, footer: false }`.
- Не переписывай разметку блока вручную: только `render` и настройки.
