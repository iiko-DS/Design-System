# Button toggle — факты для гайда `preview.html`

Снято 26.11.2026. Источники: Figma REST (файл `CJBjyS1OnRXqiOqaXYVCVd`) — выгрузка `node tools/guides/figma-guide.mjs --map button-toggle`
(`.dsh/guides/figma/button-toggle/`) и глубокий разбор `.dsh/guides/button-toggle/probe-figma.mjs` → `figma-deep.json` (габариты, паддинги,
заливки, рамки, тексты, какие именно варианты Button стоят сегментами); код — `components-web/components/Button-Toggle_DS/button-toggle.css`,
`Button_DS/button.css`, `Button-Icon_DS/button-icon.css`, `components-mobile/components/Button-Toggle_DS/button-toggle-mobile.css`;
токены — `components-web/tokens.css`; спека — `components-web/iiko-ds-spec.md`; журнал — `fixes.md`; правила конвертера — `components-web/generator-rules.md`.
Каждое число — со ссылкой на источник.

## 1. Компонент, папка, ключ

| Что | Значение |
|---|---|
| Ключ в `tools/guides/previews-map.json` | `button-toggle` |
| Папка | `components-web/components/Button-Toggle_DS/` |
| Страница-гайд (собираем) | `components-web/components/Button-Toggle_DS/preview.html` — **её нет**, создаётся |
| Стенд (не трогаем) | `components-web/components/Button-Toggle_DS/demo.html` — 3 вкладки: Basic example / Button toggle / Button toggle (Examples) |
| CSS компонента (не трогаем) | `components-web/components/Button-Toggle_DS/button-toggle.css` — 80 строк, 7 правил + правило Outlined в конце |
| Мобильный CSS (не трогаем) | `components-mobile/components/Button-Toggle_DS/button-toggle-mobile.css` — 3 правила + 2 комментария-разбора |
| Бриф | `components-web/guide/briefs/button-toggle.md` — 93 строки |
| Спека | `components-web/iiko-ds-spec.md:575-605` — карточка `Button toggle [17039:71554]` |
| Журнал | `fixes.md` — №8, №121, №164, №274, №299, №307 |
| Правила конвертера | `components-web/generator-rules.md:184-206` — раздел «Button toggle (2026-11-25)» |
| Подключение CSS | `components-web/components/index.css:8` уже тянет `Button-Toggle_DS/button-toggle.css`; `components-mobile/components/index.css:37` — мобильный слой |

## 2. Figma: страница и наборы

Файл ДС `CJBjyS1OnRXqiOqaXYVCVd`. Страница **`Button toggle_DS` `17039:71553`** (CANVAS). Шесть детей — весь состав страницы:

| Узел | Тип | Габарит | Что это |
|---|---|---|---|
| `Button toggle` `17039:71554` | COMPONENT_SET | 993×589 | набор, **12 вариантов** |
| `Header components` `53542:…` | INSTANCE | — | шапка страницы (бейдж «Button toggle»); слой Description скрыт |
| `Button toggle (Examples)` `53553:42223` | FRAME | 3205×2226 | 9 групп примеров + кадры UX-сценариев (`Scenario header` и состояния) |
| `📱 Mobile Recommendations: Button toggle` `62069:2274` | FRAME | 900×5980 | анализ и рекомендации по мобильной адаптации (текст, не компонент) |
| `Comparison: Button toggle_mob vs MD3 vs iOS` `62092:1251` | FRAME | — | таблица сверки с MD3 и iOS |
| `Button toggle_mob` `62215:10843` | COMPONENT_SET | 1237×424 | мобильный набор, **12 вариантов** |

Оси набора `17039:71554` (componentPropertyDefinitions): `Size` = M (по умолчанию) / S / XS, `Type` = Filled (по умолчанию) / Outlined,
`Content` = Text (по умолчанию) / Icon; слот `Button container#59885:13` (SLOT). Мобильный набор `62215:10843` — те же три оси.
Набор стоит в Figma на белом фрейме с радиусом 24 — это подложка набора, к компоненту отношения не имеет.

## 3. Варианты и состав: что внутри каждого (12 = 3 × 2 × 2)

Каждый вариант — контейнер (слот `Button container`) и **три** готовых инстанса: первый — выбранный, два других — невыбранные.
Проверено по `figma-deep.json` (componentId каждого сегмента):

