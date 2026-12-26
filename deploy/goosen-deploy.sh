#!/bin/bash
# Выкладка PixelTool на goosen. На сервере это /root/pixeltool/ci/deploy.sh, ставит его туда только Дмитрий.
# Файл в репозитории — копия для чтения: правка здесь на сервере ничего не меняет.
#
# GitHub Actions входит ключом, который умеет запускать только этот скрипт (command= в authorized_keys).
# Клиент называет «<коммит> <номер запуска>», на вход подаётся временный токен этого запуска. Словам запускающего
# скрипт не верит, всё спрашивает у GitHub, и куда выкладывать, решает по ветке запуска:
#   dev  → pixeltool-preview 172.25.0.10:3000 → preview.pixeltool.pro
#   main → pixeltool         127.0.0.1:3000   → pixeltool.pro
#
# В main код попадает только с согласия владельца: так настроены правила репозитория, и перед каждой выкладкой скрипт
# проверяет, что они включены. Образ берётся по отпечатку, который записала сборка этого же запуска:
# метку в реестре может переписать любой, у кого есть доступ к репозиторию.
#
# Код из dev никто не смотрел. Поэтому превью живёт в сети без выхода наружу, со своей базой и без ключей сайта,
# на диск не пишет, а при нехватке памяти система остановит его первым.
{ # bash читает файл по кускам. Скобка до самого конца заставляет прочитать его сразу, и замена скрипта не оборвёт идущую выкладку
set -euo pipefail
umask 077

REPO=goosen-x/pixeltool
OWNER=goosen-x
IMAGE=ghcr.io/$REPO
API=https://api.github.com
HOME_DIR=/root/pixeltool
PREVIEW_DIR=/root/pixeltool-preview
CI=$HOME_DIR/ci

exec 6>&2 # для cleanup: остановить скрипт могут в тот миг, когда его вывод уведён в /dev/null
die() { echo "$*" >&2; exit 1; }
late= # Docker не ответил за минуту. Команду он может доделать позже и уронить то, что мы уже подняли
d() { # зависший Docker не должен держать сайт выключенным
  local code=0
  timeout -k 5 60 docker "$@" || code=$?
  [[ $code != 124 && $code != 137 ]] || late=1
  return "$code"
}

# Ключ прочитает каждый, кто может писать в репозиторий. Мест шесть, остальным отказ сразу: толпа в очереди съела бы память сервера
for seat in 1 2 3 4 5 6 ''; do
  [[ $seat ]] || die "Слишком много выкладок сразу"
  exec 7>"$CI/lock-seat-$seat"
  flock -n 7 && break
done

read -r sha run extra <<<"${SSH_ORIGINAL_COMMAND:-}" || true
[[ ${sha:-} =~ ^[0-9a-f]{40}$ && ${run:-} =~ ^[0-9]{1,20}$ && -z ${extra:-} ]] || die "Нужно: <коммит> <номер запуска>"
IFS= read -r -t 20 token || die "Нет токена запуска"
[[ $token =~ ^[A-Za-z0-9_.-]{20,}$ ]] || die "Токен не похож на токен GitHub"
github() { # путь: ответ GitHub. Токен идёт через вход, в списке процессов его не видно
  curl -fsS --max-time 20 --retry 3 -K - "$API/repos/$REPO/$1" <<<"header = \"Authorization: Bearer $token\""
}

# ── чей запуск ──────────────────────────────────────────────────────────────
run_info() { github "actions/runs/$run" || die "GitHub не ответил про запуск $run"; }
info=$(run_info)
case $(jq -r '.head_branch // ""' <<<"$info") in
  dev) target=preview ;;
  main) target=production ;;
  *) die "Выкладываются только ветки dev и main" ;;
esac
# Выкладки идут по одной. У сайта своя очередь, зависшее превью её не держит
exec 9>"$CI/lock-$target"
flock -w 600 9 || die "Другая выкладка ещё идёт"
info=$(run_info) # пока ждали очередь, запуск могли отменить
jq -e --arg repo "$REPO" --arg sha "$sha" '
  .repository.full_name == $repo and .head_repository.full_name == $repo and .head_sha == $sha
  and .status == "in_progress" and (.event == "push" or .event == "workflow_dispatch")
  and (.path | split("@")[0]) == ".github/workflows/deploy.yml"
