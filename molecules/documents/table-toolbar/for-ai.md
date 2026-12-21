# Table Toolbar — продуктовая конфигурация «Документы» (выжимка для AI)

Продуктовая молекула DSBlocks `molecules.documents.table-toolbar` (папка
`molecules/documents/table-toolbar/`). База — `molecules.base.table-toolbar` (приходит по `parent`).
HTML/CSS/поведение базы не копируй; правила «Документов» — в `config.js`
(`window.DocumentsTableToolbarConfig`), адаптер — `table-toolbar.js`. Полное описание —
[readme.md](readme.md).

## Как выбрать профиль

| Профиль | Экран | Что на полосе |
|---|---|---|
| `journal` | Список документов | «Фильтры:» + слоты `filters`/`chips`; при выборе строк — `selection`: «Выбрано: N» + «Провести: N» |
| `goods` | Карточка, «Товары» | «Товары» + «Добавить товар» |
| `services` | Карточка, «Услуги» | «Услуги» + «Добавить услугу» |
| `products` | Акт разбора/переработки | «Продукты» + «Заменить продукт» |
| `ingredients` | Акт разбора/переработки | «Ингредиенты» + «Добавить продукты» |
| `table` | Нейтральная таблица | «Позиции» без действий |

## Подключение и разметка

```html
<script src="../../../connect.js" data-app="documents"
        data-blocks="molecules.documents.table-toolbar" defer></script>

<div id="tblBar" data-ds-block="molecules.documents.table-toolbar"
     data-doc-toolbar="journal" data-doc-mode="default" data-doc-count="0">
  <span data-tt-slot="filters" id="filterFields"></span>
  <span data-tt-slot="chips" id="activeFilterChips"></span>
</div>
```

- Хост пустой (кроме слотов `[data-tt-slot]`): `.tha`, `.tha__left/right`, кнопки, счётчик и
  крестик строит `TableToolbar.render`.
- Атрибуты: `data-doc-toolbar`, `data-doc-mode` (`default|selection`), `data-doc-count`,
  `data-doc-title`, `data-doc-config` (JSON).
- Слоты: `filters`, `chips`, `actions`, `afterTitle`, `selectionLeft`.

## API и события

- `DocumentsTableToolbar.apply(root, {profile, mode, count, title, parts, actions, primaryAction, ids, selectionLabel, clearLabel})`
  — отрисовать/обновить. `actions` задаёт собственный массив действий (каждое: `key`/`action`, `label`, `style`,
  `elId`, `disabled`, `title`), `primaryAction` — параметры основного действия со счётчиком, `ids` — id узлов
  для совместимости со страницей; `profile` задаёт значения по умолчанию.
- `DocumentsTableToolbar.setMode(root, mode)`, `.setSelectedCount(root, n)`, `.setState`, `.getState`.
- `DocumentsTableToolbar.resolve({profile, ...})` → конфиг базы.
- События на хосте: `documents-toolbar-action` (`detail.action/label/kind/state/profile`),
  `documents-toolbar-clear-selection` (`detail.count/state`).
- Профиль `journal` для совместимости с `documents.html` задаёт id: `tblBar`, `listTitle`,
  `filterFields`, `activeFilterChips`, `selInfo`, `selCount`, `btnClearSel`, `btnPost`.

## Демо и гайд

- [`demo.html`](demo.html) — профили, режимы, счётчик, лог событий.
- [`preview.html`](preview.html) — гайд.
- Реальная страница — `ProtoApp-Draft/Склад/Документы/documents.html`.
