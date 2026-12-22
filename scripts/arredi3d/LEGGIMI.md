# Arredi 3D del tabellone

- `pezzi.py`: pezzi di base (pietre, archi, casse, barili, alberi, ossa, denti…).
- `strati.py`, `strati_b.py`: cosa c'è in ognuno dei 12 strati e com'è il pavimento.
- `cuoci.py`: genera `art/arredi/strato_NN.js` (geometria leggera + texture a china e tinte piatte).

```
python3.13 -m venv /tmp/bv && /tmp/bv/bin/pip install bpy pillow
/tmp/bv/bin/python -B scripts/arredi3d/cuoci.py 0 --prova /tmp   # strato 1, circa 2 minuti su 4 core
```

`--prova` salva anche un foglio con tutti i pezzi, per controllarli a vista.
Dopo una modifica cambia `VERSIONE` in `js/arredi3d.js`, così i telefoni riscaricano i file.

Tipi di pezzo: `blocco` e `blocco2` riempiono una o due caselle piene (coperture); `minuto` sta a terra e deve restare sotto 0,3 caselle;
`pozza` va nelle caselle pericolose; `fondo` è lo scenario alto dietro al campo; `bordo` quello basso davanti; `luce` segna le luci della stanza.
Le regole del gioco non cambiano: le caselle piene le decide sempre `js/mapgen.js`.

## Colori e stile
La texture ha solo forme, tre gradini d'ombra, trattini e filo di china. La tinta di ogni strato (scuro, medio, bagliore) e lo spessore
del contorno stanno in `js/stile3d.js`: per cambiare palette basta quel file, senza rigenerare nulla.
Il contorno degli arredi costa circa un 15-30% di disegno in più (misura con scheda grafica simulata): dal terzo livello di resa si spegne da solo.
