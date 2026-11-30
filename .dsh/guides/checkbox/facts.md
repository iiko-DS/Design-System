# Checkbox — факты для гайда `preview.html`

**Дата снятия фактов:** 26.11.2026, МСК.
**Ключ:** `checkbox` (`tools/guides/previews-map.json`).
**Источники:** Figma-файл `CJBjyS1OnRXqiOqaXYVCVd` (выгрузка `node tools/guides/figma-guide.mjs --map checkbox`), код ДС, спека, стенд `demo.html`, `fixes.md` / `fixes.css`, мобильный слой.
**Правило:** ниже только подтверждённое. Где не подтверждено — написано «не подтверждено» и куда смотреть.

---

## 1. Компонент, папка, ключ

| Что | Значение |
|---|---|
| Компонент | Checkbox (чекбокс) — выбор нескольких независимых пунктов или включение отдельной настройки |
| Ключ workflow / карты | `checkbox` |
| Папка (веб) | `components-web/components/Checkbox_DS/` |
| Файлы кода | `checkbox.css` (контрол, группа, support), `checkbox-icons.css` (SVG-иконки маркера), `checkbox-label.css` (строка «маркер + подпись + support») |
| Стенд | `components-web/components/Checkbox_DS/demo.html` (5 вкладок: Basic example, Checkbox, Checkbox label, Checkbox group, Checkbox (Examples)) — **не править** |
| Мобильный слой | `components-mobile/components/Checkbox_DS/checkbox-touch.css` + сгенерированный `demo.html` |
| Спека | `components-web/iiko-ds-spec.md:644-711` (карточки `Checkbox`, `Checkbox group`, `Checkbox label`) |
| Бриф | `components-web/guide/briefs/checkbox.md` |

**Выгрузка Figma прошла полностью:** все 6 узлов из `previews-map.json` найдены (`53806:5693`, `53806:5694`, `53810:880`, `53810:889`, `58195:5346`, `61794:3890`). Артефакты:
`.dsh/guides/figma/checkbox/figma.json` + `figma-tree.txt` (depth 4);
дополнительно примеры глубже — `.dsh/guides/figma/checkbox-examples/figma.json` + `figma-tree.txt` (depth 9; только так раскрылись реальные тексты внутри инстансов).

---

## 2. Figma: страница, наборы, примеры, рекомендации

| Роль | Узел | Что внутри (по выгрузке) |
|---|---|---|
| Страница | `53806:5693` «Checkbox_DS» (CANVAS) | 10 детей: 3 набора, 3 шапки-«Header components», кадр примеров, служебные `Issues` и `Details` (только по группе), кадр мобильных рекомендаций |
| Набор «Checkbox» | `53806:5694` (592×497) | **21 вариант**; каждый вариант — COMPONENT 20×20: инстанс `Icon size` 20×20 → инстанс `State` 28×28 (скрыт в Default и Disable) + глиф (`check_box_outline_blank` / `check_box_fill` / `indeterminate_check_box_fill`, вектор 15×15) |
| Набор «Checkbox label» | `53810:880` (660×502) | **9 вариантов** (3 Variant × 3 Type), вариант 154×20: `Form` 154×20 (слот слева 20 + зазор 8 + текст 98 + зазор 8 + слот справа 20) + скрытый `Support` 154×16 |
| Набор «Checkbox group» | `53810:889` (680×502) | **3 варианта**: Vertical 126×76 (3×20 + 2×8), Horizontal 442×20 (3×126 + 2×32), Group 190×104 (4×20 + 3×8) |
| Примеры | `58195:5346` «Checkbox (Examples)» 2490×715 | 14 детей: шапка, 2 группы 577×116 / 577×140, «Basic checkbox left/right», «Checkbox support text» (+right), «Checkbox error text» (+right), «Checkbox group support text», «… error text», «… support text & error text», «State checkbox», «Сheckbox in 2 lines» |
| Мобильные рекомендации | `61794:3890` «📱 Мобильные рекомендации — Checkbox label» 900×5633 | блок «⚠️ Ключевая проблема», 14 разделов (размеры/тач-цель, паддинги, типографика, gap, иконки, радиус, состояния, компоновка, доступность, текст, трансформация, thumb zone, жесты, нативные vs кастомные), «✅ Итого» + источники (Apple HIG, MD3, WCAG 2.2) |
| Служебное | `59621:1198` «🔍 Issues — Checkbox group» 640×928; `59621:1307` «📋 Details — Checkbox group» 680×683 | только по группе; в Issues: «Компонентов: 3 · Перем: 9 · Ошибки: 2 · Замечания: 1», «Проверено: 07/03/2026». Для `Checkbox` и `Checkbox label` кадров Issues/Details на странице нет |

**Примеры/контент-блоки — реальные тексты (из `checkbox-examples/texts.txt`):**

