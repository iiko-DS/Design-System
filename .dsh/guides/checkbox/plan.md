# Checkbox — план страницы-гайда `preview.html`

**Дата:** 26.11.2026, МСК.
**Ключ:** `checkbox`.
**Вход:** `.dsh/guides/checkbox/facts.md` (26.11.2026), `components-web/guide/briefs/checkbox.md`, выгрузка `.dsh/guides/figma/checkbox/` (`figma-tree.txt`), код `components-web/components/Checkbox_DS/`, `components-web/guide/guide.css`, шаблон `components-web/components/_Guide-Template/preview.html`.
**Выход этапа «Сборка»:** `components-web/components/Checkbox_DS/preview.html`.
**Статус:** только план. Страница не собиралась; `demo.html`, `checkbox*.css`, `tokens.css`, `fixes.css` не менялись; git-команд не было.

---

## 0. Каркас и техусловия

- Копия `components-web/components/_Guide-Template/preview.html` → `components-web/components/Checkbox_DS/preview.html`; у `<body>` убрать `data-guide-template="1"`, заменить все `TODO` и шаблонные подписи.
- `<title>` — «Checkbox — гайд компонента ДС»; топбар: «Checkbox — гайд», справа «ДС · веб · компонент ДС».
- H1 `.g-title` — «Checkbox»; под ним `.g-title__date` — «Обновлён 26.11.2026» (дата снятия фактов, не статус ревью).
- Лид `.g-lead` (≥ 40 символов): «Checkbox — выбор нескольких независимых пунктов или включение отдельной настройки. В гайде: устройство компонента и группы, оси и состояния набора, пять живых сценариев (включая «выбрать все» с indeterminate), правила формулировок, доступность и мобильное поведение. Числа — из Figma и токенов ДС; расхождения кода и макета — в «Открытых вопросах».»
- «Содержание» `.g-nav`: все 9 H2 (`#when`, `#anatomy`, `#variants`, `#states`, `#examples`, `#texts`, `#a11y`, `#mobile`, `#links`) + подпункты `#anatomy-chain`, `#anatomy-parts`, `#behavior`, `#example-settings`, `#example-select-all`, `#example-group-error`, `#example-disabled`, `#example-horizontal`. Подписи подпунктов — короткие («Три пункта», «Выбрать все», «Группа с ошибкой», «Disable», «Горизонтальная группа»).
- Порядок разделов и названия H2 — как в шаблоне: «Когда использовать», «Анатомия», «Варианты и размеры», «Состояния и поведение», «Примеры», «Тексты и правила», «Доступность и клавиатура», «Мобильное поведение», «Ссылки».
- Все 9 разделов заполнены; пустых нет. «Открытые вопросы» — блоком `aside.g-callout.g-callout--warning` внутри `#links` после списка ссылок (как в шаблоне).

### 0.1. Подключение CSS (блокер, журнал №108)

`components-web/components/index.css:11` подключает у чекбокса **только** `Checkbox_DS/checkbox-label.css`. `checkbox.css` и `checkbox-icons.css` нужно подключать явно — иначе `.ds-checkbox` остаётся `display: inline`, маркер не рисуется, выходит системный контрол ~13×13 (проверено в ДС 12.09.2026). Порядок — как в `demo.html:25-28`:

```html
<link rel="stylesheet" href="../../font.css">
<link rel="stylesheet" href="../../tokens.css">
<link rel="stylesheet" href="../../styles.css">
<link rel="stylesheet" href="../index.css">
<link rel="stylesheet" href="checkbox.css">
<link rel="stylesheet" href="checkbox-icons.css">
<link rel="stylesheet" href="../../fixes.css">
<link rel="stylesheet" href="../../guide/guide.css">
<link rel="stylesheet" href="../../../icons/icons.css">
```

`fixes.css` обязателен: п. 28 снимает артефакт «фон support-текста = цвет текста» и задаёт цвета иконок витрины, п. 38 даёт подложку Hover/Press и `::after` у `.ds-checkbox__box`.

### 0.2. Скрипты

```html
<script src="../../../icons/icons.js" defer></script>
<script src="../../guide/guide.js"></script>
<script>/* инициализация «выбрать все» — см. пример 2 */</script>
```

`guide.js` только подсвечивает текущий раздел; своих зависимостей у страницы нет.
Иконки слотов — из библиотеки ДС: `<svg class="i-check_box_outline_blank" data-ds-icon="1" aria-hidden="true" focusable="false"></svg>` (как в `demo.html`), имена `i-check_box_outline_blank`, `i-check_box_fill`, `i-indeterminate_check_box_fill` есть в `icons/icons.css:564-565,634`; `icons.js` такие SVG с `data-ds-icon="1"` не трогает.

### 0.3. Стендовая заморозка Hover/Press (не классы ДС)

В `<style>` после ссылок — 8 правил (12 селекторов) из `demo.html:63-74`, область `.panel` заменить на `.g-stage`:

```css
/* Стендовая заморозка Hover/Press — не классы ДС. Подложка ::after — fixes.css п. 38. */
.g-stage .st-hover .ds-checkbox__box::after { background-color: var(--ds-color-checkbox-normal-deselected-hover-background, #ebebeb); }
.g-stage .st-hover .ds-checkbox__input:checked ~ .ds-checkbox__box::after { background-color: var(--ds-color-checkbox-normal-selected-hover-background, #e8f0ff); }
.g-stage .st-hover .ds-checkbox__input:indeterminate ~ .ds-checkbox__box::after { background-color: var(--ds-color-checkbox-normal-inderterminate-hover-background, #e8f0ff); }
.g-stage .st-hover.ds-checkbox--error .ds-checkbox__box::after,
.g-stage .st-hover.ds-checkbox--error .ds-checkbox__input:checked ~ .ds-checkbox__box::after,
.g-stage .st-hover.ds-checkbox--error .ds-checkbox__input:indeterminate ~ .ds-checkbox__box::after { background-color: var(--ds-color-checkbox-error-deselected-hover-background, #ffe5e5); }
.g-stage .st-press .ds-checkbox__box::after { background-color: var(--ds-color-checkbox-normal-deselected-press-background, #e0e0e0); }
.g-stage .st-press .ds-checkbox__input:checked ~ .ds-checkbox__box::after { background-color: var(--ds-color-checkbox-normal-selected-press-background, #ccdfff); }
.g-stage .st-press .ds-checkbox__input:indeterminate ~ .ds-checkbox__box::after { background-color: var(--ds-color-checkbox-normal-inderterminate-press-background, #ccdfff); }
.g-stage .st-press.ds-checkbox--error .ds-checkbox__box::after,
.g-stage .st-press.ds-checkbox--error .ds-checkbox__input:checked ~ .ds-checkbox__box::after,
.g-stage .st-press.ds-checkbox--error .ds-checkbox__input:indeterminate ~ .ds-checkbox__box::after { background-color: var(--ds-color-checkbox-error-deselected-press-background, #ffcccc); }
```

