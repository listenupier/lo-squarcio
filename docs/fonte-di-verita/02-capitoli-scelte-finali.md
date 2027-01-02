# 02 · Capitoli, scelte, finali
«Approvato» viene dalle schede del 14 dicembre e dalla bozza in `../baratro-v2/trama/`. «Nel gioco» viene dalla lettura delle 139 scene (2 gennaio 2027), non da una partita. Stanze 3D: capitoli 1, 2, 3, 4, 5, 7, 8, 9.

| Cap. | Titolo | Strato | Che cosa è approvato | Nel gioco |
|---|---|---|---|---|
| 1 | La chiamata | Haldrim | Venn ingaggia, paga anticipata, primo indizio sottile | sì |
| 2 | La Maestra | Haldrim | si trova viva, muore qui; diario del Lutto | sì |
| 3 | La Compagnia Grigia | Vessarak | debito con Aldric, prima lumite da bruciare o no | sì; il debito si può rifiutare |
| 4 | I Ceneri | Vessarak | supplizio crudo e breve; Ysmera mente, aiuta, tradisce | supplizio sì; **tradimento MANCA** |
| 5 | Il patto | Corvenne | il gruppo consegna il prigioniero; pesa sui finali | scelta libera (domanda aperta); **non pesa sui finali** |
| 6 | Hypnos | Corvenne | sogno personale, un nome perso al risveglio | sì |
| 7 | La roccia calda | Dolmor | chi ha bruciato un nome perde Sanità per sempre | **DIVERSO**: colpisce uno a caso, non per sempre |
| 8 | Il Lutto di Aldrenn | Dolmor | diario letto; lumite = nomi dei morti | sì; **DIVERSO**: nomina già Venn e il corpo |
| 9 | I santi bruciati | Ymrath | chi accetta la cura perde un ricordo | **DIVERSO**: lo perde anche chi rifiuta |
| 10 | Il rogo | Ymrath | il gruppo interviene, a prezzo di Sanità | scelta libera (domanda aperta) |
| 11 | Gli ibridi | Selvane | Stigmi dal sangue di Innsmouth, più in fretta per i Morrel | **DIVERSO**: causa generica, nessun effetto per i Morrel |
| 12 | La conchiglia nera | Selvane | Sanità a fine scena per chi la porta | sì |
| 13 | Le catacombe | Noruun | tortura in scena, breve; il testimone parla | sì |
| 14 | Il testimone | Noruun | la fine della Maestra, una sola frase | sì |
| 15 | L'ultimo culto | Thessalor | ci si finge adepti, si impara il sigillo | sì, con più vie |
| 16 | La maschera cade | Thessalor | Venn si rivela e non attacca | sì, ma è già stato nominato al 8 e al 13 |
| 17 | Le stelle sbagliate | Xhorneth | Cthulhu lo sente solo chi dorme | **DIVERSO**: lo vede chi è sveglio |
| 18 | Il corpo che dorme | Xhorneth | si capisce che il sigillo è un corpo | sì, ma già detto all'8 e al 15 |
| 19 | Il debito di Aumeril | Aumeril | il Cancello si incrina per la lumite bruciata dal gruppo | **DIVERSO**: causa generica, non legge la scelta |
| 20 | L'offerta del mercante | Aumeril | chiudere col proprio nome | sì |
| 21 | Ilwen | Dhurgaal | Ilwen muore per il sigillo | evitabile (domanda aperta); **errore di testo** su Aldous |
| 22 | I resti dei servi | Dhurgaal | Shoggoth ribelli, poi custodi per scelta | **MANCA** la custodia |
| 23 | Tsathoggua | Il Baratro | due fasi: armi, poi nomi | sì; le armi si possono saltare |
| 24 | Nyarlathotep | Il Baratro | si combatte; il varco si chiude con un nome | sì, otto modi |

Regola del 24 dicembre: il primo scontro di un capitolo si può evitare pagando, i capi no.

## Il prezzo dei nomi (14 dicembre, vale per tutto il gioco)
Bruciare un nome costa due volte: il personaggio perde i ricordi e chi lo conosceva lo dimentica. I nomi cancellati stanno in un registro visibile. **MANCA come sistema**: oggi è solo raccontato.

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
| Nascosto | 1, «Il sigillo condiviso» | nome vero più nome donato più nomi detti a Tsathoggua |
| Cosmici | 4: Follia, Risveglio, Trasformazione, Sacrificio totale | Sanità media sotto 15, varco aperto fingendo, Stigmi, tutti i nomi |

Differenze dal deciso: conta la posizione del primo eroe vivo, non di chi dà il nome; alcuni testi parlano di Ilwen morta o viva senza controllare; il nascosto è troppo facile; dare il nome di un alleato può portare a un finale punitivo non spiegato; manca il peso di «chi si ricorda di te».

## Lavori di fedeltà, in ordine
Seguono decisioni già prese, quindi non serve chiedere. Lo stato vero sta in `../BARATRO-STATO.md`.
1. Testi che si contraddicono: Aldous al 21, Ilwen nei finali, Venn e il corpo nominati troppo presto.
2. Cause legate alle scelte vere: 7, 9, 19, e 5 nei finali.
3. Registro dei nomi cancellati nel Diario, con il doppio prezzo.
4. Tradimento di Ysmera; custodia degli Shoggoth; Innsmouth e Morrel all'11; Cthulhu nel sonno al 17.
5. Presenze degli Antichi negli strati 5-8 e di Azathoth all'11; magia dai nomi per chierici e paladini.
6. Condizioni dei finali: chi dà il nome, il nascosto più raro, chi si ricorda di voi.
