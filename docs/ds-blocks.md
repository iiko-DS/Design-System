# DSBlocks — механизм подключения молекул и организмов

> Реализовано на этапе 2. Канон архитектуры (уровни, базовые/продуктовые сущности, правила
> выбора) — [blocks-architecture.md](blocks-architecture.md); этот документ — как пользоваться
> механизмом.
>
> **Итоговое архитектурное решение (20.12.2026): вариант Б — упрощённый DSBlocks.**
> Полный текст — [blocks-architecture.md](blocks-architecture.md), раздел 12. Ниже описано текущее
> состояние механизма; целевые изменения (шаблон/рендер блока, слоты, генератор каталога — по мере
> подтверждённой необходимости) внедряются поэтапно, без поломки существующих блоков и страниц.

## Зачем

`DSBlocks` подключает базовые сущности и продуктовые разновидности из `molecules/` и `organisms/`
одной строкой в `connect.js`:

- по id находит и загружает `manifest.js` блока;
- сам подтягивает родительскую базовую сущность (`parent`) и зависимости (`deps`);
- подключает ресурсы (`css`, `js`) в правильном порядке: зависимости → родитель → блок;
- не дублирует манифесты и ресурсы, уже подключённые на странице;
- сообщает об отсутствующих зависимостях и циклах, не ломая остальные блоки;
- работает по `file://` без сервера, `fetch`, сборщиков и ES-модулей.

## Файлы

| Файл | Назначение |
|---|---|
| `Design-System/ds-blocks.js` | реестр `window.DSBlocks` и загрузчик (классический скрипт) |
| `Design-System/connect.js` | одна строка подключения страницы; по `data-blocks`/`data-app` вызывает DSBlocks |
| `molecules/<область>/<имя>/manifest.js` | описание блока: `DSBlocks.register({...})` |
| `molecules/<область>/<имя>/readme.md` | документация блока (назначение, состав, подключение) |
| `molecules/<область>/<имя>/demo.html` | демостенд блока (по правилам ДС) |
| `molecules/<область>/<имя>/preview.html` | гайд блока (опционально, по правилам ДС — см. раздел «Демостенды и гайды») |
| `molecules/<область>/<имя>/for-ai.md` | выжимка для AI (опционально, формат как у компонентов) |

Целевой состав пакета по варианту Б (раздел 12 `blocks-architecture.md`): `manifest.js` — метаданные
и схема `settings`, шаблон/рендер (единый источник HTML), при необходимости CSS/JS/assets,
продуктовый `config.js` (правила/справочники), `demo.html`, `preview.html`, `readme.md`. Пилот
`molecules.documents.header-content` переведён на этот состав: правила — в `config.js`, разметка/поведение —
в базовой `molecules.base.header-content` (`HeaderContent.render/mount/update`), у продукта тонкий адаптер
`header-content.js`; манифест продукта хранит только метаданные, `resources` и совместимый `settings.parts`.

Путь манифеста выводится из id: `molecules/documents/header-content` →
`molecules/documents/header-content/manifest.js`.

## ID и области

`id` = `<molecules|organisms>.<область>.<имя>`:

- `molecules` → `level: 'molecule'`, `organisms` → `level: 'organism'`;
- `<область>` — `base` для базовой сущности или идентификатор приложения/модуля (`documents`,
  `nomenclature`, `reports`, …) для продуктовой разновидности;
- `<имя>` — kebab-case; у разновидности может совпадать с именем базовой сущности.

## Формат манифеста (`manifest.js`)

Манифест — обычный классический скрипт, который регистрирует описание в реестре
(без `fetch` и JSON — чтобы работать по `file://`):

