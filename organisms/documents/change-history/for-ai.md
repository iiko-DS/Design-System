# Change History · Документы — выжимка для сборки прототипов

Продуктовая история изменений «Документов» (DSBlocks id `organisms.documents.change-history`, база — `organisms.base.change-history`). Живой образец — [`demo.html`](demo.html).

## Быстрый старт

1. Подключи блок: `<script src="…/connect.js" data-app="documents" data-blocks="organisms.documents.change-history" defer></script>`.
2. Поставь пустой хост: `<div data-ds-block="organisms.documents.change-history" data-doc-history="document"></div>`.
3. Передай строки: `DocumentsChangeHistory.apply(host, {profile:"document", history:[{date,action,responsible}]})` или `data-doc-rows`.
4. Клик по строке — событие `documents-history-row-click`.

## Параметры хоста

| Атрибут | Значение |
|---|---|
| data-doc-history | Профиль: `document` или `card` |
| data-doc-rows | JSON строк `{date,action,responsible}` (или `datetime,event,user`) |
| data-doc-config | JSON переопределений `{profile,rows,title,columns,emptyText}` |
| data-ch-hide-title | Скрыть заголовок |
| data-ch-title | Переопределить заголовок |


## API и события

- <code>DocumentsChangeHistory.resolve(input)</code>;
- <code>apply(root, input)</code>, <code>applyAll(scope)</code>, <code>setRows(root, rows)</code>, <code>getRows(root)</code>, <code>getConfig(root)</code>.

- <code>documents-history-row-click</code> — <code>{row,index,id,profile}</code>.

## Правила

- Не придумывай свои колонки — используй «Дата / Действие / Ответственный» из профиля.
- Не рисуй таблицу вручную — блок строит её на классах Table_DS.
