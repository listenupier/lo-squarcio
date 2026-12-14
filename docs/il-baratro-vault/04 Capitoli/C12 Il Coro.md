---
tipo: capitolo
id: c12
titolo: Il Coro
strato: "[[06 Le Discenderie]]"
movimento: II
atto: VI
versioni: [A, B, C]
personaggi: [Il Coro, L'Appello, Giobatta Cima, Adelasia Cassone]
segni_creati: [coro_ascoltato, c12_sonno, c12_coro_libero, c12_signora, c12_cuore]
segni_letti: [bruno_salvo, bruno_abbandonato, lumite_rivelata, campane_zitte, campane_riparate, patto_orsola, orsola_tradita, c11_morti_detti, c10_braccio_di_bruno, c09_bugia_a_bruno, coro_ascoltato]
stato: bozza
---
# C12 Il Coro

**Sinossi.** La compagnia entra nel [[Il Coro|Coro]]: una massa di morti fusi nella lumite del fondo. Il suo capo, il Chiamante, li chiama per nome e li prende dentro. Quando cade, il Coro si apre e li guarda, e ha paura: non di loro. Più in basso c'è [[L'Appello]]. Le vecchie quattro scelte finali diventano svolte (il Sonno, il Coro Libero, la Signora del Fondo, il Cuore): ognuna lascia un segno e porta più giù. Non finisce niente qui.

## Struttura
- **APERTURA**: c12_porta
- **CHIAVE 1**: c12_sveglio / c12_assopito (dopo la 2ª stanza; secondo `campane_zitte` o `campane_riparate`)
- **CHIAVE 2**: c12_addii (dopo la 4ª stanza)
- **BOSS**: Il Chiamante, capo del [[Il Coro|Coro]] (scena c12_chiamante, due fasi)
- **CHIUSURA**: c12_sotto (tutte le svolte portano qui, mai a `fine_campagna`)

## Collegamenti
- Viene da: [[C11 Ciò che chiama]] (segni letti: `orsola_tradita`, `c11_morti_detti`, `patto_orsola`), [[C10 Il Campanaro]] (`campane_zitte` / `campane_riparate`, `lumite_rivelata`, `c10_braccio_di_bruno`), [[C09 Le campane]] (`bruno_salvo` / `bruno_abbandonato`, `c09_bugia_a_bruno`).
- Porta a: [[C13 La Sordina]] (`coro_ascoltato`, `c12_sonno`, `c12_coro_libero`, `c12_signora`, `c12_cuore`), [[C18 Il Baratro]] (`coro_ascoltato`).

## Versione A (completa)

### SCENA c12_porta — La porta del Coro
Immagine: porta_bocca
Testo: La porta è una bocca. Ai lati, denti di lumite lunghi come braccia. Dall'interno viene un respiro regolare, a ondate. L'aria pesa. Ogni nome inciso nelle pareti brilla appena quando lo guardate. Chi porta il Nome Aperto sente la bocca sul petto muoversi nello stesso ritmo del respiro.
Varianti:
- Un arco di lumite, spalancato, con quattro file di denti sui bordi. Dietro, un respiro lento e regolare. I nomi incisi sulle pareti si accendono uno alla volta, mentre vi avvicinate.

SCELTE
1. Passate tra i denti → c12_corridoio
   Effetti: eco +1, xp 20
2. Spezzate un dente → c12_corridoio
   Prova: SQUADRA FOR 30
   Riuscita: il dente si schianta sul pavimento e il respiro salta una battuta. Dentro la radice c'è lumite buona. Effetti: lumite +100, xp 40
   Fallimento: il dente non cede e il contraccolpo vi spacca le mani. Effetti: vita -4
3. Leggete i nomi sulla porta → c12_corridoio
   Requisito: ?segno: lumite_rivelata
   Riuscita: i nomi sono in ordine di arrivo, dal più vecchio al più nuovo. Quelli in fondo sono di questa settimana. Effetti: eco +1, xp 40

AMBIENTE
- Il dente più vicino ha incisa una riga sola, in grafia da cancelleria: «Entrata.»

REGIA
- Un respiro lento, una pausa lunga, un altro. Fate coincidere il respiro con le frasi.

