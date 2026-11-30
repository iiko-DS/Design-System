#!/usr/bin/env python3
"""Проверка `.ds-*__label` в components.css против дефолтного варианта Figma.

Использование (после пересборки gen_components_css.py):
    python3 scripts/verify_components_labels.py

Что делает:
- читает components/components.css, парсит `.ds-<slug>__label` (font-size / font-weight);
- резолвит `var(--ds-*)` -> px по tokens.css (токен мы сравнивать НЕЛЬЗЯ со строкой — это даёт ложные срабатывания);
- для каждого компонента из каталога берёт ДЕФОЛТНОГО представителя (State=Default + Size=M, как pick() в ген-скрипте),
  находит ГЛАВНЫЙ текст (LABEL_MAIN, иначе приоритет имени), сверяет px/weight;
- печатает только несовпадения. Согласовано с references/component-values-audit.md (раздел «РЕЗУЛЬТАТ», п.3).
"""
import re, json, glob, os
import collections

ROOT = "/opt/data/iiko-ds-web"
CATALOG = "/opt/data/figma_catalog.json"
TREES = "/tmp/ds-kit/trees"
TOKENS_CSS = f"{ROOT}/tokens.css"
COMPONENTS_CSS = f"{ROOT}/components/components.css"

WT = {"regular": 400, "medium": 500, "bold": 700, "semibold": 600}
MAIN = {"Input text", "Cell value", "List item text", "Menu item text", "Select item text", "Chip text",
        "Chip value", "Search text", "Value", "Value text", "Main text", "Month", "Year", "Date", "Item L3",
        "Website Name", "List text", "Expansion panel content text", "Button text", "Snackbar title with link",
        "Snackbar title", "Checkbox label", "Radio button label", "Slide toggle label", "Tab label", "List item",
        "Content", "Title", "Title L2", "Header", "Title text", "Hint title"}
GENERIC = {"Text", "Label", "Description", "Snackbar description"}
HELP = {"Label up", "Label down", "Support", "Support text", "Hint", "Hint text", "Subtitle", "Counter",
        "Caption", "Placeholder"}
LABEL_MAIN = {"Chips Input": "Input text", "Chips input cell": "Input text", "Table Chips Input": "Input text",
              "Dialog view": "Title", "Control Panel": "Month", "Select item": "Select item text",
              "Sidenav View": "Title L2", "Autocomplete form": "Input text", "Select form": "Input text",
              "Input Datepicker": "Input text", "Input Timepicker": "Input text", "Datepicker": "Date",
              "Timepicker": "Month", "Search": "Search text"}


def token_map():
    tc = open(TOKENS_CSS, encoding="utf-8").read()
    return {m.group(1).strip(): m.group(2).strip()
            for m in re.finditer(r'(--ds-[a-z0-9-]+):\s*([^;]+);', tc)}


def resolve(tok, tv):
    tok = (tok or "").strip()
    m = re.match(r'var\(\s*(--ds-[a-z0-9-]+)\s*(?:,\s*([^)]+))?\)', tok)
    if m:
        rv = tv.get(m.group(1), m.group(2))
        if rv and "var(" in rv:
            return resolve(rv, tv)
        return rv
    return tok


def px(x):
    m = re.search(r'([\d.]+)\s*px', x or "")
    return float(m.group(1)) if m else None


def font_px(tok, tv):
    if not tok:
        return None
    if "typography-font-size" in tok:
        return px(resolve(tok, tv))
    r = resolve(tok, tv)
    if r and "px" in r:
        return px(r)
    m = re.search(r'-(\d+(?:\.\d+)?)-', tok)
    return float(m.group(1)) if m else None


def weight(tok):
    for w, n in WT.items():
        if w in (tok or ""):
            return n
    return None


def representative(doc):
    comps = [c for c in (doc.get("children") or []) if c.get("type") == "COMPONENT"]
    if not comps:
        return doc

    def score(nm):
        s = 0
        if "State=Default" in nm:
            s += 3
        if "Size=M" in nm:
            s += 2
        if "Type=Filled" in nm:
            s += 1
        if "Style=Accent" in nm:
            s += 1
        if "Variant=Normal" in nm:
            s += 1
        return s

    return max(comps, key=lambda c: score(c.get("name", "")))


def texts(node):
    out = []

    def w(n):
        if n.get("type") == "TEXT":
            st = n.get("style") or {}
            out.append((n.get("name", ""), st.get("fontSize"), st.get("fontWeight")))
        for c in (n.get("children") or []):
            w(c)

    w(node)
    return out


def main_of(node, name):
    ts = texts(node)
    if not ts:
        return None
    if name in LABEL_MAIN:
        p = LABEL_MAIN[name]
        for x in ts:
            if x[0] == p:
                return x

    def prio(x):
        if x[0] in HELP:
            return 9
        if x[0] in GENERIC:
            return 5
        if x[0] in MAIN:
            return 0
        return 3

    return min(ts, key=lambda x: (prio(x), ts.index(x)))


def slug(name):
    return re.sub(r"\s+", "-", re.sub(r"[^0-9a-zA-Zа-яА-Я ]+", " ", name).strip().lower())


def main():
    tv = token_map()
    css = open(COMPONENTS_CSS, encoding="utf-8").read()
    lab = {}
    for m in re.finditer(r'\.ds-([\w-]+)__label\s*\{([^}]*)\}', css):
        lab[m.group(1)] = dict(re.findall(r'([\w-]+):\s*([^;]+);', m.group(2)))
    catalog = json.load(open(CATALOG))
    tfile = {f.split("/")[-1][:-5]: f for f in glob.glob(f"{TREES}/*.json")}
    match = mismatch = 0
    for cat in catalog:
        name, cid = cat["name"], cat["node_id"]
        sl = slug(name)
        if sl not in lab or cid not in tfile:
            continue
        doc = json.load(open(tfile[cid]))["document"]
        mm = main_of(representative(doc), name)
        if not mm:
            continue
        fs = px(resolve(lab[sl].get("font-size", ""), tv)) or font_px(lab[sl].get("font-size", ""), tv)
        wt = weight(lab[sl].get("font-weight", ""))
        if fs == int(mm[1]) and wt == int(mm[2]):
            match += 1
        else:
            mismatch += 1
            print(f"  {name[:24]:26s} главный={mm[0]}({int(mm[1])}px/{int(mm[2])}) -> "
                  f"css={lab[sl].get('font-size')}/w{wt}")
    print(f"СОВПАЛО: {match} / {match + mismatch}")
    if mismatch:
        sys.exit("есть несовпадения __label")
    print("OK — __label соответствует дефолтному варианту")


if __name__ == "__main__":
    import sys
    main()
