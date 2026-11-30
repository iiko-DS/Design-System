#!/usr/bin/env python3
"""Выгрузка SVG-иконок дизайн-системы iiko из ОТДЕЛЬНОГО файла иконок Figma.

Файл иконок: skjpVJUl8ir0JazrrPAMOW («Icons (New)», ~1193 иконки).
В основном файле ДС иконки — ссылки на внешнюю библиотеку: вектора нет, /v1/images отдаёт null.

Использование:
    python3 fetch_ds_icons.py                  # набор по умолчанию
    python3 fetch_ds_icons.py info schedule    # конкретные иконки по именам Material Symbols

Результат: /opt/data/iiko-ds-web/icons/<имя>.svg
Иконки приходят с зашитым fill="#616161" — перекрашивать в CSS через `path { fill: currentColor }`.
Если иконки нет в файле — НЕ подменять похожей: спросить юзера (СТОП-правило, RULES.md §9).
"""
import json, os, subprocess, sys, time, urllib.request

FILE_KEY = "skjpVJUl8ir0JazrrPAMOW"          # файл иконок ДС (не основной файл!)
TOKEN = open("/opt/data/.figma-token").read().strip()
OUT = "/opt/data/iiko-ds-web/icons"
CACHE = "/tmp/ds-kit/icons_file.json"
os.makedirs(OUT, exist_ok=True)
os.makedirs(os.path.dirname(CACHE), exist_ok=True)

DEFAULT = ["info", "schedule", "arrow_drop_up", "arrow_drop_down",
           "keyboard_arrow_down", "keyboard_arrow_up", "help",
           "apps", "attach_money", "date_range"]

want = sys.argv[1:] or DEFAULT

if not os.path.exists(CACHE):
    subprocess.run(["curl", "-s",
                    f"https://api.figma.com/v1/files/{FILE_KEY}/components?page_size=500",
                    "-H", f"X-Figma-Token: {TOKEN}", "-o", CACHE], timeout=180)

comps = json.load(open(CACHE))["meta"]["components"]
by_name = {}
for c in comps:
    by_name.setdefault(c["name"].strip(), c["node_id"])

sel, missing = {}, []
for w in want:
    (sel.__setitem__(w, by_name[w]) if w in by_name else missing.append(w))

print(f"найдено в файле иконок: {len(sel)} | не найдено: {missing or '—'}")
if missing:
    print("  ! отсутствующие НЕ подменять похожими — спросить юзера")
if not sel:
    raise SystemExit(1)

ids = ",".join(sel.values())
r = subprocess.run(["curl", "-s",
                    f"https://api.figma.com/v1/images/{FILE_KEY}?ids={ids}&format=svg",
                    "-H", f"X-Figma-Token: {TOKEN}"],
                   capture_output=True, text=True, timeout=240)
data = json.loads(r.stdout)
if data.get("err"):
    print("ОШИБКА images API:", data["err"]); raise SystemExit(1)

rev = {v: k for k, v in sel.items()}
saved = 0
for nid, link in data.get("images", {}).items():
    name = rev.get(nid, nid.replace(":", "_"))
    if not link:
        print(f"  ! {name}: нет ссылки"); continue
    try:
        svg = urllib.request.urlopen(link, timeout=60).read().decode()
    except Exception as e:
        print(f"  ! {name}: {e}"); continue
    open(f"{OUT}/{name}.svg", "w", encoding="utf-8").write(svg)
    saved += 1
    print(f"  ✓ {name}.svg ({len(svg)} б)")
    time.sleep(0.05)

print(f"\nсохранено: {saved} → {OUT}")
