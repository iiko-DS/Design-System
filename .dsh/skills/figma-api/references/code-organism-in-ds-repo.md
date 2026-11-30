# Код-организмы в репозитории iiko-DS/DS (10.2026)

Задача «собрать организм X и добавить его в папку DS/organisms к другим организмам» = КОД-организм в репозитории `iiko-DS/DS` (Windows-путь юзера: `C:\Users\asukharev\GitHub\iiko-DS\DS`; наш клон: `/opt/data/_pages-sim/DS`). Не путать со сборкой организма в Figma (та - данные + задача, скилл `ds-organisms`).

## Формат организма (из `organisms/readme.md`)

- Папка = один организм: `<имя>.css` + `<имя>.js` (ассеты считаются от расположения скрипта) + `readme.md` + `demo.html` (демо стенд) + свои ассеты; список организмов - в `organisms/readme.md`.
- Эталоны: `app-sidenav/` (эталон формата; состав меню = объект MENU в js), `app-right-panel/` (каркас-карточка `ds-card ds-card--shadow` + мини-js API open/close), `app-header/` (разметка собирается в js, SVG-ассеты через базу от расположения скрипта `AB + 'icon-*.svg'`, блоки включаются атрибутом `data-hdr="a,b,c"`).
- Сборка - ТОЛЬКО на классах веб-ДС (`components-web/components/**`, `ds-*`); от себя - только каркас/раскладка/отступы между блоками. Своё «от себя» - журнал `DS/fixes.md` (сквозная нумерация) + метка «пробел ДС №N» в коде.
- Демо стенд: шапка `demo-bar` + `.panel > .frame`; стендовые стили - локально в demo.html.

## Полезные классы/файлы веб-ДС

- `.ds-icon-size--4x/5x/6x/8x/9x/10x` + `.ds-icon-size--state` (hover #ebebeb / press #e0e0e0) - определены в `components-web/fixes.css`; `.ds-icon-size svg, img` растягиваются на 100%.
- `.ds-text-ui` / `__element-left` / `__content` / `__label-up` / `__list-item` / `__label-down` / `__element-right` (`UI-Components_DS/text-ui.css`).
- `.ds-status--accent.ds-status--filled` + `__label` (`Status_DS/status.css`); `.ds-search--xs` (круг 36) (`Search_DS/search.css`); `.ds-btn-group--horizontal` (gap 8) (`Button_DS/button.css`); `.ds-btn--m.ds-btn--neutral.ds-btn--filled` + `__icon` (20px) / `__label`.
- Текстовые утилиты: `.ds-text-header-m-24-normal-medium`, `.ds-text-caption-l-12-normal-regular` и т.п. (`styles.css`).
- Стенды компонентов ДС используют inline-спрайт в конце demo.html: `<svg><symbol id="ic-search">…</symbol></svg>` + `<svg><use href="#ic-search"/></svg>`; готовые пути ic-search / ic-add-20 / ic-info есть в Search_DS / Button_DS / UI-Components_DS.
- Иконки-глифы из Figma: файл иконок `skjpVJUl8ir0JazrrPAMOW` (имена = Material Symbols), SVG 24-viewBox нормально скалится контейнером до 20.

## Репозиторий и процесс

- origin `https://github.com/iiko-DS/DS.git`; наш клон `/opt/data/_pages-sim/DS` ОТСТАЁТ - перед работой `git pull --ff-only` (13.10.2026: был на 806bba5/06.10 при origin 8938a49/09.10).
- Что уже есть: `git log --diff-filter=A -- organisms/`.
- Правки - личной веткой (юзер = `andrey`, Anders7Rusk) → Pull request → merge; заливка ТОЛЬКО с разрешения (RULES §1); прямо в main не пишем (git-workflow.md репо).
- GitHub Pages репо DS - из ветки `main` (`https://iiko-ds.github.io/DS/organisms/<имя>/demo.html` - живые, проверено 200); ссылка на стенд появится после merge PR.
- Файлы с BOM/CRLF (`readme.md` репо) `read_file` отдаёт как «binary» - читать python-ом.
- app-header и app-sidenav подключены в `connect.js` (+ версии `?v=`); остальные организмы страница подключает вручную по путям `../DS/organisms/<имя>/…`.

## Прогон «Header content» (13.10.2026)

Источник - компонент «Header content» `63308:202539` (состав, варианты и отступы - `new-ds-header-components.md`). План (предложен юзеру, ждёт ОК): папка `organisms/header-content/`: css (space-between, gap 16/16/8/29, заголовок Header M / подпись Caption L, переключатели частей data-атрибутами), js (иконки + переключатели, база от расположения скрипта), demo.html (все части + 6 тумблеров + типовые конфигурации), readme, SVG-иконки (arrow_back / search / edit / add), строка в `organisms/readme.md`. Вопросы юзеру: заливка веткой andrey+PR; скрин самопроверки (RULES §7).
