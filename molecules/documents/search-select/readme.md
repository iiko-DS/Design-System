# Search Select — «Документы»

`molecules.documents.search-select` (база — `molecules.base.search-select`)

Продуктовые профили поискового мультивыбора:

| Профиль | Назначение |
|---|---|
| `invoices-panel` | Панель выбора накладных 270×480 (поиск + чекбоксы) |
| `invoices` | Поле выбора накладной с поиском |
| `suppliers` | Поле «Поставщик»: поиск, «Выбрать все», «Отмена» / «Применить» |
| `documents` | Поле «Документы»: поиск, «Выбрать все», «Отмена» / «Применить» |
| `single` | Одиночный выбор с поиском |

- **Демо:** [`demo.html`](demo.html)
- **Гайд:** [`preview.html`](preview.html)
- **Для ИИ:** [`for-ai.md`](for-ai.md)

## API

`window.DocumentsSearchSelect`: `resolve(input)`, `apply(root, input)`, `applyAll(scope)`, `open(root)`, `close(root)`, `getValue(root)`, `setValue(root, value)`, `getConfig(root)`.

События: `documents-search-select-change`, `documents-search-select-apply`, `documents-search-select-cancel`, `documents-search-select-search` (в `detail` — `profile`).
