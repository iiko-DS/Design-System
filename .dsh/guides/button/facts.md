# Button — факты для гайда `preview.html`

**Дата снятия фактов:** 26.11.2026, МСК.
**Ключ:** `button` (`tools/guides/previews-map.json`).
**Источники:** Figma-файл `CJBjyS1OnRXqiOqaXYVCVd` (выгрузка `node tools/guides/figma-guide.mjs --map button`, `.dsh/guides/figma/button/figma.json` + `figma-tree.txt`, depth 4), код ДС (`Button_DS/button.css`, `fixes.css` п. 17/17б/17в, `tokens.css`), спека `components-web/iiko-ds-spec.md:501-539`, стенд `Button_DS/demo.html`, `fixes.md`, мобильный слой (`components-mobile/components/Button_DS/button-mobile.css`, `modes.css`), контракт `contracts/Button.json`.
**Правило:** ниже только подтверждённое. Где не подтверждено — написано «не подтверждено» и куда смотреть.

---

## 1. Компонент, папка, ключ

| Что | Значение |
|---|---|
| Компонент | Button (кнопка) — запускает действие; одна акцентная кнопка на область/экран |
| Ключ workflow / карты | `button` |
| Папка (веб) | `components-web/components/Button_DS/` |
| Файлы кода | `button.css` — компонент и группа; правки поверх генерации — `components-web/fixes.css` п. 17 (тень, цвет иконки нейтральной серии, SVG 20/16), п. 17б (строка 20), п. 17в (P0: HUG, бордер только у Outlined, прозрачный фон Outlined/Text, паддинги и gap из компонентных токенов, XS-строка 16) |
| Стенд | `components-web/components/Button_DS/demo.html` (3 вкладки: Basic example, Button, Button group) — **не править** |
| Мобильный слой | `components-mobile/components/Button_DS/button-mobile.css` (Button + Button group + FAB + Bottom action bar в одном файле) + `components-mobile/modes.css` (токены размера); стенд `components-mobile/components/Button_DS/demo.html` |
| Спека | `components-web/iiko-ds-spec.md:501-527` (`Button`), `:528-539` (`Button group`) |
| Контракт | `contracts/Button.json` (оси, размеры, типографика, `knownGaps`) |
| Бриф | `components-web/guide/briefs/button.md` |

**Выгрузка Figma прошла полностью:** все 4 узла из `previews-map.json` найдены (`16288:6685` страница, `17022:63091` набор, `53619:15772` группа, `64221:2204` мобильная секция).

---

## 2. Figma: страница и наборы

| Роль | Узел | Что внутри (по выгрузке) |
|---|---|---|
| Страница | `16288:6685` «Button_DS» (CANVAS) | 7 детей: `Button` (набор), `Button group` (набор), 2× `Header components` (шапки-шаблоны канвы), текст-пометка канвы, `SECTION Button_mobile`, одиночный инстанс `Button` 125×36 |
| Набор «Button» | `17022:63091` | **153 варианта**, сетка 1461×1787 |
| Набор «Button group» | `53619:15772` | **4 варианта** (Orientation × Margins), 1002×542 |
| Мобильная секция | `64221:2204` | 4 набора: `Button_mob` 51, `FAB_mob` 17, `Bottom action bar_mob` 10, `Button group_mob` 4 |
| Примеров/кадров «Examples» в файле нет | — | у `button` в `previews-map.json` `examples: []`; на канве только наборы и служебные шапки |

**Пометка канвы (дословно):** `TEXT [57926:16959]` «Для разработки: текущую имплементацию спиннера оставляем» — то есть расхождение спиннера код/макет зафиксировано решением дизайна, а не является забытым дефектом.

Тексты в Figma: только «Button» (подпись всех 153 вариантов) и «Description» (скрыт в шапке). Реальных продуктовых подписей и текстов-правил в файле нет — тексты примеров берутся из брифа §4/§5 и спеки.

---

## 3. Оси и варианты

### 3.1 `Button` `17022:63091` — 153 варианта

