# Column Filter — «Документы» — выжимка для ИИ

`organisms.documents.column-filter` (база — `organisms.base.column-filter`). Живой образец — [`demo.html`](demo.html), гайд — [`preview.html`](preview.html).

## Профили

| Профиль | Что это |
|---|---|
| `goods` | Таблица товаров: 13 колонок из макета, 5 закреплённых (Товар у нас, Ед. изм., Кол. общее, Цена, Сумма (с НДС)) |
| `goods-extended` | Тот же список + поиск и «Сбросить» / «Применить» |
| `products` | Колонки таблицы продуктов |
| `services` | Колонки таблицы услуг |
| `compact` | Пустой список, опции передаёт страница |

## Как собрать

```js
DocumentsColumnFilter.apply(host, { profile: "goods" });
```

Или атрибутами: `data-dcf-profile`, `data-dcf-options`, `data-dcf-value`, `data-dcf-config`.

## События

`documents-column-filter-change` (`{value,draft,profile}`), `documents-column-filter-apply`, `documents-column-filter-reset`, `documents-column-filter-cancel`.

## Правила для ИИ

- Не пиши чек-лист колонок вручную — используй этот блок.
- Компактный вид из макета — профиль `goods` (без поиска и футера); с поиском и «Сбросить» / «Применить» — `goods-extended`.
- Закреплённые колонки (`disabled: true`) не снимаются чекбоксами и не снимаются кнопкой «Все».
