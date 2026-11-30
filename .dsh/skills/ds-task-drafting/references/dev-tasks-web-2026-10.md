# Задачи разработчикам по компоненту ДС — проект WEB (факты 2026-10)

Проверено 2026-10-21 при постановке задач по компоненту Table (@iiko/table, RestoTable 22.0.2).

## Куда кладём

- Проект **WEB** — бэклог фронтенда iikoWeb; пакеты UI-кита (`@iiko/table`, `@iiko/tooltip`, …) ставятся здесь, а не в PB.
- Эпик **WEB-13316 «UI kit»** (Epic, Открытый, reporter mtalalaev). Дети (~78): «Создать компонент X» (2025) и «Доработка X» (07.2026: reporter egraf, assignee mbelousov, компонент `UI Kit`, Backlog).
- Продуктовые требования — PB-история «Design System: <Компонент>» (для Table — **PB-6985**, Grooming). В «Доработка X» блок «Продуктовые требования: PB-XXXX» + API frontend-common + Figma.
- Для Table уже есть **WEB-21403 «Доработка Table»** (Backlog, mbelousov, UI Kit) со ссылкой на ту же страницу Figma (node 52954-1252) и на PB-6985 → новые задачи связывать с ней (Relates to), второй зонтик не плодить.
- Смежные открытые задачи, проверять до создания: **WEB-23519** (директива пересчёта ширин resto-table), **WEB-16411** (sticky groups в RestoTreeTable), **WEB-17396** (компонент фильтров не соответствует дизайну). Закрытые для истории: WEB-11000 (создание Table), PB-6180 (референсы состояний Table).

## Поля инстанса

- Типы WEB (id): Ошибка 1, Новый функционал 2, Задача 3, Запрос на доработку 4, Подзадача 5, Epic 14. Также: Functional Specification 10000, Hotfix 18.
- Приоритеты (весь инстанс): `1 - Must have`, `2 - Should have`, `3 - Nice to have`. High/Medium/Low не существует.
- Компоненты WEB (182 шт.), полезные: `UI Kit`, `Components`, `doc`, `frontend`, `AI`.
- Метки WEB: латиница (`Frontend`, `Backend`, `core_web_frontend`), кириллица тоже допустима (есть `ВиТ`).
- Epic Link = `customfield_11441` (в WEB работает и на PB-эпики), Epic Name = `customfield_11443`.

## Что дало ревью документа по Table (образец чек-листа)

Сходилось: 18 задач в эпике (13 по макету + 5 «не из макета») + 1 отдельный тикет; P1 6 / P2 9 / P3 3.

Найдено: зебра и selected описаны в трёх задачах (З1/З5/З10); «хедер по макету (сейчас 52)» без целевого числа; hover `#f5f5f5` совпадает с зеброй `#f5f5f5`; метка `не-из-макета` у задач, закрывающих требования макета; «Создать группу ниже» (З7) зависит от группировки (З15), но в порядке выполнения нет; DoD требует пример+changelog, а в приёмках нет; перегруженная задача (состояния ячейки + chips-ячейка); футер страницы внутри задачи таблицы; нет оценок, исполнителя, компонента Jira; длинные тире.

## Питфоллы проверки

- **createmeta врёт пустотой**: `/rest/api/2/issue/createmeta/WEB/issuetypes/4` → `fields: []`; старый `/issue/createmeta?projectKeys=…&issuetypeIds=…` → `ЗАПРОС НЕ СУЩЕСТВУЕТ`. Поля брать из живой задачи того же типа: `GET /issue/<key>?fields=*all`; наличие эпик-линка в проекте — JQL `"Epic Link" is not EMPTY`.
- **HTTP 200 у docs-SPA ≠ страница есть**: `frontend-common.iiko.ru/components/table/column-service` отдаёт 200 (Angular fallback), реально «Page Not Found». Проверять только браузером, не `curl -w %{http_code}`.
- **`type` в JQL**: `type != "PB Design"` → `Значение 'Подзадача' отсутствует для поля 'type'`. Писать `issuetype` в кавычках, подзадачи — `issuetype not in (subtaskIssueTypes())`.
- **Русские `~` и URL в JQL** дают ложные нули/попадания — гонять по одной словоформе и пересекать локально.
- **Figma: доступ ЕСТЬ, проверять API, а не домен.** `www.figma.com` из корп. контура → 403 CloudFront, из-за чего я ошибочно доложил «токена нет»; на деле токен лежит в скрытом `/opt/data/.figma-token` (`GET /v1/me` → 200, аккаунт юзера). Проверка доступа = `GET /v1/me`, а не открытие ссылки в браузере.

