# Montare un pacchetto di ChatGPT

Procedimento, uguale per ogni consegna:

1. **Controllo**, senza toccare il gioco: `python3 scripts/asset/importa.py pacchetto.zip`
2. Guardare `/tmp/asset/foglio.jpg`: il programma non vede facce schiacciate, scritte dentro le immagini o costumi diversi tra fronte e retro. Questo passo resta a occhio.
3. Se c'è da rifare qualcosa, in fondo al rapporto c'è il testo da dare a Pietro per ChatGPT. I pezzi buoni si montano lo stesso.
4. **Montaggio**: lo stesso comando con `--monta`. Converte, copia in `art/`, scrive misure ed elenco in `js/asset4.js` e alza la versione. Uno strato lascia i pezzi provvisori da solo quando ha pietra, fondale e oggetti; le armi speciali quando ci sono tutte.
5. `node --test test/*.test.js`, uno sguardo allo scontro (`?locale&demo=scontro5e&strato=N&giocatori=4`), commit, poi `scripts/pubblica-demo.sh "messaggio"`. I nemici e gli eroi passano ai disegni uno per uno: non serve averli tutti.

Per i pacchetti con oggetti 3D serve Blender come modulo, una volta sola: `python3.13 -m venv /tmp/bv && /tmp/bv/bin/pip install bpy pillow numpy`, poi si usa `/tmp/bv/bin/python` al posto di `python3`. Circa un minuto a strato.

## Cosa manca
- `node scripts/asset/elenco.js` riassunto, `--tutto` con i nomi dei file. L'elenco nasce dai dati del gioco: una scena o un nemico nuovo ci entra da solo.
- `node scripts/asset/elenco.js --ambienti` stampa la richiesta che viene PRIMA: un'immagine d'insieme per ogni strato da 3 a 12, da far scegliere a Pietro. Non si montano: si allegano poi alla richiesta dello strato. Suolo, forma, dintorni e luce stanno in `strati.json`, voce `ambiente`, e finiscono in tutte e due le richieste.
- `node scripts/asset/elenco.js --prompt 5` stampa la richiesta per lo strato 5 (da 3 a 12), con nomi e misure giusti. Gli oggetti di ogni strato e il loro uso sono in `strati.json`; `si_usa` è quello che nello scontro si può far cadere o rovesciare, e deve arrivare con quel nome.

## Nomi riconosciuti
La cartella non conta, il nome sì.

| File | Cosa diventa |
|---|---|
| `strato-NN-pavimento.png`, `-pavimento-rotto.png` e i due `-rilievo.png`, `strato-NN-fondale.png`, `strato-NN-oggetti.blend` | mappa dello strato |
| `strato-NN-oggetti-extra.blend` | oggetti in più per uno strato già montato: si aggiungono agli altri. Rimontarlo sostituisce gli extra di prima; rimontare solo `-oggetti.blend` li toglie (il rapporto avvisa) |
| `<razza>-<uomo o donna>-<corazzato, leggero, incantatore o nome della classe>-fronte.png` e `-retro.png` | figura per razza e classe. Vale anche per razze e classi che nel gioco non ci sono: si monta, e si vede il giorno in cui la razza o la classe viene aggiunta (solo con il sì di Pietro). Altezze in `STATURE` di `importa.py` |
| `<nemico>-fronte.png` e `<nemico>-retro.png` (anche `ecomante`, gli eroi, `elfo-uomo-leggero`...) | figura nello scontro |
| `scena_<id>`, `finale_<id>`, `cap_NN`, `nemico_NN_<nome>`, `pg_...`, `em_...` | illustrazioni e ritratti |
| `o_<id>.png` | disegno dell'arma speciale |
| `.svg` col nome di un potere, incantesimo o condizione | icona, ripulita da script e metadati (`luce` e `scudo` solo dentro una cartella «incantesimi») |

Non passano di qui, si montano a mano: schermate e componenti dell'interfaccia, effetti animati, volti quadrati, figure degli alleati (il gioco le cerca come `alleato-<id>`).

## Finché non arrivano i disegni
I dieci strati mancanti si vedono già nello stile nuovo (Pietro, 24 dicembre): pietra di Haldrim o Vessarak, vecchi arredi senza colore, vecchio sfondo in grigio (`strato-NN-fondale-provvisorio.webp`). Acqua, sangue e brace sono disegnati dal gioco (`LIQUIDI` in `js/scena4.js`, scelti da `pericolo` in `js/arredi3d.js`). I nemici sono le miniature vecchie, con un filo rosso attorno alla sagoma. `?strati=pronti` li mostra com'erano prima.

Prove dell'importatore: `python3 scripts/asset/prova.py`.

## Volti e tinta provvisoria (26 dicembre 2026)
- `scripts/asset/busti.py`: ricava da `p1-kit` i busti `art/volti/<razza>-<genere>-<veste>.webp`. Il volto di ogni eroe segue la figura che ha sulla mappa (`voltoDipinto` in `js/ui.js`). Terzo argomento: la cartella dei modelli Real-ESRGAN, che li rende nitidi (nota in testa allo script).
- `scripts/asset/patina.py`: porta i vecchi disegni a china (sfondi, scene, capitoli, creature) nei colori dell'interfaccia. È un ripiego: quando arriva il disegno nuovo si sostituisce il file e non si rilancia lo script su quel nome.