`st-hover` / `st-press` — **не классы ДС** (в компонентных CSS их нет; живут только в `<style>` стенда). На странице они допустимы только для статичной матрицы состояний и подписаны в примечании.

### 0.4. Ограничения `check-preview`

- 9 секций `main section`, у каждой H2 `.g-sect-title` с id; все H2 — в «Содержании»; ≥ 40 символов текста в секции.
- H1 `.g-title`, лид ≥ 40 символов; нет `data-guide-template`, нет `TODO`; нет дублей id.
- Локальные ссылки (`./demo.html`, `../../iiko-ds-spec.md`, `../../../fixes.md`, мобильный CSS) отвечают 200; Figma-ссылки — https, не проверяются.
- Нет горизонтального переполнения документа на 1440×900 и 375×812. Широкие блоки — только внутри `.g-stage` (`overflow: auto`), `.g-spec` на 375 сам становится скроллируемым (guide.css: `@media (max-width: 600px)`).
- Шрифт Roboto грузится (`../../font.css`).

---

## 1. Когда использовать (`#when`)

**Тезисы (4):**

1. Checkbox — выбор **нескольких независимых** пунктов или включение отдельной настройки; допустимо 0..n выбранных.
2. Если выбор строго один — `Radio button`; если это переключатель режима «вкл/выкл» — `Slide toggle`.
3. Частичный выбор в родительском пункте (часть дочерних выбрана) — `Indeterminate` того же чекбокса, не отдельная иконка.
4. Места: настройки, формы, фильтры/списки; действие применяется сразу, отдельной кнопки подтверждения у компонента нет.

**Блоки:**

- `.g-cap` — 2–3 предложения из спеки (`iiko-ds-spec.md:646-649`): что это, когда брать, чем заменить.
- `ul.g-rules` — 3 пункта: настройки/формы; фильтры и списки с несколькими значениями; родительский пункт с частичным выбором.
- `ul.g-rules.g-rules--no` — 3 пункта: одиночный выбор → Radio button; режим вкл/выкл → Slide toggle; статичная иконка вместо `input.indeterminate` (нельзя).
- Таблица `.g-spec` «Чем отличается от соседних» — 4 строки:

| Задача | Компонент | Почему |
|---|---|---|
| Выбрать несколько независимых пунктов (0..n) | Checkbox | любое число, в т.ч. ни одного |
| Выбрать ровно один из списка | Radio button | варианты взаимоисключающие |
| Включить/выключить режим | Slide toggle | это настройка, а не выбор из списка |
| Показать частичный выбор дочерних | Checkbox + `Indeterminate` | родительский пункт отражает состояние детей |

**Числа:** размеров нет; счётчики — 0..n, 2 соседних компонента (Radio button / Slide toggle).

**Источники:** `iiko-ds-spec.md:644-654`; бриф §1; `facts.md` §2, §8 п. 5.

---

## 2. Анатомия (`#anatomy`)

**Тезисы (4):**

1. Три уровня: `Checkbox` (маркер 20×20 без подписи) → `Checkbox label` (маркер + подпись + support + слоты left/right) → `Checkbox group` (пункты + общий support up/down).
2. Кликабельна **вся строка**: `<label>` оборачивает настоящий `input`, маркер и подпись; `input` скрыт (`opacity: 0`, 0×0).
3. У группы нет слота заголовка: `Support up` — подсказка, `Support down` — общий текст/ошибка; роли `group`/`fieldset` в компоненте нет (это разметка примера, см. §7).
4. `Indeterminate` — свойство того же `input`, не отдельная иконка; Selected/Indeterminate рисуются заливными глифами Material.

**Блоки:**

- `ol.g-chain` — 3 шага:
  1. `Checkbox` `53806:5694` — 21 вариант, маркер 20×20; состояния Default/Hover/Press, у Disable только Default.
  2. `Checkbox label` `53810:880` — 9 вариантов (Variant × Type); строка 154×20 = слот 20 + зазор 8 + текст 98 + зазор 8 + слот 20; support 154×16.
  3. `Checkbox group` `53810:889` — 3 варианта: Vertical 126×76, Horizontal 442×20, Group 190×104; support up/down — булевы свойства.
- `pre.g-tree` — дерево разметки:

```text
label.ds-checkbox                          ← живой пункт, кликабельна вся строка
├─ input.ds-checkbox__input                ← настоящий checkbox, скрыт (opacity 0, 0×0)
├─ span.ds-checkbox__box                   ← маркер 20×20, иконка — SVG data-URI
└─ span.ds-checkbox__label                 ← подпись 14/20

div.ds-checkbox-wrap                       ← пункт с support-текстом
├─ label.ds-checkbox
└─ span.ds-checkbox__support               ← 12/16, margin-top 4, margin-left 28

div.ds-checkbox-group.ds-checkbox-group--vertical   ← gap 8
├─ span.ds-checkbox__support               ← support up (общий)
├─ label.ds-checkbox …
└─ span.ds-checkbox__support               ← support down (общий текст / ошибка)
```

- Таблица `.g-spec` «Части и слоты» — 8 строк:

| Часть | Что это | Размер / токен |
|---|---|---|
| Маркер | квадрат 20×20, внутри глиф 15×15 | 20×20; `checkbox.css:40-41`; глиф 15×15, `checkbox-icons.css:17` |
| Подложка состояния | круг под маркером, только Hover/Press | 28×28; `fixes.css:810-823`, `--ds-size-7x` |
| Зазор «маркер ↔ подпись» | расстояние в строке | 8; `--ds-checkbox-label-gap` / `--ds-space-2x` (`checkbox.css:14`, `checkbox-label.css:38`) |
| Подпись | текст пункта | 14/20, трекинг 0.25, `#333333`; `checkbox.css:54-63` |
| Support/Error текст | подпись под пунктом или группой | 12/16, трекинг 0.5, `#616161`; `checkbox.css:174-187, 226-228` |
| Отступ support | от маркера до текста support | 28 слева, 4 сверху; `checkbox.css:178-181` |
| Слоты left/right (витрина) | по 20 px, `Checkbox label` | 20 + 8 + текст + 8 + 20 = 154; Figma `53810:880` |
| Группа | зазор между пунктами | 8 вертикально / 32 горизонтально; `checkbox.css:159-168` |

- `.g-note`: «`.ds-checkbox-label` — статичная витрина набора: в ней нет `<input>`, клики ничего не переключают; живой сценарий собирается на `.ds-checkbox`» (`facts.md` §6).

**Числа:** 20×20, 15×15, 28×28, 8, 14/20, 0.25, 4, 28, 12/16, 0.5, 154×20, 20+8+98+8+20, 126×76, 442×20, 190×104.