| Ось | Значения (первое — default) | Источник |
|---|---|---|
| `Size` | `M` (default) / `S` / `XS` | props набора: `Size=M` |
| `Style` | `Neutral` (default) / `Accent` / `Positive` / `Warning` / `Negative` / `Disable` | props: `Style=Neutral`; порядок значений — `iiko-ds-spec.md:522` |
| `Type` | `Filled` (default) / `Outlined` / `Text` | props: `Type=Filled` |
| `State` | `Default` (default) / `Hover` / `Press` / `Disable` / `Loading` | props: `State=Default`; `iiko-ds-spec.md:524` |

Арифметика 153: 5 стилей (Neutral, Accent, Positive, Warning, Negative) × 3 типа × 3 состояния × 3 размера = 135; **Style=Disable — только 2 состояния** (Disable, Loading) × 3 типа × 3 размера = 18. Итого 153. Перечнем из выгрузки: `Size=M/S/XS` × `Style` × `Type` × `State`.

Булевы и текстовые свойства набора: `Element left#17025:2` (BOOLEAN, default `true`), `Element right#17025:123` (BOOLEAN, default `true`), `Button text#17039:607` (TEXT, default «Button»), `Text#17053:733` (BOOLEAN, default `true`) — `iiko-ds-spec.md:525`. Это свойства инстанса, **не варианты**: отдельного варианта «без иконки» в наборе нет, иконки снимаются переключателем `Element left/right`.

### 3.2 `Button group` `53619:15772` — 4 варианта

| Ось | Значения | Источник |
|---|---|---|
| `Orientation` | `Horizontally` (default) / `Vertically` | props набора |
| `Margins` | `Off` (default) / `On` | props набора |
| `Slot#60175:12` | SLOT (слот кнопок) | props набора |

Геометрия по абсолютным координатам: Hor/Off 391×36 = 3×125 + 2×8; Hor/On 423×52 (слот 391×36 на x=16, y=8); Vert/Off 125×124 = 3×36 + 2×8; Vert/On 157×140 (слот на x=16, y=8).

### 3.3 Мобильные наборы `64221:2204`

| Набор | Узел | Вариантов | Оси |
|---|---|---|---|
| `Button_mob` | `61827:103096` | 51 | Style × Type × State (Default/Hover/Press по 15, Disable 3, Loading 3) |
| `FAB_mob` | `61832:103569` | 17 | Style × State (Default/Hover/Press по 15, Disable 1, Loading 1), 56×56 |
| `Bottom action bar_mob` | `61832:103610` | 10 | Style × Layout (Primary only / Primary + Secondary), 375×90 и 375×142 |
| `Button group_mob` | `61837:4995` | 4 | Orientation × Margins, 415×44 / 447×60 / 133×148 / 165×164 |

Размера S/XS на мобиле нет отдельными наборами: `Button_mob` — это только M (все 51 вариант 133×44).

---

## 4. Размеры: цифра → источник

Геометрия снята из выгрузки по абсолютным координатам детей (см. §4.1), не «на глаз».

