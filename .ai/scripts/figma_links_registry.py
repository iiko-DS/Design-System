# Сборка реестра ссылок Figma из истории чатов Hermes.
#
# Зачем: API Figma читает любой файл по ключу, но перечислить файлы команды или папки
# не может (projects:read не выдаётся персональным токенам). Зато ключи оседают в истории
# переписок — из неё реестр и собирается.
#
# Запуск:  python figma_links_registry.py [выходной.md]
# По умолчанию пишет в <repo>/Design-System/.ai/figma-links.md

import collections
import io
import os
import re
import sqlite3
import urllib.parse

DB = os.path.join(os.environ["LOCALAPPDATA"], "hermes", "state.db")
OUT_DEFAULT = os.path.join(os.path.expanduser("~"), "GitHub", "iiko-DS", "Design-System",
                           ".ai", "figma-links.md")

PAT = re.compile(r"figma\.com/(?:design|file)/([A-Za-z0-9]{10,})(?:/([^\s?\"'\\)\]]+))?")


def kind(name: str) -> str:
    n = (name or "").lower()
    if "ds (new)" in n or "iiko web ds" in n and "old" not in n:
        return "ДС"
    if "old" in n and "ds" in n:
        return "ДС старая"
    if "kds" in n:
        return "KDS"
    if "icon" in n:
        return "Иконки"
    return "Продукт"


def collect() -> tuple[dict, dict]:
    con = sqlite3.connect(DB)
    rows = con.execute(
        """select m.session_id, s.title, m.content
           from messages m left join sessions s on s.id = m.session_id
           where m.content like '%figma.com/design/%'
              or m.content like '%figma.com/file/%'"""
    ).fetchall()
    con.close()

    files, sources = {}, collections.defaultdict(set)
    for _sid, title, content in rows:
        for m in PAT.finditer(content or ""):
            key = m.group(1)
            name = urllib.parse.unquote(m.group(2) or "").replace("-", " ").strip()
            if key not in files or (not files[key] and name):
                files[key] = name
            if title:
                sources[key].add(title)
    return files, sources


def render(files: dict, sources: dict) -> str:
    lines = [
        "# Все ссылки на проекты Figma", "",
        f"Собрано из истории сессий Hermes: {len(files)} файлов.", "",
        "**Как пользоваться:** ключ из ссылки — это вход в файл. По нему API отдаёт все страницы,",
        "кадры, слои, тексты и размеры, а также PNG любого узла.", "",
        "**Чего нет:** списка папок и файлов — Figma закрывает Projects-эндпоинт отдельным",
        "подтверждением, поэтому новые ссылки только добавлять сюда вручную.", "",
        "| # | Название | Тип | Ключ | Ссылка | Где упоминалась |",
        "|---|---|---|---|---|---|",
    ]
    i = 0
    for key, name in sorted(files.items(), key=lambda kv: (kv[1] or "яяя").lower()):
        i += 1
        lines.append(
            f"| {i} | {(name or '—')[:52]} | {kind(name)} | `{key}` | "
            f"https://www.figma.com/design/{key}/ | {'; '.join(sorted(sources[key]))[:48]} |"
        )
    return "\n".join(lines) + "\n"


def main() -> None:
    out = os.environ.get("FIGMA_LINKS_OUT", OUT_DEFAULT)
    files, sources = collect()
    io.open(out, "w", encoding="utf-8", newline="\n").write(render(files, sources))
    print(f"файлов: {len(files)} -> {out}")


if __name__ == "__main__":
    main()
