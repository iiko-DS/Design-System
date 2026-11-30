# Спецификация компонентов прослойки (свёрено с Figma, 2026-08)

Источник: страницы «🔵Готово 🧾» в ДС Figma, данные `/opt/data/ds_components_full.json`,
рендер-эталоны `/opt/data/figma_refs/`. Использовать при добавлении/проверке компонентов.

## Button (153 варианта: Size × Style × Type × State)

| Size | Размер | rad | padding | gap | шрифт | иконки |
|---|---|---|---|---|---|---|
| XS | 91×24 | 8 | 4px 6px | 4 | 12px/500 | 16px |
| S | 109×28 | 8 | 4px 8px | 4 | 14px/500 | 20px |
| M | 125×36 | 8 | 8px 12px | 8 | 14px/500, ls 0.5 | 20px |

Цвета Filled (default / hover / press, текст #FFF кроме Neutral):

| Style | default | hover | press | текст |
|---|---|---|---|---|
| Accent | #448AFF | #3969D5 | #2651B5 | #FFF |
| Neutral | #FFF | #FAFAFA | #EBEBEB | #333 |
| Positive | #14B456 | #119C34 | #0F852C | #FFF |
| Negative | #FF5252 | #F4372F | #DE1A12 | #FFF |
| Warning | #FFAB40 | #FE8C06 | #EA7806 | #FFF |

Outlined: bg #FFF, border = цвет стиля, hover/press = lite-цвета (Accent #F5F9FF/#E8F0FF, Positive #F3FCF7/#E0F8EA, Negative #FFF8F8/#FFE5E5, Warning #FFFCF8/#FFF4E5), текст = цвет стиля. **Исключение: Warning Outlined/Text текст = #EA7806 (press), НЕ #FFAB40.** Text-тип: bg #FFF + те же lite hover/press.

Disable: Filled #EBEBEB/#9E9E9E; Outlined #FFF + border #EBEBEB + текст #9E9E9E; Text #FFF + текст #9E9E9E. Loading — вне скоупа (Angular-спиннер).

## Input (Size × Variant × State; размеры 250px шириной)

| Size | Высота | rad | padding | поле |
|---|---|---|---|---|
| M | 48 | 12 | 12 | 16px (лейбл 12px сверху) |
| S | 36 | 12 | 12 | 16px, без лейбла |
| XS | 28 | (в Figma rad не задан на Input Frame) | 4px 8px | 14px, без лейбла |

Frame: Default bg #F8F9FC border #E0E0E0 → Hover bg #F5F5F5 border #9E9E9E → Focus bg #F8F9FC border #448AFF (+лейбл #448AFF) → Error border #FF5252 (лейбл/support #FF5252) → Disable bg #F5F5F5 border #EBEBEB (все тексты #9E9E9E).
Тексты: лейбл 12px #616161 (при пустом поле — 16px, как placeholder), значение 16px #333, placeholder #D6D6D6, support 12px #616161. Gap frame↔support: 4px. Иконки слева/справа 20px #616161.

## Checkbox / Radio

- 20×20 Material Icons, иконка через `::before` по состоянию: `check_box_outline_blank` / `check_box` / `indeterminate_check_box`; радио: `radio_button_unchecked` / `radio_button_checked`.
- Цвета: deselected #616161 (--ds-color-icon-primary), selected/indeterminate #448AFF (accent), Error #FF5252, Disable #9E9E9E.
- Label 14px/400 ls 0.25 #333; gap контрол↔label 8px; support 12px #616161 (error #FF5252), margin-left 28px.
- **Группы**: вертикаль gap 8px (--ds-space-2x), горизонталь gap 32px (--ds-space-8x). Button group: gap 8px, Margins=On → padding 8px 16px.

## Badge

- Counter: 19×18, rad 9999, текст 12px/500 #FFF, padding 0 4px, min-width 19px.
- Point: 8×8, border-radius 50%.
- Стили: Accent #448AFF, Positive #14B456, Warning #FFAB40, Negative #FF5252 (--ds-color-badge-*-background).

## Проверка соответствия токенам

- Все значения выше мапятся на токены `--ds-color-*`, `--ds-radius-2x/3x`, `--ds-space-*`, `--ds-typography-*` в tokens.css (см. check_tokens.py).
- Верификация без локального Chromium: browser_console + getComputedStyle по селекторам; псевдоэлементы — `getComputedStyle(el, '::before').content`.
