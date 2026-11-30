#!/usr/bin/env python3
"""Fetch a wiki.iiko.ru (Confluence) page via REST and dump it as plain text.

Usage:
    python3 fetch_wiki_page.py <page_id> [output.txt]
    # default output: /tmp/wiki_<page_id>.txt

Requires env CONFLUENCE_TOKEN (Personal token).
Use when the MCP confluence_get_page output is too large / fails to persist.
"""
import html
import json
import os
import re
import sys
import urllib.request

BASE = "https://wiki.iiko.ru"


def main() -> None:
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    page_id = sys.argv[1].split("#")[0].rstrip("/").split("/")[-1].split("?")[0]
    out = sys.argv[2] if len(sys.argv) > 2 else f"/tmp/wiki_{page_id}.txt"

    token = os.environ.get("CONFLUENCE_TOKEN")
    if not token:
        sys.exit("CONFLUENCE_TOKEN is not set")

    url = f"{BASE}/rest/api/content/{page_id}?expand=body.storage,space,version"
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = json.load(resp)

    storage = data["body"]["storage"]["value"]
    text = re.sub(r"<br\s*/?>", "\n", storage)
    text = re.sub(r"</(p|li|tr|h1|h2|h3|h4|td|div|table)>", "\n", text)
    text = re.sub(r"<[^>]+>", " ", text)
    text = html.unescape(text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)

    with open(out, "w", encoding="utf-8") as f:
        f.write(text)
    print(f"title: {data.get('title')}")
    print(f"saved: {out} ({len(text)} chars)")


if __name__ == "__main__":
    main()
