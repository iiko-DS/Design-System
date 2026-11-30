#!/usr/bin/env python3
"""Дешёвый обход продуктовых файлов Figma: страницы/фреймы с id и рендер нужного узла.

Зачем: файлы разделов весят 200-350 МБ каждый, скачивать их ради «где тут кнопки» — минуты и гигабайты.
depth=2 отдаёт оглавление за секунды, а /v1/images рендерит одну сцену PNG, которую смотрит vision.

Использование:
    python figma_frames.py list <key> [фильтр-регэксп]
    python figma_frames.py render <key> <node_id>[,<node_id>...] <out_dir> [scale]

PAT: ~/.iiko_figma_pat, иначе ~/.figma-token.txt (Windows-хост).
Дальше: со рендера снять кроп (PIL или scripts/crop.py) и проверить глазами перед отправкой юзеру.
"""
import sys, os, json, re, urllib.request, urllib.parse, urllib.error


def token():
    for p in (os.path.expanduser("~/.iiko_figma_pat"), os.path.expanduser("~/.figma-token.txt")):
        if os.path.exists(p):
            return open(p).read().strip()
    raise SystemExit("нет PAT: ~/.iiko_figma_pat или ~/.figma-token.txt")


def get(url):
    req = urllib.request.Request(url, headers={"X-Figma-Token": token()})
    with urllib.request.urlopen(req, timeout=240) as r:
        return json.load(r)


def list_frames(key, filt=None):
    d = get(f"https://api.figma.com/v1/files/{key}?depth=2")
    rx = re.compile(filt, re.I) if filt else None
    print(f"==== {key} | {d.get('name')} | изм. {d.get('lastModified','')[:10]}")
    for pg in d["document"]["children"]:
        kids = pg.get("children", [])
        print(f"  [стр] {pg['name']}  ({len(kids)})")
        for k in kids:
            if rx and not rx.search(k["name"]):
                continue
            bb = k.get("absoluteBoundingBox") or {}
            dim = f"{int(bb.get('width', 0))}x{int(bb.get('height', 0))}"
            print(f"        {k['id']:<12} {k['name'][:58]:<58} {k['type']:<9} {dim}")


def render(key, ids, out_dir, scale=1):
    os.makedirs(out_dir, exist_ok=True)
    q = urllib.parse.urlencode({"ids": ids, "format": "png", "scale": scale})
    d = get(f"https://api.figma.com/v1/images/{key}?{q}")
    if d.get("err"):
        print("ERR", d["err"])
        return
    for nid, url in (d.get("images") or {}).items():
        if not url:
            print(f"  {nid}: нет рендера")
            continue
        path = os.path.join(out_dir, f"{key[:8]}_{nid.replace(':', '-')}.png")
        urllib.request.urlretrieve(url, path)
        print(f"  {nid} -> {path}  ({os.path.getsize(path)//1024} КБ)")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    cmd = sys.argv[1]
    if cmd == "list":
        list_frames(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
    elif cmd == "render":
        render(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5] if len(sys.argv) > 5 else 1)
    else:
        raise SystemExit(__doc__)
