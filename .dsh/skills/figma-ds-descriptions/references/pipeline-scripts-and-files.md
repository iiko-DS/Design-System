# Пайплайн описаний iiko DS — инвентарь и детали

## Ключ файла ДС iiko и node_id целевых сетов

Файл: `CJBjyS1OnRXqiOqaXYVCVd` (токен `/opt/data/.figma-token`).
Сет → переменные/валидации по id:

| Сет | node_id | Вариантов |
|---|---|---|
| Button | `17022:63091` | 153 |
| Status | `52928:6588` | 18 |
| Input | `52670:7573` | 29 |
| Banners | `54367:2566` | 12 |
| Step | `54800:3659` | 12 |
| Element step | `55403:7248` | 12 |
| Stepper line | `54689:3072` | 4 |
| Stepper button | `55419:7330` | 12 |

Итого вариантов в пакете 252 (153+18+29+12+12+12+4+12). Сетов с описанием в `set_desc`: 5
(Button, Status, Input, Banners, Step) — при БД «описание сета для каждого компонента»
остальные сеты (Element step / Stepper line / Stepper button) пока только варианты.

## Данные (все /opt/data/)

- `figma_catalog.json` — 121 сет: node_id, props, variants_count. Поле `description` пустое.
- `ds_components_full.json` — 259 нод (фактически Button): геометрия/цвета/тени вариантов.
- `figma_target_details.json` — имена вариантов + props целевых сетов (`sets`), примеры (`examples`).
- `figma_target_geometry.json` — w/h/bg/border/radius/gap по вариантам целевых сетов.
- `button_variant_values.json` — тех-значения 153 вариантов Button (h/p/g/r/i/bg/tc/b/t/s).
- `ds-all-descriptions.json` — ИТОГ: `{"set_desc": {node_id: text}, "variants": {node_id: {имя: text}}}`.
- `ds-all-descriptions.md` — ревью-версия (таблицы «вариант | описание»).
- `figma_library_dump.json` / `figma_pages.json` — кеш библиотеки и список страниц ДС.

## Скрипты пайплайна (/opt/data/scripts/)

- `dump_library.py` — кеш `component_sets` + `components` → `figma_library_dump.json`.
- `list_pages.py` — все страницы файла (59) → `figma_pages.json`.
- `scan_target_pages.py` — верхнеуровневые узлы целевых страниц → `figma_target_pages.json`.
- `scan_target_details.py` — имена вариантов + props сетов + тексты/инстансы Examples-фреймов
  → `figma_target_details.json`.
- `scan_target_geometry.py` — геометрия вариантов → `figma_target_geometry.json`.
- `publish_descriptions.py` — PUT `descriptions.json` в репо `Anders7Rusk/iiko-ds-web`.
- `verify_repo_file.py` — читает файл через **GitHub Contents API** (авторитетно) и сверяет
  состав `set_desc`/`variants` с локальным.
- `update_descriptions.py` — обёртка: rebuild → publish → проверка 200.
- `package_plugin.py` — собирает финальный архив плагина (manifest.json + code.js + ui.html)
  и проверяет структуру (что нет лишних полей, есть networkAccess, js-синтаксис).
- `check_btn_set_desc.py` / `check_button_descriptions.py` / `check_button_variant_desc.py` /
  `verify_button_descriptions.py` — проверки фактического состояния описаний в Figma.

Файл `descriptions.json` публикуется в репо `Anders7Rusk/iiko-ds-web` (ветка main, корень),
доступен: `https://anders7rusk.github.io/iiko-ds-web/descriptions.json` и
`https://raw.githubusercontent.com/Anders7Rusk/iiko-ds-web/main/descriptions.json`.

## Структура online-плагина (`/opt/data/figma-ds-descriptions-plugin/`)

- `manifest.json` — обязательно `networkAccess.allowedDomains` для доменов загрузки
  (`https://anders7rusk.github.io`, `https://raw.githubusercontent.com`, `https://api.github.com`),
  `documentAccess: "dynamic-page"`, поле `ui`. Без `networkAccess` fetch не сработает.
- `ui.html` — кнопки «Обновить данные» / «Проставить описания»; `fetch(... + "?v=" + Date.now(),
  {cache:"no-store"})`; список URL С raw.github.com ПЕРВЫМ (всегда свежий), Pages — запасной;
  «умный выбор»: тянет ВСЕ URL и берёт тот, где больше сетов в `set_desc` (score), чтобы лаг
  CDN не подсунул устаревшее; `parent.postMessage({type:'apply', data})`, окно-лог,
  `window.onmessage` для 'progress' и 'done'.
- `code.js` — `figma.ui.onmessage` по `apply`: итерирует по объединению ключей `variants` и
  `set_desc`, ищет сет по node_id (`figma.getNodeByIdAsync(sid)`), при неудаче — по id через
  `findAllWithCriteria`; ставит `set.description` (если есть в set_desc) и `child.description`
  для вариантов; `figma.ui.postMessage({type:'done', text})` + `figma.notify("Готово: N описаний")`.

## Реальный кейс CDN-устаревания (2026-08-29)

1. Залил `descriptions.json` (4 сета, без Button).
2. Добавил описание сета Button в локальный JSON (5 сетов) → перезалил, commit прошёл.
3. `curl https://anders7rusk.github.io/.../descriptions.json` → 4 сета, Button отсутствует —
   CDN отдавал СТАРУЮ версию (даже `?date` не помог).
4. `curl https://raw.githubusercontent.com/...` → тоже 4 сета (в тот момент).
5. **GitHub Contents API** (`/repos/Anders7Rusk/iiko-ds-web/contents/descriptions.json?ref=main`)
   → 5 сетов, Button присутствует = авторитетный источник.
6. Плагин у юзера показал «Готово: 252» (252=варианты), но описание сета Button не
   обновил — потому что на момент Run CDN отдал старую версию без Button в `set_desc`.

Вывод: порядок URL в плагине — raw.githubusercontent.com ПЕРВЫМ (всегда свежий), Pages —
запасной. Проверку свежести делать через Contents API, не через `curl` к Pages.

## Пласкхолдеры текущей работы (пере-сдача одноразовых архивов)

- Деструктурировали формат описания варианта (тех-значения убраны) 2026-08-29.
- Осталось в бэклоге: Button icon (153), Button group (4), Button icon group (2),
  Button toggle (12), Toggle buttons (5), Control arrow/number button, Stepper-related;
  значение Status `Contrast-1..4` требует уточнения смысла у юзера.
