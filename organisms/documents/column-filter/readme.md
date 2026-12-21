# Column Filter — «Документы»

`organisms.documents.column-filter` (база — `organisms.base.column-filter`)

Продуктовые профили колоночного фильтра таблиц «Документов»:

| Профиль | Назначение |
|---|---|
| `goods` | Таблица товаров: 13 колонок из макета, 5 закреплённых (нельзя скрыть) |
| `goods-extended` | Тот же список + поиск и «Сбросить» / «Применить» |
| `products` | Таблица продуктов: продукт, ед. изм., количество, брутто, нетто, выход, цена, сумма |
| `services` | Таблица услуг: услуга, артикул, категория, количество, цена, сумма, НДС |
| `compact` | Пустой список, колонки передаёт страница |

- **Демо:** [`demo.html`](demo.html)
- **Гайд:** [`preview.html`](preview.html)
- **Для ИИ:** [`for-ai.md`](for-ai.md)

## API

`window.DocumentsColumnFilter`: `resolve(input)`, `apply(root, input)`, `applyAll(scope)`, `open`, `close`, `getValue`, `setValue`, `getConfig`.

События: `documents-column-filter-change`, `documents-column-filter-apply`, `documents-column-filter-reset`, `documents-column-filter-cancel`.