```js
DSBlocks.register({
  id: 'molecules.documents.ds-blocks-demo',
  title: 'DSBlocks Demo — разновидность «Документы»',
  description: 'Короткое описание: что это и когда использовать.',
  level: 'molecule',                       // 'molecule' | 'organism'
  scope: 'documents',                      // 'base' | приложение/модуль
  parent: 'molecules.base.ds-blocks-demo', // базовая сущность (у base — null)
  deps: ['molecules.base.ds-blocks-demo-badge'], // дополнительные зависимости
  version: '1.0.0',
  platforms: ['desktop'],                  // ['desktop'], ['mobile'] или оба
  resources: {
    css: ['ds-blocks-demo.css'],           // пути относительно папки блока
    js: [],                                // у разновидности своего JS может не быть
    assets: []
  },
  settings: {                              // переопределения настроек базовой сущности
    title: 'Документы · разновидность',
    parts: { badge: true, actions: false }
  },
  keywords: ['documents', 'разновидность'], // для поиска AI по каталогу
  demo: 'demo.html',                        // демостенд (относительно папки блока)
  guide: 'preview.html',                    // гайд (опционально)
  forAi: 'for-ai.md'                        // выжимка для AI (опционально)
});
```

### Поля

| Поле | Обязательное | Смысл |
|---|---|---|
| `id` | да | уникальный id блока (`<molecules\|organisms>.<область>.<имя>`) |
| `title` | нет | название для каталога и документации |
| `description` | нет | описание: что это и когда использовать |
| `level` | да | `molecule` или `organism`; должен совпадать с id |
| `scope` | да | `base` или приложение/модуль; должен совпадать с id |
| `parent` | для разновидности | id базовой сущности; у `base` — `null`; только один уровень |
| `deps` | нет | id других блоков (массив), подключаются автоматически |
| `version` | да | версия; подставляется в URL ресурсов `?v=<версия>` |
| `resources` | да | `{ css: [], js: [], assets: [] }` — пути относительно папки блока |
| `settings` | нет | настройки сущности; у разновидности — только переопределяемые ключи |
| `platforms` | нет | `['desktop']` (по умолчанию), `['mobile']` или `['desktop','mobile']` |
| `keywords` | нет | ключевые слова для поиска AI |
| `demo` | нет | файл демостенда (обычно `demo.html`) |
| `guide` | нет | файл гайда (обычно `preview.html`) |
| `forAi` | нет | файл выжимки для AI (обычно `for-ai.md`) |

Правила валидации (при нарушении — диагностика `invalid-manifest`, блок не регистрируется):

- `id` формата `<molecules|organisms>.<область>.<имя>`; `level` и `scope` совпадают с id;
- у `base` не может быть `parent`;
- у разновидности (`scope !== 'base'`) обязателен `parent`;
- `parent` — только базовая сущность того же уровня; глубина наследования — один уровень
  (`base → разновидность`);
- `deps` — валидные id, не сам блок;
- `platforms` — только `desktop` / `mobile`.

### Настройки и переопределения

Базовая сущность объявляет `settings` со значениями по умолчанию. Продуктовая разновидность
указывает `parent` и переопределяет **только необходимые** ключи `settings` (глубокое слияние:
объекты сливаются, массивы заменяются целиком). Вариант не копирует CSS/JS/разметку базы;
при необходимости он может добавить свой CSS только с переменными/модификаторами базы.

Общая реализация читает итоговые настройки:

```js
var cfg = DSBlocks.config('molecules.documents.ds-blocks-demo'); // база ← переопределения
// или по элементу-хосту с атрибутом data-ds-block="<id>":
var cfg2 = DSBlocks.configFor(el);
```

## Подключение через connect.js

```html
<script src="../../connect.js" data-blocks="molecules.documents.ds-blocks-demo" defer></script>
```

Атрибуты тега `connect.js`:

| Атрибут | Смысл |
|---|---|
| `data-blocks="id1,id2"` | подключить блоки (через запятую). Работает с манифестами и ресурсами |
| `data-app="documents"` | приложение/область: контекст (`DSBlocks.app`) и короткие id |
| `data-no-header`, `data-no-sidenav`, `data-mobile`, `data-auto-mobile`, `data-molecules` | как раньше — существующие способы подключения не менялись |

Полные id (`molecules.base.x`, `molecules.documents.x`) — основной способ. Короткие id
(`molecules.<имя>` или `<имя>`) при заданном `data-app` разрешаются сначала в разновидность
приложения (`<level>.<app>.<имя>`), затем в базовую сущность (`<level>.base.<имя>`). Если варианта
приложения нет, загружается база и пишется диагностика `base-fallback` (см. «Защита от дублей и
ошибки») — тихой подмены нет; для новых страниц предпочтительны полные id.

