# I corpi 3D dei personaggi creati

Un corpo solo che cambia forma, e pezzi (abiti, capelli, barbe, corna) che si adattano da soli a ogni corpo. In gioco li monta `js/persona3d.js`, li muove `js/corpo3d.js`.

## Da dove vengono i dati
Tutto CC0 (nessun obbligo, uso libero), comunità MakeHuman:
- corpo, forme, ossa e pesi: `makehuman/data` del deposito ufficiale su GitHub (`3dobjs/base.obj`, `targets/`, `rigs/`);
- pelli, capelli, abiti: pacchetti `*_cc0.zip` da `https://files.makehumancommunity.org/asset_packs/` (makehuman_system_assets, suits02, bodyparts01, bodyparts05, shoes01, shirts01, gloves01, hats02).
Il programma MakeHuman è AGPL: qui non c'è una riga del suo codice, i file si leggono da capo.
Il ferro dell'elmo è fatto in codice: l'immagine originale portava l'indirizzo di un sito di sfondi, quindi non si usa.

## Come si rifanno
`MH_DATI` = cartella `data/`, `MH_PACCHI` = cartella dei pacchetti aperti. Un zip aperto è roba di altri: python con `-I` se si lavora dentro quelle cartelle.

    python3 esporta.py                  # tutto (circa 25 secondi)
    python3 esporta.py saio corpi pelli # solo quello che serve
    python3 prova.py foglio.jpg         # i 18 corpi in grigio

    python3 corpi_soli.py goliath       # solo corpi e pelli di un popolo, senza i pacchetti degli abiti In `razze.py` la voce `punte` (fuori, su, dietro) allunga le orecchie a punta oltre le forme di MakeHuman (goblin, hobgoblin).

- `razze.py`: com'è fatto ogni popolo (proporzioni, orecchie, mento…). `corpi.py`: corpo finito, ossa, punto della presa, muso del dragonide.
- `pezzi.py`: elenco dei pezzi. Per aggiungerne uno: una riga qui, l'eventuale colore in `immagini.py`, e chi lo indossa in `veste()` di `js/persona3d.js`.
- `immagini.py`: colori spenti, squame, ferro, cuoio trapuntato. Stoffe e capelli escono grigi: la tinta la mette il gioco.
- `snellisci.py`: toglie triangoli senza spostare punti. Un personaggio intero sta tra 16 e 28 mila.

- `volto.py`: il viso dipinto sulla pelle (ombre, sopracciglia, barba rasata, attaccatura). Lo sguardo duro sta in `razze.py`.

## Trappole
- Il viso non si alleggerisce (`intatti` in `snellisci.py`): togliendo triangoli i due lati venivano diversi, bocca e naso storti. Lo controlla una prova.
- I legami fra abito e corpo con numeri enormi (triangoli quasi piatti) sparano punte lontano: `lega()` li rifà sui tre punti di pelle più vicini.
- Sotto un'immagine senza trasparenza il fondo del foglio deve essere opaco, altrimenti la luce di contorno accende le cuciture.
- La figura è accesa solo con `?eroe=vero`.

## Pezzi fatti da noi e scudi
- `nostri.py`: corazza, spallacci, bracciali, schinieri, mantelli, pelliccia, tabarro, faretra, tracolla, cintura, fusciacca. Forma e immagine nascono in codice; si esportano come gli altri: `python3 esporta.py pettorale faretra`.
- `scudi.py`: due immagini (tondo; goccia per paladino e chierico). Forma, posto sull'avambraccio e guardia sono in `js/scudo3d.js`.
- Capelli lunghi e mantello si bucano a vicenda: `veste()` non li mette insieme. Sotto il mantello lungo il tabarro ha solo il davanti.
- Lo scudo si gira col polso perche' guardi sempre avanti: non e' fissato rigido all'osso, altrimenti in parata guarda il soffitto.
- `drago.py`: la testa del dragonide, un pezzo solo al posto di quella umana (sezioni lungo il muso, corna, cresta, denti, occhi), rigida: tutti i punti legati agli stessi tre.
- `tuniche.py`: cosa sta sopra la tunica (stola con le rune, crepe accese, collo alto, catene, talismani, campanelle). Una striscia sul davanti va legata alla sua gamba, mai all'altra: se no a ogni passo si strappa.

