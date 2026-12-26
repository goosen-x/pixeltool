#!/usr/bin/env python3
"""Проверка deploy/goosen-deploy.sh на поддельных docker и GitHub: python3 deploy/goosen-deploy.test.py [скрипт] [часть названия]

Запускать после каждой правки скрипта, до того как ставить его на сервер. Настоящий docker и сеть не нужны.
У каждого случая свой поддельный сервер в отдельной папке, поэтому они идут одновременно.
"""
import concurrent.futures
import fcntl
import json
import os
import pathlib
import shutil
import signal
import subprocess
import sys
import tempfile
import time
import traceback

SCRIPT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else __file__.replace("test.py", "sh")).read_text()
ROOT = pathlib.Path(tempfile.mkdtemp(prefix="pt-gate-"))
REPO = "goosen-x/pixeltool"
SITE, PREVIEW = "127.0.0.1:3000", "172.25.0.10:3000"
OLD, NEW, DEV = "1" * 40, "a" * 40, "b" * 40
LOG = "строка-из-журнала"
OWNER, GUEST = "goosen-x", "evgenborisen"

CURL = r'''#!/usr/bin/env python3
import json, os, re, sys
H = os.environ["HARNESS"]; a = sys.argv[1:]; u = next(x for x in a if x.startswith("http"))
m = re.match(r"http://([\d.]+:\d+)(/.*)$", u)
if m:
    c = next((c for c in json.load(open(H + "/state.json"))["containers"].values() if c["run"] and c["at"] == m[1]), None)
    if not c or c["bad"] == "dead":
        print("000" if "-w" in a else "", end=""); sys.exit(7)
    if m[2] == "/api/health":
        print(json.dumps({"ok": True, "db": "ok", "release": "0" * 40 if c["bad"] == "release" else c["release"]}, separators=(",", ":"))); sys.exit()
    print(500 if c["bad"] == m[2] else 200, end=""); sys.exit()
open(H + "/github.log", "a").write(u + "\n")
assert "-K" in a and "ghs_" not in " ".join(a), "токен виден в списке процессов"
assert "Bearer ghs_" in sys.stdin.read()
path = u.split("/repos/goosen-x/pixeltool/")[1]; answers = json.load(open(H + "/github.json"))
if path not in answers: sys.exit(22)
asked = open(H + "/github.log").read().split("\n").count(u) # второй ответ нужен там, где запуск меняется по ходу дела
print(json.dumps(answers[path][min(asked, len(answers[path])) - 1]))
'''
DOCKER = r'''#!/usr/bin/env python3
# Контейнеры и образы лежат в state.json. На незнакомую команду ответ всегда ошибка: иначе стенд молчал бы о том, чего не умеет
import fcntl, fnmatch, json, os, sys, time
H = os.environ["HARNESS"]; a = sys.argv[1:]; said = " ".join(a) + " "
open(H + "/docker.log", "a").write(said.strip() + "\n")
def asked(name): return any(x and said.startswith(x + " ") for x in os.environ.get(name, "").split(","))
if asked("SLOW"): time.sleep(1.5)
if asked("HANG"): time.sleep(30)
if asked("LATE"): # как у настоящего: docker в консоли уже закрыт или ответил ошибкой, а служба доделывает команду
    if os.fork(): time.sleep(0 if "REFUSED" in os.environ else 30); sys.exit(1)
    os.setsid(); os.dup2(os.open(os.devnull, os.O_RDWR), 1); os.dup2(1, 2); time.sleep(6)
if asked("FAIL") or asked("ONCE") and open(H + "/docker.log").read().split("\n").count(said.strip()) == 1: sys.exit(1)
lock = open(H + "/state.lock", "w"); fcntl.flock(lock, fcntl.LOCK_EX)
F = H + "/state.json"; st = json.load(open(F)); box, images = st["containers"], st["images"]
def save(): open(F + ".new", "w").write(json.dumps(st)); os.replace(F + ".new", F)
def opt(name): return a[a.index(name) + 1] if name in a else ""
def image(ref): return next((i for i in images if ref == i["id"] or ref.split("@")[-1] == i["id"] or ref in i["tags"]), None)
def busy(at, but=""): return any(c["run"] and c["at"] == at for n, c in box.items() if n != but)
def find(ref): return next((n for n, c in box.items() if ref in (n, c["id"])), None)
if a[0] == "run":
    n = opt("--name"); at = opt("-p").rpartition(":")[0] or opt("--ip") + ":3000"
    if n in box or not image(a[-1]): sys.exit(125)
    where, _, bad = os.environ.get("BAD", "").partition("=")
    mine = where == "candidate" and n.endswith("candidate") or where == "switch" and not n.endswith("candidate")
    free = not busy(at) and not asked("BUSY") # порт занят: контейнер остаётся, но не запущен
    box[n] = {"id": n + "#" + opt("-e").split("=")[1][0], "run": free, "at": at, "release": opt("-e").split("=")[1], "image": image(a[-1])["id"], "bad": bad if mine else "", "args": " ".join(a)}
    save(); sys.exit(0 if free else 125)
elif a[:2] == ["container", "inspect"]:
    if not find(a[-1]): sys.exit(1)
    print({"{{.Id}}": box[find(a[-1])]["id"], "{{.State.Running}}": str(box[find(a[-1])]["run"]).lower()}[opt("-f")])
elif a == ["ps", "-a", "--no-trunc", "--format", "{{.Names}} {{.ID}}"]: print("\n".join(n + " " + c["id"] for n, c in box.items()))
elif a[:2] == ["network", "inspect"]: print(os.environ.get("INTERNAL", "true"))
elif a[:2] == ["image", "inspect"]: print(os.environ.get("VOLUMES", "0"))
elif a[0] == "rm":
    box.pop(find(a[-1]), None); save() # с ключом -f отсутствие контейнера не ошибка
elif a[0] == "stop":
    if not find(a[1]): sys.exit(1)
    box[find(a[1])]["run"] = False; save()
elif a[0] == "start":
    if a[1] == "pixeltool-preview-db": sys.exit("DBDOWN" in os.environ)
    n = find(a[1])
    if not n or busy(box[n]["at"], n): sys.exit(1)
    box[n]["run"] = True; save()
elif a[0] == "rename":
    if a[2] in box or not find(a[1]): sys.exit(1)
    box[a[2]] = box.pop(find(a[1])); save()
elif a[0] == "login": sys.stdin.read()
elif a[0] == "pull":
    if "HUGE" in os.environ: open(H + "/free", "w").write(os.environ.get("EATS", "20G 13000000")); fcntl.flock(lock, fcntl.LOCK_UN); time.sleep(float(os.environ["HUGE"]))
    if not image(a[-1]): images.insert(0, {"id": a[-1].split("@")[1], "tags": []}); save()
elif a[0] == "tag": image(a[1])["tags"].append(a[2]); save()
elif a[0] == "images":
    for i in images:
        if ":" not in a[1] or any(fnmatch.fnmatchcase(t, a[1]) for t in i["tags"]): print(i["id"])
elif a[0] == "rmi":
    keep = {c["image"] for c in box.values()} | {i["id"] for i in images if len(i["tags"]) > 1}
    st["images"] = [i for i in images if i["id"] not in a[1:] or i["id"] in keep]; save(); sys.exit(bool(keep & set(a[1:])))
elif a[0] == "logs": print("ошибка запуска, ''' + LOG + r'''")
elif a[0] == "cp":
    os.mkdir(a[-1] + "/chunks"); open(a[-1] + "/chunks/new.js", "w").write("x")
    open(a[-1] + "/common.js", "w").write("об" if "CUT" in os.environ else "общий"); sys.exit("CUT" in os.environ)
else: open(H + "/unknown", "a").write(said + "\n"); sys.exit(64)
'''
DF = '#!/bin/sh\n[ "$1 $2" = "-BG --output=avail,iavail" ] || exit 1\necho "Avail IFree"; echo " $(cat "$HARNESS/free")"\n'
SLEEP = "#!/bin/sh\nexec /bin/sleep $(awk \"BEGIN { print $1 / 10 }\")\n" # паузы вдесятеро короче, порядок событий прежний
MV = '#!/bin/sh\n[ -z "$DISKBAD" ] || exit 1\nexec /bin/mv "$@"\n'
RULE = {"type": "pull_request", "parameters": {"required_approving_review_count": 1, "require_code_owner_review": True}}


