---
name: iiko-local-environment
description: "Use first on this Windows machine: real iiko DS paths, repos, git policy."
---

# Локальное окружение iiko DS (эта машина)

> Этот скилл — точка правды о путях и процессе. Остальные iiko-скиллы писались на другой
> машине и в другой структуре; если в них встречается `C:\Users\asukharev\GitHub\DS`,
> `iiko-ds-web`, `iiko-ds-mobile`, `iiko-ds-prototypes` или `/opt/data/*` — это **прежняя
> раскладка**, см. таблицу соответствия ниже.

## Рабочий репозиторий

Единственный канонический репозиторий дизайн-системы:

```
C:\Users\asukharev\GitHub\iiko-DS\Design-System
origin  https://github.com/iiko-DS/Design-System.git
ветка   andrey (локальная, upstream НЕ настроен)
```

На remote есть `main`, `maxim`, `nastya`, `pasha`, `polina`. Ветки `andrey` на remote нет —
первый push создаст её.

Работать разрешено **только** внутри `C:\Users\asukharev\GitHub\iiko-DS`.

## Структура репозитория

| Путь | Что это |
|---|---|
| `AGENTS.md` | Правила работы. Читать перед задачей. Главное: локально — да, в git/push — только по команде. |
| `components-web/` | Веб-ДС: `components/<Name>_DS/` (37 папок), `index.css`, `tokens.css`, `styles.css`, `fixes.css`, `iiko-ds-spec.md` |
| `components-mobile/` | Мобильный слой: `components/<Name>_DS/` (29), `modes.css`, `components/index.css`, `_stand/`, `prototypes/` |
| `organisms/` | Составные блоки: `base/` и `documents/` — новая структура (базовые и продуктовые), действующие `app-*` — до отдельной задачи миграции |
| `molecules/` | Молекулы: `base/` (`ds-blocks-demo`, `ds-blocks-demo-badge`, `header-content`) и `documents/` (`ds-blocks-demo`, `header-content`) |
| `docs/blocks-architecture.md` | Канон архитектуры сборок: классификация, базовые/продуктовые, порядок выбора для AI, `file://` |
| `docs/ds-blocks.md`, `ds-blocks.js` | Механизм подключения сборок DSBlocks: манифест, `connect.js` `data-blocks`/`data-app`, каталог, демостенды/гайды |
| `docs/ds-blocks-example/index.html` | Технический пример DSBlocks (несколько блоков, разновидность, дубли) |
| `style/`, `icons/` | Стили, SVG-иконки |
| `fixes.md` | Журнал пробелов ДС со сквозной нумерацией |
| `.ai/` | Очередь задач: `queue/`, `sent/`, `done/`, `cancelled/`, `stale/`, `log.md` |

## Git-политика

1. **Коммит — только по прямой команде владельца.** По умолчанию вся работа остаётся в рабочей копии (в VS Code файлы «жёлтые»): агент сам не коммитит, не пушит и не предлагает публикацию. Это правило из `AGENTS.md` («в гит — коммит, push, PR, merge — ничего не уходит без прямой команды заказчика») и оно старше любых формулировок в задачах и скиллах.
2. **Push только по явной команде владельца.** В `main` не пушить.
3. Публикация: `git push -u origin andrey`, затем PR `base: main` ← `andrey` через сайт GitHub.
4. `gh` CLI не установлен; авторизация — Git Credential Manager.
5. Владелец работает с git через VS Code: сначала называть путь «куда нажать», команды — как альтернативу.

## Проверка страниц

- `python` в системе — заглушка Microsoft Store, не работает. Node v24 есть.
- Локальный сервер из корня репозитория (обязательно от корня, иначе CSS из `components-web/` не найдётся):
  `node <script> "<repo>" 8899`, затем `http://127.0.0.1:8899/<путь>`.
- Замеры страницы без сервера дают ложные «CSS не загрузился»: проверялка берёт корнем папку компонента.

## Скиллы

- Активные для DSH: `C:\Users\asukharev\.dsh\skills\<name>\SKILL.md`.
- Оригиналы Hermes: `C:\Users\asukharev\AppData\Local\hermes\skills\...` (не трогать).
- Канонические копии — в этом репозитории, `.dsh\skills\`; установка в профиль: `node tools/install-dsh-skills.mjs`.

## Соответствие старой и новой раскладки

| Было (в скиллах Hermes) | Сейчас |
|---|---|
| `C:\Users\asukharev\GitHub\DS` | `C:\Users\asukharev\GitHub\iiko-DS\Design-System` |
| `iiko-ds-web/` (отдельный repo) | `components-web/` внутри `Design-System` |
| `iiko-ds-mobile/` | `components-mobile/` |
| `iiko-ds-prototypes/` | репозиторий `C:\Users\asukharev\GitHub\iiko-DS\Prototype-Guide` |
| `iiko-ds-kit/` | не существует на этой машине |
| `/opt/data/*` | артефакты прежней машины, аналога нет |

## Предпочтения владельца

- Ответы — в чате, текстом. Не рисовать страницы и отчёты, если не попросили.
- Язык — русский.
- Значения — из токенов и компонентов ДС, не «на глаз». Нет значения в ДС — остановиться и спросить.
- Confluence (wiki.iiko.ru) и Jira (jira.iiko.ru) — **всегда по токенам**: `CONFLUENCE_TOKEN` / `JIRA_TOKEN` из env или `%LOCALAPPDATA%\hermes\.env` (заголовок `Authorization: Bearer …`, значения не печатать); вход через браузер логином и паролем не использовать (28.12.2026).
