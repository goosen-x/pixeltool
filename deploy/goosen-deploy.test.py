#!/usr/bin/env python3
"""Проверка deploy/goosen-deploy.sh на поддельных docker и GitHub: python3 deploy/goosen-deploy.test.py

Запускать после каждой правки скрипта, до того как ставить его на сервер. Настоящий docker и сеть не нужны.
"""
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

SCRIPT = pathlib.Path(__file__).with_name("goosen-deploy.sh").read_text()
H = pathlib.Path(tempfile.mkdtemp(prefix="pt-gate-"))
REPO = "goosen-x/pixeltool"
OLD, NEW, DEV = "1" * 40, "a" * 40, "b" * 40
DIGEST = {OLD: "1" * 64, NEW: "a" * 64, DEV: "b" * 64}
SECRET = "пароль-из-журнала-сайта"

CURL = r'''#!/usr/bin/env python3
import json, os, re, sys
H = os.environ["HARNESS"]; a = sys.argv[1:]; u = next(x for x in a if x.startswith("http"))
m = re.match(r"http://127\.0\.0\.1:(\d+)(/.*)$", u)
if m:
    st = json.load(open(H + "/state.json"))
    c = next((c for c in st.values() if c["run"] and c["port"] == m[1]), None)
    if not c or c["bad"] == "dead":
        print("000" if "-w" in a else "", end=""); sys.exit(7)
    if m[2] == "/api/health":
        print(json.dumps({"ok": True, "db": "ok", "release": "0" * 40 if c["bad"] == "release" else c["release"]}, separators=(",", ":"))); sys.exit()
    print(500 if c["bad"] == m[2] else 200, end=""); sys.exit()
open(H + "/github.log", "a").write(u + "\n")
assert "-K" in a and "ghs_" not in " ".join(a), "токен виден в списке процессов"
assert "Bearer ghs_" in sys.stdin.read()
d = json.load(open(H + "/gh.json")); path = u.split("/repos/goosen-x/pixeltool/")[1]
if path not in d: sys.exit(22)
print(json.dumps(d[path]))
'''
DOCKER = r'''#!/usr/bin/env python3
# контейнеры лежат в state.json: порт, версия, образ, метка, сеть, ограничения
import json, os, sys
H = os.environ["HARNESS"]; F = H + "/state.json"; st = json.load(open(F)); a = sys.argv[1:]
open(H + "/docker.log", "a").write(" ".join(a) + "\n")
def save(): json.dump(st, open(F, "w"))
def opt(name): return a[a.index(name) + 1] if name in a else ""
if a[0] == "run":
    n = opt("--name")
    if n in st: sys.exit(125)
    where, _, bad = os.environ.get("BAD", "").partition("=")
    mine = where == "candidate" and n.endswith("candidate") or where == "switch" and not n.endswith("candidate")
    st[n] = {"run": True, "port": opt("-p").split(":")[1], "release": opt("-e").split("=")[1], "image": a[-1], "bad": bad if mine else "",
             "label": opt("--label"), "net": opt("--network"), "vars": opt("--env-file"), "args": " ".join(a)}
    save()
elif a[:2] == ["container", "inspect"]: sys.exit(a[2] not in st)
elif a[0] == "rm":
    ok = st.pop(a[-1], None); save(); sys.exit(not ok)
elif a[0] == "stop":
    if a[1] not in st: sys.exit(1)
    st[a[1]]["run"] = False; save()
elif a[0] == "start":
    if a[1] == "pixeltool-preview-db": sys.exit("DBDOWN" in os.environ)
    st[a[1]]["run"] = True; save()
elif a[0] == "rename":
    if a[2] in st or a[1] not in st: sys.exit(1)
    st[a[2]] = st.pop(a[1]); save()
elif a[0] == "login": sys.stdin.read(); sys.exit("NOLOGIN" in os.environ)
elif a[0] == "pull": sys.exit("NOPULL" in os.environ)
elif a[0] == "logs": print("ошибка запуска, ''' + SECRET + r'''")
elif a[0] == "cp":
    if "NOCP" in os.environ: sys.exit(1)
    open(a[-1] + "/new.js", "w").write("x")
'''

