#!/usr/bin/env python
"""Найти кнопки по подписи в файле Figma: размер, подпись, родительская цепочка.

    python figma_button_find.py <key> "<метка>" "скачать,комментарий,добавить" [depth]

Нужно, чтобы не спорить с макетом: числа для ТЗ (99×36 «Скачать», 224×36 «Сгенерировать новый»)
берутся отсюда, а не на глаз. Токен — ~/.iiko_figma_pat или ~/.figma-token.txt (проверяются оба).
Секция Examples в файле ДС обычно состоит из картинок (RECTANGLE / image N) — там результат пустой,
это не ошибка: идти в продуктовый файл раздела.
"""
import json
import os
import re
import sys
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
            req = urllib.request.Request("https://api.figma.com/v1/" + path,
                                         headers={"X-Figma-Token": TOKEN})
            return json.load(urllib.request.urlopen(req, timeout=240))
        except Exception as exc:  # сеть и таймауты — повтор с ростом паузы
            last = exc
            time.sleep(3 * (i + 1))
    raise last


def texts(node, out=None):
    out = out if out is not None else []
    if node.get("type") == "TEXT" and (node.get("characters") or "").strip():
        out.append(node["characters"].strip())
    for child in (node.get("children") or []):
        texts(child, out)
    return out


def walk(node, acc, chain):
    name = node.get("name", "")
    if node.get("type") == "INSTANCE" and re.search(r"button", name, re.I):
        box = node.get("absoluteBoundingBox") or {}
        acc.append((int(box.get("width", 0)), int(box.get("height", 0)),
                    " / ".join(texts(node))[:46], " > ".join(chain[-3:])[:70]))
    for child in (node.get("children") or []):
        walk(child, acc, chain + [name])


def main():
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    key, label = sys.argv[1], sys.argv[2]
    keywords = [k.strip().lower() for k in (sys.argv[3] if len(sys.argv) > 3 else "").split(",") if k.strip()]
    depth = int(sys.argv[4]) if len(sys.argv) > 4 else 11

    pages = api("files/%s?depth=1" % key)["document"]["children"]
    print("### %s: страниц %d" % (label, len(pages)))
    for page in pages:
        try:
            doc = list(api("files/%s/nodes?ids=%s&depth=%d" % (key, page["id"], depth))["nodes"].values())[0]["document"]
        except Exception as exc:
            print("  ошибка страницы %s: %s" % (page.get("name"), exc))
            continue
        found = []
        walk(doc, found, [page.get("name", "")])
        hits = [a for a in found if not keywords or any(k in a[2].lower() for k in keywords)]
        unique, seen = [], set()
        for item in hits:
            if item in seen:
                continue
            seen.add(item)
            unique.append(item)
        if not unique:
            continue
        print("\n--- %s" % page.get("name"))
        for width, height, caption, chain in unique[:14]:
            print("    %d\u00d7%d  «%s»  ← %s" % (width, height, caption, chain))


if __name__ == "__main__":
    main()