## Итог правок документа по Table (редакция 2)

18 задач → **20**: добавлены «З6б. Chips input как тип редактируемой ячейки» (2d) и «З12б. Футер страницы (отдельный компонент)» (2d); плюс 1 отдельный тикет по доке (404 на семи пунктах навигации). P1 6 / P2 10 / P3 4.

Что сделано по чек-листу:

- у З1, З5, З10 появились блоки «Границы задачи»: З1 — значения существующих состояний, З5 — новые состояния строки (active / selected / zebra / disabled), З10 — только флаги конфига;
- у З2 «Скрыть столбец» ограничен пунктом меню, панель столбцов осталась в З9;
- в разделе 3 объяснено, что значит `не-из-макета` и как метка сочетается со ссылкой на требование макета (З15, З16);
- «Порядок выполнения» дополнен зависимостью З7 → З15; в шапку вынесено правило «пример в `table/examples` + changelog входит в приёмку каждой задачи»;
- добавлен раздел «Связи, которые нужно поставить» (PB-6985, WEB-21403 к эпику; WEB-17396 к З2; WEB-23519 к З14; WEB-16411 к З15; PB-6180 к З5/З6);
- приложения: В — предложение по оценкам (≈47d на 21 тикет, помечено как несогласованное), Г — заведение в Jira (WEB, `UI Kit`, три варианта контейнера), Д — что осталось решить (контейнер, оценки, высота хедера из узла 60098-45424, пара hover/зебра `#f5f5f5`).

## Метки и ссылки на доки компонента (2026-10-21)

Метки из документа юзера проверены по инстансу: `table` — 0, `iiko-table` — 0, `figma-ds` — 0, `не-из-макета` — 0 задач, то есть набор новый: таких меток в Jira нет.

Что стоит у команды и в дизайн-серии (2026-10-21): компонент UI Kit (86 задач) — `core_web_frontend` 31, `frontend` 9, `Frontend` 7, `UI` 1; серия «Доработка …» (16 задач) — без меток вообще; дизайн — `prodDesign` 165 (74 за год), `DS_Mobile` 39, `DS_Organism` 7, `WebKDS` 21, `DesignConsultation` 12. Топ инстанса WEB+PB за год: Backend 2522, Frontend 1699, Дежурство 419, ВиТ 407, frontend 255, EDM 218, Nomenclature 122.

**Итоговое решение юзера — ровно две метки: `DS_Table` + `core_web_frontend`** — на эпике, всех задачах и тикете по доке. Принятые аргументы: `DS_` — существующая конвенция серий (`DS_Mobile`, `DS_Organism`); `core_web_frontend` — фактическая метка команды компонентов; `table`/`iiko-table` — дубли, `figma-ds`/`не-из-макета` описывают источник, который и так виден по разделам документа. Регистр значим: `DS_Table`, не `ds_table`.

Инвентарь меток: `GET /rest/api/2/jql/autocompletedata/suggestions?fieldName=labels&fieldValue=DS_` → `DS_Mobile`, `DS_Organism`; частоты — JQL `labels is not EMPTY` + пагинация по 1000 с `fields=labels`. Несуществующая метка даёт `total: 0`, а не ошибку — так и проверяется «такой метки нет».

Страницы доки (проверены в браузере, не только curl):