- Пункты группы (`58240:1374`, `58247:897`): «Фасовки у товаров» (133 px), «Добавлять товары, которых не было в заказе» (323 px), «Склад поставки» (109 px).
- Общая подсказка группы (`58247:897` Support up, 577×32 — две строки): «Подсказка: обычно отмечают «Склад поставки», если товар может прийти на разные склады. Выберите один вариант (обязательно)».
- Общий текст ошибки группы (`58247:897` Support down, 401×16): «Ошибка: выберите хотя бы один пункт в группе «Товары и склад»».
- Подписи блоков-примеров: «Basic checkbox left», «Basic checkbox right», «Checkbox support text», «Checkbox support text (right)», «Checkbox error text», «Checkbox error text (right)», «Checkbox group support text», «Checkbox group error text», «Checkbox group support text & error text», «State checkbox», «Сheckbox in 2 lines» (в Figma латинская `C`).
- Текст «Сheckbox in 2 lines» (`60240:46318` + инстанс `60240:46319`): «Checkbox label и дальше показать как будет в две строки» — подпись 234×40, то есть **две строки**.
- Плейсхолдеры поддержки в наборе и примерах: «Support/Error text» (105×16), «Support text» (71×16), «Error text» (54×16).

**Рекомендации (дословно из Figma):**

- Спека (`iiko-ds-spec.md:644-687`) и Figma-описание набора: чекбокс — когда пунктов несколько и можно выбрать любое число; один вариант — Radio button; переключатель «вкл/выкл» — Slide toggle; `Type=Indeterminate` — часть вложенных выбрана (родительский пункт); `Variant` — Normal / Error (в группе не выбран обязательный пункт) / Disable.
- Кадр рекомендаций `61794:3890` (мобильный): тач-цель 20 → 48, маркер 20 → 24, подпись 14/20 → 16/24, support 28 → 32, gap 8 → 12, группа 8 → 12, hover убрать, press усилить + scale 0.95, focus-ring 2 px offset 2 (новый State=Focus), label максимум 2 строки с ellipsis, full-width строка, haptic, чекбокс слева по умолчанию.
  ⚠ **Эти рекомендации в ДС приняты не полностью** — см. §7, п. 9 и §8.

---

## 3. Оси и варианты (как в наборе)

### 3.1 «Checkbox» `53806:5694` — 21 вариант

| Ось | Значения (первое — default) | Источник |
|---|---|---|
| `Variant` | `Normal` / `Error` / `Disable` | props набора, figma-tree |
| `Type` | `Deselected` / `Selected` / `Indeterminate` | props набора |
| `State` | `Default` / `Hover` / `Press` | props набора |

21 = 3 Variant × 3 Type × 3 State − 6 (у `Disable` только `Default`: нет Hover/Press). Варианты 20×20; подложка `State` 28×28 видна только в Hover/Press (`I54050:177;54063:12419` и аналоги), в Default/Disable — `hidden`.

### 3.2 «Checkbox label» `53810:880` — 9 вариантов

| Ось / свойство | Значения (default) | Источник |
|---|---|---|
| `Variant` | `Normal` / `Error` / `Disable` | props: `Variant=Normal` |
| `Type` | `Deselected` / `Inderterminate` / `Selected` (в Figma написано **`Inderterminate`**, порядок значений в списке — `Deselected, Inderterminate, Selected`) | props: `Type=Deselected` |
| `Checkbox left#17172:1340` | BOOLEAN, default `true` | props |
| `Checkbox right#17172:1349` | BOOLEAN, default `true` | props |
| `Label#54065:0` | BOOLEAN, default `true` | props |
| `Support text#58192:0` | BOOLEAN, default `false` | props |

Состояний Hover/Press/Focus у набора **нет** — только три Variant × три Type.

### 3.3 «Checkbox group» `53810:889` — 3 варианта

| Ось / свойство | Значения | Источник |
|---|---|---|
| `Orientation` | `Vertical` (default) / `Horizontal` / `Group` | props |
| `Slot vertical#57252:0`, `Slot group#57252:4`, `Slot horizontal#57252:8` | SLOT | props |
| `Support up#58195:66` | BOOLEAN, default `false` | props |
| `Support down#58195:70` | BOOLEAN, default `false` | props (в Details: `default: false`) |

`Orientation=Group` — вложенная группа: первый пункт 190 px, подчинённые 142 px (отступ `Group/Pad left label` 16 = Space/4x, `59621:1242`).

**Оси `Size` у чекбокса нет** — размер один (20×20). Таблицу размеров M/S/XS на странице заполнять нечем; это надо сказать прямо, а не выдумывать.

---

## 4. Размеры и параметры: цифра → источник

