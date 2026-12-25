# Button icon — факты для гайда `preview.html`

Снято 26.11.2026: Figma REST (`node tools/guides/figma-guide.mjs --map button-icon` → `.dsh/guides/figma/button-icon/`),
код (`components-web/components/Button-Icon_DS/button-icon.css`, `components-web/fixes.css`),
токены (`components-web/tokens.css`), журнал (`fixes.md`), мобильный слой
(`components-mobile/components/Button_DS/button-mobile.css`), спека (`components-web/iiko-ds-spec.md`).
Каждое число ниже — со ссылкой на источник: файл и строка либо узел Figma.

## 1. Компонент, папка, ключ

| Что | Значение |
|---|---|
| Ключ в `tools/guides/previews-map.json` | `button-icon` |
| Папка | `components-web/components/Button-Icon_DS/` |
| Страница-гайд (собираем) | `components-web/components/Button-Icon_DS/preview.html` — **её нет**, создаётся |
| Стенд (не трогаем) | `components-web/components/Button-Icon_DS/demo.html` — 409 строк, 3 вкладки |
| CSS компонента (не трогаем) | `components-web/components/Button-Icon_DS/button-icon.css` — 252 строки |
| Бриф | `components-web/guide/briefs/button-icon.md` — 87 строк |
| Спека | `components-web/iiko-ds-spec.md:541-573` — карточки `Button icon` и `Button icon group` |
| Журнал | `fixes.md` — №11, №18, №40, №123, №162, №163, №165, №263, №305, №306 |
| Подключение CSS | `components-web/components/index.css:5` уже тянет `Button-Icon_DS/button-icon.css` |

## 2. Figma: страница и наборы

Файл ДС `CJBjyS1OnRXqiOqaXYVCVd`. Страница **`Button icon_DS` `17123:80697`** (CANVAS, имя с ведущими пробелами `"     Button icon_DS"`).
На канве 4 ребёнка — и это весь состав страницы:

| Узел | Тип | Габарит | Что это |
|---|---|---|---|
| `Button icon` `17123:81299` | COMPONENT_SET | 778×1781 | набор компонента, **153 варианта** |
| `Header components` `53542:3159` | INSTANCE | 778×136 | шапка страницы: бейдж + текст «Button icon»; слой «Description» скрыт |
| `Button icon group` `53828:5738` | COMPONENT_SET | 502×485 | набор группы, **2 варианта** |
| `Header components` `53828:5908` | INSTANCE | 502×136 | шапка группы: текст «Button icon group» |

**Блока примеров `(Examples)` на канве НЕТ** (сверено 26.11.2026 по дереву страницы; то же — `fixes.md` №123, №163).
Текстов в наборе нет вообще: 0 текстовых слоёв, глиф — инстанс иконки `add` из библиотеки иконок.

Свойства набора `17123:81299`: `Size` (M/S/XS, по умолчанию M), `Style` (Neutral/Accent/Positive/Warning/Negative, по умолчанию Neutral),
`Type` (Filled/Outlined/Text, по умолчанию Filled), `State` (Default/Hover/Press/Disable/Loading, по умолчанию Default).
Набор группы `53828:5738`: `Orientation` (Horizontally/Vertically, по умолчанию Horizontally) + `Slot` (`Slot#60176:0`, SLOT).

## 3. Оси и варианты

### 3.1 `Button icon` `17123:81299` — 153 варианта

Раскладка по осям (пересчёт по именам детей набора, скриптом):

| Стиль | Состояния в Figma | Кол-во |
|---|---|---|
| Neutral | Default, Hover, Press, **Disable, Loading** | 5 состояний × 3 типа × 3 размера = **45** |
| Accent, Positive, Warning, Negative | Default, Hover, Press (Disable и Loading — **нет**) | 4 стиля × 3 состояния × 3 типа × 3 размера = **108** |

45 + 108 = **153** — сходится с составом набора. Вывод, важный для страницы: **Disable и Loading в Figma есть только
у нейтральной серии** (по 9 вариантов: 3 типа × 3 размера). У цветных стилей в макете ни Disable, ни Loading нет —
бриф §3 говорит только про Loading, по факту Disable тоже отсутствует.

### 3.2 `Button icon group` `53828:5738` — 2 варианта

| Вариант | Узел | Габарит | Состав слота |
|---|---|---|---|
| `Orientation=Horizontally` | `53828:5745` | 124×36 | SLOT `60175:8124` = 3 инстанса `Button icon` (M, Neutral, Filled, Default), x = 1030 / 1074 / 1118 → зазор **8** |
| `Orientation=Vertically` | `53828:5749` | 36×124 | SLOT `60175:8128` = те же 3 инстанса, y = 181 / 225 / 269 → зазор **8** |

