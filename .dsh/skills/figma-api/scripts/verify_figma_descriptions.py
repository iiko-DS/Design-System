#!/usr/bin/env python3
"""Проверка простановки Description в Figma: локальный JSON vs живой файл.

Запуск:
    python3 verify_figma_descriptions.py <FILE_KEY> <SET_NODE_ID> <descriptions.json>

Пример (ДС iiko, сет Button):
    python3 verify_figma_descriptions.py CJBjyS1OnRXqiOqaXYVCVd 17022:63091 \
        /opt/data/ds-button-variant-descriptions.json

descriptions.json = {"<имя варианта>": "<текст описания>"}.

Что печатает:
  - описание СЕТА как оно сейчас в Figma (его НЕ трогаем без команды юзера);
  - совпало 1:1 / расходится / вариант не найден в библиотеке;
  - ЧУЖИЕ (не наши) непустые описания на остальных вариантах сета — их не чистить самому.

Ключевые нюансы API (почему именно так):
  * `nodes` API поле `description` НЕ отдаёт — правда только в /component_sets и /components;
  * у элемента /components НЕТ `component_set_id`; сет определяется через
    containing_frame.containingStateGroup.nodeId.
"""
import json
import sys
import urllib.request

TOKEN_PATH = '/opt/data/.figma-token'


def api(url, token):
    req = urllib.request.Request(url, headers={'X-Figma-Token': token})
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)


def state_group_id(comp):
    frame = comp.get('containing_frame') or {}
    group = frame.get('containingStateGroup') or {}
    return group.get('nodeId')


def main():
    if len(sys.argv) != 4:
        print(__doc__)
        return 1
    key, set_id, path = sys.argv[1], sys.argv[2], sys.argv[3]
    token = open(TOKEN_PATH).read().strip()
    ours = json.load(open(path, encoding='utf-8'))

    sets = api(f'https://api.figma.com/v1/files/{key}/component_sets?page_size=500', token)
    for s in sets.get('meta', {}).get('component_sets', []):
        if s.get('node_id') == set_id:
            desc = (s.get('description') or '').strip()
            print(f'СЕТ {s.get("name")} {set_id}: ' + (repr(desc) if desc else 'описание ПУСТО'))

    comps = api(f'https://api.figma.com/v1/files/{key}/components?page_size=1000', token)
    live = {c['name']: (c.get('description') or '')
            for c in comps.get('meta', {}).get('components', [])
            if state_group_id(c) == set_id}

    match = [n for n, d in ours.items() if live.get(n, '').strip() == d.strip()]
    mismatch = [n for n, d in ours.items() if n in live and live[n].strip() != d.strip()]
    missing = [n for n in ours if n not in live]
    foreign = {n: d for n, d in live.items() if d.strip() and n not in ours}

    print(f'\nвариантов в сете: {len(live)} | наших описаний: {len(ours)}')
    print(f'совпало 1:1: {len(match)}')
    print(f'расходится: {len(mismatch)}')
    for n in mismatch[:10]:
        print(f'  ! {n}\n    в Figma: {live[n][:100]!r}\n    у нас:   {ours[n][:100]!r}')
    print(f'не найдено в библиотеке: {len(missing)} {missing[:5]}')
    print(f'\nчужие/старые описания на остальных вариантах: {len(foreign)}')
    for n, d in foreign.items():
        print(f'  - {n} => {d[:120]!r}')
    print('\nЧужое НЕ чистить самому — доложить юзеру и ждать команды.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
