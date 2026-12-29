#!/bin/bash
# Build the test page, serve it on port $FL_PORT (8767 if unset), and run the checks in a headless browser.
#   tests/run.sh                      every check
#   tests/run.sh menu camp-day        just those
#   tests/run.sh sit                         sitting down, seated at the mess and getting up: pictures and heights
#   tests/run.sh food                        food on the plates at the mess, the tray in your hands, your own plate: pictures
#   tests/run.sh orders                      the orders slip, the corner note after it, and the Orders list: pictures
#   tests/run.sh talk                        a conversation: a line typing out, the replies, an answer: pictures
#   tests/run.sh sharp                       the look test's Sharp button on a screen like the phone: a picture at each step
#   tests/run.sh turn <name>                 a man standing easy steps round to a new heading: the way he faces all through, how far his feet go, pictures (FL_SIGNS=1,-1 tries both recordings each way)
#   tests/run.sh crawl <name>                a man crawling under the wire: is he on the ground, do his elbows and knees stay put, pictures
#   tests/run.sh hud                         phone screen sizes: overlapping buttons, and men still upright after a long stand
#   tests/run.sh shots '<views json>' [phone]   screenshots into tests/.out
# The libraries come from $FL_NODE_MODULES (three@0.170.0 and @dgreenheck/ez-tree@1.1.0); Playwright and Chrome are expected
# where this workspace has them (see the import at the top of each check).
set -e
# One test browser at a time across every copy of the game: three at once run the machine out of memory. A run waits here for its turn.
while :; do for L in /tmp/fl-test.lock /tmp/fl-test.lock.2; do exec 9>"$L"; if flock -n 9; then break 2; fi; done; sleep 4; done   # two test browsers at most, across every copy
cd "$(dirname "$0")/.."; ROOT=$(pwd); TR="$ROOT/tests/.root"; mkdir -p "$TR" "$ROOT/tests/.out"
[ -e "$TR/node_modules" ] || ln -s "${FL_NODE_MODULES:-/home/claude/real/node_modules}" "$TR/node_modules"
for f in sky_rgb.png sky_e.png soldier.json; do [ -e "$TR/$f" ] || ln -s "$ROOT/assets/$f" "$TR/$f"; done
python3 tools/build.py --test "$TR"
(cd "$TR" && exec python3 -m http.server ${FL_PORT:-8767} >/dev/null 2>&1 9>&-) & SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT; sleep 1.5
cd "$ROOT/tests/.out"
if [ "$1" = shots ]; then node "$ROOT/tests/shots.mjs" "$2" $3; exit; fi
if [ "$1" = probe-look ]; then node "$ROOT/tests/probe_look.mjs" "$2"; exit; fi
if [ "$1" = probe ]; then node "$ROOT/tests/probe.mjs" "$2"; exit; fi
if [ "$1" = faces ]; then node "$ROOT/tests/faces.mjs" "${2:-desktop}" $3 $4; exit; fi
if [ "$1" = feet ]; then FL_ONLY=feet node "$ROOT/tests/crawl.mjs" "${2:-t}"; exit; fi
if [ "$1" = start ]; then FL_ONLY=start node "$ROOT/tests/crawl.mjs" "${2:-t}"; exit; fi
if [ "$1" = turn ]; then FL_ONLY=turn node "$ROOT/tests/crawl.mjs" "${2:-t}"; exit; fi
if [ "$1" = crawl ]; then node "$ROOT/tests/crawl.mjs" "${2:-c}"; exit; fi
if [ "$1" = walk ]; then node "$ROOT/tests/walk.mjs" "${2:-w}" "${3:-desktop}" $4; exit; fi
if [ "$1" = studio ]; then node "$ROOT/tests/studio.mjs" "$2"; exit; fi
if [ "$1" = sit ]; then node "$ROOT/tests/sit.mjs"; exit; fi
if [ "$1" = counts ]; then node "$ROOT/tests/counts.mjs"; exit; fi
if [ "$1" = neck ]; then node "$ROOT/tests/neck.mjs" "${2:-a}"; exit; fi
if [ "$1" = neck2 ]; then node "$ROOT/tests/neck2.mjs" "${2:-a}"; exit; fi
if [ "$1" = stand ]; then node "$ROOT/tests/stand.mjs" "${2:-a}"; exit; fi
if [ "$1" = walk ]; then node "$ROOT/tests/walk.mjs" "${2:-a}"; exit; fi
if [ "$1" = aim ]; then node "$ROOT/tests/aim.mjs" "$2"; exit; fi
if [ "$1" = sleepers ]; then node "$ROOT/tests/sleepers.mjs" "$2"; exit; fi
if [ "$1" = named ]; then node "$ROOT/tests/named.mjs" "$2"; exit; fi
if [ "$1" = body ]; then node "$ROOT/tests/body.mjs" "$2"; exit; fi
if [ "$1" = flicker ]; then node "$ROOT/tests/flicker.mjs" "$2"; exit; fi
if [ "$1" = smoke ]; then node "$ROOT/tests/smoke.mjs"; exit; fi
if [ "$1" = acts ]; then node "$ROOT/tests/acts.mjs"; exit; fi
if [ "$1" = gl ]; then node "$ROOT/tests/gl.mjs" "$2"; exit; fi
if [ "$1" = perf ]; then node "$ROOT/tests/perf.mjs" "$2"; exit; fi
if [ "$1" = sharp ]; then node "$ROOT/tests/sharp.mjs"; exit; fi
if [ "$1" = crowd ]; then node "$ROOT/tests/crowd.mjs" "$2"; exit; fi
if [ "$1" = pose ]; then node "$ROOT/tests/pose.mjs" "$2"; exit; fi
if [ "$1" = route ]; then node "$ROOT/tests/route.mjs"; exit; fi
if [ "$1" = mem ]; then node "$ROOT/tests/mem.mjs" "$2"; exit; fi
if [ "$1" = same ]; then node "$ROOT/tests/same.mjs" "$2" "$3"; exit; fi
if [ "$1" = opening ]; then node "$ROOT/tests/opening.mjs" "$2"; exit; fi
if [ "$1" = dice ]; then node "$ROOT/tests/dice.mjs" "$2"; exit; fi
if [ "$1" = fig ]; then node "$ROOT/tests/fig.mjs" "$2" "$3" "$4"; exit; fi
if [ "$1" = talk ]; then node "$ROOT/tests/talk.mjs"; exit; fi
if [ "$1" = arena-aid ]; then node "$ROOT/tests/arena_aid.mjs" "${2:-w}" "${3:-130}" "${4:-}"; exit; fi
if [ "$1" = arena-seq ]; then node "$ROOT/tests/arena_seq.mjs" "${2:-q}" "${3:-6}" "${4:-12}"; exit; fi
if [ "$1" = arena ]; then node "$ROOT/tests/arena.mjs" "${2:-a}" "${3:-40}" $4; exit; fi
if [ "$1" = scene ]; then node "$ROOT/tests/scene.mjs"; exit; fi
if [ "$1" = bottle ]; then node "$ROOT/tests/bottle.mjs"; exit; fi
if [ "$1" = inspect ]; then node "$ROOT/tests/inspect.mjs"; exit; fi
if [ "$1" = orders ]; then node "$ROOT/tests/orders.mjs"; exit; fi
if [ "$1" = food ]; then node "$ROOT/tests/food.mjs"; exit; fi
if [ "$1" = hud ]; then node "$ROOT/tests/hud.mjs"; exit; fi
if [ "$1" = look ]; then node "$ROOT/tests/look.mjs" "${2:-desktop}" $3; exit; fi
for t in ${@:-menu bunk camp-day first-day routines meal}; do echo "== $t"; node "$ROOT/tests/$t.mjs"; done
