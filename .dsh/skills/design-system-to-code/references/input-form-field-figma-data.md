# Form field+Input — данные из Figma 1:1 (собрано 2026-08 при генерации input.html)

Источники: Figma API (файл `CJBjyS1OnRXqiOqaXYVCVd`), выгрузка `/opt/data/.hermes/desktop-attachments/DS.json`.
Нужно для оставшихся вкладок input.html (Описание/Анатомия/Поведение/Токены/Figma — сейчас рыба)
и для похожих полей (Input number / Textarea / Autocomplete).

## Как доставали

1. `GET /v1/files/{key}/component_sets` → искать name, содержащие input/field/form
   (готовых сетов: 'Input' 52670:7573, 'Input cell' 60229:74436, 'Input number' 17193:84750,
   'Element Form Field' 60231:76795, 'Form field cell' 60220:72732, …). В ответе
   `componentPropertyDefinitions` бывают ПУСТЫМИ — свойства брать через nodes:
2. `GET /v1/files/{key}/nodes?ids=52670:7573` → `document.componentPropertyDefinitions` +
   `document.children` (29 вариантов: `Size=M, Variant=Populated, State=Default`, …).
   Геометрия: у детей `Input Frame` (padding/gap/fill/stroke/cornerRadius) + `absoluteBoundingBox`
   (высота 48/36/28); заливка фрейма лежит в `fills`/`background` (SOLID, rgb → hex).
3. DS.json — это СПИСОК из 10 групп: index 9 = «Component»; `values[0]` содержит массивы
   `color` / `number` / `string` (var + rootAlias). Переменные Input — `Input/Filled/[State]/[Property]`.

## componentPropertyDefinitions (компонент Input)

- **Size** (VARIANT, default M): M / S / XS
- **Variant** (VARIANT, default Empty): Empty / Populated / No label up
- **State** (VARIANT, default Default): Default / Hover / Focus / Focus+Placeholder / Focus+Value /
  Error / Error+Hover / Disable
- **Label** (BOOLEAN, true), **Element left** (BOOLEAN, true), **Element right** (BOOLEAN, true),
  **Input text** (BOOLEAN, true), **Support text** (BOOLEAN, true), **Hint text** (BOOLEAN, true),
  **Support** (BOOLEAN, false)
- TEXT: **Input text** («Input text»), **Label text** («Label»), **Support text** («Support text»),
  **Hint text** («Hint text»)

Варианты детей: M → Populated/Empty; S и XS → только «No label up». Полный набор состояний у
каждой комбинации (8 шт), у M/Empty состояний Focus/Focus+* нет (только Disable/Error/Error+Hover/Default/Hover).

## Размеры (переменные `Input/[M|S|XS] size/*` + геометрия нод)

| Size | Высота | pad top/bottom | pad left/right | текст | лейбл/support | иконка | radius |
|---|---|---|---|---|---|---|---|
| M | 48 | 12 | 12 | 16px | 12px | 24px | 12 |
| S | 36 | 6 | 12 | 16px | 12px | 24px | 12 |
| XS | 28 | 4 | 8 | 14px | 12px | 20px | 12 (в Figma XS-токен radius = 0, на Input Frame не задан; в components/input.css — 12px) |

Общие: border 1px (Stroke/0,25x), gap фрейма 8px (Space/2x), gap фрейм↔support 4px (Space/1x),
pad support left/right 12px (Space/3x). В CSS-токенах: pad M = `--ds-space-3x`, S = `--ds-space-1-5x`
(T/B) + `--ds-space-3x` (L/R), XS = `--ds-space-1x` + `--ds-space-2x`; radius `--ds-radius-3x`.

## Цвета состояний — `Input/Filled/[State]/*` из DS.json (группа Component)

