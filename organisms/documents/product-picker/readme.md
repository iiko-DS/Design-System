# organisms.documents.product-picker — продуктовая конфигурация «Документы»

Продуктовая панель выбора «Документов»: «Выберите товары iiko», продукты блюда и ингредиенты (мультивыбор), «Добавить услугу» и «Заменить продукт» (одиночный выбор).

База — [`organisms.base.picker-panel`](../../base/picker-panel/readme.md) (Right Panel + Search + Checkbox + Table_DS). Продукт хранит только профили в `config.js` и адаптер.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="organisms.documents.product-picker" defer></script>

<div data-ds-block="organisms.documents.product-picker"
     data-doc-picker="products"
     data-doc-rows='[{"id":"p1","name":"Молоко 3,2%","sku":"SKU-001","category":"Молочные продукты"}]'></div>
```

### Параметры хоста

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

## Доступность

- Наследует доступность базы: listbox/option, чекбоксы с <code>aria-label</code>, поиск &lt;input&gt;, Esc, фокус-рамка.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
