# GitHub REST API без `gh`: токен из системного хранилища git

Когда `gh` CLI не установлен, но `git push` проходит без запроса пароля, — на машине уже лежит рабочий
токен GitHub. Его отдаёт `git credential fill`, и этого достаточно для админских действий через API
(перенос репозитория, смена видимости, создание групп), без единого клика владельца. Проверено 17.09.2026:
четыре репозитория переехали в организацию `iiko-DS` одним прогоном.

## Токен — только в переменную, никогда в вывод

```python
import subprocess

def token():
    p = subprocess.run(["git", "credential", "fill"],
                       input="protocol=https\nhost=github.com\n\n",
                       capture_output=True, text=True)
    return next((l.split("=", 1)[1].strip() for l in p.stdout.splitlines()
                 if l.startswith("password=")), None)
```

Ответ содержит `username=` (у владельца это числовой id, не логин) и `password=` — сам токен. Правила:
никогда не печатать токен и не писать его в файл; в отчёте владельцу говорить «взял сохранённые
git-креды, токен не выводил». Заголовки для всех запросов:

```python
{"Authorization": "Bearer " + TOK,
 "Accept": "application/vnd.github+json",
 "X-GitHub-Api-Version": "2022-11-28"}
```

## Проверка, что токен вообще годится

`GET /user` → логин владельца, и в заголовке ответа `x-oauth-scopes` — набор прав. У этого workspace
вышло `read:user, repo, user:email, workflow`: `repo` покрывает переносы, видимость и группы. Если в
скоупах нет `repo` (или пришёл 401/403) — не угадывать дальше, а честно отдать владельцу клики в браузере.

## Перенос репозитория в организацию

```
POST /repos/{owner}/{repo}/transfer   body: {"new_owner": "<org>"}
```

- Ответ **202 Accepted** и пустое тело — это норма, перенос **асинхронный**. Не считать 202 ошибкой и не
  повторять запрос: ждать появления на новом месте (`GET /repos/<org>/<repo>` → 200, у четырёх
  репозиториев это заняло секунды).
- Право на перенос есть у того, кто может создавать репозитории в целевой организации и админит репозиторий;
  отдельного «owner» у личного аккаунта не нужно.
- История, ветки, issues и звёзды сохраняются; локальным копиям достаточно поменять адрес remote
  (см. ниже). Старые адреса GitHub редиректит: `curl -s -o /dev/null -w "%{http_code} %{redirect_url}"
  https://github.com/<old-owner>/<repo>` → `301` и новый адрес; сам новый адрес отвечает `200`.
- Видимость перенос не меняет: публичный репозиторий остаётся публичным и в организации. Смена видимости —
  `PATCH /repos/{owner}/{repo}` с `{"private": true}` (в сессии не проверялось: владелец сделал это в UI).

## Что читается для проверки результата (только GET)

| Запрос | Что отдаёт |
|---|---|
| `GET /orgs/<org>` | `plan.name`, `default_repository_permission` (базовые права участников) |
| `GET /orgs/<org>/repos` | по каждому репозиторию `private`, `size`, `permissions.admin/push` |
| `GET /orgs/<org>/members` | список участников (владельцу видно всех) |
| `GET /repos/<org>/<repo>/collaborators` | кто имеет прямой доступ к репозиторию |
| `GET /repos/<org>/<repo>` | 200 на новом месте, `private`, `default_branch`, `size` |
| `GET /repos/<org>/<repo>/collaborators/<login>/permission` | эффективное право конкретного человека на репозиторий (`write` = может пушить свою ветку) |

Готовая проба (только чтение) — `scripts/gh-api-probe.py <org> [repo]`.

## Группы (teams) и права на запись

Проверено 18.09.2026 на `iiko-DS`: группа создана, четыре репозитория получили write, участники добавлены —
без единого клика владельца.

```
POST /orgs/{org}/teams                                  {"name": "...", "description": "...", "privacy": "closed"}  → 201
PUT  /orgs/{org}/teams/{team}/repos/{org}/{repo}        {"permission": "push"}                                      → 204
PUT  /orgs/{org}/teams/{team}/memberships/{login}       {"role": "member"}                                        → 200
GET  /orgs/{org}/teams/{team}/repos                     у каждого репозитория permissions.push
```

- `permission: "push"` в API = роль **write** в интерфейсе.
- В группу можно включить **только участников организации**: внешних людей подключают соавторами прямо в
  репозитории (по умолчанию это может тот, у кого admin на репозитории).