| Вариант (Size · Type · Content) | Узел | Габарит контейнера | Слот | Сегменты | Первый (выбранный) сегмент |
|---|---|---|---|---|---|
| M · Filled · Text | `17053:75217` | 223×44 | 215×36 | 3 × `Button` 69×36 | `Style=Accent, Type=Outlined` |
| M · Outlined · Text | `52833:7032` | 223×44 | 215×36 | 3 × `Button` 69×36 | `Style=Accent, Type=Filled` |
| S · Filled · Text | `52837:4308` | 199×36 | 191×28 | 3 × `Button` 61×28 | `Style=Accent, Type=Outlined` |
| S · Outlined · Text | `52837:4312` | 199×36 | 191×28 | 3 × `Button` 61×28 | `Style=Accent, Type=Filled` |
| XS · Filled · Text | `56755:11713` | 169×32 | 161×24 | 3 × `Button` 51×24 | `Style=Accent, Type=Outlined` |
| XS · Outlined · Text | `56755:11717` | 169×32 | 161×24 | 3 × `Button` 51×24 | `Style=Accent, Type=Filled` |
| M · Filled · Icon | `17053:75390` | 124×44 | 116×36 | 3 × `Button icon` 36×36 | `Style=Accent, Type=Outlined` |
| M · Outlined · Icon | `52837:3940` | 124×44 | 116×36 | 3 × `Button icon` 36×36 | `Style=Accent, Type=Filled` |
| S · Filled · Icon | `52839:5713` | 100×36 | 92×28 | 3 × `Button icon` 28×28 | `Style=Accent, Type=Outlined` |
| S · Outlined · Icon | `52839:5735` | 100×36 | 92×28 | 3 × `Button icon` 28×28 | `Style=Accent, Type=Filled` |
| XS · Filled · Icon | `56755:11704` | 88×32 | 80×24 | 3 × `Button icon` 24×24 | `Style=Accent, Type=Outlined` |
| XS · Outlined · Icon | `56755:11692` | 88×32 | 80×24 | 3 × `Button icon` 24×24 | `Style=Accent, Type=Filled` |

**Главный факт (расходится с формулировкой брифа и спеки).**
- **Type = Outlined** — у контейнера рамка `#E0E0E0` 1 px INSIDE; **выбранный сегмент — `Style=Accent, Type=Filled`** (акцентная заливка `#448AFF`, белая надпись/иконка). То есть в Outlined выбранный сегмент залит акцентом.
- **Type = Filled** — контейнер белый без рамки; **выбранный сегмент — `Style=Accent, Type=Outlined`** (белый фон, рамка `#448AFF` 1 px, акцентная надпись/иконка). То есть в Filled выбранный сегмент «акцентный контент».
- Остальные два сегмента — `Style=Neutral, Type=Text` (`#333333` на белом).
- Спека (`iiko-ds-spec.md:581`) пишет «Type=Filled — активный, выбранный переключатель; Type=Outlined — невыбранный» — это **не соответствует** составу набора:
  оба типа — полноценные контейнеры, разница только в рамке контейнера и в типе выбранного сегмента. Расхождение — в «Открытые вопросы».
- Бриф (§2) описывает то же, что в наборе, но в Filled называет выбранность «только цветом контента»; по факту в наборе у выбранного сегмента Filled
  ещё и **рамка `#448AFF` 1 px** (`Style=Accent, Type=Outlined`). Стенд `demo.html` (класс `snap-seg-sel`) рамку не рисует — расхождение стенда с макетом.

Арифметика габаритов (сходится во всех 12): M Text 4 + (69×3 + 4×2) + 4 = 223; M Icon 4 + (36×3 + 4×2) + 4 = 124;
S Text 4 + (61×3 + 8) + 4 = 199; S Icon 4 + (28×3 + 8) + 4 = 100; XS Text 4 + (51×3 + 8) + 4 = 169; XS Icon 4 + (24×3 + 8) + 4 = 88.

## 4. Размеры: цифра → источник

