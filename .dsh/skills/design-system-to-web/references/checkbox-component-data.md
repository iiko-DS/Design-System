# Checkbox: полные данные для страницы checkbox.html (2026-08-22)

Страница `checkbox.html` — каркас из `component-template.html`. Вкладка «Компонент» показывает **компонент «Checkbox label»** (правило юзера 2026-08-22: «Если ты берёшь компонент Checkbox label — значит только его значения»): превью = [Checkbox left][Label text][Checkbox right] + Support text снизу; панель свойств = Variant/Type + булевы Checkbox left/right/Label/Support text (+ Dark Mode + Label text); **State убран** (у label нет состояний); матрица = 9 вариантов (Variant×Type, без колонок состояний, каждая ячейка [box][label][box], иконка 20px), подпись `checkbox / Variant / Type`. Иконки label: Deselected → `check_box_outline_blank`, Selected → `check_box_fill`, Indeterminate → `indeterminate_check_box_fill` (в ::before — лигатуры `check_box`/`indeterminate_check_box`). Остальные вкладки — каркасы рыбы с `{{...}}`.

## Свойства (componentPropertyDefinitions, сет `53806:5694`)

| Параметр | Тип | Опции (default) |
|---|---|---|
| `Variant` | VARIANT | Normal / Error / **Disable** (default Normal) |
| `Type` | VARIANT | Deselected / Selected / **Indeterminate** (default Deselected) |
| `State` | VARIANT | Default / Hover / **Press** (default Default) |

Размеров у Checkbox НЕТ (в отличие от Button) → в матрице одна колонка «20px · Material Icons»,
без M/S/XS. Сет «Checkbox label» (53810:880): BOOLEAN `Checkbox left/right`, `Label`, `Support text`
(все default True, support False) + Variant/Type (Type-опция там с опечаткой «Inderterminate»).
Сет «Checkbox group» (53810:889): Orientation [Vertical/Horizontal].

## Фактический список вариантов (НЕ декартово произведение!)

`Disable` имеет ТОЛЬКО `State=Default` (3 варианта: Deselected/Selected/Indeterminate × Default;
Hover/Press в Figma отсутствуют) → в матрице у блока Disable одна колонка состояний
(`STATES = variant === 'Disable' ? ['Default'] : [...]`). Normal/Error — полные 3×3. Итого 21 вариант.

## Опечатка «Inderterminate» в DS.json

Имена переменных в DS.json: `Checkbox/Normal/Inderterminate/Icon color` (с опечаткой!), а опция
Type в componentPropertyDefinitions — «Indeterminate». ПРАВИЛО: в UI/матрице/подписях — написание из
componentPropertyDefinitions («Indeterminate»); поиск токенов — по ФАКТИЧЕСКИМ именам DS.json
(«Inderterminate»). Проверять оба написания grep-ом перед выводом «токена нет».

## Цвета (DS.json, все комбинации; alias → value)

Иконки (20px, Material glyph):
- Deselected → `Icon/Primary` #616161; Selected/Indeterminate → `Icon/Accent` #448AFF
- Error → `Icon/Negative` #FF5252 (все три типа); Disable → `Icon/Disable` #9E9E9E (все три типа)

Подложка-круг State 28×28 (есть у Normal/Error, у Disable НЕТ):
- Normal/Deselected: Default transparent / Hover `Neutral/100` #EBEBEB / Press `Neutral/200` #E0E0E0
- Normal/Selected + Normal/Indeterminate: Default transparent / Hover `Accent/100` #E8F0FF / Press `Accent/200` #CCDFFF
- Error (все типы): Default transparent / Hover `Negative/100` #FFE5E5 / Press `Negative/200` #FFCCCC
- Default везде: `Shapes/Default transparent` #ffffff00

Лейбл: `Text/Primary` #333333 (Normal/Error), `Text/Disable` #9E9E9E (Disable).

## Геометрия и токены

- Иконка: 20px (`Checkbox/Icon size` = `Size 5x` → `--ds-size-5x`); подложка: 28×28 круг
  (`--ds-size-7x`, radius `--ds-radius-circular` 9999px, `/* ELLIPSE 28×28 */`)
- gap иконка↔лейбл: 8px (`--ds-space-2x`); лейбл: 14px/400 (`Body/Font size/S`,
  `--ds-typography-font-size-3-5x`, weight `--ds-typography-font-weight-regular`), letter-spacing 0.25, line-height 20
- Support text: 12px/400 (`Caption/Font size/L` `--ds-typography-font-size-3x`), отступ слева 28px,
  gap от лейбла 4px (`Space/1x`)
- Группа: vertical gap 8px (`Space/2x`), horizontal gap 32px (`Space/8x`)

CSS-переменные страницы — ТОЛЬКО точные токены Checkbox из DS.json (проверено check_tokens.py):
- иконки: `--ds-color-checkbox-normal-deselected-icon-color`, `--ds-color-checkbox-normal-selected-icon-color`,
  `--ds-color-checkbox-normal-inderterminate-icon-color` (опечатка в имени токена!), `--ds-color-checkbox-error-icon-color`,
  `--ds-color-checkbox-disable-{deselected|selected|inderterminate}-icon-color`
- лейбл: `--ds-color-checkbox-label-text-color`, `--ds-color-checkbox-label-text-disable-color`
- подложки: `--ds-color-checkbox-{variant}-{type}-{state}-background` (18 комбинаций) + `--ds-color-checkbox-disable-background`
- НЕ использовать общие `--ds-color-icon-primary`/`--ds-color-text-accent`/`--ds-color-text-negative`/`--ds-color-text-disable`
  для чекбокса — закон «данные 1:1 из токенов» (2026-08-22, юзер: «Все данные один в один как в фигме и токенах»).
  Имена Figma-переменных (для подписей/таблиц): «Inderterminate» с опечаткой — в UI «Indeterminate» (см. выше).

## Подпись инспектора

`checkbox / <Variant> / <Type> / <State>` (напр. `checkbox / Error / Selected / Hover`); в коде —
`po-label` (интерактивная) и `vc-label` (клан «Вариантов»). Порядок = порядок панели Figma.

## Проверено на странице (браузер + headless)

- Вкладки/подвкладки переключаются, превью/код/инспектор обновляются, консоль чистая
- Нет гор. скролла: `document.body.scrollWidth (1265) < window.innerWidth (1280)`;
  матрица и `#var-code *` — `scrollWidth <= clientWidth + 1` у всех элементов
- `?v=` в head: tokens.css / showcase.css / components/selection.css (инкремент при публикации);
  checkbox.html и components/selection.css уже в `FILES` publish_ds_web.py; Checkbox есть в sidebar.js
- Скриншоты СВОЕЙ страницы НЕ делать (запрет юзера 2026-08-22, см. `references/headless-screenshot-verification.md`) — проверка DOM/computed/console.
