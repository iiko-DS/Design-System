# «Документы» — рецепты сборки и покрытие сценариев

Практические рецепты для сценариев, которые по архитектуре § 12.4 не являются отдельными
DSBlocks-организмами: таблица собирается страницей на классах Table_DS, а панели, фильтры,
диалоги и выбор — блоками библиотеки. Живой образец всех рецептов —
[`../../_verify-tmp/documents-recipes.html`](../../_verify-tmp/documents-recipes.html) (проверяется
функционально и `rules-lint`).

Канон — [`blocks-architecture.md`](blocks-architecture.md) § 12; состав библиотеки —
[`documents-blocks.md`](documents-blocks.md); каталог — [`../blocks/catalog.json`](../blocks/catalog.json).

## 1. Таблица товаров: 40px, редактируемые ячейки, скрытие колонок, построчное добавление

| Возможность | Как собрать |
|---|---|
| Строки 40px | Классы Table_DS; модификатор страницы `.rec-table--40 .ds-table-content-row { min-height: 40px; }` (40px — вариант из Figma `13098:73590`, не organism) |
| Редактируемые ячейки | Какие колонки правятся и чем (Input cell `.ds-input-cell` / Select cell `.ds-select-cell`) — профиль `molecules/documents/table-cells/table-cells.js` (`window.DocumentsTableCells`: `expense-products`, `purchase-products`, `journal`, `postings`; сверено с админ-панелью iikoWeb); событие `input` пересчитывает сумму строки и вызывает `DocumentsTotals.apply(host, { profile: 'card', values })` |
| Скрытие колонок | `organisms.documents.column-filter` (`profile: 'goods'` — 13 колонок из макета, 5 закреплённых; `goods-extended` — с поиском и «Сбросить» / «Применить»); на `documents-column-filter-change` страница скрывает/показывает ячейки `data-col` и пересчитывает `grid-template-columns` |
| Построчное добавление | `molecules.documents.table-toolbar` (`profile: 'goods'`) → `documents-toolbar-action` (`add-product`) открывает `molecules.documents.search-select` (`profile: 'single'`); на `documents-search-select-change` в таблицу добавляется строка и пересчитываются итоги |
| Удаление строки | Кнопка Icon Button ДС в последней колонке; страница удаляет строку и пересчитывает итоги |
| Итоги | `molecules.documents.totals` (`profile: 'card'`) под таблицей |

Ключевые события: `documents-toolbar-action`, `documents-column-filter-change`,
`documents-column-filter-apply`, `documents-search-select-change`.

## 2. Массовые операции: проверка, прогресс, итог, нет прав

1. Строки журнала — Table_DS с Checkbox ДС; выбор хранится на странице.
2. `molecules.documents.table-toolbar` (`profile: 'journal'`, `mode: 'selection'`, `count: N`,
   `primaryAction: { label: 'Провести', countTemplate: 'Провести: {n}', forceDisabled: noRights }`).
3. Клик по первичному действию → `documents-toolbar-action` (`action: 'post'`).
4. **Проверка**: `molecules.documents.alert-dialog` (`profile: 'check'`) с описанием, итогом
   `summary` в подвале и таблицами в `[data-ad-slot="content"]`; кнопка `confirm-check` →
   `documents-dialog-action`; при конфликтных документах — `profile: 'attention'` («Повинуюсь»).
5. **Прогресс**: `molecules.base.snackbar` (`kind: 'complex'`, иконка `autorenew` + `spin: true`,
   `progress`, `duration: 0`) или `molecules.base.linear-progress` (заголовок, счётчик, процент).
6. **Итог**: `molecules.documents.alert-dialog` (`profile: 'result'`, title «Проведение завершено»,
   `description` «Проведено N, не проведено M.», таблица «Не проведено» в `content`); статусы строк
   обновляются на «Проведён».
7. **Нет прав**: баннер ДС (`.ds-banner`, в рецепте — компактный `role="alert"` на токенах ДС) +
   `forceDisabled: true` у первичного действия; клик не запускает проведение.

## 3. DSGN-525: переход в журнал событий

- История документа — `organisms.documents.change-history` (`profile: 'document'`).
- Кнопка «Открыть журнал событий» (Button ДС, `neutral-outlined`) на вкладке «История»;
  обработчик выпускает навигационное событие страницы (в продукте — переход на журнал событий,
  в рецепте — подтверждение «Переход в журнал событий (DSGN-525)»).
- Вкладки карточки — `molecules.documents.tabs-bar` (`card`, `card-products`), переключение
  `documents-tabs-change`.

## 4. Диалоги из макета