**Источники:** `facts.md` §2–§4, §6; `checkbox.css`, `checkbox-label.css`, `checkbox-icons.css`, `fixes.css:802-839`; Figma `53806:5694`, `53810:880`, `53810:889`.

---

## 3. Варианты и размеры (`#variants`)

**Тезисы (4):**

1. Три набора: `Checkbox` — 21 вариант, `Checkbox label` — 9, `Checkbox group` — 3.
2. Оси `Checkbox`: `Variant` Normal/Error/Disable × `Type` Deselected/Selected/Indeterminate × `State` Default/Hover/Press; у Disable только Default: 9 + 12 = 21.
3. Оси `Checkbox label`: только `Variant` × `Type` (9), состояний Hover/Press/Focus нет; в Figma Type написано **`Inderterminate`** (в CSS класс тоже `--inderterminate`, не «исправлять»). Оси `Size` нет ни у одного набора — размер один, 20×20.
4. `Checkbox group`: `Orientation` Vertical (default) / Horizontal / Group; `Orientation=Group` в коде **не реализован** (класса `.ds-checkbox-group--group` нет) — показывать как рабочий вариант нельзя.

**Блоки:**

- `.g-cap` — 2–3 предложения: какие оси, что меняет каждая, почему нет таблицы M/S/XS.
- Таблица `.g-spec` «Наборы и оси» — 3 строки:

| Набор | Узел | Вариантов | Оси / значения |
|---|---|---|---|
| Checkbox | `53806:5694` | 21 | Variant Normal/Error/Disable × Type Deselected/Selected/Indeterminate × State Default/Hover/Press; у Disable только Default |
| Checkbox label | `53810:880` | 9 | Variant Normal/Error/Disable × Type `Deselected`/`Inderterminate`/`Selected` (порядок Figma); состояния только Default |
| Checkbox group | `53810:889` | 3 | Orientation Vertical / Horizontal / Group |

- Матрица `.g-stage` → `.g-grid` (4 колонки: пустая + 3 типа; 4 строки: шапка + Normal/Error/Disable). 9 клеток — **статические** образцы `.ds-checkbox-label` без подписи, только левый слот с иконкой:

```html
<span class="ds-checkbox-label ds-checkbox-label--normal ds-checkbox-label--deselected"
      role="img" aria-label="Normal, Deselected">
  <span class="ds-checkbox-label__form">
    <span class="ds-checkbox-label__left">
      <span class="ds-checkbox-label__icon"><svg class="i-check_box_outline_blank" data-ds-icon="1" aria-hidden="true" focusable="false"></svg></span>
    </span>
  </span>
</span>
```

  Для `--selected` — иконка `i-check_box_fill`, для `--inderterminate` — `i-indeterminate_check_box_fill`; цвет дают `fixes.css:700-713` и `checkbox.css:212-214`. Подпись матрицы: «9 сочетаний Type × Variant. Это витрина набора «Checkbox label»: у него нет оси State, все 9 вариантов и есть Default; в наборе «Checkbox» те же 9 — Default, к ним добавлены 12 Hover/Press (Normal/Error × 3 Type × 2)». Маркер показан без подписи; подпись и support — в анатомии и примерах.
- Таблица `.g-spec` «Габариты» (вместо таблицы размеров M/S/XS, которой нечем заполнять) — 6 строк:

| Что | Значение | Источник |
|---|---|---|
| Маркер | 20×20 | Figma `53806:5694` (все 21), `checkbox.css:40-41` |
| Глиф внутри | 15×15 | Figma `VECTOR icon`; `checkbox-icons.css:17` |
| Подложка состояния | 28×28, круг | `fixes.css:810-823`, `--ds-size-7x` |
| Высота пункта | минимум 20, растёт по контенту | `checkbox-label.css:2` |
| Ширина пункта | `fit-content` | `checkbox-label.css:3` |
| Группа | Vertical 126×76, Horizontal 442×20, Group 190×104 | Figma `53810:889` |

- `.g-note` «Как выбрать»: Normal/Error/Disable — по контексту (ошибка обязательной группы / недоступность); Type — состояние пункта; размер не выбирается (его нет); ориентация группы — Vertical основной случай, Horizontal — пока пунктов мало и они короткие.

**Числа:** 21, 9, 3, 9 + 12, 20×20, 15×15, 28×28, 154×20, 126×76, 442×20, 190×104, 16 (отступ вложенных в `Orientation=Group`, не реализован).

**Источники:** `facts.md` §3, §4; `.dsh/guides/figma/checkbox/figma-tree.txt` (наборы 53806:5694 / 53810:880 / 53810:889); `iiko-ds-spec.md:644-711`.

---

## 4. Состояния и поведение (`#states`)

**Тезисы (5):**

1. В Figma у `Checkbox` есть Default/Hover/Press; у `Disable` — только Default. У `Checkbox label` состояний нет — только 3 Variant × 3 Type.
2. Hover/Press — подложка-круг 28×28 под маркером 20×20: Hover `#EBEBEB` / `#E8F0FF` / `#FFE5E5`, Press `#E0E0E0` / `#CCDFFF` / `#FFCCCC` (Normal deselected/selected/indeterminate, Error).
3. Focus в наборах **нет** (`@figma: pending`): кольцо 2 px `#448AFF`, offset 2 — добавка кода (`checkbox.css:206-209`); контраст к белому 3,32:1. В кадре мобильных рекомендаций есть предложение «новый State=Focus» (`61794:102590`, `61794:102592`), но это не вариант набора.
4. Error — красный маркер `#FF5252`, подпись остаётся `#333333`; Disable — `#9E9E9E` маркер, подпись, support.
5. `Indeterminate` — только JS-свойство `input.indeterminate = true`; браузер сам отдаёт `aria-checked="mixed"`; клик снимает свойство и переключает пункт.

**Блоки:**

- `.g-stage` → `.g-grid` (4 колонки: пустая + Default/Hover/Press; 3 строки: шапка + Deselected/Selected). 6 клеток — **статические образцы** `.ds-checkbox` с нативным `disabled` (без класса `--disabled`, поэтому серым не становятся), `aria-label` на input, Hover/Press заморожены `st-hover`/`st-press`:

```html
<label class="ds-checkbox" style="cursor:default">
  <input class="ds-checkbox__input" type="checkbox" disabled aria-label="Deselected, Default">
  <span class="ds-checkbox__box"></span>
</label>
<label class="ds-checkbox st-hover" style="cursor:default">
  <input class="ds-checkbox__input" type="checkbox" disabled aria-label="Deselected, Hover">
  <span class="ds-checkbox__box"></span>
</label>
```

  Подпись: «Клетки — образцы: нативный `disabled` без класса `--disabled` гасит клик, но не включает серый Disable. Hover/Press заморожены стендовыми классами на компонентных токенах — это не состояния «по наведению»».
