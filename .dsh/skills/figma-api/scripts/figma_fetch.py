#!/usr/bin/env python3
"""Скачивает ответы Figma REST API в /tmp/f_*.json.

Использование:
  python3 figma_fetch.py <file_key> [node_id]

Файлы: f_me.json, f_meta.json (depth=1), f_comments.json, f_components.json,
       f_styles.json, f_vars.json, и f_node.json (если указан node_id;
       дефис в id заменяется на двоеточие: 54367-2214 -> 54367:2214).
Токен: /opt/data/.figma-token (одна строка).
"""
import os
import subprocess
import sys

TOKEN = open('/opt/data/.figma-token').read().strip()
BASE = 'https://api.figma.com/v1'


def fetch(url, out):
    r = subprocess.run(
        ['curl', '-s', '-o', out, '-w', '%{http_code}', url,
         '-H', f'X-Figma-Token: {TOKEN}'],
        capture_output=True, text=True)
    size = os.path.getsize(out) if os.path.exists(out) else 0
    print(f'{os.path.basename(out):18s} HTTP {r.stdout}  {size} bytes')


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    key = sys.argv[1]
    node = sys.argv[2] if len(sys.argv) > 2 else None
    fetch(f'{BASE}/me', '/tmp/f_me.json')
    fetch(f'{BASE}/files/{key}?depth=1', '/tmp/f_meta.json')
    fetch(f'{BASE}/files/{key}/comments', '/tmp/f_comments.json')
    fetch(f'{BASE}/files/{key}/components', '/tmp/f_components.json')
    fetch(f'{BASE}/files/{key}/styles', '/tmp/f_styles.json')
    fetch(f'{BASE}/files/{key}/variables', '/tmp/f_vars.json')
    if node:
        nid = node.replace('-', ':')
        fetch(f'{BASE}/files/{key}/nodes?ids={nid}', '/tmp/f_node.json')


if __name__ == '__main__':
    main()
