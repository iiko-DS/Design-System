#!/usr/bin/env python3
"""Проба страницы «на месте»: headless Chrome + JS-проба, копия рядом со СТРАНИЦЕЙ.

Зачем не scripts/probe-headless.py: тот пишет копию в temp, и относительные ссылки на ДС
(../DS/iiko-ds-web/*.css) перестают разрешаться — проба покажет «ДС не грузится» на исправной
странице. Здесь копия ложится в ту же папку, что и сама страница, и удаляется в конце.

Использование:
  python probe-in-place.py --page C:/Users/asukharev/GitHub/XHosm/index.html --js probe.js
  python probe-in-place.py --page ... --js -            # проба из stdin
  python probe-in-place.py --page ... --js probe.js --shot C:/Users/<u>/AppData/Local/Temp/shot.png
  python probe-in-place.py --page ... --js probe.js \
      --replace '<section class="view view--active" id="view-desk">' '<section class="view" id="view-desk">' \
      --replace '<section class="view" id="view-client">' '<section class="view view--active" id="view-client">'

Проба — обычный JS, который в конце кладёт результат в #probe (как в probe-headless.py).
Другие экраны/вкладки показывать через --replace, а не кликом из window.onload: кадр снимается
раньше, чем сработает setTimeout-клик, и на скриншоте останется стартовый экран.
"""

import argparse
import html
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

CANDIDATES = [
    os.environ.get("CHROME"),
    r"C:/Program Files/Google/Chrome/Application/chrome.exe",
    r"C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    shutil.which("google-chrome"), shutil.which("chromium"), shutil.which("chrome"),
]


def find_chrome():
    for c in CANDIDATES:
        if c and Path(c).exists():
            return str(c)
    sys.exit("Chrome не найден: задай переменную окружения CHROME")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--page", required=True, help="html-страница прототипа (её папка = база для ссылок)")
    ap.add_argument("--js", required=True, help="файл с JS-пробой или '-' для stdin")
    ap.add_argument("--replace", nargs=2, action="append", default=[], metavar=("OLD", "NEW"),
                    help="замена в копии страницы (можно несколько раз): переключить экран/вкладку")
    ap.add_argument("--window", default="1600,1000")
    ap.add_argument("--budget", type=int, default=9000, help="--virtual-time-budget, мс")
    ap.add_argument("--shot", help="куда сохранить скриншот (вид, не поведение)")
    ap.add_argument("--keep", action="store_true", help="не удалять копию пробы")
    a = ap.parse_args()

    js = sys.stdin.read() if a.js == "-" else Path(a.js).read_text(encoding="utf-8")
    page_path = Path(a.page)
    page = page_path.read_text(encoding="utf-8")
    if "</body>" not in page:
        sys.exit("в странице нет </body>")
    for old, new in a.replace:
        if old not in page:
            sys.exit("нет такого фрагмента в странице: %r" % old[:80])
        page = page.replace(old, new)

    wrapper = '<pre id="probe"></pre>\n<script>\n' + js + "\n</script>\n"
    probe_path = page_path.parent / ("_probe-" + page_path.stem + ".html")
    probe_path.write_text(page.replace("</body>", wrapper + "</body>", 1), encoding="utf-8")

    prof = Path(os.environ.get("TEMP", "/tmp")) / "probe-in-place-prof"
    shutil.rmtree(prof, ignore_errors=True)
    cmd = [find_chrome(), "--headless", "--disable-gpu", "--no-first-run",
           "--user-data-dir=" + str(prof), "--virtual-time-budget=" + str(a.budget),
           "--window-size=" + a.window, "--hide-scrollbars"]
    if a.shot:
        cmd.append("--screenshot=" + str(Path(a.shot).resolve()))
    cmd += ["--dump-dom", probe_path.as_uri()]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
        m = re.search(r'<pre id="probe">(.*?)</pre>', res.stdout or "", re.S)
        if not m:
            print("--dump-dom без #probe; размер вывода:", len(res.stdout or ""))
            print((res.stderr or "")[-800:])
        else:
            text = html.unescape(m.group(1)).strip()
            print(text or "#probe пуст: проба упала или не успела (увеличь --budget)")
    finally:
        if a.keep:
            print("копия пробы:", probe_path)
        else:
            probe_path.unlink(missing_ok=True)
        shutil.rmtree(prof, ignore_errors=True)


if __name__ == "__main__":
    main()
