# Button — план страницы-гайда `preview.html`

**Дата:** 26.11.2026, МСК.
**Ключ:** `button`.
**Вход:** `.dsh/guides/button/facts.md` (26.11.2026), `components-web/guide/briefs/button.md`, выгрузка `.dsh/guides/figma/button/` (`figma-tree.txt`), код `components-web/components/Button_DS/`, `components-web/guide/guide.css`, шаблон `components-web/components/_Guide-Template/preview.html`.
**Выход этапа «Сборка»:** `components-web/components/Button_DS/preview.html`.
**Статус:** план. Страница ещё не собиралась; `demo.html`, `button.css`, `fixes.css`, `tokens.css` не менялись; git-команд не было.

---

## 0. Каркас и техусловия

- Копия `components-web/components/_Guide-Template/preview.html` → `components-web/components/Button_DS/preview.html`; у `<body>` убрать `data-guide-template="1"`, заменить все `TODO` и шаблонные подписи.
- `<title>` — «Button — гайд компонента ДС»; топбар: «Button — гайд», справа «ДС · веб · компонент ДС».
- H1 `.g-title` — «Button»; под ним `.g-title__date` — «Обновлён 26.11.2026» (дата снятия фактов, не статус ревью).
- Лид `.g-lead` (≥ 40 символов): «Button запускает действие: сохранить, добавить, удалить, перейти к оплате. В гайде — устройство компонента и группы, четыре оси набора Figma, живые сценарии (загрузка по клику, панель действий над таблицей, иконки в слотах, размеры рядом с полями, группа), правила формулировок, доступность и мобильный слой. Числа — из Figma и токенов ДС, расхождения кода и макета — в «Открытых вопросах».»
- «Содержание» `.g-nav`: 9 H2 (`#when`, `#anatomy`, `#variants`, `#states`, `#examples`, `#texts`, `#a11y`, `#mobile`, `#links`) + подпункты `#when-vs` («Чем отличается»), `#anatomy-chain` («Цепочка компонентов»), `#anatomy-parts` («Части и слоты»), `#behavior` («Поведение»), `#example-form` («Подвал формы»), `#example-toolbar` («Панель действий»), `#example-icons` («Иконки в слотах»), `#example-sizes` («Размеры и поля»), `#example-group` («Группа»).
- Порядок и названия H2 — как в шаблоне: «Когда использовать», «Анатомия», «Варианты и размеры», «Состояния и поведение», «Примеры», «Тексты и правила», «Доступность и клавиатура», «Мобильное поведение», «Ссылки».
- Все 9 разделов заполнены. «Открытые вопросы» — `aside.g-callout.g-callout--warning` внутри `#links` после списка ссылок (как в шаблоне).

### 0.1. Подключение CSS

`components-web/components/index.css:9` уже подключает `Button_DS/button.css`, отдельная строка не нужна. Мобильный пример требует `modes.css` (после `tokens.css`) и `button-mobile.css`.

```html
<link rel="stylesheet" href="../../font.css">
<link rel="stylesheet" href="../../tokens.css">
<!-- ось размера мобильного слоя: только для блока data-mode="mobile" (modes.css:88) -->
<link rel="stylesheet" href="../../../components-mobile/modes.css">
<link rel="stylesheet" href="../../styles.css">
<link rel="stylesheet" href="../index.css">
<!-- мобильные размеры и тач-слой Button (button-mobile.css) -->
<link rel="stylesheet" href="../../../components-mobile/components/Button_DS/button-mobile.css">
<link rel="stylesheet" href="../../fixes.css">
<link rel="stylesheet" href="../../guide/guide.css">
<link rel="stylesheet" href="../../../icons/icons.css">
```

`fixes.css` обязателен: без него в Button не работают HUG, прозрачный фон Outlined/Text, паддинги из токенов, строка 20/16, тень Filled, цвет иконки нейтральной серии (п. 17, 17б, 17в).

### 0.2. Скрипты

```html
<script src="../../../icons/icons.js" defer></script>
<script src="../../guide/guide.js"></script>
<script>/* Loading — обвязка страницы, см. §10 */</script>
```

`guide.js` только подсвечивает текущий раздел. Иконки — `<span class="material-icons">add</span>` (маска из `icons/icons.css`, размер 1em от `.ds-btn__icon`); имена проверить: `add`, `delete`, `filter_list`, `settings` — есть.

### 0.3. Локальные стили страницы (`<style>`)

Только обвязка раскладки примеров, не стили компонента:

```css
/* серая площадка, чтобы был виден внешний отступ группы (--margins): у группы нет своего фона */
.g-grp { display: inline-block; background: var(--ds-palette-neutral-50, #f5f5f5); }
/* сетки матриц: колонка подписи + колонки вариантов */
.g-mx { grid-template-columns: repeat(4, max-content); }
/* примечание перед следующей таблицей не должно прилипать к ней */
.g-note + .g-spec { margin-top: 24px; }
.g-links + .g-callout { margin-top: 24px; }
```

Широкие матрицы живут внутри `.g-stage` (`overflow: auto`) — страница на 375 не переполняется.

### 0.4. Ограничения `check-preview`

- 9 секций `main section`, у каждой H2 `.g-sect-title` с id; все H2 — в «Содержании»; ≥ 40 символов текста в секции.
- H1 `.g-title`, лид ≥ 40 символов; нет `data-guide-template`, нет `TODO`; нет дублей id.
- Локальные ссылки (`./demo.html`, `../../iiko-ds-spec.md`, `../../../fixes.md`, `../../fixes.css`, `../../../components-mobile/...`) отвечают 200.
- Нет горизонтального переполнения документа на 1440×900 и 375×812.
- Шрифт Roboto грузится (`../../font.css`).

---

## 1. Когда использовать (`#when`)

**Тезисы (3):**

