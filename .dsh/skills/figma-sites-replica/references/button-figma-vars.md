# Button: реальные переменные Figma (DS.json) — для вкладки «Токены» (v=91)

После жалобы юзера «подставить наши реальные данные из фигмы по примерам кнопок как они в фигме отрисовано и те токены что есть в переменных» таблица «Варианты» переведена с dot-нотации на реальные имена переменных.

## Формат имени переменной
`Button/[style]/[type]/[state]/[property]`
- style: `Accent | Negative | Neutral | Positive | Warning` (капс первого слова ключа)
- type: `Filled | Outlined | Text`
- state: `Default | Hover | Press`
- property (по группе): `Background` (bg) | `Border color` (border, ТОЛЬКО у outlined) | `Text color` (label) | `Icon color` (icon)

**Disable** — отдельная группа `Button/Disable/...` (не зависит от style):
- bg → `Button/Disable/Background filled` / `Background outlined` / `Background text` (по типу, строчными)
- border → `Button/Disable/Border color`
- label → `Button/Disable/Text color`
- icon → `Button/Disable/Icon color`

## Реализация в JS (button.html)
- `FIGMA` — объект `{ 'Button/.../Background': '#448AFF', ... }` со ВСЕМИ ~215 переменными `Button/...` (цвета + размеры). Генерируется из DS.json:
  ```python
  # пройти по DS.json рекурсивно, собрать {name:value} где name.startswith('Button/') и value не None
  # hex привести к верхнему регистру (чисто для отображения; в CSS рабочий и lowercase)
  ```
- `figmaVarName(style, type, group, state)` — маппинг (см. формат выше); `figmaCap(s)=s[0].toUpperCase()+s.slice(1)`.
- `stateColors(style,type,state)` → `{bg,border,text,icon}` из FIGMA; для disable — `Button/Disable/...`; для не-outlined `border='transparent'`.
- `stateButton(style,type,state,withIcon)` — кнопка-пример ПО DS, НЕ по ds-btn-классам.
- **Строку/группу рендерить только если `FIGMA[figmaVarName(...)]` существует** — не выдумывать переменную.

## Кнопка-пример по DS (размер M — из переменных)
`height:36px; padding:8px 12px; gap:8px; border-radius:8px; font-size:14px; font-weight:500;` иконка `20px` (если строка «Icon» — иконка «+» (add), `<svg width="20" height="20" ... stroke="currentColor"><path d="M5 12h14M12 5v14"/></svg>`, цвета `Icon color`; v=93 — НЕ звезда lucide, реальная иконка кнопки в нашей Figma = «add»/плюс); Outlined → `border:1px solid <Border color>` + прозрачный фон; Filled/Text → `border:1px solid transparent`.
Источники: `Button/M size/Pad left|right|top|bottom`, `/Gap`, `/Text size`, `/Text weight`, `/Icon size`, `Button/Border radius` (8px), `Button/Border size` (1px).
кэш: юзер кэширует страницу → Ctrl+F5 / инкогнито; истина о публикации — GitHub contents API (не raw/PAGES CDN).

## Border-группа по типам (только реальные токены)
- Outlined: `Default/Hover/Press` + `Button/Disable/Border color` (полный набор).
- Filled/Text: только `Button/Disable/Border color` (в DS нет `.../Filled/.../Border color`).
- Т.е. в группе «Border (Обводка)» у Filled/Text остаётся одна строка «Disable» — это корректно, а не баг.

## Ключевые значения (пример, Accent)
- Filled default bg `#448AFF`, hover `#3969D5`, press `#2651B5` (text/icon `#FFFFFF`).
- Outlined default `background #FFFFFF00`, border/icon/text `#448AFF`, hover bg `#F5F9FF`, press bg `#E8F0FF`.
- Text default bg `#FFFFFF00`, icon/text `#448AFF`.
- Disable bg filled `#EBEBEB` / outlined+text `#FFFFFF00`, border `#EBEBEB`, text/icon `#9E9E9E`.
- Neutral filled: bg `#FFFFFF`, text `#333333`, icon `#616161`; outlined border `#E0E0E0`.