fails = 0


def ok(name, cond, info=""):
    global fails
    fails += not cond
    print("ok  " if cond else "СБОЙ", name, "" if cond else info)


def reset():
    for x in H.iterdir():
        shutil.rmtree(x) if x.is_dir() else x.unlink()
    (H / "bin").mkdir()
    for name, text in (("curl", CURL), ("docker", DOCKER), ("sleep", "#!/bin/sh\n")):
        (H / "bin" / name).write_text(text)
        (H / "bin" / name).chmod(0o755)
    (H / "site/ci").mkdir(parents=True)
    (H / "site/static-cache/_next/static").mkdir(parents=True)
    (H / "preview").mkdir()
    s = SCRIPT.replace("HOME_DIR=/root/pixeltool\n", f"HOME_DIR={H}/site\n").replace("PREVIEW_DIR=/root/pixeltool-preview\n", f"PREVIEW_DIR={H}/preview\n")
    assert s.count(str(H)) == 2 and "SECONDS + 60" in s
    (H / "deploy.sh").write_text(s.replace("SECONDS + 60", "SECONDS + 1"))
    put({"pixeltool": old()})


def old(port="3000", release=OLD, image="old"):
    return {"run": True, "port": port, "release": release, "image": image, "bad": "", "label": "", "net": "", "vars": "", "args": ""}


def put(state):
    (H / "state.json").write_text(json.dumps(state))


def state():
    return json.loads((H / "state.json").read_text())


RULE = {"type": "pull_request", "parameters": {"required_approving_review_count": 1, "require_code_owner_review": True}}


def world(sha=NEW, actor="goosen-x", trigger=None, event="push", branch="main", status="in_progress", art=(), run=7,
          path=".github/workflows/deploy.yml", repo=REPO, head=REPO, rules=(RULE,), real=None):
    arts = art if isinstance(art, list) else [{"name": "image-" + DIGEST[sha], "expired": False, "created_at": "2"}]
    gh = {f"actions/runs/{run}": {"repository": {"full_name": repo}, "head_repository": {"full_name": head}, "head_sha": real or sha,
                                  "head_branch": branch, "event": event, "path": path, "status": status,
                                  "actor": {"login": actor}, "triggering_actor": {"login": trigger or actor}},
          f"actions/runs/{run}/artifacts?per_page=100": {"artifacts": arts}}
    if rules is not None:
        gh["rules/branches/main?per_page=100"] = list(rules)
    (H / "gh.json").write_text(json.dumps(gh))


def go(sha=NEW, run=7, said=None, token="ghs_testtesttesttesttest\n", **env):
    r = subprocess.run(["bash", str(H / "deploy.sh")], input=token, capture_output=True, text=True, timeout=60,
                       env={"PATH": f"{H}/bin:{os.environ['PATH']}", "HARNESS": str(H),
                            "SSH_ORIGINAL_COMMAND": f"{sha} {run}" if said is None else said, **env})
    return r.returncode, r.stdout + r.stderr


def same(r):
    """Отказ: сайт не тронут, ни один контейнер не запускался."""
    log = (H / "docker.log").read_text() if (H / "docker.log").exists() else ""
    return r[0] == 1 and state() == {"pixeltool": old()} and "run " not in log and "pull" not in log


def clean():
    return not [x for x in (H / "site/ci").iterdir() if x.name.startswith("work")]


pin = lambda s: f"ghcr.io/{REPO}@sha256:{DIGEST[s]}"  # noqa: E731

