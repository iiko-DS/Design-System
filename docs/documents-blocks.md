# Раздел «Документы» — библиотека DSBlocks

Практический справочник по разделу «Документы»: что разобрано в Figma, какие молекулы и организмы
собраны в ДС, какие из них базовые, а какие — продуктовые конфигурации «Документов», как ИИ
собирает макеты раздела коротким запросом.

Канон архитектуры — [`blocks-architecture.md`](blocks-architecture.md), раздел 12 (упрощённый
DSBlocks). Механизм подключения и манифест — [`ds-blocks.md`](ds-blocks.md). Каталог для ИИ —
[`../blocks/catalog.json`](../blocks/catalog.json) (генерируется `tools/blocks-catalog.mjs`).
Рецепты таблиц, массовых операций, DSGN-525 и таблица покрытия сценариев —
[`documents-recipes.md`](documents-recipes.md).

## 1. Источник и границы

Figma: `https://www.figma.com/design/y5ogJym7oVoJYm0rdbJouH/`.

Задача: подготовить молекулы и организмы для раздела «Документы» на согласованной архитектуре
упрощённого DSBlocks; базовые сущности — универсальные, продуктовые особенности — только в
«Документах»; не переделывать работающие решения без необходимости; не усложнять архитектуру;
не начинать другие разделы.

**Исключено из анализа и реализации:**

- Инвентаризация (`6299:31887`, `7044:19843`);
- Draft (`3989:108278`);
- Cover (`2358:60971`);
- страницы-разделители (`2837:93833`, `3108:101879`).

**Разобрано в Figma (16 страниц):**

| Страница | ID | Что даёт библиотеке |
|---|---|---|
| Приходные накладные | `0:1` | журнал, карточка, реквизиты приходной накладной, таблицы, итоги, диалоги |
| 40px Приходные накладные | `13098:73590` | компактные строки таблицы (классы Table_DS, не organism) |
| Расходные | `1935:52944` | реквизиты расходной накладной |
| Возврат поставщику | `2549:62454` | реквизиты возврата поставщику |
| Возврат покупателя | `2768:78125` | реквизиты возврата покупателя, ссылка на расходную накладную |
| Акты списания | `5161:91037` | реквизиты акта списания, «Скачать PDF», баннер |
| Внутреннее перемещение | `5925:99580` | реквизиты перемещения |
| Акт приготовления | `7332:41964` | реквизиты акта приготовления |
| Мини/Старт | `7563:26410` | компактные «Детали / Продукты», вкладки карточки |
| Акт приёма/оказания услуг | `8419:137803` | реквизиты услуг, вкладка «Услуги», «Добавить услугу» |
| Акт реализации | `9659:36816` | реквизиты акта реализации |
| Акт переработки | `9928:12615` | реквизиты, вкладка «Продукты», две таблицы блюда, итоги |
| Акт разбора | `10163:25981` | реквизиты, вкладки «Детали / Продукты / История» |
| Задачи / Design макеты | `13434:5202` | сценарии и состояния |
| DSGN-525 Переход в журнал событий | `13400:91883` | сценарий перехода в историю/журнал событий |
| Адаптив (Приходные, 360) | `1845:27255` | мобильные состояния — вне текущего объёма (см. § 4) |

## 2. Сценарии раздела

1. **Журнал документов**: шапка «Документы» с поиском и созданием, вкладки
   «Активные / Неактивные / Удалённые», панель управления таблицей (заголовок, быстрые фильтры,
   чипсы, массовые действия), таблица, итоги, панель фильтров, диалоги проведения/удаления.
2. **Карточка документа (создание / редактирование / просмотр)**: шапка «Тип № N» со статусом и
   действиями, вкладки «Детали / Товары (Услуги, Продукты) / История», реквизиты, табличная часть
   с итогами, выбор товаров/продуктов/услуг, диалоги сохранения/проведения/удаления, история
   изменений.
3. **Служебные состояния**: пустые списки и «Ничего не найдено», только чтение, отсутствие прав,
   прогресс массовой операции, распределение документов.

## 3. Аудит существующих реализаций ДС

- **Компоненты ДС использованы как есть**: Table_DS (классы строк/ячеек/итогов), Tabs_DS, Dialog_DS,
  Backdrop_DS, Card_DS, Button_DS, Checkbox_DS, Radio-Button_DS, Input/Form-Field-Input_DS,
  Textarea_DS, Select_DS, Search_DS, Chips_DS, Status_DS, Banners_DS, Snackbar_DS, Menu_DS,
  Hint-Tooltip_DS, иконки/icons.css, токены и типографика.
