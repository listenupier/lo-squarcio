# Luce viva nello scontro (tutti i 12 strati)

Accesa di norma dal 26 dicembre 2026, insieme ai materiali fotografici. `?luce=spenta` mostra lo scontro com'era.
La luce viene dal luogo (Pietro, 24 dic): una fonte ferma, di solito fuori campo, in alto a destra dietro la scena. Niente fiamme sospese o che seguono chi è di turno: se una fiamma si vede ha un sostegno. I colori di ogni strato stanno in `LUOGHI`. Con `?luce=spenta` il gioco disegna la stessa identica immagine di prima.
Tutti i valori stanno in `GRAFICA`, in cima a `js/luce4.js` (è il «GRAPHICS_CONFIG» del prompt di Pietro).

## Oggetti e materiali

| Oggetto | Materiale | Prima |
|---|---|---|
| Pavimento e ciglio | pietra | aveva crepe e rilievo, ma con una luce fissa |
| Barili, casse, passerella, argano, gru | legno | piatto, grigio |
| Cerchi, chiodi, pali e tetto dei lampioni, perni | ferro nudo e ruggine | piatto, uguale al legno |
| Rotoli, legature, tamburo dell'argano | corda | piatta, grigia |
| Basi, pilastri, arcate, muri rotti | pietra | piatta |
| Vetri dei lampioni | vetro acceso | bianco fisso |
| Eroi e nemici | figure dipinte (pelle, stoffa) | luce uguale ovunque |

Strati 1 e 2: la materia di ogni pezzo si riconosce dalla tinta della texture (`riconosci`). Strati 3-12, con gli arredi vecchi: dal nome del modello (`daNome`), con in più osso, carne e verde; un modello ha una materia sola.

## Come funziona dal 27 dicembre (HDR)

Pietro (27 dic): la luce era piatta. Prima ogni pezzo della scena veniva schiacciato subito tra 0 e 1; ora:

1. **HDR vero.** Gli shader scrivono anche valori oltre il bianco (`esciF`), la tela intermedia li conserva, e la curva da pellicola (`curvaF`) arriva una volta sola, alla fine, dopo il bagliore. Sotto 0,7 la curva non tocca niente: scritte, anelli e caselle restano del loro colore. Dove il passaggio finale è spento (resa 3 e 4) la curva si applica nello shader.
2. **Due luci che si contrastano.** Una luce del luogo di taglio, da dietro a destra (`chiave`, spesso fredda), e i lumi caldi che si vedono (`calda`). Il resto è buio (`ombra`). Ogni strato ha i suoi colori in `LUOGHI`.
3. **I lumi illuminano davvero.** Fino a 4 per campo, calano col quadrato della distanza. Le ombre degli arredi davanti a ogni lume sono calcolate una volta per mappa (`cuoci`) e poi costano una lettura sola; anche il buio negli angoli è cotto così. Chi si muove fa ombra davanti ai lumi (`corpiF`).
4. **Ombre delle figure.** La luce del luogo ha un'ombra morbida e vera della sagoma, passi e arma compresi (`ombreVive`): toglie solo quella luce, quindi accanto a una lanterna si riempie di caldo.
5. **Acqua, pozze, brace.** L'acqua riflette cielo, luna e lanterne; il suolo umido (`bagnato`) specchia i lumi; la brace supera il bianco e brilla.
6. **Lampo.** Un colpo o una magia illumina suolo e figure per un attimo, col colore del suo elemento (`V.lampo`).
7. **Corpi 3D** (`LUCE_CORPO`): normali vere, rilievo ricavato dal disegno, luce di taglio. **Armi con materiali fisici**: `V.vesteFisica(materiale)`, che conserva quello che il materiale faceva già, e `V.ambiente()` per i riflessi.

Con la luce viva il velo sulle caselle raggiungibili è molto più leggero: era lui, in parte, a schiarire tutto.

Usura: sporco nelle conche e vicino a terra, spigoli più chiari, polvere in alto, pozze umide. Le impronte sono solo una ruvidità diversa sulla pietra calpestata.
File toccati: `js/luce4.js` (nuovo), `js/scena4.js`, `js/board3d.js`, `js/arredi3d.js`, `index.html`, `test/luce4.test.js`.

## Valori

Stanno solo in `GRAFICA` e `LUOGHI`, in cima a `js/luce4.js`, con una riga di spiegazione ciascuno.

## Nitidezza, nemici e caricamento (26 dicembre 2026)