# ── сайт ────────────────────────────────────────────────────────────────────
reset(); world(); r = go(); s = state()
ok("слияние владельца выкладывается, образ по отпечатку", r[0] == 0 and "ВЫЛОЖЕНО" in r[1] and set(s) == {"pixeltool"} and s["pixeltool"]["image"] == pin(NEW), (r, s))
ok("  порт только на этой машине, своя сеть, свои переменные, метка с коммитом",
   "-p 127.0.0.1:3000:3000" in s["pixeltool"]["args"] and s["pixeltool"]["net"] == "pixeltool-net"
   and s["pixeltool"]["vars"].endswith("/site/.env.production") and s["pixeltool"]["label"] == "pixeltool.commit=" + NEW, s)
ok("  файлы сборки скопированы и читаются веб-сервером", (H / "site/static-cache/_next/static/new.js").stat().st_mode & 0o044 == 0o044)
ok("  временные папки убраны", clean())
r = go(); ok("повтор той же версии проходит", r[0] == 0 and state()["pixeltool"]["image"] == pin(NEW), r)
reset(); world(event="workflow_dispatch"); r = go(); ok("кнопка Run workflow владельца на main выкладывает", r[0] == 0, r)
for name, kw in {
    "push Евгения в main": dict(actor="evgenborisen"),
    "Евгений повторил запуск владельца": dict(trigger="evgenborisen"),
    "владелец повторил запуск Евгения": dict(actor="evgenborisen", trigger="goosen-x"),
    "запуск от имени GitHub Actions": dict(actor="github-actions[bot]"),
    "запуск другой ветки": dict(branch="feat/x"),
    "запуск без ветки": dict(branch=None),
    "чужой файл запуска": dict(path=".github/workflows/evil.yml"),
    "запрос на слияние": dict(event="pull_request"),
    "запуск из копии репозитория": dict(head="evgenborisen/pixeltool"),
    "запуск другого репозитория": dict(repo="evgenborisen/pixeltool"),
    "завершённый запуск": dict(status="completed"),
    "запуск другого коммита": dict(real=DEV),
    "защита main выключена": dict(rules=[]),
    "GitHub не ответил про защиту": dict(rules=None),
    "защита без согласия владельца": dict(rules=[{"type": "pull_request", "parameters": {"required_approving_review_count": 0, "require_code_owner_review": True}}]),
    "защита без владельца кода": dict(rules=[{"type": "pull_request", "parameters": {"required_approving_review_count": 1, "require_code_owner_review": False}}]),
    "другое правило": dict(rules=[{"type": "deletion"}, {"type": "non_fast_forward"}]),
    "нет отпечатка образа": dict(art=[]),
    "отпечаток просрочен": dict(art=[{"name": "image-" + "a" * 64, "expired": True, "created_at": "2"}]),
    "отпечаток с лишними знаками": dict(art=[{"name": "image-" + "a" * 64 + "; reboot", "expired": False, "created_at": "2"}]),
    "отпечаток с переводом строки": dict(art=[{"name": "image-" + "a" * 64 + "\n--privileged", "expired": False, "created_at": "2"}]),
}.items():
    reset(); world(**kw); r = go(); ok(f"отказ: {name}", same(r), r)
for name, kw in {
    "в команде названа цель": dict(said=f"production {NEW} 7"), "лишнее слово": dict(said=f"{NEW} 7 bash"), "пустая команда": dict(said=""),
    "не коммит": dict(said="main 7"), "подстановка": dict(said=f"$(id) 7"), "номер запуска с путём": dict(said=f"{NEW} 7/../8"),
    "нет токена": dict(token=""), "мусор вместо токена": dict(token='x" url = "http://evil\n'),
}.items():
    reset(); world(); r = go(**kw); ok(f"отказ, GitHub даже не спрошен: {name}", same(r) and not (H / "github.log").exists(), r)
reset(); world(art=[{"name": "image-" + "c" * 64, "expired": False, "created_at": "1"}, {"name": "image-" + "a" * 64, "expired": False, "created_at": "2"}])
r = go(); ok("после повтора сборки берётся последний отпечаток", state()["pixeltool"]["image"] == pin(NEW), r)

