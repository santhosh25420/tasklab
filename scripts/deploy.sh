#!/usr/bin/env bash
set -euo pipefail

image="${1:?Usage: deploy.sh ghcr.io/OWNER/REPO@sha256:DIGEST}"
image_pattern='^ghcr[.]io/[a-z0-9_.-]+/[a-z0-9_.-]+@sha256:[a-f0-9]{64}$'
if [[ ! "$image" =~ $image_pattern ]]; then
  echo 'Supply the full immutable GHCR image reference from a successful CI run.' >&2
  exit 1
fi

deploy_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
export TASKLAB_IMAGE="$image"
compose=(docker compose --project-name tasklab --project-directory "$deploy_dir" -f "$deploy_dir/compose.yaml")

exec 9> "$deploy_dir/.deploy.lock"
if ! flock -n 9; then
  echo 'Another TaskLab deployment is in progress.' >&2
  exit 1
fi
"${compose[@]}" config --quiet

previous_container="$("${compose[@]}" ps --all --quiet frontend)"
previous_image=''
previous_port=''
if [[ -n "$previous_container" ]]; then
  previous_image="$(docker inspect --format '{{.Config.Image}}' "$previous_container")"
  if [[ ! "$previous_image" =~ $image_pattern || "${previous_image%@*}" != "${image%@*}" ]]; then
    echo 'Existing TaskLab container belongs to a different image source or uses a mutable tag.' >&2
    exit 1
  fi
  previous_port="$(docker inspect --format '{{(index (index .HostConfig.PortBindings "8080/tcp") 0).HostPort}}' "$previous_container")"
fi

verify_running_image() {
  local container expected actual address response
  container="$("${compose[@]}" ps --status running --quiet frontend)" || return 1
  [[ -n "$container" ]] || return 1
  expected="$(docker image inspect --format '{{.Id}}' "$TASKLAB_IMAGE")" || return 1
  actual="$(docker inspect --format '{{.Image}}' "$container")" || return 1
  [[ "$actual" == "$expected" ]] || return 1
  address="$("${compose[@]}" port frontend 8080)" || return 1
  response="$(curl -fsS --max-time 5 "http://$address/healthz")" || return 1
  [[ "$response" == ok ]]
}

"${compose[@]}" pull frontend
if "${compose[@]}" up --detach --pull never --wait --wait-timeout 60 frontend && verify_running_image; then
  echo "Deployed $TASKLAB_IMAGE"
  exit 0
fi

"${compose[@]}" logs --no-color --tail 100 frontend >&2 || true
if [[ -n "$previous_image" ]]; then
  echo "Deployment failed. Restoring $previous_image." >&2
  export TASKLAB_IMAGE="$previous_image" TASKLAB_PORT="$previous_port"
  if "${compose[@]}" up --detach --pull never --wait --wait-timeout 60 frontend && verify_running_image; then
    echo "Restored $previous_image" >&2
  else
    echo 'Rollback failed. Check the TaskLab container on the homelab host.' >&2
  fi
else
  echo 'First deployment failed. Removing its failed frontend container.' >&2
  "${compose[@]}" rm --stop --force frontend >&2 || true
fi
exit 1