def digest(sha):
    return "sha256:" + sha[0] * 64


def old(at=SITE, sha=OLD, **more):
    return {"id": f"{'pixeltool' if at == SITE else 'pixeltool-preview'}#{sha[0]}", "run": True, "at": at, "release": sha, "image": digest(sha),
            "bad": "", "args": "", **more}


def stamp(tail, created="2", expired=False):
    return {"name": "image-" + tail, "expired": expired, "created_at": created}


def answers(sha=NEW, actor=OWNER, trigger=None, event="push", branch="main", status="in_progress", then=None, art=None, run=7, real=None,
            path=".github/workflows/deploy.yml", repo=REPO, head=REPO, rules=(RULE,), others=({"type": "creation"},),
            tags=({"target": "tag", "enforcement": "active"},)):
    """Что GitHub отвечает на вопросы скрипта. None: не отвечает."""
    info = {"repository": {"full_name": repo}, "head_repository": {"full_name": head}, "head_sha": real or sha, "head_branch": branch,
            "event": event, "path": path, "status": status, "actor": {"login": actor}, "triggering_actor": {"login": trigger or actor}}
    art = [stamp(sha[0] * 64)] if art is None else art
    said = {f"actions/runs/{run}": [info, {**info, **(then or {})}], f"actions/runs/{run}/artifacts?per_page=100": [{"artifacts": art}]}
    for key, value in (("rules/branches/main", rules), ("rules/branches/Main", others), ("rulesets", tags)):
        if value is not None:
            said[key + "?per_page=100"] = [list(value)]
    return said


