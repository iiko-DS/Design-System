# organisms/documents — продуктовые организмы «Документы»

Пилотное продуктовое пространство. Здесь размещаются продуктовые разновидности организмов для
экранов «Документы», использующие общие реализации из `organisms/base/` и молекулы из
`molecules/`.

Канон архитектуры и правил — [docs/blocks-architecture.md](../../docs/blocks-architecture.md).

## Правила

- Сначала проверить готовую разновидность и возможность её штатной настройки; новую создавать
  только при недостатке настроек — на базовой сущности, без копирования её CSS/JS/разметки.
- Разновидность содержит только продуктовое решение «Документов»: состав частей, действий,
  статусов, правила показа, тексты-ключи, хуки и (при необходимости) переменные/модификаторы базы.
- У каждой разновидности — `manifest.js`, `readme.md`, `demo.html`, `preview.html` (гайд),
  `for-ai.md` и `layouts.js`; разметка и поведение — только в базовой сущности.
- Цвета, размеры, типографика — только из новой ДС; пробелы — в `Design-System/fixes.md`.

## Продуктовые организмы

- **`filter-panel/`** — `organisms.documents.filter-panel`: панель «Фильтры» журнала; профили
  `journal` (Тип документа, Статус, Поставщик, Получатель) и `journal-short` (3 поля из макета).
  База — `organisms.base.filter-panel`. См. [filter-panel/readme.md](filter-panel/readme.md),
  [for-ai.md](filter-panel/for-ai.md).
- **`product-picker/`** — `organisms.documents.product-picker`: панель выбора «Выберите товары iiko»,
  «Выберите продукты», «Добавить услугу», «Заменить продукт»; профили `products`, `products-dish`,
  `ingredients`, `services`, `replace-product`. База — `organisms.base.picker-panel`. См.
  [product-picker/readme.md](product-picker/readme.md), [for-ai.md](product-picker/for-ai.md).
- **`requisites/`** — `organisms.documents.requisites`: реквизиты 12 типов документов из Figma
  (`purchase-invoice`, `expense-invoice`, `return-supplier`, `return-customer`, `cooking-act`,
  `write-off-act`, `internal-transfer`, `service-acceptance`, `service-provision`, `sale-act`,
  `processing-act`, `disassembly-act`). База — `organisms.base.requisites`. См.
  [requisites/readme.md](requisites/readme.md), [for-ai.md](requisites/for-ai.md).
- **`change-history/`** — `organisms.documents.change-history`: история изменений документа (Дата ·
  Действие · Ответственный); профили `document`, `card`. База — `organisms.base.change-history`. См.
  [change-history/readme.md](change-history/readme.md), [for-ai.md](change-history/for-ai.md).

Полная карта раздела, профили и правила AI-сборки — [docs/documents-blocks.md](../../docs/documents-blocks.md).
Полноценный organism таблицы не вводится (§ 12.4): таблица собирается классами Table_DS и
молекулами `molecules.documents.table-toolbar` / `molecules.documents.totals`.
