# organisms.base.requisites — базовый организм DSBlocks

Базовый организм <code>organisms.base.requisites</code> — форма реквизитов документа: секции («Основная информация», «Дополнительные данные»), сетка в 2 колонки, поля Input/Select/Date/Textarea/Checkbox/ссылка, обязательные поля, режим только чтения и действия.

Единственный источник HTML, CSS и поведения: `organisms/base/requisites/`. Продуктовые наборы полей по типам документов — в [`organisms.documents.requisites`](../../documents/requisites/readme.md).

Шапка секции (заголовок + действия, «Title actions table» Figma) — общий компонент [`molecules.base.table-toolbar`](../../../molecules/base/table-toolbar/readme.md): подключается зависимостью (`deps`), `actionsPlacement: 'top'` отдаёт действия секции в её полосу; без компонента — фолбэк на `h3`.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="organisms.base.requisites" defer></script>

<div data-ds-block="organisms.base.requisites"
     data-rq-sections='[{"key":"main","title":"Основная информация","fields":[{"id":"date","type":"date","label":"Дата"}]}]'></div>
```

### Параметры хоста

| Атрибут | Значение |
|---|---|
| data-rq-sections | JSON секций `{key,title,fields:[{id,type,label,value,options,required,readonly,span,hint,linkText}]}` |
| data-rq-config | JSON настроек `{sections,actions,columns,readonly,flat,hooks}` |
| data-rq-values | JSON значений по id поля |
| data-rq-actions | JSON действий `{key,label,icon,style,size}` |
| data-rq-columns | `1` или `2` колонки (по умолчанию 2) |
| data-rq-flat | Плоский вид: секции без рамки, тени и фона (`.rq--flat`) |
| data-rq-readonly | Режим только чтения |
| data-rq-slot (на дочерних) | Слоты `before`, `after`, `actions` |

## API и события

- <code>Requisites.render / mount / update(host, config, slots)</code>;
- <code>getValues(host)</code>, <code>setValues(host, values)</code>, <code>getField(host, id)</code>, <code>setField(host, id, value)</code>, <code>setReadonly(host, flag)</code>, <code>getConfig(host)</code>.

- <code>requisites-change</code> — <code>{id,value,values,blockId}</code>; <code>requisites-action</code> — <code>{action,label,field,value,blockId}</code>; <code>requisites-rendered</code>.

## Доступность

- Настоящие <code>&lt;input&gt;</code>/<code>&lt;textarea&gt;</code> с <code>&lt;label for&gt;</code>, <code>aria-required</code>, <code>aria-readonly</code>; select — combobox/listbox с <code>aria-expanded</code>.
- Ссылки и действия — <code>&lt;button type="button"&gt;</code>; Enter/Space работают; фокус виден акцентной рамкой.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
