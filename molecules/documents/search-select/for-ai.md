# Search Select — «Документы» — выжимка для ИИ

`molecules.documents.search-select` (база — `molecules.base.search-select`). Живой образец — [`demo.html`](demo.html), гайд — [`preview.html`](preview.html).

## Профили

| Профиль | Что это |
|---|---|
| `invoices-panel` | Панель выбора накладных 270×480: «Поиск» + чекбоксы, без футера (макет выбора накладных) |
| `invoices` | Поле выбора накладной: триггер + поиск + чекбоксы |
| `suppliers` | Поле «Поставщик»: поиск, «Выбрать все», «Отмена» / «Применить» |
| `documents` | Поле «Документы»: поиск, «Выбрать все», «Отмена» / «Применить» |
| `single` | Одиночный выбор с поиском |

## Как собрать

```js
DocumentsSearchSelect.apply(host, {
  profile: "invoices-panel", // или suppliers / documents / invoices / single
  options: [{ value: "inv-1", label: "Приходная накладная № 20210-003 от 02.07.2021" }],
  value: []
});
```

Или атрибутами хоста: `data-dss-profile`, `data-dss-options`, `data-dss-value`, `data-dss-config`.

## События

`documents-search-select-change` (`{value,draft,profile}`), `documents-search-select-apply` (`{value,profile}`), `documents-search-select-cancel`, `documents-search-select-search` (`{query,visible,profile}`).

## Правила для ИИ

- Не собирай мультивыбор из Input + чекбоксов вручную — используй этот блок.
- Панель 270×480 — профиль `invoices-panel`; поставщиков с футером — `suppliers`.
- Разметку и поведение не дублируй: только `DocumentsSearchSelect.apply` и данные страницы.
