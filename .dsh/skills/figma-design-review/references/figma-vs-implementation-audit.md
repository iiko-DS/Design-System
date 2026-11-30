# Сверка макета Figma с версткой и сборка задач разработчикам

Разобрано на задаче «Table: Figma `63611:59291` (механики) + `52954:1252` (компонент) против `frontend-common.iiko.ru/components/table/examples` (`@iiko/table` 22.0.2)».

## 1. Сторона макета

### Тексты = имена text-узлов
`get_metadata` по секции даёт XML-подобное дерево. Имя text-узла в DS-файле содержит сам текст («Столбец “Имя” - обязательный, его нельзя скрыть», «Не более 2 иконок справа…»). Парсер: стек по отступам, для `tag == "text"` писать `name` в фрейм верхнего уровня; печатать по фреймам, отсортированным по `y`. Это дешевле и точнее 14 скриншотов.

Пример выработки (14 паттернов таблицы, y=121…22059): Сортировка, фильтрация / Разделители в хедере / Перетаскивание колонок / Двухуровневый хедер / Выравнивание / Закрепление первого и последнего столбцов / Состояния строки / Фильтры и действия / Внешний вид таблицы / Добавление новых строк / Добавление новых столбцов / Футер таблицы + футер страницы / Скрытие-раскрытие позиций / Таблицы с редактируемыми ячейками.

### Заголовки паттернов — только со снимка
Инстанс «Header components» (в нём `Title variant` + тег платформы) в metadata не раскрывается → заголовок берётся `get_screenshot` по фрейму. Крупный заголовок читается даже на downscale кадра 4718 px. Снимать сразу пачкой в цикле, складывать рядом со скриптом в `scripts/figma/` и **удалять каталог после разбора** (пробные скриншоты не хранить).

### Числа — `get_variable_defs` по ячейке, а не по странице
Узлы `Table header cell`, `Table content row`, `Table footer` дают полный набор токенов:
- header: default `#f0f5ff`, hover `#f8f9fc`; content row: default `#ffffff`, hover `#f5f5f5`, selected `#ebebeb`, zebra `#f5f5f5`;
- `Table cell/Pad*` 8, `Stroke/Default` `#e0e0e0`, текст `#333333` 14/20 ls 0.5, disable `#9e9e9e`;
- футер: pad 32/12, фон `#ffffff`, тень 01 dp (`#2121210a` + `#2121211f`).

## 2. Сторона верстки

### Что вообще реализовано — читать API и changelog, не примеры
Примеры показывают возможность, API — контракт, changelog — историю («0.5.0 add ability to resize columns», «20.1.5 feature: add cell selection»). Число версий = аргумент «когда это появилось». Проверить шапку overview на `[DEPRECATED] Use resto-table instead` — у iiko такой ярлык висит на `table-grid` (tabulator), задачи надо ставить в `@iiko/table` (`RestoTable`).

Карта `@iiko/table` (сверено 22.0.2):
- `RestoTableConfig`: `tableKey`, `track`, `columns[]`, `rows{height, hoverable}`, `showHeader/showFooter`, `sort{enabled,startDirection,startColumn,disableClear}`, `resizeMode: expand|fit`;
- `RestoTableColumnConfig`: `key,title,contentAccessor,footerAccessor,sortable,resizable,align:'left'|'right',width`;
- входы `dataSource` (`IRestoBaseDataSource` / `IRestoSelectableDataSource`), `scrollStrategy: default|virtual`; события `sortChange`, `rowReordered`;
- переопределение: `restoColumn` + `*restoHeaderCell/*restoCell/*restoFooterCell`, `resto-sort`, полная замена `*restoTableHeader/*restoTableBody/*restoTableFooter`, классы `align-left/align-right`;
- в CSS есть классы `row-hoverable`, `non-hoverable`, `row-clickable`, `row-disabled`, `sticky-left/right` (sticky без тени/границы).

### Замеры и состояния
- размеры/цвета: `getComputedStyle(th|td)` — цвета, паддинги, высоты (в примере вышло: header `#f0f6ff`, текст `#212121`, padding `13px 16px`, строка 46.9 vs 36 в макете, `th border-right: 0px`).
- `:hover`/selected JS-ом не сработать → перебор `document.styleSheets` → правила `tr:not(.non-hoverable):hover { background-color: rgb(238,238,238) }`, `row-disabled { color: rgb(189,189,189) }`. Это доказательство расхождения hover `#eee` vs `#f5f5f5` в макете и того, что класс `row-disabled` существует.
- наличие/ui-элементов: `querySelectorAll('[class*=resize|drag|handle]')` и `mat-icon` тексты (`more_vert` = единственный способ скрытия колонок) — так отделяется «механизм есть» от «UI как в макете нет».

### Выгрузка стенда без раздувания контекста
SPA (Angular + `resto-doc-*` веб-компоненты): `web_extract` → 403, поэтому браузер. На маршрут — `innerText` узла `resto-doc-component-viewer`, складывать в `docs_dump.json` в workspace, печатать отфильтрованно (выкидывать строки вида `Product 0…`/числа) и не более 9 КБ на вывод. Список примеров собирать по `resto-doc-example-viewer` id (`dynamic-table-<slug>-component`) — это и есть перечень реализованного. Пункты меню доки могут быть 404 (`/components/table/column-service`) — проверять `location.pathname`.

## 3. Форма ответа (проверено на этой задаче)

1. Что сверялось: node id, версия пакета, отметка deprecated.
2. «Что уже совпадает» — со ссылкой на версию из changelog.
3. Таблица `паттерн (node id) → состояние в коде`: ✅ есть / ⚠️ частично (и что именно) / ❌ нет.
4. «Замеры Figma → верстка» числами (цвет/паддинг/высота/токен).
5. Задачи: `T0` визуал и токены как предусловие, затем по паттернам — состав работ + критерии приёмки в терминах поведения («заполнили последнюю ячейку — новая пустая строка появилась сама»), а не в терминах кода.
6. Вопросы к дизайнерам — где макет допускает два чтения (три варианта разделителей = конфиг или один; «не более 2 иконок» = какие; группировка строк — в таблицу или в tree).
7. В конце — предложить оформить в Jira/GitLab, а не создавать самому; найденное рядом (404 у страниц доки) — отдельным блоком.

## Pitfalls
- Не делать вывод «нет» по памяти: `row-disabled`, `row-clickable` и zebra-переменная `--resto-table-surfase__zebra` в коде есть, хотя в API-странице их не видно. Сначала CSSOM/примеры, потом формулировка статуса.
- Статус `⚠️` писать с уточнением («механизм есть, UI-состояний нет»), иначе разработчик читает как «не начато».
- `python scripts/figma_mcp.py shot <node> <slug>` пишет в `scripts/figma/` — каталог удалять после разбора.
- Кириллица в коде `browser_exec` роняет харнесс: только ASCII в скриптах, русский — в ответе.
