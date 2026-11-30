# Textarea — факты для страницы-гайда `preview.html`

**Дата снятия:** 26.11.2026, МСК (последний компонент цепочки гайдов).
**Ключ:** `textarea`. **Карточка:** k195. **Бриф:** `components-web/guide/briefs/textarea.md`.
**Шаблон:** `components-web/components/_Guide-Template/preview.html`.
**Источники:** `node tools/guides/figma-guide.mjs --map textarea` → `.dsh/guides/figma/textarea/figma.json` + `figma-tree.txt` (26.11.2026, 377 строк, 3 узла); `components-web/components/Textarea_DS/textarea.css` (167 строк); `components-web/components/Textarea_DS/demo.html` (292 строки); `components-web/fixes.css` (блоки №29, №34, №136); `components-web/iiko-ds-spec.md:2793-2832` (карточка Textarea), `:3006` (сводка классов); `fixes.md` №125, №262, №301, №312, №316; `components-mobile/components/Textarea_DS/textarea-mobile.css` (180 строк), `components-mobile/modes.css:171-185, 231-241`; `components-web/tokens.css`.
**Ничего не правилось:** `demo.html`, CSS компонентов, `tokens.css`, `fixes.css` — только чтение.

---

## 1. Наборы и id

| Что | Узел | Факт |
|---|---|---|
| Страница Figma «Textarea_DS» | `57759:23094` | 3 ребёнка: набор `Textarea`, инстанс `Header components`, кадр `Textarea (Examples)` |
| Набор `Textarea` | `57916:9023` | **13 вариантов**, габарит набора 779×1270 |
| Кадр `Textarea (Examples)` | `57995:16086` | 2105×796, внутри **только** `Header components` (обёртка шапки) — готовых примеров нет |
| `Header components` в наборе | `57759:23368` | 779×136 — служебная шапка канвы, в компонент не входит |

Варианты (id → вхождение в набор; `figma-tree.txt:3-119`):

| Вариант | id | Габарит |
|---|---|---|
| Size=M, Variant=Populated, State=Disable | `57916:9024` | 250×96 |
| Size=M, Variant=Empty, State=Disable | `57916:9038` | 250×96 |
| Size=M, Variant=Populated, State=Focus | `57916:9077` | 250×96 |
| Size=M, Variant=Populated, State=Focus+Placeholder | `57916:9119` | 250×96 |
| Size=M, Variant=Populated, State=Focus+Value | `57916:9133` | 250×96 |
| Size=M, Variant=Populated, State=Error | `57916:9203` | 250×96 |
| Size=M, Variant=Empty, State=Error | `57916:9217` | 250×96 |
| Size=M, Variant=Populated, State=Error+Hover | `57916:9256` | 250×96 |
| Size=M, Variant=Empty, State=Error+Hover | `57916:9270` | 250×96 |
| Size=M, Variant=Populated, State=Default | `57916:9309` | 250×96 |
| Size=M, Variant=Empty, State=Default | `57916:9323` | 250×96 |
| Size=M, Variant=Populated, State=Hover | `57916:9362` | 250×96 |
| Size=M, Variant=Empty, State=Hover | `57916:9376` | 250×96 |

**Раскладка набора на канве** (`demo.html:11-13`, №166): 2 колонки — Empty слева, Populated справа (x 82 / 447, зазор 115); ряды Default / Hover / Focus / Focus+Placeholder / Focus+Value / Error / Error+Hover / Disable; кадр 96, шаг 132 (зазор 36). У Empty фокусных рядов нет — места пустые.

## 2. Оси набора

Из `componentPropertyDefinitions` (`figma-guide.mjs` → «оси»):

- **Size** = `M` — **единственное значение**, других размеров в наборе нет.
- **Variant** = `Empty` / `Populated` (2).
- **State** = `Default`, `Hover`, `Focus`, `Focus+Placeholder`, `Focus+Value`, `Error`, `Error+Hover`, `Disable` (8).
- Булевы/текстовые свойства инстанса (не оси, но в API есть): `Label`, `Element left`, `Element right`, `Support`, `Support text` (BOOLEAN), `Input text` (BOOLEAN), `Hint text` (BOOLEAN) + текст `Input text#52678:0`, `Label text#52678:3`, `Support text#52678:6`, `Hint text#57893:60`, `Scroll#57994:0` (BOOLEAN).

Полный перебор 2 × 8 = 16, в наборе **13**: у `Empty` нет трёх фокусных состояний (`Focus`, `Focus+Placeholder`, `Focus+Value`) — 5 вместо 8. Это состав Figma, **не пробел страницы** (бриф §3).