1. Кнопка запускает действие; одна акцентная (Accent Filled) кнопка на область/экран, остальные действия — нейтральные (Outlined/Text) и второстепенные.
2. Порядок: второстепенные слева, главное действие — последним справа; в группе не больше трёх кнопок, лишнее — в меню.
3. Не кнопка: переход по ссылке (Link), действие одной иконкой (Button icon), выбор состояния (Button toggle), простое перечисление команд (Menu).

**Блоки:**

- `.g-cap` — 2–3 предложения из спеки (`iiko-ds-spec.md:503-512`).
- `ul.g-rules` — 3 пункта: основное действие экрана/блока; второстепенные — Outlined/Text; места — подвал диалога, панель, панель над таблицей, нижний бар на мобиле.
- `ul.g-rules.g-rules--no` — 3 пункта: ссылка → Link; иконка без подписи → Button icon; «включено/выключено» → Button toggle.
- Таблица `.g-spec` «Чем отличается от соседних» — 4 строки:

| Задача | Компонент | Почему |
|---|---|---|
| Перейти по ссылке (в т. ч. внешней) | Text/UI Link | Кнопка запускает действие; переход — не действие формы |
| Действие одной иконкой, без подписи | Button icon | У кнопки есть подпись; иконка — слот, а не замена текста |
| Несколько действий рядом | Button group | Группа задаёт только раскладку и зазор 8 |
| Выбор «нажата / не нажата» | Button toggle | Кнопка не хранит выбранное состояние |

**Источники:** `iiko-ds-spec.md:501-514`, `:528-535`; бриф §1.

---

## 2. Анатомия (`#anatomy`)

**Тезисы (3):**

1. `Button` — самостоятельный атом: контейнер + подпись + два слота иконок (оба необязательные).
2. `Button group` — контейнер со слотом: внутри инстансы `Button`, сама группа кнопки не рисует — только раскладку и зазор (`--ds-button-group-gap` = 8).
3. Размеры: M 36, S 28, XS 24; кегль M/S 14/20, XS 12/16; иконка 20 у M/S и 16 у XS.

**Блоки:**

- Цепочка `ol.g-chain` — 2 шага:
  1. `Button` `17022:63091` — 153 варианта; контейнер, подпись «Button» и слоты `Element left/right` (по 20×20 у M/S, 16×16 у XS). Состояния: Default/Hover/Press; у `Style=Disable` — Disable/Loading.
  2. `Button group` `53619:15772` — 4 варианта: Orientation Horizontally/Vertically × Margins Off/On; внутри слот с тремя инстансами `Button`, зазор 8; `Margins=On` добавляет 16 по горизонтали и 8 по вертикали.
- Дерево `pre.g-tree`:

```text
button.ds-btn                                  ← настоящий <button>, высота HUG
├─ span.ds-btn__icon                           ← слот иконки слева, 20 (M/S) / 16 (XS)
├─ span.ds-btn__label                          ← подпись 14/20 (M/S) или 12/16 (XS)
└─ span.ds-btn__icon                           ← слот иконки справа

div.ds-btn-group.ds-btn-group--horizontal      ← зазор 8 (--ds-button-group-gap)
├─ button.ds-btn …
└─ button.ds-btn …

div.ds-btn-group.ds-btn-group--horizontal.ds-btn-group--margins   ← внешние отступы 8 / 16
```

- Таблица `.g-spec` «Части и слоты» — 7 строк:

| Часть | Что это | Размер / источник |
|---|---|---|
| Контейнер | фон / контур / радиус 8; высота HUG из паддинга и строки | радиус 8 — `--ds-button-border-radius` (`tokens.css:457`); HUG — `fixes.css:371` |
| Подпись | текст кнопки | 14/20 (M/S), 12/16 (XS); Figma `Button Container` 45×20 и 39×16 |
| Слот иконки слева | `Element left` | 20×20 (M/S), 16×16 (XS) — Figma, `tokens.css:456, 469, 1440` |
| Слот иконки справа | `Element right` | то же |
| Зазор «слот ↔ подпись» | gap контейнера | 8 (M) / 4 (S) / 4 (XS) — Figma, `tokens.css:458, 470, 1441` |
| Паддинги | от края до слота | 8/12 (M), 4/8 (S), 4/6 (XS) — Figma, `tokens.css:459-462, 471-474, 1442-1446` |
| Группа: зазор и отступы | между кнопками; `--margins` | 8; `--margins` — 8 сверху/снизу, 16 слева/справа — `tokens.css:976, 1269-1272` |

- `.g-note`: «`ds-btn__label` — контейнер подписи (`inline-flex`), своей типографики не имеет: размер, вес и цвет наследуются от `.ds-btn` (`button.css:48-53`). Оба слота независимы: `Element left/right` — булевы свойства инстанса, а не варианты набора, поэтому «кнопки без иконки» отдельным вариантом в Figma нет.»

**Числа:** 36 / 28 / 24; 8·12 / 4·8 / 4·6; gap 8 / 4 / 4; иконка 20 / 20 / 16; кегль 14/20 / 14/20 / 12/16; радиус 8; группа — зазор 8.

**Источники:** `facts.md` §3, §4, §4.1; Figma `17022:63091`, `53619:15772`; `button.css:9-91`; `tokens.css` (раздел Button); `fixes.css:363-412`.

---

## 3. Варианты и размеры (`#variants`)

**Тезисы (4):**

1. Набор `Button` — 153 варианта; четыре оси: Size (M/S/XS) × Style (Neutral/Accent/Positive/Warning/Negative/Disable) × Type (Filled/Outlined/Text) × State (Default/Hover/Press; у Disable — Disable/Loading).
2. 153 = 5 стилей × 3 типа × 3 состояния × 3 размера (135) + Disable: 3 типа × 2 состояния × 3 размера (18).
3. `Button group` — 4 варианта, осей цвета и типа у группы нет.
4. `Style` — смысловой окрас действия (Warning — не ошибка, а предупреждающее действие), `Type` — вес действия: Filled главное, Outlined второстепенное, Text третьестепенное.

**Блоки:**

