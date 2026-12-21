# Итог этапа 2 — механизм DSBlocks

Реализован единый реестр и загрузчик молекул и организмов DSBlocks. Существующие организмы не переносились, реальные продуктовые молекулы «Документов» не создавались, визуальная часть ДС не менялась, профили приложений целиком не внедрялись.

## 1. Созданные и изменённые файлы

### Созданы (`Design-System`)
- `ds-blocks.js` — реестр и загрузчик DSBlocks (классический скрипт).
- `docs/ds-blocks.md` — документация механизма для разработчиков и AI.
- `docs/ds-blocks-example/index.html` + `layouts.js` — общий пример: несколько блоков, разновидность, дубли.

Технические примеры блоков (не продуктовые молекулы):
- `molecules/base/ds-blocks-demo/` — `manifest.js`, `ds-blocks-demo.css`, `ds-blocks-demo.js`, `demo.html`, `readme.md`, `layouts.js`.
- `molecules/base/ds-blocks-demo-badge/` — `manifest.js`, `ds-blocks-demo-badge.css`, `ds-blocks-demo-badge.js`, `demo.html`, `readme.md`, `layouts.js`.
- `molecules/documents/ds-blocks-demo/` — `manifest.js`, `ds-blocks-demo.css` (только CSS-переменные базы), `demo.html`, `readme.md`, `layouts.js`.

### Изменены (`Design-System`)
- `connect.js` — `data-blocks`, `data-app`, запуск DSBlocks; старые флаги и `data-molecules` сохранены.
- `docs/blocks-architecture.md` — статус этапа 2, раздел 8а (демостенды/гайды/Desktop-Mobile/UX-гайды/проверки/AI), раздел 10 (DSBlocks).
- `molecules/readme.md`, `organisms/readme.md` — формат блока, `manifest.js`, подключение через DSBlocks.
- `molecules/base/readme.md`, `molecules/documents/readme.md`, `organisms/base/readme.md`, `organisms/documents/readme.md` — ссылки на механизм и примеры.
- `readme.md` — структура: `docs/`, `ds-blocks.js`.
- `AGENTS.md` — раздел про DSBlocks и инфраструктуру ДС.
- `.github/copilot-instructions.md` — ссылка на `docs/ds-blocks.md`.
- `.dsh/skills/iiko-local-environment/SKILL.md` — карта файлов DSBlocks.

Инструкции корневого воркспейса:
- `AGENTS.md`
- `.github/instructions/design-system.instructions.md`
- `.github/instructions/prototypes.instructions.md`
- `.github/skills/ds-prototype-flow/SKILL.md`
- `.github/agents/ds-prototype.agent.md`

`Prototype-Guide`:
- `prototyping-guide/подключение-ds.md`
- `prototyping-guide/дизайн-система/сборка-из-ДС.md`

## 2. Архитектура DSBlocks

- **Реестр `window.DSBlocks`** (`ds-blocks.js`). Манифест блока — `manifest.js`, вызывает `DSBlocks.register({...})`. Путь манифеста выводится из id: `<molecules|organisms>.<область>.<имя>` → `<level>/<scope>/<name>/manifest.js`.
- **Формат манифеста**: `id`, `title`, `description`, `level` (`molecule`|`organism`), `scope` (`base`|`documents`|…), `parent`, `deps`, `version`, `resources {css, js, assets}`, `settings`, `platforms` (`desktop`|`mobile`), `keywords`, `demo`, `guide`, `forAi`.
- **Наследование** — только один уровень: `base → разновидность`. Разновидность переопределяет только `settings` (глубокое слияние: база ← вариант) и, при необходимости, CSS-переменные базы. Итоговые настройки: `DSBlocks.config(id)` / `configFor(el)`.
- **Подключение через `connect.js`**:
  - `data-blocks="id1,id2"` — подключить блоки;
  - `data-app="documents"` — приложение/область: контекст и короткие id (`molecules.<имя>` сначала разрешается в разновидность приложения, затем в базовую сущность);
  - автоматически загружаются `parent` и `deps`;
  - порядок: зависимости → родитель → блок (CSS и JS; JS с `async=false`);
  - защита от дублей: кэш URL манифестов с общими ожиданиями, проверка уже существующих `<link>`/`<script>` в DOM;
  - ошибки: `manifest-missing`, `dependency-missing`, `cycle` (с путём цикла), `parent-not-base`, `variant-without-parent`, `invalid-manifest`, `invalid-id`, `duplicate-id`, `manifest-id-mismatch`, `resource-missing`; диагностика в `DSBlocks.errors()`, `DSConnect.blockErrors`, `result.errors`, `console.warn`; независимые блоки загружаются; событие `dsblocks:ready`;
  - `window.DSConnect` расширен (`blocks`, `blockRequests`, `blockErrors`, `app`, `headRef`), прежние поля сохранены; `data-molecules` работает как раньше.
