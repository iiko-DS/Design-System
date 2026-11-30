#!/usr/bin/env python
"""Драйвер демки iikoWeb (chain-demka) на Playwright + системный Chrome.

Запуск:  python demka.py steps.txt

Шаги — по строке:
    go <hash>            перейти на #/<hash>
    click <текст>        клик по самому глубокому элементу с этим текстом
    hover <текст>        наведение (JS, CSS :hover НЕ включает)
    rhover <css>         настоящий hover курсором (включает :hover) — действия в строке таблицы
    press <клавиша>
    wait <мс>
    text                 innerText страницы
    buttons              кнопки: aria-label или подпись
    dialogs              текст и кнопки открытого диалога/оверлея
    menu                 дерево разделов из /api/app/menu (название → маршрут)
    net [фильтр]         сетевые запросы (уникальные, последние 40)
    js <выражение>       произвольный JS (ОДНА строка!), результат печатается
    shot <имя>           скриншот вьюпорта в shots/

Логин: поля input[formcontrolname=login|password]; значение ставить нативным setter'ом
с событиями input/change — иначе Angular считает поле пустым.
"""
import os
import pathlib
import sys

from playwright.sync_api import sync_playwright

BASE = "https://chain-demka.iikoweb.ru/navigator/index.html#/"
LOGIN, PASSW = "adm", "123"          # выданы юзером для демки
OUT = pathlib.Path(os.environ["LOCALAPPDATA"]) / "Temp" / "demka"
SHOTS = OUT / "shots"
SHOTS.mkdir(parents=True, exist_ok=True)

CLICK_JS = """([t, idx]) => {
  const all = [...document.querySelectorAll('*')].filter(e => e.textContent && e.textContent.trim().includes(t));
  const deep = all.filter(e => !all.some(o => o !== e && e.contains(o)));
  const cands = deep.length ? deep : all;
  if (!cands.length) return 'not-found';
  const el = cands[Math.min(idx, cands.length - 1)];
  const c = el.closest('button, a, section.item, [role=menuitem], [role=button], [role=tab], mat-list-item, li, tr') || el;
  c.scrollIntoView({block: 'center'});
  c.click();
  return 'clicked ' + c.tagName.toLowerCase() + ' :: ' + c.textContent.trim().slice(0, 50);
}"""

HOVER_JS = """(t) => {
  const el = [...document.querySelectorAll('*')].find(e => e.children.length === 0 && e.textContent.trim() === t);
  if (!el) return 'not-found';
  const c = el.closest('button, a, [role=button], tr, section') || el;
  const r = c.getBoundingClientRect();
  c.dispatchEvent(new MouseEvent('mouseover', {bubbles: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2}));
  return 'hovered';
}"""

TEXT_JS = r"""() => {
  const t = document.body.innerText.split('\n').map(s => s.trim()).filter(Boolean);
  return t.filter(s => !/^[a-z_0-9]+$/.test(s) || s.length > 22).slice(0, 140).join(' | ');
}"""

BUTTONS_JS = r"""() => [...document.querySelectorAll('button, [role=button]')]
  .map(b => (b.getAttribute('aria-label') || b.innerText.replace(/\n/g, ' ')).trim().slice(0, 45))
  .filter(Boolean).slice(0, 40).join(' | ')"""

DIALOG_JS = r"""() => {
  const d = document.querySelector('mat-dialog-container, .cdk-overlay-pane, [role=dialog]');
  if (!d) return 'НЕТ ДИАЛОГА';
  const btn = [...d.querySelectorAll('button')].map(b => b.innerText.trim().replace(/\n/g, ' ')).filter(Boolean);
  const txt = d.innerText.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 40).join(' | ');
  return 'ТЕКСТ: ' + txt + '\nКНОПКИ: ' + btn.join(' ; ');
}"""

