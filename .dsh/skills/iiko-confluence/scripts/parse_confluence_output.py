#!/usr/bin/env python3
"""Parse persisted MCP `confluence_get_page` output -> markdown + heading map.

When a Confluence page is large, the MCP tool result is persisted to
/tmp/hermes-results/call_*.txt. Structure is:
    {"result": "<json string>"}  ->  {"metadata": {..., "content": {"value": "<md>"}}}

The page markdown lives at metadata.content.value (NOT a top-level "content"
key) — a naive first parse returns an empty string.

Usage:
    python parse_confluence_output.py /tmp/hermes-results/call_XX.txt [out.md]
"""
import io
import json
import sys


def main() -> None:
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    src = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else "/tmp/confluence_page.md"

    raw = io.open(src, "r", encoding="utf-8").read()
    inner = json.loads(json.loads(raw)["result"])
    meta = inner.get("metadata", {})

    content = meta.get("content") or inner.get("content") or {}
    if isinstance(content, dict):
        md = content.get("value", "")
    else:
        md = str(content)

    io.open(out, "w", encoding="utf-8").write(md)

    print("title:", meta.get("title"))
    print("space:", (meta.get("space") or {}).get("key"), "| updated:", meta.get("updated"))
    print("saved:", out, "| markdown len:", len(md))
    print("--- attachments (id | title | size) ---")
    for a in meta.get("attachments", []):
        print(a.get("id"), "|", a.get("title"), "|", a.get("file_size"), "bytes")
    print("--- headings (line: text) ---")
    for i, line in enumerate(md.split("\n"), 1):
        s = line.strip()
        if s.startswith("#"):
            print(f"{i}: {s[:120]}")


if __name__ == "__main__":
    main()
