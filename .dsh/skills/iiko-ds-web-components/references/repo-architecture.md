# Репозитории iiko DS — архитектура, переносы, публикация

## Три репозитория (структура зафиксирована 2026-09-07)

- **iiko-ds-web** — ЧИСТАЯ дизайн-система (источник). Осталось: `components/*_DS/*.css`, `tokens.css`,
  `iiko-ds-spec.md` (единая ИИ-инструкция), `guides/`, `ds-descriptions.md`, `font.css`, `styles.css`,
  `.nojekyll`, `README.md`. GitHub Pages ВКЛЮЧЁН и служит ассетами для кита: кит подключает
  `https://anders7rusk.github.io/iiko-ds-web/tokens.css` и `.../components/...` по АБСОЛЮТНЫМ URL.
  **БЕЗ витрины и плагинов.** Корень может отдавать 404 — это ок: репозиторий-источник, ассеты по путям работают.
- **iiko-ds-kit** — витрина «компоненты в коде». `index.html` (каталог), `component-template.html` (мастер),
  `button/input/checkbox/radio/badge/chips.html` (страницы компонентов с вкладками Варианты/Размеры/Figma),
  `sidebar.js`, `showcase.css`, `README.md`, `.nojekyll`. GitHub Pages ВКЛЮЧЁН. Ссылается на ДС по абсолютным URL.
- **iiko-plugins** — **ПРИВАТНЫЙ** репо Figma-плагинов (не сайт, Pages не нужен):
  `iiko-ds-descriptions/` (id `iiko-ds-descriptions-groups-2`: manifest + code.js + ui.html + build.py +
  ui.template.html + index.json + data/*.json + zip), `banners-audit-report/` (id `banners-analysis-report`),
  `iiko-ds-variables-export/` (id `iiko-ds-variables-export`). README описывает все плагины.

## Что и куда перенесено

- **Витрина** (index, страницы компонентов, sidebar.js, showcase.css) → **iiko-ds-kit**.
- **Плагины** вычищены из iiko-ds-web: `plugin/` (упакованный плагин описаний, 167 файлов) и
  `plugins/tasks/` (Hermes-плагин «Задачи» — дубликат `desktop-plugins/tasks/plugin.js`, **НЕ Figma**) удалены.
  Netтствие: исходники Figma-плагинов собраны в **iiko-plugins**.
- `build.py` плагина описаний: `WEB = "/opt/data/iiko-plugins/iiko-ds-descriptions"` (НЕ в iiko-ds-web!),
  чтобы пересборка не возвращала плагин в ДС-репо. Входные данные вне репо:
  `/opt/data/ds-all-descriptions.json`, `ds_all_sets_variants.json`, `ds_set_page.json`.

## Правило «не плоди страницы» (важно)

Когда юзер говорит «страница / ссылка не работает» — **НЕ создавать новую страницу или лендинг без запроса**.
Сначала проверить причину (`curl` → 404 = файл уехал в другой репо), сообщить факт, СПРОСИТЬ, что сделать
(вернуть / редирект / ничего). Кейс 2026-09-07: юзер отметил, что корень iiko-ds-web отдаёт 404, я создал
`index.html`-лендинг — юзер: «Зачем мне эта страница. Я не просил создавать». Убрал. Не повторять.

## НЕ дробить iiko-ds-spec.md

Спека — **ОДНА** ИИ-инструкция. Внутри неё остаются «Общие правила», «Как думать при сборке»,
«Чек-лист соответствия ДС», «Реализованные компоненты (готовая разметка)», «Как собирать прототип»,
«Каркас прототипа» — это часть инструктажа для сборки прототипов, НЕ выносить их в кит. Раздробление ломает
замысел «одна ссылка → прототип». Юзер подтвердил: «и инструкция и рекомендации были в одном файле».

## Публикация

- **iiko-ds-web**: `python3 /opt/data/scripts/publish_ds_web.py [файлы]`. Заслон `ds_gate_check.py`: требует,
  что «СВОД ПРАВИЛ РАБОТЫ» встретился в тексте сессии + `HERMES_SESSION_ID` в env; `ZASLON_PUBLISH_AUTO=1`
  → публикация автоматом (RULES §4, отдельное «ок» не нужно). DEFAULT пушит components + tokens + iiko-ds-spec.md.
- **iiko-ds-kit / iiko-plugins**: НЕТ отдельного публеш-скрипта — заливать через GitHub Contents API
  (см. skill `github-contents-api`), т.к. репо создаются/правятся по REST без локального git.
- **ИСТОЧНИК ПРАВДЫ = живой репозиторий** (GH API/curl), не локальные файлы (они расходятся).
