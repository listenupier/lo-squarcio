#!/usr/bin/env bash
# Pubblica main su gh-pages (senza art/: le immagini vengono dal ramo arte). Uso: scripts/deploy.sh
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
node test/rules.test.js >/dev/null && node test/campagna.test.js >/dev/null
T=$(mktemp -d); git fetch -q origin gh-pages
git worktree add -q "$T" origin/gh-pages --detach; cd "$T"; git checkout -q -B gh-pages origin/gh-pages
rm -rf css docs fonts js lib sfx test index.html README.md CREDITS.md
for x in css docs fonts js lib sfx test index.html README.md CREDITS.md; do cp -r "$OLDPWD/$x" .; done
git add -A; git diff --cached --quiet || git commit -q -m "Deploy da main $(git -C "$OLDPWD" rev-parse --short HEAD)"
git push -q origin gh-pages; cd "$OLDPWD"; git worktree remove --force "$T"; echo deploy ok
