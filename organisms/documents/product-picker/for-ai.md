# Product Picker · Документы — выжимка для сборки прототипов

Продуктовая панель выбора «Документов» (DSBlocks id `organisms.documents.product-picker`, база — `organisms.base.picker-panel`). Профили: `products`, `products-dish`, `ingredients`, `services`, `replace-product`. Живой образец — [`demo.html`](demo.html).

## Быстрый старт

1. Подключи блок: `<script src="…/connect.js" data-app="documents" data-blocks="organisms.documents.product-picker" defer></script>`.
2. Поставь пустой хост: `<div data-ds-block="organisms.documents.product-picker" data-doc-picker="products"></div>`.
3. Передай данные и открой: `DocumentsProductPicker.apply(host, {profile:"products", options:{products:[{id,name,sku,category}]}, open:true})`.
4. По `documents-picker-apply` добавь строки `e.detail.selectedRows` в табличную часть; закрой панель автоматически (по умолчанию).

## Параметры хоста

| Атрибут | Значение |
|---|---|
| data-doc-picker | Профиль: `products`, `products-dish`, `ingredients`, `services`, `replace-product` |
| data-doc-rows | JSON строк `{id,name,sku,category}` |
| data-doc-selected | JSON выбранных id (или id для одиночного выбора) |
| data-doc-config | JSON переопределений `{profile,rows,selected,title,columns,labels}` |
| data-doc-picker + apply() | Опции можно передать через `DocumentsProductPicker.apply(host, {profile, options:{products:[...]}})` |


## API и события

- <code>DocumentsProductPicker.resolve(input)</code> — вычислить профиль;
- <code>apply(root, input)</code>, <code>applyAll(scope)</code>, <code>open(root)</code>, <code>close(root)</code>, <code>getSelected(root)</code>, <code>getSelectedRows(root)</code>, <code>setSelected(root, ids)</code>, <code>setRows(root, rows)</code>, <code>setSearch(root, query)</code>.

- <code>documents-picker-apply</code> — <code>{selectedIds,selectedRows,profile}</code>; <code>documents-picker-change</code>; <code>documents-picker-search</code> — <code>{query,visibleIds}</code>; <code>documents-picker-cancel</code>; <code>documents-picker-close</code>.

## Правила

- Не копируй панель и таблицу выбора — используй профили блока.
- Товары/продукты — `products` (или `products-dish` / `ingredients`), услуги — `services`, замена — `replace-product`.
- Колонки из Figma уже в профилях: «Название продукта», «Артикул», «Категория» (для услуг — «Название услуги»).
