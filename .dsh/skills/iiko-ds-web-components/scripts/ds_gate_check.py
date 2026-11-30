#!/usr/bin/env python3
"""Заслон перед изменением iiko-ds-web: требуем, чтобы в ТЕКУЩЕЙ сессии
а) был прочитан RULES.md (сигнатура текста),
б) (кроме публикации) юзер дал явное «ок».

Выход: 0 = можно действовать, 1 = нельзя (причина в stdout/stderr).
Не зависит от дисциплины агента — читает ТОЛЬКО state.db.

Режимы:
- обычный: проверяет и RULES, и явное «ок» юзера (для РЕДАКТИРОВАНИЯ/ГЕНЕРАЦИИ);
- ZASLON_PUBLISH_AUTO=1: пропускает проверку «ок» — публикация (§4 RULES) автомат,
  отдельное одобрение не требуется (юзер: «Публикация автоматом. Это не то место где нужно одобрение»).
"""
import os, sqlite3, re, sys

DB = "/opt/data/state.db"

# сигнатура текста RULES.md — из файла-источника (не хардкод вручную)
def rules_signature():
    try:
        t = open("/opt/data/iiko-ds-web/RULES.md", encoding="utf-8", errors="replace").read()
    except Exception:
        return ""
    m = re.search(r"СВОД ПРАВИЛ РАБОТЫ[^\n]*", t)
    return m.group(0).strip() if m else ""

# маркеры явного одобрения юзера (короткие, по-русски; "ок" отдельным токеном)
APPR = re.compile(r"(?i)(^|\b)(ок|окей|да|делай|го|go|начинаем|приступай|можно|согласен|одобряю)($|[.!]\b)")

def user_approval(user_messages):
    for msg in reversed(user_messages):
        txt = (msg or "").strip()
        if not txt:
            continue
        if len(txt) <= 30 and APPR.search(txt):
            return True
        if re.search(r"(?i)\b(делай|давай|можно|согласен|одобряю|начинаем)\b", txt):
            return True
        break
    return False

def main():
    sid = os.environ.get("HERMES_SESSION_ID", "").strip()
    if not sid:
        print("ZASLON: нет HERMES_SESSION_ID — не могу проверить сессию. Отказ.", file=sys.stderr)
        return 1

    sig = rules_signature()
    if not sig:
        print("ZASLON: не удалось прочитать RULES.md — пустая сигнатура. Отказ.", file=sys.stderr)
        return 1

    con = sqlite3.connect(DB)
    cur = con.cursor()
    try:
        rows = cur.execute(
            "SELECT role, content FROM messages WHERE session_id=? AND active=1 "
            "AND content IS NOT NULL AND content!='' ORDER BY id ASC",
            (sid,))
    except Exception as e:
        print("ZASLON: ошибка чтения messages: %s" % e, file=sys.stderr)
        return 1

    user_msgs, saw_rules = [], False
    for role, content in rows:
        if role == "user":
            user_msgs.append(content)
        if (role in ("assistant", "tool")) and sig and sig in content:
            saw_rules = True

    if not saw_rules:
        print("ZASLON: в этой сессии текст RULES.md не встречался — обновление запрещено.", file=sys.stderr)
        return 1

    # Публикация (§4 RULES) — автоматичный флоу, отдельное «ок» не требуется.
    # Одобрение-гейт применяется только к РЕДАКТИРОВАНИЮ/ГЕНЕРАЦИИ, не к выгрузке.
    if os.environ.get("ZASLON_PUBLISH_AUTO") == "1":
        print("ZASLON-OK: RULES прочитан (публикация — автомат по §4).")
        return 0

    if not user_approval(user_msgs):
        print("ZASLON: нет явного «ок» от юзера на это действие — обновление запрещено.", file=sys.stderr)
        return 1

    print("ZASLON-OK: RULES прочитан + явное ок получено.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
