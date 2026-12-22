# Pedine 3D

- `figure.py`: attrezzi (corpo, mantelli, armi, teste). `eroi.py`: 12 corpi di classe; le teste di razza si montano nel gioco.
- `nemici.py`: 48 nemici, 2 boss, 10 alleati. L'id dopo `@ped` è lo stesso di `js/dnd5e/nemici-v2.js` (alleati: `CHI` in `bivi_v2.js`).
- `cuoci_pedine.py`: genera `art/pedine/<gruppo>.js`. Stesso ambiente Python di `scripts/arredi3d`.

```
/tmp/bv/bin/python -B scripts/pedine3d/cuoci_pedine.py eroi --prova /tmp     # oppure 1..12, boss, alleati
```

Dopo una modifica cambia `VERSIONE` in `js/pedine3d.js`. Se un file manca, nel gioco resta il ritratto.
Nemici: base a stella col filo d'osso, barra a punta e una punta rossa sopra. Eroi e alleati: disco tondo verde acqua. Così si distinguono anche senza vedere i colori.
Tutti i modelli sono originali.