class Server:
    """Поддельный goosen: по умолчанию работает прошлая версия сайта, свободно 66 ГБ и место на 13 миллионов файлов."""

    def __init__(self, containers=None, free="66G 13000000", **run):
        self.dir = pathlib.Path(tempfile.mkdtemp(dir=ROOT))
        (self.dir / "bin").mkdir()
        (self.dir / "preview").mkdir()
        (self.dir / "site/ci").mkdir(parents=True)
        for name, text in (("curl", CURL), ("docker", DOCKER), ("df", DF), ("sleep", SLEEP), ("mv", MV)):
            (self.dir / "bin" / name).write_text(text)
            (self.dir / "bin" / name).chmod(0o755)
        s = SCRIPT.replace("HOME_DIR=/root/pixeltool\n", f"HOME_DIR={self.dir}/site\n").replace("PREVIEW_DIR=/root/pixeltool-preview\n", f"PREVIEW_DIR={self.dir}/preview\n")
        assert s.count(str(self.dir)) == 2
        for real, fast in (("SECONDS + 60", "SECONDS + 1"), ("SECONDS + 300", "SECONDS + 8"), ("timeout -k 5 60 docker", "timeout -k 1 3 docker")):
            assert real in s, real
            s = s.replace(real, fast)
        (self.dir / "deploy.sh").write_text(s)
        (self.dir / "free").write_text(free)
        self.before = {"pixeltool": old()} if containers is None else containers
        images = [{"id": x, "tags": []} for x in dict.fromkeys(c["image"] for c in self.before.values())]
        (self.dir / "state.json").write_text(json.dumps({"containers": self.before, "images": images}))
        self.github(**run)

    def github(self, **run):
        self.said = f"{run.get('sha', NEW)} {run.get('run', 7)}"
        (self.dir / "github.json").write_text(json.dumps(answers(**run)))
        (self.dir / "github.log").unlink(missing_ok=True)

    def start(self, said=None, token="ghs_testtesttesttesttest\n", out=subprocess.PIPE, **env):
        (self.dir / "token").write_text(token)
        return subprocess.Popen(["bash", str(self.dir / "deploy.sh")], stdin=open(self.dir / "token"), stdout=out, stderr=subprocess.STDOUT, text=True,
                                env={"PATH": f"{self.dir}/bin:{os.environ['PATH']}", "HARNESS": str(self.dir),
                                     "SSH_ORIGINAL_COMMAND": self.said if said is None else said, **env})

    def go(self, **kw):
        p = self.start(**kw)
        self.out = p.communicate(timeout=60)[0]
        self.code = p.returncode
        return self

    @property
    def state(self):
        return json.loads((self.dir / "state.json").read_text())["containers"]

    @property
    def images(self):
        """Первые знаки отпечатков образов на сервере, новые сверху."""
        return "".join(x["id"][7] for x in json.loads((self.dir / "state.json").read_text())["images"])

    @property
    def docker(self):
        return (self.dir / "docker.log").read_text().splitlines() if (self.dir / "docker.log").exists() else []

    def clean(self):
        return not list((self.dir / "site/ci").glob("work*"))

    def refused(self):
        """Отказ до выкладки: ни один контейнер не тронут, образ не скачан."""
        return self.code == 1 and self.state == self.before and not [x for x in self.docker if x.startswith(("run ", "pull ", "stop ", "rename "))]

    def __str__(self):
        return f"код {getattr(self, 'code', '?')} · {getattr(self, 'out', '')!r} · {json.dumps(self.state, ensure_ascii=False)} · образы {self.images}"