| Профиль `molecules.documents.alert-dialog` | Заголовок по умолчанию | Действия |
|---|---|---|
| `info-invoice` | Информация | «Остаться в накладной» / «Перейти в список накладных» — обе `accent-filled`, столбцом (`actionsLayout: 'column'`) |
| `attention` | Внимание! | одна кнопка «Повинуюсь» (`accent-filled`) |
| `delete-invoice` | Удалить накладную | «Отмена» (`neutral-outlined`) / «Удалить» (`negative-filled`) |
| `check` | Проверка перед проведением | «Отмена» / «Провести» (`confirm-check`, `elId`), итог слева — `summary`, описание и таблицы — страницы |
| `post-invoice`, `save-changes`, `delete-product`, `delete-position`, `delete-document`, `result`, `confirm` | прежние | без изменений |

## 5. Поисковый мультивыбор накладных

- `molecules.documents.search-select`, профиль `invoices-panel`: панель 270×480 из макета
  («Поиск» + чекбоксы, без футера); `invoices` — поле с триггером; `suppliers` / `documents` —
  поиск, «Выбрать все», «Отмена» / «Применить»; `single` — одиночный выбор.
- События: `documents-search-select-change`, `-apply`, `-cancel`, `-search`.

## 6. Словарь id типов документов

Единый для `molecules.documents.header-content` и `organisms.documents.requisites`:

| id | Название |
|---|---|
| `purchase-invoice` | Приходная накладная |
| `expense-invoice` | Расходная накладная |
| `return-supplier` | Возврат поставщику |
| `return-customer` | Возврат от покупателя |
| `cooking-act` | Акт приготовления |
| `write-off-act` | Акт списания |
| `internal-transfer` | Внутреннее перемещение |
| `service-acceptance` | Акт приёма услуг |
| `service-provision` | Акт оказания услуг |
| `sale-act` | Акт реализации |
| `processing-act` | Акт переработки |
| `disassembly-act` | Акт разбора |

Старые ключи шапки (`return-to-supplier`, `return-from-customer`, `service-acceptance-act`,
`service-provision-act`) поддержаны алиасами.

## 7. Покрытие сценариев: до и после второго прохода

| № | Сценарий | До | После | Где закрыт |
|---|---|---|---|---|
| 1 | Журнал: шапка, вкладки, таблица, итоги | Покрыто | Покрыто | `documents.header-content` (journal), `documents.tabs-bar`, Table_DS, `documents.totals` |
| 2 | Карточка: выбор товаров (multi) и итоги | Покрыто | Покрыто | `documents.product-picker` (products), `documents.totals` (card/products) |
| 3 | Шапка карточки: стили действий, меню, disabled | Частично | Покрыто | `molecules.base.header-content` + `molecules.documents.header-content` (стили, иконки и negative-пункты меню, `menuItems`, `primaryDisabled`, `disabledActions`) |
| 4 | Реквизиты: поля Figma, даты, readonly, секции, действия | Частично | Покрыто | `organisms.base.requisites` (readonly, иконки, секции-карточки, `actionsPlacement: 'top'`, стрелки) + `organisms.documents.requisites` (12 профилей) |
| 5 | Фильтры журнала: 3 поля, floating label, reset, подписи | Частично | Покрыто | `organisms.base.filter-panel` + `organisms.documents.filter-panel` (`journal`, `journal-extended`) |
| 6 | Пикер: «Поиск», «Отмена», подзаголовок, фильтр, иконки строк | Частично | Покрыто | `organisms.base.picker-panel` + `organisms.documents.product-picker` |
| 7 | Диалоги: «Информация», «Внимание!», «Удалить накладную» | Частично | Покрыто | `molecules.base.alert-dialog` (`actionsLayout: 'column'`) + `molecules.documents.alert-dialog` (`info-invoice`, `attention`, `delete-invoice`) |
| 8 | История изменений: ARIA-таблица, DSGN-525 | Частично | Покрыто | `organisms.base.change-history` + рецепт § 3 |
| 9 | Доступность и клавиатура: focus trap, стрелки, ARIA | Частично | Покрыто | `right-panel` (focus trap), `filter-panel` / `requisites` / `picker-panel` (стрелки, active), `change-history` (роли таблицы) |
| 10 | Колоночный фильтр 250px | Не покрыто | Покрыто | `organisms.base.column-filter` + `organisms.documents.column-filter` (`goods`, `goods-extended`, `products`, `services`, `compact`) |
| 11 | Поисковый мультивыбор накладных 270×480 | Не покрыто | Покрыто | `molecules.base.search-select` + `molecules.documents.search-select` (`invoices-panel`, `invoices`, `suppliers`, `documents`, `single`) |
| 12 | Таблица: строки 40px, редактируемые ячейки, скрытие колонок | Не покрыто | Покрыто | Рецепт § 1 + `_verify-tmp/documents-recipes.html` + `organisms.documents.column-filter` |
| 13 | Построчное добавление товара | Не покрыто | Покрыто | Рецепт § 1 (`table-toolbar` → `search-select` single) |
| 14 | Массовые операции: проверка, прогресс, итог, нет прав | Не покрыто | Покрыто | Рецепт § 2 + `_verify-tmp/documents-recipes.html` |
| 15 | Таблица как отдельный organism | На компонентах ДС | На компонентах ДС | Осознанно по § 12.4 (Table_DS + блоки) |
| 16 | Адаптив 360 | Вне объёма | Вне объёма | Ограничение объёма (§ 12.4) |

