#!/usr/bin/env python3
"""Проверка: все ds-* классы из HTML-прототипа существуют в CSS дизайн-системы iiko.

Использование:
    python3 check_ds_classes.py <prototype.html> [путь_к_ДС]

По умолчанию путь к ДС: /opt/data/iiko-ds-web (локальная копия; в ней может не хватать
новых файлов орг-версии, напр. fixes.css — это ок, скрипт проверяет классы компонентов).
Идея «не гадать»: каждый ds-* класс должен быть определён в CSS ДС; выдуманный класс —
сигнал остановиться и свериться со спекой. Классы БЕЗ префикса ds- считаются обвязкой
раскладки (допустимы) и не проверяются.
"""
import glob
import re
import sys


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    html_path = sys.argv[1]
    ds_root = sys.argv[2] if len(sys.argv) > 2 else '/opt/data/iiko-ds-web'

    css = ''
    for f in glob.glob(ds_root + '/**/*.css', recursive=True):
        try:
            css += open(f, encoding='utf-8', errors='replace').read()
        except Exception:
            pass
    if not css:
        print('ВНИМАНИЕ: не нашёл CSS в %s — проверь путь к ДС' % ds_root)
        sys.exit(3)

    html = open(html_path, encoding='utf-8').read()
    used = set()
    for m in re.finditer(r'class="([^"]+)"', html):
        for tok in m.group(1).split():
            if tok.startswith('ds-'):
                used.add(tok)

    missing = []
    for cls in sorted(used):
        base = cls.split('__')[0].split('--')[0]
        if base and base not in css:
            missing.append(cls)

    print('ds-классов использовано: %d' % len(used))
    if missing:
        print('НЕ НАЙДЕНЫ в CSS ДС (возможно выдуманы — свериться со спекой!):')
        for c in missing:
            print('  -', c)
        sys.exit(2)
    print('OK: все ds-* классы есть в CSS ДС.')


if __name__ == '__main__':
    main()
