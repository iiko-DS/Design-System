#!/usr/bin/env python3
"""Аудит покрытия CSS-библиотеки iiko DS: какие компоненты каталога Figma не имеют класса.

Запуск:  python3 audit_css_coverage.py
Читает:  /opt/data/figma_catalog.json  +  /opt/data/iiko-ds-web/components/*.css
Печатает: счётчики по источникам, реальные пробелы, ложные пропуски (алиасы), кривые слаги.

Зачем: на вопрос «дособрал все компоненты или нет?» отвечать замером, а не памятью.
См. references/css-library-coverage-audit.md.
"""
import glob
import json
import re
import sys

CATALOG = "/opt/data/figma_catalog.json"
CSS_DIR = "/opt/data/iiko-ds-web/components"

# Ручные файлы используют КОРОТКИЕ имена классов — без этой карты аудит даёт ложные пропуски.
ALIASES = {
    "Banners": "ds-banner",
    "Button": "ds-btn",
    "Button group": "ds-btn-group",
    "Card view": "ds-card",
    "Card header": "ds-card",
    "Card content": "ds-card",
    "Card footer": "ds-card",
    "Expansion panel": "ds-expansion",
    "Radio button": "ds-radio",
    "Radio button group": "ds-radio-group",
    "Stepper line": "ds-stepper",
    "Step": "ds-step",
    "Tab element": "ds-tab",
    "Tabs": "ds-tabs",
    "Slide toggle": "ds-slide-toggle",
}
# Пустые в Figma сеты (0 вариантов) — генерить нечего, это НЕ пробел.
KNOWN_EMPTY = {"Expansion table panel"}


CYR2LAT = {
    # имена в Figma содержат кириллические омоглифы: List (Сontainer) — русская «С».
    # Без транслита regex [^a-z0-9] выбрасывает букву → аудит «теряет» живой класс.
    "а": "a", "в": "b", "е": "e", "к": "k", "м": "m", "н": "h", "о": "o",
    "р": "p", "с": "c", "т": "t", "у": "y", "х": "x", "ё": "e",
}


def slug(name: str) -> str:
    s = name.lower()
    s = "".join(CYR2LAT.get(ch, ch) for ch in s)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")   # как в gen_components_css.py (с транслитом)
    return "ds-" + s


def base_classes(text: str) -> set:
    # ВАЖНО: считать только РЕАЛЬНЫЕ селекторы. Раньше regex ловил упоминания классов
    # в комментариях («белый фон у .ds-divider») → компонент считался покрытым, хотя класса нет.
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    out = set()
    for sel in re.findall(r"([^{}]+)\{", text):
        for c in re.findall(r"\.(ds-[a-z0-9-]+)", sel):
            if "--" not in c and "__" not in c:
                out.add(c)
    return out


def main() -> int:
    catalog = json.load(open(CATALOG, encoding="utf-8"))
    files = {p.rsplit("/", 1)[-1]: open(p, encoding="utf-8").read() for p in glob.glob(f"{CSS_DIR}/*.css")}
    if not files:
        print(f"НЕТ CSS в {CSS_DIR}")
        return 1

    autogen = base_classes(files.get("components.css", ""))
    manual = set()
    for name, text in files.items():
        if name != "components.css":
            manual |= base_classes(text)
    all_base = autogen | manual

    print(f"components.css (автоген): {len(autogen)} базовых классов")
    print(f"ручные файлы:             {len(manual)} базовых классов")
    print(f"итого базовых:            {len(all_base)}  | компонентов в каталоге: {len(catalog)}")

    real_gaps, via_alias, bad_slug = [], [], []
    for item in catalog:
        name = item["name"]
        s = slug(name)
        if s in all_base:
            # кривой слаг из-за кириллицы в имени Figma (List (Сontainer) → ds-list-ontainer)
            if re.search(r"\b(ontainer)\b", s):
                bad_slug.append((name, s))
            continue
        alias = ALIASES.get(name)
        if alias and alias in all_base:
            via_alias.append((name, alias))
        elif name in KNOWN_EMPTY or not item.get("variants_count"):
            print(f"пустой в Figma (не пробел): {name} ({item['node_id']})")
        else:
            real_gaps.append((name, item["node_id"], item.get("variants_count")))

    print(f"\nРЕАЛЬНО НЕ ДОСОБРАНО: {len(real_gaps)}")
    for name, node_id, cnt in real_gaps:
        print(f"  - {name} ({node_id}), вариантов: {cnt}")

    print(f"\nпокрыто через алиас (ложные пропуски при строгом матче): {len(via_alias)}")
    for name, alias in via_alias:
        print(f"  - {name} -> .{alias}")

    if bad_slug:
        print("\nкривые слаги (кириллица в имени Figma):")
        for name, s in bad_slug:
            print(f"  - {name} -> .{s}")

    # ищем РЕАЛЬНЫЙ селектор, а не упоминание в комментарии «(было .ds-info-panel — удалено)»
    leftovers = sorted(
        c for c in {"ds-info-panel"}
        if any(re.search(r"\." + c + r"\s*[,{]", text) for text in files.values())
    )
    if leftovers:
        print("\nсамодельные классы на удаление (юзер забраковал):", ", ".join("." + c for c in leftovers))
    return 0


if __name__ == "__main__":
    sys.exit(main())
