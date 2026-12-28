# Luoghi a stanze, secondo passo: indizi, persone, orrori, crolli (28 dic 2026)

Chiesto da Pietro il 28 dicembre: mostri solo ogni tanto; il resto è muoversi, trovare indizi, parlare; danni e orrori sono ciò che si cerca di evitare; follia con scopo segreto che non tradisce (scelta su scheda). Le regole vanno adattate, non copiate. Solo capitolo 2, finché non lo prova.

Fonte: regolamento ufficiale della seconda edizione (rules reference), solo meccanismi.

| Nel gioco da tavola | Da noi | Perché |
|---|---|---|
| Due azioni a testa | Azione + gesto (già fatto) | Un solo attacco, il resto è esplorare |
| Fase finale: eventi, mostri, orrore | Mostri, orrore, il luogo | Stesso ritmo, il luogo parla per ultimo |
| Carte coperte per ogni danno e orrore | No: Vita e Sanità restano numeri | Due sistemi insieme non si leggono su un telefono |
| Carte scoperte con un effetto | Ferite e traumi con un nome, al massimo due e due | Il colpo forte lascia il segno, senza spirale |
| Prova d'orrore a ogni giro vicino a un mostro | Sì, entro 3 caselle; più «orrori» fermi, che si coprono | L'orrore si vede arrivare |
| Indizi che cambiano un dado in successo | Un indizio trasforma una prova fallita in riuscita, o annulla uno spavento | Si decide dopo, sapendo che cosa si perde |
| Ferito, poi eliminato | Gravemente ferito (metà Vita, 2 passi in meno), poi fuori fino a fine capitolo | |
| Folle con condizione segreta, poi eliminato | Folle con scopo segreto sul suo telefono; il gruppo può sempre vincere | Scelta di Pietro |
| Un eliminato fa perdere tutti | No | Campagna lunga, da 1 a 8 |
| Persone con cui interagire | Persone con domande: ognuna costa un gesto e ha un prezzo scritto | |
| Prova per allontanarsi da un mostro | Già nostra: attacco di opportunità e Disimpegno | |
| Fuoco, scambi, enigmi | Non adesso | Gli enigmi sono negli altri giochi del capitolo |

## Aggiunte dopo la seconda lettura (manuale introduttivo e pareri di chi gioca)
| Nel gioco da tavola | Da noi |
|---|---|
| L'obiettivo si scopre indagando | All'inizio c'è solo una domanda; parlando, trovando un pezzo o arrivando in fondo diventa l'obiettivo vero |
| Con un mostro addosso, per fare altro serve una prova; chi fallisce perde l'azione | Uguale: Destrezza contro 11 per ogni gesto che non sia muoversi o colpire |
| I risultati «quasi» diventano successi con un indizio | Mancato di 5 o meno: 1 indizio. Di più: 2 indizi. Gli indizi sono di tutto il gruppo |
| Al buio niente indizi | Uguale, finché qualcuno fa luce nella stanza |
| Chi ci mette troppo perde | Allarme massimo, annunciato: il gruppo viene cacciato fuori e lo scontro è perso |
| Fuoco che si allarga | Non adesso: in un luogo pieno d'acqua non c'entra; servirà in un altro capitolo |

Critiche ricorrenti da evitare: mostri tutti uguali, tempi morti, seconda partita identica. Per questo i segnali e i pezzi si pescano a sorte.

Nomi a schermo (Pietro, 28 dic): i danni sono **Sangue** e abbassano la Vita; gli orrori sono **Paura** e abbassano l'**Eco** (prima Sanità).

## Numeri
- Paura: tiro di Saggezza contro 12 + peso (1-3). Se fallisce perde il 16, 22 o 28% dell'Eco massimo; se manca di 5 o più, anche un trauma. «Abbassa gli occhi» dà due dadi, non annulla la prova.
- Crollo della mente: quando la Sanità scende al 30% (la soglia delle visioni), o al 20% del massimo sotto quella con cui si è entrati, se si era già in basso. Risale al 50%.
- Ferita: colpo critico o almeno il 35% della Vita massima in una volta.
- Curarsi: gesto, allarme +1, toglie una ferita o un trauma a sé o a chi è accanto.
- Ferite e traumi valgono fino all'accampamento (inizio del capitolo dopo). A scontro vinto si riprende metà della Sanità persa lì.
- La prima vista di un mostro (sanita5e.js) nei luoghi a stanze non si tira: vale la prova di fine giro. Un sistema solo.

## Dove sta
`js/dnd5e/ferite5e.js` (regole), `js/content/ferite_v2.js` (nomi, testi, scopi), `js/content/esplora_v2.js` (persone, orrori, eventi del luogo), agganci in `esplora5e.js`, `combat5e.js` (dopoDanno, passi, tiri), `scontro5e-live.js` (nemici nascosti, scopo solo a chi è suo, ritorno in partita).

## Com'è finita (28 dicembre, sera)
- Nomi a schermo decisi da Pietro: Sangue (era danni) abbassa la Vita, Paura (era orrore) abbassa l'Eco (era Sanità). In questo documento i nomi vecchi restano dove si parla del gioco da tavolo.
- Ferita con un colpo dal 30% della Vita in su. Forza dei mostri per numero di eroi: `PESO` in `esplora5e.js`.
- Si perde ad allarme 36 (in tre o più circa 31), con un ultimo arrivo a 23. A 24 un gruppo distratto perdeva al 14° giro con tutti vivi.
- Misure, livello 1, giocatori automatici attenti: vinto 97-100%, 8-10 giri in gruppo e 13 da soli, 35-64% dei giri senza mostri in campo; gravemente feriti 3-12%, folli 0-3%. Chi ignora paura e indizi impazzisce nel 5-13% dei casi.
- Partita simulata al browser: in tre telefoni capitolo 2 vinto al primo tentativo; in otto vinto al quarto, con giocatori finti che si ammassano. Mai provato con persone o telefoni veri.
- Secondo crollo: fuori fino a fine capitolo (`esce` in `ferite5e.js`); Pietro deve ancora scegliere se invece resta un ultimo giro per tutti.