- `.g-cap` — 2–3 предложения с осями и арифметикой 153.
- Таблица `.g-spec` «Наборы и оси» — 2 строки:

| Набор | Узел | Вариантов | Оси / значения |
|---|---|---|---|
| Button | `17022:63091` | 153 | Size M/S/XS × Style Neutral/Accent/Positive/Warning/Negative/Disable × Type Filled/Outlined/Text × State Default/Hover/Press (+ Disable/Loading) |
| Button group | `53619:15772` | 4 | Orientation Horizontally/Vertically × Margins Off/On |

- Матрица `.g-stage` → `.g-grid.g-mx` (4 колонки: пустая + Filled / Outlined / Text; 6 строк: шапка + 5 стилей + Disable). **18 клеток** — статичные образцы на `.ds-btn`, размер M, состояние Default, состав как в наборе: обе иконки `add` слева и справа, подпись «Button» (текст самого набора). Стили: Accent, Neutral, Positive, Warning, Negative — с классами `--{style}`; строка Disable — **без класса стиля**, только `--filled/--outlined/--text` + атрибут `disabled` (как `demo.html:199-205`; иначе правило стиля может перебить фон Disable).
- `.g-note` к матрице: «18 клеток = 5 стилей × 3 типа + 3 типа Disable (State=Default). Остальные 135 вариантов — те же сочетания в S и XS, плюс Hover/Press у каждого и 9 вариантов Loading; состояния показаны в разделе 4, размеры — в таблице ниже».
- Таблица `.g-spec` «Размеры» — 3 строки (M/S/XS) с колонками: высота, паддинги, зазор, иконка, кегль, ширина с двумя иконками. Значения — §4 `facts.md`.
- `.g-note` «Как выбрать»: M — по умолчанию и в диалогах/панелях; S — рядом с полями S и в плотных панелях; XS — в ячейках таблиц и строках списков (рядом с полем XS); Accent Filled — одно главное действие на область; Neutral Outlined/Text — второстепенные; цветные — по смыслу (Positive — подтверждение успеха, Negative — удаление, Warning — предупреждающее действие).

**Числа:** 153, 135, 18, 4, 3 × 3 × 3, 125/109/91, 36/28/24, 8·12 / 4·8 / 4·6, 8/4/4, 20/20/16, 14/20 / 14/20 / 12/16.

**Источники:** `facts.md` §3, §4; Figma `17022:63091` (153 COMPONENT), `53619:15772`; `iiko-ds-spec.md:506-525`; `demo.html:199-205` (разметка Disable).

---

## 4. Состояния и поведение (`#states`)

**Тезисы (5):**

1. В Figma три состояния у цветных стилей — Default/Hover/Press; у `Style=Disable` — два: Disable и Loading.
2. Hover/Press меняют только фон (и фон рамки у Outlined); текст и рамка по стилю не меняются, тень Filled остаётся.
3. Disable: фон `#EBEBEB` у Filled, прозрачный у Outlined/Text, рамка `#EBEBEB`, текст и иконки `#9E9E9E`.
4. Loading: подпись и иконки скрыты, по центру кольцо 24/20/16 в `currentColor`, ширина не меняется, повторное нажатие заблокировано.
5. Focus в наборе **нет** — кольцо 2 px `#A8C9FF` с отступом 2 добавлено кодом (`button.css:27-30`); это поведение кода, не состояние Figma.

**Блоки:**

- `.g-cap` — 2–3 предложения по тезисам 1–2.
- Живой ряд `.g-stage` → `.g-grid` (5 колонок: Default / Hover / Press / Disable / Loading):

```html
<span class="g-matrix__label">Default</span> … <span class="g-matrix__label">Loading</span>
<button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined">Default</button>
<button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined">Hover — наведите</button>
<button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--outlined">Press — нажмите</button>
<button type="button" class="ds-btn ds-btn--m ds-btn--filled" disabled>Disable</button>
<button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" id="loading-target" data-loading-target>Сохранить</button>
```

  Под рядом — `.g-row` с триггером `<button … ds-btn--neutral ds-btn--text data-start-loading>Показать Loading</button>`; клик ставит на «Сохранить» `ds-btn--loading` + `aria-busy="true"` + `disabled` на 1,5 с (§10).
- `.g-note` к ряду: «Hover и Press живые — наведите и нажмите; Disable — атрибут `disabled` на кнопке без класса стиля; Loading запускается кнопкой «Показать Loading» и живёт 1,5 с. Ширина кнопки в Loading не меняется: контент скрыт `visibility: hidden`, а не `display: none` (`button.css:103`).»
- Таблица `.g-spec` «Состояние → в Figma → что меняется → токен» — 6 строк:

| Состояние | В Figma | Что меняется | Токен / класс |
|---|---|---|---|
| Default | да | фон / текст / рамка по стилю и типу | `--ds-color-button-<style>-<type>-default-*` |
| Hover | да | фон темнее (Filled) или светлее (Outlined/Text) | `…-hover-*`; `:hover` |
| Press | да | самый тёмный фон стиля | `…-press-*`; `:active` |
| Disable | да (`Style=Disable`, `State=Disable`) | фон `#EBEBEB`, рамка `#EBEBEB`, текст `#9E9E9E` | `--ds-color-button-disable-*`; `:disabled` / `--disabled` |
| Loading | да (`Style=Disable`, `State=Loading`) | контент скрыт, кольцо 24/20/16 | `--ds-btn--loading` (`button.css:99-127`) |
| Focus | **нет** | кольцо 2 px `#A8C9FF`, offset 2 | `--ds-palette-accent-300` (`button.css:27-30`) |