| State | bg | border | label | text | support | icon | placeholder |
|---|---|---|---|---|---|---|---|
| Default | #F8F9FC `--ds-color-shapes-default-variant` | #E0E0E0 `--ds-color-stroke-default` | #616161 `--ds-color-text-secondary` | #333333 `--ds-color-text-primary` | #616161 | #616161 `--ds-color-icon-primary` | #D6D6D6 `--ds-color-text-placeholder` |
| Hover | #F5F5F5 `--ds-color-shapes-hover` | #9E9E9E `--ds-color-stroke-hover` | #616161 | #333333 | #616161 | #616161 | #D6D6D6 |
| Focus | #F8F9FC | #448AFF `--ds-color-stroke-accent` | #448AFF `--ds-color-text-accent` | #333333 | #616161 | #616161 | #D6D6D6 |
| Focus+Placeholder / Focus+Value | те же, что Focus (отличается только контент) | | | | | | |
| Error | #F8F9FC | #FF5252 `--ds-color-stroke-negative` | #FF5252 `--ds-color-text-negative` | #333333 | #FF5252 | #FF5252 (`Icon color error`) | #D6D6D6 |
| Error+Hover | #F5F5F5 | #FF5252 | #FF5252 | #333333 | #FF5252 | #FF5252 | #D6D6D6 |
| Disable | #F5F5F5 `--ds-color-surface-disable` | #EBEBEB `--ds-color-stroke-disable` | #9E9E9E `--ds-color-text-disable` | #9E9E9E | #9E9E9E | #9E9E9E | #9E9E9E |

База: `Input/Input filled background` = #F8F9FC, `Input/Input label text color` = #616161.
Иконки: Element left = `info`, Element right = `close` (Material Icons, как в старой input.html).
Структура ноды: Input Frame (паддинг/gap) → [Element left, Input content (Label + Input text), Element right]
→ Support (Support text слева, Hint text справа — hint в панели конструктора можно не выводить).

## Страница input.html (сделано 2026-08)

- Каркас: component-template.html → input.html (`rm -f` старого read-only файла, `cp`, `chmod 644`),
  `{{Component}}` → «Form field+Input» (title/h1/вкладка Figma), `{{component-short-description}}` из
  старой страницы, в head `<link rel="stylesheet" href="components/input.css?v=1">` после showcase.css.
- Панель «Свойства компонента» (props-panel): Dark Mode → Size (M/S/XS) → Variant (Empty/Populated/
  No label up) → State (8 состояний) → свитчи Label/Element left/Element right/Input text/Support text →
  тексты Label text/Input text/Support text. Порядок/имена 1:1 из componentPropertyDefinitions.
- Логика превью: лейбл виден только при size=m и variant≠nolabel; placeholder = variant empty ||
  state focus-ph || выключен Input text; цвета состояний — inline-стилями (детерминированно, hover/
  focus не «нативные» в превью), классы `ds-input--error`/`ds-input--disabled` + inline.
- Фигура инспектора: радиус 12, border 1, py = padT (12/6/4), px = padL (12/12/8),
  `Label × N` = размер текста (16/16/14). ⚠ для обновления лейблбокса нужен `id="pf-labelbox__text"`
  в HTML (см. питфол в SKILL.md).
- Матрица «Вариантов»: 3 блока M/S/XS; M — 2 ряда (Populated, Empty), S/XS — 1 ряд (No label up);
  6 колонок состояний (Default/Hover/Focus/Error/Error+Hover/Disable; focus-ph/focus-val опущены —
  они в State-селекте интерактивной вкладки). Grid: `130px repeat(6, minmax(112px,1fr))`, шапка
  состояний отдельной строкой; `overflow-x:auto` на matrix-card. В ячейках M — лейбл+значение+support,
  S/XS — только значение/placeholder; pointer-events:none, кликабельная обёртка `.matrix-btn`
  с data-size/data-variant/data-state → `updateVarInspector(dataset)`.
- Инспектор «Вариантов» — клон `#component-code` → `#var-code` (clonePropsPanel: id cc-*/po-*/pf-* →
  vc-*; data-cc → data-vc; у лейблбокса специальный случай → `vc-label-text`).
