#!/usr/bin/env bash
# Pubblica la demo: costruisce, controlla, sostituisce SOLO demo-v2/ su gh-pages, commit e push.
# Uso: scripts/pubblica-demo.sh "messaggio"
# Pubblicare sempre così: chi ha il gioco installato rifiuta una cartella copiata a metà e resta alla versione di prima.
set -euo pipefail
MSG="${1:?serve il messaggio}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"
[ -z "$(git status --porcelain)" ] || { echo "ci sono modifiche non salvate in un commit"; exit 1; }
git fetch -q origin dnd5e-merge
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/dnd5e-merge)" ] || { echo "HEAD non è origin/dnd5e-merge: prima push o pull, o si pubblica una versione senza il lavoro degli altri"; exit 1; }
T="$(mktemp -d)"; trap 'cd "$ROOT"; git worktree remove --force "$T/pagine" 2>/dev/null || true; rm -rf "$T"' EXIT
scripts/demo-pages.sh "$T/demo"
git fetch -q origin gh-pages
git worktree add -q --detach "$T/pagine" origin/gh-pages
rm -rf "$T/pagine/demo-v2"; cp -r "$T/demo" "$T/pagine/demo-v2"
python3 scripts/app-installabile.py --controlla "$T/pagine/demo-v2"
cd "$T/pagine"; git add -A demo-v2
git commit -q -m "deploy(demo-v2): $MSG"
git push -q origin HEAD:gh-pages
echo "pubblicato: $(git rev-parse --short HEAD)"
