---
tipo: capitolo
id: c13
titolo: Le catacombe
strato: "[[07 Noruun]]"
movimento: I
atto: II
versioni: [A]
personaggi: [I Noruuni, Il testimone]
segni_creati: [c13_testimone_ascoltato, c13_testimone_liberato, c13_testimone_lasciato, c13_silenzio_rotto]
segni_letti: [c12_voci_ascoltate, c12_conchiglia_presa]
stato: bozza v2
---
# C13 Le catacombe

**Sinossi.** Il culto Noruuni vive nelle catacombe. Il testimone che il gruppo trova è tenuto vivo da giorni e viene interrogato in una scena breve e crudele, senza compiacimento. Poi, con la voce spezzata, parla.

## Struttura
- **APERTURA**: c13_ingresso
- **CHIAVE 1**: c13_cella (dopo la 2ª stanza)
- **CHIAVE 2**: c13_testimone (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c13_uscita

Scene di raccordo e di bivio: c13_scena.

## Collegamenti
- Viene da: [[C12 La conchiglia nera]].
- Porta a: `c13_testimone_ascoltato` e `c13_testimone_liberato` pesano in C14 e C16.

## Versione A (completa)

### SCENA c13_ingresso — Le catacombe
Immagine: ossa
Testo: Noruun è una città di nicchie. Le catacombe si aprono sotto un cimitero di cera, con corridoi stretti e candele alte come uomini. Qui nessuno parla: i Noruuni comunicano con le mani, con cenni piccoli e precisi. Vi controllano all'ingresso uno per uno, toccandovi le labbra con due dita. Nessuno chiede il vostro nome.

SCELTE
1. Lasciatevi toccare le labbra → c13_cella
   Riuscita: Il tocco è asciutto, freddo e rapido. Vi sentite più leggeri di un nome. Effetti: eco +1
2. Rifiutate il tocco → c13_cella
   Prova: MEN 12
   Riuscita: Un Noruuno annuisce, rispettoso. Allarga le dita in un cenno: «Siete ospiti». Effetti: xp 15
   Fallimento: Vi toccano comunque. Il segno resta, una piccola macchia di cera sul labbro. Effetti: eco +1
3. Parlate ad alta voce → c13_cella
   Riuscita: Il silenzio che segue è un giudizio. Un'intera galleria si volta verso di voi. Effetti: +segno: c13_silenzio_rotto

AMBIENTE
- Le candele non hanno stoppino: bruciano dall'interno.

REGIA
- Silenzio quasi totale. Il fruscio delle tonache. Una goccia di cera, molto lontana.

LOG
- Scoperto: I Noruuni vivono in silenzio nelle catacombe.
- Personaggi: i Noruuni
- Segni: ?c13_silenzio_rotto
- Aperto: Perché non parlano

### SCENA c13_cella — La cella del testimone
Immagine: lama
Testo: In una cella senza porta c'è un uomo seduto su una sedia, con le caviglie legate e un panno sulla bocca. È vivo da giorni: lo si capisce dalla barba incolta e dalle mani crepate. Due Noruuni gli stanno accanto, uno con un ago lungo, l'altro con un secchio d'acqua. Non gli parlano. Lo osservano con la pazienza di chi sa che il tempo è dalla sua parte.

SCELTE
1. Guardate cosa fanno → c13_scena
   Riuscita: Il Noruuno con l'ago sfiora una mano dell'uomo. Il sussulto è breve, quasi gentile.
2. Chiedete cosa vogliono da lui → c13_scena
   Prova: MEN 12
   Riuscita: Un Noruuno vi mostra due dita sulla bocca: «Un nome. Quello che non ha detto.» Effetti: xp 15
   Fallimento: Vi fanno cenno di tacere. Il panno si tende. Effetti: eco +1
3. Voltate lo sguardo → c13_scena
   Riuscita: Sentite comunque. Il rumore dell'ago contro il bracciolo è nitido. Effetti: eco +1

AMBIENTE
- Nel secchio, l'acqua è torbida di cenere.

REGIA
- Il fruscio di un panno, un respiro trattenuto, un ago che si sposta.

LOG
- Scoperto: Un testimone è tenuto vivo da giorni.
- Personaggi: il testimone, due Noruuni
- Segni: nessuno
- Aperto: Cosa sa

### SCENA c13_scena — L'interrogatorio
Immagine: fonderia_nodi
Testo: L'interrogatorio dura poco ed è crudele nel racconto, senza compiacimento. Gli tolgono il panno. Lui non grida: chiede acqua. L'ago passa sotto le unghie, una per una, e tra un'unghia e l'altra gli fanno la stessa domanda con le mani. Quando smettono, ha le dita nere. «Il Concilio sapeva», dice. «Sapeva quanto valeva il suo silenzio.»

DIALOGO
- Il testimone (voce rotta, bassa): «Io non so niente. Io so tutto. Non è la stessa cosa.»

SCELTE
1. Fermate l'interrogatorio → c13_testimone
   Prova: FOR 13
   Riuscita: I due Noruuni si fermano subito, con un cenno di scuse. Non sono ostili. Sono attenti. Effetti: xp 20, eco +1, +segno: c13_testimone_liberato
   Fallimento: Un Noruuno vi prende per un polso con dita sorprendentemente forti. Resta fermo finché non vi calmate. Effetti: vita -1
2. Lasciate che continuino → c13_testimone
   Riuscita: Sentite quello che sentono. È molto, ed è poco. Effetti: eco +2, +segno: c13_testimone_lasciato
3. Chiedete di poter fare le domande voi → c13_testimone
   Prova: MEN 14
   Riuscita: I Noruuni si guardano. Il più anziano alza una mano: «Una domanda». Effetti: xp 25, +segno: c13_testimone_ascoltato
   Fallimento: «Questo non è un luogo di domande», dice con le mani. Effetti: eco +1

AMBIENTE
- Il pavimento sotto la sedia ha un buco di scolo, ripulito in fretta.

REGIA
- Una pausa lunga. Poi il testimone parla senza essere stato chiesto.

LOG
- Scoperto: I Noruuni interrogano con calma e crudeltà.
- Personaggi: il testimone, i Noruuni
- Segni: ?c13_testimone_liberato ?c13_testimone_lasciato ?c13_testimone_ascoltato
- Aperto: Che cosa sapeva il Concilio

### SCENA c13_testimone — Il testimone parla
Immagine: volto
Testo: Con la voce spezzata, il testimone racconta: ha visto la Maestra Ysolde Marrenth l'ultima volta nella cella di Haldrim. I Ceneri non l'hanno uccisa subito. L'hanno tenuta viva perché scrivesse, e quando il diario fu finito, l'hanno lasciata. «Non per pietà», dice. «Per segnale. Perché chi la trovasse sapesse che il Concilio sa.»

DIALOGO
- Il testimone (senza forza): «Non l'hanno uccisa per quello che sapeva. L'hanno uccisa per quello che voleva dire.»

SCELTE
1. Chiedete chi l'ha lasciata → c13_uscita
   Prova: MEN 13
   Riuscita: «Un inquisitore con la maschera rotta. Lo riconoscereste: tiene la penna con la sinistra.» Effetti: xp 20
   Fallimento: «Non ricordo. Ricordo solo la penna.» Effetti: eco +1
2. Chiedete cos'altro ha visto → c13_uscita
   Riuscita: «Ho visto Caldrith Venn. Era a Haldrim, sul tavolo, a leggere il registro.» Effetti: xp 25
3. Ringraziatelo e lasciatelo → c13_uscita
   Riuscita: Sorride senza gioia. «Di niente. Sono già andato via.»

AMBIENTE
- Le mani del testimone tremano, ma tengono ferma una candela.

REGIA
- Una pausa. Il respiro corto di chi ha parlato troppo.

LOG
- Scoperto: La Maestra è stata lasciata come messaggio.
- Personaggi: il testimone
- Segni: nessuno
- Aperto: Chi era lì

### SCENA c13_uscita — Il silenzio
Immagine: volto
Testo: Quando uscite dalla cella, un Noruuno vi porge un panno di cera: un segno di ospitalità o di congedo, non lo capite. Il testimone resta seduto, con le mani aperte sulle ginocchia. Dietro di voi i Noruuni riprendono a camminare senza fare rumore, e il silenzio si richiude come l'acqua dopo un sasso.

SCELTE
1. Prendete il panno di cera → fine_capitolo
   Riuscita: È caldo. Lo infilate in tasca, e per ore vi sembra di sentire un respiro dentro. Effetti: eco +1
2. Rifiutate il panno → fine_capitolo
   Riuscita: Il Noruuno annuisce. Il silenzio resta com'è.
3. Tornate a guardare il testimone → fine_capitolo
   Prova: MEN 12
   Riuscita: Alza lo sguardo e muove le labbra. Non dice niente, ma capite. Effetti: xp 15
   Fallimento: Ha già girato la testa. Effetti: eco +1

AMBIENTE
- Sul panno c'è l'impronta di due dita, come una firma.

REGIA
- Il silenzio dei Noruuni è totale, e dura.

LOG
- Scoperto: Il gruppo lascia il testimone ai Noruuni.
- Personaggi: i Noruuni
- Segni: nessuno
- Aperto: Cosa ne sarà di lui