| Что | M | S | XS | Источник |
|---|---|---|---|---|
| Высота | 36 | 28 | 24 | Figma `17022:63091` (125×36 / 109×28 / 91×24 у всех вариантов размера); в коде высота — HUG (`fixes.css:371`), получается из паддинга и строки |
| Паддинг верх/низ | 8 | 4 | 4 | Figma: `Element left` y=8 / y=4 / y=4; токены `--ds-button-m-size-pad-top/bottom` = Space/2x, `--ds-button-s-size-pad-*` = Space/1x, `--ds-button-xs-size-pad-top/bottom` = Space/1x (`tokens.css:459-462, 471-474, 1445-1446`) |
| Паддинг слева/справа | 12 | 8 | 6 | Figma: `Element left` x=12 / 8 / 6; токены `--ds-button-{m,s,xs}-size-pad-left/right` (`tokens.css:459,461, 471,473, 1442-1443`) |
| Зазор «иконка ↔ подпись» | 8 | 4 | 4 | Figma: 40−(12+20)=8; 32−(8+20)=4; 26−(6+16)=4; токены `--ds-button-{m,s,xs}-size-gap` (`tokens.css:458, 470, 1441`) |
| Иконка (слот `Element left/right`) | 20×20 | 16×16 | 16×16 | Figma (решение заказчика 24.12.2026): `INSTANCE Element left/right` 20×20 у M, 16×16 у S и XS; `--ds-button-m-size-icon-size` = Icon size/5x, `--ds-button-{s,xs}-size-icon-size` = Icon size/4x (`tokens.css:456, 469, 1440`) |
| Подпись: блок | 45×20 | 45×20 | 39×16 | Figma: `FRAME Button Container` 45×20 («Button»), у XS 39×16 |
| Кегль / строка | 14 / 20 (Body S) | 14 / 20 | 12 / 16 (Caption L) | `--ds-button-{m,s,xs}-size-text-size` = Body S / Body S / Caption L (`tokens.css:1526, 1528, 1447`); строка 20 и 16 — `fixes.css:363, 379-380` (п. 17б/17в, журнал №296), в `button.css:20` стоит `line-height: 1` |
| Вес | 500 | 500 | 500 | `button.css:18` (`--ds-typography-font-weight-medium`), `--ds-button-xs-size-text-weight` (`tokens.css:1446`) |
| Трекинг | 0.5 | 0.5 | 0.5 | `button.css:19` (`--ds-typography-letter-spacing-s` = Letter spacing/0,125x = 0.5px, `tokens.css:264, 286`) — значение кода; в Figma трекинг текстового слоя выгрузкой не отдаётся |
| Радиус | 8 | 8 | 8 | `--ds-button-border-radius` = Radius/2x (`tokens.css:457`), `button.css:15` |
| Бордер (только Outlined) | 1 | 1 | 1 | `--ds-stroke-0-25x` = 1px (`tokens.css:193`); `fixes.css:400` — бордер внутри, паддинг `−1 px` (`fixes.css:401-412`) |
| Ширина с двумя иконками и подписью | 125 | 109 | 91 | Figma (все варианты размера): 12+20+8+45+8+20+12 / 8+20+4+45+4+20+8 / 6+16+4+39+4+16+6 |
| Ширина без иконок (расчёт) | 69 | 61 | 51 | 12+45+12 / 8+45+8 / 6+39+6 — вывод из тех же полей; отдельного варианта без иконок в наборе нет |
| Группа: зазор | 8 | 8 | 8 | Figma `53619:15772`: 391 = 3×125+2×8, 124 = 3×36+2×8; `--ds-button-group-gap` = Space/2x (`tokens.css:976`), `button.css:76-77` |
| Группа: `--margins` | 16 по горизонтали, 8 по вертикали | | | Figma Hor/On 423×52 при слоте 391×36 (x=16, y=8); `--ds-button-group-margins-pad-{top,bottom}` = 8, `-{left,right}` = 16 (`tokens.css:1269-1272`); в `button.css:79` правило задаёт `padding: 8px 16px` (top/right) — даёт ровно 8/16/8/16 |
| Мобильный M | 44 | — | — | `Button_mob` 133×44; паддинги 12/16: `button-mobile.css:97-108` (`--ds-space-3x` / `--ds-space-4x`), токены `modes.css:97-98`; 44 = 12 + 20 + 12 |
| Мобильный S / XS | 28 / 24 (не меняются) | | | `button-mobile.css:109-111` — переопределений для S/XS нет, остаются десктопные |

### 4.1 Как снята геометрия (для сверки)

`figma.json` хранит `absoluteBoundingBox`; ниже — смещения детей относительно варианта (`Neutral / Outlined / Default`, у всех типов совпадают):

- M `17022:62729`, 125×36: `Element left` x12 y8 20×20 · `Button Container` x40 y8 45×20 · `Element right` x93 y8 20×20.
- S `52545:9157`, 109×28: `Element left` x8 y4 20×20 · `Button Container` x32 y4 45×20 · `Element right` x81 y4 20×20.
- XS `56754:10570`, 91×24: `Element left` x6 y4 16×16 · `Button Container` x26 y4 39×16 · `Element right` x69 y4 16×16.
- Мобильный M `61827:102537`, 133×44: `Element left` x16 20×20 · `Button Container` x44 45×20 · `Element right` x97 20×20.

**Оговорка про цвета.** `figma-guide.mjs` не выгружает `fills`/`strokes` (в `trim()` их нет). Hex ниже — из компонентных токенов `tokens.css` (их комментарии повторяют пути переменных Figma `Button/…`) и из аудитов `fixes.md` №93/№305, а не из самих узлов. Пипеткой по канве не сверялось — если нужна сверка, смотреть варианты `17022:62709` (Accent Filled), `17022:62729` (Neutral Outlined), `52658:2100` (Disable Filled), `57938:7537` (Loading Filled).