cases = []


def case(name):
    return lambda f: cases.append((name, f))


# ── сайт ────────────────────────────────────────────────────────────────────
@case("слияние владельца выкладывается, образ по отпечатку")
def _():
    s = Server().go()
    c = s.state["pixeltool"]
    assert s.code == 0 and "ВЫЛОЖЕНО" in s.out and set(s.state) == {"pixeltool"} and c["image"] == digest(NEW), s
    for x in ("-p 127.0.0.1:3000:3000", "--network pixeltool-net", "/site/.env.production", "--label pixeltool.commit=" + NEW, "max-size=10m", "@" + digest(NEW)):
        assert x in c["args"], (x, c)
    static = s.dir / "site/static-cache/_next/static"
    assert static.stat().st_mode & 0o055 == (static / "chunks").stat().st_mode & 0o055 == 0o055, "веб-сервер не войдёт в папку сборки"
    assert (static / "chunks/new.js").stat().st_mode & 0o044 == 0o044, "файлы сборки не читаются веб-сервером"
    assert s.clean(), "остались временные папки"
    assert s.go().code == 0 and s.state["pixeltool"]["image"] == digest(NEW), f"повтор той же версии: {s}"


@case("файлы прошлых версий остаются, общий подменяется целиком, даже если копирование оборвалось")
def _():
    s = Server()
    static = s.dir / "site/static-cache/_next/static"
    static.mkdir(parents=True)
    for name in ("common.js", "prev.js"):
        (static / name).write_text("общий")
    was = (static / "common.js").stat().st_ino
    s.go(CUT="1")
    assert s.code == 1 and s.state == s.before and s.clean() and (static / "common.js").read_text() == "общий", s
    s.go()
    assert s.code == 0 and (static / "common.js").read_text() == (static / "prev.js").read_text() == "общий", s
    assert (static / "common.js").stat().st_ino != was, "общий файл не обновился: через 90 дней его удалит уборка"


@case("кнопка Run workflow владельца на main выкладывает")
def _():
    s = Server(event="workflow_dispatch").go()
    assert s.code == 0, s


