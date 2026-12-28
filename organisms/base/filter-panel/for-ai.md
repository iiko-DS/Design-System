# Filter Panel — выжимка для сборки прототипов

Базовый организм ДС (DSBlocks id `organisms.base.filter-panel`, база — `organisms.base.right-panel`): панель фильтров с полями Select/Input, сбросом и применением. Живой образец — [`demo.html`](demo.html). Для «Документов» используй `organisms.documents.filter-panel`.

## Быстрый старт

1. Подключи блок: `<script src="…/connect.js" data-app="documents" data-blocks="organisms.base.filter-panel" defer></script>`.
2. Поставь пустой хост в позиционированном контейнере: `<div data-ds-block="organisms.base.filter-panel" data-fp-title="Фильтры"></div>`.
3. Поля и значения передай через `FilterPanel.render(host, {fields:[{id:"type",type:"multiselect",label:"Тип",options:[...]}], values:{}})` или атрибуты `data-fp-fields` / `data-fp-values`.
4. Открывай `FilterPanel.open(host)`; применяй значения по событию `filter-panel-apply` (`e.detail.values`) или `FilterPanel.getValues(host)`.

## Параметры хоста

| Атрибут | Значение |
|---|---|
| data-fp-title | Заголовок панели (по умолчанию «Фильтры») |
| data-fp-width | Ширина панели, по умолчанию `500px` |
| data-fp-fields | JSON массива полей `{id,type,label,placeholder,options,multiple}` |
| data-fp-values | JSON значений `{fieldId: value}` |
| data-fp-config | JSON настроек `{title,fields,values,labels,actions,parts,hooks}` |
| data-fp-open | Открыть панель сразу |
| data-fp-fixed | Фиксировать к окну |


## API и события

- <code>FilterPanel.render / mount / update(host, config, slots)</code>;
- <code>open(host)</code>, <code>close(host, reason)</code>, <code>isOpen(host)</code>, <code>getValues(host)</code>, <code>getDraft(host)</code>, <code>setValues(host, values)</code>, <code>reset(host)</code>, <code>getConfig(host)</code>.

- <code>filter-panel-apply</code> — <code>{values,blockId}</code>; <code>filter-panel-reset</code>; <code>filter-panel-cancel</code>; <code>filter-panel-change</code> — <code>{id,value,values}</code>; <code>filter-panel-open</code>; <code>filter-panel-close</code> — <code>{reason}</code>.

## Правила

- Не копируй разметку `.fp` и поля Select/Input — используй блок.
- Для «Документов» бери `organisms.documents.filter-panel` (профили `journal` / `journal-short`, поля «Тип документа», «Статус», «Поставщик», «Получатель»).
- Значения полей и опции передавай данными; подписи кнопок по умолчанию — «Сбросить фильтры», «Отмена», «Применить».

## Возможности полей (настройки `render`)

| Настройка | Что даёт |
|---|---|
| `clearable: true` | крестик сброса значения в поле (группа иконок слева от стрелки); виден, когда значение выбрано |
| `selectAll: true` | в мультиселекте сверху пункт «Все» + Divider; клик отмечает/снимает все значения |

- Подпись поля Select видна, только когда поле заполнено, в фокусе или список открыт (`is-focused` / `aria-expanded="true"`); у открытого пустого поля плейсхолдер скрыт.
- Значение мультиселекта в поле: одно — подпись значения, несколько — «Выбрано: N».
- Клавиатура: Enter/Space/ArrowDown открывают список, стрелки/Home/End водят по пунктам, Esc закрывает список.
