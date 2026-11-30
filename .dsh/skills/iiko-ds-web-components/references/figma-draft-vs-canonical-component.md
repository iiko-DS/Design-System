# Черновой (Draft) vs канонический компонент — выбор правильного эталона

Замер 2026-09-02. Урок: **каталог собирается со ВСЕХ страниц файла, включая `Draft`**, и черновой сет
с тем же именем попадает в каталог рядом с каноническим. Если генератор берёт черновик как эталон,
класс получает неверный вид. Юзер показал Dev Mode (вкладка «Code») как канон — надо сверять с ним.

## Симптом и корень

Автоген `.ds-button-new` отрисовался как 42px высотой, отступы 16/16, radius 0, тёмный текст на синем.
Юзер: «Я не вижу никакой Button New… в фигме всё есть, не выдумывай». Сверка с деревом дала:

| Параметр | В ДС (Figma, Button) | Рендер автогена (.ds-button-new) |
|---|---|---|
| Размер | **125×36** (HUG/HUG) | **68×42** (и в изолированной странице 1201×34 из-за растяжения) |
| Отступы | 8 / 12 / 8 / 12 | 16 / 16 / 10 / 10 |
| Радиус | 8 | 0 |
| Текст на заливке | белый (Inversive) | тёмный (#333) |
| Привязка токена | `--Button-M-size-Pad-top` и т.д. | `--ds-color-expansion-panel-...` (чужой) |

Причина — **"Button New" — это другой, черновой узел**, а не «кривой генератор».

## В файле ДС два разных узла с вроде бы одним смыслом

Источник истины: `figma_catalog.json` / `found_all.json` — у каждой записи есть `page` и `status`.

| name | node_id | page | status | вариантов | параметры |
|---|---|---|---|---|---|
| **Button** (канонический) | `17022:63091` | **Button** | 🔵 Готово | **153** | Size×Style×Type×State; M → pad 12/8, gap 8, radius 8, `boundVariables: VariableID:52530:*` |
| **Button New** (черновик) | `16321:6498` | **Draft** | 🔴 Не готово | 2 | `Type=btn-36` 95×36 pad 10/16; `Type=btn-28` 66×28 pad 6/12; без radius/типов/стилей |
| **Button** (двойник-иконка) | `16953:14851` | **Draft** | 🔴 Не готово | 13 | `Type=Icon`/`Icon_outlined` — кнопки-иконки, тоже черновые |

Канонический вариант кнопки (дефолтный эталон `Size=M, Style=Neutral, Type=Filled, State=Default`):
`125×36`, `layoutSizingHorizontal: HUG`, `layoutSizingVertical: HUG`, `layoutMode: HORIZONTAL`,
`paddingTop/Right/Bottom/Left: 8/12/8/12`, `itemSpacing: 8`, `cornerRadius: 8`,
`boundVariables: itemSpacing/paddingLeft/paddingTop/paddingRight/paddingBottom → VariableID:52530:5212..5216`,
`rectangleCornerRadii → VariableID:52530:5211`, `fills → VariableID:52530:5160`, `effects → VariableID:52902:2827..2836`.

## Как выбирать канонический узел

1. У записи каталога читать `page` и `status` (поля есть в `found_all.json`).
2. Канонический — **рабочая страница** (`page` = имя компонента, напр. `Button`) и **`status` 🔵 Готово**.
3. Исключать `page='Draft'` и `status='🔴 Не готово'` — это черновики/тестовые заготовки.
4. Дубли имён различать по node_id **и** по странице/статусу, не только по id. Замер дублей имён на ДС iiko:
   `Button ×2`, `Chips Input ×2`, `Control Panel ×2`, `Divider ×2`, `Elements ×2`.
5. Компоненты-«части» с 1–2 вариантами (`Card header`, `Dialog header`, `Expansion content`, `Step`, …)
   — нормальные под-части, не черновики; НЕ удалять.

## Как читать точные значения (канон = Dev Mode «Code»)

Значения НЕ реконструировать по bbox — читать поля самого узла (это то, что Dev Mode показывает):

- размеры/поведение: `layoutSizingHorizontal` (`HUG`/`FILL`/`FIXED`), `layoutSizingVertical`;
- отступы/радиус/gap: `paddingTop/Right/Bottom/Left`, `cornerRadius`, `itemSpacing`;
- цвета/тени: `fills`, `strokes`, `effects`;
- **токены**: `boundVariables` → `VariableID` → `var_map.json`/`style_map.json` → `--ds-<token>`. Dev Mode
  печатает `var(--Button-M-size-Pad-top, 8px)` — это и есть связанные переменные с дефолтом.

Собранный по `boundVariables` CSS совпадает с вкладкой «Code» Dev Mode один в один.

## Проверка после выбора эталона

- Кнопка `--m --accent --filled` в изолированной странице (не на витрине — витрина маскирует растяжение
  через `align-items: flex-start`): `36×36`, pad `8/12`, radius `8`, фон `#448AFF`, текст белый.
- `document.fonts.check('500 14px Roboto')` = true; `performance` без внешних `resource` (автономность).
- В спеке у `### Button` карточка с `Size/Style/Type/State`, токенами `--ds-color-button-*`, разметкой
  `.ds-btn ds-btn--m ds-btn--accent ds-btn--filled`, CSS из `components/button.css`.
```
```
