# Button icon — план страницы-гайда `preview.html`

Файл: `components-web/components/Button-Icon_DS/preview.html`. Шаблон: `components-web/components/_Guide-Template/preview.html`.
Источник чисел — `.dsh/guides/button-icon/facts.md` (снято 26.11.2026). Девять разделов, живые примеры, без `TODO`.

## 0. Каркас и техусловия

- `<title>` — «Button icon — гайд компонента ДС»; топбар: «Button icon — гайд», справа «ДС · веб · компонент ДС».
- H1 `.g-title` — «Button icon», рядом `.g-title__date` — «Обновлён 26.11.2026» (дата снятия фактов, не статус ревью).
- Лид `.g-lead` (≥ 40 символов): что это за компонент, из чего страница, где числа.
- «Содержание» `.g-nav`: 9 H2 (`#when`, `#anatomy`, `#variants`, `#states`, `#examples`, `#texts`, `#a11y`, `#mobile`, `#links`)
  + подпункты: `#when-vs`, `#anatomy-chain`, `#anatomy-parts`, `#behavior`, `#example-toolbar`, `#example-row`,
  `#example-group`, `#example-sizes`, `#example-tooltip`.
- Порядок H2 — как в шаблоне: «Когда использовать», «Анатомия», «Варианты и размеры», «Состояния и поведение»,
  «Примеры», «Тексты и правила», «Доступность и клавиатура», «Мобильное поведение», «Ссылки».
- «Открытые вопросы» — `aside.g-callout.g-callout--warning` внутри `#links` после списка ссылок.

### 0.1. Подключение CSS

`components-web/components/index.css:5` уже подключает `Button-Icon_DS/button-icon.css` — отдельная строка не нужна.
Мобильный пример требует `modes.css` (ось размера) и `button-mobile.css` (M 40, тач-слой 48, кольцо фокуса).

```html
<link rel="stylesheet" href="../../font.css">
<link rel="stylesheet" href="../../tokens.css">
<!-- ось размера мобильного слоя: действует только внутри [data-mode="mobile"] (modes.css:88) -->
<link rel="stylesheet" href="../../../components-mobile/modes.css">
<link rel="stylesheet" href="../../styles.css">
<link rel="stylesheet" href="../index.css">
<!-- мобильные размеры Button icon (40×40), тач-слой 48, кольцо фокуса -->
<link rel="stylesheet" href="../../../components-mobile/components/Button_DS/button-mobile.css">
<link rel="stylesheet" href="../../fixes.css">
<link rel="stylesheet" href="../../guide/guide.css">
<link rel="stylesheet" href="../../../icons/icons.css">
```

`fixes.css` обязателен: без него у залитых Button icon нет тени `Shadows/01 dp Sl` (`fixes.css:753-755`) и не работают
правила Icon size (`fixes.css:216-228`).

### 0.2. Скрипты

```html
<script src="../../../icons/icons.js" defer></script>   <!-- лигатуры .material-icons → маски icons/ -->
<script src="../../guide/guide.js"></script>            <!-- подсветка раздела в «Содержании» -->
<script>/* Loading — обвязка страницы, §10 */</script>
```

### 0.3. Локальные стили страницы (`<style>`) — только обвязка

```css
.g-mx { grid-template-columns: repeat(4, max-content); }   /* колонка подписи + 3 типа */
.g-note + .g-spec { margin-top: 24px; }
.g-links + .g-callout { margin-top: 24px; }
.g-states { display: flex; flex-wrap: wrap; gap: 24px 32px; }      /* 5 состояний не влезают в 375 */
.g-state  { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
.g-grp    { display: inline-block; background: var(--ds-palette-neutral-50, #f5f5f5); }  /* видно границы группы */
.g-sizes  { display: grid; grid-template-columns: max-content max-content max-content; gap: 16px 24px; align-items: center; }
.g-spin { position: relative; display: inline-flex; }                    /* обвязка Loading: см. §10 */
.g-spin__ring { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); animation: g-spin .9s linear infinite; }
.g-spin:not(.is-loading) .g-spin__ring { display: none; }
.g-spin--m .g-spin__ring { width: 24px; height: 24px; }
.g-spin--s .g-spin__ring { width: 20px; height: 20px; }
.g-spin--xs .g-spin__ring { width: 16px; height: 16px; }
@keyframes g-spin { to { transform: translate(-50%, -50%) rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .g-spin__ring { animation-duration: 2s; } }
@media (max-width: 700px) { .g-sizes { grid-template-columns: max-content max-content; } .g-sizes .g-matrix__label { grid-column: 1 / -1; } }
```