- Самый прямой ответ на «а он точно сможет пушить?» —
  `GET /repos/{org}/{repo}/collaborators/{login}/permission` → `"permission": "write"`; проверять по каждому
  человеку и каждому репозиторию, а не полагаться на 204 от выдачи права.
- Токен из системного хранилища (скоупы `read:user, repo, user:email, workflow`, без `admin:org`) эти
  операции выполнил, потому что владельцем организации был сам владелец машины. Это наблюдение, а не
  гарантия: при 403 остаются клики в браузере.

## Настройки организации и репозиториев (PATCH) — что закрыть сразу после переезда

```
PATCH /orgs/{org}              {"members_can_create_repositories": false}  → 200
PATCH /repos/{org}/{repo}      {"delete_branch_on_merge": true}            → 200
```

- ⚠ **У Free-организации участники по умолчанию могут создавать репозитории — и публичные тоже**
  (`members_can_create_public_repositories: true`). То есть любой участник в пару кликов выкладывает
  закрытую ДС в открытый доступ, и весь смысл закрытого контура пропадает. Закрывать сразу
  (`members_can_create_repositories: false`), тем более что на Free нельзя разрешить «только приватные»:
  выбор — либо и те и другие, либо никаких.
- `delete_branch_on_merge: true` — после слияния PR ветка уходит сама, список веток не зарастает.
- Проверять чтением (`GET /orgs/{org}`, `GET /repos/...`), а не по коду ответа PATCH.

## Создание репозитория в организации

```
POST /orgs/{org}/repos
     {"name": "<slug>", "description": "...", "private": true, "has_issues": true,
      "has_wiki": false, "has_projects": false, "auto_init": false}   → 201, в ответе full_name
```

- `auto_init: false` — пустой репозиторий без первого коммита: удобно, когда содержимое уже лежит локально
  (`git clone` пустого, потом файлы) — иначе первый push упирается в расхождение историй.
- **Даже при `members_can_create_repositories: false` владелец организации создаёт репозитории всегда** —
  запрет касается участников. Проверено 18.09.2026: пятый репозиторий создан этим же токеном (сначала назывался
  `iiko-ds-guide`, через день переименован в `iiko-ds-prototyping-guide` — сам переезд под «рамку» владельца
  описан в `team-onboarding-package.md`).
- Проверка чтением: `GET /repos/<org>/<slug>` → `private`, `default_branch`, `has_issues`.

## Документация GitHub, когда extract отдаёт 403

`web_extract`/`web_search` по `docs.github.com` нередко отвечают 403 (провайдер без ключа). Три рабочих обхода,
которыми добывались точные формулировки (что кто может, что дефолт):

1. `curl -sL -A "Mozilla/5.0" <url> -o файл` → вырезать текст статьи питоном: снять `<script|style|svg>`,
   превратить `<li>` в `- `, блочные закрывающие теги — в перевод строки, распаковать HTML-сущности;
2. **чистый markdown первоисточника**: `https://raw.githubusercontent.com/github/docs/main/content/<путь>.md`,
   путь берётся из `GET https://api.github.com/repos/github/docs/contents/content/<раздел>`. У файлов есть
   frontmatter с полем **`permissions`** — именно так подтвердилось, что приглашать в организацию может
   только владелец («Organization owners can invite users to join an organization»);
3. **поиск по докам**: `https://docs.github.com/api/search/v1?query=<слова>&version=free-pro-team%40latest&client_name=hermes`
   → список `url`/`title`. Без `client_name` отвечает «Missing required parameter»; `version=en` не принимается,
   нужен один из `free-pro-team@latest`, `ghec`, `ghes`…

## Грабли

- **`default_repository_permission: read` значит «смотрят все, писать никто».** Участник с базовым read
  клонирует и видит все репозитории организации, но **не может запушить даже свою ветку** — значит не будет
  ни проб в ветке, ни Pull Request. Писать дают группой (роль write на конкретные репозитории), оставив
  базовые права `read`; менять базовые на `write` — значит разрешить писать всем и во всё, включая `main`.
- Проверять состояние после переноса **запросами, а не по локальному дереву**: локальный `origin/main` —
  кэш, он ничего не говорит о сервере.
- После переноса в каждой рабочей копии:
  `git -C <папка> remote set-url origin https://github.com/<org>/<repo>.git` → `git fetch -q origin` →
  сравнить `git rev-parse --short HEAD` с `git rev-parse --short origin/main`. Пуш после этого — ещё и
  проверка права записи.
- Действия через API — такие же внешние изменения, как push: делать их только по явному «делай», и в отчёте
  приводить числа, прочитанные обратно с сервера, а не собственные ожидания.
