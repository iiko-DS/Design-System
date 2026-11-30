#!/usr/bin/env python3
"""Подстановка реальных SVG-иконок ДС в разметку прототипа по маркерам.

Разметка держит ПУСТЫЕ слоты с именем иконки:
    <span class="ds-input__icon" data-icon="schedule"></span>
    <span class="ds-expansion__arrow" data-icon="keyboard_arrow_down"></span>

Скрипт вставляет внутрь SVG из /opt/data/iiko-ds-web/icons/<имя>.svg (см. fetch_ds_icons.py).
Идемпотентен: повторный прогон просто перезапишет содержимое слотов.
Геометрия SVG не меняется — нормализуется только width/height в 20 (реальный размер задаёт CSS).

Использование:
    python3 inject_icons.py                                  # прототип по умолчанию
    python3 inject_icons.py /opt/data/iiko-ds-web/prototypes/<screen>.html
"""
import os, re, sys

ROOT = "/opt/data/iiko-ds-web"
ICONS = f"{ROOT}/icons"
target = sys.argv[1] if len(sys.argv) > 1 else f"{ROOT}/prototypes/production-settings.html"

def load(name):
    p = f"{ICONS}/{name}.svg"
    if not os.path.exists(p):
        return None
    svg = open(p, encoding="utf-8").read().strip()
    svg = re.sub(r'\swidth="\d+"', ' width="20"', svg, count=1)
    svg = re.sub(r'\sheight="\d+"', ' height="20"', svg, count=1)
    return svg

html = open(target, encoding="utf-8").read()
used, missing = [], []

def repl(m):
    tag_open, name = m.group(1), m.group(2)
    svg = load(name)
    if not svg:
        missing.append(name)
        return m.group(0)
    used.append(name)
    return f"{tag_open}>{svg}</span>"

pattern = re.compile(r'(<span[^>]*data-icon="([a-z_]+)"[^>]*)>.*?</span>', re.S)
html = pattern.sub(repl, html)
open(target, "w", encoding="utf-8").write(html)

print(f"иконок вставлено: {len(used)} {sorted(set(used))}")
if missing:
    names = " ".join(sorted(set(missing)))
    print(f"НЕТ в icons/: {sorted(set(missing))}")
    print(f"  выгрузить: python3 scripts/fetch_ds_icons.py {names}")
    print("  если такой иконки нет и в файле иконок ДС — спросить юзера, не подменять похожей")
