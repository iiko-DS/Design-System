#!/usr/bin/env python
"""Приёмка страницы компонента одной командой.

Запуск:
    python .ai/accept-page.py components-web/components/Checkbox_DS/preview.html [--stem Чекбокс]

Что проверяется (всё, что проверял Hermes руками):
 1. Структурные правила — через `.ai/check-page.py` (часть проверок).
 2. Страница открывается без JS-ошибок и ошибок консоли.
 3. Окна примеров не скроллятся внутри (scrollHeight = clientHeight, scrollWidth = clientWidth).
 4. Нет горизонтального скролла страницы на 1280 / 1024 / 768.
 5. Меню и поповеры открываются у своей кнопки: правые края совпадают (±2 px), меню ниже триггера,
    z-index ≥ 10, вёрстка под ним не сдвигается.
 6. В меню нет внутреннего скролла (список показан целиком).
 7. Таблицы на странице — не больше 4 строк.
 8. Итог: PASS/FAIL построчно + код выхода 1, если есть FAIL.
"""
import os
import subprocess
import sys

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHECK = os.path.join(ROOT, ".ai", "check-page.py")

STRUCT_KEYS = (
    "меню из двух групп",
    "подпунктов = разделы",
    "названия примеров начинаются",
    "нет картинок",
    "нет ссылок на внешние",
    "таблицы не больше 4 строк",
    "нет чисел про примеры",
    "веса шрифтов",
    "у чисел есть px",
)


def structural(path, stem):
    cmd = [sys.executable, CHECK, path]
    if stem:
        cmd += ["--stem", stem]
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace").stdout
    except Exception as exc:                     # noqa: BLE001
        return [("check-page.py запускается", False, str(exc)[:120])]
    res = []
    for line in out.splitlines():
        if not line.startswith("[PASS]") and not line.startswith("[FAIL]"):
            continue
        ok = line.startswith("[PASS]")
        name = line[7:].split("→")[0].strip() if "→" in line else line[7:].strip()
        res.append((name, ok, line if not ok else ""))
    return res or [("check-page.py выдал результат", False, out[-160:])]


BROWSER_JS = r"""(opts) => {
  const out = { errors: [], windows: 0, scrollWindows: [], pageX: {}, tables: [], menus: [] };
  const wins = [...document.querySelectorAll('.example-window')];
  out.windows = wins.length;
  for (const w of wins) {
    const cs = getComputedStyle(w);
    const ay = cs.overflowY === 'auto' || cs.overflowY === 'scroll';
    const ax = cs.overflowX === 'auto' || cs.overflowX === 'scroll';
    if ((ay && w.scrollHeight - w.clientHeight > 2) || (ax && w.scrollWidth - w.clientWidth > 2)) {
      out.scrollWindows.push((w.className || '') + ` ${w.scrollWidth}x${w.scrollHeight}`);
    }
  }
  out.tables = [...document.querySelectorAll('table.pg-tokens')].map(t => t.querySelectorAll('tbody tr').length);
  out.pageX[window.innerWidth] = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  return out;
}"""


