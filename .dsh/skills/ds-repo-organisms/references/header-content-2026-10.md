# Прогон «Header content» - код-организм (13.10.2026)

Задача юзера: «собрать организм хедер контент [узел 63308:202539] и добавить его в папку `C:\Users\asukharev\GitHub\iiko-DS\DS\organisms` к другим организмам». Это КОД-организм в репозитории `iiko-DS/DS` (Windows-путь = локальный клон юзера; наш клон - `/opt/data/_pages-sim/DS`).

## Источник (Figma, новая ДС CJBjyS1OnRXqiOqaXYVCVd)

Страница «🟡 Header content_ORG» (`63264:16878`), COMPONENT «Header content» `63308:202539`: 976×48, HORIZONTAL, SPACE_BETWEEN, CENTER, height HUG; 6 булевых (все default=true): `Arrow back` (`63309:32`), `Subtitle` (`63309:33`), `After header` (`63308:24`), `Status` (`63309:35`), `Search` (`63308:25`), `Button action` (`63308:26`).

Состав и варианты частей:

- Стрелка - «Icon size» `Size=24, Content=Icon` (`54025:279`), arrow_back (`56539:3734`; SVG из файла иконок `122:1969`).
- Подпись+заголовок - «Text UI» `State=Default` (`54743:2693`): Label up 12/400 #616161 (Caption L), заголовок 24/500 #333333 (Header M).
- Слот «После заголовка»: Status_DS `Style=Accent, Type=Filled` (`52931:8660`, «Активная», bg #F5F9FF) + «Text UI» «с 01.10.2024» 12/400 #616161 с иконкой edit.
- Поиск - «Search» `Size=XS, State=Default` (`54947:6401`): круг 36, pad 6, r 9999, bg #F0F5FF, без рамки.
- Действия - «Button group» `Orientation=Horizontally, Margins=Off` (`53619:16857`) из 3× «Button» `Size=M, Style=Neutral, Type=Filled, State=Default` (`17022:62721`, иконка add 20 + «Button»).

Отступы между блоками: стрелка↔заголовок 16; заголовок↔слот 16; внутри слота 8; поиск↔кнопки 29 (в файле ровно 29); между кнопками 8; корень растягивается (space-between), действия вправо.

Иконки для кода: arrow_back `122:1969`, search `122:933`, edit `122:973`, add `122:952` (файл иконок `skjpVJUl8ir0JazrrPAMOW`, имена = Material Symbols).

Техники REST: булевы инстанса читаются полем `componentProperties` на самом INSTANCE; `/components` локальный «Header content» НЕ содержит (искать через nodes по id); библиотечные иконки нового файла через `/v1/images` отдают `null` - брать из файла иконок.

## Конвенции репозитория (что проверено)

- Формат организма, эталоны app-header / app-sidenav / app-right-panel, демо стенд, журнал `fixes.md` - в SKILL.md скилла `ds-repo-organisms`.
- Клон отставал: был `806bba5` (06.10) при origin `8938a49` (09.10) → `git pull --ff-only`.
- Pages: `GET /repos/iiko-DS/DS/pages` → source branch `main`; `iiko-ds.github.io/DS/organisms/app-right-panel/demo.html` = 200.
- `read_file` на `readme.md` репо → «Binary file» (BOM/CRLF) - читать python-ом.
- Полезные классы: `.ds-icon-size--*` + `--state` (fixes.css), `.ds-text-ui*`, `.ds-status--accent.ds-status--filled`, `.ds-search--xs`, `.ds-btn-group--horizontal`, `.ds-btn--m.ds-btn--neutral.ds-btn--filled` + `__icon/__label`, `.ds-text-header-m-24-normal-medium` / `.ds-text-caption-l-12-normal-regular`.
- Стенды компонентов ДС: inline-спрайт `<svg><use href="#ic-*"/></svg>`; пути ic-search / ic-add-20 / ic-info есть в Search_DS / Button_DS / UI-Components_DS.

## Состояние прогона

План сборки предложен юзеру, ждёт ОК: папка `organisms/header-content/` - css (space-between, gap 16/16/8/29, типы Header M / Caption L, переключатели частей data-атрибутами), js (иконки + переключатели, база от расположения скрипта), demo.html (все части + 6 тумблеров + типовые конфигурации), readme, SVG-иконки, строка в `organisms/readme.md`. Вопросы юзеру: заливка веткой andrey+PR; скрин самопроверки. Фрейм примеров Figma (`63265:138378`, 6 инстансов прежнего набора - «Базовый», «Со стрелкой», «Со стрелкой и статусом», «С подписью», «С кнопкой-выпадашкой», «Без поиска — Технологическая карта») в стенд 1:1 не переносится - собран из старых вариантов.