- **Легаси-организмы `organisms/app-*`** (`app-table-header-actions`, `app-page-footer`,
  `app-right-panel`, `app-header-content`, `app-header`, `app-sidenav`, `app-table-card-adaptive`)
  остаются для существующих страниц; их разметка и поведение перенесены в базовые DSBlocks-блоки
  без удаления легаси.
- **Полноценный organism таблицы не создавался** — прямое ограничение § 12.4:
  таблица собирается страницей на классах Table_DS, а панели/итоги/вкладки — блоками.
- **Мобильный слой блоков не создавался** (§ 12.4): страница «Адаптив» (`1845:27255`) остаётся
  вне объёма; при необходимости мобильные состояния собираются существующими средствами ДС.
- **Пилот «Шапка»** (`header-content`) и **пилот «Панель управления таблицей»** (`table-toolbar`)
  завершены; реальная страница `ProtoApp-Draft/Склад/Документы/documents.html` переведена на
  `molecules.documents.header-content`, `molecules.documents.table-toolbar` и
  `molecules.documents.totals`.

### Текущее подключение прототипов раздела (21.12.2026)

Все пять прототипов `ProtoApp-Draft/Склад/Документы/*` используют общую сетку
`molecules.base.page-grid` (`.page[data-page-scroll]`, поля 20/30/24, шаг 16, перед таблицей 8).

| Прототип | DSBlocks в `data-blocks` |
|---|---|
| `documents.html` | `molecules.base.page-grid`, `molecules.documents.header-content`, `molecules.documents.tabs-bar`, `molecules.documents.table-toolbar`, `molecules.documents.totals`, `molecules.documents.alert-dialog`, `molecules.base.snackbar`, `molecules.base.linear-progress`, `molecules.base.menu`, `organisms.base.right-panel` |
| `documents-mass-post.html` | то же, что `documents.html` |
| `documents-search.html` | то же + `organisms.base.range-filter` |
| `documents-mass-delete.html` | `molecules.base.page-grid`, `molecules.documents.header-content`, `molecules.documents.tabs-bar`, `molecules.documents.table-toolbar`, `molecules.documents.totals`, `molecules.documents.alert-dialog`, `molecules.base.snackbar` |
| `documents-accounts-postings.html` | `molecules.base.page-grid`, `molecules.documents.header-content`, `molecules.documents.tabs-bar`, `molecules.documents.table-toolbar`, `molecules.documents.totals`, `molecules.documents.alert-dialog`, `molecules.base.snackbar`, `organisms.documents.requisites`, `organisms.documents.filter-panel`, `molecules.base.menu` |

Из каталога в этих пяти прототипах не задействованы `molecules.documents.search-select`,
`organisms.documents.column-filter`, `organisms.documents.product-picker`,
`organisms.documents.change-history` — они проверяются рецептами `documents-recipes.md` и
ИИ-сборкой `_verify-tmp/documents-ai-assembly.html`.

## 4. Состав библиотеки

Статусы: **canonical** — блок готов и используется, **base** — базовая сущность для будущих
разделов, **config** — продуктовая конфигурация «Документов» без собственной разметки.

### Молекулы

