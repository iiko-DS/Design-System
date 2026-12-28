# Table Toolbar — продуктовая конфигурация «Документы» (выжимка для AI)

Продуктовая молекула DSBlocks `molecules.documents.table-toolbar` (папка
`molecules/documents/table-toolbar/`). База — `molecules.base.table-toolbar` (приходит по `parent`).
HTML/CSS/поведение базы не копируй; правила «Документов» — в `config.js`
(`window.DocumentsTableToolbarConfig`), адаптер — `table-toolbar.js`. Полное описание —
[readme.md](readme.md).

## ⛔ ЗАКОН: полоса только с действиями

**Table action header не вставляем, если у таблицы нет действий** (заказчик, 28.12.2026: «Table action
header мы не вставляем, если у нас нет никаких действий… У нас нет никаких действий с таблицей, поэтому
мы table header action не вставляем — это правило. Нам не зачем его вставлять, просто описать название
„Продукты“ нам не надо. Вставляем только тогда, когда у таблицы есть какие-то действия»).

- Нет действий/фильтров/выбора/слотов — **блока нет вообще** (ни полосы, ни одного заголовка с названием
  таблицы). Заголовок «Продукты», «Товары», «Позиции» без действий полосу не рисует.
- Правило зашито в молекулу: `resolve()` считает `empty`, и адаптер при `empty` не рендерит полосу
  (`root.hidden = true`, содержимое очищается). Странице ничего делать не нужно — но и хост в разметке
  заводить незачем, если действий у таблицы не будет.
- Пример: карточка проведённого документа, вкладка «Продукты» — только чтение, действий нет → полосы
  «Продукты» нет, сразу таблица.

## Как выбрать профиль

| Профиль | Экран | Что на полосе |
|---|---|---|
| `journal` | Список документов | «Фильтры:» + слоты `filters`/`chips`; при выборе строк — `selection`: «Выбрано: N» + «Провести: N» |
| `goods` | Карточка, «Товары» | «Товары» + «+ Товар» |
| `services` | Карточка, «Услуги» | «Услуги» + «+ Услуга» |
| `products` | Акт разбора/переработки | «Продукты» + «Заменить продукт» |
| `ingredients` | Акт разбора/переработки | «Ингредиенты» + «+ Продукт» |
| `postings` | Проводки по счёту | «Счёт:» + слот `filters` (Select XS выбора счёта) + «Добавить» (меню «Начальный баланс» / «Ручная проводка»; без права — `actionKeys: []`) |
| `accounts` | Счета и проводки | «Счета и проводки» + слот `afterTitle` (Divider + «Показывать удалённые») |
| `table` | Нейтральная таблица | без действий → **полосы нет** (см. закон выше) |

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
