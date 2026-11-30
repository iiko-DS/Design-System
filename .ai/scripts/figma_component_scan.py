#!/usr/bin/env python
"""Скан инстансов компонента ДС по продуктовому файлу Figma.

    python figma_component_scan.py <file_key> [--prefix Checkbox] [--depth 6] [--pages 1-8] [--json]

Зачем именно так:
  * depth=3 почти ничего не находит — инстансы лежат глубже трёх уровней вложенности;
  * поиск по вхождению `check` ловит Material-иконки старой ДС (`check_box`, `check_box_fill`,
    `check_box_outline_blank`, `indeterminate_check_box_fill`) — сотни ложных попаданий,
    поэтому имя фильтруется С НАЧАЛА строки (`Checkbox`, `Checkbox label`, `Checkbox group`).

depth=6 по странице продуктового файла — ~3 с и ~2 МБ, поэтому файл читается постранично,
а не целиком в память. Токен — ~/.iiko_figma_pat или ~/.figma-token.txt.
Вывод: по страницам — сколько попаданий, размер, имя инстанса, цепочка родителей и тексты
внутри (по ним и понятно, что это за место в интерфейсе).
"""
import argparse
import collections
import json
import os
import time
import urllib.request


def read_token():
    for p in ("~/.iiko_figma_pat", "~/.figma-token.txt"):
        path = os.path.expanduser(p)
        if os.path.exists(path):
            t = open(path).read().strip()
            if t:
                return t
    raise SystemExit("нет токена Figma: ~/.iiko_figma_pat или ~/.figma-token.txt")


TOKEN = read_token()


def api(path, tries=3):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request("https://api.figma.com/v1" + path,
                                         headers={"X-Figma-Token": TOKEN})
            return json.load(urllib.request.urlopen(req, timeout=240))
        except Exception as exc:  # сеть и таймауты — повтор с ростом паузы
            last = exc
            time.sleep(3 * (i + 1))
    raise last


def texts(node, out=None, limit=3):
    out = out if out is not None else []
    if node.get("type") == "TEXT":
        s = (node.get("characters") or "").strip()
        if s and len(out) < limit:
            out.append(s)
    for child in (node.get("children") or []):
        texts(child, out, limit)
    return out


def scan_page(key, page_id, prefix, depth):
    doc = list(api("/files/%s/nodes?ids=%s&depth=%d" % (key, page_id, depth))["nodes"].values())[0]["document"]
    hits = []

    def walk(node, chain):
        name = node.get("name", "")
        if node.get("type") == "INSTANCE" and name.lower().startswith(prefix):
            box = node.get("absoluteBoundingBox") or {}
            hits.append((int(box.get("width", 0)), int(box.get("height", 0)), name,
                         " > ".join(chain[-3:]), " / ".join(texts(node))))
        for child in (node.get("children") or []):
            walk(child, chain + [name])

    walk(doc, [])
    return hits


def pick_pages(pages, spec):
    if not spec:
        return pages
    picked = []
    for part in spec.split(","):
        part = part.strip()
        if "-" in part:
            a, b = part.split("-")
            picked += pages[int(a) - 1:int(b)]
        else:
            picked.append(pages[int(part) - 1])
    return picked


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("key", help="ключ файла Figma")
    ap.add_argument("--prefix", default="checkbox",
                    help="имя инстанса с начала строки, без учёта регистра (Checkbox / Button / Card view)")
    ap.add_argument("--depth", type=int, default=6)
    ap.add_argument("--pages", default="", help="1-8 или 3,7 — номера страниц; пусто = все")
    ap.add_argument("--json", action="store_true", help="дополнительно вывести сырой JSON")
    a = ap.parse_args()

    prefix = a.prefix.strip().lower()
    pages = api("/files/%s?depth=1" % a.key)["document"]["children"]
    result = {}
    total = 0
    print("### %s: страниц %d, ищу инстансы с имени %r" % (a.key, len(pages), a.prefix))
    for page in pick_pages(pages, a.pages):
        t0 = time.time()
        try:
            hits = scan_page(a.key, page["id"], prefix, a.depth)
        except Exception as exc:
            print("  ! %s: %s" % (page.get("name"), exc))
            continue
        result[page["name"]] = hits
        total += len(hits)
        print("### %s  (%d, %.0f c)" % (page["name"], len(hits), time.time() - t0))
        for (w, h, name, chain, txt), cnt in collections.Counter(hits).most_common():
            print("  %3d  %dx%d  %-22s %s%s" % (cnt, w, h, name, chain, ("  → " + txt) if txt else ""))
    print("### всего инстансов: %d" % total)
    if a.json:
        print(json.dumps(result, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
