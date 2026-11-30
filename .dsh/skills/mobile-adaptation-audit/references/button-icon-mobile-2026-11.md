# Button icon: мобильные значения без рекомендаций в Figma (2026-11-20)

Кейс класса «в Figma нет фрейма рекомендаций и нет `_mob` — рекомендации делаешь сам».
Компонент: `Button icon` (iiko DS, файл `CJBjyS1OnRXqiOqaXYVCVd`).

## Что было в Figma (источник данных)

- Страница `Button icon_DS` — `17123:80697`. На ней только два сета: `Button icon` `17123:81299`
  и `Button icon group` `53828:5738`. Фрейма «📱 Mobile Recommendations» НЕТ, сета `Button icon_mob` НЕТ.
- `Button icon` = 153 варианта: Size (M/S/XS) × Style (Neutral/Accent/Positive/Warning/Negative)
  × Type (Filled/Outlined/Text) × State (Default/Hover/Press/Disable/Loading); по 51 на размер.
- Вариант M (`17123:81300`): COMPONENT 36×36, HORIZONTAL, HUG/HUG, паддинг 8, gap 8, радиус 8;
  внутри один видимый инстанс `Icon size` 20×20, а в нём скрытый слой `State` 28×28 (hover/press)
  и глиф (`add` 20×20, вектор 11×11).
- S (`17123:81380`): 28×28, паддинг 4, иконка 20. XS (`56798:4169`): 24×24, паддинг 4, иконка 16.

## Платформенные цифры (первоисточники, сверено 2026-11-20)

| Что | Значение | Откуда |
|---|---|---|
| Контейнер (state layer) | 40×40 | Material Web tokens `tokens/versions/v0_192/_md-comp-icon-button.scss`: `state-layer-height/width: 40px` |
| Иконка | 24 | там же: `icon-size: 24px` (у ДС иконка 20 — не масштабируем, добираем паддингом) |
| Тач-таргет | 48 | `iconbutton/internal/_icon-button.scss`: `margin: max(0px, (48px - var(--_state-layer-height))/2)` |
| Хит-регион | ≥44×44 pt | Apple HIG → Buttons: «a button needs a hit region of at least 44x44 pt» |
| Тач-таргет (Angular) | 48 | `mat-private-button-touch-target` в `src/material/button/button.scss` |

Как читать источники: витрины M3/HIG/Angular — SPA, `curl` даёт пустой текст; раздел «Measurements»
на M3 — картинки. Токены и CSS Material Web берутся с `raw.githubusercontent.com`, Apple HIG —
через `browser_navigate` + `innerText`.

## Принятые решения

| Параметр | Desktop | Mobile |
|---|---|---|
| Контейнер M | 36 (паддинг 8, иконка 20) | **40** (паддинг 10 = 10 + 20 + 10) |
| Контейнер S | 28 (паддинг 4) | 28 — без изменений |
| Контейнер XS | 24 (паддинг 4, иконка 16) | 24 — без изменений |
| Иконки | 20 / 20 / 16 | не масштабируются |
| Радиус | 8 | 8 |
| Тач-зона | — | 48 у всех размеров (слой `::after`) |
| Цвета, состояния, стили, группа (gap 8) | — | без изменений |

Обоснование «только M»: правило юзера «все варианты отрисовываешь всегда, но переделываешь только
самый большой». 40 + gap 8 = 48 — тач-зоны соседних иконка-кнопок в группе не перекрываются.

## Состояние кода в репозитории `iiko-DS/Design-System` (на 2026-11-20)

Мобильный слой УЖЕ содержал Button icon, но неверно: `components-mobile/components/Button_DS/button-touch.css`
поднимал до 40×40 ВСЕ три размера (`--m`, `--s`, `--xs`; паддинги 10/10/12), а `components-mobile/modes.css`
дублировал это переменными `--ds-button-icon-{m,s,xs}-size-pad-*`. По правилу «только самый большой»
S и XS надо вернуть к десктопным 28/24 с паддингом 4, оставив в `modes.css` только M.

Проверка, что мобильный слой вообще есть: `grep -n "ds-btn-icon" components-mobile/components/Button_DS/button-touch.css`
и `grep -n "ds-button-icon" components-mobile/modes.css`. Стенда Desktop/Mobile для Button icon нет —
по образцу `components-mobile/prototypes/button-modes.html`.

## Скелет ТЗ агенту VS Code (формат скилла `mobile-component-in-code`)

1. Что сделать: мобильные значения Button icon в коде ДС + стенд Desktop/Mobile с замерами.
2. Откуда данные: файл/страница/сет/варианты M, S, XS + строка «рекомендаций и `Button icon_mob` в Figma
   нет — значения приняты по M3/HIG/Angular (список источников)».
3. Принятые решения: таблица из раздела выше.
4. Файлы: `button-touch.css` (оставить только M 40/паддинг 10, убрать S/XS), `modes.css` (только M-переменные),
   новый `prototypes/button-icon-modes.html`, `desktop-to-mobile-plan.md` (статус «Собран»), `readme.md`.
5. Запреты: не трогать `components-web/components/Button-Icon_DS/button-icon.css`; не заводить отдельный
   CSS под компонент; не менять цвета/состояния/радиус; не коммитить.
6. Проверка: `getBoundingClientRect` — Desktop 36/28/24, Mobile 40/28/24; иконки 20/20/16;
   `getComputedStyle(el,'::after').minWidth` = 48px; grep, что мобильных правил для `--s`/`--xs` не осталось.

## Питфоллы кейса

- Не начинать с Figma-сборки `_mob`: «В фигме ничего не рисуешь. Фигма как источник данных. Задача отрисовать код».
- Не рассказывать юзеру про шаги скилла и имена плагинов — на такое описание пришло «Нихера не понял я».
  Объяснение — 3–4 строки: что появится, «было 36 → станет 40», как проверить.
- У `Button icon` нет component properties кроме осей вариантов (Size/Style/Type/State) — восстанавливать
  после `combineAsVariants` нечего, если бы сет всё-таки собирали в Figma.
