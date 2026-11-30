# Репозиторий iiko-ds-web: структура, публикация, перенос/сплит

Контекст: изменение раскладки репо (2026-09) и вся механика выкладки/переноса через GitHub API.
Источник правды — живой сайт/репо (GH API/curl), локальные файлы часто РАСХОДЯТСЯ.

## АКТУАЛЬНАЯ РАСКЛАДКА (финал сплита)

| Репо | Видимость | Содержимое | Роль |
|---|---|---|---|
| **iiko-ds-web** | public | `components/<Page>_DS/<component>.css`(96) + `components/index.css`, `tokens.css`, `styles.css`(`ds-text-*`), `font.css`, `iiko-ds-spec.md`, README, `.nojekyll` | **ЧИСТАЯ дизайн-система из Figma** — отдают разработчикам. Ассеты (`tokens.css`,`components/…`) по абсолютным URL потребляет кит. |
| **iiko-ds-kit** | public | `index.html`(каталог), `component-template.html`(мастер), `button/input/checkbox/radio/badge/chips.html`(страницы компонентов с вкладками Варианты/Размеры/Figma), `sidebar.js`, `showcase.css`, **`guides/`**, **`page-building.md`** | **Витрина + документация по применению ДС.** |
| **iiko-plugins** | **private** | Figma-плагины (`iiko-ds-descriptions/`, `banners-audit-report/`, `iiko-ds-variables-export/`) + **`ds-descriptions.md`**, **`descriptions.json`** | Плагины + их данные. |

**НЕ входят в iiko-ds-web** (вынесено в этой сессии): `guides/`→`iiko-ds-kit/guides/`; `ds-descriptions.md`+`descriptions.json`→`iiko-plugins/`; `plugin/`(плагин описаний)→`iiko-plugins/iiko-ds-descriptions/`; Hermes-`plugins/tasks/`→`desktop-plugins/` (это НЕ Figma-плагин).

## Сплит iiko-ds-spec.md (единая инструкция ИИ)

`iiko-ds-spec.md` — **инструкция для ИИ** собрать прототип по ДС (токены+компоненты+CSS+правила). «Инструкция и рекомендации — в одном файле», НЕ дробить ради дробления.
- **Остаётся (ДС+Figma):** заголовок, «Как этим пользоваться», «Содержание», «Общие правила», **«Как думать при сборке»**, **«Чек-лист соответствия ДС»**(подтверждено к ДС), «Токены», «Компоненты»(каталог+карта классов), «Иконки», «Полные CSS-стили».
- **Выносится (сборка страниц/прототипов, НЕ сама ДС):** «Реализованные компоненты (готовая разметка)»+Button/Input/Checkbox/Radio/Badge/Button icon/Card view/Slide toggle, «Как собирать прототип», «Каркас прототипа» → **`iiko-ds-kit/page-building.md`** (со ссылкой на ДС-спек за токенами/CSS). TOC спека переписать без вынесенных пунктов; «этом файле»→«iiko-ds-spec.md».

### ⚠️ ГЕНЕРАТОР, а не только файл
`iiko-ds-spec.md` собирается `scripts/build_spec.py`. Он **СЛОМАН** с рефакторинга `*_DS`: читает старые плоские пути `{ROOT}/components/button.css`, `components/input.css`, `components/selection.css`, `components/components.css` (строки 18–21, 251) → `FileNotFoundError`. **Правило:** правка только выходного файла НЕ долговечна — при след. прогоне перезапишет по-старому. Чинить **источник** (пути→`*_DS`, вынести блоки сборки в `page-building.md`). **Проверить, что `build_spec.py` вообще запускается, прежде чем править.**

## Устаревшие пути components/*.css → *DS (спек+гайды+кит)

`card.css`→`Card_DS/card-view.css`; `toggle.css`→`Slide-Toggle_DS/slide-toggle.css`; `button.css`→`Button_DS/button.css`; `input.css`→`Form-Field-Input_DS/input.css`; `badge.css`→`Badge_DS/badge.css`; `button-icon.css`→`Button-Icon_DS/button-icon.css`; `expansion.css`→`Expansion-Panel_DS/expansion.css`; `stepper.css`→`Stepper_DS/stepper.css`; **`selection.css`/`navigation.css`/`components.css`→`components/index.css`** (агрегатор — всегда валиден).

