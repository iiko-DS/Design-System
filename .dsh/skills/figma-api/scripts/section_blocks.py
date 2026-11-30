#!/usr/bin/env python3
"""Карта БЛОКОВ внутри секций Figma: id + подпись (из TEXT-детей) + размер.

Зачем: ссылки в задачах/доках должны вести на конкретный блок макета, а не на
большую секцию. В файле ДС блоки лежат как SECTION/FRAME -> FRAME-обёртка ->
блоки-фреймы, и node.name у блока бесполезен ("Frame 1000001840") — подпись
берётся из первого TEXT внутри.

Usage:
    python3 section_blocks.py <file_key> <node_id> [<node_id> ...]
    python3 section_blocks.py CJBjyS1OnRXqiOqaXYVCVd 63611:59291 62819:50410

Печатает:
    === 62819:50410 (секция)
       63620:120484  1063x504  Показать столбцы
    ...
    НЕТ УЗЛА: 63357:71265        <- nodes[<id>] = null => ссылка битая
    ПУСТОЙ:   61767:35497        <- узел есть, инстансов 0 => ссылка не на тот фрейм

Токен: /opt/data/.figma-token (или env FIGMA_TOKEN).
"""
import json
import os
import sys
import urllib.parse
import urllib.request

API = "https://api.figma.com/v1"
TOKEN_FILE = "/opt/data/.figma-token"
MAX_COUNTS = 200  # сколько блоков печатать с секции


def token() -> str:
    tok = (os.environ.get("FIGMA_TOKEN") or "").strip()
    if tok:
        return tok
    with open(TOKEN_FILE, encoding="utf-8") as fh:
        return fh.read().strip()


def get(url: str) -> dict:
    req = urllib.request.Request(url, headers={"X-Figma-Token": token()})
    with urllib.request.urlopen(req, timeout=240) as resp:
        return json.load(resp)


def first_texts(node, acc, limit=2, depth=0):
    """Первые TEXT-строки поддерева = подпись блока."""
    if len(acc) >= limit or depth > 8:
        return
    if node.get("type") == "TEXT" and node.get("characters"):
        acc.append(node["characters"].replace("\n", " ").strip()[:70])
    for child in node.get("children") or []:
        first_texts(child, acc, limit, depth + 1)


def count_instances(node, acc=None):
    acc = acc if acc is not None else [0]
    if node.get("type") == "INSTANCE":
        acc[0] += 1
    for child in node.get("children") or []:
        count_instances(child, acc)
    return acc[0]


def blocks_of(doc):
    """Блоки = FRAME-дети у FRAME-обёрток верхнего уровня."""
    out = []
    for child in doc.get("children") or []:
        if child.get("type") != "FRAME":
            continue
        for block in child.get("children") or []:
            if block.get("type") not in ("FRAME", "SECTION", "GROUP", "COMPONENT"):
                continue
            texts = []
            first_texts(block, texts)
            box = block.get("absoluteBoundingBox") or {}
            out.append(
                {
                    "id": block.get("id"),
                    "name": block.get("name"),
                    "w": round(box.get("width") or 0),
                    "h": round(box.get("height") or 0),
                    "caption": " | ".join(texts),
                    "instances": count_instances(block),
                }
            )
    return out


def main(argv):
    if len(argv) < 3:
        print(__doc__)
        return 1
    file_key, node_ids = argv[1], argv[2:]
    for node_id in node_ids:
        url = f"{API}/files/{file_key}/nodes?ids={urllib.parse.quote(node_id)}"
        try:
            data = get(url)
        except Exception as exc:  # noqa: BLE001
            print(f"=== {node_id}  ОШИБКА: {exc}")
            continue
        wrapper = (data.get("nodes") or {}).get(node_id)
        if not wrapper or not wrapper.get("document"):
            print(f"=== {node_id}  НЕТ УЗЛА (nodes[id] = null): ссылка битая")
            continue
        doc = wrapper["document"]
        blocks = blocks_of(doc)
        print(f"=== {node_id} | {doc.get('type')} | {doc.get('name')} | блоков: {len(blocks)}")
        for block in blocks[:MAX_COUNTS]:
            caption = block["caption"] or f"({block['name']})"
            flag = "  ПУСТОЙ" if block["instances"] == 0 else ""
            print(f"   {block['id']:>16}  {block['w']}x{block['h']}  {caption}{flag}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
