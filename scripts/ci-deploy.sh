#!/usr/bin/env bash
# Последний шаг в GitHub Actions: попросить сервер выложить собранный образ.
# DEPLOY_KEY умеет только это. Что можно выложить и куда, решает сервер (deploy/goosen-deploy.sh).
set -euo pipefail
: "${DEPLOY_KEY:?нет ключа выкладки: проверьте секрет репозитория DEPLOY_KEY}"
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
install -m 600 /dev/null "$dir/key"
printf '%s\n' "$DEPLOY_KEY" > "$dir/key"
echo "pixeltool.pro ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIFThOCj4I3rcmzVEFmdAR1h+HdcTfEPn/fngqco6aR8m" > "$dir/known"

ssh -i "$dir/key" -o IdentitiesOnly=yes -o UserKnownHostsFile="$dir/known" -o StrictHostKeyChecking=yes \
  -o ConnectTimeout=20 -o ServerAliveInterval=15 root@pixeltool.pro "$GITHUB_SHA $GITHUB_RUN_ID" <<<"$RUN_TOKEN"
