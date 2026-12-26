# Luoghi da frugare (26 dicembre 2026)

Chiesto da Pietro: gioco più interattivo, cose da scoprire, sfide che non siano solo combattere. Si comincia da un solo esempio nei capitoli 1-3, da far provare prima di estenderlo.

## Dove ci si annoia
Nella campagna v2, in 78 scene su 139 tutte le scelte libere portano alla stessa scena dopo. Il giro è sempre: leggi 60 parole, tocca una riga, guarda un dado, leggi la risposta. In gruppo si vota, quindi agisce uno solo.

## L'esempio: le cantine di Haldrim (c01_cantine)
- Buio. Si muove la lanterna con il dito sul disegno e i punti si accendono quando la luce ci passa sopra.
- Ogni eroe ha poche mosse (`mani`): sei circa in tutto, divise tra chi gioca. Nessun voto: ognuno fa la sua dal suo telefono, insieme agli altri.
- Ogni punto si cerca in due modi: con calma (prova di abilità, se fallisce hai perso la mossa e fatto 1 rumore) o in fretta (riesce sempre, 2 di rumore).
- Il rumore fa scendere Harkul dalle travi. A rumore pieno il luogo finisce e lo scontro dopo è più duro.
- La cassa ha quattro segni nella cera: se ne premono tre, in ordine. L'ordine cambia a ogni partita. Tre indizi (primo, ultimo, segno falso) lo dicono per intero.
- Quello che uno trova lo legge solo lui: deve dirlo a voce, o toccare «Mostralo a tutti». Da soli si legge tutto.
- Un punto lo vede solo chi ha la Percezione più alta.
- Cassa aperta bene: nella scena dopo si può evitare lo scontro. Le altre scoperte lo indeboliscono o tornano più avanti (il cantiniere, capitolo 5).

## Regole
- `js/luogo5e.js`: regole pure, provate in `test/luogo5e.test.js`. `js/content/luoghi_v2.js`: testi e punti. `js/luogo.js` e `css/luogo.css`: lo schermo.
- Lo stato sta in `S.c.luogo`; finché nessuno agisce si ricava dal seme della partita, quindi i salvataggi vecchi vanno bene.
- Per andarsene si vota come prima (`voto`): chi non conosce i luoghi (simulatori, vecchi telefoni) attraversa la scena senza bloccarsi.
- Con eroi non 5e resta la scena di prima.
- Un luogo nuovo è una voce in `luoghi_v2.js` più la sua immagine: niente codice.

## Dopo il collaudo con tre telefoni
- Rumore massimo: 6 da soli e in due, 8 in tre, 10 da quattro in su. Con 6, tre mosse in fretta chiudevano il luogo prima che si leggesse qualcosa.
- «Fai la guardia» è un pulsante: compare solo se c'è rumore.