- `components/table/examples` — 13 примеров: Simple table; Table with virtual scroll; Table with virtual scroll and custom cells; Table with selection; Table with custom header, body and footer; Table with elements reorder; Table with sticky columns; Table with editable cells; Custom empty message; Resizable columns; Column reorder; Column visibility; Table with cell selection.
- `components/table-grid/examples` (старый, источник паритета) — 11: Changing data on the fly; Complex example; Custom cells; Data tree mode; No data screen; Group by; Using with material tabs; Movable rows; Searching and filtration; Selectable rows check example; The simplest example.
- Привязка задач паритета к примерам: смена набора колонок — «Changing data on the fly» (APPLY FIRST/SECOND COLUMN DEFINITIONS SET); группировка — «Group by»; высота строки — «Changing data on the fly» (CHANGE ROW HEIGHT); поиск — «Searching and filtration».
- Список примеров снимается со страницы одной строкой: `[...document.querySelectorAll('button[aria-label^="Copy link to"]')].map(b=>b.getAttribute('aria-label').replace('Copy link to ','').replace(' example to the clipboard',''))`.

## Компоненты ДС в задачах (2026-10-21)

Юзер: «Может прописывать ещё компоненты которые будут использоваться тут? Т.е компоненты, бейдж, селект, батон и т.д.», затем «на сайте компонентов может не быть… нужно ещё забирать названия компонентов из фигмы… они в примерах должны быть также прописаны».

Инвентарь библиотеки — левое меню сайта компонентов (~49 пунктов): Alert, Autocomplete, Button, Button toggle, Card, Checkbox, Chips, Confirm, Cookie banner wrapper, Custom autocomplete, Dialog, Documentation Panel, Ellipsis, File manager, Filtering and sorting, Highlight, Icon, Image tools (viewer / media uploader), Input dialog, Input number, Option, Radio, Ripple, Select list, Select(deprecated), Shell: Auth / Dynamic panel / Header / Language select / Menu / News / Page title / Range selector / Search / Select resto / Toolbar, Slide toggle, Status, Stepper, Table, Table confirm, Table grid, Theming, Tooltip, Tree table, User Agreement WC.

- `Badge` в библиотеке нет — есть `Status`; отдельного `Menu` нет — только `Shell: Menu` (меню приложения).
- `filtering-and-sorting` подтверждён страницей примеров: Dropdown filter, General filter, Quick filters, Quick filters with all filter (+ singleton filter). Имена подкомпонентов из документа совпали с библиотекой.
- Разложено по задачам Table: З2 — `Filtering and sorting` (dropdown/general/singleton filter), `Checkbox`, `Button`, `Icon`, `Option`; З3 и З4 — `Icon`; З5 — `Checkbox`; З6 — `Input number`, `Select list`, `Autocomplete`, `Icon`; З6б — `Chips`, `Option`, `Icon`; З7 — `Button`, `Icon`, `Tooltip`, `Ellipsis`; З9 — `Checkbox`, `Button`, `Icon`, `Ellipsis`; З11 — `Button`, `Icon`; З12 — `Filtering and sorting` (quick filters); З12б — `Button`; З13 — `Icon`; З1, З8, З10, З14–З18 — «нет, только токены / конфиг / API».
- Два места, где библиотека не закрывает: меню строки «3 точки» (З7) и поле поиска по таблице (З17) — вынесены в открытые вопросы задач, а не заменены самоделкой.
- Figma: токен найден (`/opt/data/.figma-token`), инвентарь по узлам снят — см. следующий раздел. Строки «Компоненты ДС» в задачах заменены с библиотечных на Figma-имена.

## Figma: реальные имена компонентов по узлам (2026-10-21)

Файл `CJBjyS1OnRXqiOqaXYVCVd`: `/components` = **1364** записи (варианты), `/component_sets` = **138** наборов. Метод: `nodes?ids=<батч 4>` → обход `type == "INSTANCE"` → имя из `node.name` (скрипт `figma-api/scripts/node_component_inventory.py`).

