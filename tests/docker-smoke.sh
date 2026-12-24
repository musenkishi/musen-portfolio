#!/usr/bin/env bash
set -euo pipefail

image=${1:?Usage: bash tests/docker-smoke.sh IMAGE}
container=$(docker run --detach --publish 127.0.0.1::3000 "$image")

cleanup() {
  local result=$?
  if (( result != 0 )); then
    docker logs "$container" >&2 || printf 'Could not read container logs\n' >&2
  fi
  docker rm -f "$container" >/dev/null
}
trap cleanup EXIT

address=$(docker port "$container" 3000/tcp)
bash "$(dirname "$0")/site-smoke.sh" "http://$address"

printf 'Docker smoke tests passed for %s\n' "$image"
