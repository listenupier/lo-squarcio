# Luoghi a stanze, terzo passo: stanze leggibili, «Il Baratro», fuoco e luce (28 dic 2026)

Chiesto da Pietro il 28 dicembre: porte e cose segnalate meglio, stanze con un nome e tutte diverse, collegate in un ambiente solo; niente della mappa oltre le porte chiuse; la fase non si chiama «dei mostri» perché non sempre c'è un mostro o attacca; fuoco, estintore, buio e luce; rileggere il regolamento e dire che cosa manca. Solo meccanismi, mai nomi, testi o disegni del gioco da tavola.

## Regole nuove
- **Il Baratro** è la fase dopo gli eroi. Può succedere niente, un evento, un arrivo, o i mostri si muovono. Un mostro ferito o annunciato attacca sempre, e nessuno sta senza attaccare due volte di fila. Altrimenti si pesca (`umori` in `esplora_v2.js`): attacca 5, avvicina 2, fissa 1, sfonda 1, spegne 1, chiama 1, beve 2.
- **Fuoco**: 1d4 a chi ci entra o ci finisce il turno, mostri compresi. A fine giro si allarga di una casella, vive 5 giri, al massimo 10 caselle. Si spegne con il secchio (tutto entro 2 caselle, si riempie nel lavatoio) o a mani nude (Destrezza 12, chi sbaglia si brucia).
- **Luce**: la lampada di una stanza si stacca e si porta: fa luce entro 3 caselle, ma la stanza resta al buio. Si può tirare a un mostro entro 4 caselle: danno e fuoco.
- **Buio**: niente indizi da spendere e più paura, salvo vicino a una luce o a un fuoco.
- In tanti gli arrivi sono più fitti, ma l'allarme massimo (36) non si accorcia.

## Che cosa c'è e che cosa manca
| Meccanismo del gioco da tavola | Da noi |
|---|---|
| Stanze scoperte una alla volta, ognuna con nome e aspetto | Sì |
| Segnalini su porte, ricerche, persone, visioni | Sì, stesso simbolo sulla mappa e nel pulsante |
| Indizi, prove, persone con domande | Sì |
| Danni e orrori, ferite e traumi, follia con scopo segreto | Sì |
| Evento, poi mostri, poi orrore | Sì |
| Barricate che i mostri rompono, spinte | Sì |
| Fuoco, buio, fonti di luce | Sì |
| Rompicapo da risolvere con gli indizi | In lavorazione (vasca, registri, porta col catenaccio) |
| Armi, luci e oggetti trovati frugando | **Manca** (si trovano solo i perni). Primo da fare: dà un motivo per aprire ogni stanza |
| Passarsi gli oggetti fra vicini | **Manca** nelle stanze. Va con il punto sopra |
| Passaggi segreti fra stanze lontane | **Manca**. Piccolo, e i mostri li possono usare |
| Mappa e misteri diversi a ogni partita | **A metà**: cambiano segnali e posti dei perni, non le stanze. È la critica più comune al gioco da tavola |
| Oggetti e incantesimi con un prezzo che si scopre solo usandoli | **Manca**. Poco lavoro, molta tensione |
| Mobili da spostare davanti a una porta | **A metà**: si sbarra, non si trascina |
| Acqua che sale e rallenta (espansioni) | **Manca**. Adatta al condotto |
| Stanze che si spostano (espansioni) | **Manca**. Da tenere per uno strato profondo |

## Che cosa non si prende
Altre sei caratteristiche, livelli di successo su 100 e una terza barra di tensione: il motore è già D&D 5e, e un secondo sistema sopra non si legge su un telefono.

## Combattimento meno piatto (scelto da Pietro sulla scheda: «d20, con scelte nuove»)
Solo nei luoghi a stanze, finché Pietro non lo prova. Codice: `js/dnd5e/guardia5e.js`.
- **Guardia**: gratis, si sceglie nel proprio turno e resta. Usa la reazione, una volta a giro, e nessuno deve rispondere mentre tocca ai mostri (in otto si aspetterebbe troppo). Schiva: tiro di Destrezza contro 8 + bonus del mostro, metà Sangue. Rispondi: se il mostro manca da vicino, un colpo. Fai da scudo: metà del colpo di chi è accanto va a te.
- **Colpo pieno**: chi supera di 5 la difesa, o fa critico, sceglie: spinge di due caselle (anche nel fuoco), butta a terra, sbilancia (il mostro attacca con svantaggio). Una volta per turno.
- I mostri dei gruppi da due in su hanno circa il 10% di Vita e danno in più, per pareggiare.

## Dalle espansioni e dagli altri giochi: che cosa ha senso prendere
| Idea | Parere |
|---|---|
| Più impazzisci, più diventi forte | Sì, la prossima: ogni trauma dà anche un vantaggio. Si appoggia su Eco e traumi che ci sono già |
| Schivare o contrattaccare | Fatto (guardia) |
| Esiti a gradi | Fatto per i colpi (colpo pieno); da estendere a porte e ricerche |
| Manovre fisiche | Fatte (spingere, atterrare, afferrare) |
| Elisir con il rovescio nascosto | Sì, insieme agli oggetti da trovare |
| Acqua che sale, vincoli, macerie, squarci | Sì, uno per strato, non tutti insieme |
| Mostri che resistono alle lame o alla magia | In parte c'è già (difese e debolezze che si imparano colpendo) |
| Stress, Fortuna, sei caratteristiche nuove, tiri su 100 | No: doppioni di Eco, indizi e d20 |
