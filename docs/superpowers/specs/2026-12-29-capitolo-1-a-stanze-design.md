# La storia a stanze: scopi in fila, luoghi calmi, capitolo 1

Pietro (29 dic): la storia non deve essere immagini 2D con scelte, ma stanze che si aprono piano piano, con gli indizi, partendo tutti dallo stesso posto. Un capitolo alla volta.

## Motore (js/dnd5e/esplora5e.js)
- `passi`: gli scopi di un luogo, uno dopo l'altro. Senza `passi` vale `[{tipo:'pezzi'}]` (com'era il capitolo 2).
  - `pezzi`: trovare i pezzi e portarli alla meta.
  - `scelta` + `id`: quella scelta va fatta.
  - `arriva` + `celle`: due eroi su tre dentro quelle caselle. Si conta a ogni passo, non solo a fine giro.
  - Restano per i capitoli 3 e 4: `proteggi`, `ferma`.
- `calmo: true`: nessun mostro, nessun allarme, nessuna paura. Niente «Vittoria», niente bottino: solo la storia che va avanti.
- Scelte: `da` (da quale scopo si vedono), `aspetto` (persona in 3D), `sparisce`. Ogni via può avere `prova` {ab, cd} e `ko`, `solo` (chi può), `indizi` (quanti ne costa), e lasciare `segno`, `xp`, `lumite`, `san`, `allarme`.
- `agguato`: il capo del capitolo non sta in una stanza: scende quando una via ha `fa:'sveglia'`. `fa:'debole'` gli toglie un quinto della Vita.
- `sapute`: segni della storia che valgono qui dentro (un indizio in più all'inizio).
- `arredi`: cose che si vedono e basta.
- I premi (`frutti`) arrivano solo se il luogo si vince: chi perde riprova da capo e non incassa due volte.

## Storia (js/campagna.js)
- Una scena può avere `dentro` {luogo, scontro, vai, copre}: invece di mostrarsi, apre il luogo. `copre` = le scene che quel luogo racconta, per il Diario.
- Le scene vecchie RESTANO: chi ha salvato a metà capitolo le finisce com'erano. Lo controlla `test/capitolo1-stanze.test.js`.

## Capitolo 1
1. `c01_sala` apre **Aldrenn, la sala e la via** (calmo): Caldrith Venn aspetta una risposta, poi la via dei lampioni, poi la porta bassa. Insegna: muoversi, aprire, parlare.
2. `c01_scale` apre **Le cantine di Haldrim**: l'uomo senza ombra, i segni sulla cera, la cassa, che cosa farne, poi di corsa alle scale. Insegna: spartirsi le cose, cercare, rumore, paura, eludere.
3. `c01_risalita` apre **La piazzetta, dopo** (calmo): Caldrith prende la cassa.
