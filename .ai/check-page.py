#!/usr/bin/env python3
"""Проверка страницы гайда по нашим правилам (RULES.md, раздел 13).

Запуск:
    python .ai/check-page.py components-web/components/Checkbox_DS/preview.html --stem Чекбокс
    python .ai/check-page.py components-web/components/Button_DS/preview.html --stem Кнопк

--stem — начало слова, с которого должны начинаться названия примеров (необязательно).
Печатает PASS/FAIL по каждому правилу. Только чтение.
"""
import io
import os
import re
import sys
import difflib

OK, FAIL = "PASS", "FAIL"


def strip_noise(s):
    """Убрать скрипты, стили, комментарии и теги — остаётся видимый текст."""
    s = re.sub(r"<script[\s\S]*?</script>", " ", s)
    s = re.sub(r"<style[\s\S]*?</style>", " ", s)
    s = re.sub(r"<!--[\s\S]*?-->", " ", s)
    s = re.sub(r"<[^>]+>", "\n", s)
    return s


def main(path, stem=""):
    if not os.path.exists(path):
        print("нет файла:", path)
        return 2
    raw = io.open(path, encoding="utf-8").read()
    text = strip_noise(raw)

    res = []

    def add(name, ok, detail=""):
        res.append((name, ok, detail))

    def text_hits(pattern, limit=5):
        out = []
        for i, l in enumerate(text.splitlines(), 1):
            if re.search(pattern, l, re.I):
                out.append(" ".join(l.split())[:120])
        return out[:limit]

    add("даты «Обновлён» нет", "Обновлён" not in raw and "Обновлен" not in raw)

    ru_terms = text_hits(r"\b(зазор|гап|паддинг|паддинга|паддингом)\b")
    add("нет «зазор / гап / паддинг»", not ru_terms, "; ".join(ru_terms))

    banned = []
    for anchor in ("anatomy", "variants", "mobile"):
        if re.search(r'id="%s"' % anchor, raw):
            banned.append("#" + anchor)
    for title in ("Анатомия", "Варианты и размеры", "Варианты и состояния", "Мобильное поведение"):
        if re.search(r"<h2[^>]*>\s*" + title, raw):
            banned.append(title)
    add("нет анатомии / вариантов / мобильного", not banned, ", ".join(banned))

    add("нет картинок и выдержек", "<figure" not in raw and 'src="refs/' not in raw
        and not re.search(r'<img [^>]*src="(?!\.\./)[^"]*\.(png|jpg|svg)"', raw))

    ext = text_hits(r"\bHSE\b|\b\d{3,6}:\d{3,6}\b|узел\s+\d")
    add("в тексте нет ссылок на внешние ДС и узлы Figma", not ext, "; ".join(ext))

    groups = len(re.findall(r'class="g-nav__h2"', raw))
    add("меню из двух групп", groups == 2, f"g-nav__h2 = {groups}")

    subs = len(re.findall(r'class="g-nav__sub"', raw))
    sections = len(re.findall(r'<h2 class="g-sect-title"', raw))
    examples = len(re.findall(r'<h3[^>]*id="ex-', raw))
    expect = (sections - 1) + examples  # «Примеры в интерфейсе» — заголовок группы, не подпункт
    add("подпунктов = разделы(-группа) + примеры", subs == expect,
        f"подпунктов {subs}, ожидалось {expect} (разделов {sections}, примеров {examples})")

    titles = [t.strip() for t in re.findall(r'<h3[^>]*id="ex-[^"]*"[^>]*>([^<]+)', raw)]
    if stem:
        bad = [t for t in titles if not t.lower().startswith(stem.lower())]
        add(f"названия примеров начинаются с «{stem}…»", not bad, ", ".join(bad))

        stems = [t for t in titles if t.lower().startswith(stem.lower())]
        tails = [t[len(stem):].strip(" :,—-").lower() for t in stems]
        dup = []
        for i in range(len(tails)):
            for j in range(i + 1, len(tails)):
                r = difflib.SequenceMatcher(None, tails[i], tails[j]).ratio()
                if r > 0.95:
                    dup.append(f"«{stems[i]}» ≈ «{stems[j]}»")
        add("названия примеров различаются (дубль решает поведение, не название)", not dup, "; ".join(dup))

    bad_tables = []
    for m in re.finditer(r"<table([^>]*)>", raw):
        if "pg-tokens" not in m.group(1):
            bad_tables.append(m.group(1).strip()[:60] or "<table без класса>")
    add("все таблицы — pg-tokens", not bad_tables, "; ".join(bad_tables[:4]))

    heavy = re.findall(r"font-weight:\s*(600|700|bold)", raw)
    add("веса шрифтов не 600/700", not heavy, ", ".join(heavy[:4]))

    # числа без единиц — только в видимом тексте правил (до раздела примеров)
    rules_text = text.split("Примеры в интерфейсе")[0]
    no_px = []
    for line in rules_text.splitlines():
        line = " ".join(line.split())
        if len(line) < 12:
            continue
        for m in re.finditer(r"(?<![\d\w.,])(\d{1,3})(?![\d\w])(?!\s*(px|×|%|с|6|k))", line):
            tail = line[m.end():m.end() + 4]
            if re.match(r"\s*(px|×|%|с)", tail):
                continue
            no_px.append(line[:110])
            break
    add("в правилах у чисел есть px", not no_px, " | ".join(no_px[:4]))


    counts = []
    for line in re.split(r"\n", text):
        line = " ".join(line.split())
        m = re.search(r"\b(один|одно|два|две|три|четыре|пять|шесть|семь|восемь|девять|десять|\d{1,2})\s+"
                      r"(мест|места|пример|примера|примеров|блок|блока|блоков)\b", line, re.I)
        if m:
            counts.append(line[:110])
    add("нет чисел про примеры и места", not counts, " | ".join(counts[:3]))


    rows = [len(re.findall(r"<tr", b)) for b in re.findall(r"<tbody[^>]*>([\s\S]*?)</tbody>", text)]
    add("таблицы не больше 4 строк", all(r <= 4 for r in rows), str(rows))

    fails = sum(1 for _, ok, _ in res if not ok)
    print(f"\nПроверка: {path}")
    print(f"разделов {sections}, примеров {examples}, подпунктов {subs}\n")
    for name, ok, detail in res:
        print(f"[{OK if ok else FAIL}] {name}")
        if not ok and detail:
            print(f"        {detail}")
    print(f"\nИтого: {len(res) - fails} PASS, {fails} FAIL")
    return 0 if fails == 0 else 1


if __name__ == "__main__":
    args = sys.argv[1:]
    if not args:
        print(__doc__)
        sys.exit(2)
    p = args[0]
    st = ""
    if "--stem" in args:
        st = args[args.index("--stem") + 1]
    sys.exit(main(p, st))