## 3. Размеры и геометрия (Figma + код)

Корень варианта 250×96 = кадр 76 + зазор 4 + строка поддержки 16.

| Часть | Figma | Код (`textarea.css`) |
|---|---|---|
| Корень `.ds-textarea` | 250×96 | `min-height: 96px; width: 250px` (:2-3), `gap: var(--ds-form-field-gap-input-support, 4px)` = 4 (:6) |
| Кадр `Input Frame` | 250×76, бордер 1, r12, bg `#F8F9FC`, рамка `#E0E0E0` | `height: 76px` (:35), `border-radius: var(--ds-form-field-border-radius, 12px)` (:40), `background: var(--ds-color-form-field-input-filled-background, #f8f9fc)` (:41), `border: 1px solid …` (:42) |
| Паддинги кадра | **Populated 4/12/12/12** (`Pad textarea top`=4), **Empty 12/12/12/12** (`M size/Pad input top`=12) | один набор `4/12/12/12` (:39), Empty компенсируется правилом (:137-139); минус бордер 1 → факт **3/11/11/11** (Populated) и **11/11/11/11** (Empty) |
| Зазор в кадре | 8 между слотом и контентом | `gap: var(--ds-form-field-gap-input-frame, 8px)` (:38) |
| _Input content_ | **226×40** (Populated), **226×24** (Empty) | `.ds-textarea__input-content` — колонка, `gap: var(--ds-form-field-gap-input-content)` = 0 (:49-53) |
| _Label_ (подпись варианта) | 226×16 | `.ds-textarea__label` — 16/24, ls 0.5, вес 400 (:10-17) |
| _Input text_ (значение) | 226×24 | своего элемента в веб-слое **нет** (№125, №301) |
| _Element left / right_ | 20×20, **hidden** в канве | `.ds-textarea__icon` 20×20, `flex-shrink: 0` (:18-25); слоты `__element-left` / `__element-right` 20 высоты (:44-48, :54-58) |
| _Scroll_ | инстанс **8×64** у правого края кадра | `.ds-textarea__scroll` — только `display:flex` + паддинг 2 (:59-63), **без размеров и позиции** (пробел, №312) |
| _Support_ (строка) | 250×16 | `__support` — `display:flex; row` (:64-67); фактическая высота от детей 16 |
| _Text_ / _Hint_ | по 125×16 | `__text` / `__hint` — высота 16, паддинг 0 12, **трекинг 0.5** (:68-79, :142-145) |

Токены (сверено с `tokens.css`):
`--ds-form-field-border-size` = `--ds-stroke-0-25x` = **1px** (:728); `--ds-form-field-border-radius` = `--ds-radius-3x` = **12** (:729); `--ds-form-field-gap-input-support` = `--ds-space-1x` = **4** (:743); `--ds-form-field-gap-input-frame` = `--ds-space-2x` = **8** (:744); `--ds-form-field-gap-input-content` = `--ds-space-0` = **0** (:745); `--ds-form-field-m-size-pad-input-*` = `--ds-space-3x` = **12** (:750-753); `--ds-form-field-pad-textarea-top` = `--ds-space-1x` = **4** (:1465); `--ds-form-field-pad-textarea-bottom` = `--ds-space-2x` = **8** (:1466, **не используется** — в Figma низ 12); `--ds-form-field-pad-support-left/right` = `--ds-space-3x` = **12** (:748-749).
Кегли: `--ds-font-body-m-16-normal-regular-*` = **16/24, ls 0.5** (`tokens.css:2023-2027`); `--ds-font-caption-l-12-normal-regular-*` = **12/16, ls 0.5** (`:2063-2067`).
Иконки: `--ds-size-5x` = **20** (`:24`), `--ds-size-4x` = **16** (`:23`).

## 4. Цвета по состояниям

