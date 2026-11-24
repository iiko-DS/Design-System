#!/usr/bin/env python3
"""Сборка офлайн-плагина iiko DS «Описания компонентов».

Вшивает ds-all-descriptions.json в ui.html (тег <script type="application/json">, плейсхолдер
__DATA__ в ui.template.html) и упаковывает manifest.json + code.js + ui.html в zip.

Ожидаемая раскладка рабочей папки (по умолчанию /opt/data/ds-desc-plugin):
    manifest.json        # без documentAccess; networkAccess.allowedDomains = ["none"]
    code.js              # копия templates/plugin-code.js
    ui.template.html     # копия templates/plugin-ui.template.html

Запуск:  python3 build_plugin.py [папка_плагина] [путь_к_данным]
"""
import json
import os
import re
import subprocess
import sys
import zipfile

BASE = sys.argv[1] if len(sys.argv) > 1 else "/opt/data/ds-desc-plugin"
DATA_PATH = sys.argv[2] if len(sys.argv) > 2 else "/opt/data/ds-all-descriptions.json"
TEMPLATE = os.path.join(BASE, "ui.template.html")
UI = os.path.join(BASE, "ui.html")
ZIP = os.path.join(BASE, "iiko-ds-descriptions-plugin.zip")

data = json.load(open(DATA_PATH, encoding="utf-8"))
set_desc = data.get("set_desc", {})
variants = data.get("variants", {})

# --- санитарные проверки данных -------------------------------------------------
problems = []
for nid in variants:
    if nid not in set_desc:
        problems.append(("НЕТ описания СЕТА (правило №1)", nid))
for nid, txt in set_desc.items():
    if re.search(r"bg#|#[0-9A-Fa-f]{6}", txt):
        problems.append(("тех-значение в описании сета", nid))
for nid, vmap in variants.items():
    for vn, txt in vmap.items():
        if not txt.strip().endswith(vn.strip()):
            problems.append(("хвост описания != имя варианта", f"{nid} / {vn}"))
        if re.search(r"bg#|#[0-9A-Fa-f]{6}|\bh\d{2}\b", txt):
            problems.append(("тех-значение в варианте", f"{nid} / {vn}"))
if problems:
    print("⚠️ Замечания по данным (исправить/согласовать с юзером ДО отдачи архива):")
    for kind, ref in problems[:30]:
        print("   -", kind, ":", ref)

# --- сборка ---------------------------------------------------------------------
payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
payload = payload.replace("</script", "<\\/script")  # чтобы не закрыть тег раньше времени

html = open(TEMPLATE, encoding="utf-8").read().replace("__DATA__", payload)
open(UI, "w", encoding="utf-8").write(html)

subprocess.run(["node", "--check", os.path.join(BASE, "code.js")], check=True)

manifest = json.load(open(os.path.join(BASE, "manifest.json"), encoding="utf-8"))
assert "documentAccess" not in manifest, "убрать documentAccess (dynamic-page ломает поиск)"
assert "reason" not in manifest.get("networkAccess", {}), "networkAccess не принимает reason"

with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
    for f in ("manifest.json", "code.js", "ui.html"):
        z.write(os.path.join(BASE, f), f)

total_vars = sum(len(v) for v in variants.values())
print(f"Собрано: {ZIP}")
print(f"  описаний сетов: {len(set_desc)}")
print(f"  компонентов с вариантами: {len(variants)}, описаний вариантов: {total_vars}")
print(f"  ui.html: {os.path.getsize(UI)} байт, zip: {os.path.getsize(ZIP)} байт")
print(f"  id плагина в манифесте: {manifest.get('id')}")
