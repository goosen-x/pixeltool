#!/bin/bash
# Выкладка PixelTool на goosen. На сервере это /root/pixeltool/ci/deploy.sh, ставит его туда только Дмитрий.
# Файл в репозитории — копия для чтения: правка здесь на сервере ничего не меняет.
#
# GitHub Actions входит ключом, который умеет запускать только этот скрипт (command= в authorized_keys).
# Клиент называет «<коммит> <номер запуска>», на вход подаётся временный токен этого запуска. Словам запускающего
# скрипт не верит, всё спрашивает у GitHub, и куда выкладывать, решает по ветке запуска:
#   dev  → pixeltool-preview 127.0.0.1:3002 → preview.pixeltool.pro
#   main → pixeltool         127.0.0.1:3000 → pixeltool.pro
#
# В main код попадает только с согласия владельца: так настроено правило ветки, и перед каждой выкладкой скрипт
# проверяет, что оно включено. Образ берётся по отпечатку, который записала сборка этого же запуска:
# метку в реестре может переписать любой, у кого есть доступ к репозиторию.
#
# Код из dev никто не смотрел. Поэтому у превью своя сеть и своя база, нет ключей сайта и урезаны права.
set -euo pipefail
umask 077

REPO=goosen-x/pixeltool
OWNER=goosen-x
IMAGE=ghcr.io/$REPO
API=https://api.github.com
HOME_DIR=/root/pixeltool
PREVIEW_DIR=/root/pixeltool-preview
CI=$HOME_DIR/ci

die() { echo "$*" >&2; exit 1; }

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
  rules=$(github "rules/branches/main?per_page=100") || die "GitHub не ответил про защиту main"
  jq -e 'any(.[]; .type == "pull_request" and .parameters.required_approving_review_count > 0
    and .parameters.require_code_owner_review == true)' <<<"$rules" >/dev/null ||
    die "main не защищена: на GitHub выключено правило «вливать только с согласия $OWNER». Сайт не меняю"
fi