- `h3.g-subtitle#behavior` «Поведение» + `ul.g-rules` (6 пунктов):
  - клик срабатывает сразу; кнопка не хранит выбранное состояние (для этого Button toggle);
  - Tab переводит фокус, Enter и Space нажимают; в группе Tab проходит по каждой кнопке (roving tabindex в ДС не описан);
  - Disabled — вне табуляции, не нажимается; в Loading повторное нажатие блокирует `pointer-events: none` плюс `disabled`;
  - Loading — состояние async-действия: пока идёт запрос, подпись не меняется, ширина не прыгает (замер в спеке: 132,5×44 против 132,5×44, `iiko-ds-spec.md:516`);
  - группа — только раскладка; обработчик у каждой кнопки свой, группа ничего не нажимает;
  - на тач-экране hover гаснет (`@media (hover: none)`), `:active` остаётся — отклик на нажатие есть (`button-mobile.css:500-536`).
- `.g-note` про расхождения: «Спиннер в Figma двухцветный (`#E0E0E0` + `#448AFF`), в коде — `currentColor`; пометка канвы `57926:16959` — «текущую имплементацию спиннера оставляем». В Figma контент в Loading видим, в коде скрыт. Focus в наборе отсутствует. Всё это — в «Открытых вопросах», на странице не «чинится».»

**Числа:** 24/20/16 (кольцо), 2 px, offset 2, `#EBEBEB`, `#9E9E9E`, `#A8C9FF`, 1,5 с, 0,15 с (переход), 132,5×44.

**Источники:** `facts.md` §5, §7; `button.css:27-30, 99-127, 131-268`; `fixes.css:351-363`; `iiko-ds-spec.md:516`; Figma `52658:2100` (Disable), `57938:7537` (Loading); `demo.html:199-217`.

---

## 5. Примеры (`#examples`)

**Тезисы (3):**

1. Пять живых сценариев: подвал формы с загрузкой, панель действий над таблицей, иконки в слотах, размеры рядом с полями, группа.
2. Определяющий — №1: в нём видно и порядок кнопок (второстепенная слева, главная справа), и живой Loading без прыжка ширины.
3. Все примеры — на настоящем `<button>` с классами ДС; собственных обработчиков у компонента нет — клики живые только там, где это нужно примеру (Loading).

| № | id | H3 | Что происходит | Классы ДС | JS |
|---|---|---|---|---|---|
| 1 | `example-form` | Подвал формы | «Отмена» (Neutral Outlined M) слева, «Сохранить» (Accent Filled M) справа; клик по «Сохранить» — 1,5 с Loading и обратно | `.ds-btn-group--horizontal`, `.ds-btn--{m,neutral,accent}`, `--{outlined,filled}`, `.ds-btn--loading` | да (§10) |
| 2 | `example-toolbar` | Панель действий над таблицей | «Фильтр» и «Настройки» (Neutral Text, у настроек иконка `settings`), «Добавить» (Accent Filled, иконка `add` слева) | `.ds-btn-group--horizontal`, `--text` | нет |
| 3 | `example-icons` | Иконки в слотах | «Добавить» с `add` слева; «Удалить» с `delete` справа; «Применить» без иконки | `.ds-btn--{m,accent,negative,neutral}`, `.ds-btn__icon` | нет |
| 4 | `example-sizes` | Размеры и поля | M / S / XS в ряд с подписями; справа — `ds-input--m/s/xs` (48/36/28) | `.ds-btn--{m,s,xs}`, `.ds-input--{m,s,xs}` | нет |
| 5 | `example-group` | Группа | Hor / Vert × `--margins` и без; серая площадка показывает внешний отступ | `.ds-btn-group--horizontal`, `--vertical`, `--margins` | нет |

### Пример 1 — «Подвал формы» (`#example-form`)

- `.g-cap`: «Форма с одним главным действием: «Отмена» — второстепенная, «Сохранить» — главная и последняя справа. Нажмите «Сохранить» — кнопка уйдёт в загрузку на 1,5 с и вернётся; ширина не изменится.»
- Разметка: `div.ds-btn-group.ds-btn-group--horizontal` (обвязка `style="justify-content:flex-end;max-width:560px"` — правый край, как в подвале диалога), две кнопки M.
- `.g-note`: «Порядок кнопок — правило продукта (спека `528-535`, AGENTS.md): второстепенные слева, главное — последним справа. Loading — состояние ДС (`button.css:99-127`): контент скрыт `visibility: hidden`, поэтому коробка не меняется; в Figma Loading стоит под `Style=Disable`, поэтому кнопка ещё и `disabled`.»

### Пример 2 — «Панель действий над таблицей» (`#example-toolbar`)

- `.g-cap`: «Панель над таблицей: фильтр и настройки — нейтральные Text, «Добавить» — единственное акцентное действие панели, иконка `add` в левом слоте.»
- Разметка: `div.ds-btn-group.ds-btn-group--horizontal`; «Фильтр» — `ds-btn--neutral ds-btn--text`, иконка `filter_list` слева; «Настройки» — `ds-btn--neutral ds-btn--text`, иконка `settings` слева; «Добавить» — `ds-btn--accent ds-btn--filled`, иконка `add` слева.
- `.g-note`: «Иконка — только у важных действий панели; в терминальных кнопках («Сохранить», «Отменить») иконку не ставят (бриф §5). Слоты независимы: одна и та же кнопка собирается с иконкой слева, справа и без иконки.»

### Пример 3 — «Иконки в слотах» (`#example-icons`)

- `.g-cap`: «Слева, справа и без иконки — три кнопки M. Иконка не обязательна и не меняет размер кнопки: слот занимает 20, кегль остаётся 14/20.»
- Разметка: `.g-row` с тремя кнопками: «Добавить» (Accent Filled, `add` слева), «Удалить» (Negative Outlined, `delete` справа), «Применить» (Neutral Outlined, без иконки).
- `.g-note`: «В Figma у всех 153 вариантов оба слота включены (`Element left/right` = true), подпись «Button». Ширина считается полями: 12 + 20 + 8 + 45 + 8 + 20 + 12 = 125 у M с двумя иконками (`facts.md` §4). Иконки — из библиотеки ДС (`icons/icons.css`), размер задаёт `font-size` слота: 20 у M/S, 16 у XS.»

### Пример 4 — «Размеры и поля» (`#example-sizes`)

