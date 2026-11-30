# Онлайн-плагин «Описания компонентов» — операционные детали (сессия 2026-08-30)

Итоговая архитектура: **код плагина фиксирован, данные в сети отдельными файлами, применение по
страницам Figma.** Ниже — то, что не попало в SKILL.md, но нужно для воспроизведения и правок.

## Что лежит в `/opt/data/ds-desc-plugin/`

- `manifest.json` — `id: "iiko-ds-descriptions-groups"`, `api: 1.0.0`, `main: code.js`,
  `ui: ui.html`, `editorType: ["figma"]`,
  `networkAccess: {"allowedDomains": ["https://raw.githubusercontent.com", "https://anders7rusk.github.io"]}`.
  Без `documentAccess`, без `reason`.
- `code.js` — точечный `figma.getNodeById`, асинхронный цикл с `await pause()`
  (`pause = () => new Promise(r => setTimeout(r, 0))`), `findSet` без `findAll`/`loadAllPagesAsync`.
  На `{type:'apply', items:[...]}` — прогресс `{type:'progress'}` + итог `{type:'done', results}`.
- `ui.html` — качает `index.json`, потом `data/<файл>.json` нужной страницы, `fetch`
  `{cache:'no-store'}` + `?v=Date.now()`; две базы (raw-first, Pages запасная); поиск по названию;
  кнопка «Применить все»; строки-группы (page + набор сетов + число вариантов).
- `build.py` — проверка данных → деление по страницам (`group-<slug>.json`) → `index.json` →
  `node --check code.js` → zip + копия файлов в `/opt/data/iiko-ds-web/plugin/`.

## Формат файлов в репозитории

`plugin/index.json`:
```json
{"generated_at": "2026-08-30 11:22",
 "groups": [{"page": "Button", "file": "group-button.json", "sets": ["Button","Button group"], "variants": 157}, ...]}
```

`plugin/data/group-<slug>.json`:
```json
{"page": "Button",
 "items": [{"id": "17022:63091", "name": "Button",
            "set_desc": "...", "set_md": "...", "variants": {"Size=M, Style=Accent,...": "...\nSize=M, Style=Accent,..."}},
           {"id": "...", "name": "Button group", ...}]}
```
`set_md` = `set_desc` после `to_markdown()`: `<`→`\<`, `>`→`\>`, URL → `[url](url)`,
одиночный перевод строки → `"  "` (два пробела, жёсткий перенос), пустая строка остаётся для абзаца.

## slug страницы (для имени файла)

`slug(name)`: `name.strip().lower()`, заменить `[^a-z0-9а-яё]+` на `-`, обрезать `-`.
Emoji-префиксы страниц (`🟡Table`, `🟣...`, `🔵...`) при этом выпадают — `🟡Table → group-table.json`.
Проверено: `file` поле в `index.json` совпадает со slug-именами файлов на диске (несовпадений 0).

## Маппинг сет→страница (не выдумывать)

Получается одним REST-запросом `GET /v1/files/{key}?depth=4` + рекурсивный обход дерева
(учитывает вложенные сеты ниже верхнего уровня). Результат `/opt/data/ds_set_page.json`
(`{setpage: {node_id: page}, page_order: [страницы]}`). Для сетов, не найденных на глубине 4
(`Chrome Header desktop`, `Content`, `Status Bar`, `Title variant`, `Picture`,
`Input number_but icon`, `Expansion table panel`) — вручную дописать по смыслу (все кроме
`Expansion table panel` → `Decor components`/`Dialog`/`Input number`; `Expansion table panel` → `🟡Table`).

## Публикация данных (после правки смысла)

```bash
python3 /opt/data/ds-desc-plugin/build.py
cd /opt/data/iiko-ds-web && python3 /opt/data/scripts/publish_ds_web.py \
  plugin/index.json plugin/manifest.json plugin/code.js plugin/ui.html \
  plugin/iiko-ds-descriptions-plugin.zip $(ls plugin/data/*.json)
```
- При смене логики кода — сменить `id` в `manifest.json` (Figma кэширует по id), юзер
  переимпортирует архив. При смене только данных — `id` не менять, публиковать только
  `plugin/data/group-<страница>.json` (и `plugin/index.json`, если менялся состав/число).
- Перед переливкой: удалить устаревшие `plugin/data/*.json` (старые per-set файлы с именами
  `17022-63091.json` и т.п.), иначе останутся «хвосты» в репо.
- `publish_ds_web.py` умеет повторять при `409/422/5xx` с обновлённым `sha` + паузой. Сотни
  мелких файлов на один коммит в ветку — просто долго; ставить `timeout=600` или `background=true`.

## Проверка после публикации

```bash
curl -sS -o /tmp/idx.json -w '%{http_code}\n' \
  'https://raw.githubusercontent.com/Anders7Rusk/iiko-ds-web/main/plugin/index.json?v=1'
python3 -c "import json; d=json.load(open('/tmp/idx.json')); print(len(d['groups']))"
```
- `index.json` — `200`, `groups` из 39 элементов, `file` совпадает с файлами на диске.
- `group-<page>.json` — `200`, `items[].name` — все сеты этой страницы, число вариантов по сводке.
- `access-control-allow-origin: *` на всех ответах (иначе fetch в Figma упадёт на CORS).

## Ключевые уроки этой сессии

1. **Зависание = массовая синхронная запись.** 1113 описаний за один проход — «Фигма зависает
   и вообще ни на что не реагирует». Порциями с паузами + применение по странице.
2. **Смена данных без смены `id` = «компонентов 0».** Figma кэширует код плагина по `id`; новые
   данные сами по себе в старый код не попадают. При смене логики — новый `id` + один переимпорт.
3. **Собственный список «как в Figma»** выбирал юзер осознанно: разбить по страницам-группам,
   обновлять целиком, а не набором отдельных компонентов («Сейчас слишком много всего и не понятно»).
