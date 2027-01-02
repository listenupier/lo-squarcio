# Mappa 3D: mura, esterni, zoom (2 gennaio 2027)

Chiesto da Pietro: mappe più belle, più 3D, più grandi, interattive, zoom dentro la stanza, anche esterni; stanze coperte all'inizio, da aprire con le azioni.

## Che cosa c'è
- `js/mura.js`: muri pietra per pietra, pilastri, costoloni, roccia attorno. La roccia è una superficie sola: l'altezza dipende dal punto, così due caselle vicine combaciano (c'è una prova).
- `js/esterni.js`: tabella `APERTI` (luogo → stanza → ambiente: strada, porto, frutteto, grotta, alto). Un esterno si vede solo se la sua stanza è scoperta. Per aggiungerne uno basta una riga, o una voce in `CONFINI` e `CINTE`.
- `js/board3d.js`: prospettiva più forte (`CAMPO`), la vista si abbassa avvicinandosi. Rotella e pizzico entrano dove puntano; tocco sul nome della stanza, due tocchi su una casella libera o il tasto la inquadrano; due dita o il tasto destro girano la vista.
- `js/luce4.js`: otto lumi con ombra al computer, quattro dove si tocca; al chiuso la luna quasi sparisce.
- Telefono (`RICCO()` falso): pietre più grandi, metà foglie. Limite di prova: 40.000 vertici, 50.000 il frutteto.

## Che cosa non cambia
Caselle, porte, mosse, mostri, durata: identici. I salvataggi restano validi.

## Trappole
- Una tinta che manca da `TINTA` dà coordinate `NaN` senza errori: il colore sembra giusto sul computer e non altrove. La prova di `esplora3d` lo prende.
- Le foto con tutte le stanze aperte sono viste di prova: a Pietro si mostra la partita vera.

## Manca
Telefoni veri, fluidità misurata, sale con più caselle, mappa degli scontri normali, gli altri undici strati.