for name, kw in {
    "push Евгения в main": dict(actor=GUEST),
    "Евгений повторил запуск владельца": dict(trigger=GUEST),
    "владелец повторил запуск Евгения": dict(actor=GUEST, trigger=OWNER),
    "запуск от имени GitHub Actions": dict(actor="github-actions[bot]"),
    "запуск другой ветки": dict(branch="feat/x"),
    "ветка Main с большой буквы": dict(branch="Main"),
    "запуск без ветки": dict(branch=None),
    "чужой файл запуска": dict(path=".github/workflows/evil.yml"),
    "запрос на слияние": dict(event="pull_request"),
    "запуск из копии репозитория": dict(head=GUEST + "/pixeltool"),
    "запуск другого репозитория": dict(repo=GUEST + "/pixeltool"),
    "завершённый запуск": dict(status="completed"),
    "запуск отменили, пока ждали очередь": dict(then={"status": "completed"}),
    "запуск другого коммита": dict(real=DEV),
    "защита main выключена": dict(rules=[]),
    "GitHub не ответил про защиту": dict(rules=None),
    "защита без согласия владельца": dict(rules=[{"type": "pull_request", "parameters": {"required_approving_review_count": 0, "require_code_owner_review": True}}]),
    "защита без владельца кода": dict(rules=[{"type": "pull_request", "parameters": {"required_approving_review_count": 1, "require_code_owner_review": False}}]),
    "другое правило": dict(rules=[{"type": "deletion"}, {"type": "non_fast_forward"}]),
    "ветку Main может создать кто угодно": dict(others=[{"type": "deletion"}]),
    "GitHub не ответил про чужие ветки": dict(others=None),
    "нет правила про метки": dict(tags=[{"target": "branch", "enforcement": "active"}]),
    "правило про метки выключено": dict(tags=[{"target": "tag", "enforcement": "disabled"}]),
    "GitHub не ответил про метки": dict(tags=None),
    "нет отпечатка образа": dict(art=[]),
    "отпечаток просрочен": dict(art=[stamp("a" * 64, expired=True)]),
    "отпечаток с лишними знаками": dict(art=[stamp("a" * 64 + "; reboot")]),
    "отпечаток с переводом строки": dict(art=[stamp("a" * 64 + "\n--privileged")]),
}.items():
    @case(f"отказ: {name}")
    def _(kw=kw):
        s = Server(**kw).go()
        assert s.refused(), s

for name, kw in {
    "в команде названа цель": dict(said=f"production {NEW} 7"), "лишнее слово": dict(said=f"{NEW} 7 bash"), "пустая команда": dict(said=""),
    "не коммит": dict(said="main 7"), "подстановка": dict(said="$(id) 7"), "номер запуска с путём": dict(said=f"{NEW} 7/../8"),
    "нет токена": dict(token=""), "мусор вместо токена": dict(token='x" url = "http://evil\n'),
}.items():
    @case(f"отказ, GitHub даже не спрошен: {name}")
    def _(kw=kw):
        s = Server().go(**kw)
        assert s.refused() and not (s.dir / "github.log").exists(), s


@case("после повтора сборки берётся последний отпечаток")
def _():
    s = Server(art=[stamp("c" * 64, "1"), stamp("a" * 64, "2")]).go()
    assert s.state["pixeltool"]["image"] == digest(NEW), s


# ── поломки ─────────────────────────────────────────────────────────────────
for bad in ("dead", "/blog", "release"):
    @case(f"новая версия сломана ({bad}): сайт на старой, журнал не попадает в открытый вывод")
    def _(bad=bad):
        s = Server().go(BAD="candidate=" + bad)
        assert s.code == 1 and s.state == s.before and s.clean() and s.images == "1", s
        assert LOG not in s.out and LOG in (s.dir / "site/ci/failed.log").read_text(), s

for bad in ("dead", "/tools"):
    @case(f"не поднялась после переключения ({bad}): вернулась старая")
    def _(bad=bad):
        s = Server().go(BAD="switch=" + bad)
        assert s.code == 1 and "Вернул старую" in s.out and s.state == s.before and LOG not in s.out, s