124 = 36 + 8 + 36 + 8 + 36. Своего фона, рамки и состояний у группы нет — только раскладка и зазор.

## 4. Размеры: цифра → источник

| Что | M | S | XS | Источник |
|---|---|---|---|---|
| Габарит кнопки | 36×36 | 28×28 | 24×24 | Figma `17123:81299`: варианты 36×36 / 28×28 / 24×24 у всех стилей, типов и состояний (кроме Loading — §4.1) |
| Паддинг | 8 | 6 | 4 | Figma (24.12.2026): `Icon size` внутри варианта со смещением x8 y8 / x6 y6 / x4 y4; токены `--ds-button-icon-{m,s,xs}-size-pad-*` (`tokens.css:619-626, 1448-1451`), css `button-icon.css:39-53` |
| Иконка | 20×20 | 16×16 | 16×16 | Figma (решение заказчика 24.12.2026): `INSTANCE Icon size` 20×20 (M) и 16×16 (S, XS); токены `--ds-button-icon-m-size-icon-size` = Icon size/5x (20), `--ds-button-icon-{s,xs}-size-icon-size` = Icon size/4x (16) (`tokens.css:617, 1529-1530`) |
| Глиф внутри иконки | 12×12 | 12×12 | 9×9 | Figma `VECTOR icon` внутри `add`: 12×12 при иконке 20, 9×9 при 16 — это рисунок Material-глифа, рамка = размер иконки |
| Радиус | 8 | 8 | 8 | `--ds-button-icon-border-radius` = Radius/2x (`tokens.css:618`), css `button-icon.css:19` |
| Рамка | 1 | 1 | 1 | css `border: 1px solid` (`button-icon.css:19`); `--ds-button-icon-border-size` = `--ds-stroke-0-25x` = 1px (`tokens.css:718, 193`). В Figma — `strokeWeight` 0.25 → 1 px на 1x |
| Арифметика размера | 8+20+8=36 | 6+16+6=28 | 4+16+4=24 | паддинг + иконка + паддинг; в css размеры заданы фикс. `width/height` (`button-icon.css:39-53`), не HUG |
| Группа: зазор | 8 | 8 | 8 | Figma `53828:5745`: 124 = 3×36+2×8; css `gap: var(--ds-space-2x)` (`button-icon.css:66`) |
| Мобильный M | 40×40 | — | — | `button-mobile.css:112-116`: `width/height: var(--ds-size-10x)` = 40, `padding: var(--ds-space-2-5x)` = 10; 10+20+10=40 |
| Тач-слой на мобиле | 48×48 | 48×48 | 48×48 | `button-mobile.css:74-89` — `::after` с `min-width/min-height: 48px`, `background: none`; габарит кнопки не меняется |
| Мобильные S и XS | 28 / 24 | | | `button-mobile.css:110-111` — переопределений нет |

### 4.1 Особенность: габарит вариантов Loading в Figma меньше габарита размера

| Размер | Default / Hover / Press / Disable | Loading | Состав Loading |
|---|---|---|---|
| M | 36×36 | **32×32** | `Icon size` 16×16 (x8 y8) + `mat-progress-circular` 24×24 |
| S | 28×28 | **24×24** | `Icon size` 16×16 (x4 y4) + спиннер 20×20 |
| XS | 24×24 | **24×24** | `Icon size` 16×16 (x4 y4) + спиннер 16×16 |

То есть у Loading иконка всегда 16 (даже у M и S), кольцо 24 / 20 / 16, а коробка = паддинг + 16.
У M это даёт 32 вместо 36 — в макете кнопка в загрузке на 4 px меньше, чем в покое. Факт зафиксирован,
на странице не «чинится»: вывод — в «Открытые вопросы».

### 4.2 Цвета по стилям и типам (токены → hex)

Значения — из компонентных токенов (`tokens.css:593-667, 707-711`), hex подставлен по цепочке `var()` до палитры.
`figma-guide.mjs` заливки не выгружает (`trim()`), поэтому hex — из токенов, а не пипеткой по канве.
Сверка стендом: `fixes.md` №163 — замеры фонов после пересборки стенда сходятся с выгрузкой Figma.