- Таблица `.g-spec` «Состояние → что меняется → токен» — 8 строк:

| Состояние | В Figma | Что меняется | Токен / класс |
|---|---|---|---|
| Default (Deselected) | да | маркер `#616161` | `--ds-color-checkbox-normal-deselected-icon-color` |
| Selected | да | маркер `#448AFF`, заливная иконка | `--ds-color-checkbox-normal-selected-icon-color`; `input:checked` |
| Indeterminate | да (`Type`) | маркер `#448AFF`, иконка «минус» | `--ds-color-checkbox-normal-inderterminate-icon-color`; `input.indeterminate` |
| Hover | да (Normal/Error) | круг 28×28: `#EBEBEB` / `#E8F0FF` / `#FFE5E5` | `--ds-color-checkbox-…-hover-background` |
| Press | да (Normal/Error) | круг 28×28: `#E0E0E0` / `#CCDFFF` / `#FFCCCC` | `--ds-color-checkbox-…-press-background` |
| Focus | **нет** | кольцо 2 px `#448AFF`, offset 2 | `--ds-color-stroke-accent`; `checkbox.css:206-209` |
| Error | да | маркер `#FF5252`, подпись `#333333` | `--ds-color-checkbox-error-icon-color` |
| Disable | да (только Default) | маркер/подпись/support `#9E9E9E` | `--ds-color-checkbox-disable-*-icon-color`, `…-label-text-disable-color` |

- `h3.g-subtitle#behavior` «Поведение» + `ul.g-rules` (6 пунктов):
  - кликабельна вся строка (`<label>`), не только маркер 20×20; отдельный текст рядом с чекбоксом — ошибка;
  - переключение сразу, без кнопки подтверждения; значение уходит с формой;
  - выбор множественный: 0..n, пункты независимы; обязательная группа требует ≥ 1 (валидация формы, не компонента);
  - `Indeterminate` — только у родителя: свойство ставит код, клик снимает; значение не отправляется;
  - клавиатура: Tab — переход, Space — переключение; Enter и стрелки не переключают;
  - Focus виден на маркере (кольцо 2 px), не убирать; async/loading нет; анимация — только `color`/`background-color .15s`, `prefers-reduced-motion` не описан.
- `.g-note` про цвета: hex — из компонентных токенов (`tokens.css`), `figma-guide.mjs` не выгружает `fills`; пипеткой по канве не сверялось (`facts.md` §4).

**Числа:** 28×28, 20×20, `#EBEBEB`/`#E8F0FF`/`#FFE5E5`, `#E0E0E0`/`#CCDFFF`/`#FFCCCC`, 2 px, offset 2, 3,32:1, `#616161`/`#448AFF`/`#FF5252`/`#9E9E9E`, .15 s.

**Источники:** `facts.md` §5; `checkbox.css:75-148, 197-228`; `fixes.css:802-839`; Figma `53806:5694` (Hover/Press 54050:176, 54050:188; Error 54052:301; Disable 54052:355-359); `fixes.md` №308.

---

## 5. Примеры (`#examples`)

**Тезисы (3):**

1. Пять живых сценариев покрывают базовый выбор, tri-state, ошибку группы, Disable и горизонталь; все — на `.ds-checkbox`, статичная витрина `.ds-checkbox-label` в примерах не используется.
2. Определяющий пример — №2: «выбрать все» с `input.indeterminate`; он доказывает ключевую особенность компонента (tri-state — свойство, а не иконка).
3. Матрица состояний из §4 — статичная витрина, а не шестой пример; в примерах нет ни одного состояния, которого нет в Figma (Focus не показываем).

Ровно **5** живых сценариев; определяющий — №2 («выбрать все» с `indeterminate`). Матрица состояний из §4 — статичная витрина, не пример. Все примеры — на `.ds-checkbox` (живой контрол), не на статичной витрине `.ds-checkbox-label`.

| № | id | H3 | Что происходит | Классы ДС | JS | Что доказывает |
|---|---|---|---|---|---|---|
| 1 | `example-settings` | Три независимых пункта | 3 пункта, у «Склад поставки» support; клик по строке переключает | `.ds-checkbox-group--vertical`, `.ds-checkbox`, `__input`, `__box`, `__label`, `.ds-checkbox-wrap`, `__support` | нет | базовый сценарий, клик по всей строке, support |
| 2 | `example-select-all` | «Выбрать все» с indeterminate | родитель + 3 дочерних: 0 — пусто, 1–2 — indeterminate, 3 — checked; клик по родителю ставит/снимает все | те же | да, ~15 строк | **ключевая особенность**: tri-state через `input.indeterminate`, а не иконку |
| 3 | `example-group-error` | Группа с ошибкой | 3 error-пункта, общий текст ошибки, красный support | `.ds-checkbox-group--vertical`, `.ds-checkbox--error`, `__support` | нет | ошибка группы, `aria-describedby`/`aria-invalid` |
| 4 | `example-disabled` | Недоступный пункт | один выбран и disabled, один пуст и disabled | `.ds-checkbox--disabled` + атрибут `disabled` | нет | Disable = класс + атрибут |
| 5 | `example-horizontal` | Горизонтальная группа | 3 пункта в строку, зазор 32 | `.ds-checkbox-group--horizontal` | нет | горизонталь допустима, но основной случай — вертикальный |

### Пример 1 — «Три независимых пункта» (`#example-settings`)

- `.g-cap`: «Настройки товара: можно отметить любое число пунктов или ни одного. Клик по строке, а не по квадратику, переключает пункт; у «Склад поставки» — подсказка.»
- Разметка: `div.ds-checkbox-group.ds-checkbox-group--vertical` (обвязка `style="width:577px;max-width:100%"` — ширина группы из Figma-примеров 577), три `label.ds-checkbox`; третий — в `div.ds-checkbox-wrap` с `span.ds-checkbox__support`.
- Тексты — дословно из Figma `58240:1374`: «Фасовки у товаров», «Добавлять товары, которых не было в заказе», «Склад поставки». Support: «Обычно отмечают «Склад поставки», если товар может прийти на разные склады» — **первое предложение** подсказки группы `58240:1374`; вводное «Подсказка:» снято, вторая фраза «Выберите один вариант (обязательно)» противоречит множественному выбору и вынесена в «Открытые вопросы».
- `.g-note`: источник текстов; почему support — фрагмент; что клик по строке — свойство `<label>`, а не отдельный обработчик.
- Ширина 577 и `max-width:100%` — обвязка раскладки, не стиль компонента.

### Пример 2 — «Выбрать все» с indeterminate (`#example-select-all`)