| Блок | Статус | Назначение | Профили / режимы |
|---|---|---|---|
| `molecules.base.header-content` | base | Шапка раздела/документа: назад, заголовок, статус, поиск, действия, меню | Settings → Slots → Hooks |
| `molecules.base.page-grid` | base | Сетка страницы: поля контент-зоны 20 / 30 / 24 (≤1160 — 16 по бокам), шаг блоков 16, полоса (`.tha`, ход прогона, `[data-page-strip]`) → таблица 8, таблица под вкладками — 16; только CSS | `.page` (колонка), `.page[data-page-scroll]` (поля на странице-скроллере), `[data-page-strip]` |
| `molecules.documents.header-content` | canonical | Продуктовая шапка «Документов» | журнал и карточки 13 типов, `create/edit/view`, `draft/posted` |
| `molecules.base.table-toolbar` | base | Полоса управления таблицей: заголовок, слоты, действия | режимы `default`, `selection` |
| `molecules.documents.table-toolbar` | canonical | Панель журнала и табличных частей | `journal`, `goods`, `services`, `products`, `ingredients`, `table`; «Провести: N», «Добавить …» |
| `molecules.base.totals-footer` | base | Строка итогов на классах Table_DS | варианты `cells`, `blocks`, выравнивание |
| `molecules.documents.totals` | canonical | Продуктовые итоги «Документов» | `journal`, `card`, `services`, `products` |
| `molecules.documents.fixed-footer` | canonical | Фиксированный подвал итогов «Документов»: прижат к низу рабочей области, резерв контента (`body.dff-on`, `--dff-height`), открытие/закрытие | `docType` → профиль итогов (`journal`, `card`, `services`, `products`); `gapBottom`, `zIndex` |
| `molecules.base.tabs-bar` | base | Строка вкладок на Tabs ДС: счётчики, клавиатура | уровни 1/2, счётчики |
| `molecules.documents.tabs-bar` | canonical | Вкладки журнала и карточки | `journal`, `journal-distribution`, `card`, `card-products` |
| `molecules.base.alert-dialog` | base | Модальный диалог на Dialog/Backdrop ДС: фокус-ловушка, Esc | части, слоты, действия, `actionsLayout: row/column`, `summary` в подвале |
| `molecules.documents.alert-dialog` | canonical | Диалоги «Документов» | `save-changes`, `post-invoice`, `delete-product`, `delete-position`, `delete-document`, `result`, `confirm`, `delete-invoice`, `info-invoice`, `attention`, `check` |
| `molecules.base.search-select` | base | Поисковый мультивыбор (и одиночный выбор): триггер, поиск, чекбоксы, «Выбрать все», футер | `multiple`, `embedded`, `parts`, `labels` |
| `molecules.documents.search-select` | canonical | Поисковый мультивыбор «Документов» | `invoices-panel` (270×480), `invoices`, `suppliers`, `documents`, `single` |
| `molecules.base.snackbar` | base | Снекбар на Snackbar ДС: single/complex, dark/light, иконка, полоса прогресса, таймер с паузой при наведении | `kind: single/complex`, `theme`, `icon`, `spin`, `progress`, `duration`, `ids` |
| `molecules.base.linear-progress` | base | Линейный прогресс с заголовком, счётчиком и процентом (ход длительной операции) | `title`, `count`, `percent`, `value`, `ids` |
| `molecules.base.menu` | base | Выпадающее меню действий и чек-лист фильтра: поиск, «Выбрать все», группы, перетаскивание, футер «Сбросить/Применить» | `items`, `checkable`, `search`, `searchPick`, `keyboardNav`, `selectAll`, `reorderable`, `footer`, `closeOnScroll` |

### Организмы

| Блок | Статус | Назначение | Профили / режимы |
|---|---|---|---|
| `organisms.base.right-panel` | base | Правая панель-контейнер (Card + Backdrop + слоты) | `title`, `width`, `open`, `fixed`, `parts` |
| `organisms.base.filter-panel` | base | Панель фильтров: Select/Input, черновик значений, сброс/применение | `fields` (multi/single/input), `values`, `actions` |
| `organisms.documents.filter-panel` | canonical | Панель «Фильтры» журнала | `journal` (3 поля из макета), `journal-extended` (4 поля с получателем), `journal-short` (алиас) |
| `organisms.base.picker-panel` | base | Панель выбора из таблицы: поиск, подзаголовок, фильтр, checkbox, «выбрать все» | `multi` / `single` |
| `organisms.documents.product-picker` | canonical | «Выберите товары iiko», «Добавить услугу», «Заменить продукт» | `products`, `products-dish`, `ingredients`, `services`, `replace-product`; «Поиск», «Отмена», подзаголовок, иконки строк |
| `organisms.base.requisites` | base | Форма реквизитов: секции-карточки, сетка 2/1, Input/Select/Date/Textarea/Checkbox/ссылка, иконки, `actionsPlacement: top` | `sections`, `actions`, `readonly` |
| `organisms.base.range-filter` | base | Фильтр диапазона «От/До» + «Нулевая сумма», валидация, Enter = применить | `from`, `to`, `zero`, `labels`, `closeOnReset` |
| `organisms.base.column-filter` | base | Колоночный фильтр 250px: «Все» + чекбоксы, поиск, «Сбросить» / «Применить» | `options`, `value`, `parts`, `labels` |
| `organisms.documents.column-filter` | canonical | Колоночный фильтр таблиц «Документов» | `goods` (13 колонок, 5 закреплённых), `goods-extended`, `products`, `services`, `compact` |
| `organisms.documents.requisites` | canonical | Реквизиты 12 типов документов из Figma | `purchase-invoice`, `expense-invoice`, `return-supplier`, `return-customer`, `cooking-act`, `write-off-act`, `internal-transfer`, `service-acceptance`, `service-provision`, `sale-act`, `processing-act`, `disassembly-act` |
| `organisms.base.change-history` | base | Таблица истории изменений на классах Table_DS | `columns`, `rows`, empty state |
| `organisms.documents.change-history` | canonical | История изменений документа | `document`, `card` |

