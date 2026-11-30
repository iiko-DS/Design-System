#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Convert a limited markdown subset (H1/H2/H3, paragraphs, bullet/numbered lists,
pipe tables, **bold**, ---) to a UTF-8 PDF. Verified on Debian 13 with reportlab 5.x.

Usage:
    python md2pdf.py input.md output.pdf ["Document title"]

Setup (once):
    uv venv .venv-pdf && uv pip install --python .venv-pdf/bin/python reportlab pypdf

Fonts (Cyrillic): DejaVu TTFs at /usr/share/fonts/truetype/dejavu/
    DejaVuSans.ttf + DejaVuSans-Bold.ttf (adjust FONT_DIR if missing).

Verify output: extract text with pypdf and probe a single Cyrillic word
(line breaks split phrases: 'Функциональность\nсохраняется').
"""
import re
import sys

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

FONT_DIR = "/usr/share/fonts/truetype/dejavu"

if len(sys.argv) < 3:
    sys.exit(__doc__)
SRC, DST = sys.argv[1], sys.argv[2]
TITLE = sys.argv[3] if len(sys.argv) > 3 else "Документ"

pdfmetrics.registerFont(TTFont("DejaVu", f"{FONT_DIR}/DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("DejaVu-Bold", f"{FONT_DIR}/DejaVuSans-Bold.ttf"))
pdfmetrics.registerFontFamily("DejaVu", normal="DejaVu", bold="DejaVu-Bold",
                              italic="DejaVu", boldItalic="DejaVu-Bold")

H1 = ParagraphStyle("H1", fontName="DejaVu-Bold", fontSize=17, leading=22,
                    spaceAfter=4, textColor=colors.HexColor("#1a1a2e"))
H2 = ParagraphStyle("H2", fontName="DejaVu-Bold", fontSize=13, leading=17,
                    spaceBefore=14, spaceAfter=6, textColor=colors.HexColor("#0f4c81"))
BODY = ParagraphStyle("BODY", fontName="DejaVu", fontSize=9.5, leading=13.5,
                      alignment=TA_LEFT, spaceAfter=5)
BULLET = ParagraphStyle("BULLET", parent=BODY, leftIndent=14, bulletIndent=4,
                        spaceAfter=3)
TABLE_CELL = ParagraphStyle("CELL", fontName="DejaVu", fontSize=8.5, leading=11.5)
TABLE_HEAD = ParagraphStyle("HEAD", fontName="DejaVu-Bold", fontSize=8.5,
                            leading=11.5, textColor=colors.white)


def esc(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def inline(text):
    text = esc(text)
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)


def build_table(rows):
    head_paras = [[Paragraph(inline(c), TABLE_HEAD) for c in rows[0]]]
    body_paras = [[Paragraph(inline(c), TABLE_CELL) for c in r] for r in rows[1:]]
    ncols = len(rows[0])
    if ncols == 3:  # tuned for "element | benefit | task keys" tables
        widths = [62, 270, 148]
    else:
        total = 480
        widths = [total // ncols] * ncols
    t = Table(head_paras + body_paras, colWidths=widths, repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0f4c81")),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#b8c4d0")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1),
         [colors.white, colors.HexColor("#f2f6fa")]),
    ]))
    return t


def main():
    with open(SRC, encoding="utf-8") as f:
        lines = f.read().splitlines()

    doc = SimpleDocTemplate(DST, pagesize=A4,
                            leftMargin=20 * mm, rightMargin=20 * mm,
                            topMargin=18 * mm, bottomMargin=18 * mm,
                            title=TITLE)
    story = [Paragraph(inline(TITLE), H1), Spacer(1, 8)]
    i = 0
    while i < len(lines):
        line = lines[i].rstrip()
        s = line.strip()
        if not s or s == "---":
            i += 1
            continue
        if s.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append([c.strip() for c in
                             lines[i].strip().strip("|").split("|")])
                i += 1
            story.append(build_table(rows))
            story.append(Spacer(1, 6))
            continue
        if s.startswith("# "):
            story.append(Paragraph(inline(s[2:]), H1))
        elif s.startswith("## ") or s.startswith("### "):
            story.append(Paragraph(inline(re.sub(r"^#{2,3} ", "", s)), H2))
        else:
            m = re.match(r"^[-*]\s+(.*)$", s)
            if m:
                story.append(Paragraph(inline(m.group(1)), BULLET, bulletText="•"))
            else:
                m = re.match(r"^(\d+)\.\s+(.*)$", s)
                if m:
                    story.append(Paragraph(inline(m.group(2)), BULLET,
                                           bulletText=f"{m.group(1)}."))
                else:
                    story.append(Paragraph(inline(s), BODY))
        i += 1

    doc.build(story)
    print("OK:", DST)


if __name__ == "__main__":
    main()
