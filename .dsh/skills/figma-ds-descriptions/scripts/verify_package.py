#!/usr/bin/env python3
"""Офлайн-проверка собранного архива плагина iiko DS «Описания компонентов».

Это МАКСИМУМ, что проверяемо без Figma: данные, сборка, манифест. Работу в Figma
подтверждает только строка результата плагина от юзера.

Запуск:  python3 verify_package.py [путь_к_zip]
"""
import json
import re
import subprocess
import sys
import tempfile
import zipfile
import os

ZIP = sys.argv[1] if len(sys.argv) > 1 else "/opt/data/ds-desc-plugin/iiko-ds-descriptions-plugin.zip"
DETAILS = "/opt/data/figma_target_details.json"      # имена вариантов из Figma REST
BUTTON = "/opt/data/button_variant_values.json"      # 153 варианта Button из Figma

norm = lambda s: ", ".join(p.strip() for p in str(s).split(",") if p.strip())
srt = lambda s: ", ".join(sorted(norm(s).split(", ")))

fail = []
z = zipfile.ZipFile(ZIP)
names = z.namelist()
print("файлы в архиве:", names)
if sorted(names) != ["code.js", "manifest.json", "ui.html"]:
    fail.append(f"состав архива: {names}")

manifest = json.loads(z.read("manifest.json"))
if "documentAccess" in manifest:
    fail.append("в манифесте есть documentAccess (dynamic-page ломает поиск компонентов)")
if "reason" in manifest.get("networkAccess", {}):
    fail.append("networkAccess.reason — Figma отклонит импорт")
print("id плагина:", manifest.get("id"))

tmp = os.path.join(tempfile.mkdtemp(), "code.js")
open(tmp, "wb").write(z.read("code.js"))
if subprocess.run(["node", "--check", tmp]).returncode != 0:
    fail.append("node --check code.js")
if b"fetch(" in z.read("code.js") or b"loadAllPagesAsync" in z.read("code.js"):
    fail.append("в code.js есть fetch/loadAllPagesAsync — не офлайн/тормоза")

html = z.read("ui.html").decode("utf-8")
m = re.search(r'<script id="ds-data" type="application/json">(.*?)</script>', html, re.S)
if not m:
    print("НЕ НАЙДЕН вшитый JSON в ui.html")
    raise SystemExit(1)
data = json.loads(m.group(1))
set_desc, variants = data.get("set_desc", {}), data.get("variants", {})
total = sum(len(v) for v in variants.values())
print(f"в пакете: описаний сетов {len(set_desc)}, компонентов {len(variants)}, вариантов {total}")

# правило №1: описание сета у каждого компонента
for nid in variants:
    if nid not in set_desc:
        fail.append(f"нет описания СЕТА для {nid} (правило №1)")

# хвост == имя варианта; без тех-значений
for nid, vmap in variants.items():
    for vn, txt in vmap.items():
        if txt.strip().split("\n")[-1].strip() != vn.strip():
            fail.append(f"хвост != имя варианта: {nid} / {vn}")
        if re.search(r"bg#|#[0-9A-Fa-f]{6}|\bh\d{2}\b", txt):
            fail.append(f"тех-значение: {nid} / {vn}")

# имена вариантов 1:1 против Figma-дампов
figma_by_id = {}
if os.path.exists(DETAILS):
    for name, info in json.load(open(DETAILS, encoding="utf-8"))["sets"].items():
        figma_by_id[info["id"]] = (name, info.get("variants", []))
if os.path.exists(BUTTON):
    bv = json.load(open(BUTTON, encoding="utf-8"))
    inner = bv.get("variants", bv)
    figma_by_id.setdefault("17022:63091", ("Button", list(inner)))

for nid, vmap in variants.items():
    if nid not in figma_by_id:
        print(f"  (нет дампа Figma для {nid} — сверить нечем)")
        continue
    name, fvars = figma_by_id[nid]
    fset, fsrt = {norm(v) for v in fvars}, {srt(v) for v in fvars}
    mset, msrt = {norm(v) for v in vmap}, {srt(v) for v in vmap}
    extra = [v for v in vmap if norm(v) not in fset and srt(v) not in fsrt]
    missing = [v for v in fvars if norm(v) not in mset and srt(v) not in msrt]
    print(f"  {name:16} figma={len(fvars):3} пакет={len(vmap):3} лишних={len(extra)} без описания={len(missing)}")
    for v in extra:
        fail.append(f"{name}: варианта нет в Figma — {v}")
    for v in missing:
        fail.append(f"{name}: вариант без описания — {v}")

print()
if fail:
    print("❌ ПРОБЛЕМЫ:")
    for f in fail:
        print("  -", f)
    raise SystemExit(1)
print("✅ офлайн-проверки пройдены. Финальный вердикт — по строке результата плагина от юзера.")