### Что осталось на существующих средствах ДС

- **Таблица** — Table_DS (классы `ds-table-header-row`, `ds-table-content-row`, `ds-table-content-cell`,
  `ds-table-footer`, `ds-element-cell--text-ui`, `ds-text-ui`) и `molecules.documents.table-toolbar` /
  `totals`; organism таблицы не вводится (§ 12.4). Сценарии 40px-строк, редактируемых ячеек,
  скрытия колонок, построчного добавления и массовых операций — рецепты
  [`documents-recipes.md`](documents-recipes.md).
  Какие ячейки таблиц редактируются и каким контролом ДС — профиль `molecules/documents/table-cells`
  (`window.DocumentsTableCells`: `expense-products`, `purchase-products`, `journal`, `postings`) — сверено с
  админ-панелью iikoWeb (27.12.2026); развёрнутый поиск в шапке — 360 px на всех страницах (`molecules/documents/header-content/header-content.css`),
  поведение — `molecules.base.header-content`.
- **Баннеры, чипсы, статусы, поля дат** — соответствующие компоненты ДС
  (`Banners_DS`, `Chips_DS`, `Status_DS`, `Form-Field-Input_DS`); блоки
  дают для них слоты и события. Снекбар, линейный прогресс, меню и фильтр диапазона — блоки
  `molecules.base.snackbar`, `molecules.base.linear-progress`, `molecules.base.menu`, `organisms.base.range-filter`.
- **Панель «Фильтры» журнала (4 поля с «Выбрать все», сбросом в поле и плавающей подписью)** —
  на всех страницах журнала это сам `organisms.documents.filter-panel` (профиль `journal-extended`;
  `clearable`/`selectAll` в его конфигурации): `documents.html`, `documents-mass-post.html`,
  `documents-search.html`, `documents-accounts-postings.html`, `documents-price-fill.html`,
  `расходная-накладная.html` (28.12.2026 — самодельная панель в слоте `organisms.base.right-panel`
  убрана со страниц). Список значений полей страница передаёт при открытии
  (`apply(host, {profile, options, values})`) — он строится из данных страницы.
- **Мобильная адаптация** — вне объёма (§ 12.4).

## 5. Как ИИ собрать макет «Документов»

Порядок выбора (полные id, без коротких имён):

1. Открой [`blocks/catalog.json`](../blocks/catalog.json) и найди блок по `scope: "documents"` и
   `keywords`. Для «Документов» всегда выбирай продуктовую разновидность (`molecules.documents.*`,
   `organisms.documents.*`), а не базу.
2. Подключи ДС и нужные блоки одним `<script src="…/connect.js" data-app="documents"
   data-blocks="…" defer>` (классические скрипты, без `fetch`/`import` — работает по `file://`).
3. Ставь **пустые хосты** `[data-ds-block="…"]` и передавай только данные/параметры:
   атрибуты `data-*` или вызов `apply(host, input)` / `render(host, config)`. Разметку блоков не
   копируй.
4. Слушай события блоков (`documents-header-action`, `documents-tabs-change`,
   `documents-filters-apply`, `documents-picker-apply`, `documents-picker-filter`,
   `documents-requisites-change`, `documents-requisites-action`, `documents-history-row-click`,
   `documents-dialog-action`, `documents-toolbar-action`, `documents-totals-action`,
   `documents-search-select-change`, `documents-search-select-apply`,
   `documents-column-filter-change`, `documents-column-filter-apply`,
   `documents-column-filter-reset`) и обновляй данные страницы.
5. Таблицу рисуй классами Table_DS; над ней — `molecules.documents.table-toolbar`, под ней —
   `molecules.documents.totals`.
6. Проверь `file://`, отсутствие ошибок в консоли, L1/L2, клавиатуру (Tab/Enter/Space/Esc,
   стрелки на вкладках) и адаптив 1440/1280.

### Примеры коротких продуктовых запросов

- «Собери журнал документов: шапка `documents.header-content` (journal), вкладки
  `documents.tabs-bar` (journal), таблица на Table_DS, панель `documents.table-toolbar` (journal),
  итоги `documents.totals` (journal), фильтры `documents.filter-panel` (journal), диалог
  проведения `documents.alert-dialog` (post-invoice).»
