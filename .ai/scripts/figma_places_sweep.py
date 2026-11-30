#!/usr/bin/env python
"""Широкий обход реестра макетов Figma: где вообще встречается компонент.

Зачем: «в макетах нет» после 3-4 страниц — брак. Норма — перебрать все файлы реестра
`.ai/figma-links.md`, найти 5-8 разных мест и только потом говорить о нехватке.

Запуск:
    python figma_places_sweep.py radio [--key-word переключатель] [--depth 30] [--max-files N]

Что делает:
 1. берёт все ключи файлов из `.ai/figma-links.md`;
 2. по каждому файлу `?depth=1` — список страниц;
 3. фильтрует страницы по имени (настрой/форм/карточк/диалог/редактор/создан/тип/печат/права/...);
 4. каждую страницу читает `nodes?ids=<page>&depth=30` и ищет узлы, в имени которых есть ключевые слова;
 5. печатает по находке: имя узла + цепочку родителей (3 уровня) + сколько всего совпадений.

Стоимость: продуктовые страницы 4-20 тыс. узлов, ~5-30 с на страницу; файлов в реестре ~92.
Скрипт печатает прогресс построчно — гонять в фоне (`notify=true`) и читать лог.

Питфолы, проверенные на практике:
 - `depth` меньше 10 даёт ЛОЖНЫЙ ноль: инстансы лежат глубоко внутри организмов. Брать 30.
 - ноль по одному имени ничего не значит: у одного и того же выбора в разных файлах имена
   `Radio button`, `Checkbox`, `Selection controls`; ключевых слов давать 2-3.
 - страница `0:1` — служебная («Отчёты»/«Персонал» корень), пропускается.
 - файл может быть недоступен токену (403/404) — печатается и пропускается, не валит прогон.
"""
import argparse
import json
import os
import re
import time
import urllib.request

LINKS = os.path.join(os.path.expanduser("~"), "GitHub", "iiko-DS", "Design-System", ".ai", "figma-links.md")
TOKEN_CANDIDATES = ["~/figma-token.txt", "~/.figma-token.txt", "~/.iiko_figma_pat"]
CAND_PAGE = re.compile(
    r"настрой|форм|карточк|диалог|редактор|создан|тип|печат|права|доступ|смен|тариф|услуг|сотрудник|роль", re.I
)


def token():
    for c in TOKEN_CANDIDATES:
        p = os.path.expanduser(c)
        if os.path.exists(p):
            return open(p, encoding="utf-8").read().strip()
    raise SystemExit("Figma PAT не найден: проверь ~/figma-token.txt, ~/.figma-token.txt, ~/.iiko_figma_pat")


TOK = None


def api(path, timeout=300):
    req = urllib.request.Request("https://api.figma.com/v1" + path, headers={"X-Figma-Token": TOK})
    return json.load(urllib.request.urlopen(req, timeout=timeout))


def registry():
    txt = open(LINKS, encoding="utf-8").read()
    keys = []
    for m in re.finditer(r"https://www\.figma\.com/(?:design|file)/([A-Za-z0-9]+)", txt):
        if m.group(1) not in keys:
            keys.append(m.group(1))
    return keys


def scan_page(key, page_id, words):
    d = api(f"/files/{key}/nodes?ids={page_id}&depth=30")
    root = d["nodes"][page_id]["document"]
    hits, total = [], 0

    def walk(n, path):
        nonlocal total
        total += 1
        name = n.get("name") or ""
        low = name.lower()
        if any(w in low for w in words):
            hits.append((name, " > ".join(path[-3:])))
        for c in n.get("children", []):
            walk(c, path + [name])

    walk(root, [])
    return total, hits


def main():
    global TOK
    ap = argparse.ArgumentParser()
    ap.add_argument("keyword", help="первое ключевое слово, например radio")
    ap.add_argument("--key-word", action="append", default=[], help="дополнительные синонимы")
    ap.add_argument("--max-files", type=int, default=0)
    ap.add_argument("--stop-at", type=int, default=8, help="сколько страниц с находками достаточно")
    a = ap.parse_args()
    TOK = token()
    words = [a.keyword.lower()] + [w.lower() for w in a.key_word]

    keys = registry()
    if a.max_files:
        keys = keys[: a.max_files]
    print(f"файлов в реестре: {len(keys)}; ищу {words}", flush=True)

    found, scanned, t0 = [], 0, time.time()
    for key in keys:
        try:
            meta = api(f"/files/{key}?depth=1", timeout=120)
        except Exception as e:
            print(f"  {key}: недоступен ({str(e)[:40]})", flush=True)
            continue
        name = meta.get("name", "?")
        pages = [(p["name"], p["id"]) for p in meta.get("document", {}).get("children", [])]
        cand = [p for p in pages if CAND_PAGE.search(p[0])]
        print(f"\n=== {name[:44]} ({key}): страниц {len(pages)}, кандидатов {len(cand)}", flush=True)
        for pname, pid in cand:
            if pid == "0:1":
                continue
            try:
                total, hits = scan_page(key, pid, words)
            except Exception as e:
                print(f"   ! {pname[:40]}: {str(e)[:40]}", flush=True)
                continue
            scanned += 1
            if hits:
                uniq = {}
                for nm, path in hits:
                    uniq.setdefault(path[:70], (nm, path))
                print(f"   ✔ {pname[:40]}: узлов {total}, совпадений {len(hits)}", flush=True)
                for nm, path in list(uniq.values())[:6]:
                    print(f"       {nm[:26]:<26} ← {path[:80]}", flush=True)
                found.append((name, pname, len(hits)))
            else:
                print(f"   · {pname[:40]}: узлов {total}, 0", flush=True)
        if len(found) >= a.stop_at:
            print("\nмест достаточно, останавливаюсь", flush=True)
            break
    print(f"\nИТОГО: страниц {scanned}, страниц с находками {len(found)}, {time.time() - t0:.0f}s", flush=True)


if __name__ == "__main__":
    main()
