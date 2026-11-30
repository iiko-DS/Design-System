"""Карта целой страницы Figma: фреймы по координатам канваса + тексты для классификации.

Зачем: ссылка `?node-id=...` часто ведёт на CANVAS-страницу, где десятки фреймов
называются ОДИНАКОВО («Настройки_...»). Имя ничего не говорит — классифицировать
надо по содержимому. Скрипт печатает фреймы в порядке раскладки дизайнера
(полоса по y, затем x) с размерами и первыми текстами.

Использование:
    python3 figma_page_map.py /tmp/f_node.json [node_id]

Где взять json:
    curl -s -H "X-Figma-Token: $(cat /opt/data/.figma-token)" \
      "https://api.figma.com/v1/files/<KEY>/nodes?ids=<PAGE_ID>&depth=10" -o /tmp/f_node.json

Дальше: выписать id интересных фреймов и рендерить по одному
(см. скилл figma-api: рендер больших фреймов медленный, батч обрывается).
"""
import json
import sys


def collect_texts(node, out, limit=200):
    if len(out) >= limit:
        return
    if node.get("type") == "TEXT" and node.get("characters"):
        out.append(node["characters"].strip())
    for child in node.get("children", []):
        collect_texts(child, out, limit)


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)

    path = sys.argv[1]
    want = sys.argv[2] if len(sys.argv) > 2 else None

    data = json.load(open(path))
    nodes = data.get("nodes", {})
    if not nodes:
        print("В файле нет ключа 'nodes' — это не ответ /nodes API")
        sys.exit(1)
    node = nodes[want]["document"] if want else list(nodes.values())[0]["document"]

    print(f"Страница: {node.get('name')} ({node.get('type')}), детей: {len(node.get('children', []))}\n")

    rows = []
    for child in node.get("children", []):
        if child.get("type") not in ("FRAME", "INSTANCE", "SECTION", "GROUP"):
            continue
        bb = child.get("absoluteBoundingBox") or {}
        texts = []
        collect_texts(child, texts, 120)
        rows.append((
            round(bb.get("y", 0)),
            round(bb.get("x", 0)),
            child["id"],
            child.get("type"),
            (child.get("name") or "")[:60],
            int(bb.get("width", 0)),
            int(bb.get("height", 0)),
            texts,
        ))

    # полоса по y (строки канваса), внутри полосы — слева направо
    rows.sort(key=lambda r: (r[0] // 100, r[1]))

    for y, x, node_id, typ, name, w, h, texts in rows:
        sample = " / ".join(texts[:10])[:200]
        print(f"y={y:>6} x={x:>6} {node_id:>12} {typ:<8} {w}x{h} | {name} | {sample}")


if __name__ == "__main__":
    main()