| Стиль / тип | Default | Hover | Press | Токен |
|---|---|---|---|---|
| Neutral Filled | фон `#FFFFFF`, иконка `#616161` | `#FAFAFA` | `#EBEBEB` | `--ds-color-button-icon-neutral-filled-*` (`tokens.css:593-596`), палитра `neutral-0/10/100`, `icon-primary` `#616161` |
| Neutral Outlined | фон `#FFFFFF`, рамка `#E0E0E0`, иконка `#616161` | `#FAFAFA` | `#EBEBEB` | `tokens.css:597-599, 627-628`; `stroke-default` = `neutral-200` `#E0E0E0` |
| Neutral Text | фон прозрачный, иконка `#616161` | `#FAFAFA` | `#EBEBEB` | `tokens.css:600-603` |
| Accent Filled | фон `#448AFF`, иконка `#FFFFFF` | `#3969D5` | `#2651B5` | `tokens.css:604-607`; `accent-500/600/700` |
| Accent Outlined | фон `#FFFFFF`, рамка и иконка `#448AFF` | `#F5F9FF` | `#E8F0FF` | `tokens.css:608, 613-616`; `accent-lite-*` |
| Accent Text | фон прозрачный, иконка `#448AFF` | `#F5F9FF` | `#E8F0FF` | `tokens.css:609-612` |
| Positive Filled | `#14B456` + белая иконка | `#119C34` | `#0F852C` | `tokens.css:629-632` |
| Positive Outlined / Text | иконка/рамка `#14B456` | `#F3FCF7` | `#E0F8EA` | `tokens.css:633-641` |
| Warning Filled | `#FFAB40` + белая иконка | `#FE8C06` | `#EA7806` | `tokens.css:642-645` |
| Warning Outlined / Text | иконка `#FFAB40`, рамка `#FFAB40` | `#FFFCF8` | `#FFF4E5` | `tokens.css:646-654` |
| Negative Filled | `#FF5252` + белая иконка | `#F4372F` | `#DE1A12` | `tokens.css:655-658` |
| Negative Outlined / Text | иконка/рамка `#FF5252` | `#FFF8F8` | `#FFE5E5` | `tokens.css:659-667` |
| Disable (все типы) | фон `#EBEBEB` (Filled, Outlined) / прозрачный (Text), рамка `#EBEBEB`, иконка `#9E9E9E` | — | — | `button-icon.css:237-252`; токены `tokens.css:707-711` (`disable-background-filled|outlined|text`, `disable-border-color`, `disable-icon-color`) |
| Тень Filled | `0 2px 2px rgba(33,33,33,.04), 0 0 4px rgba(33,33,33,.12)` | | | `fixes.css:753-755` — в css компонента тени нет; токен `--ds-shadow-sl` (`tokens.css:1933`) в правиле не используется (журнал №305/№306, P2) |

Фокус-кольца в веб-слое нет (§6).

## 5. Состояния: Figma vs код

| Состояние | В Figma | В коде (веб) | Чем задано |
|---|---|---|---|
| Default | да, все 5 стилей × 3 типа × 3 размера | да | классы стиля и типа, `button-icon.css:74-228` |
| Hover | да (`State=Hover`), только у 4 цветных + Neutral | да, `:hover` | `button-icon.css:78-80` и далее; токены `…-hover-background` |
| Press | да (`State=Press`) | да, `:active` | `button-icon.css:81-83` и далее; токены `…-press-background` |
| Disable | да, **только Neutral** (3 типа × 3 размера = 9) | да, `:disabled` **или** класс `ds-btn-icon--disabled` — для любого стиля | `button-icon.css:237-252` — правила стоят в КОНЦЕ файла, после «стиль × тип» (P0, журнал №306, перенесено 25.11.2026) |
| Loading | да, **только Neutral** (9 вариантов), фон `#EBEBEB` + кольцо | **нет класса и нет правил** | в `button-icon.css` нет ничего про загрузку; спиннера в css нет (журнал №40, №123, №163 — «при необходимости встроить») |
| Focus | **нет** ни одного варианта | **нет в веб-слое**: у `.ds-btn-icon` нет `:focus-visible`, браузер рисует своё `outline: 1px auto` | кольцо 2 px `accent-300` + offset 2 есть только в мобильном слое (`button-mobile.css:128-131`); журнал №306 — «осталось P1: фокус» |

Особенности кода:
- **Класс `--disabled` без атрибута** `disabled` даёт только `pointer-events: none` (`button-icon.css:238`): кнопка остаётся
  в табуляции и нажимается Enter/Space. Атрибут `disabled` выключает по-настоящему.