# ── поломки ─────────────────────────────────────────────────────────────────
for name, bad in (("не запускается", "candidate=dead"), ("не открывает блог", "candidate=/blog"), ("называет не тот коммит", "candidate=release")):
    reset(); world(); r = go(BAD=bad)
    ok(f"новая версия {name}: сайт на старой", r[0] == 1 and state() == {"pixeltool": old()} and clean(), (r, state()))
    ok("  журнал сайта остаётся на сервере и не попадает в открытый вывод", SECRET not in r[1] and SECRET in (H / "site/ci/failed.log").read_text(), r)
for bad in ("switch=dead", "switch=/tools"):
    reset(); world(); r = go(BAD=bad)
    ok(f"не поднялась после переключения ({bad}): вернулась старая", r[0] == 1 and "Вернул старую" in r[1] and state() == {"pixeltool": old()} and SECRET not in r[1], (r, state()))
for name, env in (("реестр не пустил", "NOLOGIN"), ("образ не скачался", "NOPULL"), ("файлы сборки не скопировались", "NOCP")):
    reset(); world(); r = go(**{env: "1"}); ok(f"{name}: сайт на старой", r[0] == 1 and state() == {"pixeltool": old()} and clean(), (r, state()))
reset(); world(); put({"pixeltool-previous": {**old(), "run": False}}); r = go()
ok("сервер упал посреди переключения: чинится", r[0] == 0 and set(state()) == {"pixeltool"} and state()["pixeltool"]["image"] == pin(NEW), (r, state()))
reset(); world(); put({"pixeltool": old(), "pixeltool-previous": {**old(image="older"), "run": False}}); r = go(BAD="switch=dead")
ok("остаток прошлой выкладки: возвращается рабочая, а не позапрошлая", state() == {"pixeltool": old()}, (r, state()))
reset(); world(); put({"pixeltool": {**old(image="broken"), "bad": "dead"}, "pixeltool-previous": {**old(image="good"), "run": False}}); r = go(BAD="switch=dead")
ok("остаток, а текущая сломана: возвращается рабочая из остатка", state()["pixeltool"]["image"] == "good" and state()["pixeltool"]["run"], (r, state()))

# ── превью ──────────────────────────────────────────────────────────────────
reset(); world(DEV, "evgenborisen", branch="dev", rules=None); r = go(DEV); s = state()
ok("push Евгения в dev выходит на превью, сайт не тронут", r[0] == 0 and s["pixeltool"] == old() and s["pixeltool-preview"]["image"] == pin(DEV), (r, s))
a = s.get("pixeltool-preview", {}).get("args", "")
ok("  своя сеть, без ключей сайта, урезанные права, порт только на этой машине",
   s["pixeltool-preview"]["net"] == "pixeltool-preview" and s["pixeltool-preview"]["vars"].endswith("/preview/.env")
   and all(x in a for x in ("--cap-drop ALL", "no-new-privileges", "--memory 512m", "--pids-limit 256", "127.0.0.1:3002:3000")) and " -v " not in a, a)
ok("  в накопленные файлы сайта превью ничего не пишет", not list((H / "site/static-cache/_next/static").iterdir()))
reset(); world(NEW, branch="dev"); r = go(); s = state()
ok("запуск dev выходит только на превью, даже если его отправил владелец", r[0] == 0 and s["pixeltool"] == old() and "pixeltool-preview" in s, (r, s))
reset(); world(DEV, "evgenborisen", branch="dev"); r = go(DEV, DBDOWN="1"); ok("база превью не запустилась: отказ до скачивания", same(r), r)
reset(); world(DEV, "evgenborisen", branch="dev"); r = go(DEV, BAD="candidate=dead")
ok("превью сломано: журнал виден автору правки, сайт цел", r[0] == 1 and SECRET in r[1] and state() == {"pixeltool": old()}, (r, state()))
log = [x for x in (H / "docker.log").read_text().splitlines() if x.startswith("run ")]
ok("журналы контейнеров ограничены", log and all("max-size=10m" in x for x in log), log)

shutil.rmtree(H)
print("сбоев:", fails)
sys.exit(bool(fails))
