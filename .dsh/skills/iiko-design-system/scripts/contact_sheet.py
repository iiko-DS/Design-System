#!/usr/bin/env python3
"""Контактный лист для визуальной проверки страниц: много страниц рядом, каждая прокручена
до нужного блока — смотреть глазами (скриншот + vision), а не маркерами по классам.

Запуск:
  python contact_sheet.py checkbox radio list status [--sel ".phones" | --sel ".phone__sheet"] \
      [--out "%TEMP%/sheet.html"] [--shot "%TEMP%/sheet.png"]

Печатает путь к HTML и готовую команду Chrome для скриншота. Лист открывается из корня
репозитория (путь к страницам относительный), после снимка его надо убрать.
"""
import argparse
import json
import os
import sys
import tempfile

TEMPLATE = """<!DOCTYPE html><html lang="ru"><head><meta charset="UTF-8"><title>contact-sheet</title>
<style>
 html,body{margin:0;background:#fff;font:12px/16px sans-serif}
 .grid{display:flex;flex-wrap:wrap}
 .cell{width:%(cellw)dpx;height:%(cellh)dpx;overflow:hidden;position:relative;border:1px solid #ccc}
 .cell iframe{width:%(zoomw)dpx;height:%(zoomh)dpx;border:0;transform:scale(%(scale)s);transform-origin:0 0}
 .cap{position:absolute;left:6px;top:6px;background:#fff;padding:2px 6px;border:1px solid #ddd;border-radius:6px;z-index:5;font-weight:bold}
</style></head>
<body><div class="grid" id="g"></div>
<script>
var SLUGS=%(slugs)s, SEL=%(sel)s;
var g=document.getElementById('g');
SLUGS.forEach(function(slug){
  var cell=document.createElement('div'); cell.className='cell';
  var cap=document.createElement('div'); cap.className='cap'; cap.textContent=slug;
  var f=document.createElement('iframe');
  f.src=%(base)s+slug+'.html';
  f.onload=function(){ setTimeout(function(){
    try{ var d=f.contentDocument, w=f.contentWindow, el=d.querySelector(SEL);
      if(el){ var r=el.getBoundingClientRect(); w.scrollTo(0, Math.max(0, r.top + w.scrollY - %(offset)d)); }
    }catch(e){}
  },1400); };
  cell.appendChild(cap); cell.appendChild(f); g.appendChild(cell);
});
setTimeout(function(){document.title='ready'},7000);
</script></body></html>
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slugs", nargs="+")
    ap.add_argument("--sel", default=".phones", help="до какого блока прокручивать внутри страницы")
    ap.add_argument("--offset", type=int, default=200)
    ap.add_argument("--per-row", type=int, default=3)
    ap.add_argument("--out", default=os.path.join(tempfile.gettempdir(), "contact_sheet.html"))
    ap.add_argument("--shot", default=os.path.join(tempfile.gettempdir(), "contact_sheet.png"))
    ap.add_argument("--base", default="/iiko-ds-mobile/prototypes/recommendations/",
                    help="URL-префикс страниц (по умолчанию через локальный serve.py)")
    ap.add_argument("--url", default="http://127.0.0.1:8899", help="адрес локального сервера")
    args = ap.parse_args()

    scale, cellw = 0.5, 633
    cellh = int(cellw * 0.95)
    html = TEMPLATE % {"slugs": json.dumps(args.slugs, ensure_ascii=False), "sel": json.dumps(args.sel),
                        "base": json.dumps(args.base), "offset": args.offset,
                        "scale": scale, "cellw": cellw, "cellh": cellh,
                        "zoomw": int(cellw / scale), "zoomh": int(cellh / scale)}
    with open(args.out, "w", encoding="utf-8", newline="\n") as f:
        f.write(html)

    rows = (len(args.slugs) + args.per_row - 1) // args.per_row
    width = cellw * args.per_row
    height = cellh * rows
    chrome = ("\"/c/Program Files/Google/Chrome/Application/chrome.exe\" --headless=new --disable-gpu "
              "--no-sandbox --user-data-dir=\"$LOCALAPPDATA/Temp/cs-chrome\" --virtual-time-budget=30000 "
              "--window-size=%d,%d --screenshot=\"%s\" \"%s/%s\"" % (width, height, args.shot,
                                                                     args.url, os.path.basename(args.out)))
    print("лист:", args.out)
    print("снимок:", args.shot)
    print("открывать из корня репозитория (путь к страницам относительный):")
    print("  cp \"%s\" . && %s" % (args.out, chrome))
    print("После снимка лист из корня убрать: rm -f \"%s\"" % os.path.basename(args.out))
    return 0


if __name__ == "__main__":
    sys.exit(main())