- `.g-cap`: «Три размера рядом с полями ввода того же размера: маленькую кнопку ставят рядом с маленьким полем. Кегль M и S одинаковый (14/20), у XS — 12/16.»
- Разметка: `.g-grid` (3 колонки: подпись размера / кнопка / поле):
  - M: `ds-btn--m ds-btn--neutral ds-btn--outlined` + `ds-input ds-input--m` (рамка 48) с `<input class="ds-input__field" placeholder="Введите текст">`;
  - S: `ds-btn--s` + `ds-input--s` (36);
  - XS: `ds-btn--xs` + `ds-input--xs` (28).
  Обвязка: поле в контейнере `style="width:200px"` (`.ds-input` тянется на 100%).
- `.g-note`: «Высота кнопки — HUG (`fixes.css:371`): 8 + 20 + 8 = 36 у M, 4 + 20 + 4 = 28 у S, 4 + 16 + 4 = 24 у XS. Поле: 48 / 36 / 28 (`input.css:31-38`). Бордер Outlined — 1 px внутри, паддинг уменьшен на 1 px, поэтому габарит не меняется (`fixes.css:400-412`).»

### Пример 5 — «Группа» (`#example-group`)

- `.g-cap`: «Горизонтальная и вертикальная группа, с внешними отступами (`--margins`) и без. Серая площадка показывает сам отступ: у группы своего фона нет.»
- Разметка: `.g-grid` (2 колонки × 2 строки), каждая клетка — `div.g-grp` → `div.ds-btn-group ...`:
  1. Hor + Off: «Отмена» (Neutral Outlined), «Удалить» (Negative Outlined), «Сохранить» (Accent Filled);
  2. Hor + `--margins`: те же три;
  3. Vert + Off: «Отмена», «Удалить», «Сохранить»;
  4. Vert + `--margins`.
- `.g-note`: «Зазор 8 — токен `--ds-button-group-gap` (`tokens.css:976`), `--margins` — 8 сверху/снизу и 16 слева/справа (`tokens.css:1269-1272`), в Figma `423×52` против `391×36`. Группа ничего не рисует сама: это контейнер со слотом, внутри — обычные `ds-btn`. Вертикальная группа растягивает кнопки до ширины самой широкой (`align-items: stretch` по умолчанию) — в наборе все три кнопки одинаковые (125), поэтому макет на этот вопрос не отвечает; он вынесен в «Открытые вопросы».»

**Числа:** 1,5 с; 20 / 16; 125, 12+20+8+45+8+20+12; 36/28/24; 48/36/28; 8 и 16; 391×36 / 423×52.

**Источники:** бриф §4; `demo.html` (панели basic/group); `iiko-ds-spec.md:528-539`; `button.css:73-80`; `tokens.css:976, 1269-1272`; `input.css:31-38`; Figma `53619:15772`.

---

## 6. Тексты и правила (`#texts`)

**Тезисы (4):**

1. Подпись — инфинитив совершенного вида: «Сохранить», «Удалить», «Добавить», «Перейти к оплате». Не «Сохранять», не «Искать».
2. С заглавной буквы; одно слово или короткая фраза; в две строки не переносить — лучше короче текст или шире кнопка.
3. Многоточие не ставить: если по клику спросят параметры, подпись называет шаг («Перейти к оплате», «Выбрать способ оплаты»).
4. Исключение — формулировка от первого лица: «Принимаю условия».

**Блоки:**

- `.g-cols` → `.g-do` / `.g-dont`:
  - «Хорошо»: «Сохранить» — инфинитив совершенного вида, сразу понятно, что произойдёт.
  - «Плохо»: «Сохранять» — несовершенный вид (непонятно, когда закончится); «Сохранить…» — многоточие обещает диалог, которого нет.
- Таблица `.g-spec` «Правила» — 6 строк:

| Что | Правило | Пример | Источник |
|---|---|---|---|
| Подпись | инфинитив совершенного вида, с заглавной буквы | «Сохранить», «Удалить», «Применить» | бриф §5 |
| Длина | одно слово или короткая фраза; без переноса в две строки | «Перейти к оплате» | бриф §5 |
| Многоточие | не ставить; если будут параметры — подпись называет шаг | «Выбрать способ оплаты» | бриф §5 |
| Иконка | не ставить в терминальных «Сохранить» / «Отменить»; в панели — только у важных | «Добавить» с `add` | бриф §5 |
| Первое лицо | исключение: формулировка от первого лица | «Принимаю условия» | бриф §5 |
| Порядок в группе | второстепенные слева, главное — последним справа; не больше трёх | «Отмена» → «Сохранить» | `iiko-ds-spec.md:531`; AGENTS.md |

- `.g-note`: «Правила формулировок — из брифа §5 (гайд-референс Контура) и спеки ДС; в Figma их нет: там только подпись «Button» у всех вариантов (`facts.md` §2, §8 п. 4). Тексты примеров («Сохранить», «Отмена», «Добавить», «Удалить», «Применить») — из брифа §5, это реальные iiko-примеры.»

**Источники:** бриф §5; `iiko-ds-spec.md:503-514, 528-535`.

---

## 7. Доступность и клавиатура (`#a11y`)

**Тезисы (4):**

1. Семантика — настоящий `<button type="button">` (в форме `type="submit"`), не `div` с обработчиком.
2. Tab — переход, Enter и Space — нажатие; Disabled вне табуляции; в Loading кнопка тоже `disabled`, поэтому повторно не нажимается.
3. Focus виден кольцом (Accent, 2 px, offset 2) только при работе с клавиатуры (`:focus-visible`); в Figma этого состояния нет — это добавка кода.
4. Кнопка без подписи должна получить `aria-label` — но такая кнопка это уже Button icon; на этой странице таких нет.

**Блоки:** `ul.g-rules` (6 пунктов) + `.g-note`:

