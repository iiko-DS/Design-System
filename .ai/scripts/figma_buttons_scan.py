#!/usr/bin/env python
"""Скан файла Figma: инстансы по страницам + варианты.

Использование:
    python figma_buttons_scan.py <file_key> [<file_key> ...] [--match button]

JSON качается в %LOCALAPPDATA%/Temp/demka/figma_cache/<key>.json и дальше читается с диска.
Полный json.load не делается: файлы бывают по 200+ МБ, поэтому разбор потоковый.
"""
import sys, os, re, json, collections, urllib.request

CH = 4 * 1024 * 1024
CACHE = os.path.join(os.environ.get("LOCALAPPDATA", os.path.expanduser("~/.cache")), "Temp", "demka", "figma_cache")

def token():
    for p in (os.path.expanduser("~/.iiko_figma_pat"), os.path.expanduser("~/.figma-token.txt")):
        if os.path.exists(p):
            return open(p).read().strip()
    raise SystemExit("нет токена: ~/.iiko_figma_pat или ~/.figma-token.txt")

def fetch(key):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, key + ".json")
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        return path
    req = urllib.request.Request(f"https://api.figma.com/v1/files/{key}", headers={"X-Figma-Token": token()})
    with urllib.request.urlopen(req, timeout=600) as r, open(path, "wb") as f:
        while True:
            chunk = r.read(CH)
            if not chunk:
                break
            f.write(chunk)
    return path

def scan(path, match):
    # JSON Figma приходит в двух видах: с пробелами после двоеточий и сжатым —
    # без `\s*` сжатый файл даёт ложный ноль при тысячах вхождений INSTANCE.
    rx = re.compile(r'"name":\s*"((?:[^"\\]|\\.)*)",\s*"type":\s*"([A-Z_]+)"')
    pages, names, cur = collections.Counter(), collections.Counter(), "?"
    tail = ""
    with open(path, encoding="utf-8") as f:
        while True:
            chunk = f.read(CH)
            if not chunk:
                break
            buf = tail + chunk
            for m in rx.finditer(buf):
                nm = json.loads('"' + m.group(1) + '"')
                tp = m.group(2)
                if tp == "CANVAS":
                    cur = nm
                elif tp == "INSTANCE" and re.search(match, nm, re.I):
                    pages[cur] += 1
                    names[nm] += 1
            tail = buf[-200:]
    return pages, names

if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    match = "button|кнопк"
    if "--match" in sys.argv:
        match = sys.argv[sys.argv.index("--match") + 1]
    for key in args:
        path = fetch(key)
        pages, names = scan(path, match)
        print(f"==== {key} | инстансов: {sum(pages.values())} | {os.path.getsize(path)//1_000_000} МБ")
        for pg, n in pages.most_common(10):
            print(f"   {pg[:46]:<48} {n}")
        print("   варианты:", ", ".join(f"{k}x{v}" for k, v in names.most_common(12)))
