# Tabs Bar · Документы — выжимка для сборки прототипов

Продуктовая разновидность «Документов» (DSBlocks id `molecules.documents.tabs-bar`, база — `molecules.base.tabs-bar`). Профили: `journal`, `journal-distribution`, `card`, `card-products`. Живой образец — [`demo.html`](demo.html).

## Быстрый старт

1. Подключи блок: `<script src="…/connect.js" data-app="documents" data-blocks="molecules.documents.tabs-bar" defer></script>`.
2. Поставь пустой хост с профилем: `<div data-ds-block="molecules.documents.tabs-bar" data-doc-tabs="journal"></div>`.
3. Счётчики и активную вкладку задай атрибутами `data-doc-counts='{"active":11}'`, `data-doc-active="active"` или через `DocumentsTabsBar.apply(host, {profile:"journal", counts:{...}, active:"active"})`.
4. Слушай `documents-tabs-change` и обновляй таблицу/раздел; счётчики обновляй через `DocumentsTabsBar.setCount(host, id, n)`.

## Параметры хоста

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

## Правила

- Не копируй HTML/CSS/JS базового Tabs Bar — используй эту продуктовую конфигурацию.
- Профили: журнал — `journal` или `journal-distribution` (если нужен признак распределения), карточка — `card`, акты переработки/разбора — `card-products`.
- Названия вкладок из Figma уже зашиты в профилях — не придумывай свои.