- **Рамка.** У `.ds-btn-icon` базово `border: 1px solid transparent` (`button-icon.css:19`); из-за `box-sizing: border-box`
  иконка 20 в коробке 36 живёт в контентной области 18 и выходит на 1 px в паддинг с каждой стороны; визуально центр
  совпадает с макетом, но «8 + 20 + 8» в браузере считается как «1 + 8 + 18 + 8 + 1».
- **Loading в Figma — отдельная под-ветка Neutral**, а не состояние стиля: у цветных вариантов его нет, поэтому
  «загрузка цветной кнопки» в макете не нарисована.

## 6. Классы ДС и канонические разметки

Собрано grep'ом по `button-icon.css` + `fixes.css` + стенду `demo.html`:

| Класс | Что задаёт | Строка css |
|---|---|---|
| `ds-btn-icon` | контейнер: inline-flex, центр, `flex-shrink: 0`, M 36×36, паддинг 8, рамка 1, радиус 8, `cursor: pointer` | `button-icon.css:10-24` |
| `ds-btn-icon__icon` | слот иконки 20×20, `flex-shrink: 0`; `svg` 100%, `path` в `currentColor` | `26-35` |
| `ds-btn-icon--m` / `--s` / `--xs` | размер: 36 / 28 / 24, паддинг 8 / 4 / 4; у XS иконка 16 | `39-58` |
| `ds-btn-icon--neutral` `--accent` `--positive` `--warning` `--negative` | цветовая серия (5) | `74-228` |
| `ds-btn-icon--filled` `--outlined` `--text` | тип: заливка / рамка / прозрачный | `74-228` |
| `ds-btn-icon--disabled` | то же, что `:disabled`, но без атрибута (только указатель) | `238-252` |
| `ds-btn-icon-group` | группа: inline-flex, ряд, зазор 8 | `62-67` |
| `ds-btn-icon-group--vertically` | группа в столбец | `68-70` |
| `ds-icon-size--5x` / `--4x` | компонент Icon size 20 / 16 (это он стоит в Figma внутри кнопки) | `fixes.css:217-218` |

Механика иконки в ДС: `<span class="material-icons">имя</span>` → `icons.js` ставит класс `i-<имя>` и `data-ds-icon`,
маска рисуется из `icons/<раздел>/<имя>.svg`, размер — `1em` от `font-size` контейнера
(`icons/icons.css:1188-1197`). Поэтому иконку кладут в `ds-icon-size--5x`/`--4x` (он задаёт `font-size` = 20/16)
внутрь `ds-btn-icon`.

### Канонические разметки

```html
<!-- вариант: контейнер + Icon size (как в Figma) -->
<button type="button" class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--outlined"
        aria-label="Настройки" title="Настройки">
  <span class="ds-icon-size ds-icon-size--5x"><span class="material-icons">settings</span></span>
</button>

<!-- XS: иконка 16 -->
<button type="button" class="ds-btn-icon ds-btn-icon--xs ds-btn-icon--neutral ds-btn-icon--text"
        aria-label="Ещё" title="Ещё">
  <span class="ds-icon-size ds-icon-size--4x"><span class="material-icons">more_vert</span></span>
</button>

<!-- группа: 3 кнопки, зазор 8 из компонента -->
<div class="ds-btn-icon-group" role="group" aria-label="Действия строки">
  … три кнопки …
</div>

<!-- disable: атрибут, класс стиля можно оставить — правила Disable в конце файла (№306) -->
<button type="button" class="ds-btn-icon ds-btn-icon--m ds-btn-icon--filled" disabled aria-label="…">…</button>
```

Стенд (`demo.html:111, 123, 178, 372`) собирает иначе: `ds-btn-icon__icon > ds-icon-size > svg`, у Disable/Loading
**класс стиля не ставится** (обход P0-бага до 25.11.2026), у Disable иконка `--4x` (16) — это стендовый обход,
в Figma у M Disable иконка 20 (§4). На гайде — по Figma и по исправленному css.

## 7. Известные пробелы и расхождения