digest=$(github "actions/runs/$run/artifacts?per_page=100" | jq -r '
  [.artifacts[] | select(.expired == false and (.name | startswith("image-")))] | sort_by(.created_at) | last | .name // ""')
[[ $digest =~ ^image-[0-9a-f]{64}$ ]] ||
  die "У запуска $run нет отпечатка образа. GitHub хранит его 90 дней: старой версии нужна новая сборка"
image=$IMAGE@sha256:${digest#image-}
# ── конец проверок ──────────────────────────────────────────────────────────

if [[ $target = preview ]]; then
  name=pixeltool-preview port=3002 candidate_port=3003 vars=$PREVIEW_DIR/.env
  limits=(--network pixeltool-preview --memory 512m --cpus 1 --pids-limit 256 --cap-drop ALL --security-opt no-new-privileges)
  docker start pixeltool-preview-db >/dev/null || die "База превью не запустилась"
else
  name=pixeltool port=3000 candidate_port=3001 vars=$HOME_DIR/.env.production
  limits=(--network pixeltool-net)
fi
limits+=(--log-opt max-size=10m --log-opt max-file=3)
candidate=$name-candidate previous=$name-previous

work=$(mktemp -d "$CI/work.XXXXXX")
cleanup() {
  docker rm -f "$candidate" >/dev/null 2>&1 || true
  rm -rf "$work"
}
trap cleanup EXIT

# Вход в реестр только на время выкладки, общий конфиг Docker не меняем
export DOCKER_CONFIG=$work/docker
mkdir "$DOCKER_CONFIG"
timeout 60 docker login ghcr.io -u "$OWNER" --password-stdin <<<"$token" >/dev/null 2>&1 || die "Реестр образов не пустил"
unset token
timeout 300 docker pull -q "$image" >/dev/null || die "Образ не скачался: $image"

start() { # имя порт
  docker run -d --name "$1" --restart unless-stopped --env-file "$vars" -e RELEASE_TAG="$sha" --label "pixeltool.commit=$sha" \
    "${limits[@]}" -p "127.0.0.1:$2:3000" "$image" >/dev/null
}
code() { curl -s -o /dev/null --max-time 15 -w '%{http_code}' "http://127.0.0.1:$1$2" || true; }
problem=
healthy() { # порт: отвечает именно эта версия, база доступна, основные страницы открываются
  local answer path got end=$((SECONDS + 60))
  until answer=$(curl -fsS --max-time 3 --max-filesize 10000 "http://127.0.0.1:$1/api/health" 2>/dev/null || true)
    [[ $answer = *"\"release\":\"$sha\""* ]]; do
    ((SECONDS < end)) || { problem="/api/health не ответил: приложение не запустилось или не видит базу"; return 1; }
    sleep 0.5
  done
  for path in / /tools /tools/qr-generator /blog /robots.txt /sitemap.xml; do
    got=$(code "$1" "$path")
    [[ $got = 200 ]] || { problem="$path: ответ $got, нужен 200"; return 1; }
  done
}
report() { # журнал упавшего контейнера. У сайта он остаётся на сервере: репозиторий открыт, вывод GitHub видят все
  if [[ $target = preview ]]; then cat "$work/log" >&2; else
    mv "$work/log" "$CI/failed.log"
    echo "Журнал контейнера лежит на сервере: $CI/failed.log" >&2
  fi
}

# ── проверка рядом с сайтом ─────────────────────────────────────────────────
docker rm -f "$candidate" >/dev/null 2>&1 || true
if ! { start "$candidate" "$candidate_port" && healthy "$candidate_port"; }; then
  docker logs --tail 60 "$candidate" >"$work/log" 2>&1 || true
  report
  die "Новая версия не прошла проверку (${problem:-контейнер не запустился}). Всё работает на старой"
fi

if [[ $target = production ]]; then
  # Вебвизор Метрики показывает старые записи с теми CSS и JS, что были в день визита. Поэтому файлы прошлых версий
  # копятся на сервере, и nginx отдаёт /_next/static/ оттуда. Новые кладём до переключения. Их читает nginx, отсюда umask
  static=$HOME_DIR/static-cache/_next/static
  (umask 022; mkdir -p "$static"; docker cp -q "$candidate:/app/.next/static/." "$static/") || die "Файлы сборки не скопировались"
  find "$static" -type f -mtime +90 -delete || true
fi
docker rm -f "$candidate" >/dev/null

# ── переключение. Пишем в конце: если GitHub отключится, вывод не должен оборвать возврат ─────
exists() { docker container inspect "$1" >/dev/null 2>&1; } # просто inspect нашёл бы и образ с таким именем
if exists "$previous"; then
  # Остался от оборванной выкладки. Рабочая версия та, что сейчас отвечает
  if exists "$name" && [[ $(code "$port" /) = 200 ]]; then docker rm -f "$previous" >/dev/null; else docker rm -f "$name" >/dev/null 2>&1 || true; fi
fi
if exists "$name"; then docker rename "$name" "$previous"; fi
docker stop "$previous" >/dev/null 2>&1 || true
problem=
if ! { start "$name" "$port" && healthy "$port"; }; then
  docker logs --tail 60 "$name" >"$work/log" 2>&1 || true
  docker rm -f "$name" >/dev/null 2>&1 || true
  back="Возвращать было нечего"
  if exists "$previous"; then
    docker rename "$previous" "$name"
    docker start "$name" >/dev/null
    back="Вернул старую"
  fi
  report
  die "Новая версия не поднялась (${problem:-контейнер не запустился}). $back"
fi
docker rm -f "$previous" >/dev/null 2>&1 || true

# Старые образы: оставляем шесть последних, занятые Docker сам не отдаст
docker images "$IMAGE" --no-trunc --format '{{.ID}}' | awk '!seen[$0]++' | tail -n +7 | xargs -r docker rmi >/dev/null 2>&1 || true
echo "ВЫЛОЖЕНО: $name работает на $sha"