| Состояние | Кадр (фон / рамка) | Текст | Источник |
|---|---|---|---|
| Default | `#F8F9FC` / `#E0E0E0` | подпись-значение `#333333`, Empty-подпись `#616161` | `textarea.css:41-42, :96, :99`; токены `form-field-input-filled-background`, `filled-default-border-color`, `filled-default-input-text-color`, `input-label-text-color` |
| Hover | `#F5F5F5` / `#9E9E9E` | без изменений | `fixes.css:276` (`__input-frame:hover`, №136) + `fixes.css:267` (корень `--empty:hover` обнулён) |
| Focus | рамка `#448AFF`, фон не меняется | подпись `#448AFF` | `textarea.css:151-153` (`__input-frame:focus-within`, п. 53г) |
| Focus+Placeholder | как Focus | плейсхолдер светлый (в коде **не задан**) | Figma, `#D6D6D6` у Input (fixes п. 16) — у Textarea правила нет |
| Focus+Value | как Focus | отличается только содержимым | Figma |
| Error | рамка `#FF5252` | подпись/support `#FF5252` | **в компоненте нет** (№312, бриф §3) — только обвязка стенда `demo.html:49-50, 59` |
| Error+Hover | фон `#F5F5F5`, рамка `#FF5252` | `#FF5252` | Figma; в коде нет |
| Disable | `#F5F5F5` / `#EBEBEB` | `#9E9E9E` (корень + кадр) | `textarea.css:159-166` (п. 53д) |

