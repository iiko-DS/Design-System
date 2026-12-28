---
name: iiko-wiki-confluence
description: "Use when reading/searching iiko wiki: pages, attachments."
version: 1.0.0
author: Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [wiki, confluence, iiko, pages, attachments, research]
    related_skills: [iiko-jira-queries]
---

# iiko wiki (wiki.iiko.ru, Confluence) — чтение, поиск, выгрузка

Класс задач: юзер даёт ссылку на вики («есть доступ?», «вытащи со страницы всё»), нужно найти страницы по теме, скачать вложения/картинки, разобрать большую страницу для дизайн- или аналитической задачи. Отвечать **на русском**, компактно; простыни JSON в чат не выкладывать.

## Доступ (проверено)

- MCP-сервер `atlassian` настроен на **wiki.iiko.ru** + jira.iiko.ru. Инструменты: `mcp__atlassian__confluence_get_page / confluence_search / confluence_get_page_children / confluence_download_attachment`. Вызов: tool_search → tool_describe → tool_call.
- Токен — env `CONFLUENCE_TOKEN` (config.yaml подставляет его в MCP-хедер `X-Atlassian-Confluence-Personal-Token`).
- **curl напрямую к wiki.iiko.ru без авторизации = redirect на `/login.action?os_destination=…&permissionViolation=true`** — это не «нет доступа к странице», просто нужен токен/MCP.
- Прямой REST с токеном работает (когда MCP не тянет объём):
  `curl -s -H "Authorization: Bearer $CONFLUENCE_TOKEN" "https://wiki.iiko.ru/rest/api/content/<pageId>?expand=body.storage" -o page.json`
  → `body.storage.value` = HTML; стрипать теги в текст (готовый скрипт в support files).

## Сценарии

### 1. Прочитать страницу
- `confluence_get_page(page_id="<id>|<url>", convert_to_markdown=True)` — принимает и номер, и полный URL.
- Из ссылки вида `/spaces/AN/pages/147244630/Xhosm#Xhosm-15…` брать **только числовой id до `#`**.
- **Большие страницы:** ответ >~150K символов Hermes кладёт в `/tmp/hermes-results/call_*.txt`. Структура: внешний JSON `{"result": "<внутренний JSON строкой>"}`:
```python
import json, io
inner = json.loads(json.loads(io.open(path).read())['result'])
md = inner['metadata']['content']['value']   # содержимое страницы
```
- Если пришло «Full output could not be saved to sandbox» — ответ слишком большой даже для персиста; **переключаться на REST curl** и стрипать теги в текст. Проверенный пример: «Partners support meetings» (459KB storage) — MCP не отдал, REST справился.

### 1а. Inline-комментарии ревью (жёлтые выделения)

- Жёлтые выделения в тексте страницы — это inline-комментарии Confluence: в `body.storage` они как `<ac:inline-comment-marker ac:ref="…">текст</ac:inline-comment-marker>`, а сам комментарий — `GET /rest/api/content/<pageId>/child/comment?expand=body.storage,history,version,extensions.inlineProperties,extensions.location,extensions.resolution,ancestors` (`extensions.location = "inline"`, `extensions.inlineProperties.markerRef` = `ac:ref`, `originalSelection` = выделенный текст, `extensions.resolution.status` = `open`/`resolved`; ответы — по `ancestors`).
- Готовый выгружатель: скрипт скилла `confluence-comments-to-prototype` — `node Design-System/.dsh/skills/confluence-comments-to-prototype/scripts/fetch-confluence-comments.mjs <pageId|URL>` → `report.md` + `comments.json`. Скилл `confluence-comments-to-prototype` — что делать с комментариями дальше (прототип / текст спеки / вопросы).
- **Только Node fetch**: PowerShell 5.1 `Invoke-RestMethod` ломает кириллицу в JSON (`application/json` без charset → Latin-1).

### 2. Вложения, картинки, скрины
- Список вложений (id, title, file_size) — в metadata страницы (`attachments`).
- Скачать: `confluence_download_attachment(attachment_id=…)` → файл в `/opt/data/cache/documents/doc_<hash>_<имя>`.
- Смотреть через `vision_analyze` (нативная вижн-модель читает сам файл).
- Скриншоты UI на страницах — **главный референс для редизайна**. Совсем мелкие PNG (сотни байт) — обрезки элементов интерфейса: увеличивать (например `uvx --with pillow python3`, если PIL в системе отсутствует).
- **Прямое скачивание по URL** (когда MCP/`child/attachment` не отдают файл): `https://wiki.iiko.ru/download/attachments/<pageId>/<filename>` — curl'ом с Bearer-токеном; **проверять размер** скачанного (крошечный файл = это HTML/XML-ошибка, а не вложение). Проверено на вложении-спецификации XHOSM_BUSINESS_SYSTEM_SPEC.md (108 КБ), при том что REST-вариант `rest/api/content/<pageId>/child/attachment` отдавал 404.
- **Вложение может быть СТАРЕЕ страницы** — сверять версии (`version.number`, даты): у «Xhosm» страница v17 против вложения v2; читать оба и брать из вложения то, чего нет на странице (Mermaid-схемы, JSON-примеры, чек-листы полноты, div-id модулей).

