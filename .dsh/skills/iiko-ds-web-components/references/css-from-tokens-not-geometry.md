# Генерация CSS компонентов из Figma: токены, а не геометрия

Класс задачи: `gen_components_css.py` строит `.ds-*` классы для компонентов каталога.
Главный принцип, который юзер жёстко закрепил (2026-09-02):
**значения компонента брать из токенов + дефолтов (`boundVariables`), как вкладка Code в Dev Mode,
а НЕ считать по геометрии (`absoluteBoundingBox`).** «Не нужно гадать и что-то выдумывать. Есть
компонент, у него есть данные и токены».

## Ключевой хелпер: `bound_val(node, prop, unbound, default_px)`

Читает `node.boundVariables[prop]` → `var_map.json[VariableID]` → имя токена, возвращает
`var(--ds-token, fallback)`. `fallback` — сырое значение узла. Противоположность прежнему
`token_by_bound` (возвращал только `var(--token)` без дефолта и падал на неверном ключе).

```python
def bound_val(node, prop, unbound=None, default_px=None):
    bv = (node or {}).get("boundVariables") or {}
    entry = bv.get(prop)
    if isinstance(entry, list) and entry: entry = entry[0]
    elif isinstance(entry, dict) and entry:
        first = next(iter(entry.values()))          # rectangleCornerRadii — словарь RECTANGLE_*
        if isinstance(first, dict): entry = first
    if isinstance(entry, dict) and entry.get("id"):
        rec = VAR_MAP.get(entry["id"])
        if rec and rec.get("token"):
            d = default_px if default_px is not None else unbound
            return f"var({rec['token']}, {d})" if d else f"var({rec['token']})"
    return unbound
```

## 4 бага, исправленных в этой переработке

1. **Радиус падал в 0.** Искался ключ `topLeftRadius`, которого в узле нет. Радиус в `boundVariables`
   лежит под `rectangleCornerRadii` (словарь `RECTANGLE_*`). `bound_val` обрабатывает dict-случай.
   Кнопка теперь `border-radius: var(--ds-button-border-radius, 8px)`.
2. **Порядок отступов CSS-шортката.** Было `left right top bottom` (неверно). CSS ждёт
   `top right bottom left`. Итерация паддингов: `for side in ("top","right","bottom","left")`.
3. **Подбор ЧУЖОГО токена по цвету.** Прежний `token_for_color` подбирал `#FFF` →
   `var(--ds-color-expansion-panel-block-collaps-content-background)` (чужой компонент). Так нельзя:
   если `boundVariables` на fills нет — ставить честный `#{hex}`, а НЕ похожий токен. Это убрало
   перекрёстные ссылки 122→97; оставшиеся легитимны (у Input токены реально `Form field*`,
   у Elements — `brand*`, у Table — `Stroke/Default`).
4. **`fit-content` для HUG-ширины.** `drop_width` глушил ширину совсем, и компоненты с текстом
   (chips) растягивались на 1201px в flex-колонке. Правильно: `sz_h == "HUG"` → `width: fit-content`
   независимо от `drop_width`; `FILL` → `100%`; `FIXED` → px.

Итог примера из сессии: `ds-chips` → `fit-content` (HUG), `ds-select-form` → 250px (FIXED),
`ds-arrow` → `var(--ds-size-6x)`.

## Как сверять цвет у произвольного текстового/вложенного узла

`text_color(node, kw)`, `deep_visual(node, kw)` (глубже 3px) и `walk_parts`-подобные — тоже перевели
с `token_for_color` на `bound_val(узле, "fills"/"strokes", unbound="#hex", default_px="#hex")`.
Никакого «подбор по значению» вне привязки.

## Проверка после пересборки

Не счётчик «битых токенов» (он ничего не доказывает). Смотреть по факту:
- у каждого автоген-класса токен + fallback, а не голый px/шедший от геометрии;
- ни одного `var(--ds-color-expansion-panel-*)` внутри чужого класса (кроме реального Expansion);
- HUG-компоненты не растянуты на 100% (рендер-замер на изолированной странице).