' <<<"$info" >/dev/null || die "Запуск $run не подходит: нужен идущий сейчас запуск deploy.yml для этого коммита"

if [[ $target = production ]]; then
  # Важны и тот, кто отправил, и тот, кто нажал: повтор чужого запуска не подтверждение
  jq -e --arg o "$OWNER" '.actor.login == $o and .triggering_actor.login == $o' <<<"$info" >/dev/null ||
    die "На сайт выкладывает только $OWNER: слить запрос в main или нажать Run workflow на ветке main должен он сам"
  main=$(github "rules/branches/main?per_page=100") && other=$(github "rules/branches/Main?per_page=100") &&
    all=$(github "rulesets?per_page=100") || die "GitHub не ответил про правила репозитория"
  jq -e 'any(.[]; .type == "pull_request" and .parameters.required_approving_review_count > 0
    and .parameters.require_code_owner_review == true)' <<<"$main" >/dev/null ||
    die "main не защищена: на GitHub выключено правило «вливать только с согласия $OWNER». Сайт не меняю"
  # Согласие можно обойти и сбоку. Mac не различает регистр и примет ветку Main за main, а метка origin/main её перекроет:
  # ночной робот собрал бы чужой код и отправил его в main от имени владельца
  jq -e 'any(.[]; .type == "creation")' <<<"$other" >/dev/null &&
    jq -e 'any(.[]; .target == "tag" and .enforcement == "active")' <<<"$all" >/dev/null ||
    die "На GitHub выключено правило про чужие ветки или про метки. Сайт не меняю"
fi

