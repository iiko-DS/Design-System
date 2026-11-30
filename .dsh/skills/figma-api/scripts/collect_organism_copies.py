#!/usr/bin/env python3
"""Собрать все копии семейства компонентов по файлу iiko DS и свести их в отчёт.

Usage:
    python3 collect_organism_copies.py <file_key> '<name_regex>' [outdir]

Пример (семейство «шапки контента» в Старой ДС):
    python3 collect_organism_copies.py KRCxUULPtxzYI9crY48EsI \
        'title\\+button|title actions table' /opt/data/figma-old

Что делает:
  1. GET /v1/files/{key}/components — все ОПУБЛИКОВАННЫЕ копии (name, node_id,
     containing_frame.pageName/pageId) → карта «раздел → копии» + name-map для
     резолва componentId в сводках.
  2. Фильтр имён по regex, дедуп по node_id.
  3. Батчи по 40 id: nodes?ids=...&depth=8 (~1.3 МБ на 40) — поддеревья копий.
  4. Парсинг: видимые TEXT (characters + fontSize) и INSTANCE (имя + имя
     компонента; '?<id>' = локальный НЕопубликованный — дочитать
     nodes?ids=<id> по этому же файлу).
  5. Пишет <outdir>/copies_summary.json + печатает компактную строку на копию.

Замечания: копии живут на СТРАНИЦАХ РАЗДЕЛОВ (опубликованные COMPONENT, не
инстансы библиотеки). Рендеры для глаза: images?ids=<..>&format=png&scale=2
(≤60 id за запрос). Токен: /opt/data/.figma-token
"""
import json
import os
import re
import sys
import urllib.request

API = 'https://api.figma.com/v1'


def fetch(url, token):
    req = urllib.request.Request(url, headers={'X-Figma-Token': token})
    return json.loads(urllib.request.urlopen(req).read())


def summarize(doc, name_of):
    texts, instances = [], []

    def walk(n):
        vis = n.get('visible') is not False
        if n['type'] == 'TEXT':
            st = n.get('style') or {}
            texts.append((n.get('characters', ''), st.get('fontSize'), vis))
        if n['type'] == 'INSTANCE':
            cid = n.get('componentId', '')
            instances.append((n['name'], name_of.get(cid, '?' + cid), vis))
        for ch in n.get('children', []):
            walk(ch)

    walk(doc)
    return texts, instances


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    key, pattern = sys.argv[1], sys.argv[2]
    outdir = sys.argv[3] if len(sys.argv) > 3 else '/opt/data/figma-collect'
    os.makedirs(outdir, exist_ok=True)
    token = open('/opt/data/.figma-token').read().strip()

    comps = fetch(f'{API}/files/{key}/components', token)['meta']['components']
    name_of = {c['node_id']: c['name'] for c in comps}
    page_of = {c['node_id']: ((c.get('containing_frame') or {}).get('pageName') or '?')
               for c in comps}

    rx = re.compile(pattern, re.I)
    ids, seen = [], set()
    for c in comps:
        if rx.search(c['name']) and c['node_id'] not in seen:
            seen.add(c['node_id'])
            ids.append(c['node_id'])
    print(f'components: {len(comps)} | matched: {len(ids)}')

    results = []
    for i in range(0, len(ids), 40):
        batch = ids[i:i + 40]
        d = fetch(f'{API}/files/{key}/nodes?ids={",".join(batch)}&depth=8', token)
        for nid, v in d['nodes'].items():
            doc = v.get('document')
            if not doc:
                continue
            texts, instances = summarize(doc, name_of)
            results.append({'id': nid, 'name': doc['name'], 'page': page_of.get(nid, '?'),
                            'texts': texts, 'instances': instances})
        print(f'  batch {i // 40}: {len(batch)} ids')

    json.dump(results, open(f'{outdir}/copies_summary.json', 'w'),
              ensure_ascii=False, indent=1)
    for r in results:
        vt = [t[0] for t in r['texts'] if t[2] and t[0].strip()]
        print(f"[{r['page']}] {r['name']} ({r['id']}) | " + ' / '.join(vt[:6]))


if __name__ == '__main__':
    main()
