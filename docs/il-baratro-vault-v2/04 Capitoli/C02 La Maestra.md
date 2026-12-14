---
tipo: capitolo
id: c02
titolo: La Maestra
strato: "[[01 Haldrim]]"
movimento: I
atto: I
versioni: [A]
personaggi: [Ysolde Marrenth, I Ceneri]
segni_creati: [c02_maestra_ascoltata, c02_maestra_pietosa, c02_diario_preso, c02_diario_lasciato]
segni_letti: [c01_cassa_aperta, c01_cassa_sigillata]
stato: bozza v2
---
# C02 La Maestra

**Sinossi.** Sotto la cantina c'è una cella. Il Concilio Ornath ha legato Ysolde Marrenth a una sedia di ferro per averle chiesto dove vanno i nomi bruciati. Le hanno spezzato le dita una dopo l'altra. Quando entrate, respira ancora.

## Struttura
- **APERTURA**: c02_cella
- **CHIAVE 1**: c02_ferri (dopo la 2ª stanza)
- **CHIAVE 2**: c02_diario (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c02_uscita

Scene di raccordo e di bivio: c02_ultime.

## Collegamenti
- Viene da: [[C01 La chiamata]]. Legge `c01_cassa_aperta` e `c01_cassa_sigillata`.
- Porta a: `c02_diario_preso` e `c02_diario_lasciato` pesano in C08 (il Lutto di Aldrenn).

## Versione A (completa)

### SCENA c02_cella — La cella
Immagine: ossa
Testo: Dietro una porta che nessuno ha chiuso a chiave c'è una cella piccola. Al centro una sedia di ferro, e legata alla sedia una donna anziana con la tunica nera dell'archivio. Ha le mani sul bracciolo, spezzate dita per dita: ogni nocca ha un colore diverso. Alza la testa. Respira. Dice di sapere chi siete.

DIALOGO
- Ysolde Marrenth (voce rotta, controllata): «Ho chiesto dove andavano i nomi. Questo è quello che costa.»

SCELTE
1. Avvicinatevi alla Maestra → c02_ferri
   Riuscita: Gli occhi sono lucidi ma attenti. «Piano. Non toccatemi le mani.»
2. Controllate che non ci siano guardie → c02_ferri
   Prova: AGI 12
   Riuscita: La cella è vuota: i Ceneri sono usciti da poco. Sul tavolo c'è ancora una penna intinta. Effetti: xp 10
   Fallimento: Una assi cede sotto il piede. La donna sorride: «Sono andati via. Non vi sentono.» Effetti: eco +1
3. Slegatela subito → c02_ferri
   Riuscita: Le funi sono state sciolte e riannodate più volte: la sedia l'hanno ripulita per tempo. Effetti: xp 10

AMBIENTE
- Sul pavimento, ordinate come in un archivio, ci sono sette dita di cera: segnano le ore dell'interrogatorio.

REGIA
- Il respiro della donna è l'unico rumore. Ogni tanto qualcosa gocciola nel pozzetto.

LOG
- Scoperto: La Maestra è stata torturata dai Ceneri per aver chiesto dei nomi.
- Personaggi: Ysolde Marrenth
- Segni: nessuno
- Aperto: Perché il Concilio la teneva viva

### SCENA c02_ferri — I ferri
Immagine: lama
Testo: Sul tavolo ci sono gli strumenti: un martelletto da calzolaio, tenaglie lunghe, un registro con una colonna di domande scritta fitta e una colonna di risposte quasi vuota. Ysolde parla piano, perché ogni respiro le pesa. «Non è il dolore. Il dolore è semplice. È che scrivevano ogni risposta, e ogni volta mi sembrava giusto rispondere.»

SCELTE
1. Chiedetele cosa vuole che facciate → c02_diario
   Riuscita: «Che non mi lasciate qui.» Poi: «Anzi. Lasciatemi. Prendete questo.» Effetti: +segno: c02_maestra_ascoltata
2. Leggete il registro dell'interrogatorio → c02_diario
   Prova: MEN 12
   Riuscita: Le domande sono sempre le stesse: dove vanno i nomi, chi li brucia, chi li compra. Le risposte sono sempre: non lo so. Effetti: xp 15
   Fallimento: Le righe si accavallano. Leggete troppo e capite poco. Effetti: eco +1
3. Fate cessare la sua pena con una lama → c02_diario
   Riuscita: Lei vi guarda un istante, poi socchiude gli occhi. «No. Non ancora. Prima il libro.» Effetti: +segno: c02_maestra_pietosa

AMBIENTE
- Sulle tenaglie c'è un po' di cera, come per non lasciare segni.

REGIA
- La voce della Maestra scende a ogni frase: sembra consumarsi a ogni parola.

LOG
- Scoperto: Il Concilio ha interrogato la Maestra per giorni.
- Personaggi: Ysolde Marrenth
- Segni: ?c02_maestra_ascoltata ?c02_maestra_pietosa
- Aperto: Cosa ha detto di troppo

### SCENA c02_diario — Il diario
Immagine: lettera
Testo: La Maestra indica con il mento la tasca della veste. «Un diario cifrato. Un solo libro, mille nomi dentro, e un'unica pagina che conta: il Lutto di Aldrenn.» Ha il fiato corto. «Chi lo legge finisce come me. Chi non lo legge finisce come tutti.» Con le mani spezzate non può darvelo: dovete prenderlo voi.

DIALOGO
- Ysolde Marrenth (sussurrata): «Il Concilio ha un nome per ogni cosa. Per questo non ne ha uno per lui.»

SCELTE
1. Prendete il diario → c02_ultime
   Riuscita: Il cuoio è caldo, come se qualcuno lo avesse tenuto stretto fino a un momento prima. Effetti: xp 20, +segno: c02_diario_preso
2. Lasciate il diario dov'è → c02_ultime
   Riuscita: La Maestra lo guarda e non dice niente. Il silenzio è un giudizio. Effetti: +segno: c02_diario_lasciato
3. Chiedete cosa dice la pagina del Lutto → c02_ultime
   Prova: MEN 13
   Riuscita: «Che il corpo si è mosso, una volta. Non vi dico di più: lo scoprirete a vostre spese.» Effetti: xp 15
   Fallimento: Tace. «Non ora.» Effetti: eco +1

AMBIENTE
- Nel cuoio del diario c'è un buco bruciato, a forma di scheggia.

REGIA
- Un colpo di tosse. Una goccia nel pozzetto. Poi più niente.

LOG
- Scoperto: Il diario cifrato contiene la pagina del Lutto di Aldrenn.
- Personaggi: Ysolde Marrenth
- Segni: ?c02_diario_preso ?c02_diario_lasciato
- Aperto: Cos'è il Lutto

### SCENA c02_ultime — Le ultime parole
Immagine: volto
Testo: Ysolde chiude gli occhi. «Cercate il Lutto», dice. Poi ripete, quasi a sé stessa: «Cercate il Lutto». La testa le cade lentamente, come quella di chi si addormenta in carrozza. Il respiro rallenta, si inceppa, si ferma. Non c'è nessuna scena. Ci sono le sue mani sul bracciolo, e la sedia.

SCELTE
1. Chiudetele gli occhi → c02_uscita
   Riuscita: Le palpebre sono tiepide. Fuori, sulle scale, qualcuno tossisce.
2. Dite il suo nome ad alta voce → c02_uscita
   Riuscita: «Ysolde Marrenth.» Il nome resta nella stanza un attimo più del normale, poi si allontana, come attirato altrove. Effetti: xp 10, eco +1
3. Uscite senza guardare indietro → c02_uscita
   Riuscita: La porta si richiude da sola dietro di voi.

AMBIENTE
- La sedia è calda ancora per il corpo che l'ha tenuta.

REGIA
- Il silenzio dura quanto serve a capire che non si rompe.

LOG
- Scoperto: La Maestra è morta dopo aver consegnato il diario.
- Personaggi: Ysolde Marrenth
- Segni: nessuno
- Aperto: Chi ha ordinato la tortura

### SCENA c02_uscita — Il Concilio vi vede
Immagine: consiglio
Testo: Risalite dalla cella e due Ceneri vi aspettano alla svolta delle scale: maschere di ceramica, mantelli grigi di cenere, una lanterna di lumite. Non estraggono armi. Uno tiene un registro aperto e scrive i vostri nomi. L'altro si fa da parte e vi lascia passare, con la gentilezza di chi sa dove state andando.

SCELTE
1. Chiedete cosa scrivono → fine_capitolo
   Prova: MEN 13
   Riuscita: «Chi esce da Haldrim», dice. Poi, quasi cortese: «E chi vi ha lasciato uscire.» Effetti: xp 20
   Fallimento: Il Cenere chiude il registro prima che possiate leggere un'altra riga. Effetti: eco +1
2. Passate a testa alta → fine_capitolo
   Riuscita: Nessuno vi ferma. Alle vostre spalle sentite la penna riprendere a scrivere.
3. Provate a fuggire dalle scale laterali → fine_capitolo
   Prova: AGI 14
   Riuscita: Una porta di servizio dà sul porto. Sembrava troppo facile, e lo è. Effetti: xp 15
   Fallimento: La porta è murata. Indietro i Ceneri non vi hanno seguiti: non c'è bisogno. Effetti: vita -2

AMBIENTE
- Il registro dei Ceneri ha già una colonna per ognuno dei vostri nomi.

REGIA
- Il fruscio della penna. Una lanterna che si abbassa quando passate.

LOG
- Scoperto: I Ceneri hanno annotato chi è sceso a Haldrim.
- Personaggi: I Ceneri
- Segni: nessuno
- Aperto: Perché non vi fermano