MENU_JS = r"""async () => {
  const r = await fetch('/api/app/menu', {credentials: 'include'});
  const j = await r.json();
  const out = [];
  const walk = (nodes, path) => (nodes || []).forEach(n => {
    const name = n.title || n.name || n.code || '?';
    const kids = n.children || [];
    if (kids.length) walk(kids, path.concat(name));
    else out.push(path.concat(name).join(' / ') + ' => ' + (n.code || ''));
  });
  walk(j.data || j.menu || j.items || j.children || [], []);
  return out.join('\n');
}"""


def login(page):
    page.goto(BASE + "auth/login", wait_until="domcontentloaded")
    page.wait_for_timeout(2500)
    if "/home" in page.url:
        return
    page.evaluate("""([u, p]) => {
        const set = (sel, v) => {
            const el = document.querySelector(sel);
            const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
            s.call(el, v);
            el.dispatchEvent(new Event('input', {bubbles: true}));
            el.dispatchEvent(new Event('change', {bubbles: true}));
        };
        set('input[formcontrolname="login"]', u);
        set('input[formcontrolname="password"]', p);
    }""", [LOGIN, PASSW])
    page.wait_for_timeout(400)
    page.evaluate("""() => {
        const b = [...document.querySelectorAll('button')].find(x => /ВОЙТИ|SIGN IN/i.test(x.innerText));
        if (b) b.click();
    }""")
    page.wait_for_timeout(7000)


def main():
    steps = [l.rstrip("\n") for l in open(sys.argv[1], encoding="utf-8") if l.strip()]
    with sync_playwright() as p:
        br = p.chromium.launch(channel="chrome", headless=True)
        ctx = br.new_context(viewport={"width": 1600, "height": 1000}, locale="ru-RU")
        page = ctx.new_page()
        nets = []
        page.on("response", lambda r: nets.append(r.url))
        login(page)
        print("URL после входа:", page.url)
        for raw in steps:
            cmd, _, arg = raw.partition(" ")
            cmd, arg = cmd.strip(), arg.strip()
            if cmd == "go":
                page.goto(BASE + arg.lstrip("#/"), wait_until="domcontentloaded")
                page.wait_for_timeout(4000)
            elif cmd == "click":
                print(f"[click {arg}]", page.evaluate(CLICK_JS, [arg, 0]))
                page.wait_for_timeout(2500)
            elif cmd == "hover":
                print(f"[hover {arg}]", page.evaluate(HOVER_JS, arg))
                page.wait_for_timeout(800)
            elif cmd == "rhover":
                try:
                    page.hover(arg, timeout=8000)
                    print(f"[rhover {arg}] ok")
                except Exception as e:
                    print(f"[rhover {arg}] ошибка: {e}")
                page.wait_for_timeout(900)
            elif cmd == "press":
                page.keyboard.press(arg)
                page.wait_for_timeout(600)
            elif cmd == "wait":
                page.wait_for_timeout(int(arg))
            elif cmd == "text":
                print("TEXT:", page.evaluate(TEXT_JS))
            elif cmd == "buttons":
                print("КНОПКИ:", page.evaluate(BUTTONS_JS))
            elif cmd == "dialogs":
                print(page.evaluate(DIALOG_JS))
            elif cmd == "menu":
                print(page.evaluate(MENU_JS))
            elif cmd == "net":
                seen = []
                for u in nets:
                    if arg and arg.lower() not in u.lower():
                        continue
                    if u not in seen:
                        seen.append(u)
                print("\n".join(seen[-40:]))
            elif cmd == "js":
                print("JS:", page.evaluate(arg))
            elif cmd == "shot":
                f = SHOTS / f"{arg}.png"
                page.screenshot(path=str(f))
                print("SHOT:", f)
            elif cmd.startswith("#"):
                continue
            else:
                print("неизвестная команда:", raw)
        print("ИТОГ URL:", page.url)
        br.close()


if __name__ == "__main__":
    main()