- `.g-cap`: «Родительский пункт отмечает все три дочерних. При 1–2 выбранных он показывает смешанное состояние, при 3 — выбран, при 0 — пуст. Смешанное состояние ставится свойством `input.indeterminate = true`, а не иконкой.»
- Разметка: один `div.ds-checkbox-group.ds-checkbox-group--vertical` (577 / max 100%), первый пункт — `data-check-all` с подписью «Выбрать все», далее три `data-check-item` с текстами из Figma. Это **не** `Orientation=Group`: вложенную группу не показываем (класса нет).
- JS (вставить в конце body после `guide.js`):

```js
(function () {
  var root = document.querySelector('[data-select-all]');
  if (!root) return;
  var all = root.querySelector('[data-check-all]');
  var items = Array.prototype.slice.call(root.querySelectorAll('[data-check-item]'));
  function sync() {
    var on = items.filter(function (i) { return i.checked; }).length;
    all.checked = on === items.length && on > 0;
    all.indeterminate = on > 0 && on < items.length;
  }
  all.addEventListener('change', function () {
    items.forEach(function (i) { i.checked = all.checked; });
    sync();
  });
  items.forEach(function (i) { i.addEventListener('change', sync); });
  sync();
})();
```

- `.g-note`: «Текст «Выбрать все» — паттерн продукта (`Table_DS/demo.html:1488`, `app-header/app-header.js:178,181`), в Figma его нет (`facts.md` §8 п. 5). `Indeterminate` — Type набора `Checkbox`; браузер отдаёт `aria-checked="mixed"`, подменять нельзя.»
- Проверить в браузере: клик по родителю при 1–2 выбранных — все три становятся checked; клик по ребёнку — родитель в indeterminate; 0 — пусто, 3 — checked.

### Пример 3 — «Группа с ошибкой» (`#example-group-error`)

- `.g-cap`: «Обязательная группа «Товары и склад»: ни один пункт не выбран — у пунктов красный маркер, под группой общий текст ошибки.»
- Разметка: `div.ds-checkbox-group.ds-checkbox-group--vertical` с `role="group" aria-label="Товары и склад" aria-describedby="group-error"` (обвязка 577 / max 100%); три `label.ds-checkbox.ds-checkbox--error` с `aria-invalid="true"`; в конце — `span.ds-checkbox__support#group-error` с текстом **дословно** из Figma `58247:897`: «Ошибка: выберите хотя бы один пункт в группе «Товары и склад»».
- `.g-note`: текст из Figma, не переписан; красный общий текст работает, потому что support — следующий сиблинг error-пунктов (`checkbox.css:190-195`), в стенде он серый только потому, что у пунктов не выставлен `--error`; зазор в Figma 8, в коде 12 (`margin-top: 4` + gap 8), отступ слева в Figma 0, в коде 28 — пример показывает код как есть, это в «Открытых вопросах».
- Не добавлять визуальный заголовок группы: в наборе `53810:889` нет слота заголовка (`Support up` — подсказка, а не title); имя группы звучит в тексте ошибки. Вопрос — в «Открытых вопросах».

### Пример 4 — «Недоступный пункт» (`#example-disabled`)

- `.g-cap`: «Один пункт выбран и недоступен, второй пуст и недоступен. Недоступность — класс `--disabled` вместе с атрибутом `disabled`: класс без атрибута оставляет пункт переключаемым.»
- Разметка: `div.ds-checkbox-group.ds-checkbox-group--vertical`, два `label.ds-checkbox.ds-checkbox--disabled` с `input disabled`; первый `checked`.
- `.g-note`: в наборе Disable — только State=Default (`53806:5694`, варианты 54052:355-359); в коде `#9E9E9E` маркер/подпись/support (`checkbox.css:127-148, 217-223`); класс без атрибута не выключает — журнал №308.

### Пример 5 — «Горизонтальная группа» (`#example-horizontal`)

- `.g-cap`: «Три пункта в строку с зазором 32. Основной случай — вертикальный; горизонталь допустима, пока пунктов мало и они короткие. На узком экране в вебе группа не переносится — это делает мобильный слой.»
- Разметка: `div.ds-checkbox-group.ds-checkbox-group--horizontal`, три `label.ds-checkbox`: «Склад поставки» и «Фасовки у товаров» — из Figma `58240:1374`, «Печатать цены в чеке» — пример из брифа §5 (в Figma его нет). На 1440 пример помещается; на 375 группа шире `.g-stage` — внутри stage горизонтальный скролл, страница не переполняется.
- `.g-note`: Figma Horizontal `54064:3256` 442×20 = 3×126 + 2×32; в CSS gap 32 (`checkbox.css:165-168`); мобильный слой переносит (`checkbox-touch.css:98-101`).

**Числа примеров:** 3 / 4 / 3 / 2 / 3 пункта; gap 8 (вертикаль), 32 (горизонталь); support 12/16, 28 слева, 4 сверху; ширина группы 577 (Figma-пример).

**Источники:** `facts.md` §9; `demo.html:102-104, 174-180, 349-352`; Figma `58195:5346`, тексты `.dsh/guides/figma/checkbox-examples/texts.txt`; `Table_DS/demo.html:1488`; `app-header/app-header.js:178,181`.

---

## 6. Тексты и правила (`#texts`)

**Тезисы (4):**

1. Подпись — **утверждение**, не вопрос и не команда: «Печатать цены в чеке», «Фасовки у товаров». Не «Печатать цены?» и не «Включить печать».
2. С заглавной буквы, без точки в конце; одна-две строки — норма, не абзац.
3. Ошибка объясняет, **что сделать**, и называет группу: «Ошибка: выберите хотя бы один пункт в группе «Товары и склад»» — не «Ошибка».
4. Support — короткая подсказка до ошибки (12/16), не дублирует подпись; кликабельна вся строка, отдельный текст рядом с чекбоксом — ошибка.

**Блоки:**

- `.g-cols` → `.g-do` / `.g-dont`:
  - «Хорошо»: «Печатать цены в чеке» — утверждение, понятно, что включится.
  - «Плохо»: «Печатать цены?» / «Включить печать» — вопрос и команда.
- Таблица `.g-spec` «Правила» — 5 строк:

| Что | Правило | Пример | Источник |
|---|---|---|---|
| Подпись | утверждение; с заглавной, без точки; 1–2 строки | «Печатать цены в чеке» | бриф §5 |
| Ошибка | что сделать + имя группы; не «Ошибка» | «Ошибка: выберите хотя бы один пункт в группе «Товары и склад»» | Figma `58247:897`; бриф §5 |
| Подсказка | 12/16, короткая, до ошибки; не дублировать подпись | «Обычно отмечают «Склад поставки», если товар может прийти на разные склады» | Figma `58240:1374`; CSS |
| Кликабельность | вся строка; отдельный текст рядом — ошибка | — | спека 683; бриф §5 |
| Группа | один вопрос — одна группа; общий текст — ошибка для всей группы | «Товары и склад» | спека 664-667 |

