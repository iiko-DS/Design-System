# Внутренние источники: Figma Dev Mode MCP и wiki.iiko.ru

Проверено 15.10.2026 (задача по баннерам киосков: задача — в вики, макеты — в Figma).

## Figma Dev Mode MCP по SSE (127.0.0.1:3845)

- Транспорт — SSE, не plain HTTP: `GET /sse` отдаёт `event: endpoint` / `data: /messages?sessionId=…`,
  JSON-RPC постится в этот endpoint. POST на `/mcp` без сессии → `{"code":-32001,"message":"Invalid sessionId"}`.
- Порядок: `initialize` → `notifications/initialized` → `tools/list` → `tools/call`.
- Инструменты: `get_design_context`, `get_variable_defs`, `get_screenshot`, `get_metadata`, `get_figjam`,
  `get_code_connect_*`.
- Node id: из ссылки `?node-id=801-16063` → `"801:16063"` (двоеточие).
- `get_metadata` по ноде canvas отдаёт XML-дерево ВСЕХ фреймов (id, name, x/y/w/h) — даже для одного canvas
  ~100 КБ. Разбирать в Python и печатать только нужный уровень вложенности.
- `get_screenshot` возвращает base64-картинку в `content[]` — сохранять в файл и смотреть своим зрением
  (`vision_analyze`), крупные фреймы целиком, детали — кропом региона. Тексты макета читать снимком,
  а не `get_design_context`: имена слоёв бывают битые, а на картинке — то, что видит дизайнер.
- `get_design_context` требует активной вкладки; ошибка «No node could be found for the provided nodeId …
  document containing the node is the active tab» = файл перестал быть активной вкладкой в Figma desktop.
  Ранее снятые metadata/скриншоты остаются валидными — планировать сессию так, чтобы факты не зависели
  от повторных вызовов.
- Рабочий приём: маленький Python-клиент (SSE-поток в отдельном треде + очередь ответов + сохранение
  image-частей в файлы) держать скриптом рядом с рабочей папкой, команды `tools` / `shot <node>` /
  `call <tool> '<json>'` — переписывать каждый раз не нужно.

## wiki.iiko.ru (Confluence) и Jira

- Прямой fetch из песочницы не проходит (внутренний адрес), REST без авторизации — 401, страница редиректит
  на `login.action?permissionViolation=true`. Рабочий путь один — браузер владельца.
- Нужно разрешение Chrome на remote debugging: `chrome://inspect/#remote-debugging` → Allow (при подключении
  Chrome спросит ещё раз — это норма, не повторная просьба). Просить один раз и коротко объяснить зачем
  («вики отдаёт текст только тому, кто вошёл под твоим логином»).
- Текст страницы — `document.body.innerText` (сохранять в файл, читать по частям). Ссылки на задачи
  (Jira `WEB-*`, `DSGN-*`, `PB-*`, `NKP-*`, ссылки на Figma) собирать отдельным запросом по `a[href]`.
- Вложения (вайрфреймы аналитика, скриншоты) скачивать в контексте страницы: `fetch(url,{credentials:'include'})`
  → `arrayBuffer` → base64 → файл. Снаружи ссылка на вложение не отдастся — нужна сессия владельца.
- Код, который уходит в `browser_exec`, держать **ASCII**: кириллица в строках/комментариях ломает передачу
  скрипта (`UnicodeDecodeError: 'utf-8' codec can't decode byte …`). Комментарии — по-английски, тексты
  страницы печатать из `document.body.innerText`, а не вписывать их в код.
- **Роль источника:** вложения вики часто и есть ЦЕЛЕВОЕ состояние (вайрфреймы аналитика с мультиселектами,
  группировками, новыми полями), а Figma-макет — состояние «до». Без этого вывода сопоставление «задача ↔ макет»
  уходит не туда.
