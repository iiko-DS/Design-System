# organisms.documents.requisites — продуктовая конфигурация «Документы»

Продуктовые реквизиты документов: 12 профилей по типам документов из Figma с секциями «Основная информация» и «Дополнительные данные», обязательными полями, ссылками и действием «Скачать PDF».

База — [`organisms.base.requisites`](../../base/requisites/readme.md). Продукт хранит только профили в `config.js` (поля из макетов) и адаптер.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="organisms.documents.requisites" defer></script>

<div data-ds-block="organisms.documents.requisites"
     data-doc-requisites="purchase-invoice"
     data-doc-options='{"suppliers":["ООО «Поставщик»"],"warehouses":["Склад ресторана"]}'></div>
```

### Параметры хоста

| Атрибут | Значение |
|---|---|
| data-doc-requisites | Профиль типа документа (см. список выше) |
| data-doc-options | JSON опций select-полей по ключам: `suppliers`, `warehouses`, `accounts`, `concepts`, `customers`, `customerTypes`, `counterparties`, `counterpartyTypes`, `purchaseInvoices`, `postingModes` |
| data-doc-values | JSON значений по id поля |
| data-doc-config | JSON переопределений `{profile,values,options,readonly,flat,actions}` |
| data-doc-readonly | Режим только чтения |

## API и события

- <code>DocumentsRequisites.resolve(input)</code> — поля и действия по профилю;
- <code>apply(root, input)</code>, <code>applyAll(scope)</code>, <code>getValues(root)</code>, <code>setValues(root, values)</code>, <code>getField(root, id)</code>, <code>setField(root, id, value)</code>, <code>setReadonly(root, flag)</code>, <code>getConfig(root)</code>.

- <code>documents-requisites-change</code> — <code>{profile,id,value,values}</code>; <code>documents-requisites-action</code> — <code>{profile,action,label,field,value}</code> (например, `download-pdf` или `link`).

## Доступность

- Наследует доступность базовой формы: label/for, aria-required, combobox/listbox, кнопки действий и ссылок.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
