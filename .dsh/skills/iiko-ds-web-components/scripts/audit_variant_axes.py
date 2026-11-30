#!/usr/bin/env python3
"""Проверка, что автоген выражает КОМБИНАЦИИ осей вариантов, а не плоский список.

Зачем: у компонента с 2+ содержательными осями (помимо Size/State) сочетание
«Style=Neutral + Type=Text» плоским списком модификаторов невыразимо. На Button icon
это привело к тому, что Type=Text исчез, а базовый класс получил фон и тень от Filled
(юзер: «у нас нет таких иконок с такими тенями или бордерами»).

Для каждого такого компонента в components/components.css должен быть хотя бы один
составной селектор вида `.ds-x--a.ds-x--b`. Запускать ПОСЛЕ каждой регенерации
`/opt/data/scripts/gen_components_css.py`. Ожидаемый результат: «БЕЗ комбинаций: 0».

Запуск:  python3 audit_variant_axes.py
"""
import json
import re

CSS = "/opt/data/iiko-ds-web/components/components.css"
CATALOG = "/opt/data/figma_catalog.json"

# держать в синхроне с SKIP_MANUAL в /opt/data/scripts/gen_components_css.py
SKIP_MANUAL = {
    "Button", "Button group", "Input", "Checkbox", "Checkbox group",
    "Radio button", "Radio button group", "Badge",
    "Tabs", "Tab element", "Divider", "Banners",
    "Expansion panel", "Expansion panel ",
    "Card view", "Card header", "Card content", "Card footer",
    "Stepper", "Step", "Stepper line", "Stepper button", "Slide toggle",
    "Button icon", "Button icon group",
}
AXIS_NEUTRAL = {"Size", "State"}
# кириллические омоглифы в именах Figma: List (Сontainer) написан с РУССКОЙ «С»
CYR2LAT = {"а": "a", "в": "b", "е": "e", "к": "k", "м": "m", "н": "h", "о": "o",
           "р": "p", "с": "c", "т": "t", "у": "y", "х": "x", "ё": "e"}


def slugify(name):
    s = re.sub(r"[()]", "", name).strip().lower()
    s = "".join(CYR2LAT.get(ch, ch) for ch in s)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def main():
    css = open(CSS, encoding="utf-8").read()
    catalog = json.load(open(CATALOG, encoding="utf-8"))

    seen, ok, missing, manual, flat = set(), [], [], [], 0
    for c in catalog:
        axes = [p["name"] for p in c.get("props", []) if p.get("type") == "VARIANT"]
        content_axes = [a for a in axes if a not in AXIS_NEUTRAL]
        if c["name"] in SKIP_MANUAL:
            manual.append(c["name"])
            continue
        if len(content_axes) < 2:
            flat += 1
            continue
        slug = slugify(c["name"])
        if slug in seen:            # дубли имён получают суффикс -2
            slug += "-2"
        seen.add(slug)
        combo = re.search(rf"\.ds-{re.escape(slug)}--[a-z0-9-]+\.ds-{re.escape(slug)}--", css)
        (ok if combo else missing).append((c["name"], slug, c.get("variants_count"), axes))

    print(f"всего компонентов: {len(catalog)}")
    print(f"ручные (SKIP_MANUAL): {len(manual)}")
    print(f"автоген, 0-1 ось (комбинации не нужны): {flat}")
    print(f"автоген, 2+ оси С комбинациями в CSS: {len(ok)}")
    print(f"автоген, 2+ оси БЕЗ комбинаций (ПРОБЛЕМА): {len(missing)}\n")
    for name, slug, cnt, axes in ok:
        print(f"  OK       {name:30} .ds-{slug:26} вариантов: {cnt}  оси: {axes}")
    for name, slug, cnt, axes in missing:
        print(f"  ПРОБЛЕМА {name:30} .ds-{slug:26} вариантов: {cnt}  оси: {axes}")
    return 1 if missing else 0


if __name__ == "__main__":
    raise SystemExit(main())
