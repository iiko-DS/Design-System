#!/usr/bin/env python3
"""Инвентарь компонентов по узлам макета + проверка валидности node-id.

Использование:
    python3 node_component_inventory.py <file_key> 'id1,id2,...'

Для каждого узла печатает: имя, число инстансов, топ имён компонентов
(`INSTANCE.name` — это имя компонента, как его видит дизайнер), а для
несуществующих id — «НЕ НАЙДЕН (битая ссылка)».

Токен: /opt/data/.figma-token (заголовок X-Figma-Token, api.figma.com).
ВНИМАНИЕ: nodes API на несуществующий id НЕ падает, а возвращает nodes.<id> = null.
Именно так ловятся битые ссылки из задач/доков.
"""
import sys
import json
import time
import collections
import urllib.request
import urllib.parse

TOKEN_PATH = '/opt/data/.figma-token'
BATCH = 4  # мелкие батчи: невалидный id не ломает остальные


def token():
    with open(TOKEN_PATH, encoding='utf-8') as f:
        return f.read().strip()


def api(url):
    req = urllib.request.Request(url, headers={'X-Figma-Token': token()})
    with urllib.request.urlopen(req, timeout=240) as r:
        return json.load(r)


def walk_instances(node, counter):
    if node.get('type') == 'INSTANCE':
        counter[(node.get('name') or '?').strip()] += 1
    for child in node.get('children') or []:
        walk_instances(child, counter)


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    key, ids_arg = sys.argv[1], sys.argv[2]
    ids = [i.strip() for i in ids_arg.split(',') if i.strip()]

    dead, empty = [], []
    for i in range(0, len(ids), BATCH):
        batch = ids[i:i + BATCH]
        q = urllib.parse.quote(','.join(batch))
        data = api(f'https://api.figma.com/v1/files/{key}/nodes?ids={q}')
        for nid in batch:
            wrap = (data.get('nodes') or {}).get(nid)
            if not wrap or not wrap.get('document'):
                dead.append(nid)
                print(f'=== {nid}  НЕ НАЙДЕН (битая ссылка)')
                continue
            doc = wrap['document']
            counter = collections.Counter()
            walk_instances(doc, counter)
            total = sum(counter.values())
            print(f"=== {nid}  {doc.get('name')}  | инстансов: {total}")
            if not total:
                empty.append(nid)
                print('    (узел пустой: ни одного компонента внутри)')
            for name, cnt in counter.most_common(20):
                print(f'    {cnt:5d}  {name}')
        time.sleep(0.3)

    print('\nИТОГО: узлов', len(ids),
          '| битых', len(dead), dead,
          '| пустых', len(empty), empty)
    return 0


if __name__ == '__main__':
    sys.exit(main())
