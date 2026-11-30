#!/usr/bin/env python3
"""check_organism.py <имя> [репо] [архив.zip]
Разовый статический чек папки код-организма ДС (скилл ds-code-organisms):
файлы, js (node --check), svg (well-formed, заливка), css (скобки, переключатели),
demo (свои блок-классы определены в css, иконки на месте), архив == папка байт-в-байт.
Печатает OK/FAIL, exit 1 при FAIL. Запускать из терминала, после прогона файл удалять.
Пример: python3 check_organism.py header-content /opt/data/_pages-sim/DS ~/Хедер-контента-организм.zip"""
import os
import re
import sys
import hashlib
import shutil
import subprocess
import tempfile
import zipfile
import xml.etree.ElementTree as ET

name = sys.argv[1] if len(sys.argv) > 1 else 'header-content'
repo = sys.argv[2] if len(sys.argv) > 2 else '/opt/data/_pages-sim/DS'
zip_p = sys.argv[3] if len(sys.argv) > 3 else None
org = os.path.join(repo, 'organisms', name)
fails, oks = [], []


def check(cond, label, detail=''):
    (oks if cond else fails).append(label)
    print(('OK  ' if cond else 'FAIL') + ' ' + label + ((' :: ' + str(detail)) if detail else ''))


css_p = os.path.join(org, name + '.css')
js_p = os.path.join(org, name + '.js')
demo_p = os.path.join(org, 'demo.html')
rd_p = os.path.join(org, 'readme.md')
for p in (css_p, js_p, demo_p, rd_p):
    check(os.path.isfile(p), 'файл ' + os.path.basename(p))

if os.path.isfile(js_p):
    r = subprocess.run(['node', '--check', js_p], capture_output=True, text=True)
    check(r.returncode == 0, 'js: node --check', r.stderr.strip()[:150])

if os.path.isdir(org):
    for f in sorted(os.listdir(org)):
        if not f.endswith('.svg'):
            continue
        t = open(os.path.join(org, f), encoding='utf-8').read()
        try:
            ET.fromstring(t)
            ok, err = True, ''
        except Exception as e:
            ok, err = False, e
        check(ok, f'svg {f}: well-formed', err)
        check('fill=' in t, f'svg {f}: есть заливка')

if os.path.isfile(css_p):
    css = open(css_p, encoding='utf-8').read()
    check(css.count('{') == css.count('}'), 'css: скобки сбалансированы')
    toggles = sorted(set(re.findall(r'data-[\w-]+="off"', css)))
    check(bool(toggles), f'css: переключатели ({len(toggles)})', ','.join(toggles))

if os.path.isfile(demo_p) and os.path.isfile(css_p):
    demo = open(demo_p, encoding='utf-8').read()
    css = open(css_p, encoding='utf-8').read()
    classes = sorted(set(re.findall(r'\b([a-z][\w-]*__[\w-]+)', demo)))
    missing = [c for c in classes if not c.startswith('ds-') and not c.startswith('demo-') and ('.' + c) not in css]
    check(not missing, 'demo: свои блок-классы определены в css', ','.join(missing))
    icons = sorted(set(re.findall(r'data-[\w-]*-icon="([\w-]+)"', demo)))
    check(bool(icons), f'demo: иконок {len(icons)}', ','.join(icons))
    for n in icons:
        check(os.path.isfile(os.path.join(org, f'icon-{n}.svg')), f'иконка {n}.svg на месте')

if zip_p and os.path.isfile(zip_p) and os.path.isdir(org):
    zf = zipfile.ZipFile(zip_p)
    check(zf.testzip() is None, 'архив: целостность')
    exp = [name + '/' + f for f in sorted(os.listdir(org))]
    check(sorted(zf.namelist()) == exp, 'архив: состав = папка', sorted(zf.namelist()))
    tmp = tempfile.mkdtemp(prefix='hermes-verify-extract-')
    zf.extractall(tmp)
    bad = []
    for n in exp:
        a = hashlib.sha256(open(os.path.join(tmp, n), 'rb').read()).hexdigest()
        b = hashlib.sha256(open(os.path.join(org, os.path.basename(n)), 'rb').read()).hexdigest()
        if a != b:
            bad.append(n)
    shutil.rmtree(tmp)
    check(not bad, 'архив: файлы идентичны папке (sha256)', ','.join(bad))

print()
print(f'ИТОГО: OK {len(oks)}, FAIL {len(fails)}')
sys.exit(1 if fails else 0)
