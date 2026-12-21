# Picker Panel — выжимка для сборки прототипов

Базовый организм ДС (DSBlocks id `organisms.base.picker-panel`, база — `organisms.base.right-panel`): панель выбора из таблицы с поиском, мультивыбором/одиночным выбором и кнопками «Отменить» / «Добавить». Живой образец — [`demo.html`](demo.html). Для «Документов» — `organisms.documents.product-picker`.

## Быстрый старт

1. Подключи блок: `<script src="…/connect.js" data-app="documents" data-blocks="organisms.base.picker-panel" defer></script>`.
2. Поставь пустой хост: `<div data-ds-block="organisms.base.picker-panel" data-pk-title="Выберите элементы"></div>`.
3. Данные передай через `PickerPanel.render(host, {title, columns:[{key,title}], rows:[{id,name,sku,category}], selection:"multi"})` или атрибуты `data-pk-rows` / `data-pk-columns`.
4. Открывай `PickerPanel.open(host)`; по `picker-apply` бери `e.detail.selectedRows`; поиск можно задать `PickerPanel.setSearch(host, q)`.

## Параметры хоста

| Атрибут | Значение |
|---|---|
| data-pk-title | Заголовок панели |
| data-pk-width | Ширина, по умолчанию `720px` |
| data-pk-selection | `multi` (по умолчанию) или `single` |
| data-pk-columns | JSON колонок `{key,title,width}` |
| data-pk-rows | JSON строк `{id,name,sku,category,cells}` |
| data-pk-selected | JSON выбранных id (или id для `single`) |
| data-pk-search-placeholder | Плейсхолдер поиска |
| data-pk-config | JSON настроек `{title,columns,rows,selected,labels,actions,...}` |
| data-pk-open | Открыть панель сразу |


## API и события

- <code>PickerPanel.render / mount / update(host, config, slots)</code>;
- <code>open(host)</code>, <code>close(host, reason)</code>, <code>isOpen(host)</code>, <code>getSelected(host)</code>, <code>getSelectedRows(host)</code>, <code>setSelected(host, ids)</code>, <code>setRows(host, rows)</code>, <code>setSearch(host, query)</code>, <code>getConfig(host)</code>.

- <code>picker-change</code> — <code>{selectedIds,selectedRows}</code>; <code>picker-search</code> — <code>{query,visibleIds}</code>; <code>picker-apply</code> — <code>{selectedIds,selectedRows}</code>; <code>picker-cancel</code>; <code>picker-close</code> — <code>{reason}</code>.

## Правила

- Не собирай панель выбора вручную из div/input — используй блок.
- Для «Документов» бери `organisms.documents.product-picker` с профилями `products`, `products-dish`, `ingredients`, `services`, `replace-product`.
- Строки таблицы — классы Table_DS; свои таблицы внутри панели не рисуй.
