# Button — эталонный разбор (веб + мобайл + группа)

Дата: 24.11.2026. Ничего не менялось, только сверка.

## Источники

- Figma: `Button` 17022:63091 (153 варианта), `Button_mob` 61827:103096 (51), `Button group` 53619:15772 (4). File key `CJBjyS1OnRXqiOqaXYVCVd`.
- Код веб: `components-web/components/Button_DS/button.css`, `components-web/fixes.css` (§17, §17б), `components-web/tokens.css`.
- Код мобайл: `components-mobile/components/Button_DS/button-mobile.css`, `components-mobile/modes.css`.
- Стенды: `components-web/components/Button_DS/demo.html`, `components-mobile/components/Button_DS/demo.html`.
- Переменные: `ds-full.json` от 16.11.2026 (может быть старше мобильных режимов).

## Варианты

- Веб: 153 = 3 размера × (5 стилей × 3 типа × 3 состояния + 3 Disable + 3 Loading).
- Мобайл: 51 = 5 × 3 × 3 + 3 + 3 (оси размера нет; все кадры 133×44).
- Свойства: `Element left` BOOLEAN, `Element right` BOOLEAN, `Text` BOOLEAN, `Button text` TEXT.

## Геометрия

| | M | S | XS | M mobile |
|---|---|---|---|---|
| Figma | 125×36 | 109×28 | 91×24 | 133×44 |
| Код | 126,5×36 | 110,5×28 | 92,6×24 | 134,5×44 |
| Паддинги | 8/12 | 4/8 | 4/6 | 12/16 |
| Gap | 8 | 4 | 4 | 8 |
| Иконка | 20 | 20 | 16 | 20 |
| Иконка x/y Figma → код | 12/8 → 13/8 | 8/4 → 9/4 | 6/4 → 7/4 | 16/12 → 17/12 |
| Подпись x/y | 40/8 → 41/8 | 32/4 → 33/4 | 26/4 → 27/2 | 44/12 → 45/12 |
| Правая иконка x | 93 → 93,5 | 81 → 81,5 | 69 → 69,6 | 97 → 97,5 |

Причина +1,5/+1: `border: 1px solid transparent` у `.ds-btn` (строка 14). У Filled/Text в Figma обводки нет; бордер входит в HUG-ширину. Ширина текста «Button» в Chrome 44,53 против 45 в Figma — отсюда +1,5, а не +2.

Правильный вариант: HUG без `height`, бордер только у Outlined, паддинг = токен − 1 px. Проверено замером: `border 1 + padding 7/11` даёт 124,53×36 и x12/y8 — как `inset shadow`, но бордер выживает в Windows High Contrast.

## Типографика

| | Figma | Код | Итог |
|---|---|---|---|
| M/S | 14/20, 500, ls 0,5 | 14/20, 500, 0,5 | ✅ |
| XS | 12/**16** | 12/**20** | ❌ блок 20 вместо 16, подпись y2 вместо y4 |
| Mobile M | 14/20, 500 | 14/20, 500 | ✅ |
| Длинный текст | HUG, без обрезки | nowrap, overflow visible | ⚠️ оба не обрезают; кнопка 572,8 px в контейнере 340 |

Строка 20 приходит из `fixes.css:361` и применяется ко всем размерам; в `button.css:20` — `line-height: 1`.

## Радиус

8 у всех размеров и стилей. Figma `Button/Border radius` → Radius/2x; код `--ds-radius-2x` (значение то же, токен не компонентный).

## Цвета и состояния

Совпали: все заливки Filled (default/hover/press), все hover/press Outlined/Text, все цвета текста, все цвета иконок (кроме neutral+disabled), все бордеры Outlined, Disabled Filled, тень по наличию и цветам.

Не совпали:

- **36 состояний**: фон Outlined/Text (5 стилей × 2 типа × 3 размера = 30) и Disable Outlined/Text (2 × 3 = 6) — `#FFFFFF` вместо transparent. В Figma `Button/.../Outlined/Default/Background` = transparent; в коде `--ds-color-button-*-lite-default` = #FFFFFF. **Figma здесь уже права** — это дефект конвертера (взял не тот токен), а не повод править макет.
- **Тень**: Figma `0 0 4 rgba(33,33,33,.12)` + `0 0 2 rgba(33,33,33,.04)`; код `0 0 4 .12` + `0 2px 2px .04`. У второго слоя y=2 вместо 0. У Disabled/Loading тени нет — совпало.
- **Neutral + disabled**: иконка #616161 вместо #9E9E9E (`.ds-btn--neutral .ds-btn__icon` перебивает disabled).
- **Warning**: текст берётся из `--ds-color-button-warning-press` (#EA7806) вместо Text/Warning — значение то же, токен не тот.

## Иконки

- Рамка 20/20/16/20 — совпало; глиф 12×12 в 20 и 9×9 в 16 — Material add, согласуется.
- Цвета по Figma — per-state `Button/*/Icon color`; в коде наследование от текста + один neutral-фикс. Значения совпали, токены — нет.
- Icon-only: у Button свойство `Text=false`, отдельный компонент `Button icon` 17123:81299; в коде модификатора нет, собирается удалением подписи (74×36 при M).

## Loading

В Figma: 12 вариантов (9 веб + 3 моб), спиннер absolute 24/20/16 в точках (50;6), (44;4), (37;4), кольцо #E0E0E0 + дуга #448AFF, подпись и иконки видны. В CSS состояния нет; стенд собирает вручную (`.snap-spin-box`), размеры/цвета/центр совпадают. Цвета спиннера в Figma — paint styles, не переменные.

## Фокус и a11y

- В наборе Figma состояния Focus нет — сравнить не с чем.
- В коде `:focus-visible` 2 px `#A8C9FF` (Accent/300), offset 2; контраст 1,68:1 к белому и 1,97:1 к #448AFF (< 3:1).
- Tab: DOM-порядок, без `tabindex`; в демо-матрице кнопки — `<span>`, вне табуляции.
- `.ds-btn--disabled` остаётся в табуляции (`tabIndex 0`), фокус ставится, клик проходит.
- Тач-зона: `::after` 48×48, замер M 132,5×48 — ок.
- Loading: нет `aria-busy`, спиннер `aria-hidden`, кнопка `disabled`.

