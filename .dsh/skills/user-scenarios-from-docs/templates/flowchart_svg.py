# -*- coding: utf-8 -*-
"""flowchart_svg.py — классические блок-схемы в SVG (без graphviz).

Зачем: в окружении юзера graphviz часто нет и ставить нечем, а схемы нужны
вектором (Figma) и PNG (чат). Здесь чистый SVG + cairosvg.

Нотация (по умолчанию для сценариев):
  start/end — овал (терминатор), process — прямоугольник,
  decision — ромб с подписями «да/нет», error — красный блок ошибки/ограничения,
  note — пунктирная заметка, пунктирная стрелка — возврат/цикл.

Использование:
    from flowchart_svg import N, E, render

    nodes = {
        "s":  N(390, 96, 220, 52, "start", ["Начало"]),
        "p1": N(300, 176, 400, 58, "process", ["Открыть список"]),
        "d1": N(370, 266, 260, 104, "decision", ["Есть данные?"]),
        "er": N(680, 276, 300, 84, "error", ["Пусто: создать запись"]),
        "e":  N(390, 420, 220, 52, "end", ["Конец"]),
    }
    edges = [
        E([(500, 148), (500, 176)]),                    # вертикаль
        E([(500, 234), (500, 266)]),
        E([(630, 318), (680, 318)], "нет", (655, 310)), # ветка в блок ошибки
        E([(500, 370), (500, 420)], "да", (528, 394)),
        E([(180, 640), (180, 560), (300, 560)], "назад", (180, 600), dashed=True),
        E([(180, 710), (180, 750)], plain=True),        # слияние — БЕЗ наконечника
    ]
    render("Заголовок", "Источник: вики …; Jira …", nodes, edges, "/opt/data/schema.svg")

Рендер:
    python3 schema.py
    uvx --with cairosvg python3 -c "import cairosvg; cairosvg.svg2png(url='/opt/data/schema.svg', write_to='/opt/data/schema.png', scale=1.4)"
PDF из нескольких схем: cairosvg.svg2pdf по каждой + pypdf.PdfWriter().append(...).

Правила компоновки (выучены на реальных правках):
  * карточки/блоки — одной ширины, вертикальный шаг 40–44 px;
  * ветки «да/нет» подписывать у самой стрелки, подпись — на белой плашке;
  * ошибки — справа от ромба, возврат — пунктиром по свободному полю;
  * слияние нескольких веток: вертикали и горизонталь plain (без наконечников),
    одна стрелка вниз в следующий блок;
  * после рендера обязательно посмотреть PNG (vision): текст не должен
    вылезать за блок, стрелки — попадать в блоки, а не в углы/плашки.
"""
from xml.sax.saxutils import escape

BLUE = "#448AFF"
TEXT = "#212121"
SUB = "#616161"
LINE = "#455A64"
BORDER = "#B0BEC5"
TERM_BG = "#E8F1FF"
DEC_BG = "#FFF9E6"
DEC_BR = "#F2A100"
NOTE_BG = "#FCFCFC"
ERR_BG = "#FFEBEE"
ERR_BR = "#E57373"


class Node:
    def __init__(self, x, y, w, h, kind, lines, small=False):
        self.x, self.y, self.w, self.h = x, y, w, h
        self.kind, self.lines, self.small = kind, lines, small


def N(x, y, w, h, kind, lines, small=False):
    return Node(x, y, w, h, kind, lines, small)


def E(pts, label=None, lpos=None, dashed=False, color=LINE, plain=False):
    return {"pts": pts, "label": label, "lpos": lpos, "dashed": dashed,
            "color": color, "plain": plain}


