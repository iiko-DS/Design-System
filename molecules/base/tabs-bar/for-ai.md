# Tabs Bar — выжимка для сборки прототипов

Базовая молекула ДС (DSBlocks id `molecules.base.tabs-bar`): строка вкладок на Tabs ДС со счётчиками и клавиатурой. Живой образец — [`demo.html`](demo.html); полное описание — [`readme.md`](readme.md). В «Документах» используй `molecules.documents.tabs-bar`.

## Быстрый старт

1. Подключи ДС и блок: `<script src="…/connect.js" data-app="documents" data-blocks="molecules.base.tabs-bar" defer></script>`.
2. Поставь пустой хост: `<div data-ds-block="molecules.base.tabs-bar" data-tb-items='[{"id":"a","label":"Все","count":12}]' data-tb-active="a"></div>`. Внутреннюю разметку `.ds-tabs` не копируй.
3. Вкладки — JSON в `data-tb-items` (`id`, `label`, `count`, `disabled`, при необходимости `elId`/`domId` — DOM id кнопки для совместимости со страницей) или в `data-tb-config`; активная — `data-tb-active`.
4. Слушай `tabs-bar-change` и меняй содержимое страницы; счётчики обновляй через `TabsBar.setCount(host, id, n)`.
5. Клавиатура (`ArrowLeft`/`ArrowRight`/`Home`/`End`) обрабатывается в capture-фазе: `preventDefault()` успевает отменить глобальную навигацию страницы/ревью.

## Параметры хоста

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

## Правила

- Не дублируй HTML/CSS/JS базы в продукте: разновидность с `parent: 'molecules.base.tabs-bar'` и правилами в `config.js`.
- Для «Документов» бери `molecules.documents.tabs-bar` с профилями `journal`, `journal-distribution`, `card`, `card-products`.
- Не используй самодельные кнопки-вкладки — только DS Tabs через блок.