- семантика и доступное имя (подпись — имя кнопки, иконка `aria-hidden` через `icons.js`);
- клавиатура: Tab, Enter, Space; в группе фокус идёт по каждой кнопке;
- фокус: `outline: 2px solid #A8C9FF`, offset 2 (`button.css:27-30`); в Figma `State=Focus` нет (`contracts/Button.json:18`); контраст кольца к белому — **1,68:1** (расчёт по формуле WCAG 2.x), ниже 3:1 (WCAG 1.4.11) — вопрос в «Открытые вопросы», на странице не правится;
- Disabled: атрибут `disabled` убирает из табуляции и блокирует нажатие; класс `--disabled` без атрибута — нет (§«Открытые вопросы»);
- Loading: `aria-busy="true"` + `disabled`; кольцо — `::after` (в дерево доступности не попадает);
- контраст подписи на заливках: белый на Accent — 3,32:1, на Negative — 3,19:1, на Positive — 2,73:1, на Warning — 1,88:1 (расчёт 26.11.2026) — ниже 4,5:1 для текста 14 px; это палитра ДС, вопрос в «Открытые вопросы».
- `.g-note`: «Тач-зона на мобиле — отдельный невидимый слой 48×48 (`button-mobile.css:70-90`); габарит кнопки при этом не меняется, поэтому на экране кнопка 44, а нажимается 48.»

**Числа:** 2 px, offset 2, `#A8C9FF`, 1,68:1, 48, 44, 3,32 / 3,19 / 2,73 / 1,88.

**Источники:** бриф §6; `button.css:27-35, 99-127`; `contracts/Button.json:17-20`; `fixes.md` №305; `button-mobile.css:70-128`; расчёт контраста — `facts.md` §7 п. 3-5.

---

## 8. Мобильное поведение (`#mobile`)

**Тезисы (4):**

1. Мобильный набор есть: `Button_mob` 51 вариант, плюс `FAB_mob` 17, `Bottom action bar_mob` 10, `Button group_mob` 4 (`64221:2204`).
2. Меняется только M: 36 → 44 (паддинги 12/16 + строка 20); S (28) и XS (24) остаются десктопными, кегль 14/20 не меняется.
3. Тач-зона — невидимый слой `::after` 48×48: кнопка остаётся 44, а нажимается 48. В Loading слоя нет (`pointer-events: none` — нажимать нечего).
4. FAB (56×56, иконка 24, радиус 16) и нижний бар (90 / 142 с safe area 34) — мобильные компоненты того же семейства; их место на экране — правило раскладки, а не компонента.

**Блоки:**

- `.g-cap` — 2–3 предложения по тезисам 1–2.
- Живой мобильный пример: `.g-stage` → `div[data-mode="mobile"]` (обвязка `style="display:inline-flex"`) → кнопка M Accent Filled «Сохранить» с иконкой `add` слева. Под ним подпись: «data-mode="mobile": высота 44 (12 + 20 + 12), паддинги 16/12, тач-слой 48×48 (невидим — `::after` без фона).»
- Таблица `.g-spec` «Что меняется на мобиле» — 8 строк:

| Что | Десктоп | Мобильный | Источник |
|---|---|---|---|
| M: высота | 36 | **44** = 12 + 20 + 12 | `Button_mob` 133×44; `button-mobile.css:97-108` |
| M: паддинги | 8 / 12 | **12 / 16** | `button-mobile.css:101`; `modes.css:97-98` |
| M: кегль и строка | 14 / 20 | **14 / 20** (не меняются) | `button-mobile.css:106-107` |
| Тач-слой | — | **48×48** через `::after`, габарит не меняется | `button-mobile.css:70-95` |
| S / XS | 28 / 24 | **28 / 24** (не меняются) | `button-mobile.css:109-111` |
| Группа | HUG по содержимому | кнопки делят строку (`flex: 1 1 0`); одна — `--full-width` | `button-mobile.css:245-248` |
| FAB | — | **56×56**, радиус 16, иконка 24, тень 2 слоя | `button-mobile.css:311-330`; `FAB_mob` 17 |
| Bottom action bar | — | **90 / 142**: 12 + 44 + 34 и 12 + 44 + 8 + 44 + 34 | `button-mobile.css:464-480`; `Bottom action bar_mob` 10 |

- `ul.g-rules` (3 пункта): hover на тач-экране погашен, press остаётся; место FAB и бара задаёт экран (`position: sticky; bottom: 0`, FAB `right: 16`, `bottom` = высота бара + 16); S/XS на мобиле не адаптируются — это решение ДС, а не незаполненный макет.
- `.g-note`: «Мобильный пример один: страница гайда десктопная, мобильный экран не собирается. FAB Loading в Figma — вариант без индикатора (узел `61832:103564` отличается от Disable только именем), в коде кольцо 24 добавлено по правилу кнопки; это в «Открытых вопросах».»

**Числа:** 51 / 17 / 10 / 4; 44, 36, 24, 28; 12 / 16; 48; 56, 24, 16; 90 / 142, 34; 8.

**Источники:** `facts.md` §3.3, §4, §7 п. 8; Figma `64221:2204` (`61827:103096`, `61832:103569`, `61832:103610`, `61837:4995`); `button-mobile.css`; `modes.css:88-100`; `iiko-ds-spec.md:518`.

---

## 9. Ссылки и «Открытые вопросы» (`#links`)

### 9.1. Ссылки (`ul.g-links`)

- **Figma, страница:** «Button_DS» — https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=16288-6685
- **Figma, наборы:** [Button 17022:63091](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=17022-63091) (153) · [Button group 53619:15772](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=53619-15772) (4)
- **Figma, мобильная секция:** [Button_mobile 64221:2204](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=64221-2204) — Button_mob (51), FAB_mob (17), Bottom action bar_mob (10), Button group_mob (4)
- **Стенд вариантов:** `./demo.html` — 3 вкладки, не изменяется
- **Спека:** `../../iiko-ds-spec.md` — `Button` (501), `Button group` (528)
- **Контракт:** `../../../contracts/Button.json`
- **Журнал пробелов:** `../../../fixes.md` — №40, №69, №93, №162/163, №295, №296, №305
- **Правки поверх генерации:** `../../fixes.css` — п. 17 (346-363), п. 17в (365-434)
- **Мобильный слой:** `../../../components-mobile/components/Button_DS/button-mobile.css` · `../../../components-mobile/modes.css` · стенд `../../../components-mobile/components/Button_DS/demo.html`

