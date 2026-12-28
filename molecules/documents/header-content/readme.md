# header-content — продуктовая конфигурация «Документы»

Продуктовая молекула DSBlocks для раздела «Документы» на базе
[`molecules.base.header-content`](../../base/header-content/readme.md). Покрывает журнал документов и
карточки (создание / редактирование / просмотр) по типу и статусу документа. **Своего HTML/CSS/поведения
не дублирует**: разметку, стили, поиск, меню и события даёт база; папка «Документов» содержит только
продуктовые правила и тонкий адаптер.

- **DSBlocks id:** `molecules.documents.header-content`
- **Родитель:** `molecules.base.header-content` (один уровень)
- **Область:** `documents`, уровень `molecule`, платформы `desktop`, версия `1.1.0`
- **Файлы:** `manifest.js`, `config.js` (продуктовые правила — единственный источник), `header-content.js`
  (тонкий адаптер `resolve/apply/applyAll` → `HeaderContent.render` + hook события), `header-content.css`
  (только переменная базовой молекулы), `demo.html`, `demo-cases.html`, `readme.md`, `for-ai.md`, `layouts.js`
- **Демостенды:** [`demo.html`](demo.html) — переключение режима/типа/статуса/номера;
  [`demo-cases.html`](demo-cases.html) — три готовые шапки.

## Подключение

```html
<script src="../../../connect.js" data-no-header data-no-sidenav data-app="documents"
        data-blocks="molecules.documents.header-content" defer></script>

<header id="docHeader" data-ds-block="molecules.documents.header-content"
        data-doc-mode="edit" data-doc-type="purchase-invoice"
        data-doc-status="draft" data-doc-number="23460"></header>
```

Базовая молекула приходит автоматически как `parent`; `DocumentsHeaderContent` читает правила из
`config.js`, вычисляет Settings и вызывает `HeaderContent.render(host, baseConfig)`. **Внутреннюю
разметку `.hc`, кнопки и меню в страницу копировать не нужно** — хост остаётся пустым. Реальная страница
пилота — `ProtoApp-Draft/Склад/Документы/documents.html` (журнал документов).

### Данные страницы (атрибуты хоста)

- `data-doc-mode`: `journal` | `create` | `edit` | `view` (по умолчанию `journal`).
  Черновик, открытый из журнала, — это `mode: 'edit'` + `status: 'draft'` (правило `draft-standard`:
  «Сохранить» / «Провести», меню ⋮ «Копировать» / «Удалить»); сочетание `view` + `draft` резолвер помечает
  как требующее уточнения (`clarifications.modeStatus`).
- `data-doc-type`: ключ типа из таблицы ниже или русское название (например, `purchase-invoice` или
  `Приходная накладная`).
- `data-doc-status`: `draft` | `posted` (по умолчанию для `create`/`edit` — `draft`, для `view` — `posted`).
- `data-doc-number`: номер документа (подставляется в заголовок `{type} № {number}`).
- `data-doc-title`: явный заголовок (перекрывает шаблон; для `create` без номера у «Акта списания» —
  «Новый акт списания»).
- Хуки страницы для поиска: `data-hc-search-id`, `data-hc-search-title`, `data-hc-search-status-id`,
  `data-hc-search-custom` (если поиск обслуживает скрипт страницы — как в `documents.html`).

Продуктовые действия журнала имеют стабильные DOM-id для интеграции со страницей:
`btnRefresh`, `btnHeaderFilters` (Badge `#filterDotHeader`), `btnCreate` (см. `config.js`).

## Продуктовые правила (`config.js`)

| Параметр | Где в `config.js` | Значение |
|---|---|---|
| Тип документа | `types.<key>.label` / `.rule` | 13 типов; `inventory` — правило не задано |
| Режим | `rules.*.modes` | `create` / `edit` / `view` (+ `journal` отдельно) |
| Статус | `statuses` | `draft` — «Черновик» (`warning filled`), `posted` — «Проведён» (`positive filled`) |
| Заголовок и номер | `title.withNumber` / `title.withoutNumber`, `data-doc-number`, `data-doc-title` | `{type} № {number}` / `{type}`; «Новый акт списания» для `write-off-act` в `create` без номера |
| Поиск | `rules.*.search` | `true` / `false` (часть `search` базы) |
| Кнопки: состав, названия, порядок, приоритет | `actions`, `rules.*.actions`, `priority`, `primary` | меньший `priority` — левее; `primary: true` — акцентная крайняя справа |
| Иконки | `actions.*.icon/iconSource`, `card.backIcon`, `card.menuIcon` | журнал: Material Icons `sync`, `filter_list`, `arrow_drop_down`; карточка: базовые SVG `arrow-back`, `more-vert` |
| Дополнительные действия | `rules.*.menu`, `menu.items`, `menu.pendingLabel` | меню `more-vert` в карточках; у проведённого документа (`view-posted`) — Изменить / Продублировать / Удалить |
| Переход к проводкам | `rules.*.actions` → `postings`, `rules.*.postings: 'menu'`, `types.*.postings: 'menu'`, `input.postings: false` | проведённый документ: меню ⋮ — пункт «Проводки» (`#miPostings`) после «Изменить»; права нет — пункта нет; кнопки «История» в шапке нет |

### Таблица типов и правил

