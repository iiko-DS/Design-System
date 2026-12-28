# Filter Panel · Документы — выжимка для сборки прототипов

Продуктовая панель фильтров «Документов» (DSBlocks id `organisms.documents.filter-panel`, база — `organisms.base.filter-panel`). Профили `journal` (3 поля из макета), `journal-extended` (+ получатель), `journal-short` (алиас). Живой образец — [`demo.html`](demo.html).

## Быстрый старт

1. Подключи блок: `<script src="…/connect.js" data-app="documents" data-blocks="organisms.documents.filter-panel" defer></script>`.
2. Поставь пустой хост: `<div data-ds-block="organisms.documents.filter-panel" data-doc-filters="journal" data-doc-options='{...}'></div>`.
3. Опции передай данными страницы: `DocumentsFilterPanel.apply(host, {profile:"journal", options:{documentType:[...], status:[...], supplier:[...], recipient:[...]}})`; открой `DocumentsFilterPanel.open(host)`.
4. По `documents-filters-apply` возьми `e.detail.values` и отфильтруй таблицу.

## Параметры хоста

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

## Правила

- Не создавай свою панель фильтров и не копируй Select — используй этот блок.
- Поля и подписи из Figma уже в профилях: «Тип документа», «Статус», «Поставщик», «Получатель»; не переименовывай их.
- В макете «Фильтры» 3 поля — профиль `journal`; если нужен «Получатель» — `journal-extended` (журнал «Документы»: `documents.html`, `documents-mass-post.html`, `documents-search.html`, `documents-accounts-postings.html`, `documents-price-fill.html`, `расходная-накладная.html`).
- Кнопки: «Сбросить фильтры» (крестик красный, видна всегда), «Отмена», «Применить».
- По умолчанию у профиля включены `clearable` (крестик сброса в поле) и `selectAll` (пункт «Все» + Divider в мультиселекте) — как в панели журнала; список значений полей передавай при каждом открытии (`apply(host, {profile, options, values})`), потому что он строится из данных страницы.