for name, env in {
    "реестр не пустил": dict(FAIL="login"), "образ не скачался": dict(FAIL="pull"), "файлы сборки не скопировались": dict(FAIL="cp"),
    "контейнер не переименовался": dict(FAIL="rename pixeltool#1"), "docker run завис": dict(HANG="run -d --name pixeltool-candidate"),
    "Docker завис и не остановил старую": dict(HANG="stop"), "Docker отказался остановить старую": dict(FAIL="stop"),
    "Docker не показал список контейнеров": dict(FAIL="ps"),
    "остановка старой повисла и выполнилась позже": dict(LATE="stop"),
    "Docker ответил ошибкой, а старую всё же остановил, но позже": dict(LATE="stop", REFUSED="1"),
    "новая отвечает не на всё, её удаление повисло и выполнилось позже": dict(BAD="switch=/tools", LATE="rm -fv pixeltool#a"),
    "новая мертва, её удаление повисло и выполнилось позже": dict(BAD="switch=dead", LATE="rm -fv pixeltool#a"),
    "порт ещё занят, новая создана, но не запущена": dict(BUSY="run -d --name pixeltool"),
    "старая запустилась только со второго раза": dict(BAD="switch=dead", ONCE="start pixeltool#1"),
    "журнал упавшей не сохранился": dict(BAD="switch=dead", DISKBAD="1"),
}.items():
    @case(f"{name}: сайт на старой")
    def _(env=env):
        s = Server().go(**env)
        time.sleep(6.5 if "LATE" in env else 0) # Docker уже доделал всё, что начал
        assert s.code == 1 and s.state == s.before and s.clean() and s.out.strip(), s


for name, mark, env in (
    ("старая останавливается", "stop pixeltool#1", dict(SLOW="stop")),
    ("новая запускается", "run -d --name pixeltool ", dict(SLOW="run -d --name pixeltool")),
    ("новая не отвечает", "run -d --name pixeltool ", dict(BAD="switch=dead")),
):
    @case(f"скрипт остановили, пока {name}: сайт на старой, и об этом сказано")
    def _(mark=mark, env=env):
        s = Server()
        p = s.start(**env)
        while not [x for x in s.docker if (x + " ").startswith(mark)]:
            assert p.poll() is None, s
            time.sleep(0.05)
        time.sleep(0.4)
        p.send_signal(signal.SIGTERM)
        s.out, s.code = p.communicate(timeout=60)[0], p.returncode
        time.sleep(2) # Docker доделывает команду и без скрипта
        assert s.code and s.state == s.before and s.clean() and "остановили посреди переключения. Вернул старую" in s.out, s


@case("старая и до выкладки открывалась не вся: это сказано")
def _():
    s = Server({"pixeltool": old(bad="/blog")}).go(BAD="switch=dead")
    assert s.code == 1 and s.state == s.before and "Вернул старую, но и на ней /blog: ответ 500" in s.out, s
    assert "не поднялась (/api/health не ответил" in s.out, s


@case("Docker не удалил сломанную новую: сайт поднят на старой, следующая выкладка чинит остальное")
def _():
    s = Server().go(BAD="switch=dead", FAIL="rm -fv pixeltool#a,rm -fv pixeltool")
    assert s.code == 1 and s.state["pixeltool-previous"] == old() and not s.state["pixeltool"]["run"] and "Вернул старую" in s.out, s
    s.go(BAD="switch=dead")
    assert s.code == 1 and s.state == s.before, s
    s.go()
    assert s.code == 0 and set(s.state) == {"pixeltool"} and s.state["pixeltool"]["image"] == digest(NEW), s


for name, env in {
    "старая не поднялась": dict(BAD="switch=dead", FAIL="start"),
    "остановка старой выполнилась позже, и снова она не запускается": dict(LATE="stop", FAIL="start"),
    "главная старой не открывается": dict(BAD="switch=dead", OLDBAD="1"),
    "Docker не убрал сломанную новую, и главная открывается у неё": dict(BAD="switch=/tools", FAIL="rm -fv pixeltool#a,stop pixeltool#a"),
}.items():
    @case(f"{name}: в выводе сказано, что нужны руки")
    def _(env=env):
        s = Server({"pixeltool": old(bad="/" if env.pop("OLDBAD", "") else "")}).go(**env)
        assert s.code == 1 and "нужны руки" in s.out and "Вернул" not in s.out, s


@case("сервер упал посреди переключения: чинится")
def _():
    s = Server({"pixeltool-previous": old(run=False)}).go()
    assert s.code == 0 and set(s.state) == {"pixeltool"} and s.state["pixeltool"]["image"] == digest(NEW), s


