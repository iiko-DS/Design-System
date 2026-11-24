#!/usr/bin/env python3
"""markdown -> PDF через Chrome headless (A4, русский шрифт, таблицы).

Использование:
    python md2pdf.py "<входной .md>" ["<выходной .pdf>"]

Почему так, а не pandoc: на рабочих Windows-машинах pandoc обычно не установлен, а Chrome есть всегда.
Требуется пакет markdown (обычно уже стоит).

Проверка результата после сборки (число страниц и наличие текста):
    python -c "import pymupdf,sys; d=pymupdf.open(sys.argv[1]); print(d.page_count); print('\n'.join(p.get_text() for p in d)[:500])" out.pdf
Страницу с широкой таблицей полезно отрендерить в PNG (pymupdf get_pixmap(dpi=110)) и посмотреть глазами.
"""
import os, re, sys, subprocess

sys.stdout.reconfigure(encoding="utf-8")
if len(sys.argv) < 2:
    sys.exit(__doc__)

SRC = sys.argv[1]
OUT_PDF = sys.argv[2] if len(sys.argv) > 2 else os.path.splitext(SRC)[0] + ".pdf"
TMP = os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~")), "Temp", "md2pdf")
OUT_HTML = os.path.join(TMP, "doc.html")
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

import markdown

body = markdown.markdown(
    open(SRC, encoding="utf-8").read(),
    extensions=["tables", "sane_lists", "attr_list", "md_in_html"],
    output_format="html5",
)
# голые URL в тексте делаем кликабельными (в исходнике они часто просто строкой)
body = re.sub(r'(?<!href=")(?<!">)(https?://[^\s<)\]]+)', r'<a href="\1">\1</a>', body)

CSS = """
@page { size: A4; margin: 18mm 16mm 20mm 16mm; }
* { box-sizing: border-box; }
body { font-family: "Segoe UI", "PT Sans", Arial, sans-serif; font-size: 10.5pt; line-height: 1.5; color: #1b1f24; margin: 0; }
h1 { font-size: 20pt; line-height: 1.25; margin: 0 0 10pt; color: #0f1114; }
h2 { font-size: 13.5pt; margin: 18pt 0 7pt; padding-bottom: 3pt; border-bottom: 1px solid #dfe3e8; color: #0f1114; page-break-after: avoid; }
h3 { font-size: 11.5pt; margin: 13pt 0 5pt; page-break-after: avoid; }
h4 { font-size: 10.5pt; margin: 11pt 0 4pt; page-break-after: avoid; }
p { margin: 0 0 7pt; }
ul, ol { margin: 0 0 8pt; padding-left: 16pt; }
li { margin: 0 0 3pt; }
strong { color: #0f1114; }
a { color: #1155cc; text-decoration: none; word-break: break-all; }
code { font-family: Consolas, "Courier New", monospace; font-size: 9.5pt; background: #f3f4f6; padding: 1pt 3pt; border-radius: 3px; }
table { width: 100%; border-collapse: collapse; margin: 6pt 0 10pt; font-size: 9.5pt; }
th, td { border: 1px solid #d7dbe0; padding: 4pt 6pt; text-align: left; vertical-align: top; }
th { background: #f3f4f6; font-weight: 600; }
tr { page-break-inside: avoid; }
blockquote { margin: 0 0 8pt; padding-left: 9pt; border-left: 3px solid #dfe3e8; color: #414852; }
hr { border: 0; border-top: 1px solid #dfe3e8; margin: 14pt 0; }
"""

os.makedirs(TMP, exist_ok=True)
open(OUT_HTML, "w", encoding="utf-8").write(
    '<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>'
    + os.path.basename(SRC) + "</title><style>" + CSS + "</style></head><body>" + body + "</body></html>"
)

# Печать во временный файл: целевой PDF может быть открыт в просмотрщике (Windows заблокирует запись).
TMP_PDF = os.path.join(TMP, "out.pdf")
p = subprocess.run([
    CHROME, "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
    "--user-data-dir=" + os.path.join(TMP, "chrome-profile"),
    "--no-pdf-header-footer", "--print-to-pdf=" + TMP_PDF,
    "file:///" + OUT_HTML.replace("\\", "/"),
], capture_output=True, text=True, timeout=240)
print("chrome rc:", p.returncode, "|", (p.stderr or "").strip()[-200:])

if os.path.exists(TMP_PDF):
    try:
        os.replace(TMP_PDF, OUT_PDF)          # атомарная замена, если файл свободен
        print("pdf:", OUT_PDF, os.path.getsize(OUT_PDF))
    except OSError as e:
        alt = os.path.splitext(OUT_PDF)[0] + "-v2.pdf"
        os.replace(TMP_PDF, alt)
        print("ВНИМАНИЕ: целевой файл занят другим процессом (%s)." % e)
        print("новая версия сохранена как:", alt)
        print("сообщить владельцу: старое имя не перезаписано, закрыть просмотрщик и переименовать.")
else:
    print("PDF не создан")