| Что | Значение | Источник |
|---|---|---|
| Габарит маркера (вариант набора) | 20×20 | Figma `53806:5694`, все 21 COMPONENT 20×20; CSS `checkbox.css:40-41` (литералы `20px`) |
| Контейнер иконки | 20×20 (`Icon size`) | Figma `INSTANCE Icon size` внутри каждого варианта; токен `--ds-checkbox-icon-size` = `Icon size/Size 5x` (`tokens.css:1002`) — **в CSS не используется** |
| Глиф внутри | 15×15 | Figma `VECTOR icon` / `Vector` 15×15; `checkbox-icons.css:17` (`background-size: 20px 20px`, viewBox 24) |
| Подложка состояния | 28×28, круг | Figma `INSTANCE State` 28×28; `fixes.css:810-823` (`--ds-size-7x` = 28, `tokens.css:26`) |
| Высота пункта (минимум) | 20 | CSS `checkbox-label.css:2` (`min-height: var(--ds-size-5x)` = 20, `tokens.css:24`); Figma label 154×20 |
| Ширина пункта | `fit-content` | CSS `checkbox-label.css:3`; Figma: 154 при обоих слотах, в примерах 161 / 351 / 137 — по контенту |
| Зазор «маркер ↔ подпись» | 8 | Figma `Form` = 20 + 8 + 98 + 8 + 20 = 154; CSS `checkbox-label.css:38` (`--ds-checkbox-label-gap` = Space/2x = 8, `tokens.css:1029`), `checkbox.css:14` |
| Подпись | 14/20, трекинг 0.25, `#333333` | Figma TEXT 98×20; CSS `checkbox-label.css:11-15` (`--ds-typography-font-size-3-5x` = 14, `line-height-5x` = 20, `ls 0.25px` литерал, `--ds-color-checkbox-label-text-color` = Text/Primary) |
| Support/Error текст | 12/16, трекинг 0.5 | Figma Support 105×16; CSS `checkbox-label.css:60-63` (Caption L 12), `checkbox.css:180-181`, `227` (`--ds-font-caption-l-12-normal-regular-spacing` = 0.5) |
| Зазор «подпись ↔ support» | 4 | Figma label-инстанс 211×40 = 20 + 4 + 16; CSS `--ds-checkbox-label-gap-support` = Space/1x = 4 (`checkbox-label.css:6`), `margin-top: 4px` (`checkbox.css:178`) |
| Отступ support слева (в пункте) | 28 | Figma: текст support внутри `Checkbox label` начинается на +28 от края (x 4122 → 4150); Figma-рекомендации `61794:3923` («paddingLeft 28px (Space/7x)»); CSS `margin-left: 28px` (`checkbox.css:179`), `padding-left` (`checkbox-label.css:54`, `--ds-checkbox-label-pad-left-support-7x` = Space/7x = 28) |
| Группа Vertical: зазор | 8 | Figma 126×76 (3×20 + 2×8); CSS `checkbox.css:161` (`--ds-space-2x`) |
| Группа Horizontal: зазор | 32 | Figma 442×20 (3×126 + 2×32); CSS `checkbox.css:167` (`--ds-space-8x`) |
| Группа Group: отступ вложенных | 16 | Figma Details `59621:1242` (`Group/Pad left label`, 16, Space/4x); **в CSS класса для `Orientation=Group` нет** |
| Support группы: зазор сверху/снизу | 8 / 8 | Figma-геометрия группы `58247:897`: support up y 512 h 32 → слот y 552 (8); слот 552+76 = 628 → support down y 636 (8) |
| Support группы: отступ слева | 0 (по краю группы) | Figma: текст support группы x = x группы (4890 → 4890) |
| Подложка Hover (Default/Selected/Error) | `#EBEBEB` / `#E8F0FF` / `#FFE5E5` | Токены `tokens.css:1004,1007,1011,1016,1019,1022` (алиасы Neutral/100 `#EBEBEB`, Accent/100 `#E8F0FF`, Negative/100 `#FFE5E5` — `tokens.css:36,74,104`); реализация `fixes.css:825-830` |
| Подложка Press | `#E0E0E0` / `#CCDFFF` / `#FFCCCC` | Токены `tokens.css:1003,1008,1012,1017,1020,1023` (Neutral/200 `#E0E0E0`, Accent/200 `#CCDFFF`, Negative/200 `#FFCCCC` — `tokens.css:37,64,46`); `fixes.css:832-837` |
| Маркер «не выбран» | `#616161` | Токен `--ds-color-checkbox-normal-deselected-icon-color` → Icon/Primary `#616161` (`tokens.css:1027`, `366`, `326`, `42`); SVG `checkbox-icons.css:22` |
| Маркер «выбран» / «смешанный» | `#448AFF` | Токены `tokens.css:1009,1013` → Icon/Accent `#448AFF` (`66`); SVG `checkbox-icons.css:28,34` |
| Маркер Error | `#FF5252` | `tokens.css:1014` → Icon/Negative `#FF5252` (`48`); SVG `checkbox-icons.css:40,46,52` |
| Маркер Disable | `#9E9E9E` | `tokens.css:1024-1026` → Icon/Disable `#9E9E9E` (`40`); SVG `checkbox-icons.css:56-72` |
| Подпись Error | остаётся `#333333` | CSS `checkbox.css:118-123` (комментарий: в Figma текст лейбла Error = Text/Primary) |
| Подпись Disable | `#9E9E9E` | `tokens.css:1033`; `checkbox.css:146-148`, `217-219`; `checkbox-label.css:84-92` |
| Support Disable | `#9E9E9E` | `checkbox.css:221-223` |
| Фокус-кольцо | 2 px `#448AFF`, offset 2 | `checkbox.css:206-209` (`--ds-color-stroke-accent`); **в Figma состояния Focus нет** (`fixes.md` №308: `@figma: pending`) |
| Переход цвета | `color .15s`, `background-color .15s` | `checkbox.css:45`; `fixes.css:820` |
| Тач-строка (мобайл) | 48 | `components-mobile/components/Checkbox_DS/checkbox-touch.css:83-90`; Figma-рекомендации `61794:3905`; решение — `components-mobile/prototypes/recommendations/checkbox.html` |

