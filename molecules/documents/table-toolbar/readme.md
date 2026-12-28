# table-toolbar — продуктовая конфигурация «Документы»

`molecules.documents.table-toolbar` (папка `molecules/documents/table-toolbar/`). База —
`molecules.base.table-toolbar` (приходит по `parent`). Разметку, CSS и поведение даёт база; здесь
только правила «Документов» (`config.js`) и тонкий адаптер (`table-toolbar.js`).

## ⛔ ЗАКОН: полоса выводится только с действиями

Table action header не вставляем, если у таблицы нет никаких действий (заказчик, 28.12.2026 дословно:
«Table action header мы не вставляем, если у нас нет никаких действий… Нам не зачем его вставлять, просто
описать название „Продукты“ нам не надо. Вставляем только тогда, когда у таблицы есть какие-то действия»).

- Нет действий, фильтров, выбора строк и слотов → **блока нет вообще**: ни полосы, ни заголовка с названием
  таблицы. Карточка проведённого документа, вкладка «Продукты» (только чтение) — полосы «Продукты» нет.
- В молекуле: `config.js` → `resolve()` выставляет `empty`, адаптер `table-toolbar.js` при `empty`
  очищает хост и ставит `hidden` (базовый `.tha[hidden] { display: none !important }`).
- Странице ничего не нужно: даже если хост в разметке остался, без действий он не отрисуется.

## Профили (`config.js`)

| Профиль | Где в «Документах» | Состав |
|---|---|---|
| `journal` | Журнал документов | Заголовок «Фильтры:», слоты `filters` + `chips`, режим `selection`: «Выбрано: N», «Очистить выбор», «Провести: N» |
| `goods` | Карточка, вкладка «Товары» (приходная/расходная и др.) | Заголовок «Товары», действие «+ Товар» |
| `services` | Карточка, вкладка «Услуги» (акты услуг) | Заголовок «Услуги», действие «+ Услуга» |
| `products` | Акт разбора/переработки, таблица «Продукты» | Заголовок «Продукты», действие «Заменить продукт» |
| `ingredients` | Акт разбора/переработки, таблица «Ингредиенты» | Заголовок «Ингредиенты», действие «+ Продукт» |
| `postings` | Проводки по счёту | «Счёт:» + слот `filters` (Select XS выбора счёта) + действие «Добавить» (меню «Начальный баланс» / «Ручная проводка»; `actionKeys: []` — без права кнопки нет) |
| `accounts` | Счета и проводки | «Счета и проводки» + слот `afterTitle` (Divider + «Показывать удалённые») |
| `table` | Нейтральная таблица без действий | действий нет → полосы нет (см. закон выше) |

Действия описаны в словаре `actions`: `add-product`, `add-products`, `add-service`, `replace-product`
(иконки Material Icons ДС, стиль `neutral-text`, приоритеты). Новое действие добавляется в словарь,
новый профиль — в `profiles`; разметку страницы менять не нужно.

## Выбор конфигурации для ИИ

1. Список документов (журнал, вкладки «Активные/Неактивные/Удалённые» или
   «Распределено/Не распределено/Удалённые») → профиль `journal`, режим `default`; при выборе
   строк — `selection` и `count = N` (или `DocumentsTableToolbar.setSelectedCount`).
2. Карточка документа, вкладка «Товары» → `goods` (акт приёма/оказания услуг — `services`).
3. Акт разбора/переработки с блюдом → верхняя таблица `products`, нижняя `ingredients`.
4. Фильтры «в шапке страницы» (вариант макета, когда полоса фильтров не показывается) → `journal`,
   `parts.filters: false`; кнопка фильтров остаётся в шапке (`molecules.documents.header-content`).

## Подключение

```html
<script src="…/connect.js" data-app="documents"
        data-blocks="molecules.documents.table-toolbar" defer></script>

<div id="tblBar" data-ds-block="molecules.documents.table-toolbar"
     data-doc-toolbar="journal" data-doc-mode="default" data-doc-count="0">
  <span data-tt-slot="filters" id="filterFields">…быстрые фильтры…</span>
  <span data-tt-slot="chips" id="activeFilterChips">…чипсы…</span>
</div>
```

Атрибуты хоста: `data-doc-toolbar` (профиль), `data-doc-mode` (`default|selection`),
`data-doc-count`, `data-doc-title` (переопределить заголовок), `data-doc-config` (JSON-переопределения).
Слоты страницы — `[data-tt-slot="filters"|"chips"|"actions"|"afterTitle"|"selectionLeft"]`.

Профиль `journal` задаёт `ids` для совместимости с существующей страницей
`ProtoApp-Draft/Склад/Документы/documents.html`: `tblBar`, `listTitle`, `filterFields`,
`activeFilterChips`, `selInfo`, `selCount`, `btnClearSel`, `btnPost`. Страница по-прежнему находит
эти узлы по id, но разметку полосы строит блок. Новым страницам dependence на id не нужна — достаточно
слушать события.

## API и события

- `DocumentsTableToolbar.resolve(input)` → конфиг базы (`TableToolbar.render`); помимо профиля `input`
  принимает `parts`, `actions` (свой массив действий), `primaryAction`, `ids`, `selectionLabel`, `clearLabel`.
- `DocumentsTableToolbar.apply(root, input?)` / `applyAll(scope?)` — отрисовать/перерисовать хост.
- `DocumentsTableToolbar.setMode(root, mode)` / `setSelectedCount(root, count)` /
  `setState(root, state)` / `getState(root)` — прокси к API базовой молекулы.
- События на хосте (bubbles): `documents-toolbar-action` (`{action,label,kind,state,profile}`),
  `documents-toolbar-clear-selection` (`{count,state}`); базовые `table-toolbar-*` тоже доступны.

## Демостенд и гайд

- [`demo.html`](demo.html) — переключение профилей, режима и счётчика, лог событий.
- [`preview.html`](preview.html) — гайд по применению.
- Реальная страница — `ProtoApp-Draft/Склад/Документы/documents.html` (полоса `#tblBar`).

## Требует уточнения

- Набор действий в таблицах «Товары»/«Продукты»/«Услуги» зависит от типа документа и прав; в
  конфигурации зафиксированы действия из подтверждённых макетов. Новые действия — через словарь
  `actions`, без правки базы.
