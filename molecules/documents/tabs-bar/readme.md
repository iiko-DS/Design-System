# molecules.documents.tabs-bar — продуктовая конфигурация «Документы»

Продуктовая разновидность <code>molecules.documents.tabs-bar</code> — готовые наборы вкладок «Документов»: журнал, распределение, карточка и карточка с продуктами.

База — [`molecules.base.tabs-bar`](../../base/tabs-bar/readme.md); продукт хранит только правила в `config.js` и тонкий адаптер, не дублируя HTML/CSS/поведение.

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="molecules.documents.tabs-bar" defer></script>

<div data-ds-block="molecules.documents.tabs-bar"
     data-doc-tabs="journal"
     data-doc-counts='{"active":11,"inactive":7,"deleted":2}'
     data-doc-active="active"></div>
```

### Параметры хоста

| Атрибут | Значение |
|---|---|
| data-doc-tabs | Профиль: `journal`, `journal-distribution`, `card`, `card-products` |
| data-doc-counts | JSON счётчиков по id вкладки |
| data-doc-active | id активной вкладки |
| data-doc-config | JSON переопределений `{profile,active,counts,items}` |
| data-tb-* | Пробрасываются в базовый Tabs Bar |

## API и события

- <code>DocumentsTabsBar.resolve(input)</code> — вычислить настройки по профилю;
- <code>apply(root, input)</code>, <code>applyAll(scope)</code>, <code>setActive(root, id)</code>, <code>setCount(root, id, n)</code>.

- <code>documents-tabs-change</code> — <code>{id,label,index,item,profile,blockId}</code>.

## Доступность

- Наследует доступность базы: роли <code>tablist</code>/<code>tab</code>, <code>aria-selected</code>, клавиатура стрелками, Home/End.

## Ссылки

- Демостенд: [`demo.html`](demo.html)
- Гайд: [`preview.html`](preview.html)
- Выжимка для ИИ: [`for-ai.md`](for-ai.md)
- Архитектура DSBlocks: [`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12
- Механизм DSBlocks: [`docs/ds-blocks.md`](../../../docs/ds-blocks.md)
