"""Карточка компонента для iiko-ds-spec.md: размеры/поведение, модификаторы,
состояния, HTML-скелет, CSS.

Вызывается из /opt/data/scripts/build_spec.py:

    from spec_details import build_details
    ...
    out.append(build_details(name, node_id, CSS_BY_NODE, MANUAL_MAP, None))

Ключевое требование юзера: ширина описывается ПОВЕДЕНИЕМ ("по контенту (hug)" /
"на всю ширину (fill)" / "Npx (фикс.)"), а высота при min-height — как
"минимум N, растёт по контенту". Голые числа читаются как неверные данные,
потому что реальный размер зависит от контента.

⚠️ В build_spec.py присваивание CATALOG_MD = catalog_md() должно стоять НИЖЕ
определения CSS_BY_NODE / MANUAL_MAP / component_details — иначе NameError.
"""
import re

PROP_RU = {
    "height": "высота", "min-height": "минимальная высота", "width": "ширина",
    "padding": "внутренние отступы", "gap": "промежуток между элементами",
    "border-radius": "скругление", "border": "рамка", "background": "фон",
    "box-shadow": "тень", "display": "раскладка", "flex-direction": "направление",
}

ICON_PARTS = ("icon", "arrow", "element-left", "element-right")
TEXT_PARTS = ("label", "title", "text", "support", "hint")


def build_details(name, nid, css_by_node, manual_map, _unused=None):
    """Возвращает markdown-блок карточки компонента (пустую строку, если данных нет)."""
    css_text = css_by_node.get(nid)
    out = []

    # компонент из SKIP_MANUAL — карточка ссылается на выверенный ручной файл
    if not css_text:
        f = manual_map.get(name)
        if f:
            out.append(f"- CSS: выверено вручную, см. `components/{f}` "
                       f"в разделе «Полные CSS-стили всех компонентов»")
        return "\n".join(out)

    base_m = re.search(r"^\.(ds-[a-z0-9-]+) \{([^}]*)\}", css_text, re.M)
    if not base_m:
        return ""
    base_cls, decl = base_m.group(1), base_m.group(2)

    # ── размеры и параметры (ширина = поведение, не голое число) ──
    rows = []
    for prop in ("min-height", "height", "width", "padding", "gap",
                 "border-radius", "border", "background", "box-shadow"):
        m = re.search(rf"^\s*{prop}:\s*([^;]+);", decl, re.M)
        val = m.group(1).strip() if m else None
        if prop == "width":
            note = ("по контенту (hug)" if val is None else
                    "на всю ширину (fill)" if val == "100%" else f"`{val}` (фикс.)")
            rows.append(("ширина", note))
        elif prop == "height" and val:
            rows.append(("высота", f"`{val}` (фикс.)"))
        elif prop == "min-height" and val:
            rows.append(("высота", f"минимум `{val}`, растёт по контенту"))
        elif val:
            rows.append((PROP_RU.get(prop, prop), f"`{val}`"))

    if rows:
        out.append("- Размеры и параметры:")
        out += [f"    - {k}: {v}" for k, v in rows]

    # ── модификаторы и состояния ──
    mods = sorted(set(re.findall(rf"^\.{re.escape(base_cls)}--([a-z0-9-]+)", css_text, re.M)))
    states = sorted(set(re.findall(rf"^\.{re.escape(base_cls)}[^ {{]*(:[a-z-]+)", css_text, re.M)))
    if mods:
        out.append("- Модификаторы: " + " ".join(f"`--{m}`" for m in mods))
    if states:
        out.append("- Состояния: " + " ".join(f"`{s}`" for s in states))

    # ── HTML-скелет из реальных классов блока ──
    parts = sorted(set(re.findall(rf"^\.({re.escape(base_cls)}__[a-z0-9-]+)", css_text, re.M)))
    if parts:
        inner = []
        for p in parts:
            suffix = p.split("__")[1]
            if suffix in ICON_PARTS:
                inner.append(f'  <span class="{p}"><!-- SVG-иконка ДС --></span>')
            elif suffix in TEXT_PARTS:
                inner.append(f'  <span class="{p}">Текст</span>')
            else:
                inner.append(f'  <div class="{p}"></div>')
        mod = f" {base_cls}--{mods[0]}" if mods else ""
        out += ["- Разметка:", "", "```html",
                f'<div class="{base_cls}{mod}">', *inner, "</div>", "```"]

    # ── CSS компонента ──
    out += ["<details><summary>CSS компонента</summary>", "", "```css",
            css_text.strip(), "```", "</details>"]
    return "\n".join(out)
