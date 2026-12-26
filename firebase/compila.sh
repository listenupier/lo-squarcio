#!/usr/bin/env bash
# Compila firebase/servizio.js con la libreria di Firebase in lib/firebase-conto.min.js (un file solo, senza npm nel gioco).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
cd "$T"; npm init -y >/dev/null; npm i --silent firebase@12 esbuild@0.25
cp "$ROOT/firebase/servizio.js" .
npx esbuild servizio.js --bundle --minify --format=iife --global-name=SQ_FIREBASE_SERVIZIO --target=es2020 --legal-comments=none \
  --banner:js="/* Firebase JS SDK, Google, licenza Apache 2.0. Sorgente: firebase/servizio.js, si rifà con firebase/compila.sh */" --outfile="$ROOT/lib/firebase-conto.min.js"
