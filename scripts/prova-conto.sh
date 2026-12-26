#!/usr/bin/env bash
# Prova dell'account con Firebase finto: regole del database, poi i telefoni nel browser. Serve Java 11 o più.
# Uso: scripts/prova-conto.sh [cartella foto]. Gli strumenti si scaricano una volta in ${STRUMENTI:-/tmp/baratro-firebase}.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; W="${STRUMENTI:-/tmp/baratro-firebase}"; FOTO="${1:-}"
mkdir -p "$W/fb" "$W/ft"; [ -z "$FOTO" ] || mkdir -p "$FOTO"
[ -d "$W/ft/node_modules/firebase-tools" ] || (cd "$W/ft" && npm init -y >/dev/null && npm i --silent firebase-tools@14)
[ -d "$W/fb/node_modules/peer" ] || (cd "$W/fb" && npm init -y >/dev/null && npm i --silent firebase@12 @firebase/rules-unit-testing@5 peer)
cd "$W/fb"
cp "$ROOT/firebase/firestore.rules" .; cp "$ROOT/firebase/prova-regole.mjs" .
echo '{"firestore":{"rules":"firestore.rules"},"emulators":{"auth":{"host":"127.0.0.1","port":9099},"firestore":{"host":"127.0.0.1","port":8085},"ui":{"enabled":false},"singleProjectMode":true}}' > firebase.json
echo '{"apiKey":"finta","authDomain":"demo-baratro.firebaseapp.com","projectId":"demo-baratro","appId":"1:1:web:1"}' > config.json
"$ROOT/scripts/demo-pages.sh" "$W/demo" >/dev/null
export NODE_PATH="$W/fb/node_modules:$(npm root -g)"
"$W/ft/node_modules/.bin/firebase" emulators:exec --project demo-baratro \
  "REGOLE=firestore.rules node --test prova-regole.mjs && node '$ROOT/scripts/prova-conto.js' '$W/demo' config.json $FOTO"