| Что | M | S | XS | Источник |
|---|---|---|---|---|
| Контейнер: высота | **44** | **36** | **32** | Figma: габариты вариантов (таблица §3); css: 4 + высота сегмента + 4 (pad 4) |
| Контейнер: паддинг | 4 | 4 | 4 | Figma `paddingTop/Right/Bottom/Left = 4` у всех 12; токены `--ds-button-toggle-pad-*` = `--ds-space-1x` (`tokens.css:669-672`); css `button-toggle.css:7` |
| Контейнер: зазор | 4 | 4 | 4 | Figma `itemSpacing = 4` (слот и контейнер); токен `--ds-button-toggle-gap` (`tokens.css:674`); css `:6` |
| Контейнер: радиус | 12 | 12 | 12 | Figma `cornerRadius 12` у всех 12 (и в мобильном наборе); токен `--ds-button-toggle-border-radius` = `--ds-radius-3x` (`tokens.css:668`); css `:8` |
| Контейнер: рамка | — | — | — | только Type=Outlined: `#E0E0E0` 1 px **INSIDE** (Figma); токены `--ds-color-button-toggle-outlined-border-color` / `--ds-button-toggle-outlined-border-size` (`tokens.css:805-807`); правило Outlined — `button-toggle.css:73-79` (паддинг `calc(pad − border)`, чтобы рамка не прибавлялась к габариту, `fixes.md` №307) |
| Контейнер: фон | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | Figma: fill `#FFFFFF` у всех 12; токены `--ds-color-button-toggle-filled-background` / `--ds-color-button-toggle-outlined-background` (`tokens.css:673, 805`) = `--ds-color-shapes-default` |
| Сегмент: габарит | 36 | 28 | 24 | Figma: инстансы Button / Button icon 69×36 / 61×28 / 51×24 (Text) и 36×36 / 28×28 / 24×24 (Icon); css Button: `height: --ds-size-9x/7x/6x` = 36/28/24 (`button.css:39-69`) |
| Сегмент: паддинг | 8 / 12 | 4 / 8 | 4 / 6 | Figma Button M `8/12/8/12`, S `4/8`, XS `4/6`; css `button.css:41, 59, 66` |
| Сегмент: кегль | Body S 14/20 Medium | 14/20 Medium | **Caption L 12/16** | Figma `Button text`: M и S 14/20, XS 12/16, вес 500, ls 0.5 (проверено по узлам `17022:62712`, `52545:9162`, `56754:10575`); css: `.ds-btn` 14 px / Medium / ls 0.5 (`button.css:17-19`), у `--xs` 12 px (`:43`); строка 20 — `fixes.css:363` (п. 17б, журнал №296), у XS 16 — `fixes.css:377-380` |
| Сегмент: иконка | 20 | 20 | 16 | Figma `Icon size` внутри Button icon: 20 / 20 / 16; css `--ds-icon-size-size-5x/4x` (`button.css:55-69`, `button-icon.css`) |
| Сегмент: радиус | 8 | 8 | 8 | Figma `cornerRadius 8`; css `.ds-btn` `border-radius: --ds-radius-2x` (`button.css:15`) |
| Сегмент: рамка | 1 | 1 | 1 | css `.ds-btn { border: 1px solid transparent }` (`button.css:14`) — входит в габарит (`box-sizing: border-box`, `:13`) |
| Мобильный контейнер (Text) | **52** | **52** | **52** | Figma `Button toggle_mob` `62215:10843`: все шесть Text-вариантов 247×52, сегменты `Button_mob` 77×44 (pad 12/16, кегль 16/20). В коде — нет: высота складывается из сегмента (см. §7) |
| Мобильный сегмент (Text) | 44 | 44 | 44 | Figma: `Button_mob` 77×44 (pad 12/16); код: **только M** 44 (`button-mobile.css`), S/XS остаются 28/24 |
| Мобильный сегмент (Icon) | 36 | 28 | 24 | Figma `Button icon_mob`: M 36×36 (pad 8), S 28, XS 24 — в мобильном наборе иконки не увеличены; код: M 40×40 (`button-mobile.css:112-116`), S/XS 28/24 |

Высоты контейнера в рекомендациях Figma названы «M=44, S=36, XS=32» (`62069:2274`, раздел 1) — сходится с габаритами набора.

**Как высота получается в браузере.** У `.ds-btn` в `fixes.css:370-375` (п. 17в, P0 аудита Button, журнал №305) стоит `height: auto`
и `border: 0`; высоту даёт паддинг + строка: M 8 + 20 + 8 = 36, S 4 + 20 + 4 = 28, XS 4 + 16 + 4 = 24. У Outlined рамка 1 px
с паддингом `calc(−1px)` (`fixes.css:400-412`), поэтому габарит не растёт. Контейнер toggle высоту не задаёт вовсе
(`button-toggle.css` — только паддинг 4), поэтому высота переключателя = 4 + высота сегмента + 4 = 44 / 36 / 32, как в макете.

## 5. Цвета: контейнер и сегменты

| Что | Значение | Источник |
|---|---|---|
| Контейнер Filled | фон `#FFFFFF`, рамки нет | Figma fill `#FFFFFF`; токен `--ds-color-button-toggle-filled-background` |
| Контейнер Outlined | фон `#FFFFFF`, рамка `1 px #E0E0E0` INSIDE | Figma stroke `#E0E0E0` 1 INSIDE; токены `tokens.css:805-807` |
| Невыбранный сегмент | фон **прозрачный** (виден белый контейнер), подпись `#333333`, иконка `#616161`; hover `#FAFAFA`; press `#EBEBEB` | Figma `Style=Neutral, Type=Text`: fill `#FFFFFF` с `opacity: 0`; css `button.css:170-175` + прозрачные фоны из `fixes.css:415-426` (п. 17в); токены `--ds-color-button-neutral-default/hover/press`, `--ds-color-text-primary` |
| Выбранный сегмент в Outlined | фон `#448AFF`, текст/иконка `#FFFFFF`, **тень** «01 dp Sl» | Figma `Style=Accent, Type=Filled` + `DROP_SHADOW` 0 0 4 (12 %) и 0 2 2 (4 %) `#212121`; css `button.css:131-136`, тень — `fixes.css:351-355` (п. 17) на токенах `--ds-shadow-shadows-sl-*`; токены `--ds-color-button-accent-default` `#448AFF`, `--ds-color-text-inversive` `#FFFFFF` |
| Выбранный сегмент в Filled | фон **прозрачный** (белый контейнер), рамка `1 px #448AFF`, текст/иконка `#448AFF`, тени нет | Figma `Style=Accent, Type=Outlined`: fill `#FFFFFF` `opacity: 0`, stroke `#448AFF` 1 **CENTER**, `effects: []`; css `button.css:138-144` + паддинг `calc(−1px)` и `border-width: 1px` из `fixes.css:400-412`; hover-фон `#F5F9FF`, press `#E8F0FF` |
| Заблокированный сегмент | текст `#9E9E9E`, фон прозрачный (Type=Text), hover не меняет вид | Figma `Style=Disable, State=Disable`; css `button.css:32-35, 264-268` + `fixes.css:425-426`; токен `--ds-color-text-disable` |
| Цветные варианты (UX-сценарий «Цветовая семантика») | выбранный сегмент `Style=Positive` / `Warning` / `Negative`, `Type=Filled` | Figma `61875:97002` (Positive), `61875:97046` (Negative), `61875:97146` (Warning), `61875:97203` (Negative) |
| Цветные варианты в группе примеров | у «Color version accent/positive» третий сегмент `Positive, Text`; у «negative/warning» первый — `Negative, Text`, третий — `Warning, Text`; у «combination» — как у single selection | Figma `57667:6680`, `57830:12929`, `57938:13086` |
| Тень | у **контейнера** тени нет; у выбранного сегмента Filled-типа (Outlined-контейнер) — «01 dp Sl»: `0 2px 2px rgba(33,33,33,.04)` + `0 0 4px rgba(33,33,33,.12)`; приходит от Button | Figma: `effects` только у Accent Filled сегмента (§8 `figma-deep.json`); css `fixes.css:351-355`; `box-shadow: none` у контейнера — `button-toggle.css:48, 54` |

