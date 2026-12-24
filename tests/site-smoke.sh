#!/usr/bin/env bash
set -euo pipefail

base_url=${1:?Usage: bash tests/site-smoke.sh BASE_URL}
body=$(mktemp)
trap 'rm -f "$body"' EXIT

fail() {
  printf '%s\n' "$*" >&2
  exit 1
}

request() {
  local path=$1 expected_status=$2
  shift 2
  local response status
  response=$(curl --silent --show-error --globoff --max-time 5 \
    --output "$body" --write-out '%{http_code} %{content_type}' \
    "$@" "$base_url$path") || fail "Request failed: $path"
  read -r status content_type <<< "$response"
  [[ $status == "$expected_status" ]] ||
    fail "Expected HTTP $expected_status for $path, got $status"
}

expect_text() {
  local path=$1 text=$2
  shift 2
  request "$path" 200 "$@"
  [[ $content_type == text/html* ]] || fail "Expected HTML at $path, got $content_type"
  grep -Fq -- "$text" "$body" || fail "Expected '$text' at $path"
}

expect_next_asset() {
  local extension=$1
  local pattern="(/_next/static/[^\"[:space:]<>]+\\.$extension)\""
  [[ $home_html =~ $pattern ]] || fail "Homepage did not reference a Next.js .$extension asset"
  local asset=${BASH_REMATCH[1]}
  request "$asset" 200
  case "$extension:$content_type" in
    css:text/css*|js:text/javascript*|js:application/javascript*) ;;
    *) fail "Unexpected content type at $asset: $content_type" ;;
  esac
  [[ -s $body ]] || fail "Empty asset: $asset"
}

expect_text / "frontend/app developer in Sweden!" \
  --fail --retry 30 --retry-all-errors --retry-delay 1 --retry-max-time 60

home_html=$(<"$body")
expect_next_asset css
expect_next_asset js

expect_text /projects "Backspace"
expect_text /projects/backspace ">Backspace</h3>"
expect_text /tale-traveler/privacy-policy "Tale Traveler - Privacy Policy"
request /smoke-test-missing-page 404

request /assets/dude.glb 200
[[ $(head -c 4 "$body") == glTF ]] || fail "Invalid GLB at /assets/dude.glb"

printf 'Site smoke tests passed for %s\n' "$base_url"
