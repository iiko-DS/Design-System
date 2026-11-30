#!/usr/bin/env python3
"""Найти сохранённые Figma PAT и (по флагу) проверить их через /v1/me.

Зачем: токен истекает, а юзер уверен, что «недавно создавал и он лежит локально».
Прежде чем просить новый — прогнать этот скрипт.

Usage:
    python3 find_figma_token.py            # только поиск
    python3 find_figma_token.py --verify   # + проверка каждого кандидата

Печатает только маски (первые 8 и последние 4 символа) — полный токен в вывод не попадает.
"""
import argparse
import json
import os
import re
import sqlite3
import sys
import urllib.request

HOME = "/opt/data"
TOKEN_FILE = os.path.join(HOME, ".figma-token")
STATE_DB = os.path.join(HOME, "state.db")
PAT = re.compile(r"figd_[A-Za-z0-9_\-]{10,}")
SKIP_DIRS = {".git", "node_modules", ".venv", ".venv-ocr", ".venv-pdf", "cache",
             "sessions", "logs", "images", "backups", "__pycache__"}


def mask(tok: str) -> str:
    return tok[:8] + "…" + tok[-4:] if len(tok) > 14 else tok[:6] + "…"


def add(found: dict, tok: str, source: str, when: str = "") -> None:
    tok = tok.strip().strip('"').strip("'")
    if tok.startswith("figd_") and len(tok) >= 20:
        found.setdefault(tok, []).append((source, when))


def scan_file(found: dict, path: str) -> None:
    try:
        if os.path.getsize(path) > 2_000_000:
            return
        with open(path, "r", encoding="utf-8", errors="ignore") as fh:
            text = fh.read()
    except OSError:
        return
    for m in PAT.finditer(text):
        add(found, m.group(0), path)


def scan_db(found: dict) -> None:
    if not os.path.exists(STATE_DB):
        return
    try:
        con = sqlite3.connect(f"file:{STATE_DB}?mode=ro", uri=True, timeout=5)
        con.execute("PRAGMA busy_timeout=3000")
        rows = con.execute(
            """
            select datetime(timestamp,'unixepoch'), coalesce(content,''),
                   coalesce(tool_calls,''), coalesce(reasoning,'')
            from messages
            where content like '%figd_%' or tool_calls like '%figd_%' or reasoning like '%figd_%'
            order by timestamp desc limit 200
            """
        ).fetchall()
        for when, content, calls, reasoning in rows:
            for blob in (content, calls, reasoning):
                for m in PAT.finditer(blob):
                    add(found, m.group(0), "state.db:messages", when)
    except sqlite3.Error as exc:  # БД занята/нет схемы — не повод падать
        print(f"  ! state.db пропущен: {exc}", file=sys.stderr)


def scan_tree(found: dict) -> None:
    for root, dirs, files in os.walk(HOME):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS and not d.startswith(".venv")]
        for name in files:
            if name.endswith((".db", ".db-wal", ".db-shm", ".png", ".jpg", ".zip", ".pdf")):
                continue
            if "token" in name.lower() or name in (".env", "config.yaml") or name.endswith(".md"):
                scan_file(found, os.path.join(root, name))


def verify(tok: str) -> str:
    req = urllib.request.Request("https://api.figma.com/v1/me",
                                 headers={"X-Figma-Token": tok})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode())
            return f"OK  {data.get('email') or data.get('handle')}"
    except urllib.error.HTTPError as exc:
        body = exc.read().decode(errors="ignore")[:80]
        return f"HTTP {exc.code} {body}"
    except Exception as exc:  # сеть/таймаут
        return f"ERR {type(exc).__name__}: {exc}"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--verify", action="store_true", help="проверить кандидатов через /v1/me")
    args = ap.parse_args()

    found: dict[str, list[tuple[str, str]]] = {}

    if os.path.exists(TOKEN_FILE):
        scan_file(found, TOKEN_FILE)
    scan_file(found, os.path.join(HOME, ".env"))
    scan_db(found)
    scan_tree(found)

    if not found:
        print("Кандидатов нет. Токен придётся запросить у юзера (scope file_content:read, Expiration=No expiry).")
        return 1

    print(f"Найдено уникальных токенов: {len(found)}\n")
    for tok, sources in found.items():
        print(f"  {mask(tok)}  ({len(tok)} симв.)")
        for src, when in sources[:3]:
            print(f"      {src}{'  ' + when if when else ''}")
        if args.verify:
            print(f"      → {verify(tok)}")
        print()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