Матрица и ряды лежат внутри `.g-stage` (`overflow: auto`) — на 375 страница не переполняется.

### 0.4. Разметка кнопки: иконка — компонентом `Icon size`

В Figma внутри Button icon стоит инстанс **`Icon size`** (20 у M/S, 16 у XS), а не «голый» svg. На странице —
то же: `ds-icon-size--5x` / `ds-icon-size--4x` внутрь контейнера, лигатура — `.material-icons` (маска из `icons/`).
Слот `.ds-btn-icon__icon` (тот же 20×20, `button-icon.css:26-35`) — вторая обёртка; на странице не дублируем,
чтобы не было двух коробок 20 одна в другой (стенд `demo.html:111` ставит обе, разницы в габарите нет).
Иконка декоративная → `aria-hidden` на глифе, имя даёт `aria-label` кнопки.

```html
<button type="button" class="ds-btn-icon ds-btn-icon--m ds-btn-icon--neutral ds-btn-icon--outlined"
        aria-label="Настройки" title="Настройки">
  <span class="ds-icon-size ds-icon-size--5x"><span class="material-icons" aria-hidden="true">settings</span></span>
</button>
```

## 1. Когда использовать (`#when`)

Кнопка-иконка — действие без подписи: строки таблиц, шапки блоков, панели инструментов. Смысл должен читаться
по иконке и месту; имя действия живёт в `aria-label` и тултипе и совпадает по тексту (`iiko-ds-spec.md:543-546`).

**Правила (3):**
1. Только второстепенные и понятные действия; главное действие экрана — `Button` с текстом (`iiko-ds-spec.md:504`).
2. Всегда есть тултип с названием действия; важное или неочевидное действие — `Button` с подписью (`iiko-ds-spec.md:544`).
3. Несколько кнопок рядом — `Button icon group` (зазор 8), а не россыпь с самодельными отступами (`iiko-ds-spec.md:565`).

**Когда не используем (`g-rules--no`):**
- видимый текст или подпись — это `Button`;
- главное действие блока/экрана — `Button` с текстом;
- `Button icon` не хранит выбор: «включено/выключено» — `Button toggle` (`iiko-ds-spec.md:578`);
- простая иконка без действия (индикатор, декор) — `Icon size`, а не кнопка.

**Таблица «Чем отличается от соседних»** (4 строки): действие с подписью → `Button`; действие одной иконкой →
`Button icon` (эта страница); несколько действий рядом → `Button icon group`; «нажата/не нажата» → `Button toggle`.

## 2. Анатомия (`#anatomy`)

Кнопка = контейнер + инстанс `Icon size` внутри; своего текста у компонента нет вообще (в наборе Figma 0 текстовых
слоёв). Группа — отдельный контейнер: кнопок не рисует, задаёт ряд/столбец и зазор 8.

**Цепочка (`#anatomy-chain`):**
1. **`Button icon` `17123:81299`** — 153 варианта. Внутри один инстанс `Icon size` 20×20 (M, S) или 16×16 (XS);
   в Loading к нему добавляется `mat-progress-circular` 24/20/16. Состояния: Default / Hover / Press; у Neutral
   ещё Disable и Loading.
2. **`Button icon group` `53828:5738`** — 2 варианта. Слот `Slot` с тремя инстансами `Button icon` (M, Neutral,
   Filled, Default), зазор 8; горизонтально 124×36, вертикально 36×124. Своих состояний нет.

**Дерево (`pre.g-tree`):**

```
button.ds-btn-icon                            36×36 (M) / 28×28 (S) / 24×24 (XS), радиус 8
└─ span.ds-icon-size.ds-icon-size--5x          Icon size: 20 у M/S, 16 (--4x) у XS
   └─ span.material-icons                     глиф из библиотеки ДС (icons/<раздел>/<имя>.svg)
                                               у Loading вместо глифа — кольцо 24 / 20 / 16

div.ds-btn-icon-group                          зазор 8 (--ds-space-2x), ряд
├─ button.ds-btn-icon …
└─ button.ds-btn-icon …

div.ds-btn-icon-group.ds-btn-icon-group--vertically    столбец, зазор тот же 8
```

