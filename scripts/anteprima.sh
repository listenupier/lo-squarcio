#!/usr/bin/env bash
# Anteprima statica del gioco con la campagna v2, per un solo telefono, senza toccare gh-pages.
# Uso: scripts/anteprima.sh <cartella di uscita>
# - copia i file del gioco e le immagini (branch arte + art/ di questo branch) nella cartella;
# - img.js legge tutte le immagini da art/ (nessun server esterno);
# - window.SQ_ANTEPRIMA forza la campagna v2 e la modalità locale (senza PeerJS).
set -euo pipefail
OUT="${1:?serve la cartella di uscita}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
rm -rf "$OUT"; mkdir -p "$OUT"
cd "$ROOT"
cp -r index.html css fonts js lib sfx data "$OUT"/
mkdir -p "$OUT/art"
if git rev-parse -q --verify origin/arte >/dev/null; then git archive origin/arte art | tar -x -C "$OUT"; fi
cp -r art/. "$OUT/art/"
rm -f "$OUT/art/_provino.png"
sed -i "s#const BASE='https://raw.githubusercontent.com/listenupier/lo-squarcio/arte/art/';#const BASE='art/';#" "$OUT/js/img.js"
python3 - "$OUT/index.html" <<'PY'
import sys,re
p=sys.argv[1];s=open(p,encoding='utf8').read()
flag="<script>window.SQ_ANTEPRIMA={campagna:'v2',locale:true};</script>\n"
i=s.index('<script')
s=s[:i]+flag+s[i:]
if 'claude:search' not in s:
    s=re.sub(r'(</title>)',r'\1\n<meta name="claude:search" content="Anteprima giocabile di un gioco di ruolo dark fantasy cooperativo in italiano. Si crea un personaggio e si scende capitolo dopo capitolo, votando le scelte con carte illustrate a inchiostro e acquerello.">',s,count=1)
open(p,'w',encoding='utf8').write(s)
PY
echo "anteprima pronta in $OUT ($(find "$OUT" -type f | wc -l) file, $(du -sh "$OUT" | cut -f1))"
