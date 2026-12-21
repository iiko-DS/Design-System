---
name: ds-repo-organisms
description: "Код-организмы ДС: репозиторий iiko-DS/DS и сборка."
---
> ⚠️ Прежняя раскладка: пути `C:\Users\asukharev\GitHub\DS`, `iiko-ds-web`, `iiko-ds-mobile`, `iiko-ds-prototypes` и `/opt/data/*` относятся к другой машине и другой структуре. Актуальные пути и git-политика — в скилле `iiko-local-environment`; перед использованием любого пути проверять, что он существует.
>
> **Архитектура сборок (этап 1):** канон — `Design-System/docs/blocks-architecture.md`. Новые сборки — только в `molecules/base|documents` и `organisms/base|documents` (пилот — `documents`); существующие `organisms/app-*` не переносить без отдельной задачи; выбор для AI: продуктовая разновидность → её настройка → базовая сущность → пробел ДС.


# Код-организмы ДС в репозитории iiko-DS/DS

Класс задач: «собрать организм X и добавить его в папку `DS/organisms` к другим организмам», «нужен ещё организм в репозитории», правки существующих организмов (app-header, app-sidenav, app-right-panel, header-content). Это КОД-организм в репозитории `iiko-DS/DS` (ДС как код) - НЕ сборка организма в Figma (та сторона - скилл `ds-organisms`: копии, спека, задача) и НЕ витрина-страницы (скилл `iiko-ds-web-components`).

Первый прогон класса: «Header content» (13.10.2026) - полный разбор в `references/header-content-2026-10.md`; данные компонента из Figma - скилл `figma-api`, `references/new-ds-header-components.md`.

## Формат организма (эталон - `organisms/readme.md` репозитория)

Папка = один организм: `<имя>.css` + `<имя>.js` (ассеты считаются от расположения скрипта) + `readme.md` + `demo.html` (демо стенд) + свои ассеты; список организмов - в `organisms/readme.md`. Демо стенд: шапка `demo-bar` + `.panel > .frame`, стендовые стили - локально в demo.html.

Ориентиры-эталоны:
- `app-sidenav/` - эталон формата (состав меню = объект MENU в js);
- `app-right-panel/` - каркас-карточка `ds-card ds-card--shadow` + мини-js API (`open/close`, события);
- `app-header/` - разметка собирается в js, SVG-ассеты через базу от расположения скрипта (`AB + 'icon-*.svg'`), блоки включаются атрибутом `data-hdr="a,b,c"` (нет атрибута - всё видно).

## Компоненты ДС для сборки (только классы `ds-*`)

- Иконки-контейнеры: `.ds-icon-size--4x/5x/6x/8x/9x/10x` + `.ds-icon-size--state` (hover #ebebeb / press #e0e0e0) - определены в `components-web/fixes.css`.
- Текст: `.ds-text-ui` / `__element-left` / `__content` / `__label-up` / `__list-item` / `__label-down` / `__element-right` (`UI-Components_DS/text-ui.css`); текстовые утилиты `.ds-text-header-m-24-normal-medium`, `.ds-text-caption-l-12-normal-regular` и т.п. (`styles.css`).
- Статусы: `.ds-status--accent.ds-status--filled` + `__label`; поиск-круг: `.ds-search--xs`; группа кнопок: `.ds-btn-group--horizontal` (gap 8); кнопки: `.ds-btn--m.ds-btn--neutral.ds-btn--filled` + `__icon` (20px) / `__label`.
- Иконки: SVG-глифы из Figma (файл иконок `skjpVJUl8ir0JazrrPAMOW`, имена = Material Symbols); в папке организма - локальные файлы. Стенды компонентов ДС используют inline-спрайт `<svg><symbol id="ic-search">…` + `<use href="#ic-search"/>` - готовые пути ic-search / ic-add-20 / ic-info искать в их demo.html.
- Своё «от себя» (размеры/цвета/состояния вне токенов) - журнал `DS/fixes.md` (сквозная нумерация) + метка «пробел ДС №N» в коде и строка в readme.

## Репозиторий, публикация, доставка

- Наш клон: `/opt/data/_pages-sim/DS` (origin `https://github.com/iiko-DS/DS.git`), локальный клон юзера - `C:\Users\asukharev\GitHub\iiko-DS\DS`. Клон ОТСТАЁТ - перед работой `git pull --ff-only` (13.10.2026 был на коммите 06.10).
- Что уже есть: `git log --diff-filter=A -- organisms/`.
- GitHub Pages репо DS - из ветки `main`: `https://iiko-ds.github.io/DS/organisms/<имя>/demo.html` (проверено 200). Ссылка на новый стенд оживает после merge PR.
- Правки - личной веткой (юзер = `andrey`, Anders7Rusk) → Pull request → merge; прямо в main не пишем; **заливка только с разрешения юзера**.
- app-header и app-sidenav подключены в `connect.js` (+ версии `?v=`); остальные организмы страница подключает вручную по путям `../DS/organisms/<имя>/…`.

## Процесс (порядок)

1. RULES.md (`/opt/data/iiko-ds-web/RULES.md`, python-ом) + `git pull --ff-only` в клоне.
2. Данные 1:1 из Figma (узлы/варианты/отступы - через `figma-api`), затем **схема «что из чего» в чат и ОК юзера ДО сборки** (RULES §1).
3. Сборка: css (каркас/отступы/типы), js (иконки + переключатели/API, база от расположения скрипта), demo.html (все состояния + типовые конфигурации), readme, иконки, строка в `organisms/readme.md`.
4. Проверка стенда числами (DOM/computed/console); **скрин своей работы - только спросив юзера** (RULES §7).
5. Отдача: стенд - ссылкой (после merge; до merge - через свой сервер /var/www или по согласованию). Заливка - после отдельного разрешения.

## Питфоллы

1. Клон отстаёт от origin - всегда `git pull --ff-only` перед работой.
2. Файлы репо с BOM/CRLF (`readme.md`) `read_file` показывает как «binary» - читать python-ом.
3. Pages раздаётся из `main`: не обещать юзеру живую ссылку до merge PR.
4. Не пересобирать компоненты ДС своими классами: части - только `ds-*`; свой префикс (`apph__`, `app-rp__`, `app-snav__`) - только каркасу организма.
5. Без разрешения: не заливать в git, не снимать скрины своей работы, не создавать задачу/плагин.
6. Данные (отступы, варианты) не выравнивать «на глаз» - как в файле, расхождения репортить как есть (пример: в универсале «Header content» поиск↔кнопки ровно 29, а не 24 из ранней спеки).
7. Признак user-owned скиллов: если `skill_manage` отвечает «not curator-managed» - не долбить, а сказать юзеру про `hermes curator adopt <имя>`.
8. Два разных репозитория: `iiko-DS/DS` - организмы (этот скилл), `iiko-DS/Design-System` - `components-web`
   (компоненты ДС, их `demo.html` и Pages `iiko-ds.github.io/Design-System`). Стенды компонентов и аудит
   их примеров - скилл `ds-demo-stands-audit`, здесь их не искать.

## Связь со скиллами

- `ds-organisms` (user-owned) - сторона Figma: копии организмов по страницам, спека, задача. Для правок нужен `hermes curator adopt ds-organisms`.
- `figma-api` - REST-данные: `references/new-ds-header-components.md` (состав универсала «Header content», техника `componentProperties`, иконки), `references/code-organism-in-ds-repo.md` (конспект конвенций репо).