**Таблица «Части и слоты»:** контейнер (фон/рамка/радиус 8 — `--ds-button-icon-border-radius`, `tokens.css:618`);
`Icon size` 20/16/16 (`--ds-button-icon-{m,s,xs}-size-icon-size`, `tokens.css:617, 1529-1530`); паддинг 8/6/4
(`--ds-button-icon-*-size-pad-*`, `tokens.css:619-626, 1448-1451`); кольцо Loading 24/20/16 (Figma `57938:12709`,
`57938:12713`, `57938:12715`); группа — зазор 8 (`button-icon.css:66`).

**Примечание:** размеры в css заданы фиксированными `width/height` (`button-icon.css:39-53`), а не HUG: ширина
кнопки-иконки не зависит от содержимого. Рамка 1 px входит в 36 (`box-sizing: border-box`, `button-icon.css:14`).

## 3. Варианты и размеры (`#variants`)

**Наборы и оси (таблица):**
- `Button icon` `17123:81299` — 153: Size M/S/XS × Style Neutral/Accent/Positive/Warning/Negative × Type Filled/Outlined/Text
  × State Default/Hover/Press (+ Disable и Loading только у Neutral).
- `Button icon group` `53828:5738` — 2: Orientation Horizontally / Vertically.

**Арифметика 153 (показать текстом):** Neutral — 5 состояний × 3 типа × 3 размера = 45; четыре цветных стиля —
по 3 состояния (Default, Hover, Press) × 3 типа × 3 размера = 27, вместе 108; 45 + 108 = 153.
Отсюда важное: **Disable и Loading в макете есть только у нейтральной серии**.

**Матрица (`.g-stage > .g-grid.g-mx`, 16 клеток):** строки — 5 стилей, колонки — 3 типа, состояние Default, размер M.
15 кнопок с глифом `add` (как в наборе Figma). Подпись к матрице: 15 из 153; остальное — S/XS, Hover/Press,
Disable/Loading.

**Таблица размеров:** M 36×36 / паддинг 8 / иконка 20; S 28×28 / 4 / 20; XS 24×24 / 4 / 16; радиус 8 у всех
(источники — facts §4: Figma-смещения `Icon size` x8 y8 / x4 y4, токены, `button-icon.css:39-53`).
Строкой ниже: `Loading`: коробка 32×32 (M), 24×24 (S), 24×24 (XS), иконка 16, кольцо 24/20/16 — как в Figma.

**Группа (короткая таблица):** Horizontally 124×36 (36 + 8 + 36 + 8 + 36), Vertically 36×124; зазор 8 из токена.

**Как выбрать (примечание):** M — панели и шапки; S — плотные панели; XS — строки таблиц и ячейки (`iiko-ds-spec.md:554`).
Оговорка: правила выбора размера в ДС нет (журнал №18) — это рекомендация по месту применения.

## 4. Состояния и поведение (`#states`)

В Figma: Default / Hover / Press у всех стилей; Disable и Loading — только у Neutral (по 9 вариантов).
В коде: Default / Hover / Press — живые (`:hover`, `:active`), Disable — атрибут `disabled` или класс `--disabled`,
Loading — **не реализован** (в css нет класса; кольца нет — журнал №40/№123), Focus — **нет ни в Figma, ни в веб-css**
(кольцо есть только в мобильном слое, `button-mobile.css:128-131`).

**Живой ряд `.g-states` (5 клеток):**
1. Default — `ds-btn-icon--m --neutral --outlined` с `aria-label="Настройки"`, `title`;
2. Hover — та же кнопка, подпись «Hover — наведите»;
3. Press — та же, подпись «Press — нажмите»;
4. Disable — `disabled` + класс стиля (после P0-фикса правила Disable стоят в конце файла, `button-icon.css:237-252`);
5. Loading — обёртка `.g-spin.g-spin--m` с кнопкой `disabled` + кольцо 24 из Figma; подпись «Loading — нажмите».

**Триггер:** кнопка `ds-btn-icon` M Neutral Text «Показать Loading» — нет: это действие с подписью, значит обычная
`Button` (для разнообразия — `ds-btn ds-btn--m ds-btn--neutral ds-btn--text` с подписью «Показать Loading»).
Клик → клетка Loading уходит в загрузку на 1,5 с и возвращается в Default.