- **`file://`**: только классические `<script src>` и `<link rel="stylesheet">`; без `fetch`, XHR, `import()`, сборщиков и локального сервера.
- **Каталог для AI**: `DSBlocks.catalog()` → `{ schemaVersion: 1, generator: 'DSBlocks', blocks: [...] }` — формат будущего `blocks/catalog.json` (id, title, description, level, scope, app, parent, deps, version, path, manifest, resources, keywords, platforms, demo, guide, forAi, readme, config).
- **Инфраструктура ДС максимально переиспользована**:
  - демостенд — `demo.html` (как у компонентов/организмов): `connect.js` + `layouts.js` + `ds-review.js`, можно `examples.css` / `guide.css`; мобильный режим — `data-mobile`/`data-auto-mobile` или `data-mode="mobile"` + `modes.css`;
  - гайд — `preview.html` по тем же `guide.css` / `guide.js` / `toc.js` / `examples.css` и шаблону `_Guide-Template/preview.html`; мобильный гайд — `<html data-mode="mobile">` + `modes.css`;
  - UX-гайды и сетки — общие («Принципы группировки контента», UX-памятка);
  - проверки — те же L1/L2/L3, `proto-check`/`ds_proto`, `rules-lint`/`ds_rules`, `proto-verify`, `check-preview`, хук `ds-verify`;
  - выжимка для AI — `for-ai.md` в формате компонентного, поля `forAi`/`guide`/`platforms` в манифесте.

## 3. Пример манифеста

```js
// molecules/documents/ds-blocks-demo/manifest.js
DSBlocks.register({
  id: 'molecules.documents.ds-blocks-demo',
  title: 'DSBlocks Demo — разновидность «Документы»',
  description: 'Технический пример продуктовой разновидности: база ds-blocks-demo + переопределённые настройки.',
  level: 'molecule',
  scope: 'documents',
  parent: 'molecules.base.ds-blocks-demo',
  deps: ['molecules.base.ds-blocks-demo-badge'],
  version: '1.0.0',
  platforms: ['desktop'],
  resources: { css: ['ds-blocks-demo.css'], js: [], assets: [] },
  settings: {
    title: 'Документы · разновидность',
    parts: { badge: true, actions: false },
    badge: 'Документы'
  },
  keywords: ['dsblocks', 'demo', 'documents', 'разновидность'],
  demo: 'demo.html'
});
```

## 4. Пример подключения на HTML-странице

```html
<!-- только разновидность: база (parent) и зависимость (deps) придут сами -->
<script src="../../../connect.js" data-no-header data-no-sidenav
        data-blocks="molecules.documents.ds-blocks-demo" defer></script>

<!-- несколько сборок сразу + data-app + защита от дублей -->
<script src="../../connect.js" data-no-header data-no-sidenav data-app="documents"
        data-blocks="molecules.ds-blocks-demo,molecules.documents.ds-blocks-demo,molecules.base.ds-blocks-demo"
        defer></script>
```

Порядок загрузки для второго примера: `molecules.base.ds-blocks-demo` → `molecules.base.ds-blocks-demo-badge` → `molecules.documents.ds-blocks-demo`.

## 5. Результаты проверок

- Браузерный прогон в headless Chrome по `file://` (без сервера): **всего 70, проверено 70, PASS 70, FAIL 0**. Покрыто: только база; только разновидность (авто `parent` → `base`, `deps` → `badge`); порядок `base → badge → variant`; слияние `settings` и CSS-переменных; несколько сборок сразу + короткий id с `data-app`; отсутствие дублей CSS/JS/манифестов (в т.ч. при уже подключённом вручную ресурсе); отсутствующая зависимость/манифест и цикл (независимый блок загружается); старая схема `data-molecules`; существующие прототипы `documents.html` и `banner-new-v2.html` (connect.js работает как раньше, JS-исключений нет); тот же пример по http; формат `DSBlocks.catalog()`.
- `proto-check.mjs` по 4 страницам (example, base demo, variant demo, badge demo): **404 — 0, JS-ошибок — 0, страниц с проблемами — 0**.
- Ссылки в документации/README: **24/24, FAIL 0**. Скан `ds-blocks.js` на `fetch`/XHR/`import()`: совпадений 0. Временные фикстуры и скрипт проверки удалены.

## 6. Обнаруженные ограничения

- Наследование только один уровень (`base → разновидность`); один активный манифест на id.
- Короткий id с `data-app` проверяет кандидата варианта script-тегом: при отсутствии разновидности остаётся одна неуспешная попытка в сети (DSBlocks молча переходит к базе).
- Манифесты подключаются загрузчиком; ручное подключение `manifest.js` раньше `ds-blocks.js` не поддерживается.
- Существующие `organisms/app-*` не переносились и на манифесты не переведены.
- Автогенерация `blocks/catalog.json`, подключение гайдов блоков к `check-preview.mjs` / `previews-map.json`, реальные молекулы «Документов» и профили приложений — следующие задачи.
- Гайды/мобильные версии блоков предусмотрены форматом (`guide`, `platforms`, `forAi`) и процедурой; готовых `preview.html` у технических примеров нет.