Пример: несколько сборок сразу, короткий id и защита от дублей:

```html
<script src="../../connect.js" data-no-header data-no-sidenav data-app="documents"
        data-blocks="molecules.ds-blocks-demo,molecules.documents.ds-blocks-demo,molecules.base.ds-blocks-demo"
        defer></script>
```

Порядок загрузки определяется графом: зависимости (`deps`), родитель (`parent`), затем блок.
Для примера выше: `molecules.base.ds-blocks-demo` → `molecules.base.ds-blocks-demo-badge` →
`molecules.documents.ds-blocks-demo`. Каждый манифест, CSS и JS подключается один раз.

`connect.js` после завершения загрузки дописывает в `window.DSConnect`:
`blocks` — итоговый порядок загруженных id, `blockErrors` — диагностика; изначально
`blockRequests` — запрошенные id, `app` — приложение. Работа со старым API `DSConnect`
(`base`, `flags`, `css`, `js`, `molecules`) сохранена.

## Защита от дублей и ошибки

- **Дубли**: один и тот же блок (id) подключается один раз; манифест с тем же URL не грузится
  повторно; ресурс (`link[href]` / `script[src]`), уже присутствующий на странице (вручную или
  другим блоком), не добавляется второй раз.
- **Отсутствующая зависимость**: диагностика `dependency-missing`, блок, которому она нужна,
  пропускается (`failed`); независимые блоки из того же `data-blocks` загружаются.
- **Отсутствующий манифест**: `manifest-missing`, id попадает в `missing` и `status(id) === 'missing'`.
- **Цикл зависимостей**: `cycle` (в диагностике путь цикла), блоки цикла пропускаются; загрузка
  не зависает.
- **Нарушение архитектуры**: `parent-not-base`, `variant-without-parent`, `duplicate-id`,
  `manifest-id-mismatch`, `invalid-id`, `invalid-manifest`, `resource-missing`.
- **Короткий id без варианта приложения**: `base-fallback` — загружается база, предупреждение
  попадает в `console.warn`, `DSBlocks.errors()` и `DSConnect.blockErrors`.
- Диагностика пишется через `console.warn` (не `console.error`), доступна в `DSBlocks.errors()`
  и `result.errors` / `DSConnect.blockErrors`; после завершения загрузки на `document`
  отправляется событие `dsblocks:ready` (`event.detail` — результат загрузки).

## API `window.DSBlocks`

| Метод | Назначение |
|---|---|
| `register(def)` / `define(def)` | зарегистрировать манифест (вызывается из `manifest.js`) |
| `get(id)` / `has(id)` / `list()` | описание блока / наличие / все зарегистрированные id |
| `config(id)` / `configFor(el, id)` | итоговые настройки (база ← переопределения) |
| `catalog()` | снимок реестра в формате `blocks/catalog.json` (см. ниже) |
| `load(ids, opts)` | загрузить блоки; `opts`: `{ app, root, onDone(result), onError(errors) }` |
| `resolve(ids)` | порядок загрузки по уже зарегистрированным манифестам |
| `errors()` / `status(id)` | диагностика / статус блока (`loaded`, `error`, `failed`, `missing`) |
| `parseId(id)`, `folderFor(id)`, `manifestPathFor(id)` | разбор id и путей |

`result` загрузки: `{ requested, order, blocks, failed, missing, invalid, errors }`.

`root` в `load` (необязательно) — префикс папки для путей манифестов; по умолчанию папка
`Design-System/` (от `ds-blocks.js`). Нужен для инструментов/фикстур; `connect.js` его не задаёт.

## Каталог для AI: формат `blocks/catalog.json`

`DSBlocks.catalog()` возвращает объект в формате файла `blocks/catalog.json`. Сам файл
генерируется скриптом `node tools/blocks-catalog.mjs` (сканирует `manifest.js` в `molecules/` и
`organisms/`, собирает то же самое и валидирует `id ↔ путь`, `parent`/`deps`, ресурсы,
`demo`/`guide`/`for-ai`/`readme`); `node tools/blocks-catalog.mjs --check` — только проверка.
Карта раздела «Документы» и правила AI-сборки — [`documents-blocks.md`](documents-blocks.md):