### 4.2 Цвета по стилям и типам (токены → hex)

| Стиль / тип | Default | Hover | Press | Токен |
|---|---|---|---|---|
| Accent Filled | фон `#448AFF`, текст/иконка `#FFFFFF` | `#3969D5` | `#2651B5` | `--ds-color-button-accent-{default,hover,press}` (`tokens.css:382-384`) |
| Accent Outlined / Text | фон прозрачный, текст/иконка `#448AFF`, у Outlined рамка `#448AFF` | фон `#F5F9FF` | фон `#E8F0FF` | `--ds-color-button-accent-lite-{default,hover,press}` (`tokens.css:398-400`), `--ds-color-button-accent-outlined-default-border-color` (`tokens.css:448`) |
| Neutral Filled | фон `#FFFFFF`, текст `#333333`, иконка `#616161` | `#FAFAFA` | `#EBEBEB` | `--ds-color-button-neutral-{default,hover,press}` (`tokens.css:394-396`); иконка — `fixes.css:356` |
| Neutral Outlined / Text | фон прозрачный, текст `#333333`, рамка `#E0E0E0` | `#FAFAFA` | `#EBEBEB` | `--ds-color-button-neutral-outlined-default-border-color` (`tokens.css:453`) |
| Positive Filled | `#14B456` + белый | `#119C34` | `#0F852C` | `tokens.css:385-387` |
| Positive Outlined / Text | текст/рамка `#14B456` | фон `#F3FCF7` | фон `#E0F8EA` | `tokens.css:401-403, 524` |
| Warning Filled | `#FFAB40` + белый | `#FE8C06` | `#EA7806` | `tokens.css:388-390` |
| Warning Outlined / Text | текст `#EA7806`, рамка `#FFAB40` | фон `#FFFCF8` | фон `#FFF4E5` | `tokens.css:404-406, 554`; текст — `button.css:237` (`warning-press` по ДС) |
| Negative Filled | `#FF5252` + белый | `#F4372F` | `#DE1A12` | `tokens.css:391-393` |
| Negative Outlined / Text | текст/рамка `#FF5252` | фон `#FFF8F8` | фон `#FFE5E5` | `tokens.css:407-409, 584` |
| Disable Filled | фон `#EBEBEB`, текст/иконка `#9E9E9E` | — | — | `button.css:251-255`; токены `--ds-color-button-neutral-disable`, `--ds-color-text-disable`, `--ds-color-icon-disable` (`tokens.css:397, 351, 368`) |
| Disable Outlined | фон прозрачный, рамка `#EBEBEB`, текст `#9E9E9E` | — | — | `button.css:257-262` (`--ds-color-button-disable-border-color` → `--ds-color-stroke-disable` = `#EBEBEB`) |
| Disable Text | фон прозрачный, текст `#9E9E9E` | — | — | `button.css:264-268` |

Фокус-кольцо: `outline: 2px solid var(--ds-palette-accent-300)` (= `#A8C9FF`), `outline-offset: 2px` — `button.css:27-30`.

---

## 5. Состояния: Figma vs код

| Состояние | В Figma | В коде | Чем задано |
|---|---|---|---|
| Default | да, у всех 5 стилей × 3 типов × 3 размеров | да | классы стиля и типа (`button.css:131-247`) |
| Hover | да (`State=Hover`) | да, `:hover` | `button.css:135` и далее по стилям; токены `…-hover-*` |
| Press | да (`State=Press`) | да, `:active` | `button.css:136` и далее; токены `…-press-*` |
| Disable | да: `Style=Disable` × `State=Disable` × 3 типа × 3 размера (9 вариантов) | да, `:disabled` **или** класс `--disabled` | `button.css:32-35` (снятие указателя), `251-268` (цвета по типу) — **класс работает только вместе с классом типа** |
| Loading | да: `Style=Disable` × `State=Loading` × 3 типа × 3 размера (9 вариантов) | да, класс `ds-btn--loading` + `aria-busy="true"` + `disabled` | `button.css:99-127`; контент скрыт `visibility: hidden`, кольцо 24/20/16 `currentColor`, вращение 0.8 s (при `prefers-reduced-motion` — 2 s) |
| Focus | **нет** — ни одного варианта `State=Focus` в наборе | да, `:focus-visible` | `button.css:27-30`; `contracts/Button.json:18` — «code-only» |

