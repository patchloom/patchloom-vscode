#!/usr/bin/env bash
# Required ci status check. success and skipped are allowed.
# failure and cancelled are not. A failed path-filter job must not
# look like a docs-only pull request, where the matrix is skipped on purpose.
set -euo pipefail

if [[ $# -ne 5 ]]; then
  echo "usage: ci-gate-results.sh CHANGES UNIT BUILD INTEGRATION RELEASE" >&2
  exit 2
fi

changes="$1"
shift
if [[ "$changes" != "success" && "$changes" != "skipped" ]]; then
  echo "FAILED: changes reported '$changes'"
  exit 1
fi

for result in "$@"; do
  if [[ "$result" != "success" && "$result" != "skipped" ]]; then
    echo "FAILED: dependency reported '$result'"
    exit 1
  fi
done

echo "CI gate passed."
