# Файлы Figma команды и инвентаризация компонента по всему объёму

Список файлов команды REST API не отдаёт, но известные ключи работают: `GET /v1/files/{key}`
с `X-Figma-Token` (токен — `~/.iiko_figma_pat` или `~/.figma-token.txt`, проверять оба).

## Доступ: что реально можно, а что нет (проверено запросами)

- **По ключу читается любой файл, к которому у юзера есть доступ.** У PAT есть `file_content:read`,
  `file_metadata:read`, `file_versions:read`, `library_content:read` — то есть страницы, кадры, слои,
  размеры, тексты и PNG любого узла. Это всё, что нужно для инвентаря.
- **Перечислить файлы нельзя.** `GET /v1/teams/{team_id}/projects` и `GET /v1/projects/{id}/files`
  отвечают `403 Invalid scope: [...]`, и в списке выданных прав **нет `projects:read`**. Figma с апреля 2025
  выдаёт Projects-эндпоинты только по отдельному одобрению («Approval is now required to use the
  Projects endpoints»), новым токеном это не лечится.
- **Ссылки на папки — тупик.** `figma.com/files/team/.../folder/...` и `figma.com/files/folder/<id>` —
  это UI-страницы: API папок не имеет (`/v1/folders/<id>` → 404), а без сессии юзера страница отдаёт
  логин. Не тратить на них шаги, сразу просить ссылки на файлы.
- **Браузер не спасает:** профиль Chrome поднимается только если он не запущен, а копия профиля
  сессию Figma не сохраняет (открывается логин); канвас Figma — это `<canvas>`, слоёв в DOM нет.
- **Секции-«витрины» в файле ДС — картинки.** В `🟡Table_DS` секция `Examples` держит фреймы
  разделов, но внутри лежит `RECTANGLE` с именем `image 224` и подписью («1. purchase — Управление
  складом»); инстансов кнопок там 0, скан пустой. Это не сбой: картинка годится только как
  указатель, какие разделы есть, а размеры и подписи берутся в продуктовом файле раздела
  (ключи — `.ai/figma-links.md`).
- **Выход — реестр ключей.** Все ссылки собираются из истории чатов Hermes в
  `Design-System/.ai/figma-links.md` (`scripts/figma_links_registry.py`): читает `state.db`,
  таблицу `messages`, регулярка по `figma.com/design/<ключ>` и `figma.com/file/<ключ>`,
  названия через `urllib.parse.unquote`, дедуп по ключу. Первый прогон дал 92 файла; при пополнении
  истории реестр надо пересобирать, а новые ссылки — дописывать руками.

| Ключ | Файл | Страниц | Чем полезен |
|---|---|---|---|
| `CJBjyS1OnRXqiOqaXYVCVd` | Iiko Web DS (New) | 61 | эталон вида, варианты компонентов, токены |
| `KRCxUULPtxzYI9crY48EsI` | Iiko Web DS (Old) | 100 | организмы разделов: состав окружения, вид устарел |
| `05VEoPOZuAVHLfYI6yqVjz` | Web KDS Экраны | 32 | экраны KDS по задачам PB-* — тач-кнопки, большие размеры |
| `g4R3DRXWMiiTgZvNtrelLI` | Отчеты | 12 | плотные кнопки в шапках отчётов, группы, toggle |
| `d2ntc2f930xHgnDyURUYCb` | E-invioce | 5 | редкие кнопки (драфт, итальянский счёт) |
| `skjpVJUl8ir0JazrrPAMOW` | Icons (New) | 5 | имена иконок для `material-icons` |
| `D1eaJOyfQcFLia61g1vK8l` | Номенклатура V2 | — | продуктовый макет: массовые действия над таблицей |

## Как считать компонент по файлу

`scripts/figma_buttons_scan.py <key> [...]` скачивает JSON в `%LOCALAPPDATA%/Temp/demka/figma_cache`
и стримит его по кускам 4 МБ: ищутся пары `"name": "X", "type": "INSTANCE"`, границы страниц —
`"type": "CANVAS"`. Имя инстанса = имя компонента, поэтому видно и количество, и варианты
(`Button`, `Button icon`, `Button actions table`, `Toggle buttons`, `Button group`).

Почему стриминг: файл «Отчеты» весит 216 МБ, полный `json.load` съедает память и время; регулярка
по чанкам даёт результат за секунды.

## Что дал скан «Отчетов» (12 страниц)

1510 инстансов кнопок. По страницам: Отчёты 423, Отчеты_v2 302, ABC/XYZ 230, ОПиУ 199, Drafts 150,
ОСВ 80, отчёты по маркам 66, OLAP 60. По вариантам: `Button` 859, `Toggle buttons` 184,
`Button icon` 125, `Buttons` 89, `Button actions table` 50, `Button group` 43, `Button icon group` 39,
`Title+Search+Button` 36, `Button toggle` 30, `Title+Button` 18.

Вывод для примеров: в отчётах кнопки живут в шапке (главное действие заливкой + текстовые рядом),
в группах (`Button group`, `Button icon group`), как toggle и как действия над таблицей результатов.
Это отдельные места от шапки раздела и футера панели — из них и брать 5–7 примеров.

## Что дал скан прототипов (27.11.2026)

Считать надо **только продуктовые макеты**. Файлы ДС (New/Old) и KDS по просьбе юзера в счёт не идут:
«там только компоненты, ты должен смотреть сами прототипы», «КДС тебе не нужен, это не веб».

| Файл | Кнопок | Страницы-лидеры | Варианты |
|---|---|---|---|
| Отчеты `g4R3DRXWMiiTgZvNtrelLI` | 1510 | Отчёты 423, Отчеты_v2 302, ABC/XYZ 230, ОПиУ 199, Drafts 150 | `Button` 859, `Toggle buttons` 184, `Button icon` 125, `Buttons` 89, `Button actions table` 50, `Button group` 43, `Button icon group` 39, `Title+Search+Button` 36, `Button toggle` 30, `Title+Button` 18 |
| Номенклатура V2 `D1eaJOyfQcFLia61g1vK8l` | 3339 | Приготовление 982, Draft 458, Продажи 423, Повременная тарификация 416, Основная информация 341, Закупки 84 | `Button` 2230, `Button number` 359, `Button actions table` 169, `Dialog buttons footer` 130, `Toggle buttons` 121, `Title+Search+Button` 95, `Button group` 49, `Popover_Button` 48, `Button icon` 39 |

Отсюда база по кнопке: восемь устойчивых контейнеров — шапка (`Title+Search+Button`), полоса действий
над таблицей (`Button actions table`), строка таблицы (`Button icon`), футер диалога и панели
(`Dialog buttons footer`), карточка (`Popover_Button`), пагинация (`Button number`), группы
(`Button group`, `Button icon group`, `Toggle buttons`), сама кнопка (`Button`).

**Ключ формата JSON:** файлы отдаются в двух видах — с пробелами после двоеточия
(`"name": "X", "type": "INSTANCE"`) и сжато (`"name":"X","type":"INSTANCE"`). Регулярка должна
допускать `\s*` после двоеточий, иначе скан «Номенклатуры» даёт 0 инстансов при 1684 вхождениях
`INSTANCE` — ложный ноль, проверять счётчиком `INSTANCE` в первых 3 МБ.