### 9.2. «Открытые вопросы» (`aside.g-callout.g-callout--warning`) — 9 пунктов

1. **Focus.** В наборе `State=Focus` нет (`contracts/Button.json:18`); кольцо 2 px `#A8C9FF` offset 2 — добавка кода (`button.css:27-30`). Контраст к белому **1,68:1** — ниже 3:1 (WCAG 1.4.11). Оставить `accent-300` или взять `stroke-accent` (`#448AFF`, 3,32:1)?
2. **Спиннер Loading.** Figma: двухцветное кольцо `#E0E0E0` + дуга `#448AFF`; код: `currentColor` (`#9E9E9E` на `#EBEBEB` = 2,25:1). Пометка канвы `57926:16959` — «текущую имплементацию спиннера оставляем». Контраст ниже 3:1 у обоих вариантов — менять палитру спиннера или принять?
3. **Контент в Loading.** В Figma подпись и иконки видны в disable-цветах; в коде скрыты `visibility: hidden` (расхождение осознанное, `button-mobile.css:216-219`). Зафиксировать в наборе скрытый контент?
4. **`--loading` без `Style=Disable`.** В Figma Loading — состояние только под Disable; в коде класс навешивается на любой стиль (цвет спиннера возьмёт текст стиля). Ограничивать ли класс?
5. **`--disabled` без атрибута.** Класс снимает только указатель (`button.css:32-35`): кнопка остаётся в табуляции и нажимается Enter. Должен ли класс выключать сам?
6. **Тень Filled.** `Shadows/01 dp Sl` (2 слоя) есть в макете у всех Filled, в токенах теней нет — обойдено в `fixes.css:351-355` (журнал №69, №93-а). Завести группу токенов тени?
7. **Строка 20.** В `button.css:20` — `line-height: 1`; строка 20 приходит из `fixes.css:363` (№296). Перенести в компонент, чтобы правка пережила регенерацию?
8. **Вертикальная группа и ширина.** `align-items: stretch` растягивает кнопки до самой широкой; в наборе все три кнопки одинаковые (125×36), поэтому макет не отвечает, нужен ли HUG по содержимому.
9. **Мобильное.** S/XS на мобиле остаются десктопными (28/24) — это решение ДС; тач-цель 48 задана литералом (`min-width: 48px`), токена тач-цели нет. FAB Loading в Figma — вариант без индикатора (`61832:103564`). Нужны ли токен тач-цели и правка FAB-варианта?

---

## 10. JS страницы (обвязка, не компонент)

```js
/* Loading — состояние ДС (.ds-btn--loading + aria-busy + disabled), см. button.css:99-127.
   Здесь только запуск на 1,5 с, чтобы пример был живым; в компоненте обработчиков нет. */
(function () {
  function run(btn, ms) {
    if (!btn || btn.classList.contains('ds-btn--loading')) return;
    btn.classList.add('ds-btn--loading');
    btn.setAttribute('aria-busy', 'true');
    btn.disabled = true;
    setTimeout(function () {
      btn.classList.remove('ds-btn--loading');
      btn.removeAttribute('aria-busy');
      btn.disabled = false;
    }, ms || 1500);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-demo-loading]'), function (btn) {
    btn.addEventListener('click', function () { run(btn); });
  });
  var trigger = document.querySelector('[data-start-loading]');
  var target = document.querySelector('[data-loading-target]');
  if (trigger && target) {
    trigger.addEventListener('click', function () { run(target); });
  }
})();
```

Проверить в браузере: клик по «Сохранить» даёт `ds-btn--loading` + `aria-busy="true"` + `disabled`, ширина до и после одинаковая; через 1,5 с состояние снимается.

---

## 11. Проверка классов по коду (grep)

Проверено по `components-web/components/Button_DS/button.css`, `components-web/fixes.css`, `components-web/components/index.css`, `components-mobile/components/Button_DS/button-mobile.css`.

| Класс | Где объявлен | В плане |
|---|---|---|
| `.ds-btn` | `button.css:9` | все примеры, матрицы |
| `.ds-btn--m` / `--s` / `--xs` | `button.css:39, 57, 64` | матрицы, пример 4 |
| `.ds-btn--neutral` / `--accent` / `--positive` / `--warning` / `--negative` | `button.css:131-247` | матрица, примеры |
| `.ds-btn--filled` / `--outlined` / `--text` | `button.css:131-268` | матрица, примеры |
| `.ds-btn__label` | `button.css:48`, `fixes.css:429` | все кнопки |
| `.ds-btn__icon` | `button.css:84` | примеры 1–3, 8 |
| `.ds-btn--loading` | `button.css:99` | §4, пример 1 |
| `.ds-btn:disabled` / `.ds-btn--disabled` | `button.css:32, 251-268` | матрица (строка Disable), §4, a11y |
| `.ds-btn-group` | `button.css:73` | примеры 1, 2, 5 |
| `.ds-btn-group--horizontal` / `--vertical` | `button.css:76-77` | примеры 1, 2, 5 |
| `.ds-btn-group--margins` | `button.css:78` | пример 5 |
| `.ds-input` / `.ds-input--m/s/xs` / `__frame` / `__content` / `__field` | `input.css:10, 31-38, 20, 53, 69` | пример 4 |
| `[data-mode="mobile"] .ds-btn--m` | `button-mobile.css:97` | §8 (живой мобильный пример) |

