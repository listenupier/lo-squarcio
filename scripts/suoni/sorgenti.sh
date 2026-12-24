#!/usr/bin/env bash
# Scarica le registrazioni libere usate da scripts/suoni/genera.py dai pacchetti di Ubuntu (serve apt).
# Uso: scripts/suoni/sorgenti.sh <cartella>
set -euo pipefail
OUT="${1:?serve la cartella di uscita}"
mkdir -p "$OUT"; cd "$OUT"
for p in sonic-pi-samples minetest-data fluid-soundfont-gm; do
  apt-get download "$p"
  mkdir -p "$p"; dpkg-deb -x "$p"_*.deb "$p"
done
