#!/usr/bin/env bash
# Demo online multi-telefono della campagna v2, per GitHub Pages in una sottocartella (es. demo-v2/).
# Uso: scripts/demo-pages.sh <cartella di uscita>
# - come scripts/anteprima.sh, ma con PeerJS attivo: ogni giocatore entra dal proprio telefono;
# - window.SQ_ANTEPRIMA={campagna:'v2'} forza la campagna v2 (senza modalità locale);
# - immagini: art/ di questo branch copiata, il resto dal branch arte (raw.githubusercontent);
# - codici tavolo PeerJS con prefisso proprio, per non incrociarsi con il gioco già online.
set -euo pipefail
OUT="${1:?serve la cartella di uscita}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
rm -rf "$OUT"; mkdir -p "$OUT"
cd "$ROOT"
cp -r index.html versus.html css fonts js lib sfx data "$OUT"/
mkdir -p "$OUT/art"; cp -r art/. "$OUT/art/"; rm -f "$OUT/art/_provino.png"
sed -i "s#let prefisso='squarcio-v2-'#let prefisso='baratro-demo-v2-'#" "$OUT/js/net.js"
grep -q "baratro-demo-v2-" "$OUT/js/net.js" || { echo "prefisso PeerJS non sostituito"; exit 1; }
python3 - "$OUT/index.html" <<'PY'
import sys
p=sys.argv[1];s=open(p,encoding='utf8').read()
i=s.index('<script')
import re,time
v=time.strftime('%Y%m%d%H%M')
# stesso numero di versione su tutti i css e js: chi ha già aperto la demo non mescola file vecchi e nuovi
s=re.sub(r'((?:href|src)="(?:css|js|lib)/[^"?]+)(?:\?v=[^"]*)?"',lambda m:m.group(1)+'?v='+v+'"',s)
i=s.index('<script')
s=s[:i]+"<script>window.SQ_ANTEPRIMA={campagna:'v2'};</script>\n"+s[i:]
open(p,'w',encoding='utf8').write(s)
PY
echo "demo pronta in $OUT ($(find "$OUT" -type f | wc -l) file, $(du -sh "$OUT" | cut -f1))"