digest=$(github "actions/runs/$run/artifacts?per_page=100" | jq -r '
  [.artifacts[] | select(.expired == false and (.name | startswith("image-")))] | sort_by(.created_at) | last | .name // ""')
[[ $digest =~ ^image-[0-9a-f]{64}$ ]] ||
  die "У запуска $run нет отпечатка образа. GitHub хранит его 90 дней: старой версии нужна новая сборка"
image=$IMAGE@sha256:${digest#image-}
# ── конец проверок ──────────────────────────────────────────────────────────

limits=(--log-opt max-size=10m --log-opt max-file=3)
if [[ $target = preview ]]; then
  # Порт превью наружу не публикуется, nginx ходит на адрес контейнера
  name=pixeltool-preview label=preview at=172.25.0.10:3000 port='' vars=$PREVIEW_DIR/.env
  limits+=(--network pixeltool-preview --ip "${at%:*}" --cap-drop ALL --security-opt no-new-privileges --pids-limit 256
    --read-only --tmpfs /tmp:size=64m --tmpfs /app/.next/cache:size=64m
    --memory 512m --memory-swap 512m --oom-score-adj 800 --cpus 1)
  [[ $(d network inspect -f '{{.Internal}}' pixeltool-preview) = true ]] ||
    die "У сети превью есть выход наружу. Создайте её заново по deploy/README.md"
  d start pixeltool-preview-db >/dev/null || die "База превью не запустилась"
else
  name=pixeltool label=site at=127.0.0.1:3000 port=3000 vars=$HOME_DIR/.env.production
  limits+=(--network pixeltool-net)
fi
candidate=$name-candidate previous=$name-previous

# Чистим образы, только когда рядом никто не выкладывает: между шагами его образ бывает свободен, и Docker бы его отдал
exec 8>"$CI/lock-images"
flock -s -w 120 8 || die "Уборка старых образов не закончилась за две минуты"
work=$(mktemp -d "$CI/work.XXXXXX")
tidy() { # на сервере остаются три последние версии сайта и три превью: откату не нужен реестр. Занятый образ Docker не отдаст
  local site preview
  flock -n -x 8 || return
  site=$(d images "$IMAGE:site-*" --no-trunc --format '{{.ID}}') && preview=$(d images "$IMAGE:preview-*" --no-trunc --format '{{.ID}}') || return
  d images "$IMAGE" --no-trunc --format '{{.ID}}' | sort -u |
    grep -vxFf <(for list in "$site" "$preview"; do awk '!seen[$0]++ && ++n <= 3' <<<"$list"; done) | xargs -r timeout 60 docker rmi
}
cleanup() {
  local said=
  if [[ ${switching:-} ]]; then # скрипт остановили посреди переключения, сайт сейчас выключен
    undo
    said="Выкладку остановили посреди переключения. $result"
  fi
  d rm -fv "$candidate" >/dev/null 2>&1 || true
  tidy >/dev/null 2>&1 || true
  rm -rf "$work"
  [[ -z $said ]] || echo "$said" >&6
}
trap cleanup EXIT

# Вход в реестр только на время выкладки, общий конфиг Docker не меняем
export DOCKER_CONFIG=$work/docker
mkdir "$DOCKER_CONFIG"
d login ghcr.io -u "$OWNER" --password-stdin <<<"$token" >/dev/null 2>&1 || die "Реестр образов не пустил"
unset token

# Диск один на все сайты и базы, поэтому за местом следим и во время скачивания. Кончиться может и число файлов
room() { df -BG --output=avail,iavail "$HOME_DIR" | tail -n 1 | tr -d G; }
read -r space files < <(room) || true
((space >= 15 && files >= 1000000)) || die "На сервере свободно $space ГБ и место на $files файлов, нужно хотя бы 15 ГБ и миллион. Ничего не меняю"
fits() {
  local s f
  read -r s f < <(room)
  ((space - s <= 4 && files - f <= 500000))
}
timeout -k 5 300 docker pull -q "$image" >/dev/null 2>&1 &
pull=$!
while kill -0 "$pull" 2>/dev/null; do
  fits || { kill "$pull" || true; break; }
  sleep 1
done
wait "$pull" || problem=1
fits || die "Пока качался образ, на диске убыло больше 4 ГБ или полмиллиона файлов. Ничего не меняю"
[[ -z ${problem:-} ]] || die "Образ не скачался: $image"
if [[ $target = preview && $(d image inspect -f '{{len .Config.Volumes}}' "$image") != 0 ]]; then
  die "В образе объявлен VOLUME: это место на диске в обход запрета. Уберите его из Dockerfile"
fi

start() { # имя и порт на сервере, если он нужен
  d run -d --name "$1" --restart unless-stopped --env-file "$vars" -e RELEASE_TAG="$sha" --label "pixeltool.commit=$sha" \
    "${limits[@]}" ${2:+-p "127.0.0.1:$2:3000"} "$image" >/dev/null
}
code() { curl -s -o /dev/null --max-time 15 -w '%{http_code}' "http://$1$2" || true; }
pages() { # адрес: основные страницы открываются
  local path got
  for path in / /tools /tools/qr-generator /blog /robots.txt /sitemap.xml; do
    got=$(code "$1" "$path")
    [[ $got = 200 ]] || { problem="$path: ответ $got, нужен 200"; return 1; }
  done
}
healthy() { # адрес: отвечает именно эта версия, база доступна, страницы открываются
  local answer end=$((SECONDS + 60))
  until answer=$(curl -fsS --max-time 3 --max-filesize 10000 "http://$1/api/health" 2>/dev/null || true)
    [[ $answer = *"\"release\":\"$sha\""* ]]; do
    ((SECONDS < end)) || { problem="/api/health не ответил: приложение не запустилось или не видит базу"; return 1; }
    sleep 0.5
  done
  pages "$1"
}
report() { # журнал упавшего контейнера. У сайта он остаётся на сервере: репозиторий открыт, вывод GitHub видят все
  if [[ $target = preview ]]; then cat "$work/log" >&2; else
    mv "$work/log" "$CI/failed.log"
    echo "Журнал контейнера лежит на сервере: $CI/failed.log" >&2
  fi
}

# ── проверка рядом с сайтом ─────────────────────────────────────────────────
# Превью обходится без неё: короткая остановка там никому не мешает, а на втором экземпляре у сервера кончилась бы память
if [[ $target = production ]]; then
  d rm -fv "$candidate" >/dev/null 2>&1 || true
  if ! { start "$candidate" 3001 && healthy 127.0.0.1:3001; }; then
    d logs --tail 60 "$candidate" >"$work/log" 2>&1 || true
    report || true
    die "Новая версия не прошла проверку (${problem:-контейнер не запустился}). Всё работает на старой"
  fi
  # Вебвизор Метрики показывает старые записи с теми CSS и JS, что были в день визита. Поэтому файлы прошлых версий
  # копятся на сервере, и nginx отдаёт /_next/static/ оттуда. Новые кладём до переключения. Их читает nginx, отсюда umask.
  # Часть файлов у версий общая, а браузер хранит их год. Поэтому не пишем поверх, а подменяем готовые целиком
  static=$HOME_DIR/static-cache/_next/static
  (umask 022; mkdir -p "$static" "$work/static" && d cp -q "$candidate:/app/.next/static/." "$work/static/" &&
    cp -rlf "$work/static/." "$static/") || die "Файлы сборки не скопировались"
  find "$static" -type f -mtime +90 -delete || true
  d rm -fv "$candidate" >/dev/null 2>&1 || true
fi

# ── переключение. Пишем в конце: если GitHub отключится, вывод не должен оборвать возврат ─────
# Старую версию дальше зовём по номеру: имя pixeltool достанется новой
list=$(d ps -a --no-trunc --format '{{.Names}} {{.ID}}') || die "Docker не отвечает. Ничего не менял"
named() { awk -v name="$1" '$1 == name { print $2 }' <<<"$list"; }
running() { [[ $(d container inspect -f '{{.State.Running}}' "$1" 2>/dev/null) = true ]]; }
old=$(named "$name") rest=$(named "$previous")
if [[ $rest ]]; then
  # Остался от оборванной выкладки. Рабочая версия та, у которой открываются страницы
  if [[ $old ]] && running "$old" && pages "$at"; then
    d rm -fv "$rest" >/dev/null 2>&1 || die "Docker не убрал остаток прошлой выкладки $previous. Ничего не менял"
  else
    [[ -z $old ]] || d rm -fv "$old" >/dev/null 2>&1 || true
    old=$rest
  fi
fi
if [[ $old != "$rest" ]]; then
  d rename "$old" "$previous" || die "Docker не переименовал $name. Ничего не менял"
fi

# Возврат старой версии. Остановка, повисшая на минуту, может выполниться и после её запуска. Поэтому ждём пять хороших ответов
# подряд, а если Docker подводил, следим все пять минут и поднимаем её снова
back() {
  local new good=0 end=$((SECONDS + 300))
  while :; do
    if running "$old" && [[ $(code "$at" /) = 200 ]]; then
      good=$((good + 1))
    else
      good=0
      new=$(d container inspect -f '{{.Id}}' "$name" 2>/dev/null) || new=
      [[ -z $new ]] || d rm -fv "$new" >/dev/null 2>&1 || { late=1; d stop "$new" >/dev/null 2>&1 || true; }
      d start "$old" >/dev/null 2>&1 || late=1
    fi
    if ((SECONDS >= end)); then break; fi
    if [[ -z $late ]] && ((good >= 5)); then break; fi
    sleep 3
  done
  ((good > 0))
}
undo() { # возвращает старую версию и убирает новую. В result итог для человека
  if [[ -z $old ]]; then
    result="Возвращать было нечего"
  elif back; then
    result="Вернул старую"
    pages "$at" || result+=", но и на ней $problem"
  else
    switching=
    result="СТАРАЯ НЕ ОТВЕЧАЕТ, нужны руки: deploy/README.md, «Если Actions недоступен»"
    return
  fi
  switching= # сайту больше ничего не грозит, остались имена. Не выйдет: их поправит следующая выкладка
  d rm -fv "$name" >/dev/null 2>&1 || d stop "$name" >/dev/null 2>&1 || true
  [[ -z $old ]] || d rename "$old" "$name" >/dev/null 2>&1 || true
}
problem= switching=1
[[ -z $old ]] || d stop "$old" >/dev/null 2>&1 || { late=1 problem="Docker не остановил старую"; }
if [[ $problem ]] || ! { start "$name" "$port" && healthy "$at"; }; then
  why=${problem:-контейнер не запустился}
  d logs --tail 60 "$name" >"$work/log" 2>&1 || true
  undo
  report || true
  die "Новая версия не поднялась ($why). $result"
fi
switching=
[[ -z $old ]] || d rm -fv "$old" >/dev/null 2>&1 || true
d tag "$image" "$IMAGE:$label-$sha" || true # по этой метке версию находят при ручном откате
echo "ВЫЛОЖЕНО: $name работает на $sha"
exit
}