Токены: `filled-hover-input-background-hover` (#F5F5F5), `filled-hover-border-color` (#9E9E9E), `filled-focus-border-color` (#448AFF), `filled-focus-label-text-color` (#448AFF), `filled-error-border-color` (#FF5252), `filled-error-label-text-color` / `filled-error-text-support-color` (#FF5252), `filled-disable-input-background` (#F5F5F5), `filled-disable-border-color` (#EBEBEB), `filled-disable-input-text-color` / `-label-text-color` / `-support-text-color` (#9E9E9E), `filled-default-support-text-color` (#616161) — `tokens.css:720-797`.
Скролл: `--ds-color-scroll-default-background` = `#FAFAFA`, `--ds-color-scroll-default-knob-color` = `#D6D6D6`, `--ds-scroll-pad-*` = **2** — `tokens.css:968-969, 1260-1262, 1458-1459`.

## 5. Классы компонента (что есть в коде)

Корень и модификаторы: `.ds-textarea`, `.ds-textarea--empty`, `.ds-textarea--populated`, `.ds-textarea--disabled` (+ работает `:disabled`).
Элементы: `__input-frame`, `__input-content`, `__label`, `__icon`, `__element-left`, `__element-right`, `__scroll`, `__support`, `__text`, `__hint`.
Веб-слой — `components-web/components/index.css:34` (`@import "Textarea_DS/textarea.css"`). Спека: карточка `iiko-ds-spec.md:2793-2832`, сводка классов `:3006`.

**Чего в веб-слое нет** (по коду, не по памяти):
- **класса поля ввода** `.ds-textarea__field` — объявлен только в мобильном слое (`textarea-mobile.css` п. 4), №125/№301;
- **класса подписи 12/16** (caption) — в стенде это свой класс `.snap-ta-caption` (`demo.html:46`);
- **цвета и кегля support/hint** — `__text`/`__hint` задают только рамку строки и трекинг (`textarea.css:68-79`);
- **класса ошибки** `--error` — нет ни в CSS, ни в API;
- **размеров и позиции** `__scroll` — есть только паддинг 2;
- **счётчика символов, автоувеличения высоты, префиксов** — нет ни в CSS, ни в JS (`textarea.css` целиком, 167 строк).

## 6. Состояния Figma vs код

| Figma | Код | Чем задаётся |
|---|---|---|
| Default | есть | базовые классы |
| Hover | `:hover` кадра | `fixes.css:276` (№136); у `.ds-textarea--empty:hover` корневой фон/рамка сняты (`fixes.css:267`) |
| Focus / Focus+Value | `:focus-within` кадра | `textarea.css:151-153` (п. 53г); у корня `:focus-visible` красит только `color` (`:92-94`), до подписи не доходит |
| Focus+Placeholder | нет отдельного правила | плейсхолдер цвета не задан |
| Error / Error+Hover | **нет** | только обвязка стенда/страницы (токены состояний есть) |
| Disable | `--disabled` + `:disabled` | `textarea.css:159-166` (п. 53д) |
| Press | нет ни в Figma, ни в вебе | в мобильном слое `:active` кадра (`textarea-mobile.css`, п. 8) |

Прочие состояния/поведение в коде: `.ds-textarea--disabled` гасит `pointer-events: none` (`:108-110`); `:disabled` на настоящем `<textarea>` работает независимо — атрибут нужен вместе с классом.

## 7. Мобильный слой

- Мобильного набора `Textarea_mob` и кадра рекомендаций по Textarea в Figma **нет** (проверено 25.11.2026: `component_sets` — 0 сетов Textarea, 0 `_mob`); источник — рекомендации к полям ввода «📱 Рекомендации по мобильной адаптации: Input» `61791:6413` и эталон `Input_mob` `62210:31871` (№316).
- Код: `components-mobile/components/Textarea_DS/textarea-mobile.css` (180 строк), подключён через `components-mobile/components/index.css`; режимные токены — `components-mobile/modes.css:181-184` (`M size/Pad input` 12 → **16** под `[data-mode="mobile"]`), откат в desktop-блоке — `:237-240`.
- Что меняется на мобиле (`textarea-mobile.css` п. 1-10): ширина 100% (:24-27); высота `auto` + `min-height` = 3 строки + паддинги = **104** (:31-42); паддинг 16 минус бордер (п. 2); контент `flex: 1 1 auto; min-width: 0` (п. 3, №316); поле `.ds-textarea__field` — 100%, без рамки/фона, 16/24, `resize: none`, `field-sizing: content`, `contain: inline-size` (п. 4); support/hint — высота по контенту, паддинг 16, перенос разрешён (п. 5); подпись — многоточие (п. 6); полоса Scroll скрыта (п. 7); hover только в `@media (hover: hover)`, при `(hover: none)` гашение в Default, press — `:active` кадра (п. 8); тач-слой иконки 48×48 через `::after` и локальный алиас `--ds-textarea-touch-target` (п. 9, №301); Disable — без изменений (п. 10).
- Guard: все правила под `:not([data-mode="desktop"] *)` — на стенде блоки desktop и mobile стоят рядом (№298).

## 8. Пробелы и расхождения (для «Открытых вопросов»)

1. **Кадр примеров пуст.** `Textarea (Examples)` `57995:16086` содержит только `Header components` — ни одной группы примеров (факт 25.11.2026, бриф §4).
2. **Нет класса поля ввода** в веб-слое (№125, №301): разметка кладёт `<textarea>` в `__input-content` и стилизует его сама; в мобильном слое класс `__field` уже объявлен — веб отстаёт.
3. **Нет подписи 12/16.** В Figma у Populated это `Label` 16 высотой (12/16), в коде — только `.ds-textarea__label` 16/24; на стенде caption — свой класс (`demo.html:46`), это пробел ДС (№125, №312).
4. **Support/hint без типографики и цвета.** `__text`/`__hint` задают 16 высоты, паддинг 12 и трекинг 0.5, но не кегль/цвет; в Figma 12/16, `#616161`, в Error/Disable — цвет состояния. В итоге Hint в Error и Support/Hint в Disable остаются `#616161` (№312: «6 из 13 ячеек»).
5. **Нет класса ошибки.** `--error` в API нет, состояния Error/Error+Hover есть в Figma — на стенде и на странице это обвязка (бриф §3, №312).
6. **Паддинг Empty против Populated.** Figma: Empty 12 сверху, Populated 4; в CSS один паддинг, компенсация живёт правилом `.ds-textarea--empty .ds-textarea__input-frame` (п. 53б). Правильное место — конвертер (генератор), не `fixes.css`.
7. **`__scroll` без размеров и позиции** (№312): 8×64 и место у правого края задаёт обвязка; в Figma `Scroll/Background` привязан к `Brand/Neutral/Default` (#FFFFFF) вместо `Scroll/Default/Background` (#FAFAFA).
8. **Ширина 250 фикс.** Правило заказчика — ширина по контейнеру (fixes №55): `.ds-textarea` не растягивается, вложенный `__scroll` сжимается по контенту.
9. **`white-space: nowrap` у `__label`** (`textarea.css:16`): длинное значение уезжает за кадр (замер №312: 803,77×24 в кадре 250, вылет 566 px).
10. **Пустая/чужая структура у двух вариантов.** `Empty, Error+Hover` собран через служебный кадр `Input text` 170×52 вместо `Input content` 226×24 (`figma-tree.txt`, №312); подпись Empty — FIXED 170 вместо FILL.
11. **Анимации нет.** В `textarea.css` нет `transition` (у Input — 0.15 s); `prefers-reduced-motion` и тёмная тема семейства не описаны (№312).
12. **Неиспользуемые токены.** `--ds-form-field-pad-textarea-bottom` = 8 не используется (в Figma низ 12); 77 из 102 токенов семейства не применяются (№312).
13. **Фокус-индикатор.** Только рамка 1 px `#448AFF` (3.15:1), кольца нет, у поля `outline: 0` (№312).
14. **Мобильный слой — решение кода, не Figma** (№301, №316): тач-цель 48 — локальный алиас `--ds-textarea-touch-target` (токена `Size/12x` нет), высота auto без потолка роста, поле `field-sizing: content`.
15. **Контраст.** `#FF5252` на `#F8F9FC` — 3.03:1, рамка `#E0E0E0` — 1.25:1, плейсхолдер `#D6D6D6` — 1.38:1 (если появится правилом).

## 9. Что страница обязана показать (бриф §9)

- [ ] нет `data-guide-template` и `TODO`, 9 разделов заполнены;
- [ ] работают ввод, перенос строки, внутренняя прокрутка, hover/focus, ошибка, disabled;
- [ ] сказано, что кадр `Textarea (Examples)` пуст, примеры собраны на классах ДС;
- [ ] `check-preview` без ошибок на 1440 и 375;
- [ ] ссылки: Figma `57916:9023`, `57995:16086`, `demo.html`, спека, fixes;
- [ ] `demo.html` не изменён.

## 10. Мелкие факты для текста страницы

- Тексты Figma — сэмплы: `Label` (подпись/Empty-значение), `Input text` (значение), `Support text`, `Hint text` (`figma-tree.txt`, 31 текст).
- `Label` внутри кадра стоит у Populated в `Input content` первой строкой 16 высотой; у Empty подпись лежит прямо в кадре на 12 сверху (`boundVariables.paddingTop` = `M size/Pad input top`).
- В коде `__label` — это **значение** 16/24 (у Populated — текст, у Empty — подпись-плейсхолдер), а подпись 12/16 приходит извне: имена в Figma и коде не совпадают по смыслу (важно проговорить на странице).
- Scroll в Figma — инстанс компонента Scroll (`57995:15598` и др.), 8×64; в коде — `.ds-scroll.ds-scroll--s` (ширина `--ds-size-2x` = 8, дорожка с фоном `#FAFAFA`, ползунок `#D6D6D6`, min 24 — `scroll.css:1-22`, `ds-patterns.js`).
- Слоты `Element left/right` в канве скрыты (`hidden`) — по умолчанию выключены; в них лежат инстансы `info` (слева) и `close` (справа), 20×20.
- Демо-стенд `demo.html` уже реализует: витрину 13 вариантов, живую пару Empty↔Populated (подпись уезжает вверх, №262) и скролл-полосу с перетаскиванием; на странице-гайде эти механики повторяются на живых примерах.

## 11. Замеры собранной страницы (26.11.2026, headless Chrome, `.dsh/guides/textarea/shot.mjs`)

- Клетка матрицы Populated: корень 250×96, кадр 250×76, паддинг **3/11/11/11**, фон `rgb(248,249,252)`, рамка `rgb(224,224,224)`, радиус 12; поддержка 250×16; полоса Scroll 8×64 на x+241 (дорожка 4, ползунок 24).
- Клетка Empty: кадр 250×76, паддинг **11/11/11/11** (компенсация 12 − бордер 1), содержимое 226×52.
- В коде содержимое кадра растянуто по высоте: **226×60** (Populated) и **226×52** (Empty) вместо 40 и 24 по контенту в Figma — та же запись №312, на странице показано как расхождение.
- Живое поле: фокус — рамка `rgb(68,138,255)`, подпись 12/16 появляется, плейсхолдер скрывается; ввод 12 строк — высота кадра **76 не меняется**, `scrollTop` 288, полоса появляется, ползунок 24; колесо над полем крутит поле (`scrollTop` 0 → 340, ползунок едет); очистка — снова Empty, полоса скрыта; Disable — `disabled` не получает фокус.
- Живой hover кадра: фон `rgb(248,249,252)` → `rgb(245,245,245)`, рамка `rgb(224,224,224)` → `rgb(158,158,158)` (fixes №136).
- Disable: фон `rgb(245,245,245)`, рамка `rgb(235,235,235)`, значение `rgb(158,158,158)`; подпись и поддержка цвета состояния — обвязка страницы.
- Мобильный пример `[data-mode="mobile"]` 320 px: кадр 320×**120** (104 = 3×24 + 16×2 плюс подпись 16), паддинг **15** (16 − бордер), поле 288×72, поддержка 320×16.
- `check-preview`: **0 ошибок и 0 предупреждений** на 1440×900 и 375×812; переполнения по горизонтали нет (`over = 0`), шрифт Roboto загружен, высота документа 12 944 px (1440) и 23 251 px (375).