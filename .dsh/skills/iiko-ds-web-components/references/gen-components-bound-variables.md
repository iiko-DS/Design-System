# Генератор CSS: boundVariables + дефолты, а не геометрия (правка 2026-09-02)

Класс ошибки, который чинился этой правкой: `gen_components_css.py` реконструировал
размеры/отступы/цвета из `absoluteBoundingBox` и подбора по hex, поэтому `.ds-*`
расходился с вкладкой **Code** в Dev Mode юзера. Юзер (дважды): «в фигме всё есть,
не выдумывай», «я не понимаю как ты вытаскиваешь — возьми токены+дефолты из
дерева/Dev Mode».

## Канон = Dev Mode Code. Что там реально лежит

Вкладка Code строит код из **`boundVariables`** узла + его сырых значений как дефолтов:

```css
display: inline-flex;
padding: var(--Button-M-size-Pad-top, 8px) var(--Button-M-size-Pad-right, 12px)
         var(--Button-M-size-Pad-bottom, 8px) var(--Button-M-size-Pad-left, 12px);
gap: var(--Button-M-size-Gap, 8px);
border-radius: var(--Button-Border-radius, 8px);
background: var(--Button-Neutral-Filled-Default-Background, #FFF);
```

Ключевое: **токен берётся из `boundVariables` (`VariableID:52530:5214` →
`--ds-button-m-size-pad-top` через `var_map.json`), дефолт — сырое значение узла
(`paddingTop: 8` → `8px`)**. Никакой реконструкции по bbox.

## Что есть в узле (проверено на `17022:63091` Button M/Neutral/Filled/Default)

```
boundVariables:
  itemSpacing        → {VARIABLE_ALIAS, id}
  paddingTop/Right/Bottom/Left → {VARIABLE_ALIAS, id}
  rectangleCornerRadii → {RECTANGLE_TOP_LEFT_CORNER_RADIUS: {VARIABLE_ALIAS, id}, …}
  fills              → [ {VARIABLE_ALIAS, id} ]
  effects            → [ {VARIABLE_ALIAS, id} ×10 ]
  individualStrokeWeights → {BORDER_TOP_WEIGHT: {id}, …}
+ layoutSizingHorizontal/Vertical (HUG/FILL/FIXED), paddingTop: 8.0, cornerRadius: 8, itemSpacing: 8
```

## Хелпер `bound_val(node, prop, unbound, default_px)`

Ровно «токен + fallback», как Dev Mode:

```python
def bound_val(node, prop, unbound=None, default_px=None):
    bv = (node or {}).get("boundVariables") or {}
    entry = bv.get(prop)
    if isinstance(entry, list) and entry:
        entry = entry[0]
    elif isinstance(entry, dict) and entry:
        first = next(iter(entry.values()))
        if isinstance(first, dict):
            entry = first
    if isinstance(entry, dict) and entry.get("id"):
        rec = VAR_MAP.get(entry["id"])
        if rec and rec.get("token"):
            tok = rec["token"]
            d = default_px if default_px is not None else unbound
            return f"var({tok}, {d})" if d else f"var({tok})"
    return unbound
```

Применение в `node_css()`:
- gap ← `bound_val(node, "itemSpacing", unbound=token_for_num(isp), default_px="8px")`
- padding ← по сторонам `top/right/bottom/left` (порядок CSS-шортката!)
- fallback-цвета: `default_px=f"#{hex}"` (raw hex), а не `token_for_color` (подбор чужого токена)

## БАГИ, найденные этим переходом (проверять в первую очередь)

1. **Радиус искал не тот ключ.** Было `token_by_bound(node, "topLeftRadius")` —
   такого ключа в `boundVariables` НЕТ (узел хранит `rectangleCornerRadii: {RECTANGLE_*: {id}}`).
   Результат — `border-radius` всегда падал в `token_for_num(cr)`/`0`. Фикс — читать
   `rectangleCornerRadii` (словарь, брать `RECTANGLE_TOP_LEFT_CORNER_RADIUS`), ключ
   распознаётся веткой `elif isinstance(entry, dict)` в `bound_val`.
2. **Порядок отступов.** `for side in ("left","right","top","bottom")` писал css-шорткат
   в неверном порядке. CSS ждёт `top right bottom left` → итерировать `("top","right","bottom","left")`.
3. **Подбор чужого токена по цвету.** `token_for_color(col, pref)` по белому `#FFF` давал
   `var(--ds-color-expansion-panel-block-collaps-content-background)` в `select-form` и
   `--ds-color-chips-input-error-cursor-color` в `__label` чекбокса — это выдуманные имена,
   НЕ принадлежащие компоненту. Фикс: `bound_val(..., unbound=f"#{hex}", default_px=f"#{hex}")` —
   есть токен = свой токен, нет = честный hex. Замер: перекрёстные подборы 122 → 97,
   оставшиеся легитимны (у `Input` токены правда называются `Form field*`, у `Elements` —
   `brand*`, у `Table` — `Stroke/Default`). Проверка: разложить `components.css` на
   `.ds-*`-блоки, заголовок даёт базовый компонент, `var(--ds-color-*)` — владельца по
   первому слову после `--ds-color-`; собственник != база → либо легит, либо подбор.
4. **`fit-content` душился `drop_width`.** `if drop_width: pass` стоял ПЕРЕД веткой HUG,
   поэтому HUG-компоненты с текстом (`chips`, `snackbar`) получали `drop_width=True` и
   НЕ получали `width: fit-content` → растягивались на 1201px. Фикс: ветку HUG ставить
   раньше и безусловно: `if sz_h=="FILL": 100% elif sz_h=="HUG": fit-content
   elif sz_h=="FIXED": token_for_num(w)`. Замер `fit-content` в файле: 5 → 43.
   ⚠️ Витрина (`gen_gallery.py` `.g-row { align-items: flex-start }`) маскирует эту
   проблему — проверять автоген-класс в изолированной странице или реальном прототипе,
   а не на витрине (см. `autogen-width-fit-content.md`).

## Привязка цветов текста (`__label` / `__part`) — ТОЖЕ через boundVariables

`text_color()` и оба вхождения в `walk_parts` использовали `token_for_color(col, kw)` —
та же выдумка. Заменить на `bound_val(ts[0], "fills", unbound=f"#{hex}",
default_px=f"#{hex}")` (текст-узел хранит `fills` в своих `boundVariables`).

## Цепочка и проверка

```
gen_components_css.py → components/components.css
build_spec.py         → iiko-ds-spec.md
```
Скрипт-проверка «нет выдуманных токенов»: для каждого `.ds-*`-блока владелец
`--ds-color-*` == база заголовка, иначе — легит или подбор; и `var(--ds-*)` минус
`defined(tokens.css)` = пусто. Рендер-самотест: `browser_console` по изолированной
странице, габариты сверены с Dev Mode (chips 123×32 r12, select-form 250×137, arrow
`var(--ds-size-6x)`).