@case("остаток прошлой выкладки: возвращается рабочая, а не позапрошлая")
def _():
    s = Server({"pixeltool": old(), "pixeltool-previous": old(sha="0" * 40, run=False)}).go(BAD="switch=dead")
    assert s.state == {"pixeltool": old()}, s


for bad in ("dead", "/blog"):
    @case(f"остаток, а текущая сломана ({bad}): возвращается рабочая из остатка")
    def _(bad=bad):
        s = Server({"pixeltool": old(sha="0" * 40, bad=bad), "pixeltool-previous": old(run=False)}).go(BAD="switch=dead")
        assert s.state == {"pixeltool": old()}, s


@case("скрипт заменили прямо во время выкладки: она доходит до конца")
def _():
    s = Server()
    p = s.start(SLOW="pull,stop")
    time.sleep(2)
    (s.dir / "deploy.sh").write_text("exit 9\n" * 3000)
    out = p.communicate(timeout=60)[0]
    assert p.returncode == 0 and s.state["pixeltool"]["image"] == digest(NEW), (out, str(s))


@case("толпа в очереди: шесть ждут, седьмому отказ сразу")
def _():
    s = Server()
    seats = [open(s.dir / f"site/ci/lock-seat-{n}", "w") for n in "123456"]
    for f in seats[1:]:
        fcntl.flock(f, fcntl.LOCK_EX)
    assert s.go().code == 0, s
    fcntl.flock(seats[0], fcntl.LOCK_EX)
    s = s.go()
    assert s.code == 1 and "Слишком много" in s.out, s


for bad in ("", "candidate=dead", "switch=dead", "switch=/tools"):
    @case(f"GitHub отключился посреди выкладки ({bad or 'удачной'}): сайт в порядке")
    def _(bad=bad):
        s = Server()
        r, w = os.pipe()
        p = s.start(out=w, BAD=bad)
        os.close(w)
        os.close(r)
        p.wait(60)
        assert s.state == s.before if bad else s.state["pixeltool"]["image"] == digest(NEW), s
        assert set(s.state) == {"pixeltool"} and s.clean(), s


for free in ("14G 13000000", "66G 900000"):
    @case(f"мало места ({free}): ничего не меняется")
    def _(free=free):
        s = Server(free=free).go()
        assert s.refused() and f"свободно {free.split('G')[0]} ГБ" in s.out, s


for wait in ("0", "30"):
    @case(f"образ съедает диск ({'уже скачан' if wait == '0' else 'ещё качается'}): отказ, образ удалён")
    def _(wait=wait):
        since = time.monotonic()
        s = Server().go(HUGE=wait)
        assert s.code == 1 and s.state == s.before and "больше 4 ГБ" in s.out and s.images == "1", s
        assert time.monotonic() - since < 20, "скачивание не остановлено"


@case("в образе миллион мелких файлов: отказ, образ удалён")
def _():
    s = Server().go(HUGE="0", EATS="65G 12000000")
    assert s.code == 1 and s.state == s.before and "полмиллиона файлов" in s.out and s.images == "1", s


# ── превью ──────────────────────────────────────────────────────────────────
@case("push Евгения в dev выходит на превью, сайт не тронут")
def _():
    s = Server(sha=DEV, actor=GUEST, branch="dev", rules=None, others=None, tags=None).go()
    c = s.state["pixeltool-preview"]
    assert s.code == 0 and s.state["pixeltool"] == old() and c["image"] == digest(DEV), s
    for x in ("--network pixeltool-preview", "--ip 172.25.0.10", "--cap-drop ALL", "no-new-privileges", "--read-only", "--memory 512m", "--memory-swap 512m",
              "--oom-score-adj 800", "--pids-limit 256", "--cpus 1", "max-size=10m", "/preview/.env"):
        assert x in c["args"], (x, c)
    assert " -v " not in c["args"] and " -p " not in c["args"] and ".env.production" not in c["args"], c
    assert not (s.dir / "site/static-cache").exists(), "превью написало в файлы сайта"
    assert len([x for x in s.docker if x.startswith("run ")]) == 1, "рядом запускался второй экземпляр превью"


