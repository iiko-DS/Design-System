# iiko DS — структура репозиториев и публикация на GitHub

Три репозитория. Источник правды = живой GitHub/сайт (GH API/curl), локальные файлы РАСХОДЯТСЯ.

## Три репозитория (после сплита)
- **iiko-ds-web** (public) — чистая дизайн-система из Figma. Только: `components/<Component>_DS/<file>.css`,
  `tokens.css`, `styles.css`, `font.css`, `iiko-ds-spec.md`, `README.md`, `.nojekyll`.
  БЕЗ витрины/гайдов/плагинов/данных описаний.
- **iiko-ds-kit** (public) — витрина + документация. `index.html`, `component-template.html`,
  страницы компонентов (`button.html`, ...), `sidebar.js`, `showcase.css`, `guides/`
  (`guide-components.md`, `guide-prototyping.md`), `page-building.md`.
- **iiko-plugins** (единственный PRIVATE) — Figma-плагины (`iiko-ds-descriptions/`,
  `banners-audit-report/`, `iiko-ds-variables-export/`) + данные описаний
  (`ds-descriptions.md`, `descriptions.json`).

## Рефакторинг путей: `components/*.css` → `components/*_DS/*.css`
Старые плоские пути удалены. Актуальные — для ссылок в спеках/гайдах/скриптах:

| старый | новый |
|---|---|
| `components/button.css` | `components/Button_DS/button.css` |
| `components/input.css` | `components/Form-Field-Input_DS/input.css` |
| `components/badge.css` | `components/Badge_DS/badge.css` |
| `components/button-icon.css` | `components/Button-Icon_DS/button-icon.css` |
| `components/card.css` | `components/Card_DS/card-view.css` |
| `components/toggle.css` | `components/Slide-Toggle_DS/slide-toggle.css` |
| `components/stepper.css` | `components/Stepper_DS/stepper.css` |
| `components/expansion.css` | `components/Expansion-Panel_DS/expansion.css` |
| `components/selection.css` | `components/index.css` (или `Checkbox_DS/` + `Radio-Button_DS/`) |
| `components/navigation.css` | `components/index.css` |
| `components/components.css` | `components/index.css` (агрегатор) |

## GitHub Pages — только ПУБЛИЧНЫЙ репозиторий (Free-план)
- Создание репо через API с `public: true` может дать ПРИВАТНЫЙ репозиторий (нюанс токена/аккаунта).
  Тогда Pages блокируется: **422 "Your current plan does not support GitHub Pages for this repository"**.
- Фикс: `PATCH /repos/{owner}/{repo}` с `{"private": false}` (сделать публичным), затем
  `POST /repos/{owner}/{repo}/pages` с `{"source":{"branch":"main","path":"/"}}`. Проверка:
  `GET /repos/{owner}/{repo}` → `has_pages: true`.

## Git Contents API — нюансы
- Новый repo с `auto_init: false` → ПЕРВЫЙ батч PUT-запросов падает (репо ещё «не готов», нет ветки).
  Первый успешный PUT создаёт ветку `main`; после него остальные PUT-ы проходят. Инструмент: повторный
  залп с retry на 403/409/422/429/500 + обновление `sha` (получить текущий через GET перед повтором).
- `raw.githubusercontent.com/{owner}/{repo}/main/<file>` → **404 для ПРИВАТНЫХ репо** (без токена) —
  это НЕ значит «файла нет». Авторитетная проверка — `GET /repos/{owner}/{repo}/contents/<path>`
  (с токеном) или `git/trees?recursive=1`.

## GitHub Pages кэш/CDN
- После пуша Pages пересобирается 30–60 сек и отдаёт СТАРУЮ версию (кэш). Проверять не сразу: поллить
  `curl -s -o /dev/null -w '%{http_code}'` до 200 с интервалом ~5–8 сек (до ~8 попыток).

## Генератор `build_spec.py` (в /opt/data/scripts/)
- Собирает `iiko-ds-spec.md`, читает локальные данные (`figma_catalog.json`, `ds-set-page.json`,
  `style_map.json`, `icons/`, `component_descriptions.json`).
- Был СЛОМАН после рефакторинга `*_DS` (читал старые `components/*.css`). Починен для ЗАПУСКА:
  чтение `*_DS`, сплит вывода (спек без разметки + `iiko-ds-kit/page-building.md`), пути `*_DS`,
  `MANUAL_MAP`/`MANUAL_CSS` на `*_DS`.
- НО парсеры `class_map_md`/`_blocks_by_node` режут CSS по легаси-маркеру `/* Имя [node_id] */`,
  которого в новых `*_DS`-файлах почти нет → при перегенерации **карта классов худеет**
  (18 строк вместо 23). Поэтому хороший спек держим как источник правды (ручной сплит),
  генератор поверх него не запускаем без доработки парсера.
- Внимание: правки спека вручную — НЕ перезапускать `build_spec.py` поверх, т.к. реген вернёт
  старую структуру/урежет карту классов.
