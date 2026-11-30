#!/usr/bin/env python3
"""Печатает реальные параметры узла Figma из скачанного JSON: размеры, паддинги, gap,
радиус, рамку (в т.ч. ПУНКТИР strokeDashes), заливку, тень, типографику TEXT-детей.

Зачем: параметры компонента ДС берутся ТОЛЬКО из Figma, не с глазомера по скриншоту.

Использование:
    curl -s "https://api.figma.com/v1/files/<KEY>/nodes?ids=<NODE_ID>&depth=3" \
         -H "X-Figma-Token: $(cat /opt/data/.figma-token)" -o /tmp/node.json
    python3 show_node.py /tmp/node.json [глубина]

Подсказка: у COMPONENT_SET сравнивать варианты попарно (напр. Tab element Lvl=1 vs Lvl=2) —
высота И типографика у уровней/размеров часто РАЗНЫЕ.
"""
import json, sys


def rgb(c):
    return f"rgb({round(c.get('r', 0) * 255)},{round(c.get('g', 0) * 255)},{round(c.get('b', 0) * 255)})"


def line(n, d=0, depth_limit=3):
    bb = n.get("absoluteBoundingBox") or {}
    parts = [f"{n.get('type')} «{n.get('name')}» {bb.get('width')}×{bb.get('height')}"]
    if n.get("layoutMode"):
        parts.append(f"layout={n['layoutMode']}")
    pads = [n.get(f"padding{s}") for s in ("Top", "Right", "Bottom", "Left")]
    if any(p is not None for p in pads):
        parts.append("pad=" + "/".join(str(p or 0) for p in pads))
    if n.get("itemSpacing") is not None:
        parts.append(f"gap={n['itemSpacing']}")
    if n.get("cornerRadius"):
        parts.append(f"r={n['cornerRadius']}")
    st = [s for s in (n.get("strokes") or []) if s.get("type") == "SOLID"]
    if st:
        # strokeDashes=[2,2] → ПУНКТИР (например, Expansion panel Variant=Info)
        parts.append(f"border {n.get('strokeWeight')}px {rgb(st[0]['color'])} dash={n.get('strokeDashes')}")
    fl = [f for f in (n.get("fills") or []) if f.get("type") == "SOLID" and f.get("opacity", 1) > 0]
    if fl:
        parts.append(f"fill {rgb(fl[0]['color'])}")
    for e in (n.get("effects") or [])[:1]:
        if e.get("type") == "DROP_SHADOW":
            o, c = e.get("offset", {}), e.get("color", {})
            parts.append(f"shadow {o.get('x')}/{o.get('y')} blur{e.get('radius')} "
                         f"spread{e.get('spread', 0)} alpha{round(c.get('a', 0), 2)}")
    if n.get("type") == "TEXT":
        s = n.get("style", {})
        parts.append(f"«{n.get('characters', '')[:24]}» "
                     f"{s.get('fontSize')}/{s.get('fontWeight')} lh={s.get('lineHeightPx')}")
    print("  " * d + " · ".join(parts))
    if d < depth_limit:
        for ch in n.get("children", []):
            line(ch, d + 1, depth_limit)


if __name__ == "__main__":
    path = sys.argv[1]
    limit = int(sys.argv[2]) if len(sys.argv) > 2 else 3
    data = json.load(open(path))
    for _nid, entry in data.get("nodes", {}).items():
        line(entry["document"], 0, limit)