**Ряд «кольцо по размеру»:** три замороженных Loading-клетки M / S / XS (кольцо 24 / 20 / 16) с подписями.

**Таблица «Состояние → в Figma → что меняется → токен/класс»** (6 строк, включая Focus с пометкой «нет»).

**Поведение (`#behavior`), 5 пунктов:** клик срабатывает сразу; кнопка не хранит выбор; клавиатура Tab/Enter/Space;
Disable с атрибутом — вне табуляции, `--disabled` без атрибута — нет (пробел); группа — только раскладка;
на тач-экране hover погашен мобильным слоем, `:active` остаётся.

## 5. Примеры (`#examples`)

Пять живых сценариев; все кнопки — настоящие `<button type="button">` с классами ДС и `aria-label`.

1. **Панель действий над таблицей (`#example-toolbar`)** — `ds-btn-icon-group` из трёх M Neutral Text:
   `filter_list`, `settings`, `more_vert`; подпись рядом: «фильтр, настройки, меню». Каждая с `title` и `aria-label`.
2. **Действия в строке (`#example-row`)** — три XS Text: `content_copy`, `delete`, `more_vert`, рядом «Строка
   «Стейк из мраморной говядины»» — показать, что XS не раздувается и встаёт в строку. Подпись: 24×24, иконка 16.
3. **Группа (`#example-group`)** — горизонтальная и вертикальная `ds-btn-icon-group` на серой площадке `.g-grp`,
   с подписями «где какая»: ряд — панель инструментов, столбец — узкая панель/мобильный.
4. **Размеры (`#example-sizes`)** — M / S / XS в ряд с подписями и габаритами 36 / 28 / 24 и иконками 20 / 20 / 16.
5. **Подсказка (`#example-tooltip`)** — одна кнопка с нативным `title` (тултипа ДС нет: JS-слоя нет,
   `iiko-ds-spec.md:547`); текст подсказки = `aria-label` = «Фильтр по дате». Честная пометка + открытый вопрос.

## 6. Тексты и правила (`#texts`)

Видимого текста нет; имя действия — `aria-label` и тултип, совпадают по тексту (`iiko-ds-spec.md:546`).

**Хорошо / плохо (`.g-cols`):**
- Хорошо: `aria-label="Удалить"` + `title="Удалить"` — имя называет действие.
- Плохо: `aria-label="more_vert"` (имя иконки, а не действия), `aria-label="Button icon"` (имя компонента),
  кнопка без имени — скринридер читает «кнопка».

**Таблица правил (5 строк):** что писать в имени (глагол действия); в группе у каждой кнопки своё имя
(`iiko-ds-spec.md:567`); подсказка = имя; видимый текст не добавлять (это Button); long-press в ДС не реализован.

## 7. Доступность и клавиатура (`#a11y`)

- Семантика: `<button type="button">`; в форме — `type="submit"`; не `div` с обработчиком.
- Имя: `aria-label` (или `aria-labelledby`) обязательно; иконка декоративная — `aria-hidden="true"`
  (`iiko-ds-spec.md:546`).
- Клавиатура: Tab — фокус, Enter и Space — нажатие; в группе Tab идёт по каждой кнопке (roving tabindex в ДС нет).
- Фокус: в веб-слое своего кольца нет — браузер рисует `outline: 1px auto`; кольцо 2 px `#A8C9FF` + offset 2 есть
  только в мобильном слое. Своё кольцо не подрисовываем на странице — фиксируем как пробел.
- Disable: атрибут `disabled` убирает из табуляции; `.ds-btn-icon--disabled` — только `pointer-events` (пробел).
- Тач-зона: 48×48 невидимым слоем на мобильном (`button-mobile.css:74-89`), зазор в группе не меньше 8.
- Контраст (расчёт по WCAG 2.x, 26.11.2026): иконка `#616161` на белом — 6,19:1 (ок); `#448AFF` — 3,32:1;
  `#14B456` — 2,73:1; `#FFAB40` — 1,88:1; `#FF5252` — 3,19:1; белая иконка на заливке Accent — 3,32:1,
  на Positive — 2,73:1, на Warning — 1,88:1; Disable `#9E9E9E` на `#EBEBEB` — 2,25:1. Ниже 3:1 (WCAG 1.4.11)
  у Warning, Positive и Disable — это палитра ДС, на странице не правится, вывод в «Открытые вопросы».

