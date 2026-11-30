# Диагностика подключения к iiko Atlassian через MCP-мост

Мост: `http://hermes.iiko.ru:9000/mcp` (внешний IP 10.10.8.10). Проксирует Jira `https://jira.iiko.ru` и Confluence `https://wiki.iiko.ru`.
Настроен в `config.yaml` → `mcp_servers.atlassian`; токены подставляются из env `JIRA_TOKEN` / `CONFLUENCE_TOKEN` (лежат в `$HERMES_HOME/.env`, здесь `/opt/data/.env`).

## Проверка живости моста
```bash
curl -i http://hermes.iiko.ru:9000/mcp
```
- **405** = мост жив (это MCP-endpoint, GET не поддерживается). Это НЕ ошибка.
- **connection refused / not resolve** = мост упал или недоступен.

```bash
curl -o /dev/null -w "%{http_code}\n" https://jira.iiko.ru   # 200 = Jira доступна
```

## Подслушать ответ моста (POST initialize)
Нужны заголовки как в config.yaml, иначе ответ обманчив:
```bash
JIRA_TOKEN=$(grep '^JIRA_TOKEN=' /opt/data/.env | cut -d= -f2-)
curl -sS -m 15 -X POST http://hermes.iiko.ru:9000/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "X-Atlassian-Jira-Url: https://jira.iiko.ru" \
  -H "X-Atlassian-Jira-Personal-Token: $JIRA_TOKEN" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"probe","version":"1.0"}}}'
```

Обязательно:
- `Accept: application/json, text/event-stream` — иначе **406 «Not Acceptable: Client must accept both application/json and text/event-stream»** (это про хедеры, не про auth).
- `X-Atlassian-Jira-Url` — без него мост не понимает, к какому инстансу аутентифицировать.

## Карта ошибок (что значит ответ)
| Ответ моста | Смысл | Что делать |
|---|---|---|
| 401 `"no Atlassian credentials were provided"` | мост вообще не видит токена | проверить, что заголовки переданы; взять токен заново |
| `"Invalid header-based Jira token or configuration: Unable to get current user account ID"` | токен **передан**, но невалиден/просрочен/не тот | сгенерировать новый PAT, вписать в `.env`, перезапустить gateway |
| 406 Not Acceptable | не тот `Accept`-хедер | добавить `text/event-stream` |

**Ключевой вывод:** ошибка `Invalid header-based Jira token` (а не `no credentials`) означает, что подстановка `${JIRA_TOKEN}` в config.yaml РАБОТАЕТ и токен дошёл до моста — проблема именно в его валидности/соответствии аккаунту, а не в «enотсутствующей переменной». Не тратить время на проверку env, если мост уже отвечает этим текстом.

## Питфол: проверка «токен ли в env» через /proc у процесса
`tr '\0' '\n' < /proc/<pid>/environ | grep JIRA_TOKEN` показывает только окружение на момент `execve` — оно **не отражает** `os.environ`, меняемый в рантайме (напр. через `load_dotenv()`). Пустой вывод здесь НЕ означает «переменная не загружена». Для вердикта смотреть реальный ответ моста, а не `/proc`.

## Питфол: curl к jira.iiko.ru напрямую
Хедер `X-Atlassian-Jira-Personal-Token` НЕ аутентифицирует при прямом curl к `https://jira.iiko.ru/...` — это формат для моста, не для Jira. Напрямую работает `Authorization: Bearer $JIRA_TOKEN` (см. REST-путь в SKILL.md).