```json
{
  "schemaVersion": 1,
  "generator": "DSBlocks",
  "blocks": [
    {
      "id": "molecules.documents.ds-blocks-demo",
      "title": "DSBlocks Demo — разновидность «Документы»",
      "description": "…",
      "level": "molecule",
      "scope": "documents",
      "app": "documents",
      "parent": "molecules.base.ds-blocks-demo",
      "deps": ["molecules.base.ds-blocks-demo-badge"],
      "version": "1.0.0",
      "path": "molecules/documents/ds-blocks-demo/",
      "manifest": "molecules/documents/ds-blocks-demo/manifest.js",
      "resources": { "css": ["ds-blocks-demo.css"], "js": [], "assets": [] },
      "keywords": ["dsblocks", "demo", "documents"],
      "platforms": ["desktop"],
      "demo": "molecules/documents/ds-blocks-demo/demo.html",
      "guide": null,
      "forAi": null,
      "readme": "molecules/documents/ds-blocks-demo/readme.md",
      "config": { "title": "Документы · разновидность" }
    }
  ]
}
```

`app` — `null` для `scope: 'base'`, иначе scope; `config` — итоговые настройки с учётом
родителя. По каталогу AI ищет подходящую разновидность (порядок выбора — в
[blocks-architecture.md](blocks-architecture.md), раздел 5) и получает её `demo`/`guide`/`forAi`.

## Демостенды, гайды, Desktop/Mobile, UX-гайды, проверки и AI

Блоки продолжают существующую инфраструктуру ДС, а не строят параллельную:

- **Демостенд** — `demo.html` в папке блока (как у компонентов и организмов). Подключается через
  `connect.js` с `data-blocks`; реестр экранов `layouts.js` рядом со страницей + `ds-review.js`
  работают как у прототипов. Можно переиспользовать `components-web/examples.css` и
  `components-web/guide/guide.css` (окна примеров, топбар). Мобильный режим — теми же средствами:
  `data-mobile` / `data-auto-mobile` у `connect.js` или `<html data-mode="mobile">` +
  `components-mobile/modes.css` (см. мобильные стенды `components-mobile/components/<X>_DS/demo.html`).
- **Гайд** — `preview.html` в папке блока (пара к `demo.html`, как у компонентов). Переиспользует
  `components-web/guide/guide.css`, `guide.js`, `toc.js`, `examples.css`, шаблон
  `components-web/components/_Guide-Template/preview.html` и правила `components-web/guide/README.md`;
  мобильный гайд — `<html data-mode="mobile">` и `components-mobile/modes.css` (как
  `components-mobile/components/<X>_DS/preview.html`). Манифест указывает файл в `guide`.
- **UX-гайды и сетки** — общие для компонентов и блоков: «Принципы группировки контента»
  (`components-web/guide/content-grouping/preview.html`, `Prototype-Guide/prototyping-guide/дизайн-система/принципы-группировки-контента.md`),
  `Design-System/UX-памятка_расположение-элементов.md`: контент-зона 20/30/24 (десктоп) и
  20/16/24 (планшет/телефон), заголовки, отступы 8/16/24/32. Своих сеток блоки не вводят.
- **Процессы и проверки** — те же инструменты и стандарты: L1/L2/L3
  (`.github/instructions/verification-standard.instructions.md`), `tools/proto-check.mjs` / `ds_proto`,
  `tools/rules-lint.mjs` / `ds_rules`, `tools/proto-verify.mjs`, `tools/guides/check-preview.mjs`
  (гайды), хук `.github/hooks/ds-verify.json`. Подключение блоков к существующим реестрам
  (`tools/guides/previews-map.json`, проверка гайдов) — по мере необходимости, процедура та же.
- **Описания для AI** — `for-ai.md` по формату компонентного `components-web/components/<X>_DS/for-ai.md`
  («что это / когда нельзя / классы / размеры / состояния / скелеты»), при необходимости
  `for-ai.js`; в манифесте — `description`, `keywords`, `platforms`, `guide`, `forAi`, `demo`.
  Каталог `blocks/catalog.json` — единая точка входа AI; указатели — в `AGENTS.md` и инструкциях.