- Nitidezza nel passaggio finale (gradini 1 e 2), che guarda il contrasto attorno e non fa aloni. La grana arriva dopo, o verrebbe esagerata.
- Le figure leggono la loro immagine un gradino più nitido. Sul telefono una figura è alta circa 130 px sulla tela e il suo file 512: a limitare la nitidezza è la risoluzione della tela, non il disegno.
- Le miniature 3D dei nemici senza figura dipinta prendono la stessa luce (`LUCE_MODELLO`), con un filo scuro al posto del contorno rosso.
- Una luce di riempimento (`schiarita`) tiene leggibili le figure lontane dal fuoco; i punti chiarissimi del suolo si abbassano.
- La scena si costruisce una volta sola, quando pietra, foto e arredi sono arrivati (`mettiInAttesa` in `js/board3d.js`, al massimo `ATTESA_MS`), e poi compare in dissolvenza.
- Quando la resa scende le ombre restano: toglierle faceva rifare tutti gli shader, un blocco di quasi due secondi in pieno scontro.
- `?resa=1..4` fissa il livello di resa, per confrontare.

Misure del 26 dicembre su scheda integrata Intel UHD, schermo 844×390 a densità 3, strato 1, `?fotogrammi` acceso (mediana): resa 1 44 fotogrammi al secondo, resa 2 67, resa 3 133. È un PC, non un telefono.

## Costo

Misurato solo con una scheda grafica simulata (27 dic, telefono 844×390, densità 2), quindi valgono i rapporti e non i tempi: rispetto alla luce del 26 dicembre, resa 1 e resa 3 costano uguale, resa 2 circa il 12% in più.
Il gioco scende di gradino da solo quando il dispositivo rallenta. I 60 fotogrammi al secondo NON sono verificati su un telefono vero.

## Materiali fotografici

Accesi con la luce viva; `?materiali=calcolati` li spegne. Foto CC0 di Poly Haven per pietra, legno, ferro e tela, e un suolo diverso per ogni strato (`SUOLI` in `js/materiali4.js`).
Dove il suolo non è a lastre il terreno diventa continuo (`unito` in `js/terra4.js`). Se le foto non arrivano restano i materiali calcolati.
Cambiare una foto: `scripts/materiali/scarica.py`, poi `VERSIONE` in `js/materiali4.js` e la tabella in `ASSETS.md`.
Prova sul telefono: aggiungere `&fotogrammi` per vedere i fotogrammi al secondo.

### La forma dei luoghi (`js/luoghi4.js`)

Con gli stessi parametri ogni strato ha anche dintorni suoi: molo sull'acqua, cengia sulla nebbia, zattere di tetti, spiaggia, ballatoio nel vuoto, conca d'ossa.
Seguono le voci «ambiente» di `scripts/asset/strati.json`. Una riga di `FORME` per strato: il profilo del terreno, il liquido attorno e quel che ci cresce o giace.
Il campo resta piano e le caselle non cambiano: nessuna regola del gioco dipende da questo file.
Costo con scheda grafica simulata: come la luce viva da sola, entro l'errore di misura.

### Oggetti e pavimenti propri, strati 3-12 (28 dicembre 2026)

- Gli strati ancora senza disegni usano gli arredi ricchi: `art/arredi/strato_NNr.js`, fatti con `cuoci.py <strato> --ricco` (`scripts/arredi3d/ricco.py`). Stessi pezzi, stesse caselle, ma assi e conci separati, spigoli consumati, superfici mosse. Se `RICCHI` in `js/scena4.js` non elenca lo strato si torna agli arredi di prima; senza luce viva pure.
- Ogni vertice dice di che cosa è fatto (legno, tela, pietra, ferro, osso, carne, verde): la luce non deve più indovinarlo dal colore. Carne e osso hanno pieghe e solchi calcolati.
- `segno` in `SUOLI` (`js/materiali4.js`) aggiunge alla foto quello che le manca: `marmo` a scacchi, `griglia` di ferro con il vuoto sotto, `feltro` cucito, `polvere`. I disegni stanno in `SEGNI` (`js/luce4.js`).
- Trappola: three r149 lascia `cameraPosition` a zero nei materiali Lambert. I riflessi puntavano al centro del campo invece che a chi guarda. Negli shader usare sempre `OCCHIO`; c'è una prova che lo controlla.
- Le lanterne basse illuminano come se la fiamma stesse almeno a mezza casella (`BASSO`): più in basso facevano strisce rasoterra.
- Peso: circa 0,7-1,1 MB a strato, se ne scarica uno per volta. Mai provato su un telefono vero.