- `.g-note`: правила формулировок — из брифа §5 (гайд Контура/спека), в Figma их нет: там только подписи примеров, текст ошибки и плейсхолдеры «Support/Error text» (`facts.md` §8 п. 10). Не выдавать бриф за Figma.

**Числа:** 12/16, 14/20, 1–2 строки.

**Источники:** бриф §5; `iiko-ds-spec.md:644-687`; Figma `58240:1374`, `58247:897`; `facts.md` §2, §8 п. 10.

---

## 7. Доступность и клавиатура (`#a11y`)

**Тезисы (5):**

1. Семантика — настоящий `<input type="checkbox">` внутри `<label>`; подпись — доступное имя; клик по подписи связан с input.
2. Tab — переход, Space — переключение; Enter и стрелки не переключают.
3. Focus виден: кольцо 2 px `#448AFF`, offset 2 (`checkbox.css:206-209`); в Figma Focus нет — это добавка кода, не убирать браузерный фокус.
4. `indeterminate` браузер сам отдаёт как `aria-checked="mixed"`; не подменять на `aria-checked="false"`.
5. Ошибка группы: `aria-describedby` на группе, `aria-invalid="true"` у пунктов; в компоненте роли `group` нет — в примере добавляем `role="group"` + `aria-label` (разметка примера, не класс ДС).

**Блоки:** `ul.g-rules` (6–7 пунктов) + `.g-note`:

- семантика/доступное имя; Tab/Space; Focus; `aria-checked="mixed"`;
- `aria-describedby` + `aria-invalid` (пример 3);
- иконки-образцы без текста: `aria-label` на input, `role="img"` + `aria-label` на статичной клетке; **не повторять** дефект стенда «21 icon-only клетка матрицы без доступного имени» (`fixes.md` №308);
- тач-зона: на мобиле строка 48, маркер 20; клик по всей строке.
- `.g-note`: «В компоненте нет `role="group"`/`fieldset` — это разметка примера; нужен ли компоненту встроенный group-role — в «Открытых вопросах».

**Числа:** 2 px, offset 2, 20×20, 48.

**Источники:** бриф §6; `facts.md` §5–§8; `checkbox.css:206-209`; `fixes.md` №308; `checkbox-touch.css:83-90`.

---

## 8. Мобильное поведение (`#mobile`)

**Тезисы (4):**

1. Мобильного набора/`_mob`-компонента чекбокса в Figma **нет** — только кадр рекомендаций `61794:3890`; мобильные значения — решение кода.
2. Принята только **строка 48** (`checkbox-touch.css:83-90`): `.ds-checkbox` и `.ds-checkbox-label__form` — `min-height: 48`. Маркер остаётся 20×20, подпись 14/20, gap 8, support 28 — «это ось темы, не режима».
3. Мобильный слой: длинная подпись переносится (`checkbox-touch.css:93-95`), горизонтальная группа переносится (`row-gap 8`, `98-101`), hover погашен при `(hover: none)`, press остаётся (`111-126`).
4. Рекомендации Figma 24 / 16 / 12 / 32 **отклонены**: маркер 24 — старый M2 (в M3 контейнер 18 dp), 16/24 — кегль полей ввода, gap 12 и support 32 выведены из маркера 24; группа 12 не нужна при шаге 56; full-width — правило родителя; ellipsis недопустим (перенос без обрезки).

**Блоки:**

- `.g-cap` — 2–3 предложения: источника мобильного набора нет, значения — решение кода; что меняется.
- Таблица `.g-spec` «Рекомендация → решение ДС» — 9 строк:

| Что | Figma `61794:3890` | Решение ДС | Источник |
|---|---|---|---|
| Строка / тач-цель | 48 | **48** (принято) | `checkbox-touch.css:83-90` |
| Маркер | 24 | **20** (отклонено) | M3 18 dp; `checkbox-touch.css:26-27` |
| Подпись | 16/24 | **14/20** (отклонено) | M3 body-medium; `checkbox-touch.css:26-27` |
| Gap маркер↔подпись | 12 | **8** (отклонено) | производное от маркера 24 |
| Support слева | 32 | **28** (отклонено) | производное от маркера 24 |
| Группа: зазор | 12 | **8** (отклонено) | шаг 56, тач-цели не пересекаются |
| Full-width строка | да | отклонено | правило раскладки родителя |
| Подпись 2 строки + ellipsis | да | перенос без обрезки | `checkbox-touch.css:93-95` |
| Hover | убрать | погашен при `(hover: none)`, press остаётся | `checkbox-touch.css:111-126` |

- `ul.g-rules` «Не решено» (3 пункта):
  - чекбокс без подписи: горизонтальная тач-цель остаётся 20 (в M3 — 48×48);
  - строка 48 + отступ списка 8 = шаг 56; если нужен ровно 48 — это правило списка;
  - на iOS HIG чекбокс — macOS-паттерн; для «вкл/выкл» Apple предписывает switch.
- `.g-note`: мобильных `_mob`-наборов в Figma нет; страница не показывает мобильный пример — только описывает слой и его числа.

**Числа:** 48, 20, 14/20, 8, 28, 12/16, 32, 12, 56.

**Источники:** `facts.md` §2, §7 п. 9–10, §8 п. 4; `components-mobile/components/Checkbox_DS/checkbox-touch.css`; `components-mobile/prototypes/recommendations/checkbox.html`; `tools/stands/parts/checkbox/modes.html`; Figma `61794:3890`.

---

## 9. Ссылки и «Открытые вопросы» (`#links`)

**Тезисы (3):**

1. В конце страницы — Figma-узлы (страница, 3 набора, примеры, мобильные рекомендации), `demo.html`, спека, `fixes.md`/`fixes.css` и мобильный слой; локальные ссылки должны отвечать 200.
2. «Открытые вопросы» — 10 подтверждённых расхождений/нерешённых мест; это не статус ревью, а содержание страницы.
3. Служебные кадры `Issues`/`Details` и «Проверено» на страницу не переносим (бриф §8).

### 9.1. Список ссылок (в конце страницы, `ul.g-links`)

- **Figma, страница:** «Checkbox_DS» — https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=53806-5693
- **Figma, наборы:** [Checkbox 53806:5694](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=53806-5694) (21) · [Checkbox label 53810:880](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=53810-880) (9) · [Checkbox group 53810:889](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=53810-889) (3)
- **Figma, примеры и рекомендации:** [Checkbox (Examples) 58195:5346](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=58195-5346) · [Мобильные рекомендации 61794:3890](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=61794-3890)
- **Стенд вариантов:** `./demo.html` (не изменять)
- **Спека:** `../../iiko-ds-spec.md` — карточки `Checkbox` (644), `Checkbox group` (662), `Checkbox label` (677)
- **Журнал пробелов:** `../../../fixes.md` — №33 (246), №108 (533), №119 (566), №160 (691), №187 (774), №275 (1227), №276 (1239), №308 (1734), №313 (1790)
- **Правки поверх генерации:** `../../fixes.css` — п. 28 (692-713), п. 38 (802-839)
- **Мобильный слой:** `../../../components-mobile/components/Checkbox_DS/checkbox-touch.css`; решения — `components-mobile/prototypes/recommendations/checkbox.html`; фрагмент стенда — `tools/stands/parts/checkbox/modes.html`