Итого: **2 покрыто / 7 частично / 5 не покрыто / 1 на компонентах / 1 вне объёма** →
после второго прохода закрыто 12 из 12 доступных сценариев (частичные и непокрытые);
1 остаётся на компонентах ДС по архитектуре, 1 — вне объёма.

## 8. Оставшиеся ограничения

- **Таблица** — не organism (§ 12.4): 40px-строки, редактируемые ячейки, скрытие колонок и
  построчное добавление собираются страницей по рецептам § 1–2 на классах Table_DS и блоках.
- **Массовые операции** — прогон и обновление статусов строк реализует страница (рецепт § 2);
  блоки дают выбор, тулбар, снекбар/прогресс, диалоги проверки и итога.
- **DSGN-525** — навигационный переход выполняет страница/роутер продукта; в библиотеке —
  вкладка «История», `change-history` и кнопка перехода.
- **Реквизиты** — базовая сетка 1/2 колонки и секции-карточки; статическое поле «Адрес ресторана»
  и трёхколоночная раскладка просмотра накладной передаются слотом/страницей.
- **Пикер** — иконка фильтра emits `picker-filter` → `documents-picker-filter`; меню фильтра
  реализует страница (например, `organisms.documents.column-filter`).
- **Панель «Фильтры» журнала** (4 поля, «Выбрать все» и сброс в каждом поле, плавающая подпись
  только у активного/открытого поля) — в `documents.html` / `documents-mass-post.html` /
  `documents-search.html` страница собирает её в слоте `organisms.base.right-panel`;
  `organisms.documents.filter-panel` этот режим пока не воспроизводит (см. `fixes.md`). В
  `documents-accounts-postings.html` панели «Фильтры» собраны самим `organisms.documents.filter-panel`
  (`journal-extended` для журнала, `journal` + поля страницы для проводок).
- **Адаптив 360** — вне объёма второго прохода.
- **Продуктовые прототипы** `ProtoApp-Draft/Склад/Документы/*` переведены на DSBlocks (третий
  проход, § 9; `documents.html` переведён в третьем проходе); пятый прототип
  `documents-accounts-postings.html` (21.12.2026) собран на `organisms.documents.requisites` и
  `organisms.documents.filter-panel`; все пять используют общую сетку `molecules.base.page-grid`.

## 9. Третий проход (21.12.2026): меню, фильтры столбца/суммы, проверка и итог, снекбар и прогресс

Новые базовые блоки и как их собирать (используются в `documents.html`, `documents-mass-post.html`,
`documents-search.html`, `documents-mass-delete.html`, `documents-accounts-postings.html`):

- **Снекбар** — `molecules.base.snackbar`: `<div id="snack" data-ds-block="molecules.base.snackbar"></div>`,
  `Snackbar.show(host, {kind:'complex'|'single', title, description, icon, spin, progress, duration, ids})`,
  `Snackbar.hide(host)`; ход прогона — `kind:'complex'` + `icon:'autorenew'` + `spin:true`, итог —
  `kind:'single'` + `icon:'check_circle'`. События `snackbar-show` / `snackbar-hide`.
- **Линейный прогресс** — `molecules.base.linear-progress`:
  `LinearProgress.set(host, {value, title, count, ids})`, `.show(host)`, `.hide(host)`.
- **Меню «Создать» и «Столбцы»** — `molecules.base.menu` (`checkable: true`, `reorderable: true`
  для столбцов): `Menu.open(host, anchor, {items, ...})`, `Menu.close(host)`; события
  `menu-select`, `menu-apply`, `menu-reset`, `menu-close`.
- **Фильтр столбца** — то же `molecules.base.menu` с `checkable: true`, `search: true`,
  `selectAll: true`, `footer: {reset, apply}`, `searchPick: true` + `keyboardNav: true` для
  прототипа поиска (выбор значения из поиска). Ключ пункта — `kind:value`; пустой выбор = все.
- **Фильтр суммы** — `organisms.base.range-filter`: `RangeFilter.open(host, anchor, {from, to, zero, labels})`;
  события `range-filter-apply` (`{zero, from, to, fromRaw, toRaw}`), `range-filter-reset`.
- **Проверка перед проведением** — `molecules.documents.alert-dialog` (`profile:'check'`, `summary`,
  `actions` с `elId:'btnConfirm'`, содержимое в `[data-ad-slot="content"]`).
- **Итог проведения** — `molecules.documents.alert-dialog` (`profile:'result'`, `description`,
  таблица в `content`), закрытие — `documents-dialog-close`.
