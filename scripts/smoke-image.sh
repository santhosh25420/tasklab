#!/usr/bin/env bash
set -euo pipefail

image="${1:?Usage: bash scripts/smoke-image.sh IMAGE}"
container="$(docker run --detach --publish 127.0.0.1::8080 "$image")"
trap 'docker rm --force "$container" >/dev/null' EXIT

address="$(docker port "$container" 8080/tcp)"
url="http://$address"
health=''
for ((attempt=1; attempt<=30; attempt++)); do
  if health="$(curl --fail --silent --max-time 2 "$url/healthz")" && [[ "$health" == ok ]]; then
    break
  fi
  sleep 1
done

if [[ "$health" != ok ]]; then
  docker logs --tail 100 "$container" >&2
  exit 1
fi

index="$(curl -fsS --max-time 10 "$url/")"
[[ "$index" == *'<app-root></app-root>'* ]]
[[ "$(curl -fsS --max-time 10 "$url/organisations/northstar-labs")" == "$index" ]]

bundle="$(grep -oE 'main-[[:alnum:]]+\.js' <<< "$index")"
curl -fsS --max-time 10 -o /dev/null "$url/$bundle"
[[ "$(curl -sS --max-time 10 -o /dev/null -w '%{http_code}' "$url/missing.js")" == 404 ]]
echo 'TaskLab image passed health, landing page, deep link, and asset checks.'
