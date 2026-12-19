#!/bin/bash
# Publish dist/app to the gh-pages branch (GitHub Pages). Expects that branch checked out as a worktree beside the repository:
#   git fetch origin gh-pages:refs/remotes/origin/gh-pages && git worktree add -B gh-pages ../first-light-pages refs/remotes/origin/gh-pages
set -e
cd "$(dirname "$0")/.."; ROOT=$(pwd); PAGES="${1:-$ROOT/../first-light-pages}"
python3 tools/build.py
cp dist/app/* "$PAGES/"
cd "$PAGES" && git add -A && git commit -qm "${2:-Build $(git -C "$ROOT" log --oneline -1)}" && git push -q origin gh-pages && git log --oneline -1