**Контраст (расчёт WCAG 2.x, 26.11.2026, `contrast.mjs`):**

| Пара | Отношение | Норма | Итог |
|---|---|---|---|
| `#333333` на `#FFFFFF` (невыбранный сегмент) | 12,63:1 | 4,5:1 | проходит |
| `#448AFF` на `#FFFFFF` (текст выбранного в Filled) | **3,32:1** | 4,5:1 | **ниже** (14 px Medium — не «крупный текст») |
| `#FFFFFF` на `#448AFF` (текст выбранного в Outlined) | **3,32:1** | 4,5:1 | **ниже** |
| `#448AFF` на `#F5F9FF` (hover выбранного в Filled) | 3,14:1 | 4,5:1 | ниже |
| `#9E9E9E` на `#FFFFFF` (заблокированный) | 2,68:1 | — | WCAG выводит Disabled из требований |
| `#E0E0E0` на `#FFFFFF` (рамка контейнера Outlined) | 1,32:1 | 3:1 (1.4.11) | ниже |
| `#FFFFFF` на `#14B456` / `#FF5252` / `#FFAB40` (цветные Filled) | 2,73 / 3,19 / 1,88:1 | 4,5:1 | ниже (Positive и Warning — и ниже 3:1) |
| `#616161` на `#FFFFFF` (подписи страницы) | 6,19:1 | 4,5:1 | проходит |

Это свойство палитры ДС, а не вёрстки страницы: на странице цвета не правятся, вопрос — в «Открытые вопросы».

## 6. Состояния: Figma vs код

| Состояние | В Figma | В коде (веб) | Чем задано |
|---|---|---|---|
| Default (не выбрано) | есть: сегменты `Neutral, Text` | да | `ds-btn--neutral ds-btn--text` |
| Selected (выбрано) | **не состояние компонента**: в наборе выбранный сегмент — это `Accent, Filled` (Outlined-тип) или `Accent, Outlined` (Filled-тип) | **класса нет**: ни у Button toggle, ни у Button («выбран» ≠ Style/Type); состояние держит страница/продукт | смена классов стиля/типа у сегмента + `aria-pressed` |
| Hover | есть: кадр `Hover` `61875:2056` — наведён невыбранный сегмент, `Neutral, Text, State=Hover`, фон `#FAFAFA` | да, `:hover` у сегмента | `button.css:174` (`#FAFAFA`); у выбранного Filled-типа — `#F5F9FF` (`:143`), у Accent Filled — `#3969D5` (`:135`) |
| Press | в Figma отдельного «нажатого» вида нет: кадр «Нажатие (переключение)» `61875:2119` показывает **результат переключения** (новый сегмент стал акцентным) | да, `:active` у сегмента | `button.css:175` (`#EBEBEB`), `:136` (`#2651B5`), `:144` (`#E8F0FF`) |
| Disable | есть: сегмент `Style=Disable, State=Disable`; кадры «Один вариант заблокирован» `61875:96792`, «Полностью заблокирован» `61875:96896` | да, у сегмента: атрибут `disabled` **или** класс `--disabled` | `button.css:32-35, 264-268`; токен `--ds-color-text-disable` `#9E9E9E`. Класс `--disabled` без атрибута только снимает указатель — сегмент остаётся в табуляции |
| Focus | **нет** ни одного варианта в наборе | у сегмента **есть**: `.ds-btn:focus-visible` → `outline: 2px solid accent-300`, offset 2 (`button.css:27-30`) | кольцо приходит от Button; у самого контейнера `.ds-button-toggle` фокуса нет (не интерактивен) |
| Loading | **нет** в наборе (у Button toggle нет состояния загрузки) | у сегмента случайно есть `.ds-btn--loading` (Button), у toggle — не применяется | `button.css:99-127`; в гайде не показываем: в макете переключателя загрузки нет |
| Hover на заблокированном | есть кадр `61875:96845` — вид не меняется (hover у Disable не рисуется) | да: `:hover` не красит, т.к. `pointer-events: none`/`:disabled` | `button.css:32-35` |