## Требования `file://`

- только классические `<script src>` и `<link rel="stylesheet">`; без `fetch`, XHR, `import()`,
  сборщиков и локального сервера;
- манифест — классический JS-файл, вызывающий `DSBlocks.register(...)`;
- пути к ресурсам считаются от `ds-blocks.js` (папка `Design-System/`), поэтому блок работает с
  любой страницы и при переносе папки.

## Технический пример (проверка механизма)

- базовая молекула: `molecules/base/ds-blocks-demo/` (манифест, CSS, JS, readme, demo.html);
- базовая зависимость: `molecules/base/ds-blocks-demo-badge/`;
- продуктовая разновидность: `molecules/documents/ds-blocks-demo/` (только `parent`, `deps`,
  `settings` и CSS-переменные; своего JS нет);
- общий пример «несколько сборок + `data-app` + дубли»: `docs/ds-blocks-example/index.html`.

## Реальный пример: header-content

Первая эталонная базовая молекула — `molecules/base/header-content/` (id `molecules.base.header-content`):
`manifest.js` (части `arrow / subtitle / status / after / search / actions / menu`, дефолты текстов,
действий и меню, `platforms`, `demo`, `forAi`), `header-content.css` (токены ДС, переменные `--hc-*`,
стили поиска Search XS → Search S), `header-content.js` — единый рендер/поведение
(`HeaderContent.render/mount/update`, `set`, `apply`, `applyConfigs`, слоты, события и hooks, меню,
поиск, иконки), `demo.html` (хост + параметры, без копирования разметки), `for-ai.md`, `readme.md`.
Реальная продуктовая разновидность — `molecules/documents/header-content/` (id
`molecules.documents.header-content`, `parent: 'molecules.base.header-content'`): правила
журнала/карточек по типу, режиму и статусу документа — в `config.js`
(`window.DocumentsHeaderContentConfig`), `header-content.js` — тонкий адаптер `resolve/apply/applyAll`,
передающий Settings в `HeaderContent.render` и событие `documents-header-action`; демостенды `demo.html`,
`demo-cases.html`, правила выбора для AI — `readme.md` и `for-ai.md`. Страница задаёт пустой хост
`data-ds-block="<id разновидности>"` и параметры `data-doc-*`; реальная страница — `ProtoApp-Draft/Склад/Документы/documents.html`.
Старый путь `organisms/app-header-content/` — совместимость (`@import` CSS + загрузчик JS); статическая
разметка `.hc` без `data-hc-rendered` продолжает работать.

## Ограничения

- Наследование — только один уровень (`base → разновидность`); цепочки вариантов запрещены.
- Один активный манифест на id (версия — в манифесте, разрешения нескольких версий одного id нет).
- Короткий id с `data-app` проверяет кандидата варианта загрузкой script-тега: если разновидности
  нет, в сети браузера может появиться одна неуспешная попытка (DSBlocks переходит к базе и пишет
  диагностику `base-fallback` в `console.warn`/`DSBlocks.errors()`, а не молча).
- Блоки, зарегистрированные вручную до `ds-blocks.js` (`manifest.js` раньше загрузчика), не
  поддерживаются: загрузчик всегда подключает манифесты сам.
- Существующие `organisms/app-*` не перенесены и подключаются как раньше; их перевод на манифесты —
  отдельная задача.
- `blocks/catalog.json` генерируется `tools/blocks-catalog.mjs` (валидатор манифестов и ссылок);
  подключение гайдов блоков к `check-preview.mjs` / `previews-map.json` — по мере подтверждённой
  необходимости (раздел 12 `blocks-architecture.md`); формат данных и поля манифеста совместимы.
- Библиотека раздела «Документы» (базовые и продуктовые блоки, профили, AI-запросы) описана в
  [`documents-blocks.md`](documents-blocks.md).
- Профили приложений целиком не внедрены: `data-app` задаёт контекст и разрешение коротких id.
