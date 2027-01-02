# 02 · Capitoli, scelte, finali
«Approvato» viene dalle schede del 14 dicembre e dalla bozza in `../baratro-v2/trama/`. «Nel gioco» viene dalla lettura delle 139 scene (2 gennaio 2027), non da una partita. Stanze 3D: capitoli 1, 2, 3, 4, 5, 7, 8, 9.

| Cap. | Titolo | Strato | Che cosa è approvato | Nel gioco |
|---|---|---|---|---|
| 1 | La chiamata | Haldrim | Venn ingaggia, paga anticipata, primo indizio sottile | sì |
| 2 | La Maestra | Haldrim | si trova viva, muore qui; diario del Lutto | sì |
| 3 | La Compagnia Grigia | Vessarak | debito con Aldric, prima lumite da bruciare o no | sì; il debito si può rifiutare |
| 4 | I Ceneri | Vessarak | supplizio crudo e breve; Ysmera mente, aiuta, tradisce | sì; il tradimento arriva al 16 e dipende dal nome dato o negato qui |
| 5 | Il patto | Corvenne | il gruppo consegna il prigioniero; pesa sui finali | scelta libera (Pietro, 2 gennaio); chi lo consegna perde il finale nascosto e trasforma il 24 nel 23 |
| 6 | Hypnos | Corvenne | sogno personale, un nome perso al risveglio | sì |
| 7 | La roccia calda | Dolmor | chi ha bruciato un nome perde Sanità per sempre | sì: −3 Eco massimo, solo se al 3 o al 4 si è bruciato un nome |
| 8 | Il Lutto di Aldrenn | Dolmor | diario letto; lumite = nomi dei morti | sì; non nomina più Venn né il corpo |
| 9 | I santi bruciati | Ymrath | chi accetta la cura perde un ricordo | sì, solo chi accetta |
| 10 | Il rogo | Ymrath | il gruppo interviene, a prezzo di Sanità | scelta libera (Pietro, 2 gennaio) |
| 11 | Gli ibridi | Selvane | Stigmi dal sangue di Innsmouth, più in fretta per i Morrel | sì; i Morrel li prendono sotto il 65% di Eco invece del 50% (valore PROPOSTO) |
| 12 | La conchiglia nera | Selvane | Sanità a fine scena per chi la porta | sì |
| 13 | Le catacombe | Noruun | tortura in scena, breve; il testimone parla | sì |
| 14 | Il testimone | Noruun | la fine della Maestra, una sola frase | sì |
| 15 | L'ultimo culto | Thessalor | ci si finge adepti, si impara il sigillo | sì, con più vie |
| 16 | La maschera cade | Thessalor | Venn si rivela e non attacca | sì, e prima non è più nominato; poi Ysmera confessa |
| 17 | Le stelle sbagliate | Xhorneth | Cthulhu lo sente solo chi dorme | sì |
| 18 | Il corpo che dorme | Xhorneth | si capisce che il sigillo è un corpo | sì; prima ci sono solo indizi |
| 19 | Il debito di Aumeril | Aumeril | il Cancello si incrina per la lumite bruciata dal gruppo | sì, legge le scelte del 3 e dell'8 |
| 20 | L'offerta del mercante | Aumeril | chiudere col proprio nome | sì |
| 21 | Ilwen | Dhurgaal | Ilwen muore per il sigillo | sì, sempre (Pietro, 2 gennaio). Con tre strade il gruppo tiene il suo nome |
| 22 | I resti dei servi | Dhurgaal | Shoggoth ribelli, poi custodi per scelta | sì |
| 23 | Tsathoggua | Il Baratro | due fasi: armi, poi nomi | sì; le armi si possono saltare |
| 24 | Nyarlathotep | Il Baratro | si combatte; il varco si chiude con un nome | sì, otto modi |

Regola del 24 dicembre: il primo scontro di un capitolo si può evitare pagando, i capi no.

## Il prezzo dei nomi (14 dicembre, vale per tutto il gioco)
Bruciare un nome costa due volte: il personaggio perde i ricordi e chi lo conosceva lo dimentica. I nomi cancellati stanno in un registro visibile. Nel gioco è la pagina «Nomi» del Diario (`js/dnd5e/nomi5e.js`): cancellati e custoditi. Sulle regole pesa solo al 7; il resto è racconto.

## Tono
Testo crudo, immagini del dopo. La crudeltà dei giocatori è possibile ma ha un prezzo in Sanità, Stigmi e finali (nel gioco oggi solo Sanità). Violenza sessuale solo come conseguenza raccontata, mai mostrata, mai scelta, mai su minori: nel gioco una frase al 14. Perdita pesante circa ogni due strati: oggi è certa solo quella della Maestra. «Voi» in scena, prosa antica nei diari. Chierici e paladini prendono la magia dai nomi dei morti: **MANCA** nei testi.

## I finali
Approvato: 27 finali morali scritti a mano, uno nascosto e raro che chiede scelte coerenti su tutto il gioco, più 4 cosmici a costo zero; una perdita ciascuno; decidono le scelte sul sigillo. Nel gioco sono **31** (`js/content/finali_v2.js`).

| Gruppo | Quanti | Quando |
|---|---|---|
| Il proprio nome | 6, uno per posizione di partenza | si chiude col proprio nome |
| Aprire | 6 | si apre il Cancello |
| Varco aperto | 6 | si lascia o si fallisce |
| Sigillo | 3 | si chiude con la pietra |
| Alleati | 5 | nome di un alleato, tradimenti, debito di Aldric |
| Nascosto | 1, «Il sigillo condiviso» | nome vero, nome donato, nomi detti a Tsathoggua, almeno 5 nomi custoditi su 7 (numero PROPOSTO), prigioniero non venduto |
| Cosmici | 4: Follia, Risveglio, Trasformazione, Sacrificio totale | Sanità media sotto 15, varco aperto fingendo, Stigmi, tutti i nomi |

Dal 2 gennaio conta la posizione di chi dà il nome. Il finale 24 (approvato: «Ilwen viva, Aldous morto») resta raggiungibile: Aldous dà il suo nome e lei risale. Manca ancora il peso di «chi si ricorda di te».

## Lavori di fedeltà, in ordine
Seguono decisioni già prese, quindi non serve chiedere. Lo stato vero sta in `../BARATRO-STATO.md`.
Fatti il 2 gennaio 2027: 1, 2, 3, 4 e la parte del 6 su chi dà il nome e sul nascosto (`js/content/canone_v2.js`, `test/canone_v2.test.js`).
1. Testi che si contraddicono: Aldous al 21, Ilwen nei finali, Venn e il corpo nominati troppo presto.
2. Cause legate alle scelte vere: 7, 9, 19, e 5 nei finali.
3. Registro dei nomi cancellati nel Diario, con il doppio prezzo.
4. Tradimento di Ysmera; custodia degli Shoggoth; Innsmouth e Morrel all'11; Cthulhu nel sonno al 17.
5. Presenze degli Antichi negli strati 5-8 e di Azathoth all'11; magia dai nomi per chierici e paladini.
6. Condizioni dei finali: chi dà il nome, il nascosto più raro, chi si ricorda di voi.
