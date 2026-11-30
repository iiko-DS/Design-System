#!/usr/bin/env python3
"""Сводный анализ узла/страницы Figma из JSON-дампа API.

Использование:
  python3 analyze_figma_node.py <node_json_path> [node_id]

- Ответ `/v1/files/{key}/nodes?ids=...` (ключ "nodes"): берёт node_id
  (дефис -> двоеточие) или первый узел.
- Полный файл `/v1/files/{key}`: берёт document целиком.

Выводит: имя/тип/размер, статистику типов узлов, уникальные текстовые
стили (шрифт/кегль/вес/цвет), частоту цветов (hex), инстансы/компоненты,
использование styleId. Для больших страниц (CANVAS) — компактная сводка,
а не дерево.
"""
import collections
import json
import sys


def hexcolor(c):
    if not c:
        return None
    r = round(c.get('r', 0) * 255)
    g = round(c.get('g', 0) * 255)
    b = round(c.get('b', 0) * 255)
    a = c.get('a', 1)
    return f'#{r:02X}{g:02X}{b:02X}' + ('' if a >= 0.999 else f' @{round(a * 100)}%')


def solid_fills(node):
    out = []
    for f in node.get('fills', []) or []:
        if f.get('visible') is False:
            continue
        out.append(hexcolor(f.get('color')) if f.get('type') == 'SOLID' else f.get('type'))
    return out


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    path = sys.argv[1]
    want = sys.argv[2].replace('-', ':') if len(sys.argv) > 2 else None
    d = json.load(open(path))
    if 'nodes' in d:  # ответ nodes?ids=
        nodes = d['nodes']
        picked = nodes.get(want) if want else next(iter(nodes.values()))
        if picked is None:
            print('узел не найден. доступны:', list(nodes.keys())[:10])
            sys.exit(1)
        doc = picked.get('document', picked)
    else:  # полный файл
        doc = d.get('document', d)

    bb = doc.get('absoluteBoundingBox', {})
    print(f"=== {doc.get('type')} «{doc.get('name')}» id={doc.get('id')} "
          f"{bb.get('width')}x{bb.get('height')} ===")
    print('fills:', solid_fills(doc))

    counter = collections.Counter()
    texts = set()
    instances = set()
    used_styles = collections.Counter()
    colors = collections.Counter()

    def walk(node):
        t = node.get('type')
        counter[t] += 1
        if node.get('fillStyleId'):
            used_styles['fill:' + node['fillStyleId']] += 1
        if node.get('textStyleId'):
            used_styles['text:' + node['textStyleId']] += 1
        for f in node.get('fills', []) or []:
            if f.get('visible') is False or f.get('type') != 'SOLID':
                continue
            colors[hexcolor(f.get('color'))] += 1
        if t == 'TEXT':
            st = node.get('style', {})
            texts.add((st.get('fontFamily'), st.get('fontSize'),
                       st.get('fontWeight'), hexcolor(st.get('color'))))
        if node.get('componentId'):
            instances.add(node['componentId'])
        if t in ('COMPONENT', 'COMPONENT_SET'):
            instances.add('COMPONENT:' + node.get('name'))
        for ch in node.get('children', []) or []:
            walk(ch)

    walk(doc)
    print(f"\nвсего узлов: {sum(counter.values())}")
    print('по типам:', dict(counter.most_common()))
    print('\nуникальные текстовые стили:')
    for ff, fs, fw, col in sorted(texts):
        print(f'  {ff} {fs}px w{fw} {col}')
    print('\nцвета (топ-15):')
    for col, c in colors.most_common(15):
        print(f'  {col}: {c}')
    print(f'\nинстансы/компоненты (уникальных {len(instances)}):')
    for i in sorted(instances)[:25]:
        print('  ', i)
    print('\nиспользуемые styleId (топ-10):')
    for sid, c in used_styles.most_common(10):
        print(f'  {sid}: {c}')


if __name__ == '__main__':
    main()
