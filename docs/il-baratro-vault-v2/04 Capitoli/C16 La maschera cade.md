---
tipo: capitolo
id: c16
titolo: La maschera cade
strato: "[[08 Thessalor]]"
movimento: I
atto: II
versioni: [A]
personaggi: [Caldrith Venn, Maelis Ornavane, I Ceneri]
segni_creati: [c16_venn_visto, c16_venn_affrontato, c16_venn_ignorato, c16_maelis_tradita]
segni_letti: [c01_uomo_senza_ombra, c05_patto_accettato, c15_sigillo_noto]
stato: bozza v2
---
# C16 La maschera cade

**Sinossi.** Il Concilio scopre che il gruppo sa. Caldrith Venn si rivela, sotto la maschera di mercante, come la regia dietro tutto. Non attacca: sorride, dice che li aspetta al Cancello, e si ritira. La minaccia resta sospesa fino al cap 20.

## Struttura
- **APERTURA**: c16_mezzanotte
- **CHIAVE 1**: c16_tavolo (dopo la 2ª stanza)
- **CHIAVE 2**: c16_rivelazione (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c16_fine_atto

Scene di raccordo e di bivio: c16_scena.

## Collegamenti
- Viene da: [[C15 L'ultimo culto]]. Legge `c01_uomo_senza_ombra`, `c05_patto_accettato`, `c15_sigillo_noto`.
- Porta a: l'atto III (C17). `c16_venn_visto`, `c16_venn_affrontato` e `c16_venn_ignorato` pesano in C20 e C24.

## Versione A (completa)

### SCENA c16_mezzanotte — Mezzanotte
Immagine: lanterna
Testo: A mezzanotte la marea sale, e sull'isolotto dei Thessali gli adepti si ritirano a gruppi di tre. Dalle gallerie sopra, in silenzio, scendono i Ceneri. Dietro di loro cammina Maelis Ornavane, con il cappello da viaggio e la borsa da biblioteca. Non ha più il sorriso di Corvenne. Vi guarda come si guarda un conto che non torna.

DIALOGO
- Maelis Ornavane (stanca, fredda): «Ho un conto, cari. E il conto lo avete aperto voi.»

SCELTE
1. Andate incontro a Maelis → c16_tavolo
   Riuscita: Si ferma a tre passi. «Cari. Avete letto troppo.»
2. Aspettate che parli → c16_tavolo
   Riuscita: Maelis lascia passare un po' di silenzio, poi sceglie le parole. Effetti: xp 10
3. Cercate una via d'uscita → c16_tavolo
   Prova: AGI 14
   Riuscita: L'unica uscita è verso il basso. Ma c'è. Effetti: xp 20
   Fallimento: La piattaforma è chiusa su ogni lato. I Ceneri si sono distribuiti bene. Effetti: eco +1

AMBIENTE
- I Ceneri tengono le lanterne a mezza altezza, per non accecare nessuno.

REGIA
- Il passo di tanti piedi, ordinato. Il gorgoglio dell'acqua che si ritira.

LOG
- Scoperto: Il Concilio sa che il gruppo sa.
- Personaggi: Maelis Ornavane, i Ceneri
- Segni: nessuno
- Aperto: Cosa vuole Maelis

### SCENA c16_tavolo — Il conto
Immagine: consiglio
Testo: Maelis apre il libro dei conti sull'orlo di una roccia. «Il Lutto era un incidente», dice. «Il resto è amministrazione. Nessuno voleva svegliarlo. Tutti volevano che la città restasse calda.» Legge, senza fretta, tre righe: il vostro nome, la data della cassa, e una cifra. «Voi mi avete venduto un uomo, e io ve ne ho dato un segreto. Il conto torna. Per ora.»

SCELTE
1. Accusate il Concilio di tortura → c16_rivelazione
   Riuscita: Maelis chiude il libro. «Sì. Anche questo è nel conto.» Effetti: xp 20
2. Dite che il patto non vale più → c16_rivelazione
   Riuscita: «Non si rompe», dice lei. «Si salda.» Effetti: +segno: c16_maelis_tradita
3. Chiedete chi ha dato l'ordine di Haldrim → c16_rivelazione
   Prova: MEN 14
   Riuscita: Maelis esita. Poi, a malincuore: «Non io. Qualcuno che non risponde al Concilio.» Effetti: xp 30
   Fallimento: Non vi risponde. Effetti: eco +1

AMBIENTE
- Il libro dei conti ha il segnalibro di una moneta nuova, senza testa.

REGIA
- Il fruscio del libro che si apre. Un colpo di tosse dei Ceneri.

LOG
- Scoperto: Maelis ammette che il Concilio ha nascosto il Lutto.
- Personaggi: Maelis Ornavane
- Segni: ?c16_maelis_tradita
- Aperto: Chi risponde al Concilio

### SCENA c16_rivelazione — L'uomo senza ombra
Immagine: occhio
Testo: Un passo più avanti, una voce vi chiama per nome. Dal buio, tra due Ceneri, esce Caldrith Venn. Ha il cappotto blu e i guanti sottili. Ha il sorriso di sempre. La sua ombra, sul pavimento di pietra, è lunga il doppio della sua figura e ha troppe punte. I Ceneri non lo guardano. Maelis non lo guarda. È l'unico a non avere paura di voi.

DIALOGO
- Caldrith Venn (caldo, definitivo): «Vi ho pagati in anticipo. È l'unica cortesia che conta.»

SCELTE
1. Affrontatelo con le parole → c16_scena
   Prova: MEN 14
   Riuscita: «Mi avete scelti voi», dite. Lui annuisce: «Chiaro. Ma non è sempre stato chiaro a voi.» Effetti: xp 30, +segno: c16_venn_affrontato
   Fallimento: La voce vi si ferma in gola. Lui aspetta, con pazienza. Effetti: eco +2, +segno: c16_venn_affrontato
2. Attaccatelo → c16_scena
   Prova: FOR 15
   Riuscita: La lama lo attraversa senza resistenza. Il sorriso non cambia. Le ombre di tutti si piegano verso di lui. Effetti: eco +2, +segno: c16_venn_visto
   Fallimento: La lama si ferma a un palmo. Non lo ha toccato nessuno. Effetti: vita -4, eco +1, +segno: c16_venn_visto
3. Ignoratelo → c16_scena
   Riuscita: Gli passate accanto. L'uomo senza ombra sale la scala dietro di lui, a due gradini alla volta. Effetti: +segno: c16_venn_ignorato

AMBIENTE
- L'ombra di Venn, sul pavimento, non segue la sua mano ma quella di un altro.

REGIA
- Un silenzio assoluto. Poi la sua voce, ordinaria, e nessun'eco.

LOG
- Scoperto: Caldrith Venn si rivela come regista dell'incarico.
- Personaggi: Caldrith Venn
- Segni: ?c16_venn_affrontato ?c16_venn_visto ?c16_venn_ignorato
- Aperto: Cosa vuole davvero

### SCENA c16_scena — Il sorriso
Immagine: volto
Testo: Caldrith Venn non attacca. Aspetta, con le mani giunte. «Il Concilio brucia i nomi», dice. «Voi li avete letti. Io li uso. Nessuno di noi è innocente.» Sorride. «Vi aspetto al Cancello. Non ho fretta. Ho solo bisogno che scendiate, e voi scenderete.» Poi, come un attore a fine scena, si volta. I Ceneri si aprono per lasciarlo passare.

DIALOGO
- Caldrith Venn (come in un congedo): «Un lavoro fatto bene non si ringrazia. Si ricorda.»

SCELTE
1. Gridategli di fermarsi → c16_fine_atto
   Riuscita: Non si volta. «Ci vediamo giù, signori.» Effetti: eco +1
2. Lasciatelo andare → c16_fine_atto
   Riuscita: Lo guardate salire. Aldous stringe i denti, Ilwen tace. Effetti: xp 15
3. Seguitelo → c16_fine_atto
   Prova: AGI 14
   Riuscita: Lo seguite fino al primo gradino. Poi la scala finisce nel nulla. Lui non c'è più. Effetti: xp 25
   Fallimento: Perdete il passo. Quando alzate lo sguardo, tutto è uguale a prima. Effetti: eco +1

AMBIENTE
- Il pavimento di pietra, dove stava, è tiepido.

REGIA
- I passi di Venn si allontanano, ma l'eco continua dopo che è sparito.

LOG
- Scoperto: Venn aspetta il gruppo al Cancello d'Ossa.
- Personaggi: Caldrith Venn
- Segni: nessuno
- Aperto: Cosa vuole che apriamo

### SCENA c16_fine_atto — Fine dell'atto II
Immagine: pozzo
Testo: I Ceneri si ritirano con Maelis in silenzio. Sulla piattaforma restano solo i Thessali, che vi guardano come si guarda chi ha già scelto, e Aldous Marr che dice, per la prima volta, quello che pensa: «Adesso sappiamo chi siamo stati. Resta da capire chi vogliamo essere, giù.» Davanti a voi, nell'acqua nera, una scala scende.

SCELTE
1. Scendete verso Xhorneth → fine_capitolo
   Riuscita: La scala è lunga. Il cielo, in fondo, è sbagliato. Effetti: xp 40
2. Salutate i Thessali → fine_capitolo
   Riuscita: Il sacerdote alza una mano senza salutare. «Fate presto. Il corpo ascolta.» Effetti: xp 20
3. Contate quanto avete perso → fine_capitolo
   Prova: MEN 12
   Riuscita: Un nome, un volto, un'abitudine. Meno di quanto temevate, più di quanto sapete. Effetti: xp 20
   Fallimento: Il conto non torna. Meglio così. Effetti: eco +1

AMBIENTE
- Sul gradino più alto c'è l'impronta di una scarpa elegante.

REGIA
- Il gocciolio dell'acqua e un respiro lungo come un sospiro di corde.

LOG
- Scoperto: L'atto II è concluso: il Concilio e Venn sono noti, il sigillo è nominato.
- Personaggi: Aldous Marr, Ilwen Marr
- Segni: nessuno
- Aperto: Cosa c'è oltre il Cancello