- **Сайт компонентов неполный** — в Figma есть `Badge`, `Menu item`, `Search`, `Table 2 lvl`, `Table footer`, `Table Chips Input`, `Chips input cell`, `Input cell`, `Select cell`, `Form field cell`, `Element cell`, `Element left/right`, `Text UI`, `Icon size`, `State`. Мои прежние утверждения «бейджа нет / меню нет / поиска нет» были неверны именно из-за сверки только с сайтом (юзер: «на сайте компонентов может не быть… нужно ещё забирать названия из фигмы»).
- Разложение по задачам Table: З1 — `Table header cell`, `Table content row/cell`, `Element cell/left/right`, `Text UI`, `Icon size`, `State`, `Checkbox`, `Divider`; З2 — `Table header row/cell`, `Table content row/cell`, `Checkbox`, `Icon group`, `Divider`, `Menu item`, `Button`, `Badge`; З3 — `Table header row/cell`, `Table content row`, `Icon group`, `Divider`, `Icon left/right`; З4 — `Table 2 lvl`, `Table header row/cell`, `Table content row/cell`, `Icon group`, `Status`; З5 — `Table content row/cell`, `Checkbox`, `Button icon`, `Button`, `Icon group`, `Icon-img size`, `State`; З6 — `Table content cell`, `Element cell/left/right`, `Text UI`, `State`, `Icon size`, `Form field cell`, `Input cell`, `Select cell`; З6б — `Chips input cell`, `Chips Input`, `Chips`, `Icon size`, `Element right`; З7 — `Menu item`, `Button`, `Icon group`, `Divider`, `Badge`; З8 — `Table content row`, `Table header row`, `Icon group`; З9 — `Checkbox`, `Menu item`, `Button`, `Divider`, `Icon group`; З10 — `Table content row/cell`, `Icon group`, `Status`; З11 — `Table content row`, `Form field cell`, `Select cell`, `Input cell`, `Button`; З12/З12б — `Table cell`, `Text default`, `Icon left/right`, `Icon-img size`, `Button`, `Status`, `Badge`, `Divider`, `Navigation controls`; З13 — `Table content row/cell`, `Icon group`, `Table header row`; З14–З18 — нет (API/конфиг).
- Внутренние части таблицы (`Table header cell`, `Table content row/cell`, `Element cell`, `Text UI`, `State`, `Icon size`) — это части самого компонента `Table`, а не отдельные библиотечные сущности; в задаче их отделять от `Checkbox`/`Button`/`Badge`.
- **Проверка ссылок тем же прогоном:** `nodes.<id> = null` = битый id. Нашлось: `60058:52881` (З3, вариант с Dividers) и `63590:61491` (З11, добавление столбцов) — узлов в файле нет; `61767:35497` (З6, ошибка пересечения) — пустой контейнер, 0 инстансов; `59207:20759` (З1, «футер») — внутри один `Divider`, похоже, ссылка не на весь футер (в файле есть компонент `Table footer`).

## Поле «Этап» убрано (2026-10-21)

Юзер: «Тип: Запрос на доработку Приоритет: P1 … Этап: 4 — тут не понял. Что такое тип? Приоритет 1 но этап 4? Тоже не понятно», затем «Я не знаю смотри сам».

- Убрано из шапки всех задач (было у 16 из 20; у З14–З18 не было изначально), чтобы рядом с приоритетом не читалось как противоречие.
- Взамен: в «Порядок выполнения» добавлена оговорка «цифры 1-7 — это очередь работ, а не важность; важность в поле Приоритет», в «Как использовать» — «порядок один на весь эпик, в задачах только реальные зависимости».
- Реальные связи вынесены строками `**Зависимость:**`: З8 — после З3 (общий синий индикатор вставки), З9 — после З14, З11 — после З14 и З9.

## Проверка «ничего не создано» и доставка

- Ответ на «ты же не создал задачи?» — двумя JQL, не словами: `labels in ("iiko-table","figma-ds","table","не-из-макета") AND created >= "2026-10-20"` → 0 и `reporter = asukharev AND created >= "2026-10-20" AND issuetype not in (subtaskIssueTypes())` → 0.
- Итоговый документ юзеру — md с «Содержанием» и `**Коротко:**` под каждым заголовком; собирается скриптом из готового файла (TOC по заголовкам `## З<n>.`, вставка коротких строк по словарю).
- **Вложение**: `MEDIA:/opt/data/table-jira-tasks.md` работает; `MEDIA:/opt/data/Таблица - эпик и задачи Jira.md` (кириллица + пробелы) дал битую ссылку «Open» — юзер: «ничего не открывается, не скачивается». Копировать под ASCII-именем и отдавать заново.