## Button group

Figma 391×36 / 423×52 / 125×124 / 157×140; код 395,6 / 427,6 / 126,5 / 158,5 — ширины +4,6 из-за трёх кнопок +1,5, высоты совпали. Gap 8, margins 8/16 — совпали. `.ds-btn-group` — блочный flex, растягивается на всю ширину (замер 800 в контейнере 800), в Figma HUG 391.

## Дефекты кода (не из макета)

1. Битый селектор `button.css:45-52`: комментарий склеил `.ds-btn--xs` и `.ds-btn__label`; правило работает только у XS.
2. `.ds-btn--disabled` не отключает по-настоящему (фокус, клавиатура).
3. Neutral + disabled иконка (выше).
4. `line-height: 1` в компоненте; без `fixes.css` строка 14.
5. Группа растягивается.
6. Фокус-кольцо ниже 3:1.

## Дефекты Figma

1. **Accent Outlined** — `strokeAlign=CENTER` (9 веб + 3 моб): bbox 125×36, render 126×37 (S 110×29, XS 92×25, моб 134×45). У остальных outlined — INSIDE. Правило: все внутри; правка в Figma.
2. `Button/Positive/Outlined/Default/Background` указывает на `Button/Neutral/Default transparent` — опечатка привязки (значение прозрачное, визуально не влияет).
3. `Button_mob` паддинги 12/16 при привязке к `Button/M size/Pad top|left`, которые в снимке 16.11 дают 8/12 — проверить режим Mobile.
4. Спиннер Loading — paint styles, не переменные.

## Что совпало

Высоты 36/28/24/44; паддинги 8/12, 4/8, 4/6, 12/16; gap 8/4/4/8; иконки 20/20/16/20; радиус 8; шрифт 14/20 500 ls 0,5 (XS — 12); все цвета текста и бордеров; цвета иконок кроме neutral+disabled; все hover/press; Disabled Filled; тень по наличию/цветам; Button group gap/margins/высоты; мобильное правило «меняется только M»; тач 48; спиннер в стенде.

## Решения по этому компоненту

1. **Эталон** — Figma + правила ДС + WCAG, не Angular/ui-kit.
2. **Code-first токены** (в `:root` `fixes.css`, `@figma: pending`): `--ds-color-focus-ring`, `--ds-focus-ring-width/offset`, `--ds-size-touch-target`, `--ds-color-spinner-track/arc`, `--ds-duration-fast`.
3. **Дефекты конвертера** (в `generator-rules.md`, не вечные патчи): белый фон outlined/text, `border` у всех типов, XS line-height, битый селектор, захардкоженные 24/28/36, тень, цвет neutral-иконки. После правки конвертера — регенерация `button.css` и удаление патчей из `fixes.css`.
4. **Контракт Button**: оси size M/S/XS, type filled/outlined/text, color neutral/accent/positive/warning/negative (+Disable), state default/hover/press/focus/disabled/loading; слоты icon-left, label, icon-right, spinner; токены на состояние; демо-стенд.
5. **Правки** — после согласования, P0: фон, XS-строка, бордер/HUG.

## Статус на 24.11.2026

P0 применён слоем `components-web/fixes.css` п. 17в (журнал №305): бордер только у Outlined, HUG, прозрачный фон 36 состояний, XS-строка 16, тень на токенах `Shadows/Sl`, иконка Neutral+Disabled #9E9E9E. Замеры после: 124,5 / 108,5 / 90,6 / 132,5 × 36 / 28 / 24 / 44; иконка и подпись на x12/40 (M), y8; XS-подпись y4/h16; мобильная M 132,5×44, тач 48. Конвертер не исправлен — после его правки слой удаляется. P1 (фокус, loading, disabled-семантика, группа HUG) не начат.

## Контракт (эскиз)

```
Button
  axes:
    size: M | S | XS            (mobile: меняется только M)
    type: filled | outlined | text
    color: neutral | accent | positive | warning | negative | disable
    state: default | hover | press | focus | disabled | loading
  slots: icon-left, label, icon-right, spinner
  sizes: M 36 (8/12, gap 8, icon 20) · S 28 (4/8, 4, 20) · XS 24 (4/6, 4, 16) · M mobile 44 (12/16, 8, 20)
  typography: 14/20 500 ls .5 · XS 12/16
  radius: 8
  border: outlined 1 px inside, padding − 1 px
  tokens: Button/<Color>/<Type>/<State>/{Background,Border color,Text color,Icon color}
  demo: components-web/components/Button_DS/demo.html · components-mobile/.../demo.html
```
