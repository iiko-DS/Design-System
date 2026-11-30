# Репо-сплит iiko DS: дизайн-система vs витрина + публикация и GitHub Pages

## Архитектура (2026-09)
- **`iiko-ds-web`** = ЧИСТАЯ дизайн-система, собранная из Figma: `components/*_DS/*.css`, `tokens.css`,
  `iiko-ds-spec.md`, `ds-descriptions.md`, `descriptions.json`, `guides/`, `plugin/`, `plugins/`,
  `font.css`, `styles.css`, `icons/`. **Без витрины и прототипов.** RULES.md — свой.
- **`iiko-ds-kit`** = ВИТРИНА/документация компонентов: `index.html` (каталог), `component-template.html`
  (мастер), `button/input/checkbox/radio/badge/chips.html` (страницы компонентов с вкладками
  Варианты/Размеры/Figma), `sidebar.js`, `showcase.css`.
- Кит подключает ДС-ассеты по **абсолютным URL** `https://anders7rusk.github.io/iiko-ds-web/…` —
  единый источник, БЕЗ дублирования. В кит НЕ копировать `tokens.css`/`components/*`.
- Когда юзер говорит «это не должно быть в этом проекте» / «тут только дизайн-система» — это сигнал
  разделить на витрину (iiko-ds-kit) и чистый ДС (iiko-ds-web), а не удалять ценное.

## Публикация
- `publish_ds_web.py` (в `/opt/data/scripts/`) — только **UPSERT** через GitHub Contents API (PUT).
  Заливает изменённые файлы, sha256-трекинг в `/opt/data/.gh-iiko-ds-web-state.json`. Заслон
  `ds_gate_check.py` требует прочтения RULES.md в сессии; для публикации (`ZASLON_PUBLISH_AUTO=1`)
  «ок» юзера НЕ нужно — публикация автоматическая по §4 RULES (редактирование/генерация — требуется «ок»).
- **Удаление** этим скриптом не делается (нет DELETE) — отдельный `DELETE /contents/{path}` с `sha`,
  при 409 перечитать свежий sha.
- **Рекурсия при удалении каталогов:** обходить ВСЕ уровни. Одноуровневый `list_dir` пропускает вложенное
  (кейс: `figma-site-ref/_components/v2/*.js`, `_json/*/_index.json` не удалились первым проходом).

## GitHub Pages на Free-плане — ТОЛЬКО ДЛЯ ПУБЛИЧНЫХ репо
Симптом: включил Pages → сайт 404, `has_pages: False`, при этом деплой «pages build and deployment | success»
и файлы в репо есть. POST/PUT `/pages` → **422 "Your current plan does not support GitHub Pages for this
repository."**
Причина: репо на самом деле **приватный**; Free-план даёт Pages только для public.
**Фикс:** `PATCH /repos/{owner}/{repo}` body `{"private": false}` → проверь `visibility: public`, затем
`POST /repos/{owner}/{repo}/pages` body `{"source":{"branch":"main","path":"/"}}` → статус `building`,
подождать ~30–40 c до `200`.
**Нюанс:** создание репо через API с `"public": true` НЕ гарантирует публичность (не применилось — нюанс
токена/аккаунта). ВСЕГДА проверять `visibility` после `create`, ДО включения Pages.

## Проверки готовности
- ДС-ассеты, на которые ссылается кит: `curl -o /dev/null -w '%{http_code}' <ds>/tokens.css` и
  `<ds>/components/…css` → 200.
- Дерево репо: `GET /repos/{repo}/git/trees/{branch}?recursive=1` (KeyError 'tree' — транзиент, повторить).
- Наличие файлов: `GET /repos/{repo}/contents/` (корень), содержимое репо — источник правды.