## Компоненты — подписями у пунктов, собранные — только верхним уровнем (финал 2026-10-21)

- Юзер: «Я думал ты подпишешь прямо тут у пунктов какие компоненты используем… Нет? Так будет хуже?» → **inline лучше**: отдельная строка `**Компоненты ДС (Figma):**` отменена, имя ставится в конце каждого пункта «Что сделать» («- панель фильтра … - `Menu (Container)`;»). Где пункт про состояние/конфиг/событие — «компонент не нужен» / «своего компонента нет».
- Юзер: «Тут скорее всего один готовый компонент в сборе используется `Menu (Container)`, поэтому внутренности возможно расписывать не обязательно… хотя если они не сделали внутренности, тогда может и стоит».
- **Проверено обходом поддерева инстанса** (не всего узла): в `Menu (Container)` внутри лежат `Menu item`, `Checkbox`, `Divider`, `Button`, в части вариантов `Input Datepicker` → панель собрана, внутренности не перечисляем. Итог в задачах: З2 панель фильтра и З9 панель столбцов — `Menu (Container)` (в скобках «внутри уже собраны …»), З7 меню строки — «внутри `Menu (Container)`». Отдельными именами оставлено только то, чего в компоненте нет (напр. фильтр по типу столбца: `Input Datepicker`, `Select item`).
- Внутренности ячеек (`Table content cell`, `Element cell`, `Text UI`, `State`) оставлены намеренно: задачи как раз про состояния/текст/иконки внутри ячейки.
- Техника проверки «собрано или нет»: найти INSTANCE по имени → рекурсивно пройти ЕГО `children` и собрать имена вложенных инстансов; если нужные части внутри — это assembled-компонент.

## Ссылки на конкретные БЛОКИ вместо больших секций (2026-10-22)

Юзер: «Кажется часто ссылки идут прилинкованы на сам большой сегмент макет и написано какой блок. А можно сразу ссылки на блоки давать, чтобы не искать по куче блоков где какой» + пример `node-id=63620-120484`. Переведено на прямые ссылки во всех задачах.

Структура секции механик: `SECTION «Table (Examples)» 63611:59291` → `63620:108015` → блоки-секции (`62819:50410`, `63142:34118`, `62819:73407`, `63142:49814`, `63357:38338`, `62819:87465`, `63357:55832`, `63590:44678`, `63360:84330`, `63590:65322`, `63608:89721`, `63593:83054`) → внутри каждой `INSTANCE «Header components»` + `FRAME 1000001962` → в нём сами блоки-фреймы. Имя блока бесполезно (`Frame 1000001840`), подпись = первый `TEXT` внутри.

Собранная карта (все id проверены, открываются):

- Сортировка/фильтры, секция `62819:50410`: Сортировка `62819:57232`; Фильтрация `62819:58072`; Сортировка + фильтрация `62819:70000`; Фильтры колонки `63620:120359`; **Показать столбцы `63620:120484`**; **Кнопки-иконки в строке при наведении `63620:120562`**.
- Разделители `62819:73407`: без разделителей `62819:73423`; на весь столбец `62819:73534`; короткие `62819:73628`. Перетаскивание колонок `62819:87485`.
- Двухуровневый хедер `63142:34118`: `63142:34121` и «Раскрытие столбцов вправо» `63142:36631`. Выравнивание — `63620:120190` внутри «Внешний вид таблицы» `63360:84330`.
- Состояния строки `63357:38338`: Hover `63357:38341`, Кликабельность `63357:38420`, Selected `63357:46845`, Disable `63357:49057`.
- Перетаскивание строк `63357:55832`: «Drag n drop в ячейке» `63357:55835`, «Drag n drop + чекбокс» `63357:61633`.
- Внешний вид `63360:84330`: Зебра `63360:84333`, Таблица с бордером `63360:86739` (там же Выравнивание `63620:120190`, Вложенная иерархия `63360:87155`, Строка-папка `63360:93190`).
- Добавление строк `63590:44678`: «Вариант 1: кнопка над таблицей» `63620:105540`, «Вариант 2: автоматическое добавление» `63590:49566`.
- Футер `63590:65322`: «Фтуер таблицы (table row)» `63590:65325`, «Футер страницы (нужен компонент)» `63593:72928`, «Футер таблицы + футер страницы» `63620:108216`.
- Раскрытие позиций `63593:83054` → блок `63593:83057`. Редактируемые ячейки `63608:89721`: Input `63608:89724`, Select `63608:93749`, «Не все ячейки можно редактировать» `63608:95274`.

