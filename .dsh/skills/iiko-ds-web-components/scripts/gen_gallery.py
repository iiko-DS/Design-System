#!/usr/bin/env python3
"""Витрина компонентов iiko DS для ВИЗУАЛЬНОЙ проверки библиотеки (4-й слой аудита).

Читает components/components.css, достаёт «компонент → базовый класс → модификаторы»
и печатает карточки с примером (icon + label + до 4 модификаторов).

⚠️ Бьёт на страницы по PER_PAGE=16: одна страница на ~97 компонентов даёт снапшот,
на котором browser_navigate роняет стрим («stream stalled»).

Использование:  python3 gen_gallery.py     →  iiko-ds-web/gallery-1..N.html
Смотреть через browser_vision — ПРЕДВАРИТЕЛЬНО СПРОСИВ юзера про скрин (RULES.md §7).
"""
import os, re

ROOT = "/opt/data/iiko-ds-web"
PER_PAGE = 16

ICON = open(f"{ROOT}/icons/info.svg", encoding="utf-8").read().strip().replace("\n", "")
ICON = re.sub(r'\swidth="\d+"', ' width="20"', ICON, count=1)
ICON = re.sub(r'\sheight="\d+"', ' height="20"', ICON, count=1)

# ПОРЯДОК ВАЖЕН: components.css (автоген) первым, ручные файлы после.
CSS_FILES = ["tokens.css", "components/components.css",
             "components/button.css", "components/button-icon.css", "components/input.css",
             "components/selection.css", "components/selection-icons.css",
             "components/badge.css", "components/navigation.css", "components/card.css",
             "components/expansion.css", "components/stepper.css", "components/toggle.css"]

gen = open(f"{ROOT}/components/components.css", encoding="utf-8").read()

items = []
# делить по заголовкам блоков, а НЕ по «\n/* » — в файле есть комментарии-подсказки
for block in re.split(r"\n/\* (?=[^\n]*\[\d+:\d+\])", gen)[1:]:
    header, _, body = block.partition("*/")
    m = re.match(r"(.+?) \[(\d+:\d+)\]", header.strip())
    if not m:
        continue
    name = m.group(1).strip()
    sels = re.findall(r"^\.(ds-[a-z0-9-]+(?:--[a-z0-9-]+)?)", body, re.M)
    if not sels:
        continue
    base = sels[0]
    mods = sorted({s[len(base) + 2:] for s in sels
                   if s.startswith(base + "--") and len(s) > len(base) + 2})
    items.append((name, base, mods[:4], f".{base}__label" in body, f".{base}__icon" in body))

pages = [items[i:i + PER_PAGE] for i in range(0, len(items), PER_PAGE)]
links = "\n".join(f'<link rel="stylesheet" href="{f}">' for f in CSS_FILES)

for pno, chunk in enumerate(pages, 1):
    cards = []
    for name, base, mods, has_label, has_icon in chunk:
        inner = ""
        if has_icon:
            inner += f'<span class="{base}__icon">{ICON}</span>'
        if has_label:
            inner += f'<span class="{base}__label">Label</span>'
        if not inner:
            inner = '<span style="font:12px Roboto;color:#9E9E9E">(без слотов)</span>'
        variants = [f'<div class="g-ex"><div class="{base}">{inner}</div></div>']
        for mod in mods:
            variants.append(f'<div class="g-ex"><span class="g-mod">--{mod}</span>'
                            f'<div class="{base} {base}--{mod}">{inner}</div></div>')
        cards.append(f'<section class="g-card"><h3>{name} <code>.{base}</code></h3>'
                     f'<div class="g-row">{"".join(variants)}</div></section>')

    html = f"""<!DOCTYPE html>
<html lang="ru"><head><meta charset="UTF-8">
<title>Витрина {pno}/{len(pages)} — iiko DS</title>
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500&display=swap" rel="stylesheet">
{links}
<style>
  body {{ margin:0; padding:20px; background:#F5F5F5; font-family:Roboto,Arial,sans-serif; }}
  h1 {{ font-size:16px; margin:0 0 14px; }}
  .g-grid {{ display:grid; grid-template-columns:repeat(auto-fill,minmax(340px,1fr)); gap:12px; }}
  .g-card {{ background:#fff; border:1px solid #E0E0E0; border-radius:12px; padding:12px; }}
  .g-card h3 {{ margin:0 0 10px; font-size:13px; font-weight:500; }}
  .g-card code {{ font-size:11px; color:#616161; font-weight:400; }}
  .g-row {{ display:flex; flex-wrap:wrap; gap:10px; align-items:flex-start; }}
  .g-ex {{ display:flex; flex-direction:column; gap:3px; }}
  .g-mod {{ font-size:10px; color:#9E9E9E; }}
</style></head>
<body>
<h1>Витрина {pno} из {len(pages)} — компоненты {(pno-1)*PER_PAGE+1}–{(pno-1)*PER_PAGE+len(chunk)} из {len(items)}</h1>
<div class="g-grid">
{chr(10).join(cards)}
</div>
</body></html>
"""
    open(f"{ROOT}/gallery-{pno}.html", "w", encoding="utf-8").write(html)
    print(f"  → gallery-{pno}.html ({len(chunk)} компонентов)")

print(f"OK: {len(pages)} страниц, {len(items)} компонентов")