def render(title, subtitle, nodes, edges, path, W=1000, H=None):
    out = []
    add = out.append
    maxy = max(n.y + n.h for n in nodes.values())
    H = H or maxy + 48
    add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" '
        f'viewBox="0 0 {W} {H}" font-family="DejaVu Sans, Arial, sans-serif">')
    add(f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>')
    add(f'<text x="28" y="40" font-size="21" font-weight="bold" fill="{TEXT}">{escape(title)}</text>')
    add(f'<text x="28" y="64" font-size="11.5" fill="#9E9E9E">{escape(subtitle)}</text>')

    def text_block(cx, cy, lines, size, fill=TEXT, weight="normal", lh=None):
        lh = lh or size * 1.4
        first = cy - (len(lines) - 1) * lh / 2 + size * 0.35
        for i, ln in enumerate(lines):
            add(f'<text x="{cx}" y="{first + i*lh}" font-size="{size}" fill="{fill}" '
                f'font-weight="{weight}" text-anchor="middle">{escape(ln)}</text>')

    for n in nodes.values():
        cx, cy = n.x + n.w / 2, n.y + n.h / 2
        if n.kind in ("start", "end"):
            add(f'<rect x="{n.x}" y="{n.y}" width="{n.w}" height="{n.h}" rx="{n.h/2}" '
                f'fill="{TERM_BG}" stroke="{BLUE}" stroke-width="1.8"/>')
            text_block(cx, cy, n.lines, 14, TEXT, "bold")
        elif n.kind == "process":
            add(f'<rect x="{n.x}" y="{n.y}" width="{n.w}" height="{n.h}" rx="10" '
                f'fill="#FFFFFF" stroke="{BORDER}" stroke-width="1.6"/>')
            text_block(cx, cy, n.lines, 13 if not n.small else 12, TEXT)
        elif n.kind == "decision":
            pts = f"{cx},{n.y} {n.x+n.w},{cy} {cx},{n.y+n.h} {n.x},{cy}"
            add(f'<polygon points="{pts}" fill="{DEC_BG}" stroke="{DEC_BR}" stroke-width="1.8"/>')
            text_block(cx, cy, n.lines, 12.5, TEXT, "bold", 16)
        elif n.kind == "note":
            add(f'<rect x="{n.x}" y="{n.y}" width="{n.w}" height="{n.h}" rx="8" fill="{NOTE_BG}" '
                f'stroke="#CFD8DC" stroke-width="1.4" stroke-dasharray="6 4"/>')
            text_block(cx, cy, n.lines, 12, SUB)
        elif n.kind == "error":
            add(f'<rect x="{n.x}" y="{n.y}" width="{n.w}" height="{n.h}" rx="10" fill="{ERR_BG}" '
                f'stroke="{ERR_BR}" stroke-width="1.6"/>')
            text_block(cx, cy, n.lines, 12.5, "#B71C1C")

    def arrow(points, dashed=False):
        d = f"M{points[0][0]},{points[0][1]}"
        for px, py in points[1:]:
            d += f" L{px},{py}"
        stroke = "#90A4AE" if dashed else LINE
        dash = ' stroke-dasharray="6 4"' if dashed else ""
        add(f'<path d="{d}" fill="none" stroke="{stroke}" stroke-width="1.7"{dash}/>')
        (x1, y1), (x2, y2) = points[-2], points[-1]
        dx, dy = x2 - x1, y2 - y1
        ln = max((dx * dx + dy * dy) ** 0.5, 1)
        ux, uy = dx / ln, dy / ln
        px, py = -uy, ux
        bx, by = x2 - ux * 10, y2 - uy * 10
        add(f'<polygon points="{x2},{y2} {bx+px*5},{by+py*5} {bx-px*5},{by-py*5}" fill="{stroke}"/>')

    def label(x, y, s, color=LINE):
        w = len(s) * 6.7 + 10
        add(f'<rect x="{x-w/2}" y="{y-13}" width="{w}" height="17" rx="8" fill="#FFFFFF"/>')
        add(f'<text x="{x}" y="{y}" font-size="11.5" fill="{color}" text-anchor="middle">{escape(s)}</text>')

    for e in edges:
        if e.get("plain"):
            d = f"M{e['pts'][0][0]},{e['pts'][0][1]}"
            for px, py in e["pts"][1:]:
                d += f" L{px},{py}"
            add(f'<path d="{d}" fill="none" stroke="{LINE}" stroke-width="1.7"/>')
            continue
        arrow(e["pts"], e.get("dashed", False))
        if e.get("label"):
            label(*e["lpos"], e["label"], e.get("color", LINE))

    add("</svg>")
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(out))
    return path


if __name__ == "__main__":
    nodes = {
        "s": N(390, 96, 220, 52, "start", ["Начало"]),
        "p1": N(300, 176, 400, 58, "process", ["Открыть список"]),
        "d1": N(370, 266, 260, 104, "decision", ["Есть данные?"]),
        "er": N(680, 276, 300, 84, "error", ["Пусто: создать запись"]),
        "e": N(390, 420, 220, 52, "end", ["Конец"]),
    }
    edges = [
        E([(500, 148), (500, 176)]),
        E([(500, 234), (500, 266)]),
        E([(630, 318), (680, 318)], "нет", (655, 310)),
        E([(500, 370), (500, 420)], "да", (528, 394)),
    ]
    print(render("Пример блок-схемы", "Демо движка", nodes, edges, "/opt/data/flowchart_demo.svg"))
