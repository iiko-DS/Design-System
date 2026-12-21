# organisms.base.change-history — базовый организм DSBlocks

Базовый организм <code>organisms.base.change-history</code> — таблица истории изменений: заголовок, колонки Дата / Действие / Ответственный на классах Table_DS, пустое состояние и клик по строке.

Единственный источник HTML, CSS и поведения: `organisms/base/change-history/`. Продуктовые колонки и данные — в [`organisms.documents.change-history`](../../documents/change-history/readme.md).

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="organisms.base.change-history" defer></script>

<div data-ds-block="organisms.base.change-history"
     data-ch-title="История изменений"
     data-ch-rows='[{"date":"20.12.2026 12:40","action":"Документ создан","responsible":"Иванов И."}]'></div>
```

### Параметры хоста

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

## Доступность

- Строки с <code>tabindex="0"</code> при <code>clickableRows</code>; Enter/Space вызывают клик; текст обрезается с многоточием без обрезки данных.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