**Пробел ДС (главное, что честно называем на странице):** состояния «выбран» у компонента нет. В макете выбранность — это пара
`Style=Accent` + `Type=Filled` (в Outlined-контейнере) или `Type=Outlined` (в Filled-контейнере) у сегмента; в коде это те же классы
(`ds-btn--accent ds-btn--filled` / `ds-btn--accent ds-btn--outlined`). Поэтому в живых примерах страницы выбранность переключает
скрипт страницы (обвязка): снимает/ставит классы и `aria-pressed`. В компонент это не внесено — кандидат в `fixes.md` (в журнале пока
только открытые пункты аудита №307: «выбранный сегмент Filled без рамки», «доступное имя icon-only сегментов», «`aria-pressed`/роль группы»,
«кольцо фокуса»).

## 7. Классы ДС и канонические разметки

| Класс | Что задаёт | Источник |
|---|---|---|
| `ds-button-toggle` | корень: `display:flex`, `gap` 4, паддинг 4, радиус 12, `width: fit-content`, `box-sizing: border-box` | `button-toggle.css:1-11` |
| `ds-button-toggle--filled` | корень Filled: фон `#FFFFFF`, без рамки и тени, `color` — акцентный | `:44-49` |
| `ds-button-toggle--outlined` | корень Outlined: фон `#FFFFFF`, рамка `1 px #E0E0E0`, паддинг `calc(4 − 1)`, `border-width` из токена | `:50-55, 73-79` |
| `ds-button-toggle--text` / `--icon` | пара «тип + контент»: цвет контейнера / фон; в макете фон контейнера в обоих случаях `#FFFFFF` | `:44-62` |
| `ds-button-toggle--s` / `--xs` | размер (только слот иконки внутри: 20 / 16); высоту контейнер не задаёт — складывается из сегментов | `:36-43` |
| `ds-button-toggle__label` | **мёртвый класс**: в разметке компонента не используется (сегменты — Button/Button icon), живёт только в спеке | `:12-19`; `iiko-ds-spec.md:602` |
| `ds-button-toggle__icon` | **мёртвый класс**: слот иконки самого контейнера; в наборе иконки живут внутри Button icon | `:20-35` |
| `ds-btn` (+ `--m/--s/--xs`, `--neutral/--accent/--positive/--warning/--negative`, `--filled/--outlined/--text`) | сегмент Text | `Button_DS/button.css` |
| `ds-btn-icon` (+ те же оси) | сегмент Icon | `Button-Icon_DS/button-icon.css` |
| `ds-btn__label` / `ds-btn-icon__icon` | подпись / слот иконки внутри сегмента | `button.css:48-53`, `button-icon.css:26-35` |

Каноническая разметка (по макету и коду):

```html
<div class="ds-button-toggle ds-button-toggle--outlined ds-button-toggle--text" role="group" aria-label="Режим отображения">
  <button type="button" class="ds-btn ds-btn--m ds-btn--accent ds-btn--filled" aria-pressed="true">
    <span class="ds-btn__label">Список</span>
  </button>
  <button type="button" class="ds-btn ds-btn--m ds-btn--neutral ds-btn--text" aria-pressed="false">
    <span class="ds-btn__label">Плитка</span>
  </button>
</div>
```

Для Icon-сегмента — `ds-btn-icon ds-btn-icon--m ds-btn-icon--accent ds-btn-icon--filled` и внутри
`<span class="ds-icon-size ds-icon-size--5x"><span class="material-icons">list</span></span>` (XS — `--4x`).

Важно: корень `.ds-button-toggle` **не интерактивен** и не является `role=group` сам по себе — роль и имя группы задаёт разметка
(`role="group"` + `aria-label`), иначе скринридер читает сегменты подряд без контекста.

## 8. Примеры Figma: что в них реально

### 8.1 `Button toggle (Examples)` `53553:42223` — 9 групп

| Группа | Узел | Состав (сегменты) | Что показывает |
|---|---|---|---|
| Single selection | `57667:6085` | Text M: Accent Filled + Neutral Text ×2; Icon M: то же | одиночный выбор: один акцентный, два нейтральных |
| Color version accent/positive | `57667:6680` | Text: Accent Filled + Neutral Text + **Positive Text**; Icon: Accent Filled + Neutral ×2 | цвет как дополнительный признак варианта |
| Color version negative/warning | `57830:12929` | Text: **Negative Text** + Neutral Text + **Warning Text** (выбранного акцентом нет); Icon: Accent Filled + Neutral ×2 | цветная семантика вариантов; состав группы и её Icon-пара расходятся |
| Color version combination | `57938:13086` | как у Single selection | повтор одиночного выбора (своего сценария в группе нет) |
| Сomplex: text & icon | `57681:8456` | Outlined: Accent Filled Button + Neutral Text Button + Neutral Text **Button icon**; Filled: Accent Outlined Button + Neutral Text Button + Neutral Text Button icon; контейнер 190×44 | смешанный набор: текст + иконка в одном переключателе |
| Multiple selection | `57667:6374` | Text: Accent Filled ×2 + Neutral Text; Icon: Accent Filled ×2 + Neutral | множественный выбор: два выбранных |
| Single selection & disable | `57667:6745` | Accent Filled + Neutral Text + **Disable Text**; Icon: третий — `Neutral, Text, State=Disable` | один вариант заблокирован |
| One version | `57667:6403` | 77×44 (один Text-сегмент) и 44×44 (один Icon-сегмент); плюс Filled-пара | переключатель из одного варианта |
| «???» | `57844:3987` | `Title actions table` + toggle 223×44 + frame 355×48 с toggle 223×48 и `Input` 116×48 | кадр без названия: полоса действий над таблицей; бриф §3 говорит «на страницу не переносить» |

