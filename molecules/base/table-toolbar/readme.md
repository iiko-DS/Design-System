# table-toolbar — базовая молекула DSBlocks

Панель управления таблицей: строка над таблицей с заголовком, слотами (фильтры, чипсы, действия)
и двумя режимами — `default` и `selection` (массовые действия над выбранными строками).
Один блок вместо двух («шапка таблицы» + «панель групповых действий») — решение 20.12.2026,
[`docs/blocks-architecture.md`](../../../docs/blocks-architecture.md), раздел 12.

Единственный источник HTML, CSS и поведения: `molecules/base/table-toolbar/`.
Продуктовые разновидности задают только правила (`config.js` + тонкий адаптер) и не копируют
разметку/стили/поведение базы. Пример — [`molecules/documents/table-toolbar`](../../documents/table-toolbar/readme.md).

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="molecules.base.table-toolbar" defer></script>

<div data-ds-block="molecules.base.table-toolbar"
     data-tt-title="Заголовок таблицы"
     data-tt-selection-label="Выбрано: {n}">
  <span data-tt-slot="filters">…фильтры страницы…</span>
  <span data-tt-slot="chips">…чипсы применённых фильтров…</span>
</div>
```

Хост — пустой контейнер: `TableToolbar.render(host, config, slots)` строит внутри `.tha__left`
и `.tha__right`, добавляет корню класс `tha` и `data-tt-rendered="1"`. Внутреннюю разметку
`.tha` на странице не копируем. Слоты `[data-tt-slot]` можно задать дочерними узлами хоста
(база переносит их в нужное место и сохраняет между перерисовками) или через `config.slots`.

## Параметры хоста

| Атрибут | Значение |
|---|---|
| `data-tt-title` | Заголовок (по умолчанию из `settings.title`) |
| `data-tt-mode` | `default` или `selection` |
| `data-tt-count` | Число выбранных строк (включает режим `selection`, если `autoMode` не выключен) |
| `data-tt-selection-label` | Шаблон подписи выбранного, `{n}` — число (по умолчанию «Выбрано: {n}») |
| `data-tt-clear-label` | Доступное имя кнопки очистки (по умолчанию «Очистить выбор») |
| `data-tt-title="off"` и т. п. | Выключить часть: `title`, `after`, `filters`, `chips`, `selection`, `actions` |
| `data-tt-config` | JSON с переопределением настроек (`actions`, `primaryAction`, `slots`, `ids`) |

## Settings → Slots → Hooks

- **Settings (`config`)**: `title`, `parts`, `mode`, `selectedCount`, `selectionLabel`, `clearLabel`,
  `clearIcon`, `actions` (массив кнопок), `primaryAction` (`key`, `label`, `countTemplate`, `style`,
  `icon`, `showInDefault`, `allowEmpty`, `forceDisabled`), `autoMode`, `autoReset`, `ids` (для
  совместимости существующих страниц), `slots`, `hooks`.
- **Slots**: `afterTitle` (сразу после заголовка, с автоматическим разделителем при наличии тумблера),
  `filters` (быстрые фильтры), `chips` (применённые фильтры), `selectionLeft` (дополнительно к
  «Выбрано: N» в режиме выделения), `actions` (свои кнопки справа). Слот задаётся как
  `config.slots = { filters: node|html }` или дочерним узлом хоста с `data-tt-slot="filters"`.
- **Hooks**: `config.hooks.onAction(detail, host)`, `config.hooks.onClearSelection(detail, host)`.
- Всегда доступны события (bubbles): `table-toolbar-action` (`{action,label,kind,blockId,config,state}`),
  `table-toolbar-clear-selection` (`{count,blockId,config,state}`), `table-toolbar-state`
  (`{mode,selectedCount,blockId}`), `table-toolbar-rendered`.

## API

- `TableToolbar.render(host, config?, slots?)` / `mount` / `update` — построить/перестроить полосу.
- `TableToolbar.setMode(host, 'default' | 'selection')` — переключить режим.
- `TableToolbar.setSelectedCount(host, n)` — обновить счётчик (и режим, если `autoMode !== false`).
- `TableToolbar.setTitle(host, text)` — обновить заголовок.
- `TableToolbar.setState(host, {mode, selectedCount, title})` / `TableToolbar.getState(host)`.

## Режимы

- **default** — видны заголовок, слот `afterTitle`, фильтры и чипсы; группа выделения скрыта;
  основное действие скрыто, если у `primaryAction` не задано `showInDefault: true`.
- **selection** (`tha--selection`) — заголовок, фильтры и чипсы скрыты; слева группа `.tha__sel`
  («Выбрано: N», необязательный `selectionLeft`, крестик очистки), справа — действия и основное
  действие со счётчиком (`Провести: N`); при `selectedCount === 0` основное действие недоступно.

## Поведение и доступность

- Кнопки — настоящие `<button type="button">`; иконки — Material Icons ДС или SVG базы.
- Крестик очистки — текстовая кнопка без плашки с `aria-label`/`title`; Enter/пробел работают
  нативно, фокус виден рамкой 2 px акцентным цветом.
- Клик по основному действию/действию отправляет событие с `action` и `label`; очистка отправляет
  `table-toolbar-clear-selection` и (по умолчанию, `autoReset !== false`) сбрасывает счётчик в 0.
- `prefers-reduced-motion` отключает переходы.

## Файлы

`manifest.js`, `table-toolbar.css`, `table-toolbar.js`, `demo.html`, `preview.html` (гайд),
`for-ai.md`, `readme.md`, `layouts.js`.

## Где применяется

- «Документы»: журнал (фильтры + выделение + «Провести: N») и таблицы карточки
  («Товары», «Услуги», «Продукты», «Ингредиенты») — [`molecules/documents/table-toolbar`](../../documents/table-toolbar/readme.md).
- Легаси-организм `organisms/app-table-header-actions` остаётся для существующих страниц до их миграции.