| Ключ типа | Название документа | Правило черновика (`create`/`edit`, `draft`) | Поиск | Кнопки (порядок) |
|---|---|---|---|---|
| `purchase-invoice` | Приходная накладная | `draft-standard` | есть | Сохранить → Провести |
| `expense-invoice` | Расходная накладная | `draft-standard` | есть | Сохранить → Провести |
| `return-to-supplier` | Возврат поставщику | `draft-standard` | есть | Сохранить → Провести |
| `return-from-customer` | Возврат от покупателя | `draft-standard` | есть | Сохранить → Провести |
| `cooking-act` | Акт приготовления | `draft-standard` | есть | Сохранить → Провести |
| `service-acceptance-act` | Акт приема услуг (алиас: Акт приёма услуг) | `draft-standard` | есть | Сохранить → Провести |
| `service-provision-act` | Акт оказания услуг | `draft-standard` | есть | Сохранить → Провести |
| `sale-act` | Акт реализации | `draft-standard` | есть | Сохранить → Провести |
| `processing-act` | Акт переработки | `draft-standard` | есть | Сохранить → Провести |
| `disassembly-act` | Акт разбора | `draft-standard` | есть | Сохранить → Провести |
| `internal-transfer` | Внутреннее перемещение | `draft-internal-transfer` | **нет** | Сохранить → Провести |
| `write-off-act` | Акт списания | `draft-write-off` | **нет** | Сохранить → Списать |
| `inventory` | Инвентаризация | — (не задано) | — | — (требует уточнения) |

- Все карточки: стрелка назад, статус и меню `more-vert`; подпись и слот «После заголовка» выключены.
  Иконка пункта меню — Menu item/Icon color (Icon/Primary #616161), у негативного пункта — Menu item/Negative/Icon color (#FF5252).
- `view` + `posted`: поиск, кнопка «Изменить» (accent filled, primary), меню `more-vert` (состав требует
  подтверждения макетами).
- Кнопки карточек: «Сохранить» — neutral outlined (priority 20, secondary); «Провести» / «Списать» /
  «Изменить» — accent filled (priority 30, primary). Иконки этих кнопок в источнике не заданы — текстовые.

## API и события

`window.DocumentsHeaderContent`:

| Метод | Назначение |
|---|---|
| `resolve(input)` | вход `{ mode, type, status, number, title, parts, actionOverrides }` → `{ ok, mode, type, status, title, statusBadge, parts, actions, menu, needsClarification }`; `parts` переключает части шапки, `actionOverrides[key]` переопределяет параметры действия (`label`, `style`, `domId`/`elId`, `hidden`, `disabled`, `title`, `ariaLabel`, `badge`, `attrs`) |
| `apply(root, input?)` | вычислить конфигурацию (без `input` — из `data-doc-*`), отрендерить хост базовым `HeaderContent.render(host, baseConfig)` и подключить hook события; возвращает `res` |
| `applyAll(scope?)` | применить ко всем `[data-ds-block="molecules.documents.header-content"]` |

Правила читаются из `window.DocumentsHeaderContentConfig` (`config.js`). События:

- базовое `header-content-action` (кнопки, меню, стрелка) и `header-content-search` (поиск) — от базовой
  молекулы; для совместимости адаптер пересылает действие как `documents-header-action` (`bubbles`) на
  корне хоста: `detail = { action, label, kind: 'button' | 'menu' | 'back', blockId, config }`;
- `detail.config` — вычисленный `res` продукта (`mode`, `type`, `status`, `actions`, `menu`, …).
- Меню, поиск и клавиатуру обслуживает базовая молекула; при `data-hc-search-custom` поиск остаётся
  за страницей (страница сама открывает поле, фильтрует и закрывает — см. `documents.html`).

## Визуальные основы

- Компоненты: Button (`ds-btn`, M), Button icon (`ds-btn-icon`, M), Button group
  (`ds-btn-group--horizontal`), Search XS/S, Status, Text UI, Menu, Divider, Icon size.
- Токены/переменные: базовый `header-content.css` (`--ds-space-*`, `--hc-*`, типографика/цвета ДС);
  продуктовый CSS задаёт только `--hc-right-gap: var(--ds-space-6x, 24px)` (зазор поиск↔действия в
  «Документах» — 24 по `fixes.md` 14.12.2026). Своих цветов, размеров и шрифтов продуктовая папка не вводит.

## Требует уточнения (не придумано)

1. **Инвентаризация** — правило шапки для типа не задано; `ok: false`, действий нет.
2. **Содержимое дополнительного меню карточек** (`more-vert`) — не задано; в `config.js` `menu.items` пусто;
   в демо показывается заглушка «Требует уточнения», это не продуктовый пункт.
3. **Просмотр проведённого (`view` + `posted`)** — дополнительное меню: наличие и состав требуют
   подтверждения макетами; стиль кнопки «Изменить» также требует подтверждения.
4. **Редактирование черновика акта списания** — правило «Новый акт списания» задано для создания; для
   `edit` применён тот же набор с пометкой в `needsClarification`.
5. **Сочетания mode/status вне `create|edit + draft` и `view + posted`** — не заданы; резолвер помечает
   `ok: false`, добавляет пояснение и использует конфигурацию по статусу.
6. **Иконки кнопок карточки** — в источнике не заданы; кнопки текстовые.
7. **Заголовок в режиме создания без номера** для типов, кроме акта списания — берётся название типа;
   если продукт требует шаблон «Новый …» для других типов — уточнить.

## Демостенды и реальная страница

- [`demo.html`](demo.html) — переключатели режима/типа/статуса/номера; лог действий и поиска.
- [`demo-cases.html`](demo-cases.html) — три состояния: черновик приходной, создание акта списания,
  просмотр проведённого перемещения.
- `ProtoApp-Draft/Склад/Документы/documents.html` — реальная страница журнала документов: шапка-хост
  `molecules.documents.header-content`, поиск страницы через `data-hc-search-custom`, действия с
  `#btnRefresh`, `#btnHeaderFilters`, `#btnCreate`.
