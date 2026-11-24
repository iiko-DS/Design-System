#!/usr/bin/env python3
"""Проверка относительных ссылок в markdown-документах репозитория.

Запуск:  python check-doc-links.py [папка]        (по умолчанию — текущая)

Зачем: переименование папок или разделов («02-rules» -> «03-rules») ломает относительные
ссылки между документами молча — страница открывается, а ссылка ведёт в никуда. Скрипт
обходит все .md, разрешает каждую относительную ссылку от файла, где она лежит, и печатает,
сколько ссылок проверено и какие битые. Работает только со стандартной библиотекой.

Только чтение, ничего не меняет. Код возврата 1, если есть битые ссылки — можно ставить в проверку.
"""
import os
import re
import sys

LINK = re.compile(r"\]\(([^)]+)\)")
SKIP_PREFIXES = ("http://", "https://", "#", "mailto:", "tel:")


def main():
    root = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
    if not os.path.isdir(root):
        print("не папка: %s" % root)
        return 2

    checked = 0
    missing = []
    for dirpath, _dirnames, filenames in os.walk(root):
        if ".git" in dirpath.split(os.sep):
            continue
        for fn in filenames:
            if not fn.endswith(".md"):
                continue
            path = os.path.join(dirpath, fn)
            with open(path, encoding="utf-8") as fh:
                text = fh.read()
            for target in LINK.findall(text):
                if target.startswith(SKIP_PREFIXES):
                    continue
                target = target.split("#")[0].strip().strip("<>")
                if not target:
                    continue
                checked += 1
                full = os.path.normpath(os.path.join(dirpath, target))
                if not os.path.exists(full):
                    missing.append((os.path.relpath(path, root), target))

    print("проверено относительных ссылок: %d" % checked)
    if missing:
        print("битые ссылки (%d):" % len(missing))
        for src, tgt in missing:
            print("  %s -> %s" % (src, tgt))
        return 1
    print("битых ссылок нет")
    return 0


if __name__ == "__main__":
    sys.exit(main())