Особенности кода:
- **`--disabled` без атрибута** `disabled`: правило `.ds-btn--disabled { pointer-events: none }` (`button.css:32-35`) убирает только указатель. Кнопка остаётся в табуляции и нажимается Enter/Space — атрибута нет, браузер её не выключает. Проверено в Chrome 26.11.2026 (фокус программно встаёт на такую кнопку). В «Открытые вопросы».
- **Класс `--disabled` без класса типа** (`ds-btn--disabled` без `--filled/--outlined/--text`) визуально ничего не меняет: цветовые правила Disable висят на `--filled:disabled`, `--outlined:disabled`, `--text:disabled` (`button.css:251-268`).
- **Loading в Figma — состояние под `Style=Disable`**, поэтому в макете кнопка серая (фон `#EBEBEB`, текст/иконки `#9E9E9E`). В коде класс `--loading` не привязан к стилю: серая подложка приходит от `:disabled`, значит разметка Loading — это `disabled` + `--loading` (как в `iiko-ds-spec.md:516`).
- **Loading: содержимое.** В Figma контент в Loading остаётся видимым (в disable-цветах). В коде он скрыт `visibility: hidden` — иначе подпись и иконки просвечивают из-под кольца (`button-mobile.css:216-219`, комментарий «Расхождение осознанное»).
- **Hover/Press на тач-экране** гасятся в мобильном слое (`button-mobile.css:500-536`, `@media (hover: none)`, 35 правил: hover → Default того же стиля, `:active` остаётся).

---

## 6. Классы ДС и канонические разметки

Собрано grep'ом по `components-web/components/Button_DS/button.css` + `fixes.css`:

| Класс | Что делает | Где |
|---|---|---|
| `.ds-btn` | корень кнопки: `inline-flex`, `justify-content: center`, бордер 0 (из fixes), радиус 8, кегль 14, вес 500, трекинг 0.5, `white-space: nowrap`, `cursor: pointer`, переходы 0.15 s | `button.css:9-25`, `fixes.css:370-375` |
| `.ds-btn--m` / `--s` / `--xs` | размер: паддинги, gap, кегль, высота строки, размер иконки | `button.css:39-44, 57-69`, `fixes.css:376-411` |
| `.ds-btn--neutral` / `--accent` / `--positive` / `--warning` / `--negative` | цвет стиля | `button.css:131-247` |
| `.ds-btn--filled` / `--outlined` / `--text` | тип: заливка / контур 1 px / без фона | `button.css:131-268`, `fixes.css:400` |
| `.ds-btn__label` | контейнер подписи (`inline-flex`, без своей типографики) | `button.css:48-53`, `fixes.css:429-434` |
| `.ds-btn__icon` | слот иконки, `font-size` 20 (M/S) и 16 (XS) | `button.css:55, 62, 69, 84-91` |
| `.ds-btn--loading` | состояние загрузки: `pointer-events: none`, дети `visibility: hidden`, кольцо `::after` | `button.css:99-127` |
| `.ds-btn:disabled` / `.ds-btn--disabled` | выключенная кнопка (цвета — по типу) | `button.css:32-35, 251-268` |
| `.ds-btn-group` + `--horizontal` / `--vertical` | группа кнопок, зазор 8 | `button.css:73-77` |
| `.ds-btn-group--margins` | внешние отступы группы 8/16 | `button.css:78-80` |
| Мобильные (только под `[data-mode="mobile"]`) | `.ds-btn--full-width`, `.ds-fab`, `.ds-fab--{neutral,accent,…}`, `.ds-fab--loading`, `.ds-bottom-action-bar(--primary-only/--primary-secondary)` | `button-mobile.css:245-248, 311+, 398+, 464+` |