## 8. Мобильное поведение (`#mobile`)

Меняется только M: 40×40 = 10 + 20 + 10 (`button-mobile.css:112-116`); S (28) и XS (24) остаются десктопными.
Тач-слой `::after` 48×48 у всех размеров (`button-mobile.css:74-89`). Мобильного набора `Button icon_mob`
в Figma нет (сверено 25.11.2026, `iiko-ds-spec.md:549`) — значения живут в коде.

**Живой пример:** `<div data-mode="mobile">` с M Neutral Filled (40×40) и подписью.
**Таблица «десктоп → мобильный → источник»:** M 36→40, паддинг 8→10, иконка 20→20, S/XS без изменений,
тач-слой — 48, кольцо фокуса — есть только на мобиле. Плюс правило про зазор 8 в группе (слои стыкуются без
перекрытия; у S заход 2 px, у XS — 4 px).

## 9. Ссылки и «Открытые вопросы» (`#links`)

**Ссылки (`ul.g-links`):** страница `17123:80697`; набор `17123:81299` (153); группа `53828:5738` (2);
`./demo.html` (не изменяется); `../../iiko-ds-spec.md` (`:541`, `:563`); `../../../fixes.md` (№11, №18, №40,
№123, №162, №163, №165, №263, №305, №306); `../../fixes.css` (п. 32 — тень Filled); мобильный слой
`button-mobile.css` + `modes.css`.

**«Открытые вопросы», 8 пунктов:** Loading нет в css; Focus нет в веб-css; коробка Loading в Figma 32×32 (M);
у цветных стилей нет Disable/Loading, а css умеет; тень Filled литералами вместо `--ds-shadow-sl`;
`--disabled` без атрибута; тултипа в ДС нет; мобильные значения только в коде (набора `_mob` нет) + контраст
Warning/Positive/Disable ниже 3:1.

## 10. JS страницы (обвязка, не компонент)

```js
/* Loading: у .ds-btn-icon в css нет состояния загрузки (журнал №40, №123) —
   на странице кольцо собрано по Figma (кольцо #E0E0E0 + дуга #448AFF) как обвязка примера. */
(function () {
  function run(box) {
    var btn = box.querySelector('.ds-btn-icon');
    if (!btn || box.classList.contains('is-loading')) return;
    box.classList.add('is-loading');
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    setTimeout(function () {
      box.classList.remove('is-loading');
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
    }, 1500);
  }
  document.querySelectorAll('[data-demo-loading]').forEach(function (box) {
    var btn = box.querySelector('.ds-btn-icon');
    if (btn) btn.addEventListener('click', function () { run(box); });
  });
  var trigger = document.querySelector('[data-start-loading]');
  var target = document.querySelector('[data-loading-target]');
  if (trigger && target) trigger.addEventListener('click', function () { run(target); });
})();
```

Кольцо — тот же SVG, что в стенде (`demo.html:189`): два `path`, кольцо `#E0E0E0`, дуга `#448AFF`, `viewBox="0 0 24 24"`,
размер задаётся классом `.g-spin--m|s|xs`. Вращение — `.9s linear infinite`, при `prefers-reduced-motion` — 2 s.

## 11. Проверка классов по коду (grep)

- `ds-btn-icon`, `--m/--s/--xs`, `--neutral/--accent/--positive/--warning/--negative`, `--filled/--outlined/--text`,
  `--disabled` — есть в `button-icon.css:10-252`.
- `ds-btn-icon-group`, `--vertically` — `button-icon.css:62-70`.
- `ds-icon-size`, `--4x`, `--5x` — `fixes.css:216-218` (дизайн-компонент Icon size).
- `ds-btn`, `ds-btn--m/--neutral/--text` для триггера — `button.css`.
- Ни одного класса «от себя» в разметке компонента: только `g-*` для обвязки примера.

## 12. Сверка с Figma-фактами: что показываем и чего нет

