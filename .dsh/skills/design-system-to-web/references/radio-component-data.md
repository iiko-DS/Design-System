# Radio — данные для страницы radio.html (собрано 2026-08-22, ДС iiko)

Источники: Figma API (файл CJBjyS1OnRXqiOqaXYVCVd) + DS.json (`/opt/data/.hermes/desktop-attachments/DS.json`, группа Component).
Собрано для вкладки «Компонент» (Интерактивный + Варианты). Задача в момент сбора была заблокирована параллельной сессией — данные готовы к использованию, JS-часть не дописана.

## Свойства компонента (componentPropertyDefinitions)

- **Radio button** (COMPONENT_SET, node `54095:4263`, страница «Radio button» canvas `54063:309`):
  - `Variant` (VARIANT): Normal / Error / Disable (default Normal)
  - `Type` (VARIANT): Deselected / Selected (default Deselected)
  - `State` (VARIANT): Default / Hover / Press (default Default)
  - 14 вариантов-детей; имена `Variant=…, Type=…, State=…` (у Disable вариантов только 2: Deselected/Selected × State=Default)
- **Radio button label** (COMPONENT_SET `54095:4306`): те же Variant/Type + BOOLEAN `Label`, `Support` (default false), `Icon left#…`, `Icon right#…` (default true)
- **Radio button group** (COMPONENT_SET `54095:4392`): `Orientation` (VARIANT) Vertical/Horizontal + SLOT-ы `Slot vertical/horizontal` (preferredValues → «Radio button label»)

## Геометрия (из детей-вариантов, nodes API)

- Контрол: INSTANCE «Icon size» **20×20** (Material Icons `radio_button_unchecked` / `radio_button_checked`; VECTOR icon 17×17)
- Подложка состояния: INSTANCE «State» — **28×28 круг** (ELLIPSE «Background») под иконкой; radius = 14 (50%)
- Label: gap **8px** (`--ds-space-2x`), текст 14px/400, letter-spacing 0.25, line-height 20px
- Support: 12px/400, ls 0.5, gap 4px (`--ds-space-1x`), отступ слева 28px (`--ds-space-7x`), подпись под контролом (margin-left 28px в selection.css)
- Group: vertical gap 8px (`--ds-space-2x`), horizontal gap 32px (`--ds-space-8x`)

## Цвета (DS.json, точные значения + алиасы)

Icon color:
- Normal/Deselected → `#616161` (Icon/Primary) — `--ds-color-icon-primary`
- Normal/Selected → `#448aff` (Icon/Accent) — `--ds-color-icon-accent`
- Error (оба типа) → `#ff5252` (Icon/Negative) — `--ds-color-icon-negative`
- Disable (оба типа) → `#9e9e9e` (Icon/Disable) — `--ds-color-icon-disable`

State-подложка (Background, 28×28 круг):
- Normal/Deselected: Default transparent, Hover `#ebebeb` (Neutral/100), Press `#e0e0e0` (Neutral/200)
- Normal/Selected: Default transparent, Hover `#e8f0ff` (Accent/100), Press `#ccdfff` (Accent/200)
- Error (оба типа): Default transparent, Hover `#ffe5e5` (Negative/100), Press `#ffcccc` (Negative/200)
- Disable: transparent во всех

Label/support text: label `#333333` (Text/Primary); disable `#9e9e9e` (Text/Disable); support `#616161` (Text/Secondary); error support `#ff5252` (Text/Negative).

## Имена переменных Figma (для инспектора токенов)

`Radio button/{Variant}/{Type}/{State}/Icon color` (напр. `Radio button/Normal/Selected/Icon color`), `Radio button/{Variant}/{Type}/{State}/Background`, `Radio button/Error/Icon color` (без типа!), `Radio button/Disable/…`. Размер: `Radio button/Icon size` = 20px (Icon size/Size 5x).

## CSS-реализация (selection.css, уже готова)

Классы `.ds-radio`, `.ds-radio__input` (скрытый), `.ds-radio__box` (20px, `::before` лигатуры material-icons), `.ds-radio__label`, `.ds-radio__support`, модификаторы `--error`/`--disabled`, группы `.ds-radio-group--vertical/horizontal`. Иконка переключается `:checked + .ds-radio__box::before { content: 'radio_button_checked' }`.
Добавлен (2026-08-22, для hover/press-подложки в превью/матрице): `.ds-radio__state` — absolute круг 28×28 по центру `.ds-radio__box` (position:relative), z-index 0; `.ds-radio__box::before { position:relative; z-index:1 }` (иначе state перекрывает иконку — ::before рисуется раньше детей). Checkbox не затронут.

## Рецепт извлечения (проверено в этой сессии)

1. `/v1/files/{key}/component_sets` → для Radio отдал `props: {}` (ПУСТО) — не источник свойств!
2. `GET /v1/files/{key}?depth=3` (~6.5 МБ) → walk дерева: `COMPONENT_SET | Document/     Radio button/Radio button | id: 54095:4263` (и label/group рядом; в разделе Divider есть ещё «Radio button (Examples)» FRAME `58263:8030`)
3. `GET /v1/files/{key}/nodes?ids=54095:4263,54095:4306,54095:4392` (~390 КБ) → полные `componentPropertyDefinitions` + дети-варианты с геометрией/fills.