Кадр «???» — единственное место, где рядом с переключателем стоит чужой компонент (`Input`, Form-Field-Input 116×48) и растянутый
toggle 223×48 (паддинг 6/4/6/4). На страницу не переносим (бриф §3, §8).

### 8.2 UX-сценарии в `53553:42223` — по 6 сценариям

| Сценарий | Заголовок / тексты (дословно из Figma) | Кадры |
|---|---|---|
| Переключение режима отображения | «Компонент позволяет пользователю быстро переключаться между различными режимами отображения данных — список, сетка или карта. Один из вариантов всегда выбран.» Состояния: Default `61875:1996`, Hover `61875:2056`, «Нажатие (переключение)» `61875:2119` + пояснение `61875:2174` | 2 (Default/Hover/Нажатие) |
| Выбор периода в аналитике | «Используется в дашбордах и аналитических панелях для переключения временного диапазона… Текущий период всегда выделен акцентным цветом.» `61875:2347` | 3 (Default/Hover/Нажатие), выбран **третий** сегмент |
| Фильтрация по статусу | ««Все элементы» `61875:2351`, «Только активные» `61875:2398`, «Только завершённые» `61875:2453`; каждый фильтр показывает подмножество данных» `61875:2508` | 3 кадра, в каждом выбран свой |
| Множественный выбор параметров | «Один выбран» `61875:96635`, «Два выбраны» `61875:96682`, «Все выбраны» `61875:96733`; «повторный клик на выбранный вариант снимает выделение» `61875:96788` | 3 |
| Заблокированные опции (disable) | «Один вариант заблокирован» `61875:96792`, «Hover на заблокированном» `61875:96845`, «Полностью заблокирован» `61875:96896`; «отображаются в приглушённом сером цвете, курсор не меняется» `61875:96955` | 3 |
| Цветовая семантика | «Подтверждение действия»: «Не выбрано» `61875:96960` (оба Neutral), «Положительный ответ» `61875:97002` (Positive Filled), «Отрицательный ответ» `61875:97046` (Negative Filled); «Уровень приоритета»: «Низкий» `61875:97095` (Positive Filled), «Средний» `61875:97146` (Warning Filled), «Высокий» `61875:97203` (Negative Filled); пояснение `61875:97258` | 6 |

Все кадры на 26.11.2026 **заполнены** (в `fixes.md` №121 записано, что часть была пустой на момент сборки стенда 09.10 — с тех пор заполнены).

Важное из сценариев: **«Не выбрано» существует** (два нейтральных сегмента) — это стартовое состояние вопроса без ответа;
в сценарии «режим отображения» наоборот «один из вариантов всегда выбран». То есть single-selection toggle знает два флоу:
`обязательный выбор` (снять нельзя) и `ответ не выбран` (можно). Это не противоречие, а разные бизнес-задачи (AGENTS.md: несколько флоу — норма).

## 9. Мобильное

| Источник | Что там |
|---|---|
| `Button toggle_mob` `62215:10843` | 12 вариантов. **Text:** все размеры 247×52, сегменты `Button_mob` 77×44 (pad 12/16, кегль 16/20, ls 0.5), контейнер pad 4, gap 4, радиус 12, рамка `#E0E0E0` у Outlined. **Icon:** M 124×44 (сегмент 36), S 100×36 (28), XS 88×32 (24) — то есть иконки в мобильном наборе **не увеличены** |
| `📱 Mobile Recommendations` `62069:2274` | «единый мобильный toggle 52 px (вместо M=44, S=36, XS=32); сегменты 44 px (вместо 36/28/24); padding Text h=16 / v=12 (вместо 12/8, 8/4, 6/4); шрифт 16 px единый; full-width как дефолт; Focus Ring 2 px offset 2; Press заметнее; Loading не нужен; 4–5 сегментов → scrollable tabs/chips, 6+ → dropdown/bottom sheet; haptic; ellipsis и ≤12 символов на сегмент» |
| `Comparison: Button toggle_mob vs MD3 vs iOS` `62092:1251` | «343 × 52px (fixed)» контейнер, «109 × 44px» сегмент, радиус 12/8, паддинг 4, сегмент 12v/16h, gap 4, Roboto Medium 16/20, ls 0.5; Active (Filled) — transparent + 1 px `#448AFF`; Active (Outlined) — `#448AFF` fill; Inactive text `#333333`. MD3: container 40dp, segment min 48×40, radius 20dp pill, gap 0; iOS: container 32pt, segment ~28pt, radius 9pt, padding 2pt |
| Код `components-mobile/components/Button-Toggle_DS/button-toggle-mobile.css` | **размеров нет**: только `max-width: 100%`, `flex-wrap: nowrap`, `overflow-x: auto`, скрытый скроллбар, `overscroll-behavior-x: contain`, `flex: 0 0 auto` у прямых детей. Высота складывается из сегментов, которые даёт мобильный слой Button: M 44, иконка-кнопка M 40 (в коде), S 28, XS 24 |
| `fixes.md` №299 | мобильный слой — прокрутка корня вместо переноса; в файле нет размеров намеренно |