**Не существуют — не использовать:** `.ds-btn--focus`, `.ds-btn--hover`, `.ds-btn--press`, `.ds-btn--error`, `.ds-btn__spinner`, `.ds-btn--full-width` (веб), `.ds-btn--block`.
**Не классы ДС:** `st-hover` / `st-press` (только `<style>` стенда `demo.html:57-90`); на странице не нужны — Hover/Press живые.

**Классы каркаса** (`guide.css`) — существуют: `g-skip`, `g-topbar`, `g-topbar__title`, `g-topbar__note`, `g-page`, `g-nav`, `g-nav__title`, `g-nav__h2`, `g-nav__sub`, `g-main`, `g-title`, `g-title__date`, `g-lead`, `g-sect-title`, `g-subtitle`, `g-cap`, `g-note`, `g-rules`, `g-rules--no`, `g-chain`, `g-step`, `g-step__num`, `g-step__title`, `g-step__text`, `g-step__states`, `g-tree`, `g-spec`, `g-stage`, `g-stage--muted`, `g-example`, `g-row`, `g-col`, `g-grid`, `g-matrix__label`, `g-cols`, `g-do`, `g-dont`, `g-do__title`, `g-dont__title`, `g-callout`, `g-callout--warning`, `g-links`.

---

## 12. Проверка по Figma-фактам: что показываем и чего нет

| Что в плане | Есть в Figma? | Доказательство |
|---|---|---|
| 153 варианта, 4 оси | да | `17022:63091`: 153 `COMPONENT`; props Size/Style/Type/State |
| Матрица 18 клеток (5 стилей + Disable) × 3 типа, M, Default | да | все 18 — реальные варианты набора |
| Размеры 36 / 28 / 24, паддинги 8·12 / 4·8 / 4·6 | да | габариты всех вариантов размера + координаты детей (`facts.md` §4.1) |
| Группа 4 варианта, зазор 8, margins 16/8 | да | `53619:15772`; 391×36 / 423×52 / 125×124 / 157×140 |
| Focus | **нет** | ни одного `State=Focus`; только код |
| Loading | да, под `Style=Disable` | 9 вариантов `57938:…`; спиннер 24/20/16 |
| Hover / Press | да | `State=Hover` / `State=Press` у 5 стилей × 3 типов × 3 размеров |
| Мобильный M 44, паддинги 12/16 | да | `Button_mob` 133×44, `Element left` x16 |
| S / XS на мобиле | нет отдельных наборов | `Button_mob` только M; в коде переопределений нет |
| FAB 56, бар 90/142 | да | `FAB_mob` 56×56, `Bottom action bar_mob` 375×90 / 375×142 |
| Тексты примеров («Сохранить», «Отмена»…) | **нет** | в Figma только «Button»; тексты — бриф §5 |
| Тень Filled | да в макете, **нет** в токенах | `fixes.css:351-355`, журнал №69 |
| Трекинг 0.5 | не отдаётся выгрузкой | значение кода (`tokens.css:264, 286`) |

---

## 13. Стоп-лист для сборки

- Не править `demo.html`, `components-web/components/Button_DS/*.css`, `fixes.css`, `tokens.css`; не коммитить.
- Не показывать Focus как состояние Figma; не «чинить» спиннер, контраст и фокус-кольцо на странице — только «Открытые вопросы».
- Не выдумывать варианты («без иконки» — не вариант набора), размеры (S/XS на мобиле не меняются) и тексты (только бриф §4/§5 и спека).
- Не использовать несуществующие классы из §11; `st-hover`/`st-press` не называть классами ДС.
- Не переносить шапки канвы (`Header components`) и одиночный инстанс `64246:12076`.
- Пустых разделов нет: если явления нет — одна строка «не предусмотрено», а не догадка.
- После сборки: `node tools/guides/check-preview.mjs --map button` без ошибок на 1440 и 375; скриншоты просмотреть.

---

## 14. По факту сборки (26.11.2026): отличия от плана и замеры

- **Ряд состояний и матрицы собраны на обвязочных классах страницы**, а не на `.g-grid` с инлайн-шаблонами: `.g-states` / `.g-state`, `.g-groups` / `.g-grp-cell`, `.g-sizes`. Причина — 375: пять колонок состояний и три колонки «подпись / кнопка / поле» не влезали. На узком экране (media 700px) клетки состояний переносятся, группа становится в одну колонку, подпись размера уходит отдельной строкой, поле в примере размеров — 160 вместо 220.
- **Подписи группы стоят над группой**, а не слева: на 375 подпись слева съедала ширину, и горизонтальная группа обрезалась.
- **Замеры** headless Chrome 1440×900 (проба, `.dsh/guides/button/probe.json`):
  - кнопка M — 36 (124,53 по ширине; в Figma 125 — разница в ширине глифа подписи), S — 28, XS — 24; поля ввода — 48 / 36 / 28;
  - группа: Hor/Off 274×36, Hor/On 306×52 (`padding: 8px 16px`), Vert/Off 99×124, Vert/On 131×140;
  - Loading: ширина до и после клика 98,56 = 98,56; класс + `aria-busy="true"` + `disabled`; спиннер 24 px, 2 px, `#9E9E9E`; контент `visibility: hidden`; через 1,7 с состояние снято;
  - Neutral Filled: фон `#FFFFFF`, текст `#333333`, иконка `#616161`; Outlined: фон прозрачный, рамка 1 px `#E0E0E0`; Disable: фон `#EBEBEB`, текст и иконка `#9E9E9E`; Outlined Disable: прозрачный фон, рамка `#EBEBEB`;
  - мобильный пример: 44, паддинги 12/16, тач-слой `::after` min 48×48 (невидим);
  - `--disabled` без атрибута: фокус ставится, клик доставляется — пункт «Открытых вопросов» подтверждён.
- **375×812:** переполнения страницы нет (overflowX 0); матрица вариантов прокручивается внутри `.g-stage` (509 против 341).
- **Проверка:** `node tools/guides/check-preview.mjs --map button` — 0 ошибок и 0 предупреждений на 1440 и 375; скриншоты просмотрены (`.dsh/guides/button/shots/`).
