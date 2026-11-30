# Публикация, «лишние» файлы и удаление из репо iiko-ds-web

Источник правды = **живой GitHub-репозиторий `Anders7Rusk/iiko-ds-web` и опубликованный GH Pages**.
Локальные файлы `/opt/data/iiko-ds-web/` РАСХОДЯТСЯ с GitHub (там бывают файлы, которых в репо нет: `iiko-ds-kit.html`,
`tokens-v2.css`, `tokens-old-backup.css`, `*.bak-*`, `.shot-figma.html`, `.backup-rebuild-*`, `.hermes-tmp.*`, `.write_test`,
`_viewtest_examples.json`). Это локальный мусор/бэкапы — удаление локально НЕ влияет на сайт.
**Локально — НЕ git-репозиторий** (`git rev-parse` → not a git repository). Настоящая история — только на GitHub.

## Публикация: `publish_ds_web.py` — это UPSERT, НЕ delete

`/opt/data/scripts/publish_ds_web.py` публикует через **GitHub Contents API (PUT)**. Возможности:
- Загрузить/обновить файлы (upsert). Без аргументов публикует `DEFAULT`-набор = `component_files()` (все
  `components/<Component>_DS/*.css` + `components/index.css`) + `tokens.css` + `iiko-ds-spec.md`.
- **НЕ умеет**: удалять, переименовывать, перемещать файлы. Так что убрать файл из репо через него нельзя.

**Шаги** — публикация только изменённых файлов (по sha256, кэш в `/opt/data/.gh-iiko-ds-web-state.json`).
Для удаления — см. следующий раздел (прямой Contents API DELETE).

**Заслон `ds_gate_check.py`** (запускается из publish_ds_web.py с `ZASLON_PUBLISH_AUTO=1`):
- Публикация проходит, если в ТЕКУЩЕЙ сессии в state.db встречается сигнатура RULES.md — строка
  `СВОД ПРАВИЛ РАБОТЫ (iiko)`. Прочитать RULES.md в начале сессии = сигнатура появится в tool-сообщении → публикация разрешена.
- Для публикации отдельное «ок» не требуется (§4 — автомат). Для РЕДАКТИРОВАНИЯ/ГЕНЕРАЦИИ — нужно явное «ок»
  (маркер: короткое `ок/да/делай/можно/согласен/начинаем` и пр. — см. APPR в скрипте).

## Критерий «лишнего» файла (не входит в дизайн-систему)

Всё, что не достижимо из ядра навигации, — лишнее и не должно быть в репо:

- **Навигация** — `sidebar.js` (список `COMPONENTS`: только у `Button→button.html`, `Form field+Input→input.html`,
  `Checkbox→checkbox.html`, `Radio button→radio.html`, `Badge→badge.html`, `Chips→chips.html` есть файлы; остальные = «скоро»)
  + «Каталог»: `index.html` («Все компоненты»), `component-template.html` («Мастер страница»).
- **`index.html`** — catalog-grid ссылается на те же `button/input/checkbox/radio/badge/chips.html`.
- **Инструкции** — `guides/guide-components.md`, `guides/guide-prototyping.md` (сказано: прототипы разрабы собирают сами в VSCode).
- **Опоры ядра** — `tokens.css`, `components/*`, `styles.css`, `showcase.css`, `sidebar.js`, `font.css`,
  спека `iiko-ds-spec.md` + `ds-descriptions.md` + `descriptions.json` + `plugin/`.

**Ядро публикуемых HTML**: `index.html`, `component-template.html`, `button.html`, `input.html`, `checkbox.html`,
`radio.html`, `badge.html`, `chips.html`. Всё остальное `.html` в корне — кандидат на удаление.

## Найденные «лишние» (примеры, удалены 2026-09)

- `gallery-1.html … gallery-6.html` — «Витрина N/6» (генератор `scripts/gen_gallery.py`, старый конвейер).
- `arrow.html` — осиротевшая страница компонента (Icon size в навигации = «скоро», у Node-файла нет ссылки).
- `figma-site-ref.html` + `figma-site-ref/` (5 файлов) — кэш-зеркало Figma-сайта `shed-emoji-32584595.figma.site`
  (Button Component Page), референс «эталон figma.site». Не в навигации → лишнее для публикации.
- `prototypes/` (5 готовых прототипов: подарок, заказ, каталог, производство, приёмка) — разрабы собирают сами.
- `iiko-ds-kit.html` — локально-только, «прототипирование» (build_kit.py). На GitHub отсутствовал (404) — просто удалить локально.

## Как УДАЛИТЬ файл/каталог из репо (publish_ds_web.py не может)

Прямо через **GitHub Contents API** с тем же токеном `/opt/data/.gh-token`:

1. Взять sha файла: `GET /repos/{REPO}/contents/{path}` → поле `sha`.
2. Удалить: `DELETE /repos/{REPO}/contents/{path}` с payload `{"message", "sha": info["sha"]}`.
3. **Каталоги**: `GET /contents/{dir}` вернёт список; вложенные `"type":"dir"` рекурсивно обойти до файлов.
   GitHub не хранит пустые папки — после удаления всех файлов каталог сам исчезает.
4. Ретраи на `409 Conflict / 422 / 5xx` с обновлённым `sha` (пауза 2·n сек) — быстрые последовательные коммиты.

Токен и репо: `TOKEN = open("/opt/data/.gh-token").read().strip()`, `REPO = "Anders7Rusk/iiko-ds-web"`.

## Проверка после удаления

- Публичные страницы: `curl -s -o /dev/null -w "%{http_code}"` по `https://anders7rusk.github.io/iiko-ds-web/<p>`:
  ядро → 200, удалённые → 404.
- Дерево репо: `GET /repos/{REPO}/git/trees/HEAD?recursive=1` → убедиться, что лишних путей нет.
  (GH Pages кэширует CSS → для свежих стилей добавлять `?v=` в ссылку.)

## Подводный камень

`gen_gallery.py`, `build_kit.py`, `inject_icons.py`, `sync_ds_state.py` — рудименты СТАРОГО конвейера. Они ссылаются на
удалённые/устаревшие `components/button.css`, `components/input.css`, `components/selection.css`,
`components/navigation.css` и т.д. (сейчас каждый компонент = `components/<Component>_DS/<файл>.css` + агрегатор
`components/index.css`). Если их перезапустить, галереи/кит/прототипы вернутся. Перед автопересборкой — проверить
актуальность генератора; старые бессмысленно гонять.