Расхождения мобильного слоя (факты, не вывод):
1. **Text S/XS:** Figma `_mob` — 44 (все размеры), код — 28 / 24 (мобильный слой поднимает только M).
2. **Icon M:** Figma `_mob` — 36 (как десктоп), код — 40.
3. **Выбранное состояние** в мобильном наборе тоже выражено классами сегмента (Accent Filled / Accent Outlined), отдельного состояния нет.

## 10. Спека, журнал, правила

- **Спека** `iiko-ds-spec.md:575-605`: описание, «как выбрать вариант» (`Type=Filled — активный…` — расходится с набором, см. §3), размеры,
  модификаторы, разметка. В разметке спеки — `ds-button-toggle__icon` и `__label` (в наборе их нет: сегменты — Button).
- **fixes.md №8** (открыт): «не сжимается — ряд из 9 сегментов шире контейнера (672): переполнение» → сжатие/min-width не заданы.
- **fixes.md №121**: стенд собран; логика Filled/Outlined с канвы; замечание «в css у `--filled` базовый цвет надписи уже акцентный — уточнить, что верно».
- **fixes.md №164**: витрина переложена по координатам Figma (3 зоны по размерам, в каждой Filled-Text / Outlined-Text / Filled-Icon / Outlined-Icon).
- **fixes.md №274**: у стенда три вкладки; Examples + 6 UX-сценариев перенесены дословно.
- **fixes.md №299**: мобильный слой — прокрутка корня.
- **fixes.md №307** (закрыт в компонентном css): Outlined-рамка прибавлялась к габариту (46 вместо 44, сегменты 5,5 вместо 4,4);
  правило в `button-toggle.css:73-79`, `generator-rules.md:184-206`. Открыто после аудита: P1 — выбранный сегмент Filled без рамки
  (стенд `snap-seg-sel`), доступное имя icon-only сегментов, `aria-pressed`/роль группы, кольцо фокуса; P2 — мёртвые `__label`/`__icon`,
  фон/рамка только при паре «тип + контент», fallback-хексы.

## 11. Пробелы и открытые вопросы (кандидаты в раздел «Открытые вопросы»)

1. **Состояния «выбран» нет ни у Button toggle, ни у Button.** В макете выбор — комбинация Style/Type у сегмента; в коде — те же классы,
   переключение делает продукт. Нужен ли класс/модификатор `--selected` (или `aria-pressed`-стили) в ДС?
2. **Спека против набора:** `iiko-ds-spec.md:581` называет Filled «активным», Outlined — «невыбранным»; в наборе это два вида контейнера
   (рамка/без рамки) с разным типом выбранного сегмента. Что верно?
3. **Стенд ≠ макет:** в `demo.html` выбранный сегмент Filled — только цвет текста (`snap-seg-sel`), а в наборе у него ещё рамка `#448AFF`
   (`Style=Accent, Type=Outlined`). Приводить стенд к макету?
4. **`aria-pressed` и роль группы:** в разметке компонента нет ни `role="group"`, ни имени; каждый сегмент — `button`. Нужно ли закрепить
   паттерн (group + aria-label + aria-pressed) в спеке/стенде?
5. **Кольцо фокуса:** у сегмента оно есть от Button (2 px accent-300, offset 2), у контейнера фокуса нет — это нормально (не интерактивен),
   но в наборе состояния Focus нет вообще. Нужен ли Focus-вариант набора?
6. **Переполнение (№8):** ряд не сжимается и не переносится; на мобиле слой даёт горизонтальную прокрутку, на десктопе — нет.
   Нужны min-width/сжатие или перенос?
7. **Мобильные значения расходятся:** Figma `_mob` повышает все Text-сегменты до 44 и кегль 16; код — только M (44) и кегль 14 у M/S.
   Icon M в макете 36, в коде 40. Что источник правды?
8. **Контраст:** текст выбранного сегмента 3,32:1 (белый на `#448AFF` и `#448AFF` на белом), рамка контейнера 1,32:1, Disable 2,68:1,
   цветные Filled — 1,88–3,19:1. Ниже 4,5:1 для текста / 3:1 для графики. Решение по палитре — за дизайном.
9. **Мёртвые классы** `ds-button-toggle__label` и `__icon`: в разметке не используются (внутри — Button/Button icon), но описаны в спеке.
   Удалить или переиспользовать?
10. **Группа «???»** без названия: сценарий «действия над таблицей» с чужим Input внутри. Нужен ли сценарий, или кадр удалить?

## 12. Чего нет (и на странице не выдумываем)

