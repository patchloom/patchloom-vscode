#!/usr/bin/env bash
# Result combinations for scripts/ci-gate-results.sh.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
gate="$root/scripts/ci-gate-results.sh"

check() {
  local want="$1"
  shift
  set +e
  local out
  out="$(bash "$gate" "$@" 2>&1)"
  local code=$?
  set -e
  if [[ "$code" != "$want" ]]; then
    echo "want exit $want, got $code: $out" >&2
    exit 1
  fi
}

check 0 success success success success skipped
check 0 success skipped skipped skipped skipped
check 0 skipped success success success skipped
check 1 failure skipped skipped skipped skipped
check 1 cancelled skipped skipped skipped skipped
check 1 success failure success success skipped
check 1 success success cancelled success skipped
check 2
echo "ci-gate-results tests passed"