LOG
- Scoperto: la porta del Coro è una bocca che respira; i nomi sono in ordine di arrivo.
- Personaggi: nessuno.
- Segni: letto ?segno: lumite_rivelata.
- Aperto: cosa c'è dietro il respiro.

### SCENA c12_corridoio — I volti del muro
Immagine: corridoio_volti
Testo: Un lungo corridoio. Ai lati, facce in rilievo con gli occhi aperti. Seguono il vostro passo. Quando vi voltate, le bocche sono diverse da prima. Qualcuna sorride. Qualcuna ha ancora la lingua. Il pavimento è un letto di lumite compatto, tiepido come un fianco. Ogni volta che qualcuno di voi parla, le facce voltate verso di lui si chiudono come fiori.

SCELTE
1. Avanzate nel corridoio → c12_sveglio
   Requisito: ?segno: campane_zitte
2. Avanzate nel corridoio → c12_assopito
   Requisito: ?segno: campane_riparate

AMBIENTE
- Una faccia ha i tratti di una guardia di Adelasia; era sulla rampa fino a poco fa.

REGIA
- Tenete il silenzio mentre i giocatori scelgono. Il corridoio si comporta secondo le campane.

LOG
- Scoperto: il Coro vi guarda attraverso le facce; reagisce al silenzio o alle campane.
- Personaggi: nessuno.
- Segni: letto ?segno: campane_zitte o ?segno: campane_riparate.
- Aperto: come prende il Coro la compagnia.

### SCENA c12_sveglio — Il Coro senza campane
Immagine: corridoio_urla
Condizione: ?segno: campane_zitte
Testo: Senza campane il Coro non dorme. Le facce del muro urlano a bocca spalancata e senza voce: sentite solo la pressione che sale ai timpani e il sapore del ferro. Il pavimento trema a ogni urlo muto. Una mano del letto vi si chiude sul ginocchio, senza stringere. È una mano che chiede.

SCELTE
1. Attraversate a testa bassa → c12_nome
   Prova: SQUADRA MEN 30
   Riuscita: tenete il passo in fila, a occhi chiusi, uno con la mano sulla spalla dell'altro. Effetti: xp 40
   Fallimento: qualcuno si ferma e la pressione gli esce dal naso. Effetti: vita -4, eco +1
2. Rispondete alle facce, una per una → c12_nome
   Effetti: eco +2, xp 50
3. Dite il nome del vostro morto → c12_nome
   Requisito: ?segno: c11_morti_detti
   Riuscita: le facce vicine si chiudono, ognuna sulla propria bocca. Il letto vi lascia passare. Effetti: eco -1, xp 50

AMBIENTE
- Dove il corridoio piega, una faccia ha ancora le labbra ferme sull'ultima sillaba. È un nome di sei lettere.

REGIA
- Tagliate ogni suono: la voce del narratore sale e si ferma. Fate sentire solo il fiato dei giocatori.

LOG
- Scoperto: senza campane il Coro è sveglio, urla senza voce, e cerca ascolto.
- Personaggi: nessuno.
- Segni: letto ?segno: c11_morti_detti.
- Aperto: cosa vuole davvero.

### SCENA c12_assopito — Il Coro con le campane
Immagine: corridoio_sonno
Condizione: ?segno: campane_riparate
Testo: Le campane arrivano ovattate da molto in alto, un colpo ogni quattro secondi. Le facce del muro dormono a bocca molle, con la lingua fuori. Ogni tanto una dice una sillaba a metà, come chi parla nel sonno. Il pavimento ha un ritmo lento, che vi cresce nelle gambe. Camminare è come camminare dentro una canna di organo.

DIALOGO
- Una faccia del muro (impastata, a occhi chiusi): «Dormo… non… voglio… più…»

SCELTE
1. Camminate senza svegliarle → c12_nome
   Prova: SQUADRA AGI 30
   Riuscita: passate piano, nei punti in cui il pavimento non cede. Effetti: xp 40
   Fallimento: qualcuno inciampa e una faccia si sveglia, e morde. Effetti: vita -4
2. Tenete il ritmo delle campane coi passi → c12_nome
   Effetti: xp 30
3. Dite il nome del vostro morto → c12_nome
   Requisito: ?segno: c11_morti_detti
   Riuscita: la faccia più vicina si apre appena, senza svegliarsi, e vi dice il nome a sua volta. Effetti: eco -1, xp 50

