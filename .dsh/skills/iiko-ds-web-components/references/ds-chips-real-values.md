# Chips — реальные значения (резолв алиасов, сессия 2026-09-03)

Резолв из `/opt/data/ds-full.json` + `tokens.css` (см. `references/ds-full-alias-resolution.md` для метода).
Это НЕ из карточки спека (та — только аннотация). Чип в DS = **`+ Chip text ×`** (иконка-плюс слева,
текст, крестик × справа). Заметка спека: **«Вариант Filled НЕ используем в Chips Input»**.

## Цвета (hex после резолва алиасов)
| Токен | Алиас (var-ссылка) | hex |
|---|---|---|
| `--ds-color-chips-filled-default-background` | `var(--ds-color-shapes-default-variant)` | `#f8f9fc` |
| `--ds-color-chips-filled-hover-background` | `var(--ds-color-shapes-hover)` | `#f5f5f5` |
| `--ds-color-chips-filled-press-background` | `var(--ds-color-shapes-press)` | `#e0e0e0` |
| `--ds-color-chips-disable-background-filled` | `var(--ds-color-shapes-disable)` | `#ebebeb` |
| `--ds-color-chips-outlined-default-background` | `var(--ds-color-shapes-default)` | `#ffffff` |
| `--ds-color-chips-outlined-default-border-color` | `var(--ds-color-stroke-default)` | `#e0e0e0` |
| `--ds-color-chips-outlined-hover-border-color` | `var(--ds-color-stroke-hover)` | `#9e9e9e` |
| `--ds-color-chips-outlined-press-background` | `var(--ds-color-shapes-press)` | `#e0e0e0` |
| `--ds-color-chips-outlined-press-border-color` | `var(--ds-color-stroke-default)` | `#e0e0e0` |
| `--ds-color-chips-outlined-focus-background` | `var(--ds-color-shapes-default)` | `#ffffff` |
| `--ds-color-chips-outlined-focus-border-color` | `var(--ds-color-stroke-accent)` | `#448aff` ⭐ (синий focus) |
| `--ds-color-chips-disable-background-outlined` | `var(--ds-color-shapes-default)` | `#ffffff` |
| `--ds-color-chips-disable-border-color` | `var(--ds-color-stroke-disable)` | `#ebebeb` |
| `--ds-color-chips-text-color` | `var(--ds-color-text-primary)` | `#333333` |
| `--ds-color-chips-disable-text-color` | `var(--ds-color-text-disable)` | `#9e9e9e` |
| `--ds-color-chips-icon-color` | — (литерал) | `#616161` ⭐ (иконки/крестик) |

- **Типы:** `--filled` (из выбранного/активного), `--outlined` (доступный к выбору).
- **Состояния:** default / hover / press / **focus** (только outlined, синяя рамка #448aff) / disable.
  ⚠️ Focus-состояния у Filled НЕТ — только у Outlined.
- **Disable** = отдельный модификатор `--disabled` (+ disabled атрибут), pointer-events none.

## Размеры M / S
| Параметр | M | S |
|---|---|---|
| Высота | `var(--ds-size-8x)` = 32px | 32px |
| Скругление | `var(--ds-radius-3x)` = 12px | `var(--ds-radius-2x)` = 8px |
| Gap | `var(--ds-space-2x)` = 8px | `var(--ds-space-1x)` = 4px |
| Pad L/R | `var(--ds-space-2x)` = 8px | `var(--ds-space-1-5x)` = 6px |
| Pad T/B | `var(--ds-space-1-5x)` = 6px | `var(--ds-space-1x)` = 4px |
| Иконка | `var(--ds-icon-size-size-5x)` = 20px | `var(--ds-icon-size-size-4x)` = 16px |
| Текст | `var(--ds-typography-body-font-size-s)` = 14px | `var(--ds-typography-caption-font-size-l)` = 12px |
| Вес текста | `--ds-chips-text-weight` = 500 | 500 |

## Разметка (классы ТОЛЬКО из components.css)
```html
<div class="ds-chips ds-chips--filled">        <!-- + --outlined / --s / --disabled -->
  <span class="ds-chips__icon">…add.svg…</span>   <!-- плюс слева, цвет #616161 -->
  <span class="ds-chips__label">Chip text</span>   <!-- #333 -->
  <span class="ds-chips__close">…close.svg…</span> <!-- × справа, цвет #616161 -->
</div>
```
- Иконки: `icons/add.svg` (плюс, слева), `icons/close.svg` (крест, справа). Путь брать из файла, не рисовать самому.
- **Цвет иконок — icon-color #616161, НЕ наследуемый текст** (иначе крестик тёмный/жирный). Для disable — #9e9e9e.
- `ds-chips__close` в CSS имеет `background:#ffffff` и высоту `5x`, но цвет не задан → задать инлайн `color:<icon>`.
