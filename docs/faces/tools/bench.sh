#!/bin/bash
# The face bench, waiting its turn: at most two test browsers run at once on this machine (the same two locks as tests/run.sh).
#   docs/faces/tools/bench.sh <out.png> ['?heads=0,8&views=0,35,90,180']
set -e
while :; do for L in /tmp/fl-test.lock /tmp/fl-test.lock.2; do exec 9>"$L"; if flock -n 9; then break 2; fi; done; sleep 2; done
exec node "$(dirname "$0")/bench.mjs" "$@"