AMBIENTE
- Le campane, qui, hanno un'eco che arriva in ritardo di un colpo. Se vi fermate, continuano a battere dentro il petto.

REGIA
- Fate un battito sul tavolo, lento, ogni quattro secondi, per tutta la scena.

LOG
- Scoperto: con le campane riparate il Coro dorme, di un sonno stanco e lento.
- Personaggi: nessuno.
- Segni: letto ?segno: c11_morti_detti.
- Aperto: se dorme per riposare o perché è stato addormentato.

### SCENA c12_nome — Lo spazio libero
Immagine: muro_spazio
Testo: Davanti al Coro, la parete è piena di nomi. Tra questi c'è il vostro, quello di tutti voi, e uno spazio libero, liscio, fatto per un nome in più. La lumite ha un odore di pane caldo. Qualcosa, lì, aspetta di essere scritto. Il resto del muro è fitto di lettere, riga su riga, fino al soffitto, fino a dove il respiro vi arriva.

SCELTE
1. Incidete il vostro nome → c12_addii
   Effetti: eco +2, xp 30
2. Lasciate lo spazio vuoto → c12_addii
   Effetti: xp 30
3. Cercate il nome di Giobatta → c12_addii
   Requisito: ?segno: bruno_abbandonato
   Riuscita: c'è, scritto da poco, con la lumite ancora molle. Sotto, ventidue più piccoli. Effetti: eco +1, xp 30
4. Fermate Giobatta davanti allo spazio → c12_addii
   Requisito: ?segno: bruno_salvo
   Effetti: rapporto: Giobatta Cima +1, xp 30

AMBIENTE
- Se Giobatta è con voi, si ferma davanti allo spazio liscio e non dice niente. Le sue voci invece sì: tutte insieme, una sola parola, bassa.

REGIA
- Se Giobatta è con voi, fate dire alle ventidue voci «Capo» una volta, molto piano, e basta.

LOG
- Scoperto: uno spazio libero nel muro dei nomi aspetta un nome in più.
- Personaggi: [[Giobatta Cima]] (se è con voi, o il suo nome sul muro).
- Segni: letto ?segno: bruno_abbandonato, letto ?segno: bruno_salvo.
- Aperto: chi sarà scritto nello spazio.

### SCENA c12_addii — Un fuoco prima della fine
Immagine: fuoco_coro
Testo: Accendete un fuoco con le ultime schegge. Fa caldo, per un'ora. Qualcuno racconta una storia. Qualcuno non la finisce. Le voci del Coro si abbassano, come per ascoltare. Il fumo sale dritto, in una stanza dove non c'è un soffitto che lo fermi. Chi porta il Nome Aperto lo guarda fino all'ultimo.

DIALOGO
- [[Giobatta Cima]] (se è con voi, rivolto al fuoco): «Gnese cantava male. Cantava lo stesso. Non l'ho mai detto a nessuno.»

SCELTE
1. Dividete il pane → c12_chiamante
   Effetti: vita +4, xp 20
2. Scrivete una lettera per Orlo → c12_chiamante
   Effetti: xp 30
3. Ditegli la verità su Gnese → c12_chiamante
   Requisito: ?segno: c09_bugia_a_bruno
   Riuscita: Giobatta ascolta senza muovere il volto. Poi si siede con la schiena girata. Effetti: eco +1, rapporto: Giobatta Cima +1
4. Chiedetegli del braccio che non ha più → c12_chiamante
   Requisito: ?segno: c10_braccio_di_bruno
   Riuscita: Giobatta dice: «Era l'unico pezzo di me che non aveva nomi dentro.» Effetti: rapporto: Giobatta Cima +1, xp 30
5. Mettete una guardia sulla rampa → c12_chiamante
   Requisito: ?segno: orsola_tradita
   Effetti: xp 30

AMBIENTE
- Il fuoco fa una luce rossa sul muro dei nomi, e i nomi, per un'ora, sembrano tutti caldi.

REGIA
- Parlate piano. Se potete, accendete davvero una candela. Lasciate un minuto di silenzio dopo la scelta.

LOG
- Scoperto: il fuoco prima della fine; qualcuno dice ciò che non aveva detto.
- Personaggi: [[Giobatta Cima]] (se salvo), [[Adelasia Cassone]] (alle spalle, se tradita).
- Segni: letto ?segno: c09_bugia_a_bruno, ?segno: c10_braccio_di_bruno, ?segno: orsola_tradita.
- Aperto: il Chiamante.