@case("запуск dev выходит только на превью, даже если его отправил владелец")
def _():
    s = Server(branch="dev").go()
    assert s.code == 0 and s.state["pixeltool"] == old() and "pixeltool-preview" in s.state, s


for name, env in {"база превью не запустилась": dict(DBDOWN="1"), "сеть превью открыта наружу": dict(INTERNAL="false"),
                  "Docker не ответил про сеть": dict(FAIL="network inspect")}.items():
    @case(f"отказ: {name}")
    def _(env=env):
        s = Server(sha=DEV, actor=GUEST, branch="dev").go(**env)
        assert s.refused(), s


@case("отказ: в образе превью объявлен том")
def _():
    s = Server(sha=DEV, actor=GUEST, branch="dev").go(VOLUMES="1")
    assert s.code == 1 and "VOLUME" in s.out and s.state == s.before and s.images == "1", s


@case("первое превью сломано: журнал виден автору правки, сайт цел")
def _():
    s = Server(sha=DEV, actor=GUEST, branch="dev").go(BAD="switch=dead")
    assert s.code == 1 and LOG in s.out and s.state == s.before, s


@case("первое превью сломано, и Docker его не удалил: оно остановлено")
def _():
    s = Server(sha=DEV, actor=GUEST, branch="dev").go(BAD="switch=/tools", FAIL="rm -fv pixeltool-preview")
    assert s.code == 1 and s.state["pixeltool"] == old() and not s.state["pixeltool-preview"]["run"], s


@case("превью сломано: возвращается прошлое")
def _():
    s = Server({"pixeltool": old(), "pixeltool-preview": old(PREVIEW, "0" * 40)}, sha=DEV, actor=GUEST, branch="dev").go(BAD="switch=/blog")
    assert s.code == 1 and "Вернул старую" in s.out and s.state == s.before, s


@case("сайт и превью выкладываются одновременно")
def _():
    s = Server()
    (s.dir / "github.json").write_text(json.dumps({**answers(), **answers(sha=DEV, actor=GUEST, branch="dev", run=8)}))
    both = s.start(), s.start(said=f"{DEV} 8")
    out = [p.communicate(timeout=60)[0] for p in both]
    assert [p.returncode for p in both] == [0, 0], (out, str(s))
    assert {n: c["image"] for n, c in s.state.items()} == {"pixeltool": digest(NEW), "pixeltool-preview": digest(DEV)}, s


# ── какие образы остаются на сервере ────────────────────────────────────────
@case("остаются по три последние версии сайта и превью, откат их не удаляет")
def _():
    s = Server()
    for n in "2345":
        s.github(sha=n * 40)
        assert s.go().code == 0, s
    for n in "6789":
        s.github(sha=n * 40, actor=GUEST, branch="dev")
        assert s.go().code == 0, s
    assert s.images == "987543", s
    s.github(sha="4" * 40)
    assert s.go().code == 0 and s.images == "987543", s


def check(one):
    name, f = one
    try:
        f()
    except AssertionError as e:
        return name, str(e) or "не сошлось"
    except Exception:  # noqa: BLE001 — сбой одного случая остальным не мешает
        return name, traceback.format_exc()
    return name, None


picked = [c for c in cases if not sys.argv[2:] or any(x in c[0] for x in sys.argv[2:])]
with concurrent.futures.ThreadPoolExecutor(6) as pool:
    results = list(pool.map(check, picked))
for name, error in results:
    print("ok  " if error is None else "СБОЙ", name, "" if error is None else error)
unknown = sorted({x for f in ROOT.glob("*/unknown") for x in f.read_text().splitlines()})
if unknown:
    print("СБОЙ стенд не знает команд docker:", unknown)
shutil.rmtree(ROOT)
fails = sum(error is not None for _, error in results) + bool(unknown)
print(f"случаев: {len(results)}, сбоев: {fails}")
sys.exit(bool(fails or not results))