- «Собери карточку акта списания: шапка `documents.header-content` (write-off-act, edit, draft),
  вкладки `documents.tabs-bar` (card), реквизиты `documents.requisites` (write-off-act),
  таблица товаров, итоги `documents.totals` (card), выбор товаров `documents.product-picker`
  (products), история `documents.change-history` (document).»
- «Собери карточку акта приёма услуг: реквизиты `documents.requisites` (service-acceptance),
  вкладки `documents.tabs-bar` (card), на вкладке «Услуги» — таблица услуг и
  `documents.product-picker` (services).»
- «Собери карточку акта переработки: реквизиты `documents.requisites` (processing-act), вкладки
  `documents.tabs-bar` (card-products), таблицы «Продукты» и «Ингредиенты» с итогами
  `documents.totals` (products), выбор `documents.product-picker` (products-dish / ingredients).»
- «Добавь колоночный фильтр к таблице товаров: `organisms.documents.column-filter` (profile
  `goods` или `goods-extended`), список колонок — из профиля, скрытие колонок по
  `documents-column-filter-change`.»
- «Добавь поисковый мультивыбор накладных: `molecules.documents.search-select` (profile
  `invoices-panel` — панель 270×480 или `suppliers` — поле с «Выбрать все» и футером).»
- «Собери массовое проведение: `documents.table-toolbar` (journal, selection) + Table_DS с
  Checkbox + `documents.alert-dialog` (`attention`, `result`); прогресс и права — по рецепту
  `documents-recipes.md` § 2.»

Словарь id типов документов (единый для шапки и реквизитов):
`purchase-invoice`, `expense-invoice`, `return-supplier`, `return-customer`, `cooking-act`,
`write-off-act`, `internal-transfer`, `service-acceptance`, `service-provision`, `sale-act`,
`processing-act`, `disassembly-act`. Старые ключи шапки поддержаны алиасами.

### Критерии приёмки AI-сборки (§ 12.2 п. 10)

- в чистой сессии, без ручных правок после генерации;
- разметка блоков не копируется — только хосты `[data-ds-block]` и данные;
- выбраны продуктовые конфигурации «Документов» (полные id);
- 0 ошибок в консоли и `DSBlocks.errors()`;
- работает по `file://`;
- L1/L2 пройдены, клавиатура и a11y-атрибуты на месте.

## 6. Каталог и проверки

```powershell
node tools/blocks-catalog.mjs          # пересобрать blocks/catalog.json + проверка
node tools/blocks-catalog.mjs --check  # только проверка (exit 1 при ошибках)
```

Генератор проверяет: `id ↔ путь`, `level`, наличие `parent` у продуктовых разновидностей и
`parent: null` у базовых, существование `parent`/`deps`, наличие CSS/JS/asset-файлов,
демо/гайда/readme/for-ai. Результат третьего прохода — 27 блоков (16 базовых, 11 продуктовых);
**текущее состояние (21.12.2026, после добавления `molecules.base.page-grid`): 28 блоков (17 базовых,
11 продуктовых), 28 демо, 28 гайдов, 28 выжимок для ИИ, 28 readme, 0 ошибок**. Три технических фикстуры
`ds-blocks-demo*` исключены из каталога (считаются отдельно: `fixtures=3`) — в отчёте первого
прохода 19 сущностей против 22 в каталоге объяснялись тем, что каталог включал 3 фикстуры
(`molecules.base.ds-blocks-demo`, `molecules.base.ds-blocks-demo-badge`,
`molecules.documents.ds-blocks-demo`); теперь каталог содержит только продуктовые сущности.
Общий util `blocks/shared/block-util.js` (`window.DSBlockUtil`: clone/merge/esc/attrsHtml/config/
emit/uid/isEl/toList/hasOwn) подключён первым ресурсом во всех манифестах с JS (28 блоков, кроме
CSS-молекулы `molecules.base.page-grid`); локальных дублей утилит в блоках нет.

### Проверки второго прохода 20.12.2026 (всего / проверено / FAIL)