**Оговорка про цвета Figma:** `figma-guide.mjs` не выгружает `fills` (в `trim()` их нет) — точные hex взяты из компонентных токенов (их комментарии повторяют пути переменных Figma: `Checkbox/Normal/Deselected/Hover/Background` и т. д.) и из аудита `fixes.md` №308, а не из самих узлов. Если нужна сверка пипеткой по канве — смотреть варианты `54050:176` (Hover), `54050:188` (Press), `54052:302` (Error/Default).

---

## 5. Состояния: Figma vs код

| Состояние | В Figma | В коде | Чем задано |
|---|---|---|---|
| Default (Deselected) | да, 21 вариант | да | маркер SVG `#616161` (`checkbox-icons.css:20-24`), подпись `#333333` |
| Selected | да | да, `input:checked` | SVG `#448AFF` (`checkbox-icons.css:26-30`), `:checked ~ __box` |
| Indeterminate («смешанный») | да, `Type=Indeterminate` | да, `input.indeterminate = true` (JS-свойство, не атрибут) | SVG `#448AFF` (`checkbox-icons.css:32-36`), `:indeterminate ~ __box` |
| Hover | да (`State=Hover`, подложка 28×28) | да, только через `fixes.css` п. 38 (`:hover`) | токены `…/Hover/Background` |
| Press | да (`State=Press`, подложка 28×28) | да, `:active` в `fixes.css` п. 38 | токены `…/Press/Background` |
| Error | да (`Variant=Error`) | да, `.ds-checkbox--error` + `.ds-checkbox-label--error` | маркер `#FF5252`, support красный только у сиблинга (см. ниже) |
| Disable | да (`Variant=Disable`, только Default) | да, `.ds-checkbox--disabled` + атрибут `disabled` | маркер/подпись/support `#9E9E9E` |
| Focus | **нет** (`@figma: pending`) | да, добавлено в компонент 25.11.2026 | `outline: 2px solid var(--ds-color-stroke-accent)` offset 2 (`checkbox.css:206-209`) |
| Selected в тёмной теме | не проверялось | не проверялось | — |

Особенности кода:
- `Error`: красный support работает только когда support — **сиблинг** `.ds-checkbox--error` (`checkbox.css:190-195`), и у `.ds-checkbox-label--error` (`fixes.css:712`). **У группы общий support — потомок группы, а не сиблинг пункта, поэтому классом не краснеет** (`fixes.md` №308, «Не правилось»).
- `Disable`: класс `.ds-checkbox--disabled` без атрибута `disabled` остаётся фокусируемым и переключается кликом (`fixes.md` №308, «Не правилось»).
- В `fixes.css` п. 28 снят артефакт выгрузки: `.ds-checkbox-label__support-text` имел `background` = цвет текста (была бы тёмная плашка). **Без подключённого `fixes.css` support-текст выглядит плашкой** — для страницы гайда `fixes.css` обязателен.
- Иконки маркера — не шрифт и не `<span class="material-icons">`: `checkbox-icons.css:12-14` гасит `::before` (`content: none !important`) и рисует SVG data-URI в `background-image`; `color`/`transition` у `.ds-checkbox__box` при этом мёртвые (`fixes.md` №308).

---

## 6. Классы ДС для примеров (только реально существующие)

Собрано grep'ом по `Checkbox_DS/*.css` + `fixes.css`:

| Класс | Что делает | Где |
|---|---|---|
| `.ds-checkbox` | строка контрола (`inline-flex`, gap 8, `cursor: pointer`) | `checkbox.css:9-19` |
| `.ds-checkbox__input` | настоящий `<input type="checkbox">`, скрыт (`opacity:0`, 0×0, `pointer-events:none`) | `checkbox.css:22-31` |
| `.ds-checkbox__box` | маркер 20×20 | `checkbox.css:33-47` |
| `.ds-checkbox__label` | подпись 14/20 | `checkbox.css:54-63` |
| `.ds-checkbox__support` | support под контролом (4 сверху, 28 слева, 12/16) | `checkbox.css:174-195` |
| `.ds-checkbox-wrap` | колонка «контрол + support» | `checkbox.css:96-106` |
| `.ds-checkbox--error` | красный маркер | `checkbox.css:110-116` |
| `.ds-checkbox--disabled` | недоступный (нужен ещё атрибут `disabled`) | `checkbox.css:127-148` |
| `.ds-checkbox-group` + `--vertical` / `--horizontal` | группа: колонка gap 8 / строка gap 32 | `checkbox.css:152-168` |
| `.ds-checkbox-label`, `--normal` / `--error` / `--disable`, `--deselected` / `--selected` / `--inderterminate` | статичная строка «слоты + подпись + support» (без `<input>`) | `checkbox-label.css:1-92`, `fixes.css:700-713` |
| `.ds-checkbox-label__form` / `__left` / `__right` / `__icon` / `__label` / `__support` / `__support-text` | части этой строки | `checkbox-label.css:10-65` |