### SCENA c12_chiamante — Il Chiamante
Immagine: chiamante
Testo: Il fuoco si spegne da solo. Dal fondo la parete si stacca: una massa di carne e cristallo, a grappoli di facce, migliaia di bocche chiuse. Il Chiamante. Le bocche si aprono una dopo l'altra e dicono i vostri nomi in ordine, con la voce di ogni vostro morto. Poi si chiudono su di voi. Una vena grossa come una corda di nave pulsa al centro del petto.

DIALOGO
- Il Chiamante (tutte le bocche, ciascuna con un nome): «Entrate. Siete già dentro.»

SCELTE
1. Colpite la vena mentre uno la tiene → c12_apre
   Prova: SQUADRA FOR 30
   Riuscita: la vena si apre e il Chiamante barcolla. Effetti: xp 70
   Fallimento: chi tiene la vena viene tirato dentro fino alla vita. Effetti: vita -8, eco +2
2. Fatelo tacere leggendo i suoi nomi → c12_apre
   Requisito: ?segno: lumite_rivelata
   Riuscita: a ogni nome una bocca si chiude, in ordine, fino all'ultima. Effetti: eco +1, xp 70
3. Lasciate che Giobatta la tenga → c12_apre
   Requisito: ?segno: bruno_salvo
   Riuscita: Giobatta afferra la vena con la mano buona. Le sue ventidue voci gridano. Lui no. Effetti: xp 70, rapporto: Giobatta Cima +1

BARK
- Il Chiamante · entra in combattimento · «(tutte le bocche, il vostro nome.)»
- Il Chiamante · colpo · «Entrate. Siete già dentro.»
- Il Chiamante · seconda fase (metà vita) · «(le bocche si girano al contrario e dicono, a coro:) Fermatelo.»
- Il Chiamante · muore · «Siete interi.»

AMBIENTE
- Le facce sulla parete, a ogni colpo, chiudono gli occhi. Sono le prime che si sono aperte.

REGIA
- Fase 1: il Chiamante dice i nomi in ordine. Fase 2: dice una sola parola, in coro, e le sue bocche guardano verso il basso, non verso di voi.

LOG
- Scoperto: il Chiamante è la voce del Coro che prende dentro i vivi; a metà scontro smette di chiamare e comincia a chiedere.
- Personaggi: [[Giobatta Cima]] (se salvo).
- Segni: letto ?segno: lumite_rivelata, ?segno: bruno_salvo.
- Aperto: perché, a metà, si volta.

### SCENA c12_apre — Il Coro si apre
Immagine: coro_aperto
Testo: Il Chiamante cade. La massa di carne e cristallo si apre come un petto. Dentro, a migliaia, i morti vi guardano. Una voce sola, fatta di tante: «Siete interi. Scegliete.» Poi smette. Le bocche si girano tutte insieme, verso il pavimento, verso il basso. Non guardano voi. Guardano sotto di voi, e hanno la faccia di chi ha sentito una porta chiudersi in una casa vuota.