| Проверка | Всего | Проверено | FAIL | Примечание |
|---|---|---|---|---|
| `tools/blocks-catalog.mjs --check` | 23 блока | 23 | 0 | 12 base / 11 variants; 23 demo, 23 guide, 23 for-ai, 23 readme; `fixtures=3` вне каталога |
| `rules-lint` (все демо/гайды блоков + рецепты + ИИ-страница) | 58 страниц | 58 | 0 | 0 ошибок / 0 предупреждений |
| Загрузка (`file://`, 33 демо + 4 новых гайда + рецепты) | 38 страниц | 38 | 0 | JS-ошибок и `DSBlocks.errors()` — 0 |
| Функциональные сценарии (12 базовых + 9 второго прохода + 1 рецепты) | 22 сценария | 22 | 0 | readonly, клавиатура/ARIA, search-select, column-filter, диалоги, меню шапки, пикер, фильтры, массовые операции, DSGN-525 |
| `proto-verify` ИИ-сборки (`_verify-tmp/documents-ai-assembly.html`) | 130 проверок | 130 | 0 | 5 состояний × 5 ширин (1440, 1280, 1024, 768, 375) |
| `proto-verify` рецептов (`_verify-tmp/documents-recipes.html`) | 26 проверок | 26 | 0 | 5 ширин (1440, 1280, 1024, 768, 375) |
| Проверка токенов (`var(--ds-*)` по определениям `tokens.css`/`components-web`) | 144 токена | 144 | 0 | несуществующих токенов нет (были `--ds-radius-m`, `--ds-color-icon-secondary`, `--ds-radius-l`, `--ds-color-background-*` — заменены) |
| L3 (скриншоты новых/изменённых блоков и рецептов) | 10 снимков | 10 | 0 | search-select, column-filter, filter-panel, picker, alert-dialog, requisites, recipes; найденные дефекты (паддинги/скролл диалога, перенос в search-select, сетка массовой таблицы) исправлены |
| `proto-verify` `documents.html` (первый проход) | 286 проверок | 286 | 0 | страница не изменялась и во втором проходе не анализировалась; результат первого прохода сохранён |

### Проверки третьего прохода 21.12.2026 (всего / проверено / FAIL)

| Проверка | Всего | Проверено | FAIL | Примечание |
|---|---|---|---|---|
| `tools/blocks-catalog.mjs` | 27 блоков | 27 | 0 | 16 base / 11 variants; demo/guide/for-ai/readme — 27 каждый; `fixtures=3` |
| `proto-verify` `documents.html` (9 состояний × 2 ширины) | 99 | 99 | 0 | generic L1 (js-errors, overflow, anchors, icons, images, network) |
| `proto-verify` `documents-mass-post.html` (9 состояний × 2 ширины) | 99 | 99 | 0 | generic L1 |
| `proto-verify` `documents-search.html` (10 состояний × 2 ширины) | 110 | 110 | 0 | generic L1 |
| `proto-verify` `documents-mass-delete.html` (4 состояния × 2 ширины) | 44 | 44 | 0 | generic L1 |
| Функциональные сценарии `documents.html` / `documents-mass-post.html` | 78 / 78 | 78 / 78 | 0 | снекбар, прогресс, меню, фильтр столбца, проверка/итог, очистка выбора после прогона |
| Функциональные сценарии `documents-mass-delete.html` + `documents-search.html` | 73 | 73 | 0 | диалог удаления, снекбар, поиск, фильтр суммы, панель проверки, итог (выбор после прогона очищается), фильтры |
| Демо/гайды новых и изменённых блоков (`snackbar`, `linear-progress`, `menu`, `range-filter`, `alert-dialog` base/documents) | 12 страниц | 12 | 0 | загрузка без JS-ошибок и `DSBlocks.errors()`; `rules-lint` — 12/12 без замечаний |
| Функциональные проверки блоков (демо-скрипты) | 91 | 91 | 0 | snackbar 21, menu 47, range-filter 23 |
| `documents.html` / прототипы переведены на блоки | 4 прототипа | 4 | 0 | снекбар/прогресс/меню/фильтр суммы/диалоги проверки и итога — без страничных дублей разметки |

ИИ-сборка подтверждена двумя страницами: [`_verify-tmp/documents-ai-assembly.html`](../../_verify-tmp/documents-ai-assembly.html)
(короткий запрос «карточка приходной накладной» — только хосты `[data-ds-block]` и данные, 130/130)
и [`_verify-tmp/documents-recipes.html`](../../_verify-tmp/documents-recipes.html) (рецепты таблиц,
массовых операций и DSGN-525 на блоках и классах Table_DS, 26/26 и функциональный сценарий).
`documents.html` и продуктовые прототипы `ProtoApp-Draft/Склад/Документы/*` во втором проходе не
изменялись.