**Не существуют (проверено grep'ом) — не использовать:** `.ds-btn--focus`, `.ds-btn--hover`, `.ds-btn--press`, `.ds-btn--error`, `.ds-btn__spinner`, `.ds-btn--full-width` в веб-слое (только мобильный), `.ds-btn--block`, `.ds-btn--loading` в мобильном файле (класса нет — состояние берётся из веб-слоя).

### Канонические разметки

Кнопка (так в `demo.html:119-121`, `iiko-ds-spec.md:516`, `button-mobile.css:152-155`):

```html
<button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--filled">
  <span class="ds-btn__icon"><span class="material-icons">add</span></span>
  <span class="ds-btn__label">Добавить</span>
  <span class="ds-btn__icon"><span class="material-icons">delete</span></span>
</button>
```

Loading — тот же `<button>` с тремя добавками (в Figma это `Style=Disable`, `State=Loading`):

```html
<button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled ds-btn--loading"
        aria-busy="true" disabled>
  <span class="ds-btn__label">Сохранить</span>
</button>
```

Группа (так в `demo.html`, панель «Button group»):

```html
<div class="ds-btn-group ds-btn-group--horizontal [ds-btn-group--margins]">
  <button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text">Отмена</button>
  <button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled">Сохранить</button>
</div>
```

Disable — кнопка без класса стиля, только тип + атрибут (как в `demo.html:199-205`):

```html
<button type="button" class="ds-btn ds-btn--m ds-btn--filled" disabled>…</button>
```

### Технические условия страницы

1. **Подключение CSS.** `components-web/components/index.css:9` подключает `Button_DS/button.css` — отдельно подключать не нужно. Но без `fixes.css` кнопка выглядит не по макету: в `button.css` остались `height: 36/28/24`, бордер 1 px у всех типов, белый фон у Outlined/Text, `line-height: 1` (п. 17/17б/17в). Для страницы `fixes.css` обязателен.
2. **Иконки.** `<span class="material-icons">add</span>` — `icons.js` заменит лигатуру маской из `icons/icons.css`; размер — 1em от `.ds-btn__icon` (20 / 16). Есть маски: `add`, `delete`, `check`, `close`, `filter_list`, `settings`, `tune`, `save`, `edit`, `more_vert`, `download`, `upload`, `search`, `sort`, `refresh`. Нет маски — останется лигатура шрифта (текстом), поэтому имена проверять по `icons/icons.css`.
3. **Мобильный пример** — блок `div[data-mode="mobile"]` вокруг кнопки (так стенды показывают десктоп и мобилу рядом: `components-mobile/components/Button_DS/demo.html:624-634`). Нужны `components-mobile/modes.css` (после `tokens.css`) и `components-mobile/components/Button_DS/button-mobile.css`. Тач-слой `::after` 48×48 ничего не рисует (`background: none`) — на скриншоте его не видно, размеры только описываются.
4. **Тень.** Filled-кнопки получают тень из `fixes.css:351-355` (2 слоя, в токенах теней нет — журнал №69, разбор в №93-а).
5. **Заморозка Hover/Press** стендовыми классами `st-hover`/`st-press` (`demo.html:57-90`) — **не классы ДС**; на странице гайда Hover/Press показываются живыми (`:hover`/`:active`), поэтому заморозка не нужна.

---

## 7. Известные пробелы и расхождения

| № | Суть | Статус / где |
|---|---|---|
| №40 | «Текстовой подсказки и состояния загрузки в ДС нет» (старая запись) | по факту 26.11.2026 состояние Loading в коде есть: `button.css:99-127`; в спеке описано как состояние ДС (`iiko-ds-spec.md:516`) |
| №69 | Тени в токенах ДС отсутствуют (класс пробела) | обойдено: `fixes.css:351-355` (тень `Shadows/01 dp Sl`, 2 слоя) |
| №93 | Стенд Button собран; наблюдения: (а) тень Filled в css и токенах отсутствует → fixes п. 17; (б) цвета иконок слотов в css не заданы (нейтральная серия `#616161` при тексте `#333`) → fixes п. 17 обошёл нейтральный случай; (в) Loading в css/токенах отсутствовал → стенд рисовал svg; (г) группа: Margins=On — паддинги 8/16 | `fixes.md:488` |
| №296 | `line-height: 1` вместо 20 из макета | сделано 20.11.2026: `fixes.css:363` (п. 17б); габариты не изменились (36 / 44), строка 20 |
| №305 | Button — P0: HUG, бордер только у Outlined, прозрачный фон Outlined/Text, XS-строка 16 | `fixes.css:365-434` (п. 17в), контракт `contracts/Button.json`; `knownGaps`: P0 живёт в fixes.css, конвертер не исправлен |
| №295 | Мобильная волна: у FAB и Bottom action bar нет групп токенов | `button-mobile.css` объявляет локальные `--ds-fab-shadow`, `--ds-bottom-action-bar-shadow` |
| №162/163 | Button icon: Disable/Loading; приём — у Disable/Loading **не ставить класс стиля** (`--neutral`), иначе правило стиля перебивает фон Disable | `fixes.md:697, 700`; для Button проверено: `.ds-btn--filled:disabled` идёт в css позже правил стиля, но безопасная разметка — без класса цвета |

Дополнительные расхождения «код vs Figma» (подтверждены):

1. **Спиннер.** Figma: двухцветное кольцо `#E0E0E0` + дуга `#448AFF`. Код: кольцо `currentColor` (`button.css:111`). Пометка канвы `57926:16959` — «текущую имплементацию спиннера оставляем».
2. **Loading: контент.** Figma показывает подпись/иконки в disable-цветах; код скрывает (`button.css:103`). Записано как осознанное расхождение (`button-mobile.css:216-219`).
3. **Focus.** В наборе нет `State=Focus`; кольцо 2 px `#A8C9FF` offset 2 — добавка кода (`button.css:27-30`, `contracts/Button.json:18`). Контраст к белому **1,68:1** (расчёт по формуле WCAG 2.x, 26.11.2026) — ниже 3:1 (WCAG 1.4.11).
4. **Спиннер: контраст.** В коде `#9E9E9E` на подложке `#EBEBEB` = **2,25:1**; в Figma кольцо `#E0E0E0` к подложке = **1,11:1**, дуга `#448AFF` к кольцу = **2,52:1** (расчёт 26.11.2026). Ни один вариант не даёт 3:1.
5. **Подпись на заливках.** Белый текст на цветных Filled: Accent 3,32:1, Negative 3,19:1, Positive 2,73:1, Warning 1,88:1 к белому (расчёт 26.11.2026) — ниже 4,5:1 для текста 14 px. Это решение палитры ДС, не свойство кнопки.
6. **`--disabled` без атрибута** — остаётся фокусируемой и нажимается с клавиатуры (см. §5).
7. **Мобильный M 44 против десктопного 36** — одно значение по оси размера меняется, S/XS нет (`button-mobile.css:109-111`).
8. **FAB Loading в Figma без индикатора**: узел `61832:103564` отличается от Disable только именем состояния, спиннера в дереве нет (`button-mobile.css:386-396`).
9. **Ширина Examples в Figma отсутствует** — ни одного кадра с примерами, тексты примеров только из брифа/спеки (§2).

---

## 8. Чего нет в источнике (чтобы страница не выдумывала)

1. **Состояния Focus в наборе нет** — кольцо в коде, не Figma. На странице — как поведение кода.
2. **Отдельного варианта «без иконки» нет** — иконки снимаются свойствами `Element left/right` (BOOLEAN) у инстанса; ширина без иконок — расчёт из полей (§4), не вариант набора.
3. **Примерами из Figma страница не подкрепляется** — кадров «Button (Examples)» в файле нет; тексты «Добавить», «Удалить», «Сохранить», «Отмена», «Применить», «Сбросить» — из брифа §5 (реальные iiko-примеры), а не из узлов.
4. **Правил формулировок в Figma нет** — только подпись «Button». Правила — бриф §5 и спека. На странице это надо помечать источником.
5. **Тени как токена нет** — только в `fixes.css`.
6. **Тёмная тема не проверялась**; темы в файле ДС нет.
7. **Трекинга в выгрузке нет** — 0.5 px приведён из токена кода, а не из текстового слоя Figma.
8. **Мобильных значений кроме M 44 / паддингов 12-16 и тач-слоя 48 для Button нет** — S/XS остаются десктопными; FAB 56 и бар 90/142 — из своих мобильных наборов (§3.3), не из `Button_mob`.
9. **`Body S` в Figma не задаёт строку 20 в CSS** — строка приходит из `fixes.css` (№296), в `button.css` было `line-height: 1`.

---

## 9. Идеи живых примеров (по брифу §4, 6 штук)

| № | Сценарий и заголовок | Что в примере | Опора |
|---|---|---|---|
| 1 | **Подвал формы** — «Одно главное действие» | `ds-btn-group--horizontal`: «Отмена» (Neutral Outlined M) + «Сохранить» (Accent Filled M). Клик по «Сохранить» → `ds-btn--loading` + `aria-busy` на 1,5 с → обратно; ширина не прыгает. | бриф §4.1; `button.css:99-127`; `iiko-ds-spec.md:516` (замер 132,5×44 = 132,5×44) |
| 2 | **Панель над таблицей** — «Действия раздела» | «Фильтр» (Neutral Text), «Настройки» (Neutral Text, иконка `settings`), «Добавить» (Accent Filled, иконка `add` слева) в `ds-btn-group--horizontal`. | бриф §4.2; правило AGENTS «порядок: второстепенные слева, главная справа» |
| 3 | **Кнопка с иконкой** — «Иконка в слоте» | «Добавить» с `add` слева, «Удалить» с `delete` справа, та же кнопка без иконки — показать, что иконка не обязательна и что слот слева/справа равноправны. | бриф §4.3; Figma `Element left` `17022:61679`, `Element right` `17022:61682` (20×20); `fixes.css:356-359` |
| 4 | **Размеры** — «M, S, XS рядом с полями» | Три кнопки M/S/XS с подписями + поля `ds-input--m/s/xs` рядом; читается правило «маленькая кнопка — рядом с полем». | бриф §4.5; `button.css:39-69`; `input.css:31-38` (48/36/28) |
| 5 | **Группа** — «Горизонтально и вертикально» | 4 варианта `Button group`: Hor/Vert × `--margins` и без; подпись, где применяется. | бриф §4.6; Figma `53619:15772` (391×36, 423×52, 125×124, 157×140) |
| 6 | **Состояния (в разделе «Состояния и поведение»)** | Живой ряд: Default, Hover (навести), Press (нажать), Disable (`disabled`), Loading (кнопка-триггер «Показать Loading» на 1,5 с). | бриф §4.4; `button.css:27-30, 99-127, 251-268` |

Плотность: 5 примеров в разделе «Примеры» + живой ряд состояний в разделе 4. Пример 1 — определяющий (Loading + порядок кнопок в группе).

---

## 10. Ссылки

- **Figma, страница:** https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=16288-6685
- **Figma, наборы:** [Button 17022:63091](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=17022-63091) (153) · [Button group 53619:15772](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=53619-15772) (4)
- **Figma, мобильная секция:** [Button_mobile 64221:2204](https://www.figma.com/design/CJBjyS1OnRXqiOqaXYVCVd/?node-id=64221-2204) — `Button_mob` 61827:103096 (51), `FAB_mob` 61832:103569 (17), `Bottom action bar_mob` 61832:103610 (10), `Button group_mob` 61837:4995 (4)
- **Стенд:** `components-web/components/Button_DS/demo.html` (не изменять)
- **Мобильный стенд:** `components-mobile/components/Button_DS/demo.html`
- **Спека:** `components-web/iiko-ds-spec.md` — `Button` (501), `Button group` (528)
- **Журнал:** `fixes.md` — №40 (296), №69 (409), №93 (488), №162/163 (697, 700), №295 (1646), №296 (1654), №305 (1707)
- **fixes.css:** п. 17 (346-363), п. 17в (365-434)
- **Контракт:** `contracts/Button.json`
- **Выгрузка Figma:** `.dsh/guides/figma/button/` (`figma.json`, `figma-tree.txt`)
- **Правило проверки:** `node tools/guides/check-preview.mjs --map button`

---

## Стоп-лист для следующих этапов

- Не править `demo.html`, `Button_DS/*.css`, `fixes.css`, `tokens.css`.
- Никаких git-команд.
- Не выдумывать состояния (Focus в Figma нет), варианты «без иконки» (в наборе нет), мобильные значения (S/XS не меняются) и тексты (только бриф §4/§5 и спека).
- Не выдавать бриф за Figma: правила формулировок и тексты примеров — из брифа/спеки, это помечается на странице.
- Не «чинить» на странице спиннер, контраст и фокус-кольцо — это содержание «Открытых вопросов».
- Не переносить служебные шапки канвы (`Header components`) и одиночный инстанс `64246:12076` на страницу.
