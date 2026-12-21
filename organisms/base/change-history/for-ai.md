# Change History — выжимка для сборки прототипов

Базовый организм ДС (DSBlocks id `organisms.base.change-history`): таблица истории изменений на классах Table_DS. Живой образец — [`demo.html`](demo.html). Для «Документов» — `organisms.documents.change-history`.

## Быстрый старт

1. Подключи блок: `<script src="…/connect.js" data-app="documents" data-blocks="organisms.base.change-history" defer></script>`.
2. Поставь пустой хост: `<div data-ds-block="organisms.base.change-history" data-ch-title="История изменений"></div>`.
3. Передай строки: `ChangeHistory.render(host, {columns:[...], rows:[{date,action,responsible}]})` или `data-ch-rows`.
4. Слушай `change-history-row-click`; строки можно менять через `ChangeHistory.setRows(host, rows)`.

## Параметры хоста

| Атрибут | Значение |
|---|---|
| data-ch-title | Заголовок (по умолчанию «История изменений») |
| data-ch-hide-title | Скрыть заголовок |
| data-ch-columns | JSON колонок `{key,title,width}` |
| data-ch-rows | JSON строк `{date,action,responsible}` или `{cells:[...]}` |
| data-ch-config | JSON настроек `{title,columns,rows,emptyText,clickableRows}` |
| data-ch-slot (на дочерних) | Слоты `before`, `after` |


## API и события

- <code>ChangeHistory.render / mount / update(host, config, slots)</code>;
- <code>setRows(host, rows)</code>, <code>getRows(host)</code>, <code>getConfig(host)</code>.

- <code>change-history-row-click</code> — <code>{row,index,id,blockId}</code>; <code>change-history-rendered</code>.

## Правила

- Не рисуй таблицу истории вручную — используй блок (классы Table_DS внутри).
- Для «Документов» бери `organisms.documents.change-history`.
- Пустое состояние — встроенное; не добавляй свой текст.
