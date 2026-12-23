# Requisites — выжимка для сборки прототипов

Базовый организм ДС (DSBlocks id `organisms.base.requisites`): форма реквизитов с секциями и полями Input/Select/Date/Textarea/Checkbox/ссылка. Живой образец — [`demo.html`](demo.html). Для «Документов» — `organisms.documents.requisites`.

## Быстрый старт

1. Подключи блок: `<script src="…/connect.js" data-app="documents" data-blocks="organisms.base.requisites" defer></script>`.
2. Поставь пустой хост: `<div data-ds-block="organisms.base.requisites"></div>`.
3. Опиши форму данными: `Requisites.render(host, {sections:[{key:"main",title:"Основная информация",fields:[{id:"date",type:"date",label:"Дата"}]}], actions:[...]})`.
4. Читай значения `Requisites.getValues(host)`; на изменение поля реагируй по `requisites-change`, на кнопки/ссылки — по `requisites-action`.

## Параметры хоста

| Атрибут | Значение |
|---|---|
| data-rq-sections | JSON секций `{key,title,fields:[{id,type,label,value,options,required,readonly,span,hint,linkText}]}` |
| data-rq-config | JSON настроек `{sections,actions,columns,readonly,flat,hooks}` |
| data-rq-values | JSON значений по id поля |
| data-rq-actions | JSON действий `{key,label,icon,style,size}` |
| data-rq-columns | `1` или `2` колонки (по умолчанию 2) |
| data-rq-readonly | Режим только чтения |
| data-rq-flat | Плоский вид: секции без рамки, тени и фона (`.rq--flat`) |
| data-rq-slot (на дочерних) | Слоты `before`, `after`, `actions` |


## API и события

- <code>Requisites.render / mount / update(host, config, slots)</code>;
- <code>getValues(host)</code>, <code>setValues(host, values)</code>, <code>getField(host, id)</code>, <code>setField(host, id, value)</code>, <code>setReadonly(host, flag)</code>, <code>getConfig(host)</code>.

- <code>requisites-change</code> — <code>{id,value,values,blockId}</code>; <code>requisites-action</code> — <code>{action,label,field,value,blockId}</code>; <code>requisites-rendered</code>.

## Правила

- Не копируй вёрстку полей и сетки — используй блок.
- Шапка секции (заголовок + действия) — общий компонент `molecules.base.table-toolbar` (приходит зависимостью блока), не собирай её сам.
- Для типов документов «Документов» бери `organisms.documents.requisites` с готовыми профилями.
- Типы полей: `input`, `select`, `date`, `datetime`, `textarea`, `checkbox`, `link`, `static`; `span: 2` — на две колонки.
