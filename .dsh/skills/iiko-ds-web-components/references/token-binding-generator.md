# Генератор автоген-компонентов: привязка к токенам из `boundVariables`

Область: `scripts/gen_components_css.py` → генерирует классы `.ds-*` в `components/components.css`.
Ключевой принцип (правило «не считай геометрию»): **значения компонента берутся из привязки
`boundVariables` узла к токену (как вкладка Code в Dev Mode), а НЕ вычисляются из
`absoluteBoundingBox`.** Если у узла есть токен — ставим `var(--ds-токен, fallback)`,
иначе честное сырое значение. Это исправляет целый класс автоген-багов, где размеры «плавали».

## Хелпер `bound_val(node, prop, unbound=None, default_px=None)`

- Читает `node.boundVariables[prop]`, через `VAR_MAP` (`/opt/data/var_map.json`, VariableID→токен)
  достаёт имя токена и возвращает `var(--ds-токен, <fallback>)`.
- `default_px` — сырое значение узла (напр. `8px`), подставляется как **fallback** в `var()`.
- `unbound` — значение без токена (`token_for_num`/`token_for_color`/`None`), если привязки нет.
- Порядок: сначала пробуем привязку; нет — `unbound`.

Типичные `prop` из `boundVariables`: `itemSpacing` (→gap), `paddingTop/Right/Bottom/Left`,
`fills` (→background), `strokes` (→border), `rectangleCornerRadii` (→border-radius).

## Ключевые исправления, которые «лечат» вид

1. **Радиус.** Привязка радиуса лежит под ключом **`rectangleCornerRadii`** (словарь
   `RECTANGLE_TOP_LEFT_CORNER_RADIUS`, `RECTANGLE_TOP_RIGHT_…` и т.д.), а НЕ `topLeftRadius`
   (такого ключа у узла нет — старый код искал его и радиус падал в 0 / не подхватывал токен).
   В `bound_val` для словаря брать первое значение.
2. **Порядок отступов.** CSS-шорткат `padding` = `top right bottom left`. Генератор часто писал
   `left right top bottom` — при `.ds-card` это давало неверные габариты. Итерировать стороны в
   порядке `("top", "right", "bottom", "left")`.
3. **Чужой токен-подбор по цвету.** `token_for_color(col)` подбирал, например, `#FFF` →
   `var(--ds-color-expansion-panel-block-collaps-content-background)` (чужой компонент). Это выдумка.
   Когда привязки нет — ставить **честный hex** `#<h>` (из `hex_of(col)`), а не ловить чужой токен.
   Проверять постфактум: перекрёстные `--ds-color-<чужой>-*` в чужих классах — это либо легитимная
   общая палитра (`brand`, `stroke`, `form`), либо баг.
4. **Ширина по контенту.** `layoutSizingHorizontal == HUG` → `width: fit-content`; `FILL` → `100%`;
   `FIXED` → px из bbox. НЕ глушить `fit-content` флагом `drop_width` (старый код: `if not drop_width`
   — из-за этого HUG-элементы с текстом растягивались на всю ширину контейнера).
5. **Высота HUG.** `layoutSizingVertical == HUG` → `min-height` (не жёсткий `height`), `FILL` → `100%`.
6. **fallback ≠ дефолтный размер.** `var(--t, 8px)` — fallback на случай неопределённого токена.
   Реальный размер = `layoutSizing*`. Не называть fallback «дефолтным размером» (юзер поправил).

## Как строить представителя (какой вариант читать)

`pick_representative`: очки за `State=Default` (+3), `Size=M` (+2), `Type=Filled` (+1),
`Style=Accent` (+1), `Variant=Normal` (+1) → берём максимум. Но **проверять по дереву**: у отдельного
узла значения могут отличаться от первой выборки — сверять габариты с `absoluteBoundingBox` нужного
варианта и с реальными `style.fontSize/lineHeightPx/fontWeight` текстовых узлов.

## Проверка

- Рендер-замер на **изолированной** странице (не витрине — та маскирует растяжение через
  `.g-row { align-items: flex-start }`). Сверять высоты блоков с Figma.
- Аудит битых ссылок: `var(--ds-*)` в `components.css` все обязаны быть объявлены в `tokens.css`
  (было проверено: 0 битых на 423 использованных). Это НЕ признаёт «токен к правильному параметру» —
  читать реальные данные узла.
