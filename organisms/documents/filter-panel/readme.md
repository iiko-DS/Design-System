# organisms.documents.filter-panel — продуктовая конфигурация «Документы»

Продуктовая панель фильтров «Документов»: «Тип документа», «Статус», «Поставщик», «Получатель» (мультивыбор), «Сбросить фильтры», «Отмена» / «Применить».

База — [`organisms.base.filter-panel`](../../base/filter-panel/readme.md). Продукт хранит только правила в `config.js` (профили и поля) и адаптер, не копируя разметку.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="organisms.documents.filter-panel" defer></script>

<div data-ds-block="organisms.documents.filter-panel"
     data-doc-filters="journal"
     data-doc-options='{"documentType":["Приходная накладная","Акт списания"],"status":["Черновик","Проведён"]}'></div>
```

### Параметры хоста

| Атрибут | Значение |
|---|---|
| data-doc-filters | Профиль: `journal` (3 поля из макета), `journal-extended` (4 поля с получателем), `journal-short` (алиас `journal`) |
| data-doc-options | JSON опций по id поля: `documentType`, `status`, `supplier`, `recipient` |
| data-doc-values | JSON выбранных значений |
| data-doc-config | JSON переопределений `{profile,title,fields,values,labels}` |
| data-fp-open | Открыть панель сразу |

## API и события

- <code>DocumentsFilterPanel.resolve(input)</code> — вычислить поля по профилю;
- <code>apply(root, input)</code>, <code>applyAll(scope)</code>, <code>open(root)</code>, <code>close(root)</code>, <code>getValues(root)</code>, <code>setValues(root, values)</code>, <code>reset(root)</code>.

- <code>documents-filters-apply</code> — <code>{values,profile}</code>; <code>documents-filters-reset</code>; <code>documents-filters-cancel</code>; <code>documents-filters-change</code> — <code>{id,value,values}</code>.

## Доступность

- Наследует доступность базовой панели: combobox/listbox, мультивыбор, Esc, фокус-рамка.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