def menus(pg):
    """Открыть каждое меню и проверить привязку к своему триггеру."""
    rows = []
    triggers = pg.evaluate("""() => [...document.querySelectorAll('[data-cols-open],[data-filter-open],[aria-expanded],[aria-haspopup]')]
        .map((e, i) => ({ i, cls: e.className, exp: e.getAttribute('aria-expanded') }))
        .filter(x => typeof x.cls === 'string')""")
    for t in triggers[:6]:
        try:
            el = pg.locator('[data-cols-open],[data-filter-open],[aria-expanded],[aria-haspopup]').nth(t["i"])
            el.scroll_into_view_if_needed()
            before = pg.evaluate("""() => {
              const s = document.querySelector('.ex-tbl, table.pg-tokens, section.panel');
              if (!s) return null;
              const r = s.getBoundingClientRect();
              return [Math.round(r.top), Math.round(r.left)];
            }""")
            el.evaluate("e => e.click()")
            pg.wait_for_timeout(220)
            box = el.bounding_box()
            pop = pg.evaluate("""() => {
              const cands = [...document.querySelectorAll('.ds-menu-container, [role=menu], .ds-popover')]
                .filter(e => e.offsetParent !== null);
              if (!cands.length) return null;
              const p = cands[0];
              const r = p.getBoundingClientRect();
              const cs = getComputedStyle(p);
              const list = p.querySelector('.ds-menu__list, .ex-menu__list');
              return { x: r.x, y: r.y, right: r.x + r.width, h: r.height,
                       z: cs.zIndex, listScroll: list ? list.scrollHeight - list.clientHeight > 2 : false };
            }""")
            after = pg.evaluate("""() => {
              const s = document.querySelector('.ex-tbl, table.pg-tokens, section.panel');
              if (!s) return null;
              const r = s.getBoundingClientRect();
              return [Math.round(r.top), Math.round(r.left)];
            }""")
            el.evaluate("e => e.click()")
            pg.wait_for_timeout(150)
            if not pop:
                rows.append((f"меню у триггера #{t['i'] + 1} открывается", False, "поповер не найден"))
                continue
            trig_right = box["x"] + box["width"]
            rows.append((f"меню #{t['i'] + 1} привязано к иконке",
                         abs(trig_right - pop["right"]) <= 2,
                         f"триггер right={trig_right:.0f}, меню right={pop['right']:.0f}"))
            rows.append((f"меню #{t['i'] + 1} ниже триггера",
                         pop["y"] >= box["y"] + box["height"] - 1,
                         f"y={pop['y']:.0f}, триггер низ={box['y'] + box['height']:.0f}"))
            rows.append((f"меню #{t['i'] + 1} поверх (z-index ≥ 10)",
                         int(pop["z"] or 0) >= 10, f"z-index={pop['z']}"))
            rows.append((f"меню #{t['i'] + 1} без внутреннего скролла", not pop["listScroll"],
                         f"высота {pop['h']:.0f}"))
            if before and after:
                rows.append((f"меню #{t['i'] + 1} не сдвигает вёрстку", before == after,
                             f"{before} → {after}"))
        except Exception as exc:                 # noqa: BLE001
            rows.append((f"меню #{t['i'] + 1}", False, str(exc)[:110]))
    return rows


def main():
    if len(sys.argv) < 2:
        print("нужен путь к preview.html")
        return 2
    path = sys.argv[1]
    stem = sys.argv[sys.argv.index("--stem") + 1] if "--stem" in sys.argv else None
    url = "file:///" + os.path.abspath(path).replace("\\", "/")

    res = structural(path, stem)

    with sync_playwright() as p:
        br = p.chromium.launch(channel="chrome")
        errors = []
        for width in (1280, 1024, 768):
            pg = br.new_page(viewport={"width": width, "height": 1000})
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            pg.goto(url)
            pg.wait_for_timeout(500)
            d = pg.evaluate(BROWSER_JS, {})
            res.append((f"нет JS-ошибок @{width}", not errors, str(errors[:2])))
            res.append((f"окна примеров без внутреннего скролла @{width}", not d["scrollWindows"],
                        "; ".join(d["scrollWindows"][:2])))
            res.append((f"нет горизонтального скролла страницы @{width}",
                        d["pageX"].get(width, 0) <= 2, f"pageX={d['pageX'].get(width)}"))
            if width == 1280:
                res.append(("таблицы ≤ 4 строк", max(d["tables"] or [0]) <= 4, str(d["tables"])))
                res.extend(menus(pg))
            pg.close()
        br.close()

    fails = 0
    for name, ok, detail in res:
        print(("[PASS] " if ok else "[FAIL] ") + name + ("" if ok else f" → {detail}"))
        fails += 0 if ok else 1
    print(f"\nИтого: {len(res) - fails} PASS, {fails} FAIL")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
