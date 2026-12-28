# Header Content — продуктовая конфигурация «Документы» (выжимка для AI)

Продуктовая молекула DSBlocks `molecules.documents.header-content` (папка
`molecules/documents/header-content/`). База — `molecules.base.header-content` (приходит по `parent`).
HTML/CSS/поведение базы не копируй; правила «Документов» — в `config.js` (`window.DocumentsHeaderContentConfig`),
адаптер — `header-content.js`. Полное описание — [readme.md](readme.md).

## Как выбрать конфигурацию

1. **Журнал:** `mode: journal` → заголовок «Документы», поиск, действия `Обновить`, `Фильтры`, `Создать`;
   стрелка/подпись/статус/дополнение/меню выключены.
2. **Карточка:** `mode: create | edit | view`, `type`, `status` (`draft` | `posted`), при необходимости
   `number` и `title`. Проверь результат `DocumentsHeaderContent.resolve(input)` или задай `data-doc-*`.
3. **Черновик (`create`/`edit`, `draft`):**
   - накладные/возвраты/акты (кроме перемещения и списания) → поиск есть, `Сохранить` → `Провести`;
   - `internal-transfer` → поиска нет, `Сохранить` → `Провести`;
   - `write-off-act` → поиска нет, `Сохранить` → `Списать`; при `create` без номера — «Новый акт списания».
4. **Проведённый документ:** `view` + `posted` → поиск, меню `more-vert` (`Изменить / Продублировать /
   Удалить`); кнопки «История» в шапке нет — журнала событий документа в iikoWeb и в макетах нет
   (заказчик 27.12.2026).
   Переход к проводкам — действие `postings` (пункт меню ⋮ «Проводки», иконка
   `account_balance_wallet`, `id: miPostings`, после «Изменить»): уходит в меню у всех типов
   (`rules['view-posted'].postings: 'menu'`; у Расходной накладной и Акта оказания услуг —
   `types.*.postings: 'menu'`); кнопки в шапке нет; права на проводки нет → `apply(host, {…,
   postings: false})`, пункта нет. Клик — общее событие `documents-header-action` с
   `action: 'postings'`.
5. **Требует уточнения:** `inventory`, состав меню `more_vert`, сочетания mode/status вне описанных,
   иконки кнопок карточки. Не придумывай — проверяй `needsClarification`.

## Подключение и разметка

```html
<script src="../../../connect.js" data-no-header data-no-sidenav data-app="documents"
        data-blocks="molecules.documents.header-content" defer></script>

<header data-ds-block="molecules.documents.header-content"
        data-doc-mode="edit" data-doc-type="purchase-invoice"
        data-doc-status="draft" data-doc-number="23460"></header>
```

- Хост пустой: разметку `.hc`, кнопки, меню, поиск и иконки строит `HeaderContent.render(host, config)`
  через адаптер. Атрибуты хоста `.hc__actions`/HTML не копируй.
- Атрибуты данных: `data-doc-mode`, `data-doc-type` (ключ или название), `data-doc-status`,
  `data-doc-number`, `data-doc-title`.
- Поиск страницы (хук): `data-hc-search-id`, `data-hc-search-title`, `data-hc-search-status-id`,
  `data-hc-search-custom` — если страница сама открывает/закрывает поле и фильтрует.
- События: базовые `header-content-action` / `header-content-search`; совместимое
  `documents-header-action` (`detail.action`, `detail.label`, `detail.kind`, `detail.config`) на хосте.
- Иконки: карточка — базовые SVG `arrow-back`, `more-vert`; журнал — Material Icons `sync`,
  `filter_list`, `arrow_drop_down`.

## API

- `DocumentsHeaderContent.resolve({ mode, type, status, number, title, parts, actionOverrides })` → `{ ok, mode, type, status,
  title, statusBadge, parts, actions, menu, needsClarification }`.
  `parts` точечно переключает части шапки (`{ search: false, menu: false }`), `actionOverrides` — параметры
  конкретного действия по ключу (`label`, `style`, `domId`/`elId`, `hidden`, `disabled`, `title`, `ariaLabel`,
  `badge`, `attrs`); используется страницами для сохранения подписей/стилей/точек Badge без правки базы.
- `DocumentsHeaderContent.apply(root, input?)` — отрендерить/обновить хост (без `input` читает `data-doc-*`).
- `DocumentsHeaderContent.applyAll(scope?)` — применить ко всем хостам конфигурации.
- Демо: [demo.html](demo.html), [demo-cases.html](demo-cases.html); реальная страница —
  `ProtoApp-Draft/Склад/Документы/documents.html`.
