# molecules/documents — продуктовые разновидности молекул «Документы»

Пилотное продуктовое пространство. Здесь размещаются продуктовые разновидности молекул для
экранов «Документы», использующие общую реализацию из `molecules/base/`.

Канон архитектуры и правил — [docs/blocks-architecture.md](../../docs/blocks-architecture.md).

## Правила

- Сначала проверить готовую разновидность и возможность её штатной настройки; новую создавать
  только при недостатке настроек — на базовой сущности, без копирования её CSS/JS/разметки.
- Разновидность содержит только продуктовое решение «Документов»: состав частей, действий,
  статусов, правила показа, тексты-ключи, хуки и (при необходимости) переменные/модификаторы базы.
- У каждой разновидности — `manifest.js`, `readme.md`, `demo.html`, `preview.html` (гайд), `for-ai.md`
  и `layouts.js`; разметка и поведение — только в базовой сущности.
- Цвета, размеры, типографика — только из новой ДС; пробелы — в `Design-System/fixes.md`.

## Продуктовые молекулы

- **`header-content/`** — `molecules.documents.header-content`: одна продуктовая конфигурация шапки
  для всего раздела «Документы» на базе `molecules.base.header-content` — журнал документов и карточки
  (создание / редактирование / просмотр) по типу и статусу документа. Правила — в `config.js`, разметка
  и поведение — в базовой молекуле, у продукта тонкий адаптер `header-content.js` и `manifest.js`.
  Описание, правила выбора для ИИ, ограничения и требующие уточнения сочетания —
  [header-content/readme.md](header-content/readme.md), выжимка для AI —
  [header-content/for-ai.md](header-content/for-ai.md), демостенды —
  [header-content/demo.html](header-content/demo.html) и
  [header-content/demo-cases.html](header-content/demo-cases.html).

- **`table-toolbar/`** — `molecules.documents.table-toolbar`: панель управления таблицей (режимы
  `default | selection`, «Выбрано: N», «Провести: N», «Добавить …»); профили `journal`, `goods`,
  `services`, `products`, `ingredients`, `table`. База — `molecules.base.table-toolbar`. См.
  [table-toolbar/readme.md](table-toolbar/readme.md), [for-ai.md](table-toolbar/for-ai.md).
- **`totals/`** — `molecules.documents.totals`: строка итогов таблицы; профили `journal`, `card`,
  `services`, `products`. База — `molecules.base.totals-footer`. См. [totals/readme.md](totals/readme.md).
- **`tabs-bar/`** — `molecules.documents.tabs-bar`: вкладки журнала и карточки; профили `journal`,
  `journal-distribution`, `card`, `card-products`. База — `molecules.base.tabs-bar`. См.
  [tabs-bar/readme.md](tabs-bar/readme.md).
- **`alert-dialog/`** — `molecules.documents.alert-dialog`: диалоги «Документов»; профили
  `save-changes`, `post-invoice`, `delete-product`, `delete-position`, `delete-document`, `result`,
  `confirm`. База — `molecules.base.alert-dialog`. См. [alert-dialog/readme.md](alert-dialog/readme.md).

## Копии только для «Документов» (базовые файлы ДС не меняются)

Заказчик 25.12.2026: всё, что делается для раздела «Документы», живёт в копиях раздела; базовые
файлы дизайн-системы (компоненты, `molecules/base`, `organisms/base`, `components-web/ds-patterns.js`)
не трогаем. Поэтому в разделе есть свои копии:

- **`col-drag/col-drag.js`** — перетаскивание колонок таблиц (`DSPatterns.colDrag.register`) —
  копия для «Документов»; подключается после базового `components-web/ds-patterns.js`.
- **`hint/hint.js`** — подсказка ДС (Hint) у кнопок `Button icon` с `title` — копия для «Документов»
  (`window.DSHint`), раньше лежала в `components-web/components/Hint-Tooltip_DS/`.
- **`table-cells/table-cells.js`** — редактируемые и нередактируемые ячейки таблиц «Документов»
  (`window.DocumentsTableCells`: профили `expense-products`, `purchase-products`, `journal`, `postings`) —
  какие колонки и каким контролом ДС правятся, сверено с админ-панелью iikoWeb (27.12.2026); см.
  [table-cells/readme.md](table-cells/readme.md), правило — `.ai/RULES-web.md` § 15.
- **Значения компонентов ДС, отличающиеся в документах** (Button S / Button icon S: иконка 16,
  паддинг 6; Tabs: скругление верхних углов 8) — только в `table-toolbar/table-toolbar.css`
  (этот CSS подключают только страницы раздела).

Полная карта раздела, профили и правила AI-сборки — [docs/documents-blocks.md](../../docs/documents-blocks.md).

Технический пример этапа 2 (не продуктовая молекула): `ds-blocks-demo/` — разновидность
`molecules.documents.ds-blocks-demo` с `parent`, `deps` и только переопределёнными `settings`;
подключение — `connect.js` с `data-blocks` ([docs/ds-blocks.md](../../docs/ds-blocks.md)).
