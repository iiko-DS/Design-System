# organisms.base.filter-panel — базовый организм DSBlocks

Базовый организм <code>organisms.base.filter-panel</code> — правая панель фильтров на базе <code>organisms.base.right-panel</code>: поля Select (одиночный и множественный выбор) и Input, «Сбросить фильтры», действия «Отмена» / «Применить».

Единственный источник HTML, CSS и поведения: `organisms/base/filter-panel/`. Продуктовые наборы полей задают правила `config.js` — пример: [`organisms.documents.filter-panel`](../../documents/filter-panel/readme.md).

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="organisms.base.filter-panel" defer></script>

<div data-ds-block="organisms.base.filter-panel"
     data-fp-title="Фильтры" data-fp-width="500px"></div>
```

### Параметры хоста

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

## Возможности полей

- `clearable: true` — крестик сброса значения в поле (в группе иконок слева от стрелки; виден с выбранным значением).
- `selectAll: true` — в мультиселекте пункт «Все» + Divider (отмечает/снимает все значения).
- Подпись поля — у заполненного, открытого или поля в фокусе; значение мультиселекта: одно — подпись, несколько — «Выбрано: N».

## Доступность

- Панель — <code>role="dialog"</code>; поля — <code>role="combobox"</code> с <code>aria-expanded</code> и списки <code>role="listbox"</code>/<code>option</code>, мультивыбор — с <code>aria-multiselectable</code>.
- Клавиатура: Enter/Space открывают список, Esc закрывает; фокус виден акцентной рамкой.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