DIALOGO
- Il Coro (una voce fatta di molte, a mezza voce): «Non di voi. Più giù. Legge. Legge i nostri nomi, e noi restiamo.»
- Il Coro: «[[L'Appello]]. Ci tiene. Non possiamo andare.»

SCELTE
1. Ascoltateli fino in fondo → c12_svolta
   Effetti: eco +1, xp 50, +segno: coro_ascoltato
2. Chiedete cosa c'è più in basso → c12_svolta
   Effetti: xp 30
3. Chiedete dei ventidue di Giobatta → c12_svolta
   Requisito: ?segno: bruno_salvo
   Riuscita: «Sono con noi. Anche lui, se vuole. Ma lui vuole restare con voi.» Effetti: xp 30, rapporto: Giobatta Cima +1

AMBIENTE
- Nel petto aperto del Coro, tra i morti, c'è il cappello da marinaio del Leviatano. Non è lo stesso: è il suo gemello.

REGIA
- Fate cadere ogni rumore, poi un solo colpo di campana, lontano, se le campane sono state riparate; altrimenti niente.

LOG
- Scoperto: il Coro ha paura dell'Appello, più in basso; non vuole che lo si fermi, vuole che lo si ascolti.
- Personaggi: [[Il Coro]], [[L'Appello]] (nominato).
- Segni: +coro_ascoltato (se lo avete ascoltato fino in fondo).
- Aperto: cosa farne.

### SCENA c12_svolta — Quattro strade, nessuna è la fine
Immagine: coro_bivio
Testo: Il Coro tace. Il muro di facce, i nomi che brillano, il vostro, lo spazio vuoto. Tutti hanno il fiato in gola. Quattro cose potete fare di lui, e ognuna lascia un segno. Nessuna vi lascia uscire: sotto il Coro, nel pavimento, c'è ancora la scala. Uno di voi parlerà per tutti.

SCELTE
1. Fatelo dormire: il Sonno → c12_sonno
   Requisito: ?segno: campane_riparate
2. Liberate la sua voce: il Coro Libero → c12_libero
   Requisito: ?segno: coro_ascoltato
3. Consegnatelo a Adelasia: la Signora del Fondo → c12_signora
   Requisito: ?segno: patto_orsola, !segno: orsola_tradita
4. Prendetelo dentro di voi: il Cuore → c12_cuore
5. Scendete senza decidere → c12_sotto
   Effetti: eco +1

AMBIENTE
- Sul pavimento, sotto la lumite, si intravede il primo gradino di una scala di vetro.

REGIA
- Lasciate un respiro prima di leggere le scelte. Poi leggetele senza commenti, una per volta, con la stessa voce.

LOG
- Scoperto: le quattro scelte sul Coro sono svolte, non finali.
- Personaggi: [[Il Coro]].
- Segni: letto ?segno: campane_riparate, ?segno: coro_ascoltato, ?segno: patto_orsola.
- Aperto: quale svolta e cosa costa.

### SCENA c12_sonno — Il Sonno
Immagine: coro_sonno
Testo: Una a una, le facce chiudono gli occhi. Cantate piano il ritmo delle campane, e il Coro si lascia andare dall'alto in basso come una grande bestia che si sdraia. La luce verde cala. Il letto diventa freddo. Dormendo, il Coro continua a dire i nomi, a un solo respiro, pianissimo. Quello che dorme non protesta.

DIALOGO
- Il Coro (da lontano, quasi muto): «Grazie. Ma sotto di noi… legge ancora.»

SCELTE
1. Lasciatelo dormire e scendete → c12_sotto
   Effetti: xp 60, lumite -50, +segno: c12_sonno
2. Vegliatelo un'ora prima di andare → c12_sotto
   Effetti: eco -1, xp 40, +segno: c12_sonno

AMBIENTE
- La lumite nei muri ha smesso di fare luce. Le lanterne illuminano, per la prima volta in giorni, solo se stesse.

REGIA
- Lasciate spegnere lentamente il fuoco, i rumori, la voce. L'ultima frase del Coro va detta con il fiato.

LOG
- Scoperto: il Coro dorme, a patto di tenere le campane.
- Personaggi: [[Il Coro]].
- Segni: +c12_sonno.
- Aperto: se dormirà finché sotto qualcuno legge.

### SCENA c12_libero — Il Coro Libero
Immagine: coro_libero
Testo: Posate le mani sul muro di facce e lo aprite come una porta. Il Coro non urla. Per la prima volta, canta: un solo accordo, enorme, di migliaia di voci che dicono ciascuna il proprio nome. Il suono risale le rampe, le gallerie, i pozzi, fino a dove Orlo ha le finestre. Il letto si scalda. Un compagno ha le lacrime e non se ne accorge.

DIALOGO
- Il Coro (cantando, ciascuno a modo suo): «Ascoltateci. Ascoltateci. Ascoltateci.»

SCELTE
1. Lasciatelo cantare e scendete → c12_sotto
   Effetti: eco +2, xp 60, +segno: c12_coro_libero
2. Cantate con lui fino alla fine → c12_sotto
   Prova: SQUADRA MEN 30
   Riuscita: un nome per volta, ognuno di voi lo dice a voce alta nel canto. Effetti: eco -1, xp 70, +segno: c12_coro_libero
   Fallimento: la voce vi scivola via e il canto vi prende per un minuto. Effetti: vita -4, eco +2, +segno: c12_coro_libero

AMBIENTE
- Il suono ha una cosa strana: dopo l'accordo, sale un'altra voce, molto più in basso, e lo ripete.

REGIA
- Se avete modo, fate cantare davvero una nota lunga ai giocatori, tutti insieme, per qualche secondo.

LOG
- Scoperto: liberare il Coro significa farlo parlare ad alta voce; la sua voce arriva a Orlo.
- Personaggi: [[Il Coro]].
- Segni: +c12_coro_libero.
- Aperto: cosa risponde la voce più in basso.

### SCENA c12_signora — La Signora del Fondo
Immagine: orsola_coro
Testo: Adelasia vi ha seguiti a distanza. Entra adesso, senza guardie, e il Coro si volta verso di lei come un cane che riconosce il padrone sbagliato. Siede sul bordo del petto aperto e posa le mani sulle facce, una dopo l'altra. Le bocche le dicono «Signora». Lei sorride, finalmente, senza fretta, come a una cena che va bene.

DIALOGO
- [[Adelasia Cassone]] (accarezzando una faccia): «Buono. Buono. Ci siamo noi adesso.»

SCELTE
1. Consegnate il Coro a Adelasia → c12_sotto
   Riuscita: Adelasia vi ringrazia con un cenno, e sul bordo del letto una guardia vi porge una borsa. Effetti: lumite +150, eco +1, +segno: c12_signora
2. Rompete il patto sul fatto, riprendetevi la scelta → c12_svolta
   Effetti: xp 20

AMBIENTE
- Il Coro la chiama «Signora» con una voce un po' troppo uguale: le sillabe vengono tutte dalla stessa bocca.

REGIA
- Adelasia parla piano, a sé stessa. Non rivolta a voi, tranne per l'ultima frase.

LOG
- Scoperto: Adelasia prende il Coro; da qui, il Consiglio governa i morti.
- Personaggi: [[Adelasia Cassone]], [[Il Coro]].
- Segni: +c12_signora.
- Aperto: quanto dura prima che il Coro la riconosca.

### SCENA c12_cuore — Il Cuore
Immagine: coro_cuore
Testo: Nel petto aperto del Coro c'è uno spazio, in basso, che batte. Ha la forma di un uomo seduto. Uno di voi vi mette le mani, e poi le braccia, e poi si siede. Il Coro si chiude intorno a lui con un suono di pane che si assesta. Le facce sul muro si rilassano. Chi è dentro respira due volte, e la seconda è un'altra voce.

DIALOGO
- Il Coro (piano, dentro la voce di chi siede): «Resta. Ti teniamo. Non sei solo.»

SCELTE
1. Prendete il Coro dentro di voi → c12_sotto
   Riuscita: uno di voi esce con una cicatrice verde che batte a tempo con il Coro. Effetti: vita -8, eco +2, +segno: c12_cuore
2. Uscite subito, prima che si chiuda → c12_svolta
   Effetti: eco +1

AMBIENTE
- La cavità ha le impronte di chi l'ha riempita prima: tre sagome, una dentro l'altra, ognuna più piccola.

REGIA
- Quando uno di voi si siede, la musica diventa un battito sul tavolo, lento, due colpi e una pausa.

LOG
- Scoperto: il Coro ha un posto per un cuore; chi lo prende porta il Coro con sé.
- Personaggi: [[Il Coro]].
- Segni: +c12_cuore.
- Aperto: cosa resta di chi si siede.

### SCENA c12_sotto — Sotto il Coro
Immagine: scala_vetro
Testo: Sotto il Coro, una scala di vetro scende ancora, stretta, dritta, senza ringhiera. Il Coro non vi trattiene. Vi ha detto cosa c'è giù, e ha ancora quella faccia. Più in basso, qualcuno legge un nome dopo l'altro, in ordine, senza sbagliare, e nessuno ha mai sentito la fine della lista.

SCELTE
1. Scendete lasciandolo dormire → fine_capitolo
   Requisito: ?segno: c12_sonno
   Effetti: xp 40
2. Scendete mentre canta → fine_capitolo
   Requisito: ?segno: c12_coro_libero
   Effetti: xp 40
3. Scendete e lasciate la Signora alle spalle → fine_capitolo
   Requisito: ?segno: c12_signora
   Effetti: xp 40
4. Scendete con il Cuore che batte → fine_capitolo
   Requisito: ?segno: c12_cuore
   Effetti: xp 40
5. Scendete → fine_capitolo
   Effetti: xp 20

AMBIENTE
- Il primo gradino è caldo. Il secondo, un poco meno. Dal quarto in giù è freddo come vetro.

REGIA
- Chiudete lentamente, con un'unica voce che legge, molto bassa, in fondo. Poi niente.

LOG
- Scoperto: il Coro non è la fine; più giù, l'Appello legge.
- Personaggi: [[L'Appello]] (nominato).
- Segni: letto ?segno: c12_sonno, ?segno: c12_coro_libero, ?segno: c12_signora, ?segno: c12_cuore.
- Aperto: [[C13 La Sordina]] e oltre.

## Versione B (scaletta)
**La navata dei morti.** Stesso scopo: entrare nel Coro, abbatterne il capo, scoprire l'Appello.
1. Apertura: la porta è un arco di campane rovesciate; entrando, ogni campana ripete uno dei vostri nomi. Prova di squadra FOR per spezzare un battaglio.
2. Il corridoio è una navata di nicchie con facce: se `campane_zitte`, tutte urlano senza voce; se `campane_riparate`, dormono. Prova di squadra MEN o AGI.
3. Il muro dei nomi con lo spazio libero: si legge `bruno_abbandonato` (nome nuovo) o `bruno_salvo` (Giobatta si ferma).
4. Intimità: il fuoco con le ultime schegge, come in A (`c09_bugia_a_bruno`, `c10_braccio_di_bruno`, `orsola_tradita`).
5. Boss: il Chiamante scende dal soffitto come un lampadario di facce. Scelta di costo: chi tiene la vena (vita -8, eco +2) oppure Giobatta se salvo.
6. Il Coro si apre e ha paura: guardano in basso. `coro_ascoltato` se lo si ascolta fino alla fine.
7. Le quattro svolte: il Sonno (`c12_sonno`), il Coro Libero (`c12_coro_libero`), la Signora del Fondo (`c12_signora`), il Cuore (`c12_cuore`).
8. Chiusura: la scala di vetro; tutte portano sotto.

## Versione C (scaletta)
**Il pozzo dei respiri.** Stesso scopo, luoghi e colpo di scena diversi.
1. Apertura: la porta è un buco rotondo nel pavimento, con una scala a chiocciola di costole; l'aria sale a ondate. Prova di squadra AGI per scendere.
2. Il corridoio è un budello di carne e lumite che si stringe se `campane_zitte`, si dilata e dorme se `campane_riparate`.
3. Il muro dei nomi è un diaframma, con una fessura liscia per un nome in più.
4. Intimità: a un'ansa del budello si accende un fuoco; i vivi dicono ad alta voce i propri morti (`c11_morti_detti`).
5. Boss: il Chiamante è il diaframma stesso, con mille bocche sulle pareti. La vena è una corda tesa.
6. Quando cade, il Coro si rovescia come un guanto e mostra una fila di morti in ginocchio, tutti girati verso il basso.
7. Le quattro svolte con i segni `c12_sonno`, `c12_coro_libero`, `c12_signora`, `c12_cuore`; `coro_ascoltato` se lo ascoltate.
8. Chiusura: il budello continua verso il basso, in un tunnel di vetro.

## Da collegare
- `coro_ascoltato`: letto qui (c12_svolta) ma atteso anche in [[C13 La Sordina]] e [[C18 Il Baratro]] (come da Registro).
- `c12_sonno`, `c12_coro_libero`, `c12_signora`, `c12_cuore`: letti qui in c12_sotto per il tono dell'ultima scena; devono pesare anche in [[C13 La Sordina]] (il silenzio dopo il Coro) e in [[C18 Il Baratro]].
- `c12_signora` richiede `patto_orsola` e non `orsola_tradita`; la svolta è raggiungibile solo da chi ha accettato il patto in [[C08 Il Leviatano]] e non lo ha rotto in [[C11 Ciò che chiama]].
- `campane_zitte` e `campane_riparate`: letti in c12_corridoio; [[C13 La Sordina]] deve rileggerli.
- Nessuna svolta porta a `fine_campagna`: tutte arrivano a c12_sotto e poi a `fine_capitolo`.
