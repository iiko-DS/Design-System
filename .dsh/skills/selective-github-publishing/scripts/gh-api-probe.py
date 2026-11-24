"""Проба состояния организации GitHub — только чтение, ничего не меняет.

Запуск:
    python gh-api-probe.py <org> [repo]

Токен берётся из системного хранилища git (Windows Credential Manager) и НИКОГДА не печатается.
Отвечает на вопросы: какие у участников базовые права, какие репозитории и их видимость, кто в организации
и у кого есть доступ к репозиторию.
"""
import json
import subprocess
import sys
import urllib.error
import urllib.request


def token():
    p = subprocess.run(
        ["git", "credential", "fill"],
        input="protocol=https\nhost=github.com\n\n",
        capture_output=True,
        text=True,
    )
    return next((l.split("=", 1)[1].strip() for l in p.stdout.splitlines()
                 if l.startswith("password=")), None)


TOK = token()
if not TOK:
    print("токен в хранилище git не найден — API недоступен, работать кликами в браузере")
    sys.exit(1)

HEADERS = {
    "Authorization": "Bearer " + TOK,
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
}


def api(path):
    req = urllib.request.Request("https://api.github.com" + path, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=40) as r:
            return json.load(r), r.headers.get("x-oauth-scopes")
    except urllib.error.HTTPError as e:
        return {"_error": e.code, "_body": e.read().decode("utf-8", "ignore")[:200]}, None


org = sys.argv[1] if len(sys.argv) > 1 else "iiko-DS"
repo = sys.argv[2] if len(sys.argv) > 2 else None

me, scopes = api("/user")
print("кто мы:", me.get("login") if isinstance(me, dict) else me, "| scope токена:", scopes)

info, _ = api("/orgs/" + org)
if isinstance(info, dict) and "_error" in info:
    print("организация не читается:", info)
else:
    print("организация: %s | план: %s | базовые права участников: %s | публичных репозиториев: %s" % (
        info.get("login"), (info.get("plan") or {}).get("name"),
        info.get("default_repository_permission"), info.get("public_repos")))

repos, _ = api("/orgs/%s/repos" % org)
if isinstance(repos, list):
    print("репозиториев:", len(repos))
    for r in sorted(repos, key=lambda x: x["name"]):
        perms = r.get("permissions", {})
        print("  %-22s приватный=%-5s размер=%7s КБ  admin=%s push=%s" % (
            r["name"], r["private"], r["size"], perms.get("admin"), perms.get("push")))
else:
    print("список репозиториев не получен:", repos)

members, _ = api("/orgs/%s/members" % org)
print("участники:", ", ".join(m["login"] for m in members) if isinstance(members, list) else members)

if repo:
    coll, _ = api("/repos/%s/%s/collaborators" % (org, repo))
    print("соавторы %s: %s" % (
        repo, ", ".join(c["login"] for c in coll) if isinstance(coll, list) else coll))
