# Table Toolbar — выжимка для сборки прототипов

Базовая молекула ДС (DSBlocks id `molecules.base.table-toolbar`): полоса управления таблицей в двух
режимах — `default` и `selection`. Живой образец — [`demo.html`](demo.html); полное описание —
[`readme.md`](readme.md); механизм — [`docs/ds-blocks.md`](../../../docs/ds-blocks.md).
Для «Документов» используй продуктовую разновидность `molecules.documents.table-toolbar`
([её выжимка](../../documents/table-toolbar/for-ai.md)), а не базу напрямую.

## Быстрый старт

1. Подключи ДС и блок: `<script src="…/connect.js" data-app="documents" data-blocks="molecules.base.table-toolbar" defer></script>`.
2. Поставь пустой хост: `<div data-ds-block="molecules.base.table-toolbar" data-tt-title="Товары"></div>`.
   Внутреннюю разметку `.tha` не копируй.
3. Параметры — атрибутами хоста: `data-tt-title`, `data-tt-mode="default|selection"`,
   `data-tt-count="N"`, `data-tt-selection-label="Выбрано: {n}"`; части выключаются
   `data-tt-title="off"`, `data-tt-after="off"`, `data-tt-filters="off"`, `data-tt-chips="off"`,
   `data-tt-selection="off"`, `data-tt-actions="off"`; сложные настройки — `data-tt-config='{…}'`
   (JSON) или `TableToolbar.render(host, config, slots)`.
4. Слоты: `afterTitle`, `filters`, `chips`, `selectionLeft`, `actions` — дочерними узлами
   `[data-tt-slot="filters"]` или через `config.slots`.
5. События: `table-toolbar-action`, `table-toolbar-clear-selection`, `table-toolbar-state`.
   API: `TableToolbar.setMode/ setSelectedCount / setTitle / setState / getState`.
6. Для продукта не копируй HTML/CSS/JS базы: разновидность с `parent: 'molecules.base.table-toolbar'`,
   правилами в `config.js` и тонким адаптером вызывает `TableToolbar.render` (пример — «Документы»).

## Состав

| Часть | Ключ `parts` | Что это |
|---|---|---|
| Заголовок | `title` | Текст `Body M 16/500`, скрывается в режиме `selection` |
| После заголовка | `after` | Слот `afterTitle` (тумблер/счётчик) + разделитель |
| Фильтры | `filters` | Слот `filters` (Select-фильтры страницы) |
| Чипсы | `chips` | Слот `chips` (применённые фильтры) |
| Выделение | `selection` | `.tha__sel`: «Выбрано: N», `selectionLeft`, крестик очистки |
| Действия | `actions` | Слот `actions` + кнопки из `config.actions` + `primaryAction` |

## Режимы

- `default` — заголовок + слоты + действия; `primaryAction` скрыт, если `showInDefault` не `true`.
- `selection` — заголовок/фильтры/чипсы скрыты; слева «Выбрано: N» + очистка, справа основное
  действие (`Провести: N`); при N = 0 оно `disabled` (если `allowEmpty` не `true`).

## Где смотреть

- [`demo.html`](demo.html) — переключатели режимов, счётчика, лог событий.
- [`preview.html`](preview.html) — гайд.
- Продуктовый пример: [`molecules/documents/table-toolbar/`](../../documents/table-toolbar/for-ai.md).
