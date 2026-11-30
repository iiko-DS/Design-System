#!/usr/bin/env python3
"""Автопроверка сданного мобильного компонента ДС.

Что проверяет (только объективное, без вкусовщины):
  1. Зона правок: какие файлы изменены и не вышли ли за белый список.
  2. Числа вместо токенов: жёсткие px в CSS компонента (кроме разрешённых).
  3. Стенд: наличие вкладок, Desktop/Mobile, ARIA-табов.
  4. Доказательства: есть ли скриншоты вкладок в .ai/done/<KEY>/.
  5. Отчёт: есть ли .ai/done/<KEY>.md и упоминает ли он замеры.

Запуск:
  python check_component.py PB-8000 --component Slide-Toggle_DS
  python check_component.py PB-8000 PB-8002 PB-8004          # без --component = только общие проверки

Выход: таблица OK / ВНИМАНИЕ / ОШИБКА и код возврата 1, если есть ОШИБКА.
"""
import argparse
import os
import re
import subprocess
import sys

DEFAULT_REPO = os.path.expanduser(r"~/GitHub/iiko-DS/Design-System")

# Где компонент вообще имеет право меняться (белый список, маски путей)
ALLOWED = [
    r"^components-mobile/components/[^/]+_DS/",
    r"^components-mobile/modes\.css$",
    r"^components-mobile/components/index\.css$",
    r"^components-mobile/prototypes/",
    r"^components-web/components/[^/]+_DS/[a-z0-9-]+\.css$",  # токены компонента — можно
    r"^fixes\.md$",
]
# Что нельзя трогать никогда
FORBIDDEN = [
    r"^components-web/components/[^/]+_DS/demo\.html$",
    r"^components-web/tokens\.css$",
    r"^components-mobile/modetest",
]
# Разрешённые числовые значения (тач-зоны и т. п.)
ALLOWED_PX = {44, 48}


def sh(args, cwd):
    return subprocess.run(args, cwd=cwd, capture_output=True, text=True).stdout


def changed_files(repo, hours=6.0):
    """Изменённые файлы, которые правились за последние N часов (старый шум не мешает)."""
    import time

    out = subprocess.run(["git", "status", "--porcelain", "-z"], cwd=repo, capture_output=True, text=True).stdout
    files = []
    for entry in out.split("\0"):
        if not entry or len(entry) < 4:
            continue
        p = entry[3:].strip()
        if " -> " in p:
            p = p.split(" -> ")[-1]
        p = p.replace("\\", "/").strip('"').strip()
        if p.startswith(".ai/") or not p:
            continue
        full = os.path.join(repo, p)
        try:
            if os.path.isfile(full) and (time.time() - os.path.getmtime(full)) / 3600 > hours:
                continue
        except OSError:
            pass
        files.append(p)
    return files


def check_zone(files, component):
    problems = []
    for f in files:
        if component and component not in f and not f.startswith("fixes.md"):
            continue
        for pat in FORBIDDEN:
            if re.search(pat, f):
                problems.append(("ОШИБКА", f"запрещённый файл изменён: {f}"))
        if not any(re.search(p, f) for p in ALLOWED):
            problems.append(("ВНИМАНИЕ", f"правка вне белого списка: {f}"))
    return problems


def strip_css_comments(s):
    return re.sub(r"/\*.*?\*/", "", s, flags=re.S)


def check_px(repo, component_dirs):
    problems = []
    for d in component_dirs:
        folder = os.path.join(repo, d)
        if not os.path.isdir(folder):
            continue
        for fn in os.listdir(folder):
            if not fn.endswith(".css"):
                continue
            body = strip_css_comments(open(os.path.join(folder, fn), encoding="utf-8", errors="ignore").read())
            nums = [float(x) for x in re.findall(r"(?<![\w.-])(\d+(?:\.\d+)?)px", body)]
            bad = sorted({n for n in nums if n not in ALLOWED_PX and n > 1})
            if bad:
                problems.append(("ВНИМАНИЕ", f"{d}/{fn}: числа в px = {bad}"))
    return problems


def check_stand(repo, component):
    problems = []
    if not component:
        return problems
    p = os.path.join(repo, "components-mobile/components", component, "demo.html")
    if not os.path.isfile(p):
        return [("ОШИБКА", f"нет стенда {p}")]
    html = open(p, encoding="utf-8", errors="ignore").read()
    tabs = re.findall(r'role="tab"[^>]*>\s*([^<]{2,40})', html)
    tabs = [t.strip() for t in tabs if "<" not in t][:8]
    if not tabs:
        problems.append(("ОШИБКА", "в стенде нет вкладок (role=tab)"))
    else:
        problems.append(("OK", f"вкладки: {tabs}"))
    if not re.search(r"Desktop\s*/\s*Mobile", html):
        problems.append(("ОШИБКА", "нет вкладки Desktop / Mobile"))
    if "aria-selected" not in html:
        problems.append(("ВНИМАНИЕ", "нет aria-selected у табов"))
    if "Пометки для ревью" in html:
        n = html.count("Пометки для ревью")
        problems.append(("ВНИМАНИЕ", f"на стенде служебные пометки для ревью: {n} блок(ов)"))
    return problems


def check_evidence(repo, key, component):
    problems = []
    report = os.path.join(repo, ".ai/done", f"{key}.md")
    if not os.path.isfile(report):
        problems.append(("ОШИБКА", f"нет отчёта .ai/done/{key}.md"))
    else:
        body = open(report, encoding="utf-8", errors="ignore").read()
        problems.append(("OK", f"отчёт есть, {len(body)} симв."))
        if not re.search(r"[Зз]амер", body):
            problems.append(("ВНИМАНИЕ", "в отчёте нет слова «замер»"))
        if re.search(r"руками|вписаны вручную", body):
            problems.append(("ВНИМАНИЕ", "замеры могли быть вписаны руками"))
    shots = os.path.join(repo, ".ai/done", key)
    if os.path.isdir(shots):
        pngs = [f for f in os.listdir(shots) if f.lower().endswith((".png", ".jpg"))]
        problems.append(("OK" if len(pngs) >= 2 else "ВНИМАНИЕ", f"скриншоты вкладок: {len(pngs)} шт."))
    else:
        problems.append(("ВНИМАНИЕ", f"нет папки скриншотов .ai/done/{key}/"))
    return problems


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("keys", nargs="+")
    ap.add_argument("--component", default=None, help="папка компонента, напр. Slide-Toggle_DS")
    ap.add_argument("--repo", default=DEFAULT_REPO)
    a = ap.parse_args()

    files = changed_files(a.repo)
    print(f"Изменённые файлы (без .ai): {len(files)}")

    dirs = []
    if a.component:
        # px проверяем только в мобильном слое: в веб-CSS числа — норма
        dirs = [f"components-mobile/components/{a.component}"]

    rows = []
    rows += check_zone(files, a.component)
    rows += check_px(a.repo, dirs)
    rows += check_stand(a.repo, a.component)
    for k in a.keys:
        rows += check_evidence(a.repo, k, a.component)

    width = max((len(r[0]) for r in rows), default=8)
    errors = 0
    for level, msg in rows:
        if level == "ОШИБКА":
            errors += 1
        print(f"{level:<{width}} | {msg}")
    print(f"\nИтого: ошибок {errors}, проверок {len(rows)}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