| № | Что | Источник |
|---|---|---|
| 1 | **Loading не реализован в веб-css**: ни класса, ни спиннера. В Figma — 9 вариантов Neutral с кольцом 24/20/16 (кольцо `#E0E0E0` + дуга `#448AFF`) | `fixes.md` №40, №123, №163; `button-icon.css` — нет правил |
| 2 | **Фокуса нет в веб-слое**: `:focus-visible` только в мобильном слое, на десктопе — браузерный `outline: 1px auto` | `button-mobile.css:118-131`; `fixes.md` №306 (P1 «фокус») |
| 3 | **Габарит Loading в Figma 32×32 (M)** против 36×36 у Default того же размера | §4.1, узлы `57938:12709`, `57938:12713`, `57938:12715` |
| 4 | **У цветных стилей в Figma нет Disable и Loading**, а css умеет Disable для всех стилей — на странице разница видна | §3.1; `button-icon.css:237-252` |
| 5 | **Тень Filled — литералами в `fixes.css`**, хотя есть токен `--ds-shadow-sl` | `fixes.css:753-755`; `fixes.md` №305, №306 (P2) |
| 6 | **`--disabled` без атрибута** не выключает кнопку для клавиатуры | `button-icon.css:238`; №306 (P1) |
| 7 | **Тултипа в ДС нет**: JS-слоя нет, единственный носитель имени — `aria-label`; long-press в M3/Angular не реализован | `iiko-ds-spec.md:547` |
| 8 | **Мобильного набора `Button icon_mob` в Figma нет** (сверено 25.11.2026); мобильные значения — только в коде | `iiko-ds-spec.md:549` |
| 9 | Журнал числит «Button icon XS: нет моб-значений (не задана тач-зона)» открытым, но в коде тач-слой 48 общий для всех размеров | `fixes.md:96` (№11) × `button-mobile.css:74-89` |
| 10 | **Правил выбора размера в ДС нет** (журнал: «несколько размеров — нет правила выбора») | `fixes.md:140` (№18) — на странице даём правило по месту применения, помечаем как рекомендацию, а не закон ДС |

## 8. Чего нет в источнике (чтобы страница не выдумывала)

- Блока примеров `(Examples)` на канве нет → живые примеры собираем сами из ДС (бриф §8).
- Текстов в наборе нет: 0 текстовых слоёв; подпись — `aria-label`/тултип, не видимый текст (бриф §5).
- Тултипа-компонента для кнопки нет; `Hint` в ДС есть отдельным компонентом, но JS-слоя для тултипа по ховеру нет.
- Токена тач-цели 48 нет — в css литерал 48 (`button-mobile.css:83-84`, комментарий в файле).
- Фокус-состояния в Figma нет; контраст иконок не задан нормативом в ДС.
- Состояния «Error» у Button icon нет ни в Figma, ни в коде — не добавлять.

## 9. Живые примеры (бриф §4, 6 штук)

1. Панель действий над таблицей: M Neutral Text ×3–4 (`filter_list`, `settings`, `more_vert`), подпись «фильтр, настройки, меню».
2. Действия в строке: XS Text ×3 (`content_copy`, `delete`, `more_vert`) — показать, что XS не раздувается.
3. Группа: `ds-btn-icon-group` горизонтально и `--vertically`, с подписью, где какая применяется.
4. Размеры: M / S / XS в ряд с подписями и габаритами.
5. Состояния: Default / Hover / Press / Disable / Loading; Hover и Press — живые, Disable — атрибутом, Loading — по кнопке-триггеру, 1,5 с и обратно.
6. Тултип: одна кнопка, у которой по ховеру видна подсказка; если подсказку не собрать на компонентах ДС — честно `title` + открытый вопрос.

Доступные иконки в библиотеке ДС (проверено grep'ом `icons/icons.css`): `filter_list`, `settings`, `more_vert`,
`content_copy`, `delete`, `add`, `edit`, `close`, `refresh`.

## 10. Ссылки

- Figma: страница `17123:80697`; набор `17123:81299`; группа `53828:5738`.
- Стенд: `components-web/components/Button-Icon_DS/demo.html`.
- Спека: `components-web/iiko-ds-spec.md:541` (Button icon), `:563` (Button icon group).
- Журнал: `fixes.md` — №11, №18, №40, №123, №162, №163, №165, №263, №305, №306.
- Мобильный слой: `components-mobile/components/Button_DS/button-mobile.css` (70-131, 112-116), `components-mobile/modes.css:88`.

## Стоп-лист для следующих этапов

- Не менять `demo.html`, `button-icon.css`, `button.css`, `tokens.css`, `fixes.css`.
- Не добавлять состояния, которых нет в Figma или коде (Focus как вариант набора, Error, «selected»).
- Не ставить видимый текст внутрь кнопки-иконки — это уже Button.
- Не оставлять ни одной кнопки-иконки без доступного имени (`aria-label`).
- Loading цветным стилям не рисовать: в Figma их нет.
- Не выдавать правило выбора размера (§7 п. 10) за закон ДС.