### 9.2. «Открытые вопросы» (блок `aside.g-callout.g-callout--warning`)

На страницу — 10 пунктов, каждый 1–2 строки:

1. **Focus.** В наборах состояния нет (`@figma: pending`); кольцо 2 px `#448AFF` offset 2 — добавка кода (`checkbox.css:206-209`). Мобильные рекомендации предлагают новый `State=Focus` (`61794:102590`, `61794:102592`). Добавлять ли в набор?
2. **Support группы: отступы.** В Figma 8 сверху/снизу и 0 слева; в коде `margin-top: 4` + gap 8 = 12 и `margin-left: 28`; отдельного класса/токенов нет (`--ds-checkbox-group-*-gap-support` объявлены, но не применяются). Делать класс?
3. **`Orientation=Group`.** Вложенная группа (первый пункт 190, подчинённые 142, отступ 16) в CSS не реализована — класса `.ds-checkbox-group--group` нет. Оставить в наборе как «не реализовано» или убрать?
4. **`--disabled` без атрибута.** Класс `.ds-checkbox--disabled` без `disabled` остаётся фокусируемым и переключается кликом (`fixes.md` №308). Должен ли класс сам выключать?
5. **Двухстрочная подпись.** Figma `60240:46318` — 234×40. У статичной витрины `Checkbox label` `white-space: nowrap` (`checkbox-label.css:16`), поэтому пример Figma этой витриной на десктопе не собрать; живой `.ds-checkbox` в контейнере 240 переносит подпись и растёт до 40 (проверено). Какой вариант эталон?
6. **Маркер справа.** В Figma три примера right (`58346:2889`, `58346:2905`, `58346:2908`); в коде только слот `__right` статичной витрины (`checkbox-label.css:45`), живой строки с маркером справа нет. Нужна ли?
7. **Подсказка группы «Выберите один вариант (обязательно)».** Текст Figma `58240:1374` при трёх независимых пунктах; спека повторяет (`iiko-ds-spec.md:665`). Цитировать дословно или переписать под множественный выбор?
8. **Заголовок группы.** В наборе `53810:889` нет слота заголовка (`Support up` — подсказка), а текст ошибки ссылается на имя «Товары и склад». Нужен ли отдельный заголовок/легенда?
9. **Мобильное.** Мобильного набора в Figma нет; принята только строка 48. Не решено: цель без подписи 20, шаг 56, iOS switch (`components-mobile/prototypes/recommendations/checkbox.html`).
10. **Токены и тёмная тема.** 34 из 55 токенов семейства не используются (`fixes.md` №308); `--ds-checkbox-icon-size`, `--ds-checkbox-group-vertical/horizontal-gap`, `--ds-checkbox-label-text-support-size`, `--ds-color-checkbox-group-text-support-color` объявлены, но не применяются. Тёмная тема не проверялась.

Не выносить на страницу служебные кадры `Issues`/`Details` (`59621:1198`, `59621:1307`) и «Проверено: 07/03/2026» (бриф §8, `facts.md` §2, §8 п. 8).

---

## 10. Проверка классов по коду (grep)

Проверено по `components-web/components/**/*.css` (96 файлов) и `components-web/components/index.css`. Все классы ниже существуют; ничего выдуманного в плане нет.

| Класс | Где объявлен | В плане |
|---|---|---|
| `.ds-checkbox` | `Checkbox_DS/checkbox.css:9` | живые пункты, примеры 1–5 |
| `.ds-checkbox__input` | `checkbox.css:22` | input во всех живых пунктах |
| `.ds-checkbox__box` | `checkbox.css:33` | маркер |
| `.ds-checkbox__label` | `checkbox.css:54` | подпись |
| `.ds-checkbox__support` | `checkbox.css:174` | support пункта и группы |
| `.ds-checkbox-wrap` | `checkbox.css:96` | пункт с support |
| `.ds-checkbox--error` | `checkbox.css:110` | пример 3 |
| `.ds-checkbox--disabled` | `checkbox.css:127` | пример 4 |
| `.ds-checkbox-group` | `checkbox.css:152` | группы |
| `.ds-checkbox-group--vertical` | `checkbox.css:159` | примеры 1–4 |
| `.ds-checkbox-group--horizontal` | `checkbox.css:165` | пример 5 |
| `.ds-checkbox-label` | `checkbox-label.css:1` | статичная матрица §3 |
| `.ds-checkbox-label--normal` | `checkbox-label.css:66` | матрица §3 |
| `.ds-checkbox-label--error` | `checkbox-label.css:75` | матрица §3 |
| `.ds-checkbox-label--disable` | `checkbox-label.css:84` | матрица §3 |
| `.ds-checkbox-label--deselected` | `checkbox-label.css:66` | матрица §3 |
| `.ds-checkbox-label--selected` | `checkbox-label.css:69` | матрица §3 |
| `.ds-checkbox-label--inderterminate` | `checkbox-label.css:72` | матрица §3 (написание Figma/CSS сохраняем) |
| `.ds-checkbox-label__form` | `checkbox-label.css:34` | матрица §3 |
| `.ds-checkbox-label__left` | `checkbox-label.css:40` | матрица §3 |
| `.ds-checkbox-label__right` | `checkbox-label.css:45` | не используем (правый маркер — открытый вопрос) |
| `.ds-checkbox-label__icon` | `checkbox-label.css:18` | матрица §3 |
| `.ds-checkbox-label__label` | `checkbox-label.css:10` | не используем в матрице (маркер без подписи) |
| `.ds-checkbox-label__support` | `checkbox-label.css:50` | не используем в матрице |
| `.ds-checkbox-label__support-text` | `checkbox-label.css:56` | не используем в матрице |

**Импорт:** `components/index.css:11` — только `Checkbox_DS/checkbox-label.css`; `checkbox.css` и `checkbox-icons.css` подключаются явно (см. §0.1), иначе примеры не отрисуются (журнал №108).

**Проверено, что НЕ существует — не использовать:** `.ds-checkbox--normal`, `.ds-checkbox--selected`, `.ds-checkbox--deselected`, `.ds-checkbox--inderterminate`, `.ds-checkbox--focus`, `.ds-checkbox__state`, `.ds-checkbox-group--group`, `.ds-checkbox__support-text`, `.ds-checkbox-label--disabled` (с «d»).
**Не классы ДС:** `st-hover`, `st-press` — в компонентных CSS отсутствуют, живут только в `<style>` стенда (`demo.html:63-74`); на странице допустимы как стендовая заморозка, не как классы компонента.

