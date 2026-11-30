# Создание задач в iiko Jira (PB): рабочие payload'ы (проверено 2026-10)

Реальный прогон: эпик + задача (Button) + подзадача + связь Relation — всё создалось и верифицировалось.
Пилот: PB-7986 (эпик), PB-7987 (задача), PB-7988 (подзадача).

## 0. Проверки до создания (read-only)

```bash
# права (ответ: permissions.CREATE_ISSUES.havePermission = true)
curl -s -H "Authorization: Bearer $JIRA_TOKEN" \
  "https://jira.iiko.ru/rest/api/2/mypermissions?projectKey=PB&permissions=CREATE_ISSUES,ASSIGN_ISSUES,LINK_ISSUES"
# обязательные поля типа: Epic=14, Подзадача=5, PB Design=10600
curl -s -H "Authorization: Bearer $JIRA_TOKEN" \
  "https://jira.iiko.ru/rest/api/2/issue/createmeta/PB/issuetypes/14?maxResults=200"
```

Обязательные поля (2026-10): Epic → `customfield_11443` (Epic Name), summary, issuetype, reporter, project;
PB Design → summary, issuetype, reporter, project.

## 1. Эпик

JSON собирать питоном в /tmp-файл (`ensure_ascii=False`), затем:
`curl -s -X POST -H "Authorization: Bearer $JIRA_TOKEN" -H "Content-Type: application/json" "https://jira.iiko.ru/rest/api/2/issue" -d @/tmp/cr_epic.json`

```json
{"fields": {
  "project": {"key": "PB"},
  "issuetype": {"id": "14"},
  "summary": "Название эпика",
  "customfield_11443": "Название эпика",
  "description": "текст (wiki-разметка h3./#)",
  "reporter": {"name": "asukharev"}
}}
```
Ответ: `{"id": "...", "key": "PB-XXXX"}` → взять key.
Epic Colour не заполнять (юзер просил пусто; если Jira поставила дефолт `ghx-label-8` — снять, см. «Правки после создания»).

## 2. Задача (PB Design): эпик-линк + оценка + исполнитель

```json
{"fields": {
  "project": {"key": "PB"},
  "issuetype": {"id": "10600"},
  "summary": "DS: Button - адаптивная версия",
  "description": "h3. Что сделать\n# ...",
  "assignee": {"name": "asukharev"},
  "reporter": {"name": "asukharev"},
  "timetracking": {"originalEstimate": "2h"},
  "customfield_11441": "PB-XXXX"
}}
```
⚠️ `remainingEstimate` НЕ добавлять (см. Грабли). `customfield_11441` (Epic Link) = ключ эпика СТРОКОЙ.
Символы: тире в summary/описании — только короткие «-» (правило юзера).

## 3. Подзадача

```json
{"fields": {
  "project": {"key": "PB"},
  "issuetype": {"id": "5"},
  "parent": {"key": "PB-YYYY"},
  "summary": "Вёрстка и публикация в GitHub: Button",
  "description": "h3. Что сделать\n# ...",
  "assignee": {"name": "asukharev"},
  "reporter": {"name": "asukharev"}
}}
```

## 4. Связь

`POST /rest/api/2/issueLink`:
```json
{"type": {"name": "Relation"},
 "outwardIssue": {"key": "PB-YYYY"},
 "inwardIssue": {"key": "PB-6390"}}
```
Пустое тело ответа = успех. Типы связей инстанса: Relation (relates to / is related to), Part (consist of / is part of), Block, Cause, Duplicate, Continue.
Если у компонента нет «своей» веб-задачи — связать с ближайшей (кейс Button → PB-6390) и сказать юзеру.

## 5. Правки после создания (проверено)

Полный разбор — `references/create-issue-post-edits.md`. Коротко:
- Метки (`labels`): PUT заменяет список целиком — GET текущих, дополнить, PUT. `DS_Mobile` — на эпик и задачу.
- Переименование: `PUT {"fields":{"summary":"..."}}` (пустое тело = успех).
- Epic Colour (`customfield_11444`): очистка `PUT {"fields":{"customfield_11444": null}}` → verify None.
- Тире: только короткие «-»; массовая замена `desc.replace("—","-")` + GET-проверка `count("—") == 0`.

## 6. Верификация (обязательно)

```
GET /rest/api/2/issue/PB-YYYY?fields=summary,status,assignee,timetracking,customfield_11441,issuelinks,subtasks,description
```
Сверить: epic link виден, оценка = originalEstimate, связи на месте, подзадача в subtasks, описание не побито (калибровка: 1217 символов у задачи Button — ок), тире только короткие.

**Массовая серия (37 задач, 2026-10):** после каждой партии — сверка счётчиками: `"Epic Link" = <эпик>` → N задач; `summary ~ "Вёрстка и публикация в GitHub"` → N подзадач; выборочный рендер-чек `?expand=renderedFields`.

## Грабли

- `timetracking` + `remainingEstimate` вместе → 400: `{"errors":{"timetracking":"Одновременная настройка первоначальной оценки и оценки остатка не поддерживается в режиме совместимости."}}`. Передавать ТОЛЬКО `originalEstimate`.
- Кириллица и кавычки: JSON всегда через файл + `-d @file`, не инлайн в shell.
- `reporter` указывать явно (обязательное), `assignee` — `{"name": "asukharev"}`.
- Тире в summary/описании — только короткие «-» (длинные «—» юзер вычищает вручную); стрелки «→» не трогать без указания.
- Перед массовым созданием: эпик + один пилотный компонент → юзер смотрит в Jira → потом остальные (юзер сам предложил такой порядок, 2026-10).
- **Массовая генерация — партиями ~12 компонентов на один `execute_code`** (лимит ~50 вызовов; 3 вызова на компонент: create → subtask → link). В payload КАЖДОЙ задачи — полный чек-лист полей; прогон 2026-10: забыли `customfield_11441` (Epic Link) → правили 37 PUT'ами (ловится сверкой счётчика по эпику).
