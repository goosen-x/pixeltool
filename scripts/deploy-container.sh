#!/bin/sh
# Выкладка образа PixelTool на goosen. Запускает GitHub Actions по SSH, руками тоже можно (deploy/README.md).
#   production: main → pixeltool          127.0.0.1:3000 → pixeltool.pro
#   preview:    dev  → pixeltool-preview  127.0.0.1:3002 → preview.pixeltool.pro
# Сначала рядом поднимается кандидат. Сайт переключается, только если тот прошёл проверку.
set -eu

# У прода лимита памяти нет и не было. Порты 3020-3023 занимает SkillQuiz
case "$DEPLOY_ENV:$TAG" in
  preview:preview-*) name=pixeltool-preview; port=3002; candidate_port=3003; memory='--memory 512m'; mine='^preview-' ;;
  production:[0-9a-f]*) name=pixeltool; port=3000; candidate_port=3001; memory=; mine='-v ^preview-' ;;
  *) echo "Неизвестное окружение или тег образа" >&2; exit 1 ;;
esac
candidate="$name-candidate"
previous="$name-previous"
test "$IMAGE" = ghcr.io/goosen-x/pixeltool
printf '%s\n' "${TAG#preview-}" | grep -Eq '^[0-9a-f]{40}$'

# Ручной откат и выкладка из GitHub не должны переключать один контейнер одновременно
exec 9>"$HOME/pixeltool/.deploy-$DEPLOY_ENV.lock"
flock -w 300 9 || { echo "Другая выкладка ещё идёт" >&2; exit 1; }

start() { # имя порт
  docker run -d --name "$1" --restart unless-stopped --network pixeltool-net \
    --env-file "$HOME/pixeltool/.env.$DEPLOY_ENV" -e RELEASE_TAG="$TAG" \
    -p "127.0.0.1:$2:3000" $memory "$IMAGE:$TAG" >/dev/null
}
healthy() { # порт
  for _ in $(seq 1 30); do
    if curl -fsS --max-time 3 "http://127.0.0.1:$1/api/health" 2>/dev/null | grep -q "\"release\":\"$TAG\""; then return 0; fi
    sleep 2
  done
  curl -sS --max-time 3 "http://127.0.0.1:$1/api/health" >&2 || true
  return 1
}
fail() {
  echo "Кандидат не прошёл проверку: $1. Сайт работает на старой версии" >&2
  docker logs --tail 40 "$candidate" || true
  exit 1
}

docker pull -q "$IMAGE:$TAG"
docker network create pixeltool-net >/dev/null 2>&1 || true

docker rm -f "$candidate" >/dev/null 2>&1 || true
trap 'docker rm -f "$candidate" >/dev/null 2>&1 || true' EXIT
start "$candidate" "$candidate_port" || fail "контейнер не запустился"
healthy "$candidate_port" || fail /api/health
for path in / /tools /tools/qr-generator /blog /robots.txt /sitemap.xml; do
  code=$(curl -s -o /dev/null --max-time 15 -w '%{http_code}' "http://127.0.0.1:$candidate_port$path" || true)
  [ "$code" = 200 ] || fail "$path → $code"
done

# Вебвизор Метрики показывает старые записи с теми CSS и JS, что были в день визита. Поэтому файлы
# прошлых версий копятся на хосте, и nginx отдаёт /_next/static/ оттуда. Новые кладём до переключения
if [ "$DEPLOY_ENV" = production ]; then
  static="$HOME/pixeltool/static-cache/_next/static"
  mkdir -p "$static"
  docker cp "$candidate:/app/.next/static/." "$static/"
  find "$static" -type f -mtime +90 -delete || true
fi

# Переключение. Старый контейнер остаётся до проверки нового, чтобы было куда вернуться
if docker inspect "$previous" >/dev/null 2>&1; then
  # Остался от оборванного переключения: рабочая версия здесь, а под основным именем непроверенная
  docker rm -f "$name" >/dev/null 2>&1 || true
elif docker inspect "$name" >/dev/null 2>&1; then
  docker rename "$name" "$previous"
fi
docker stop "$previous" >/dev/null 2>&1 || true
if ! { start "$name" "$port" && healthy "$port"; }; then
  # Сначала возврат, потом вывод: если GitHub отключился, первая же строка вывода убивает скрипт
  result="Новая версия не поднялась"
  logs=$(docker logs --tail 40 "$name" 2>&1 || true)
  docker rm -f "$name" >/dev/null 2>&1 || true
  if docker inspect "$previous" >/dev/null 2>&1; then
    docker rename "$previous" "$name"
    docker start "$name" >/dev/null
    result="$result. Вернул старую"
  fi
  printf '%s\n' "$logs" "$result" >&2
  exit 1
fi
docker rm -f "$previous" >/dev/null 2>&1 || true

# Оставляем 5 последних образов этого окружения, второе не трогаем
docker images "$IMAGE" --format '{{.Tag}}' | grep $mine | tail -n +6 |
  xargs -r -I{} docker rmi "$IMAGE:{}" >/dev/null 2>&1 || true
echo "$name работает на $TAG"
