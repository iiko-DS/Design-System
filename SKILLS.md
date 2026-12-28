# Скиллы iiko DS — что где брать

Один файл-карта: какой скилл за что отвечает, где лежит и что внутри. Обновлять при добавлении, переименовании или удалении скилла.

## 1. Как устроено

- **Канон** — в репозитории: `C:\Users\asukharev\GitHub\iiko-DS\Design-System\.dsh\skills\<name>\SKILL.md`. Здесь скиллы версионируются и правятся.
- **Рабочая копия** — в профиле: `C:\Users\asukharev\.dsh\skills\<name>\`. Именно её DSH читает при старте сессии.
- **Установка** — из корня репозитория:

```
node tools/install-dsh-skills.mjs            # скопировать все скиллы из repo в профиль
node tools/install-dsh-skills.mjs --dry-run  # показать, что изменится
```

- **⛔ `--clean` не запускать**, пока в профиле есть скиллы, которых нет в репозитории: он удалит их (см. §5).
- Формат: папка в kebab-case, `SKILL.md` с frontmatter (`name`, `description`), опционально `references/`, `scripts/`, `templates/`.
- Как писать и проверять скилл (описание-триггер, progressive disclosure, gotchas, чек-лист) — `docs/skills-authoring.md`.

Сейчас: **51 скилл в репозитории** — 17 прежних + 3 из выгрузки Hermes (2026-11-23) + 13 из неё же (остальные полезные) + 16, которые раньше жили только в профиле + `confluence-comments-to-prototype` (26.12.2026) + `iiko-documents-rules` (28.12.2026). Профиль — рабочая копия, репозиторий — канон.

## 2. Быстрый выбор по задаче

| Задача | Скилл |
|---|---|
| Начать работу, вспомнить правила | `iiko-work-rules` → `AGENTS.md` |
| Где что лежит, пути, git-политика | `iiko-local-environment` |
| Править компонент: CSS, токены, режимы | `iiko-ds-components` (+ `iiko-design-system`) |
| Сверить компонент Figma ↔ код, приёмка | `component-figma-code-audit` |
| Ревью макета / сравнить с реализацией | `figma-design-review` |
| Сравнить с MD3 и iOS | `compare-components` |
| Записать описания компонентов в Figma | `figma-ds-descriptions` |
| Figma ДС → чистая HTML/CSS-библиотека | `design-system-to-code` |
| Структура токенов, Figma Variables | `design-token-architecture` |
| Убрать хардкод, поставить токены | `ds-hardcode-to-tokens` |
| Данные демо-стенда, сверка с макетом | `ds-stand-data` |
| Вид стенда, вкладки, читаемость, a11y | `ds-stand-view` |
| У кого есть стенды, чего не хватает | `ds-demo-stands-audit` |
| Мобильная адаптация: анализ | `mobile-recommendations` |
| Мобильные значения по M3/HIG | `mobile-values-from-platform-guides` |
| Мобильный компонент сразу в коде | `mobile-component-in-code` |
| `_mob` из десктопа (Figma-маршрут) | `create-mobile-component` |
| Мобильный спринт → VS Code | `mobile-sprint-code-loop` |
| Аудит мобильной адаптации | `mobile-adaptation-audit` |
| Организм в репозиторий | `ds-repo-organisms` |
| Организм: сборка и отдача локально | `ds-code-organisms` |
| Организм: Figma-сторона, спека | `ds-organisms` |
| Страницы-витрины компонентов | `iiko-ds-web-components` (устаревшие пути) |
| Прототипы КДС | `kds-prototypes` |
| Jira: поиск, JQL | `iiko-jira-queries` |
| Jira: черновики эпика и задач | `ds-task-drafting` |
| Памятка по закрытым задачам ДС | `design-system-change-memo` |
| Публикация выбранных файлов на GitHub | `selective-github-publishing` |
| Реалистичность плана процесса | `process-plan-review` |
| Показать окно пользователя / рендер | `windows-screen-evidence` |
| UX-аудит прототипа, сверка с постановкой | `ux-ui-prototype-review` |
| ТЗ на прототип раздела iikoWeb (VIT) | `iikoweb-vit-prototype-tz` |
| Вики iiko: страницы и вложения | `iiko-confluence` |
| Комментарии ревью спеки в Конфлюенсе → правки прототипа | `confluence-comments-to-prototype` |
| Раздел «Документы»: правила, правки, консистенция прототипов | `iiko-documents-rules` |

## 3. Каталог по группам

### 3.1 Правила и окружение

- **`iiko-work-rules`** (repo). Читать перед любой работой. Не дублирует правила, а требует прочитать `AGENTS.md` целиком: подтверждения, только токены, мобильные значения только у M, стенд = правда интерфейса. Внутри — индекс разделов.
- **`iiko-local-environment`** (repo). Точка правды о путях: репозиторий `C:\Users\asukharev\GitHub\iiko-DS\Design-System`, ветка `andrey`, структура `components-web` / `components-mobile` / `organisms`, git-политика, запуск локального сервера. Все остальные скиллы могут ссылаться на старые пути (`C:\Users\asukharev\GitHub\DS`, `/opt/data/*`) — сверяться с этим.

### 3.2 Figma

- **`figma-design-review`** (repo, 5 references). Ревью макетов через Dev Mode MCP: инвентаризация канвы, тексты, скриншоты, сверка с постановкой, список улучшений. Внутри — рецепт «макет vs вёрстка» и сбор задач разработчикам.
- **`figma-ds-descriptions`** (repo, 4 references, 2 scripts). Запись описаний компонентов в Figma плагином, по страницам; код плагина зафиксирован, данные — отдельными файлами.
- **`compare-components`** (repo). Фрейм-таблица сравнения нашего компонента с MD3 и iOS: спецификации + визуальные превью, единый формат оформления.

### 3.3 Компоненты, аудит, токены

- **`component-figma-code-audit`** (repo, 2 references, 3 scripts). **Новый.** Полный аудит компонента: Figma-наборы и переменные → код и стенды → замеры в браузере. 8 групп: анатомия, размеры, типографика, радиусы, цвета/состояния, иконки, фокус/a11y, токены. Внутри: чек-лист, шаблон отчёта, скрипты Figma REST / сервера / замеров и разобранный Button с числами. Правило приоритета: следствия HTML/CSS/доступности делает код, вкусовые значения — Figma.
- **`iiko-ds-components`** (repo, 28 references, 15 scripts). Ежедневная работа с компонентами: CSS, токены, режимы, мобильный слой, страницы рекомендаций, паттерны поведения. Самый большой рабочий скилл.
- **`iiko-design-system`** (repo, 45 references, 10 scripts). Работа с репозиториями ДС: токены, темы, мобильные режимы, прототипы. Пересекается с `iiko-ds-components`; для правки конкретного компонента начинать с него.
- **`design-system-to-code`** (repo, 12 references, 3 scripts). Перевод Figma ДС в чистый HTML/CSS-слой между Figma и Angular-библиотекой: прототипы собираются из него, разработчики забирают код.
- **`design-token-architecture`** (repo). Структура токенов: семантика vs глобалы, компонентные токены, коллекции и режимы Figma Variables.
- **`ds-hardcode-to-tokens`** (profile). Замена хардкода в компонентных страницах на токены. Ссылается на старую раскладку — сверять пути.

### 3.4 Стенды

- **`ds-stand-data`** (profile). Что стенд обязан показывать: данные, сверка с макетом, токены, состояния.
- **`ds-stand-view`** (profile). Только страница стенда: каркас, вкладки, читаемость, a11y.
- **`ds-demo-stands-audit`** (profile). Покрытие стендами: у кого есть примеры, чего не хватает.

### 3.5 Мобильный слой

- **`mobile-recommendations`** (profile). Анализ и рекомендации по мобильной адаптации компонента.
- **`mobile-values-from-platform-guides`** (profile). Мобильные значения по M3/HIG, когда нет рекомендаций.
- **`mobile-component-in-code`** (profile). Основной путь для iiko с 18.11.2026: мобильная версия сразу в коде (`components-mobile`), Figma — источник данных и эталон. Решения, ТЗ, приёмка.
- **`create-mobile-component`** (profile). Маршрут `_mob` через Figma/плагин. Для iiko применять только по прямой просьбе собрать `_mob` в Figma; в кодовой задаче — `mobile-component-in-code`.
- **`mobile-sprint-code-loop`** (profile). Цикл: спринт → VS Code → приёмка.
- **`mobile-adaptation-audit`** (repo, 14 references). Аудит мобильной адаптации: рекомендации vs веб-iiko, подойдёт ли всем экранам.

### 3.6 Организмы и страницы

- **`ds-repo-organisms`** (profile). Основной для код-организмов в `iiko-DS/DS`: app-header, app-sidenav, app-right-panel, header-content; правки существующих.
- **`ds-code-organisms`** (profile). Сборка организма в коде и отдача локально; много прогонов (header-content, table-header-actions, page-footer, table-footer, table-card-adaptive). Пересекается с `ds-repo-organisms` — для «собрать в репо» брать `ds-repo-organisms`.
- **`ds-organisms`** (repo). Figma-сторона организмов: сбор данных, спека, задача. Не код.
- **`iiko-ds-web-components`** (profile). Страницы-витрины компонентов (button.html, badge.html, form field и т.д.). Внутри старые пути `/opt/data/iiko-ds-web` — использовать только после сверки с `iiko-local-environment`.
- **`kds-prototypes`** (repo). Прототипы WebKDS в ProtoApp-Draft: сборка, ТЗ, публикация, задачи PB-8xxx.

### 3.7 Задачи, публикация, прочее

- **`iiko-jira-queries`** (profile). JQL, поля, связи, поиск в iiko Jira.
- **`ds-task-drafting`** (profile). Черновики и серии задач: эпик + задачи, приоритеты.
- **`design-system-change-memo`** (profile). Памятка по закрытым задачам ДС: 3 раздела + PDF.
- **`selective-github-publishing`** (repo, 6 references). Публикация только выбранных файлов: `add` → commit → push; без push на GitHub ничего не меняется.
- **`process-plan-review`** (repo, 3 references). Реалистичность плана процесса/роадмапа: что оставить, что отложить.
- **`windows-screen-evidence`** (repo). Увидеть окно пользователя на Windows или доказать, что страница/приложение рендерится.
- **`iiko-documents-rules`** (repo). Раздел «Документы»: единая база правил и правок заказчика — `Design-System/.ai/documents-rules.md` (все прототипы и экраны, компоненты ДС раздела, законы, размеры, проверки, журнал правок). Скилл обязывает прочитать базу до работы и записывать каждый новый комментарий заказчика в журнал правок.
- **`confluence-comments-to-prototype`** (repo, 2 scripts). Цикл «спека отревьюена в Конфлюенсе → комментарии → доработка прототипа»: `scripts/fetch-confluence-comments.mjs` вытаскивает inline-комментарии (жёлтые выделения) с выделенным текстом, разделом и контекстом; `scripts/scan-confluence-comments.mjs` — регулярный прогон раз в два дня по `Design-System/.ai/confluence-review/watchlist.json` (дельта в `state.json`, эвристика «к прототипу / текст спеки / вопрос», `inbox.md` + `runs/`), ставится в Планировщик Windows (задача `iiko-DS\confluence-review`); дальше — корзины и чек-лист правок прототипа с `файл:строка`. Смежный: `ux-ui-prototype-review` (пятый режим — после ревью спеки).

### 3.8 Общие DSH (не про ДС, вне репозитория)

Живут в сборке DSH, не в `.dsh/skills`:
`office`, `office-docx`, `office-xlsx`, `office-pptx` — документы и таблицы; `dsh-doc` — вопросы про сам DSH; `ui-design` — дизайн-макеты в рабочем столе; `cua-driver` — управление GUI; `diagnose-windows-sandbox-acl` — разбор отказов доступа Windows.

### 3.9 Из выгрузки Hermes (2026-11-23)

Перенесено из `Downloads/hermes-skills-2026-11-23` (полная выгрузка — 21 категория; взяты только применимые к iiko DS):

- **`ux-ui-prototype-review`** (repo). UX-аудит прототипа + сверка с постановкой (Jira/сценарии): матрица требований, доказательная база «измерено / прочитано / допущение», формат правок P0–P3, компоновка блока и перебор вариантов. Внутри: `references/spec-vs-prototype-audit.md` (§8 компоновка, §10 перебор вариантов, §11 Pages-деплой, §12 «одним блоком»), `references/kds-header-constructor-checklist.md`, `templates/block-compare-360.html`.
- **`iikoweb-vit-prototype-tz`** (repo). Пакет ТЗ на прототип раздела iikoWeb/VIT: выгрузка вики → проверка полноты → `scenarios.md` по скелету + макеты в `mockups/`. Внутри: `templates/scenarios-md-skeleton.md` (разделы A–J).
- **`iiko-confluence`** (repo). wiki.iiko.ru: страница по `page_id`, разбор `metadata.content.value` (двойной `json.loads`), вложения через curl с токеном, проверка битых ссылок. Внутри: `scripts/parse_confluence_output.py`.

Дополнительно перенесено 26.11.2026 (13 скиллов): `ux-prototyping`, `user-scenarios-from-docs`, `figma-api`, `figma-plugin-api`, `figma-plugin-automation`, `figma-sites-replica`, `design-system-to-web`, `design-system-code-library`, `kds-prototype-agent-tz`, `kds-prototype-briefs`, `iiko-kds-prototype-workflow`, `figma-canvas-plugin-builder`, `iiko-wiki-confluence`.

Остаётся в выгрузке, не перенесено: `html-ui-prototyping`, `ux-prototype-audit`, `ux-prototype-iteration` (пересекаются с `ux-prototyping`), `stakeholder-change-communications`, `ru-pdf-reports`, `github-*`, `jira-wiki-mining`, `design-tooling-radar`, `mlops/*`, `autonomous-ai-agents/*` (внутренности самого Hermes).

## 4. Скилл аудита — как пользоваться

Из корня репозитория:

```
# 1. Сервер от корня (обязательно, иначе CSS не найдётся)
node .dsh/skills/component-figma-code-audit/scripts/serve.mjs "C:\Users\asukharev\GitHub\iiko-DS\Design-System" 8899

# 2. Chrome с CDP (один раз)
chrome.exe --headless=new --no-sandbox --disable-gpu --remote-debugging-port=9335 --user-data-dir=<temp>\chrome-audit

# 3. Figma: узлы и сводка вариантов
node .dsh/skills/component-figma-code-audit/scripts/figma-nodes.mjs 17022:63091 10 button.json --summary

# 4. Замеры страницы
node .dsh/skills/component-figma-code-audit/scripts/measure.mjs "http://127.0.0.1:8899/components-web/components/Button_DS/demo.html" ".ds-btn--m" --first --unhide
```

Или просто попросить: «сверь Checkbox по скиллу» — скилл подхватится по описанию. Формат результата — `templates/report.md`: короткий итог, таблица расхождений, что совпало, дефекты кода и Figma, вопросы, правки P0/P1/P2.

## 5. Бывшие «только в профиле» — теперь в репозитории (2026-11-26)

Эти 16 скиллов раньше жили только в профиле; 26.11.2026 они скопированы в репозиторий, поэтому переустановка профиля и `--clean` больше им не страшны. В профиле они остаются рабочей копией: правки вносить в репозиторий, затем `node tools/install-dsh-skills.mjs`.

`create-mobile-component`, `design-system-change-memo`, `ds-code-organisms`, `ds-demo-stands-audit`, `ds-hardcode-to-tokens`, `ds-repo-organisms`, `ds-stand-data`, `ds-stand-view`, `ds-task-drafting`, `iiko-ds-web-components`, `iiko-jira-queries`, `mobile-component-in-code`, `mobile-recommendations`, `mobile-sprint-code-loop`, `mobile-values-from-platform-guides`.

Предложение (после согласования): перенести их в репозиторий `.dsh/skills/` и установить штатно — тогда `--clean` станет безопасным, а скиллы будут восстановимы.

## 6. Как добавить или обновить скилл

1. Создать `C:\Users\asukharev\GitHub\iiko-DS\Design-System\.dsh\skills\<kebab-name>\SKILL.md`.
2. Frontmatter:
   ```
   ---
   name: <kebab-name>
   description: "<одна строка: когда использовать>"
   ---
   ```
3. Положить детали в `references/`, скрипты в `scripts/`, шаблоны в `templates/`.
4. Установить: `node tools/install-dsh-skills.mjs`.
5. Проверить: скилл появился в каталоге сессии; `node --check` для скриптов.

Обновление — править файлы в репозитории и переустанавливать. Файлы в профиле руками не править: следующая установка их перезапишет.

## 7. Рядом, но не скиллы

- `AGENTS.md` — главные правила работы (скилл `iiko-work-rules` требует читать его целиком).
- `fixes.md` — журнал пробелов ДС со сквозными номерами.
- `components-web/generator-rules.md` — правила конвертера Figma → CSS.
- `contracts/<Name>.json` — контракты компонентов (оси, слоты, состояния, токены, стенды).
- `tools/tokens-build.mjs` — генератор `tokens.css` из `ds-full.json`, режим `--check`.
- `tools/contract-check.mjs` — проверка контракта против CSS и токенов.
- `tools/tokens-lint.mjs` — поиск hex/px вне `var()` в компонентном CSS.
- `.github/workflows/ds-checks.yml` — CI: токены, контракты, хардкод (пока отчёт).
- `components-web/iiko-ds-spec.md` — спека компонентов.
- `.ai/` — очередь задач (не скиллы).

## 8. Подключение к VS Code (сделано 2026-11-26)

Раньше эти скиллы не участвовали в работе: VS Code читает `SKILL.md` из `~/.agents/skills` и `.github/skills`, а канон лежал в `.dsh/skills`.

- **Скиллы** — 50 каталогов лежат и в репозитории, и в `C:\Users\asukharev\.agents\skills` (это место VS Code читает — проверено на `cua-driver`). Junction не сработал: VS Code не следует по ссылкам. Синхронизация: скопировать изменённый каталог из `.dsh/skills` в `~/.agents/skills`.
- **Харнесс** — `tools/ds-mcp.mjs`, MCP-сервер на stdio без зависимостей. Подключён в `.vscode/mcp.json` (сервер `iiko-ds-harness`). Инструменты: `ds_lint`, `ds_contract`, `ds_proto`, `ds_tokens`, `ds_skills`, `ds_rules`, `ds_baseline`, `ds_diff`. Самопроверка: `node tools/ds-mcp.mjs --selftest`.
- **Правила как данные** — `.dsh/rules/rules.json` (9 инвариантов прототипа) + линтер `tools/rules-lint.mjs`. Журнал повторявшихся провалов — `.dsh/rules/failures.md`.
- **Baseline** — `tools/proto-baseline.mjs`: `--save` снимает метрики страниц (ширины колонок, высоты строк, переполнения), `--check` сравнивает после правок. Снимки — `.dsh/audit/baseline/`.
- **Изменения по репозиториям** — `tools/ds-diff.mjs`: незакоммиченные правки во всех четырёх репо (корневого git нет).
- **Правила под файлы** — `.github/instructions/design-system.instructions.md` (`applyTo: Design-System/**`) и `prototypes.instructions.md` (`applyTo: **/*.html` прототипов).
- **Режим** — `.github/agents/ds-prototype.agent.md`: маршрут «правила → источник → скилл → сборка → проверка → короткий ответ».
- **Команды** — `.github/prompts/`: `/check-prototype`, `/sverka-s-postanovkoy`, `/tz-iz-viki`, `/audit-komponenta`, `/proverka-gotovo`.

Проверки в CI (`.github/workflows/ds-checks.yml`) остаются как второй контур: они срабатывают после пуша, харнесс — до ответа «готово».
