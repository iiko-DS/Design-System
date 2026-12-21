# organisms.base.picker-panel — базовый организм DSBlocks

Базовый организм <code>organisms.base.picker-panel</code> — правая панель выбора записей из таблицы: Search ДС, таблица с Checkbox ДС (мультивыбор или одиночный выбор, «выбрать все»), пустое состояние, действия «Отменить» / «Добавить».

Единственный источник HTML, CSS и поведения: `organisms/base/picker-panel/`. Продуктовые профили задают правила `config.js` — пример: [`organisms.documents.product-picker`](../../documents/product-picker/readme.md).

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="organisms.base.picker-panel" defer></script>

<div data-ds-block="organisms.base.picker-panel"
     data-pk-title="Выберите элементы" data-pk-width="720px"></div>
```

### Параметры хоста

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

## Доступность

- Таблица — <code>role="listbox"</code> (<code>aria-multiselectable</code> для мультивыбора), строки — <code>role="option"</code>/<code>aria-selected</code>; чекбоксы с <code>aria-label</code>.
- Поиск — настоящий <code>&lt;input&gt;</code> с <code>aria-label</code>; Enter/Space переключают строку; Esc закрывает панель.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