## Единый источник, без дублирования
При переносе витрины в отдельный репо переписать ОТНОСИТЕЛЬНЫЕ ссылки:
```
href="tokens.css?…"  → href="https://anders7rusk.github.io/iiko-ds-web/tokens.css?…"
href="components/…"  → href="https://anders7rusk.github.io/iiko-ds-web/components/…"
```
`sidebar.js`/`showcase.css` остаются относительными (едут с витриной). Проверка: в копии кита не осталось «голых» `href="tokens.css"`/`href="components/"`.

## Публикация (`publish_ds_web.py`)
- `python3 /opt/data/scripts/publish_ds_web.py [файлы...]` — GitHub Contents API (PUT-upsert). DEFAULT=`component_files()`(авто-соб.`_DS`)+`tokens.css`+`iiko-ds-spec.md` (прототипы из DEFAULT убраны).
- **ЗАСЛОН `ds_gate_check.py`:** требует (а) в ТЕКУЩЕЙ сессии (по `state.db`, `HERMES_SESSION_ID` из env) встречалась сигнатура RULES.md («СВОД ПРАВИЛ РАБОТЫ…»), и (б) `ZASLON_PUBLISH_AUTO=1` (режим публикации §4 — отдельное «ок» не нужно). Редактирование/генерация — ОБЯЗАТЕЛЬНО явное «ок» юзера в последнем user-сообщении.
- Заливаются только изменённые файлы (сверка sha256 с `.gh-iiko-ds-web-state.json`).

## GitHub Pages на приватном репо — якорь
Репо, созданный `POST /user/repos` с `"public": true`, **может выйти `visibility: private`** (нюанс токена/аккаунта). На **Free-плане Pages — только публичные**: включение на приватном падает HTTP 422 `"Your current plan does not support GitHub Pages for this repository."` и `has_pages:false`. **Фикс:** `PATCH /repos/{o}/{r}` `{"private":false}` → `POST /pages` (сайт ~30–60с отдаёт 404, потом 200 — опрашивать с паузой).
Проверка: `GET /repos/{o}/{r}` → `visibility`/`has_pages`; `GET /pages` → 404 body = Pages off.

## Удаление файлов через Contents API (publish НЕ умеет delete)
- Для удаления `DELETE /repos/{o}/{r}/contents/{path}` с `{"message","sha"}`; sha из `GET contents/{path}`.
- **ПИТФОЛ:** рекурсивное удаление д.б. по всем уровням вложенности. Первый проход по `figma-site-ref/` удалил файлы 1-го ур., а `_components/v2/*` и `_json/<hash>/_index.json` (2-й ур.) остались → второй точечный проход. Надёжнее: взять пути из `git/trees/{branch}?recursive=1` и удалять каждый.
- Проверка: `curl -s -o /dev/null -w '%{http_code}' https://<user>.github.io/<repo>/<path>` → удалённые 404, живые 200.
- 409/422/5xx при PUT/DELETE — повтор с обновлённым sha и паузой. `POST /user/repos` с `auto_init:false` = пусто (нет ветки): один успешный PUT создаёт `main`, потом остальные. Токен `/opt/data/.gh-token`.

## Правило: НЕ создавать то, что не просили (жёсткий урок)
Пользователь видит «страница не работает» как **сообщение/указание**, а НЕ «реализуй». Когда он прислал битую ссылку на корень `iiko-ds-web`, я создал лендинг `index.html` → «Зачем мне эта страница. Я не просил создавать».
**Как надо:** (1) коротко зафиксировать факт; (2) **СПРОСИТЬ, что он хочет** — особенно при действующем «только ДС/никаких лишних страниц»; (3) НЕ угадывать, НЕ строить, НЕ пересобирать. «Никаких лишних страниц», «не пересобирать», «правка=только замена видимого текста». Ручные репо-«лендинги» для репо-источников не создавать.

## styles.css (классы типографики) — связка
`styles.css` = 36 классов `ds-text-*` (генерируется `gen_style_tokens.py`). Те же классы **уже встроены в спек** (секция «Полные CSS-стили», 38 правил — надмножество). Сам по себе ничем не подключён (осиротел), но это ДС-данные. Для разработчика, вручную использующего `ds-text-*`, добавить `styles.css` в гайды «Что подключить» рядом с `tokens.css` (и оставить в iiko-ds-web). Данные НЕ в `tokens.css`/`components/index.css`/`font.css`.