### 3. Поиск по вики
- `confluence_search(query=…)` — простое или CQL. Рабочие формы:
  - `text ~ "xhosm"` — упоминания по всем пространствам;
  - `space = L3S AND text ~ "xhosm"` — по пространству;
  - `text ~ "xhosm" AND lastModified > "2026-01-01"` — только свежее;
  - `title ~ "Интерфейс*"` — по заголовкам.
- Плодотворные пространства для «где ещё обсуждали/жаловались»: **L3S** (регламенты и инструкции поддержки), **IIKOWEB** (ретро веб-команды), **support** (протоколы встреч партнёрской поддержки), **DEVOPS** (доки и планы развития систем хостинга), **IS** (порядки доступа и роли), **AN** (крупные системные доки).
- **Крупные архивы-протоколы** («Partners support meetings» 68026526; **«DevOps meetings» 68027089** — 328 правок: «Падения VM XHOSM», deadlock БД, «Скорость скачивания логов через XHOSM», ревью отказоустойчивости API «Can't fix») тянуть REST-curl'ом → стрипать теги → грепать ключевые слова с контекстом ±строк, оба написания (xhosm/хосм; неудобно/зависает/тормозит/медленно). Свежие **черновики-анализы** («[ЧЕРНОВИК] Анализ зависаний сервера RMS/Chain», L3S 181764128) — боли из первых рук: смотреть даже неопубликованное.
- **Массовая выгрузка «по теме» пачкой** (режим «прочитай всё»): собрать список id по CQL в нескольких написаниях названия системы (у xhosm — 168 страниц), затем циклом REST `?expand=body.storage,version,space` + отдельно на каждую страницу `…/child/comment?expand=body.storage&limit=300` (**комментарии часто и есть боли** — напр. исторические заметки разработчика); стрипать HTML, сохранять парами `<id>.txt` / `<id>_comments.txt`. Скрипт — `scripts/bulk_fetch_pages.py`.
- **Болевой скан выгрузки:** словари точных словоформ + печать контекстов ±250 символов. По архивам-протоколам (встречи, ретро) — **целевой поиск упоминаний системы** (общий болевой скан там тонет в шуме); в инструкциях болевые маркеры — обходные пути, ручные шаги и незакрытые заглушки самого документа (TODO / «ТУТ ПОКАЗАТЬ», «Незакончено»).
- Дочерние страницы: `confluence_get_page_children(parent_id=…)` — параметр называется **`parent_id`**.
- Jira-сторона (жалобы, задачи, JQL) — скилл `iiko-jira-queries`.

## Pitfalls

1. Анкор `#…` в URL страницы НЕ передавать в page_id — только числовой id, иначе страница не найдётся.
2. Не докладывать «на вики ничего нет» по одному неудачному поиску: CQL по русскому тексту капризен (см. п.3), проверять другие пространства.
3. Русский текст: **точные словоформы надёжнее стемминга** — `"неудобно"` находит, `"неудобн"` может дать 0; перебирать варианты.
4. Имена систем пишутся в разных регистрах и алфавитах (`xhosm`, `XHOSM`, `ХОСМ`) — гонять оба написания (латиница + кириллица).
5. Скачанные вложения не переименовывать/не удалять в процессе — на них могут ссылаться следующие шаги; при передаче юзеру сообщать путь.

## Support files

- `references/xhosm-research-sources.md` — карта источников по редизайну xHOSM (id страниц вики, ключевые Jira-задачи с болями, что где искать). Начинать отсюда при «продолжаем хосм».
- `references/xhosm-scenarios-map.md` — сценарии и клик-пути xHOSM: где лежат инструкции-сценарии (id L3S-страниц) и механики кликов для клик-путей; артефакты в `/opt/data/xhosm-redesign/`.
- `scripts/fetch_wiki_page.py` — вытащить страницу по id через REST в plain text: `python3 fetch_wiki_page.py <page_id> [out.txt]` (нужен `$CONFLUENCE_TOKEN`).
- `scripts/bulk_fetch_pages.py` — массовая выгрузка страниц (текст + комментарии) по списку id в каталог: `python3 bulk_fetch_pages.py <outdir> <id1> <id2> …` (нужен `$CONFLUENCE_TOKEN`).
- `../confluence-comments-to-prototype/scripts/fetch-confluence-comments.mjs` — inline-комментарии ревью (жёлтые выделения) с выделенным текстом и контекстом: `node … <pageId|URL>` (токен из `%LOCALAPPDATA%\hermes\.env` или env `CONFLUENCE_TOKEN`).
