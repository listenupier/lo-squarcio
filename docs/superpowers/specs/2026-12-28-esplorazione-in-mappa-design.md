# Scontri a stanze: esplorare la mappa dall'alto

Richiesta di Pietro (28 dic 2026): più giocabilità sulla mappa, «più stanze navigabili dall'alto», avendo come riferimento il gioco da tavola Le Case della Follia. Si prendono solo i meccanismi, mai nomi, testi o disegni.

## Che cosa si prende
| Nel gioco da tavola | Qui |
|---|---|
| Si parte da una stanza, il resto si scopre | Le stanze chiuse hanno il coperchio nero; aprire una porta lo toglie per tutti |
| Due azioni a testa, nell'ordine che si vuole | Passi, una porta al turno (gratis) e un'azione: esaminare o combattere |
| Prima tutti gli investigatori, poi i mostri, poi gli eventi | Tutti gli eroi insieme (anche in otto), poi i nemici, poi il luogo reagisce |
| Segnalini da cercare, con prova | Punti da esaminare: con calma (prova) oppure in fretta (sicuro, ma fa rumore) |
| Il tempo gioca contro | Allarme: sale a ogni giro e a ogni rumore; il prossimo evento è sempre annunciato |
| Obiettivo diverso dall'uccidere | Trovare i perni e chiudere la grata |

## Regole
- `s.esplora` (solo JSON). La casella di una porta chiusa vale 1 in `mappa.celle`: passi, vista e riparo non cambiano. Aprendola diventa 0.
- I nemici delle stanze chiuse stanno in `s.esplora.nascosti`, fuori da `s.creature`: nessuna regola li vede. Entrano, in coda ai turni, quando la stanza si scopre.
- Una prova fallita non blocca mai: allarme +1 e la volta dopo la difficoltà scende di 5.
- I perni sono sempre nei punti; la Maestra (se le si chiede) dice in quali stanze.
- A 16 di allarme (12 da tre giocatori in su) si apre tutto e i nemici sono in campo: la partita non può durare all'infinito.
- Le partite salvate a metà di uno scontro vecchio restano com'erano.

## Codice
`js/dnd5e/esplora5e.js` regole, `js/content/esplora_v2.js` luoghi e testi, `js/esplora3d.js` muri, porte e segnalini. Agganci in combat5e, scontro5e-demo, scontro5e-live, obiettivi5e, board3d, ui, rules, ritmo_v2.