## Mostri
`python3 mostri.py gruvar` rifà Gruvar, l'unico mostro ancora ricavato dal corpo di MakeHuman (`js/mostri3d.js`). Tutti gli altri hanno lo scheletro loro.

## Veyrn, un mostro che non è un uomo deformato
`python3 veyrn.py` (due secondi) fa da solo forma, pelle e ossa: non usa il corpo di MakeHuman. Le ossa sono una catena di 28 dalla coda alla testa più 4 per i petali del fiore che ha per testa; i nomi stanno in `nomi` dentro `corpi/veyrn.bin`, e `cosa.base` in `js/serpe3d.js` dice quale pezzo fa da corpo. Lo muove `js/serpe3d.js`: ogni posa è la strada del corpo, le lunghezze si rimettono giuste a partire dalla testa. Lo stesso modo va bene per altri mostri senza braccia e gambe. `LUNGO`, `CATENA` e `LEMBI` devono essere uguali nei due file.

## Mostri con lo scheletro loro (dal secondo strato in poi)
- `creatura.py` è la cassetta degli attrezzi: `tubo`, `piastra`, `foglio`, `spina`, `palla` e la classe `Creatura` (ossa con nomi scelti da noi, pesi secondo la distanza dall'osso). Un file per mostro: `marchak.py`, `ombrell.py`, `sivane.py`, `dovren.py`, `isvar.py`, `pellun.py`, `moroth.py`, `sarvik.py`; ognuno si lancia da solo e scrive corpo, pezzi e pelle in circa 2 secondi.
- Le mosse stanno in `js/bestie3d.js`: `attesa`, `corri`, `colpo` (urto sempre a 0,37), `urto`, `caduta`. Gli arti cercano da soli il punto dato (`arti`), il resto sono gradi per osso (`r`).
- `guscio` mette una crosta strappata su una parte del corpo, `corteccia` è il legno. `s` nella posa stacca un pezzo dal suo posto (gli spicchi di Moroth), `rolla` gira una lama sul suo asse (Sarvik).
- Il mostro deve staccare dal pavimento del suo strato: nel bosco il verde sparisce, serve legno grigio.
- La pelle va disegnata con poco rilievo e poche righe: dall'alto e con la luce delle lanterne le pieghe fitte diventano alghe o legno. Guardarla sulla mappa, non solo sul banco.
- Dopo ogni modifica a `.bin` o `.webp`: cambiare `VERSIONE` in `js/persona3d.js`.

## In quali strati il 3D è acceso
- `VERI` in `js/scena4.js` elenca gli strati col 3D di norma (da 0 a 11: tutti e dodici). Spegnere tutto: `VERI = []`. Solo una partita: `?eroe=dipinto`.
- Uno strato entra in `VERI` solo quando tutti i suoi nemici hanno il modello: lo controlla `test/scena4.test.js`. Se manca un modello, o il telefono resta sotto i 24 fotogrammi al secondo anche alla resa minima, tornano tutti alle figure piatte insieme (`tutti3d` in `js/board3d.js`).

## Carte e figure piatte dei mostri
Dopo ogni mostro nuovo o ritoccato: `NODE_PATH=$(npm root -g) node scripts/personaggi3d/carte.js /tmp/carte nome…`, poi `python3 scripts/personaggi3d/carte.py /tmp/carte`. Fanno `art/nemico_NN_nome.webp` (schede, ordine di turno) e `art/scontro/nome-fronte|retro.webp` (telefoni lenti); le righe stampate vanno in `DIPINTE` di `js/scena4.js` al posto di quelle vecchie, e si alza `VERSIONE`. Senza nomi le rifà tutte. Le carte disegnate da ChatGPT (elenco in `carte-disegnate.txt`) si montano con `carte.py cartella disegni` e le foto non le coprono più.

## Teste prese dai volti dipinti (in prova, `?volti=nuovi`)
`python3 teste.py umano_m` mostra la testa da cinque lati, `python3 esporta.py testa_umano_m testa_elfo_f` la esporta. I ritagli dei dipinti sono in `volti/`.
- Come funziona: coppie di punti (maglia, dipinto) in `TESTE`; `ritratto.py` ne ricava il punto di vista, tira la maglia finché combacia col dipinto e ne legge i colori. La forma vera segue il dipinto solo in parte (`forma`): seguirlo del tutto di fronte dava un viso smunto.
- Un dipinto di tre quarti si specchia. Vicino alla mezzeria non si legge il dipinto (è già l'altro sopracciglio): si continua dai lati. Dove il dipinto non arriva (nuca, sotto il mento) si allungano i suoi toni, con la grana di una foto CC0.
- `Vista` accetta anche una vista di fronte o dell'altro lato: serve ancora unire più viste in `immagine()`.
- Capelli: la stessa pelle della testa rialzata, piena; al bordo rientra, quindi l'attaccatura è quella dipinta e non seghetta. Mai lamine trasparenti.
- Il collo non si muove: l'orlo resta sul corpo e lì il colore torna a quello del corpo. I pochi triangoli del collo che sparirebbero con la testa vecchia li ridisegna il pezzo.

## Mostri rifatti dal disegno (Harkul, Sodd, Veyrn, 28 dic)
Le carte di questi tre usano i disegni di ChatGPT, quindi il 3D deve somigliare a quelli. `harkul.py` e `sodd.py` (con `creatura.py`, mosse in `js/bestie3d.js`) e `veyrn.py`.
- Le pelli vengono dal disegno: `disegni/<nome>_<materia>.webp` sono ritagli piccoli (50-100 punti) presi dove la superficie è pulita; `tessuto.py` li cuce in una superficie grande (`ritaglio`, `cuci`). Vale per ogni mostro che avrà un disegno approvato: è il modo più rapido per avere gli stessi colori.
- Mai specchiare i ritagli: vengono fuori spine di pesce. Un ritaglio con pieghe grandi si ripete a vista: meglio uno quasi piatto.
- Una palla vuole l'immagine stesa attorno (`sfera` in `sodd.py`), se no le macchie si stirano e sembra una zucca.
- Pelo: ciocche a due colonne (3 triangoli l'una), circa 1500 per Sodd.

## Pezzi stretti con meshoptimizer
`node scripts/personaggi3d/comprimi.mjs art/persona3d/pezzi/mirak.bin` stringe un pezzo senza perdite; `--prima file.bin > x` lo ridà com'era. Dal 29 dicembre lo sono tutti tranne `corpo.bin`. Il gioco legge tutti e due i tipi, ma una prova diventa rossa se un pezzo resta largo.
- Chi rifà un pezzo lo riscrive largo: va stretto di nuovo, poi si alza `VERSIONE` in `js/persona3d.js`.
- `teste.py` legge `corpo.bin` da sé e conosce solo il tipo largo: quello non va stretto.

## Armature addosso (`armature.py`)
Pezzi `piastre_*`, `cuoio_*` e i mantelli `*_arm` (più staccati dalla schiena): `esporta.py <pezzi>`, poi `comprimi.mjs`. Quale armatura del gioco usa quali pezzi: `ARMATURE` in `js/persona3d.js`.
Trappole: busto e giubba NON si alleggeriscono (tetto in `SNELLI` sopra i loro triangoli), altrimenti la cucitura sulla schiena si strappa; sotto l'armatura la cotta tiene solo collo e maniche (`corta`); il nano con la barba lunga è il più pesante, 31.400 triangoli su 32.000.
Le altre sette stanno in `corazze.py` (sagoma e colore diversi per ognuna, per riconoscerle dall'alto); `corazze.maniche()` rifà le due stoffe delle maniche. Figure del negozio: `foto_armature.js`, dagli stessi pezzi. Scudi: `scudi.py` e `forma()` in `js/scudo3d.js`, quattro forme secondo il peso dell'armatura.

## Teste di bestia e pezzi di razza (28 dic)
`bestie.py` fa le forme (teste di uomo lucertola, coboldo, kenku e tabaxi, code, zanne del bugbear, dischi del ferrato); `pezzi_soli.py <nomi>` riscrive solo quelle, `corpi_soli.py <razze>` solo corpi e pelli. Le razze con il muso stanno in `MUSI` di `js/dnd5e/aspetto5e.js` e in `MUSO` di `js/persona3d.js`: niente elmo, capelli, barba.