**Классы каркаса** (`guide.css`) — существуют: `g-skip`, `g-topbar`, `g-page`, `g-nav`, `g-main`, `g-title`, `g-title__date`, `g-lead`, `g-sect-title`, `g-subtitle`, `g-cap`, `g-note`, `g-rules`, `g-rules--no`, `g-chain`, `g-step`, `g-step__num`, `g-step__title`, `g-step__text`, `g-step__states`, `g-tree`, `g-spec`, `g-stage`, `g-stage--column`, `g-example`, `g-row`, `g-col`, `g-grid`, `g-matrix__label`, `g-cols`, `g-do`, `g-dont`, `g-do__title`, `g-dont__title`, `g-callout`, `g-callout--warning`, `g-links` (guide.css:17-374). Это каркас страницы, не классы ДС.

---

## 11. Проверка по Figma-фактам: что показываем и чего нет

| Что в плане | Есть в Figma? | Доказательство |
|---|---|---|
| `Checkbox` — 21 вариант | да | `53806:5694`: 21 `COMPONENT`; Normal/Error × 3 Type × 3 State = 18, Disable × 3 Type × Default = 3 |
| `Checkbox label` — 9 | да | `53810:880`: 3 Variant × 3 Type; Type `Deselected`/`Inderterminate`/`Selected` |
| `Checkbox group` — 3 | да | `53810:889`: Vertical 126×76, Horizontal 442×20, Group 190×104 |
| Оси `Size` нет | подтверждено | props: Variant/Type/State (Checkbox), Variant/Type + booleans (label), Orientation (group); размера нет |
| Hover/Press | да, Normal/Error | подложка `State` 28×28 видна в Hover/Press, скрыта в Default/Disable (tree) |
| Indeterminate | да, `Type` | `indeterminate_check_box_fill` в вариантах |
| Focus | **нет** | В наборах нет `State=Focus`; только рекомендация в `61794:102590`/`61794:102592` («Desktop: нет явного Focus → Mobile: добавить Focus ring») |
| `Orientation=Group` | да в наборе, **нет в коде** | `54064:3076` 190×104; класса `.ds-checkbox-group--group` нет → не показываем как рабочий вариант, только в таблице + открытый вопрос |
| Маркер справа | только примеры + статичная витрина | `58346:2889`/`58346:2905`/`58346:2908`; живой строки в коде нет → не показываем как живой пример |
| Две строки | пример есть, но не воспроизводим витриной | `60240:46318` 234×40; `checkbox-label.css:16` nowrap → только открытый вопрос |
| Текст ошибки | да, дословно | `58247:897` — «Ошибка: выберите хотя бы один пункт в группе «Товары и склад»» |
| Подсказка группы | да, дословно | `58240:1374` — «Подсказка: обычно отмечают «Склад поставки»… Выберите один вариант (обязательно)» |

Итог: в матрице §3 — 9 реальных вариантов `Checkbox label`; в матрице §4 — 6 реальных вариантов `Checkbox` (Normal × Deselected/Selected × Default/Hover/Press); Error/Disable — в таблице и примерах; Focus — только как поведение кода, не как состояние набора.

---

## 12. Проверки, выполненные на этом этапе (и уточнения к facts.md)

1. **Классы.** Grep по 96 компонентным CSS: все 25 классов плана найдены (таблица §10); 9 «запрещённых» классов отсутствуют. `st-hover`/`st-press` — только inline `<style>` в `demo.html:63-74`, не ДС.
2. **Импорт.** `components-web/components/index.css:11` — единственный импорт чекбокса: `checkbox-label.css`; `checkbox.css`/`checkbox-icons.css` не подключены. Это блокер, обойдён явными ссылками (как `demo.html:25-28`).
3. **Figma.** Разбор `.dsh/guides/figma/checkbox/figma-tree.txt`: ровно 21 / 9 / 3 варианта; осей `Size` и `Focus` нет; Hover/Press только у Normal/Error.
4. **Уточнение к `facts.md` §7 / `fixes.md` №308 (красный support группы).** Утверждение «красный support группы не выражается классом» верно только для разметки, где support вынесен из группы или у пунктов нет `--error`. Проверено в headless Chrome 26.11.2026 на `tokens.css` + `checkbox.css` + `fixes.css`: при support — следующем сиблинге error-пунктов внутри `.ds-checkbox-group` селектор `.ds-checkbox--error ~ .ds-checkbox__support` (`checkbox.css:190-195`) даёт `rgb(255, 82, 82)`. В стенде он серый, потому что у пунктов не выставлен `--error`. **Следствие для сборки:** пример 3 собирается с `--error` у пунктов и support после них — общий текст красный; в «Открытые вопросы» этот пункт не выносим (в отличие от `facts.md`).
5. **Уточнение к `facts.md` §7 п. 1 / §8 п. 9 (две строки).** `white-space: nowrap` стоит только у `.ds-checkbox-label__label` (`checkbox-label.css:16`). Проверка в Chrome 26.11.2026: статичная витрина `Checkbox label` в контейнере 240 px остаётся 379×20 (одна строка, вылезает), живой `.ds-checkbox` в контейнере 240 px переносит подпись и растёт до 240×40. Значит, «на десктопе подпись не переносится» верно для **витрины набора**, но не для живого контрола; формулировка в «Открытых вопросах» — точная (см. §9.2 п. 5).
6. **Габариты группы.** `54064:3012` 126×76 = 3×20 + 2×8; `54064:3256` 442×20 = 3×126 + 2×32; `54064:3076` 190×104 = 4×20 + 3×8 — арифметика сходится; в таблицу §3.
7. **Ничего не менялось.** `demo.html` и CSS не редактировались; git-команд не было; страница не собиралась.

---

## 13. Стоп-лист для сборки

- Не править `demo.html`, `components-web/components/Checkbox_DS/*.css`, `fixes.css`, `tokens.css`; не коммитить.
- Не показывать Focus как состояние Figma; не показывать `Orientation=Group`, живой маркер справа и двухстрочный пункт как рабочие примеры.
- Не выдумывать размеры (оси `Size` нет), мобильные значения (принята только строка 48) и тексты (только цитаты из Figma/брифа).
- Не использовать несуществующие классы из §10; `st-hover`/`st-press` не называть классами ДС.
- Не переносить служебные кадры `Issues`/`Details` и «Проверено» на страницу.
- Пустых разделов нет: если явления нет — одна строка «не предусмотрено», а не догадка.
- После сборки: `node tools/guides/check-preview.mjs --map checkbox` без ошибок на 1440 и 375; скриншоты просмотреть.