| Факт Figma | Что на странице |
|---|---|
| 153 варианта, 5 стилей × 3 типа × 3 размера | матрица 15 клеток (Default, M) + арифметика 153 текстом |
| Disable и Loading только у Neutral (9 + 9) | так и написано; цветных Disable/Loading не рисуем |
| Loading: коробка 32/24/24, иконка 16, кольцо 24/20/16 | ряд «кольцо по размеру» + оговорка про 32×32 в открытых вопросах |
| Группа: 124×36 / 36×124, зазор 8, 3 инстанса M Neutral Filled | пример группы (гориз./верт.), таблица габаритов |
| Блока `(Examples)` на канве нет | живые примеры собраны из ДС, на источнике это не выдаётся |
| Текстов в наборе нет | имён в макете нет; `aria-label`/тултип — правило, не «текст из Figma» |
| Focus в наборе нет | в таблице состояний помечено «нет», кольцо на странице не подрисовывается |
| Мобильного набора нет | раздел мобильного опирается на код, это сказано прямо |

## 13. Стоп-лист для сборки

- Не менять `demo.html`, `button-icon.css`, `tokens.css`, `fixes.css`, `button.css`.
- Не добавлять видимый текст в кнопку-иконку, состояния Error/Selected/Focus, «свои» размеры.
- Не оставлять кнопку-иконку без `aria-label` — проверка `check-preview` это ловит.
- Не ставить свои `gap`/`margin` между кнопками: зазор даёт `ds-btn-icon-group`.
- Никаких самодельных svg вместо иконок ДС, кроме кольца загрузки (его в библиотеке нет — это факт из Figma).
- Числа — только с источником (файл:строка или узел Figma); «на глаз» запрещено.

## 14. По факту сборки (26.11.2026): отличия от плана и замеры

**Что сделано иначе, чем в плане, и почему.**

1. **Иконка в разметке — без слота `.ds-btn-icon__icon`.** План (§0.4) это и предполагал: внутри кнопки стоит
   `span.ds-icon-size--5x` / `--4x` (компонент Icon size, как инстанс в Figma). Итог: 2 обёртки 20×20 не
   дублируются, а проверка `check-preview` не считает слот `ds-btn-icon__icon` «кнопкой без имени» —
   предупреждений 0. Слот описан в таблице «Части и слоты» как часть css-слоя.
2. **Группы получили `role="group"` + `aria-label`.** Это не украшение: у группы нет текста, и проверка
   доступных имён иначе считает её безымянной кнопкой; скринридеру имя группы тоже полезно. Разметка кнопок
   внутри не изменилась.
3. **`.g-sizes` — две колонки, а не три.** Третьей колонки (кольцо загрузки) в примере размеров не понадобилось:
   кольца показаны отдельным рядом в разделе «Состояния», по одному на размер. Медиа-правило для `.g-sizes`
   убрано — двух колонок хватает и на 375.
4. **Loading — обвязка страницы** (`.g-spin` + SVG кольца из Figma). Класса в компоненте нет (журнал №40, №123),
   поэтому в css компонента ничего не добавлялось; в тексте страницы это сказано прямо, вопрос — в «Открытых».

**Замеры headless Chrome (`.dsh/guides/button-icon/probe.json`, `probe-interact.json`).**

| Что | Замер |
|---|---|
| Габариты | 36×36 / 28×28 / 24×24; иконка 20 (XS — 16), рамка 1, радиус 8 |
| Цвета | Accent Filled `#448AFF` + белая иконка; Negative Filled `#FF5252`; Neutral Filled `#FFFFFF` + иконка `#616161` + тень 01 dp; Neutral Outlined рамка `#E0E0E0`; Accent Text прозрачный + `#448AFF` |
| Disable (с классом стиля) | фон `#EBEBEB`, иконка `#9E9E9E`, рамка `#EBEBEB` — P0-фикс №306 работает и с `--neutral --filled` |
| Группы | 124×36 (row), 36×124 (column), 88×24 (три XS), зазор `8px` |
| Мобильная M | 40×40, тач-слой `::after` `48px` |
| Loading | до клика кольцо `display:none` → клик: `display:block`, `disabled=true`, `aria-busy=true` → через 1,6 с обратно в Default |
| Матрица | 15 кнопок, глифов `[data-ds-icon]` — 40 |
| Шрифт | Roboto загружен (`document.fonts.check` = true) |

**Проверка.** `node tools/guides/check-preview.mjs --map button-icon` — 0 ошибок, 0 предупреждений на 1440×900
и 375×812; высота документа 11045 и 19042 px, горизонтального переполнения нет. `demo.html`, `button-icon.css`,
`tokens.css` и `fixes.css` не менялись (`git status` по ним пуст).
