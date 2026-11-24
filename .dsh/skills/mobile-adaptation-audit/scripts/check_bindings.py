#!/usr/bin/env python3
"""Аудит привязки вариантов компонента Figma к переменным (boundVariables).

    python3 check_bindings.py <file_key> <node_id> [export_variables.json]

node_id можно с дефисом, как в URL — заменится на двоеточие.
Печатает по каждому свойству: сколько вариантов привязано (BV), сколько стоят
сырыми числами (RAW) и какие именно значения; для текста отдельно
fontSize / lineHeight / letterSpacing / fontWeight / fontFamily.

export_variables.json — выгрузка плагина variables-export (объект с ключом
"variables": [{"id", "name", "values"}]) — тогда печатаются имена токенов,
иначе только VariableID.

Радиус проверяется по двум ключам: cornerRadius и rectangleCornerRadii —
Figma привязывает его то одним, то другим, одиночная проверка врёт.
"""
import json
import os
import sys
import urllib.request
from collections import Counter, defaultdict

PROPS = ('paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'itemSpacing')
TEXT_PROPS = ('fontSize', 'lineHeight', 'letterSpacing', 'fontWeight', 'fontFamily')
TOKEN = '/opt/data/.figma-token'


def get(path):
    req = urllib.request.Request(
        'https://api.figma.com/v1' + path,
        headers={'X-Figma-Token': open(TOKEN).read().strip()},
    )
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.load(r)


def ids_of(alias):
    if isinstance(alias, list):
        return [a.get('id') for a in alias if isinstance(a, dict)]
    if isinstance(alias, dict):
        return [alias.get('id')]
    return []


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 1
    key, node = sys.argv[1], sys.argv[2].replace('-', ':')
    doc = get(f'/files/{key}/nodes?ids={node}&depth=6')['nodes'][node]['document']

    names = {}
    if len(sys.argv) > 3 and os.path.exists(sys.argv[3]):
        for v in json.load(open(sys.argv[3]))['variables']:
            names[v['id']] = v['name']

    variants = doc.get('children') or []
    stats, raw, bound = Counter(), defaultdict(Counter), defaultdict(set)
    text_stats, text_raw = Counter(), defaultdict(Counter)

    def walk(n):
        if n.get('type') == 'TEXT':
            bv = n.get('boundVariables') or {}
            for p in TEXT_PROPS:
                if bv.get(p):
                    text_stats[p + ':BV'] += 1
                    bound[p].update(ids_of(bv[p]))
                else:
                    text_stats[p + ':RAW'] += 1
                    text_raw[p][n.get('style', {}).get(p)] += 1
        for c in n.get('children') or []:
            walk(c)

    for v in variants:
        bv = v.get('boundVariables') or {}
        for p in PROPS:
            if bv.get(p):
                stats[p + ':BV'] += 1
                bound[p].update(ids_of(bv[p]))
            else:
                stats[p + ':RAW'] += 1
                raw[p][v.get(p)] += 1
        radius = bv.get('cornerRadius') or bv.get('rectangleCornerRadii')
        if radius:
            stats['radius:BV'] += 1
            bound['radius'].update(ids_of(radius))
        else:
            stats['radius:RAW'] += 1
            raw['radius'][v.get('cornerRadius')] += 1
        walk(v)

    print(f"{doc.get('name')} — вариантов: {len(variants)}")
    for p in PROPS + ('radius',) + TEXT_PROPS:
        bv_n = text_stats[p + ':BV'] if p in TEXT_PROPS else stats[p + ':BV']
        raw_n = text_stats[p + ':RAW'] if p in TEXT_PROPS else stats[p + ':RAW']
        raws = text_raw[p] if p in TEXT_PROPS else raw[p]
        print(f"\n{p}: привязано {bv_n}, сырых {raw_n}")
        for vid in sorted(x for x in bound[p] if x):
            print(f"  -> {vid} {names.get(vid, '')}")
        if raws:
            print("  сырые значения:", dict(raws))
    return 0


if __name__ == '__main__':
    sys.exit(main())
