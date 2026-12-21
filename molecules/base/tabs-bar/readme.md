# molecules.base.tabs-bar — базовая молекула DSBlocks

Базовая молекула <code>molecules.base.tabs-bar</code> — строка вкладок на компоненте Tabs ДС: активная вкладка, счётчики, роли <code>tablist</code>/<code>tab</code> и клавиатурная навигация.

Единственный источник HTML, CSS и поведения: `molecules/base/tabs-bar/`. Продуктовые разновидности задают наборы вкладок правилами `config.js` и не копируют разметку — пример: [`molecules.documents.tabs-bar`](../../documents/tabs-bar/readme.md).

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="molecules.base.tabs-bar" defer></script>

<div data-ds-block="molecules.base.tabs-bar"
     data-tb-items='[{"id":"all","label":"Все","count":12},{"id":"draft","label":"Черновики","count":3}]'
     data-tb-active="all"
     data-tb-label="Документы"></div>
```

### Параметры хоста

| Атрибут | Значение |
|---|---|
| data-tb-items | JSON массива вкладок `{id,label,count,disabled}` |
| data-tb-active | id активной вкладки |
| data-tb-label | aria-label списка вкладок |
| data-tb-level | `1` или `2` (уровень вкладок) |
| data-tb-counters | `on` / `off` — показывать ли счётчики |
| data-tb-config | JSON настроек (альтернатива атрибутам) |

## API и события

- <code>TabsBar.render / mount / update(host, config)</code> — построить строку вкладок;
- <code>setActive(host, id)</code>, <code>setItems(host, items)</code>, <code>setCount(host, id, n)</code>, <code>getActive(host)</code>, <code>getItems(host)</code>.

- <code>tabs-bar-change</code> — <code>{id,label,index,item,blockId}</code> (bubbles).

## Доступность

- Роли <code>role="tablist"</code> / <code>role="tab"</code>, <code>aria-selected</code>, <code>aria-label</code> на списке.
- Клавиатура: <code>ArrowLeft</code>/<code>ArrowRight</code>/<code>Home</code>/<code>End</code>, <code>Enter</code>/<code>Space</code>; фокус виден акцентной рамкой. Обработка стрелок — в capture-фазе, чтобы <code>preventDefault()</code> отменял глобальные обработчики страницы/ревью.
- Пункт вкладки может задавать <code>elId</code> (или <code>domId</code>) — id DOM-кнопки для совместимости с логикой страницы; семантический id остаётся в <code>data-tb-id</code>.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
