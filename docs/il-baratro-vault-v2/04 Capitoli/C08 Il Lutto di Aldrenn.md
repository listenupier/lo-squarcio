---
tipo: capitolo
id: c08
titolo: Il Lutto di Aldrenn
strato: "[[04 Dolmor]]"
movimento: I
atto: I
versioni: [A]
personaggi: [Ysolde Marrenth, Maelis Ornavane]
segni_creati: [c08_lutto_noto, c08_lutto_negato, c08_bruciare_mai, c08_bruciare_forse]
segni_letti: [c02_diario_preso, c02_diario_lasciato, c05_patto_accettato, c07_nomi_letti]
stato: bozza v2
---
# C08 Il Lutto di Aldrenn

**Sinossi.** Il diario della Maestra, letto a Dolmor con la sua voce, racconta il Lutto: anni fa il corpo sotto la roccia si è mosso. I testimoni sono stati bruciati e i loro nomi cancellati dal Concilio. La lumite che Aldrenn brucia è fatta di quei nomi.

## Struttura
- **APERTURA**: c08_lettura
- **CHIAVE 1**: c08_pagina (dopo la 2ª stanza)
- **CHIAVE 2**: c08_corpo (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c08_fine_atto

Scene di raccordo e di bivio: c08_decisione.

## Collegamenti
- Viene da: [[C07 La roccia calda]]. Legge `c02_diario_preso`, `c05_patto_accettato`, `c07_nomi_letti`.
- Porta a: l'atto II (C09). `c08_bruciare_mai` e `c08_bruciare_forse` pesano nei finali morali (C24).

## Versione A (completa)

### SCENA c08_lettura — Il diario letto
Immagine: lettera
Testo: Nella nicchia di Dolmor aprite il diario cifrato. Con la cartografa e Ilwen riuscite a leggerlo: i caratteri si compongono come le mani di una donna che scrive piano. Sentite la voce della Maestra, non registrata ma presente, a mezza altezza. «Questo è il Lutto di Aldrenn», dice, «e io ero lì.»

DIALOGO
- Ysolde Marrenth (voce registrata, calma): «Se mi sentite, siete scesi abbastanza. Io non scendo più.»

SCELTE
1. Ascoltate fino in fondo → c08_pagina
   Riuscita: La voce non si ferma finché non avete ascoltato tutto. Effetti: xp 20, +segno: c08_lutto_noto
2. Interrompete per fare domande → c08_pagina
   Prova: MEN 13
   Riuscita: La voce sembra rispondere, ma è già avanti. Capite lo stesso. Effetti: xp 15, +segno: c08_lutto_noto
   Fallimento: La voce si ferma e ripete la frase di prima, da capo. Effetti: eco +1
3. Chiudete il diario → c08_pagina
   Riuscita: Il libro si apre di nuovo da solo, alla stessa pagina. Effetti: +segno: c08_lutto_negato

AMBIENTE
- Il diario non ha l'odore del cuoio ma della cera consumata.

REGIA
- La voce parla a bassa intensità. Nessuno si muove finché non finisce una frase.

LOG
- Scoperto: Il diario è letto con la voce della Maestra.
- Personaggi: Ysolde Marrenth
- Segni: ?c08_lutto_noto ?c08_lutto_negato
- Aperto: Cosa dice il Lutto

### SCENA c08_pagina — La pagina del Lutto
Immagine: muro_nomi
Testo: «Dieci anni fa», legge la voce, «una notte tutte le candele di Aldrenn si sono girate insieme. Il corpo sotto la roccia si è mosso. Per un respiro. Chi lo ha visto è stato arrestato: guardie, cantinieri, un sacerdote. Il Concilio li ha bruciati nel forno grande, di notte, uno a uno.» Una pausa. «E poi ha bruciato i loro nomi, perché non tornassero a dirlo.»

DIALOGO
- Ysolde Marrenth (voce registrata): «Aldrenn non brucia carbone. Brucia nomi.»

SCELTE
1. Chiedete dove sono finiti i nomi → c08_corpo
   Prova: MEN 13
   Riuscita: «Nella lumite», dice la voce. «Ogni scheggia grigia è un morto che non ha potuto dirlo.» Effetti: xp 25
   Fallimento: La voce passa oltre. Resta solo la parola lumite. Effetti: eco +1
2. Chiedete chi ha dato l'ordine → c08_corpo
   Riuscita: «Il Concilio. Ma uno solo ha scritto la lista: Caldrith Venn.» La voce esita su un nome. Effetti: xp 20, +segno: c08_lutto_noto
3. Non volete sentire altro → c08_corpo
   Riuscita: Qualcuno vi prende il braccio. Ilwen. «Non si può smettere di sapere.» Effetti: eco +1

AMBIENTE
- La nebbia fuori si addensa, come per ascoltare.

REGIA
- Una pausa lunga quanto un respiro: poi la voce riprende.

LOG
- Scoperto: Il Concilio ha bruciato i testimoni e i loro nomi.
- Personaggi: Ysolde Marrenth, Caldrith Venn
- Segni: ?c08_lutto_noto
- Aperto: Chi dà l'ordine

### SCENA c08_corpo — Il corpo sotto la roccia
Immagine: soglia_vuoto
Testo: L'ultima pagina è una pianta: la città, la roccia, e sotto la roccia una forma larga e vuota, disegnata con l'inchiostro più scuro. «Non è un mostro», dice la Maestra. «È un corpo. E dorme finché ha addosso un nome. Ogni nome bruciato ne leva un po'.» Sul foglio, in margine, un numero: un conteggio che scende.

SCELTE
1. Chiedete quanti nomi mancano → c08_decisione
   Prova: MEN 14
   Riuscita: La Maestra non lo sa. Ilwen sì: «Quattro anni. Forse meno.» Effetti: xp 25
   Fallimento: Il numero è in un'altra scrittura. Non riuscite a leggerlo. Effetti: eco +1
2. Chiedete come si sveglia → c08_decisione
   Riuscita: «Bruciando lumite, un po' per volta. E non c'è modo di sapere quanto sia troppo.» Effetti: xp 15
3. Guardate l'inchiostro scuro → c08_decisione
   Prova: AGI 12
   Riuscita: L'inchiostro è vivo: si muove appena, lungo la forma. Effetti: xp 20, eco +1
   Fallimento: Il foglio si stacca dalla pagina. Fate in tempo a prenderlo. Effetti: vita -1

AMBIENTE
- Sul margine c'è la macchia di una goccia, forse di tè.

REGIA
- La voce della Maestra si abbassa. Poi tace per un lungo istante.

LOG
- Scoperto: Sotto Aldrenn dorme un corpo tenuto fermo dai nomi.
- Personaggi: Ysolde Marrenth
- Segni: nessuno
- Aperto: Cosa succede se si sveglia

### SCENA c08_decisione — La domanda
Immagine: volto
Testo: Il diario finisce. La nebbia, fuori, si ritrae di un passo. Ilwen si alza per prima: «Se la lumite è fatta di nomi, ogni lampione di Aldrenn è un morto che brucia.» Aldous annuisce piano. Qualcuno deve dire cosa fare: continuare a scendere, tornare indietro, o decidere cosa significa saperlo.

DIALOGO
- Ilwen Marr (ferma): «Io conto i nodi. Questo è il primo che non voglio sciogliere.»

SCELTE
1. Giurate di non bruciare più lumite → c08_fine_atto
   Riuscita: Ilwen annuisce. Aldous non dice niente: ha già deciso da tempo. Effetti: xp 25, +segno: c08_bruciare_mai
2. Dite che brucerete solo se serve → c08_fine_atto
   Riuscita: Una promessa con un'uscita. Ilwen la guarda a lungo, poi distoglie gli occhi. Effetti: xp 15, +segno: c08_bruciare_forse
3. Non rispondete → c08_fine_atto
   Riuscita: Il silenzio è una risposta. Anche se non la scegliete, la date. Effetti: eco +1

AMBIENTE
- Sulla parete la luce delle schegge pulsa più lentamente.

REGIA
- Silenzio compatto. Qualcuno respira in modo diverso dagli altri.

LOG
- Scoperto: Il gruppo sa cos'è la lumite.
- Personaggi: Ilwen Marr, Aldous Marr
- Segni: ?c08_bruciare_mai ?c08_bruciare_forse
- Aperto: Cosa farà il Concilio

### SCENA c08_fine_atto — Fine dell'atto I
Immagine: pozzo
Testo: Dolmor tace. Dietro di voi resta un archivio di nomi, davanti una discesa fatta di culti, ibridi e candele. Aldrenn, lontana, brucia ancora: lo sapete, perché la roccia ha un calore più preciso adesso, una temperatura che riconoscete. La città è ricca e ordinata e vive di morti. Chi vi ha mandato a scendere sapeva esattamente cosa avreste trovato.

SCELTE
1. Scendete verso Ymrath → fine_capitolo
   Riuscita: La galleria si apre. Il sonno di Hypnos vi lascia, o lo credete. Effetti: xp 40
2. Rileggete il diario prima di partire → fine_capitolo
   Prova: MEN 13
   Riuscita: Ysolde ha un'ultima frase, sbiadita: «Non fidatevi di chi paga in anticipo.» Effetti: xp 30
   Fallimento: Il diario si richiude da solo. Basta così. Effetti: eco +1
3. Lasciate un segno per chi verrà → fine_capitolo
   Riuscita: Scrivete il nome della Maestra sulla roccia. Si scalda e si dissolve. Effetti: xp 20

AMBIENTE
- Il calore della roccia è lo stesso di una mano tiepida.

REGIA
- Un respiro profondo. Poi i passi sul sentiero verso il basso.

LOG
- Scoperto: L'atto I è concluso: il gruppo conosce la natura della lumite.
- Personaggi: nessuno
- Segni: nessuno
- Aperto: Chi ha mandato il gruppo