- Нет состояния Loading у переключателя (в наборе нет; у Button случайно есть — не применяем).
- Нет вертикального варианта (переключатель всегда в ряд; `flex-direction: row`).
- Нет full-width режима в компоненте: `width: fit-content`; на мобиле — только прокрутка, full-width — рекомендация (`62069:2274`).
- Нет wrap: 6+ сегментов на узком экране уезжают в прокрутку (только под `[data-mode="mobile"]`).
- Нет варианта с иконкой и текстом в одном сегменте: `Content` = Text **или** Icon; группа «Complex» смешивает сегменты разных типов,
  а не рисует «иконка + текст» внутри одного.


## 13. Замеры страницы (headless Chrome, 26.11.2026, `probe.mjs`)

Скриншоты зон — `.dsh/guides/button-toggle/shots/` (1440 и 375), полные — `preview-1440.png`, `preview-375.png`.

**Контейнеры матрицы** (подписи «Список / Сетка / Карта»; ширина HUG, поэтому Text-контейнеры 221,33 / 197,33 / 167,42
против 223 / 199 / 169 в макете с подписью «Button», а Icon-контейнеры совпадают с макетом: 124 / 100 / 88):

| Вариант | Габарит | Паддинг | Зазор | Рамка | Сегменты |
|---|---|---|---|---|---|
| Filled Text M | 221.33×44 | 4px/4px | 4px | 0px rgb(68, 138, 255) | 75.13×36 · 65.31×36 · 64.89×36 |
| Filled Text S | 197.33×36 | 4px/4px | 4px | 0px rgb(68, 138, 255) | 67.13×28 · 57.31×28 · 56.89×28 |
| Filled Text XS | 167.42×32 | 4px/4px | 4px | 0px rgb(68, 138, 255) | 56.25×24 · 47.77×24 · 47.41×24 |
| Outlined Text M | 221.33×44 | 3px/3px | 4px | 1px rgb(224, 224, 224) | 75.13×36 · 65.31×36 · 64.89×36 |
| Outlined Text S | 197.33×36 | 3px/3px | 4px | 1px rgb(224, 224, 224) | 67.13×28 · 57.31×28 · 56.89×28 |
| Outlined Text XS | 167.42×32 | 3px/3px | 4px | 1px rgb(224, 224, 224) | 56.25×24 · 47.77×24 · 47.41×24 |
| Filled Icon M | 124×44 | 4px/4px | 4px | 0px rgb(51, 51, 51) | 36×36 · 36×36 · 36×36 |
| Filled Icon S | 100×36 | 4px/4px | 4px | 0px rgb(51, 51, 51) | 28×28 · 28×28 · 28×28 |
| Filled Icon XS | 88×32 | 4px/4px | 4px | 0px rgb(51, 51, 51) | 24×24 · 24×24 · 24×24 |
| Outlined Icon M | 124×44 | 3px/3px | 4px | 1px rgb(224, 224, 224) | 36×36 · 36×36 · 36×36 |
| Outlined Icon S | 100×36 | 3px/3px | 4px | 1px rgb(224, 224, 224) | 28×28 · 28×28 · 28×28 |
| Outlined Icon XS | 88×32 | 3px/3px | 4px | 1px rgb(224, 224, 224) | 24×24 · 24×24 · 24×24 |

**Сегменты** (`.ds-btn` / `.ds-btn-icon`): Text M 36, паддинг 8/12, кегль 14/20; S 28, 4/8, 14/20; XS 24, 4/6, 12/16;
Icon M/S/XS 36×36 / 28×28 / 24×24, паддинг 8 / 4 / 4, иконка 20 / 20 / 16, цвет иконки `#616161`.
Выбранный Accent Filled — фон `#448AFF`, подпись `#FFFFFF`, тень «01 dp Sl» (2 слоя); Accent Outlined — фон прозрачный,
подпись и рамка `#448AFF`, паддинг 7/11 (рамка 1 px внутри габарита).

**Состояния (настоящая мышь через CDP):** невыбранный сегмент: фон прозрачный → hover `#FAFAFA` → press `#EBEBEB`;
выбранный Accent Filled: `#448AFF` → hover `#3969D5`; disable: подпись `#9E9E9E`, фон прозрачный, `pointer-events: none`,
из табуляции выпадает. Фокус с клавиатуры у сегмента — `2px solid #A8C9FF`, offset 2.

**Клики:** single — выбор переезжает, повторный клик по выбранному ничего не меняет; multiple — ставится/снимается
независимо; `data-allow-none` — клик по выбранному снимает выбор (кадр «Не выбрано»); disable — клик игнорируется,
`aria-pressed` не появляется.

**Мобильный блок** (`[data-mode="mobile"]`, рамка 320 px): сегмент M Text 44, M Icon 40×40, тач-слой 48 px;
корень `clientWidth 300`, `scrollWidth 486` при шести сегментах — прокручивается внутри себя, `overflow-x: auto`.
Мобильный слой по размерам совпадает с дескрипшном §9: поднимается только M.

**Проверка `check-preview.mjs --map button-toggle`:** 0 ошибок и 0 предупреждений на 1440 (высота 12 483 px) и 375
(22 476 px), горизонтального переполнения нет; все 23 иконки — маски из `icons/icons.css`; шрифт Roboto загружен.
