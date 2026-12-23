# Requisites · Документы — выжимка для сборки прототипов

Продуктовые реквизиты «Документов» (DSBlocks id `organisms.documents.requisites`, база — `organisms.base.requisites`): 12 профилей типов документов, поля уже соответствуют Figma. Живой образец — [`demo.html`](demo.html).

## Быстрый старт

1. Подключи блок: `<script src="…/connect.js" data-app="documents" data-blocks="organisms.documents.requisites" defer></script>`.
2. Поставь хост с профилем: `<div data-ds-block="organisms.documents.requisites" data-doc-requisites="purchase-invoice"></div>`.
3. Передай опции и значения: `DocumentsRequisites.apply(host, {profile:"write-off-act", options:{warehouses:[...], accounts:[...]}, values:{number:"000-321"}, readonly:false})`.
4. Слушай `documents-requisites-action` (например, `download-pdf`) и `documents-requisites-change`; значения для сохранения — `DocumentsRequisites.getValues(host)`.

## Параметры хоста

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

## Правила

- Не придумывай поля заново: бери профиль типа документа из списка — названия полей и секции уже из Figma.
- Не копируй HTML полей — база строит форму сама.
- Для акта списания действие «Скачать PDF» уже в профиле `write-off-act`.
- Неизвестный профиль возвращает `needsClarification` — сообщи об этом пользователю, не подменяй молча.
