# organisms.documents.change-history — продуктовая конфигурация «Документы»

Продуктовая история изменений «Документов»: колонки «Дата», «Действие», «Ответственный», пустое состояние и событие клика по строке.

База — [`organisms.base.change-history`](../../base/change-history/readme.md). Продукт задаёт правила в `config.js` (профили `document` и `card`) и адаптер.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="organisms.documents.change-history" defer></script>

<div data-ds-block="organisms.documents.change-history"
     data-doc-history="document"
     data-doc-rows='[{"date":"20.12.2026 12:40","action":"Документ создан","responsible":"Иванов И."}]'></div>
```

### Параметры хоста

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

## Доступность

- Наследует доступность базовой таблицы: строки с tabindex и Enter/Space, заголовок таблицы.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
