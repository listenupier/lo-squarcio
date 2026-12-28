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

I file escono già stretti con meshoptimizer: ci pensa `comprimi.mjs`, chiamato da solo (serve `node`). `node scripts/arredi3d/comprimi.mjs --dati file.js` ridà i dati com'erano.

## Arredi ricchi (`--ricco`)
`cuoci.py <strato> --ricco` scrive `art/arredi/strato_NNr.js`: gli stessi pezzi con assi, conci, smussi e superfici mosse (`ricco.py`), sotto un tetto di triangoli per tipo di pezzo (`TETTO`).
L'atlante tiene solo ombre strette, usura e venature: colore e materia li mettono le foto in `js/luce4.js`. Circa 2 minuti a strato su 4 core, se non gira altro.
Un pezzo nuovo va aggiunto a `strati.py`/`strati_b.py` e rifatto in tutte e due le versioni: una prova controlla che i pezzi siano gli stessi.

## Colori e stile
La texture ha solo forme, tre gradini d'ombra, trattini e filo di china. La tinta di ogni strato (scuro, medio, bagliore) e lo spessore
del contorno stanno in `js/stile3d.js`: per cambiare palette basta quel file, senza rigenerare nulla.
Il contorno degli arredi costa circa un 15-30% di disegno in più (misura con scheda grafica simulata): dal terzo livello di resa si spegne da solo.

## Stile v4
- I pacchetti di ChatGPT si montano con `scripts/asset/importa.py` (istruzioni in `scripts/asset/LEGGIMI.md`): figure, pietra, fondale e oggetti insieme.
- `cuoci_v4.py <strato-NN-oggetti.blend> <strato>`: solo gli oggetti 3D, `art/arredi/strato_NNv4.js` (1 minuto). Haldrim e Vessarak hanno i pezzi scelti a mano, gli altri la ricetta automatica.
- Se un comando sta appoggiato sopra la mappa, chi disegna l'interfaccia mette su `.board3d-wrap` le variabili CSS
  `--mappa-sopra`, `--mappa-sotto`, `--mappa-sinistra`, `--mappa-destra` (pixel coperti): il campo si centra in quel che resta.
- Gli strati senza disegni sono accesi con la pietra in prestito, che sparisce da sola quando il pacchetto è completo. `?strati=pronti` li mostra com'erano prima.

## Terreno, movimenti ed eroe 3D (stile v4)
- `js/terra4.js`: lastre, voragini e ciglio, calcolati dalla mappa. `js/gesti4.js`: respiro, passi, affondi, segni dei poteri (un potere nuovo va aggiunto a `POTERI`).
- Borin in 3D (il primo, con uno script suo): `python scripts/borin3d/fai_borin.py borin-fronte.png borin-retro.png [--prova cartella] [--blend file.blend]` scrive `art/scontro/borin3d.js`; poi alzare `VERSIONE` in `js/eroe3d.js`. Corpo, scheletro e movimenti sono in Blender, la pelle viene dai due disegni.

## Personaggi 3D dello scontro v4 (`scripts/eroi3d`)
`officina.py` è l'attrezzeria comune; un file per personaggio (`maren.py`, `sodd.py`...). Borin è più vecchio e sta in `scripts/borin3d`.
I due disegni (fronte e retro) valgono come due fotografie da telecamere note: danno la sagoma alla veste e la pelle a tutto il corpo.
- Costruire: `python scripts/eroi3d/maren.py <cartella dei disegni>` scrive `art/scontro/maren3d.js`. Con `--prova <cartella>` salva modello sovrapposto e atlante.
- Personaggio nuovo: file nuovo, nome in `CHI` di `js/eroe3d.js`, riga in `DIPINTE` di `js/scena4.js`. Dopo ogni modifica alzare `VERSIONE` in `js/eroe3d.js`.
- Bocciati da Pietro il 23 dic (volti schiacciati): di norma si vedono le figure dipinte, `?eroe=3d` mostra ancora i modelli. Non modellarne altri con questo metodo.
- Prova `?eroe=8lati` (24 dic): modello 3D fotografato da 8 lati, `node scripts/ottolati/fotografa.js <modello.glb> <nome> <cartella di three>`; le misure stampate vanno in `OTTO` di `js/scena4.js`. Per ora solo Borin.
- Eroi generici dipinti (54, pacchetto P1): misure in `GENERICI` di `js/scena4.js`; quelli rifatti con l'importatore vincono su queste.
