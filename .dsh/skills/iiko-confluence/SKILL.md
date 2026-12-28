---
name: iiko-confluence
description: "Use when reading wiki.iiko.ru Confluence pages/attachments."
version: 1.0.0
author: Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [iiko, confluence, wiki, extraction, mcp]
    related_skills: [iiko-work-rules, iiko-jira-queries]
---

# wiki.iiko.ru (Confluence) — чтение страниц и вложений

## Когда использовать

Любая задача про wiki.iiko.ru: «есть ли доступ к странице?», «вытащи всё со страницы», чтение спеки/документации, скачивание вложений и картинок, разбор схем и скриншотов из вики (страница-спека, юзер-стори и т.п.).

## Доступ (проверено)

- **Вход — только по токену, всегда** (правило заказчика 28.12.2026: «Для входов конфлюенции … всегда токены, у тебя все есть»): `Authorization: Bearer $CONFLUENCE_TOKEN` (env или строка `CONFLUENCE_TOKEN=` в `%LOCALAPPDATA%\hermes\.env`, значения не печатать), REST `https://wiki.iiko.ru/rest/api/...`. Вход в вики через браузер логином и паролем не использовать — адрес страницы брать из REST/ссылки.
  Проверено 28.12.2026: `GET https://wiki.iiko.ru/rest/api/user/current` → HTTP 200, `asukharev` (Andrey Sukharev).
- wiki.iiko.ru (Confluence Server) доступен через **MCP-сервер `atlassian`**:
  - конфиг: `/opt/data/export-hermes-local/config.yaml` → `mcp_servers.atlassian`
  - `url: http://hermes.iiko.ru:9000/mcp`; заголовки: `X-Atlassian-Confluence-Url: https://wiki.iiko.ru`, `X-Atlassian-Confluence-Personal-Token: ${CONFLUENCE_TOKEN}`
- Инструменты (через `tool_describe` → `tool_call`):
  - `mcp__atlassian__confluence_get_page` — страница по `page_id` (или title+space_key)
  - `mcp__atlassian__confluence_download_attachment` — вложение по `attachment_id`
- ⚠️ Прямой `curl` без авторизации НЕ работает: отдаёт HTTP 200 и редирект на `login.action?...permissionViolation=true`. Такой ответ — НЕ доказательство доступа; проверять доступ только фактическим ответом MCP-тула.

## Шаги: выгрузить страницу

1. Из URL вида `wiki.iiko.ru/spaces/AN/pages/147244630/Title#anchor` взять числовой `page_id`. Анкор после `#` — раздел внутри страницы; после выгрузки проверить, что он есть в тексте.
2. `confluence_get_page(page_id=..., include_metadata=true, convert_to_markdown=true)`.
3. Крупные страницы не влезают в контекст — результат сохраняется в `/tmp/hermes-results/call_*.txt`. **Читать файл целиком**, не превью.
4. **Разбор файла — главная гоча:** структура `{"result": "<json-строка>"}`; внутри только ключ `metadata`. Markdown лежит в **`metadata.content.value`**, а НЕ в верхнеуровневом `content`. Нужен двойной `json.loads`. Готовый скрипт: `scripts/parse_confluence_output.py`.
5. Снять карту разделов: `grep -n "^#" page.md`, затем читать нужные куски по `offset/limit` (read_file).

## Шаги: вложения и картинки

1. Список вложений с ID и размерами — в `metadata.attachments` (поля id, title, file_size).
2. Скачивание: `confluence_download_attachment(attachment_id=...)` → файл появится в `/opt/data/cache/documents/doc_<hash>_<имя>`.
3. Картинки сразу смотреть `vision_analyze` (нативная vision): на страницах бывают скриншоты UI, схемы workflow/state machine, от которых зависит задача.
4. Мелкие файлы (<1 КБ, напр. 397/521 байт) — обрезки UI-элементов (вкладки, бейджи); чтобы разглядеть, собрать в коллаж и увеличить NEAREST ×4–5 через `uvx --with pillow` (в системном python нет PIL).
5. Скачивание вложений — **curl с токеном** (проверено 03.11.2026 на 24 вложениях страницы 181778772): `curl -s -H "Authorization: Bearer $CONFLUENCE_TOKEN" "<download_url из метаданных>" -o файл` → HTTP 200, размер файла = `file_size` метаданных. Предпочитать curl: MCP-тул `download_attachment` отдаёт base64 прямо в контекст (несколько макетов по 100–250 КБ = раздутый контекст). Проверка, что это PNG, а не логин-редирект: сигнатура `89 50 4E 47 0D 0A 1A 0A` или размер файла.
6. При скачивании набора — осмысленные имена (`01-spravochnik-maket.png`, `02-kartochka-stikera.png`): worddav-имена нечитаемы, у вложений страницы бывают кириллические имена — URL-кодировать (`%D1%81%D1%82%D0%B8%D0%BA%D0%B5%D1%80.png`).
7. Битые ссылки картинок в тексте: сверить имена файлов, на которые ссылается текст страницы, со списком `metadata.attachments` — отсутствующие = битые (кейс 181778772: «раздел стикеры.png» и пример «НОВИНКА» в тексте есть, в attachments их нет).

## Питфоллы

- Не отчитываться «доступ есть» по редиректу curl — только по реально полученному контенту.
- Не искать markdown в `inner['content']` — он в `metadata.content.value` (иначе молча получишь пустую строку).
- Страница и вложения могут отличаться уровнем детализации: вложенная спека бывает ПОДРОБНЕЕ страницы (wireframe'ы, ID элементов, FR-таблицы) — проверять оба источника.
- Ссылка может вести на конкретный раздел — убедиться, что раздел есть в выгруженном тексте, прежде чем говорить «всё на месте».

## Verification Checklist

- [ ] Контент реально выгружен в файл (не работа по превью)
- [ ] Разделы из ссылки проверены в тексте
- [ ] Нужные вложения/картинки скачаны и просмотрены
- [ ] Ответ на русском, по фактам
