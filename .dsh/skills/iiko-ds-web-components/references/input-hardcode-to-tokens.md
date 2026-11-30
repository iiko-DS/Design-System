# Замена hardcode → токены на примере input.html (INP)

Проверенный кейс (2026-09-02). Отличие от button/badge: **`INP.colors` уже частично
токенизирован** — у каждого поля пара `hex` + `*Var` (имя токена), код-панель уже выводит
`var(<*Var>, <hex>)`. Замена здесь — **hex-фолбэк → `var(<*Var>)`**, а не поиск токенов с нуля.

## Что было в объекте (структура)
`INP.colors[state]` = `{ bg, bgVar, border, borderVar, label, labelVar, text, textVar,
support, supportVar, iconL, iconR, iconVar, ph }`.
Состояния: `default, hover, focus, focus-ph, focus-val, error, error-hover, disable`
(`focus-ph`/`focus-val` = алиасы `focus` через `INP.colors['focus-ph'] = INP.colors.focus`).
Рендер превью (`inputMarkup`, ~строки 621–656) берёт **инлайновые hex** (`c.bg`, `c.border`,
`c.label`, `c.text`, `c.support`, `c.iconL`, `c.iconR`, `c.ph`) — НЕ через CSS-классы.

## Правила замены (значения → var())
- `bg`→`var(bgVar)`, `border`→`var(borderVar)`, `label`→`var(labelVar)`,
  `text`→`var(textVar)`, `support`→`var(supportVar)`.
- **`ph` (placeholder):** для всех состояний кроме disable → `var(--ds-color-text-placeholder)`;
  для **disable** `ph` = `#9E9E9E` → `var(--ds-color-text-disable)` (НЕ placeholder).
- **Иконки — раздельно (критично):** в рендере используется `iconL` и `iconR` по отдельности
  (поле `iconVar` НЕ потребляется — мёртвое). Одна `iconVar` не покрывает и левую, и правую:
  в Error левая `#616161` (серая), правая `#FF5252` (красная). Вслепую `var(iconVar)` в обе →
  **левая иконка в Error покраснеет (регресс)**. Заменять:
  - `iconL` → `var(--ds-color-input-filled-<state>-icon-color-default)`
  - `iconR` → `var(--ds-color-input-filled-<state>-icon-color-error)` только для `error`/`error-hover`; иначе тоже `...-default`
  - disable → `var(--ds-color-input-filled-disable-icon-color-disable)` (валиден `-disable`, НЕ `-default`)

## Питфоллы (найденные здесь; `node --check` их ловит)
1. **Съеденная запятая между state-записями** → `Unexpected identifier 'hover'`, вся страница
   мертва. Всегда `node --check` после вставки; добавлять разделитель `,` после каждого
   состояния кроме последнего.
2. **`error-hover` не имеет токенов иконок в `tokens.css`** → переиспользовать
   `--ds-color-input-filled-error-icon-color-default` / `-error` (резолвятся ровно в те же
   `#616161`/`#FF5252`, цвет не меняется). Зафиксировать юзеру.
3. **disable-иконка** — правильный токен `--ds-color-input-filled-disable-icon-color-disable`.

## Проверка «0 регрессий» (рабочий приём)
Резолвни каждый новый `var(--ds-*)` до hex по `tokens.css` (цепочки `var()` + палитра) и сверь
с hex из бэкапа. Тогда видно: `default.hover... .ph` и пр. — 40/40 совпало, 0 регрессий, 0 hex.
Бэкап: `cp input.html input.html.bak-hardcode-tokens` перед правкой.