⚠️ Файл перестраивают: `63357:71265` («Фильтры и действия»), `63142:42762` («Выравнивание»), `60058:52881`, `63590:61491`, `61767:35497` на 22.10 в файле отсутствуют (`nodes.<id> = null`), их содержимое переехало в соседние секции. Перед постановкой собирать карту блоков заново, битые ссылки помечать в задаче, а не оставлять молча.

## Перепроверка состояний после правок дизайнера (2026-10-22)

Юзер: «В фигме в компонентах в ячейке строки поменял немного данные по ховеру, по еррор и добавил ещё еррор фокус… посмотри ещё раз».

Метод: `nodes?ids=<COMPONENT_SET>` → дети = варианты (`COMPONENT` с именами `Type=Element, State=…` / `State=…`); дальше по каждому варианту читать `fills`/`strokes` корня и цвета `TEXT`-узлов. Списки состояний берутся из имён детей, а не из `componentPropertyDefinitions`.

Срез 22.10 (значения для задач):

- `Table content cell` `52954:1253` — 12 вариантов, добавлен `Type=Element, State=Error+Focus` (`63649:80680`). Hover — фон `#F5F5F5`; Focus — обводка `#448AFF`; Error — только текст `#FF5252`, обводки нет; Error+Focus — обводка `#FF5252`.
- `Input cell` `60229:74436` (9) — Hover `#EBEBEB`; Focus `#448AFF` + подпись `#448AFF`; Error все тексты `#FF5252` без обводки; Error+Hover `#EBEBEB`; **Error+Focus `#FF5252`** (`63651:82554`).
- `Select cell` `60231:74976` (8) — те же значения, без `Focus+Placeholder`; Error+Focus `63651:82583`.
- `Chips input cell` `60231:75648` (9) — Focus+Placeholder с плейсхолдером `#D6D6D6`; Error — плейсхолдер `#FF5252` без обводки; Error+Hover `#EBEBEB`; Error+Focus `63651:82616`.
- Disabled везде `#9E9E9E`.
- Размеры вариантов: ячейка строки 81×36, `Input cell` и `Select cell` 200×36, `Chips input cell` 296×40 (открытый вопрос — строка с chips выше 36 или chips поджимаются).

### ⚠️ Ложные дефекты: слои вне bbox (исправлено 22.10)

Первая перепроверка дала два «дефекта макета», которых на экране нет — юзер оспорил: «я же поправил все… ты реально смотрел фигму?».

- `Input cell` / `Select cell`, `State=Disable`: в дереве есть красные `Support text` / `Hint text` (`#FF5252`), но они лежат ВНЕ рамки варианта (y ниже bbox) и не отрисовываются. Рендер варианта (`/v1/images/{key}?ids=<id>&format=png&scale=3`) показывает полностью серую ячейку. **Это не дефект макета** — техническая грязь в слоях, в задачи не выносить.
- `Chips input cell` hover: к 22.10 юзер поправил на `#EBEBEB` (в первой выгрузке было `#FFFFFF`) — «разный hover» тоже снят.
- `Input cell` вариант переименован: `Vocus+Value` → `Focus+Value` (опечатка исправлена), у `Chips input cell` осталось `Erro+Focus` — переименовать.
- Правило после этого: **утверждать цвет/дефект только по рендеру**, JSON — гипотеза. Реальные вопросы на 22.10: высота chips-ячейки 40 против 36 и опечатка `Erro+Focus`.

Проверенные рендером значения (совпали с JSON): `Link` — синий текст `#448AFF`, `Edit` — синяя обводка `#448AFF`, `Error+Focus` — красная обводка и красный текст `#FF5252`, `Disable` — серый.