**Не существуют (проверено grep'ом) — не использовать:** `.ds-checkbox--normal`, `.ds-checkbox--selected`, `.ds-checkbox--deselected`, `.ds-checkbox--inderterminate`, `.ds-checkbox--focus`, `.ds-checkbox__state`, `.ds-checkbox-group--group`, `.ds-checkbox-label__icon--*`.

### Канонические разметки

Живой пункт (так в `demo.html:102-104`, `348`, `176-178`):

```html
<label class="ds-checkbox">
  <input class="ds-checkbox__input" type="checkbox">
  <span class="ds-checkbox__box"></span>
  <span class="ds-checkbox__label">Фасовки у товаров</span>
</label>
```

Пункт с support (`demo.html:349-352`):

```html
<div class="ds-checkbox-wrap">
  <label class="ds-checkbox">…</label>
  <span class="ds-checkbox__support">Подсказка…</span>
</div>
```

Группа (`demo.html:174-180`):

```html
<div class="ds-checkbox-group ds-checkbox-group--vertical">
  <span class="ds-checkbox__support">…</span>   <!-- support up, отступ задаётся обвязкой -->
  <label class="ds-checkbox">…</label>
  …
  <span class="ds-checkbox__support">…</span>   <!-- support down -->
</div>
```

Статичное зеркало набора «Checkbox label» (`demo.html:151`, `iiko-ds-spec.md:699-711`) — слоты `__left`/`__right`, внутри `__icon`:

```html
<div class="ds-checkbox-label ds-checkbox-label--normal ds-checkbox-label--selected">
  <div class="ds-checkbox-label__form">
    <span class="ds-checkbox-label__left"><span class="ds-checkbox-label__icon">…</span></span>
    <span class="ds-checkbox-label__label">Checkbox label</span>
    <span class="ds-checkbox-label__right"><span class="ds-checkbox-label__icon">…</span></span>
  </div>
  <div class="ds-checkbox-label__support"><span class="ds-checkbox-label__support-text">Support/Error text</span></div>
</div>
```

⚠ `.ds-checkbox-label` **не интерактивен**: в его CSS нет `<input>`, в `demo.html` он стоит как витрина набора, клики по нему ничего не переключают. Живой сценарий собирается на `.ds-checkbox` (см. выше).

### Технические условия страницы (иначе примеры не отрисуются)

1. **`components-web/components/index.css` подключает у чекбокса только `checkbox-label.css`** (`components/index.css:11`). `checkbox.css` и `checkbox-icons.css` надо подключать явно — как `demo.html:25-28` и `connect.js:58-59`. Иначе `.ds-checkbox` остаётся `display:inline`, маркер не рисуется, на экран выходит системный контрол 13×13 (`fixes.md` №108, №275; проверено в ДС 12.09.2026).
2. **`fixes.css` обязателен** (п. 28 — фон support-текста и цвета иконок в лейбле; п. 38 — подложки Hover/Press).
3. **Иконки слотов**: `<span class="material-icons">check_box_fill</span>` (icons.js добавит маску; классы есть — `icons/icons.css:563-565,633-634`) или `<svg class="i-check_box_fill" data-ds-icon="1">`, как в `demo.html`. Имена: `check_box_outline_blank`, `check_box_fill`, `indeterminate_check_box_fill` (+ `check_box`, `indeterminate_check_box`).
4. **Indeterminate — только JS**: `input.indeterminate = true` (`demo.html:376`); сбрасывается кликом сам.
5. **Заморозка Hover/Press** — не классы ДС: в `demo.html:63-74` это стендовые `st-hover`/`st-press` на компонентных токенах. Другого способа показать Hover/Press статикой в ДС нет.
6. **Ловушка обёртки:** `.snap-groupbox` (flex-column, `demo.html:51`) перебивал `.ds-checkbox-group--horizontal`; лечится `flex-direction: row` на группе (`demo.html:59`; `fixes.md` №276). Так же любая обёртка-колонка убьёт горизонтальную группу.
7. **Support группы** — отдельного класса нет; используется `.ds-checkbox__support` с обвязкой. В `demo.html` стоят inline-отступы: `margin: 0 0 4px` (сверху) и `4px 0 0` (снизу) — в сумме с gap 8 это даёт 12, а в Figma 8 (`fixes.md` №308).
8. **Правая позиция маркера** (Figma «Checkbox right»): в коде есть только слот `__right` у `.ds-checkbox-label` (витрина). Живой строки с маркером справа в репозитории нет — **не подтверждено**; смотреть `demo.html` (только слева) и Figma `58346:2889`.

---

## 7. Известные пробелы и расхождения (fixes.md № / код vs Figma)

| № | Суть | Статус / где |
|---|---|---|
| №33 | Hover/Press не были реализованы в CSS (в Figma есть, 21 вариант) | **закрыт** в `fixes.css` п. 38 (15.10.2026), подложка 28×28 на токенах; №187 |
| №108 | `checkbox.css` / `checkbox-icons.css` не подключены агрегатором; работают только там, где подключены явно (`connect.js`) | **открыт**; `fixes.md:533` |
| №119 | Аудит стенда: подложек Hover/Press в CSS нет; иконки Selected рисовались рамкой+галкой вместо заливной; цвета иконок лейбла не заданы; у `__support-text` фон = цвет текста | частично закрыто (`fixes.css` п. 28, §38; №187) |
| №160 | Проход 09.10: витрины полные, Basic живой; 21 / 9 / 3 варианта | справочно |
| №187 | Selected/Indeterminate приведены к заливным версиям Figma (`check_box_fill`, `indeterminate_check_box_fill`); подложка Hover/Press в `fixes.css` п. 38 | закрыто |
| №275 | Radio/Checkbox не рисовались: агрегатор подключает только `*-label.css`; ⚠ тот же пробел на любом стенде | **открыт**; `fixes.md:1227-1230` |
| №276 | Вкладка «Checkbox (Examples)» на стенде; `.snap-groupbox` ломал горизонтальную группу | закрыто; `fixes.md:1239-1255` |
| №308 | Аудит 25.11.2026: **P0** фокуса не видно → кольцо 2 px в компоненте; **P1** цвет иконки Normal/Deselected, подпись и support в Disable, трекинг support 0.5 | P0/P1 исправлены в `checkbox.css:197-228`; **не правилось**: шаг support группы 12 вместо 8; красный support группы не выражается классом; `Orientation=Group` (pad-left 16) не реализован; `.ds-checkbox--disabled` без `disabled` остаётся фокусируемым; 21 icon-only клетка матрицы без доступного имени; 9 заливок иконок захардкожены в data-URI; `color`/`transition` у `__box` мёртвые; 34 из 55 токенов семейства не используются |
| №313 | Мобильный слой: hover залипал после тапа; в `checkbox-touch.css` hover погашен при `(hover: none)`, press оставлен | закрыто |

Дополнительные расхождения «код vs Figma» (подтверждены):

1. **Две строки подписи.** Figma показывает пример «Сheckbox in 2 lines» (подпись 234×40), в CSS `white-space: nowrap` (`checkbox-label.css:16`) — на десктопе подпись **не переносится**, только на мобиле (`checkbox-touch.css:93-95`). Показывать двухстрочный пункт на десктопе **нельзя** без локального переопределения (это уже не ДС).
2. **Support группы.** В Figma отступ слева 0 и зазор 8/8; в коде `.ds-checkbox__support` даёт 28 слева и 4 сверху, отдельного класса/токенов нет (`--ds-checkbox-group-*-gap-support` объявлены в `tokens.css:1537-1539`, но не применяются).
3. **`Orientation=Group`** (вложенная группа, отступ 16) в CSS отсутствует — класса нет, собирать как живой пример нельзя (то же в брифе §8).
4. **Иконка-маркер.** Figma — инстанс Material-глифа 20×20 (вектор 15×15); код — data-URI 24-viewBox, растянутый на 20. Визуально совпадает (№187), но токен `--ds-checkbox-icon-size` не участвует.
5. **Focus.** В Figma нет; кольцо 2 px — добавка кода, не состояние набора. На странице гайда это надо подавать как поведение кода, а не как Figma-состояние.
6. **Спека врёт про подключение**: `iiko-ds-spec.md:660` и `675` пишут «CSS: см. `components/index.css`», а агрегатор чекбокс-контрол не подключает (см. №108).
7. **Токены-пустышки:** `--ds-checkbox-icon-size` (`tokens.css:1002`), `--ds-checkbox-group-vertical-gap` / `horizontal-gap` (`1034`, `1039`; в CSS стоят литеральные `var(--ds-space-2x/8x)`), `--ds-checkbox-label-text-support-size` (`1553`), `--ds-color-checkbox-group-text-support-color` (`1554`) — объявлены, но не используются.
8. **Служебные кадры Figma** `Issues` / `Details` (`59621:1198`, `59621:1307`) по группе: «размер текста захардкожен, 10 узлов», «цвета текста берутся из List item/*», «7 локальных переменных не привязаны», у переменных `Vertical/Gap`, `Horizontal/Gap`, `Text size`, `Text weight` — «⚠ не используется». На страницу гайда их не переносить (бриф §8), но факт держать в уме: числа 14/8/32 в Figma живут литералами.
9. **Мобильные рекомендации Figma vs решение ДС.** Кадр `61794:3890` рекомендует маркер 24, подпись 16/24, gap 12, support 32; ДС принял **только строку 48**, остальное отклонил — страница мобильных решений `components-mobile/prototypes/recommendations/checkbox.html` («Маркер остался 20 px…», «Подписи, цвета и состояния не менялись»), мобильный стенд `tools/stands/parts/checkbox/modes.html`. В коде применены только: строка 48 (`checkbox-touch.css:83-90`), перенос подписи (`93-95`), перенос горизонтальной группы (`98-101`), гашение hover (`111-126`).
10. **Не решено в ДС (с страницы мобильных решений):** чекбокс без подписи — горизонтальная тач-цель остаётся 20; строка 48 + отступ списка 8 = шаг 56; на iOS чекбокс — macOS-паттерн (Apple для вкл/выкл предписывает switch).

---

## 8. Чего нет в источнике (чтобы страница не выдумывала)

1. **Оси `Size` нет** — один размер 20×20. Никаких M/S/XS.
2. **Состояния Focus в наборах нет** (`fixes.md` №308, `@figma: pending`). Кольцо 2 px — код, не Figma.
3. **Промежуточного состояния «частично выбран» помимо `Indeterminate` нет**; отдельного `aria-checked="mixed"` в разметке не задаётся — его даёт браузер.
4. **Нет мобильного набора/`_mob`-компонента чекбокса в Figma** — только кадр рекомендаций. Мобильные значения — решение кода (см. §7 п. 9); «мобильный Checkbox» как отдельный компонент не существует.
5. **Нет текста «Выбрать все»** ни в одном узле Figma. Tri-state (родитель + дети) поддержан типом `Indeterminate`, но подпись «Выбрать все» — решение брифа/продукта. В продукте паттерн подтверждён: `components-web/components/Table_DS/demo.html:1488` (`allBox.indeterminate = on > 0 && on < boxes.length`), `organisms/app-header/app-header.js:178,181`; в фиксах — №232, №237 (в списках-фильтрах пункт называется «Все», №237).
6. **Нет ошибки одиночного чекбокса** — в Figma есть только плейсхолдер «Error text» и реальная ошибка группы («Ошибка: выберите хотя бы один пункт в группе «Товары и склад»»). Своих текстов ошибок не придумывать.
7. **Нет иконок внутри пункта** в реальных примерах — слоты `Checkbox left/right` держат индикатор, `Label` — текст; других иконок в примерах нет.
8. **Нет loading/async**, анимации кроме `color/background .15s` нет; `prefers-reduced-motion` не описан.
9. **Нет описания правой позиции маркера для живого контрола** (§6 п. 8) — только витрина `ds-checkbox-label__right` и Figma-кадры.
10. **Нет требования «один-два слова»** и прочих правил длины — только Figma-рекомендация для мобилы (максимум 2 строки) и пример двух строк. Правила про «утверждение, а не вопрос» — из брифа §5, не из Figma; на странице это раздел «Тексты и правила» с оговоркой источника (бриф + спека).
11. **Нет данных о поведении в тёмной теме** — не проверялось.

**Замечание по тексту Figma (не выдумка, а наблюдение):** подсказка группы `58240:1374` дословно содержит «Выберите один вариант (обязательно)» при трёх независимых пунктах. Спека повторяет эту формулировку (`iiko-ds-spec.md:665`). Если ставить её на страницу — цитировать дословно и вынести в «Открытые вопросы» как смысловое расхождение (один вариант vs множественный выбор); переписывать своими словами нельзя.

---

## 9. Идеи живых примеров (5–8) с опорой на реальные сценарии и тексты

| № | Сценарий и заголовок | Что в примере | Опора |
|---|---|---|---|
| 1 | **Настройки товаров** — «Три независимых пункта» | Три пункта: «Фасовки у товаров», «Добавлять товары, которых не было в заказе», «Склад поставки»; у группы подсказка из Figma: «Подсказка: обычно отмечают «Склад поставки», если товар может прийти на разные склады. Выберите один вариант (обязательно)». Клик по строке переключает. | Figma `58240:1374` (реальные тексты), `demo.html:349-352` (разметка), `iiko-ds-spec.md:680` |
| 2 | **«Выбрать все» с indeterminate** — определяющий пример компонента | Родительский чекбокс + 3 дочерних; 0 — пусто, 1–2 — `indeterminate`, 3 — `checked`; клик по родителю ставит/снимает все. Свойство ставить скриптом. | Тип `Indeterminate` в Figma `53806:5694`; бриф §4.2; продукт: `Table_DS/demo.html:1488`, `app-header.js:178-181`; текст «Выбрать все» — не из Figma (§8 п. 5) |
| 3 | **Группа с ошибкой** — «Обязательный пункт не выбран» | `ds-checkbox-group--vertical`, пункты error-варианта, общий текст: «Ошибка: выберите хотя бы один пункт в группе «Товары и склад»». Проверить и честно показать: красный support группы классом не задаётся (в стенде он серый). | Figma `58247:897` (текст дословно), `fixes.md` №308 «Не правилось» |
| 4 | **Недоступный пункт** | Один пункт `checked + disabled` («Склад поставки»), один пустой `disabled`; строка `--disabled` + атрибут `disabled`. | Figma `Variant=Disable` (3 варианта, только Default); `demo.html:136-138`; продукт: `fixes.md` №177 (обязательные поля «Имя/Телефон» — чекбокс в активном Disable) |
| 5 | **Состояния** — матрица Default / Hover / Press для Deselected и Selected | Статика; Hover/Press заморожены стендовыми классами `st-hover` / `st-press` на компонентных токенах (`demo.html:63-74`). | Figma `54050:176`, `54050:188` (подложка 28×28); `fixes.css:825-837` |
| 6 | **Горизонтальная группа** | 2–3 коротких пункта, зазор 32; подпись о том, что основной случай — вертикальный, а горизонталь допустима, пока пунктов мало. | Figma `54064:3256` 442×20; `checkbox.css:165-168`; мобильное ограничение `< 375` — `61794:102607` |
| 7 | **Маркер справа** | Витрина `.ds-checkbox-label` с `__right` (Figma «Basic checkbox right», «Checkbox support text (right)», «Checkbox error text (right)»). Пометка: живой правой строки в ДС нет. | Figma `58346:2889`, `58346:2905`, `58346:2908`; `demo.html:295-315`; **не подтверждено** для живого контрола (§6 п. 8) |
| 8 | **Длинная подпись** | Figma-пример «Сheckbox in 2 lines» (234×40) — **только как открытый вопрос**: на десктопе код держит `nowrap`, переноса нет. Если показывать — только на мобильном слое (`data-mode="mobile"`), где `white-space: normal`. | Figma `60240:46318-46319`; `checkbox-label.css:16`; `checkbox-touch.css:93-95`; `fixes.md` №308 |

Рекомендуемая плотность: 5–6 примеров + матрица состояний. Пример 2 — главный, пример 8 — либо в «Открытых вопросах», либо в мобильном блоке.

---

## 10. Ссылки

- **Figma, страница:** https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=53806-5693
- **Figma, наборы:** [Checkbox 53806:5694](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=53806-5694) · [Checkbox label 53810:880](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=53810-880) · [Checkbox group 53810:889](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=53810-889)
- **Figma, примеры и рекомендации:** [Checkbox (Examples) 58195:5346](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=58195-5346) · [📱 Мобильные рекомендации 61794:3890](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=61794-3890)
- **Стенд:** `components-web/components/Checkbox_DS/demo.html` (не изменять)
- **Спека:** `components-web/iiko-ds-spec.md` — карточки `Checkbox` (644), `Checkbox group` (662), `Checkbox label` (677)
- **Журнал:** `fixes.md` — №33 (246), №108 (533), №119 (566), №160 (691), №187 (774), №275 (1227), №276 (1239), №308 (1734), №313 (1790)
- **fixes.css:** п. 28 (692-713), п. 38 (802-839)
- **Компонентный CSS (правки 25.11.2026 перенесены внутрь компонента):** `checkbox.css:197-228` — фокус, цвета Normal/Deselected, Disable, трекинг support (журнал №308)
- **Мобильный слой:** `components-mobile/components/Checkbox_DS/checkbox-touch.css`; решения — `components-mobile/prototypes/recommendations/checkbox.html`; фрагменты стенда — `tools/stands/parts/checkbox/`
- **Выгрузки Figma:** `.dsh/guides/figma/checkbox/` (`figma.json`, `figma-tree.txt`, `coords.txt`); глубже по примерам — `.dsh/guides/figma/checkbox-examples/` (`figma.json`, `figma-tree.txt`, `texts.txt`, `support-coords.txt`)
- **Правило проверки:** `node tools/guides/check-preview.mjs --map checkbox`

---

## Стоп-лист для следующих этапов

- Не править `demo.html`, `components-web/components/Checkbox_DS/*.css`, `fixes.css`, `tokens.css`.
- Никаких git-команд.
- Не выдумывать состояния (Focus в Figma нет), размеры (оси Size нет), мобильные значения (принята только строка 48) и тексты (кроме цитат из §2 и §9).
- Не собирать `Orientation=Group` и живую строку с маркером справа как рабочие примеры.
- Не переносить служебные кадры `Issues` / `Details` и «проверено» из Figma на страницу.
