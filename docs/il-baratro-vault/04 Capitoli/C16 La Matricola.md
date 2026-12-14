---
tipo: capitolo
id: c16
titolo: La Matricola
strato: "[[10 La Matricola]]"
movimento: III
atto: VIII
versioni: [A, B, C]
personaggi: [Lo Scrivano, L'Appello, Zanetta Spluga]
segni_creati: [pagina_strappata, nome_scritto, c16_penna_presa]
segni_letti: [lumite_rivelata, indovinello_maren, c14_ribasso_pagato, c13_sottrazione]
stato: bozza
---
# C16 La Matricola

**Sinossi.** Una sala senza pareti, fatta di scaffali di registri di pietra, con numeri incisi e nessun nome. Ogni nome che cade viene scritto lì, e ciò che è scritto non si cancella: si barra. Lo [[Lo Scrivano|Scrivano]] vi ha già scritti. Qui si capisce la verità intera sulla lumite e su cosa legge l'[[L'Appello|Appello]]. Poi lo Scrivano cade, e dal registro si solleva una pagina bianca: la risposta all'indovinello di [[Zanetta Spluga]] la apre.

## Struttura
- **APERTURA**: c16_registro
- **CHIAVE 1**: c16_verita (dopo la 2ª stanza)
- **CHIAVE 2**: c16_barratura (dopo la 4ª stanza)
- **BOSS**: [[Lo Scrivano]] (scena c16_scrivano, due fasi; muore qui)
- **CHIUSURA**: c16_pagina_aperta / c16_pagina_chiusa (a seconda di `indovinello_maren`)

## Collegamenti
- Viene da: [[C15 L'Ergastolo]], [[C14 Il Ribasso]] (`c14_ribasso_pagato`), [[C13 La Sordina]] (`c13_sottrazione`), [[C10 Il Campanaro]] (`lumite_rivelata`, che qui diventa verità intera), [[C03 Gravità storta]] (`indovinello_maren`).
- Porta a: [[C17 Il Kaiadas]], [[C18 Il Baratro]] (`pagina_strappata`, `nome_scritto`, `c16_penna_presa`).

## Versione A (completa)

### SCENA c16_registro — Il Registro
Immagine: registro_pietra
Testo: Una sala senza pareti. Solo scaffali di registri di pietra, fino al soffitto, fino al buio, con volti a metà in ombra. Un'ombra con una penna scrive senza posa su un leggio lontano, e il rumore del pennino è l'unico suono. Ogni riga è un nome. Ogni nome è già barrato. Accanto a ogni scaffale, un uomo con un numero inciso sulla fronte archivia a mano, senza alzare gli occhi.

DIALOGO
- [[Personaggi minori#Cifrato 4411]] (meccanico, senza alzare la testa): «Il quattro-quattro-uno-uno ha detto di no.»

SCELTE
1. Cercate il vostro nome → c16_righe
   Riuscita: lo trovate subito. È scritto con inchiostro fresco, e la riga non è ancora barrata. Effetti: xp 35, eco +1
2. Cercate un nome che conoscete → c16_righe
   Riuscita: [[Adelasia Cassone]] è lì, con la sua firma in margine. Accanto alla firma, una data: nessuna. Effetti: xp 30, eco +1
3. Chiedete a Cifrato dove sono i nomi → c16_righe
   Riuscita: «Non ci sono nomi. Ci sono numeri e righe. I nomi li ha l'altro, più giù.» Effetti: xp 20

AMBIENTE
- Per terra, tra due scaffali, un mucchio di polvere di pietra: il pennino consuma il registro mentre lo scrive.

REGIA
- Un solo suono: una penna d'acciaio sulla carta, a mezza voce, ogni tre secondi. Per tutto il capitolo.

LOG
- Scoperto: la Matricola è il luogo dove ogni nome caduto viene scritto e barrato.
- Personaggi: [[Personaggi minori#Cifrato 4411]].
- Segni: nessuno.
- Aperto: chi scrive.

### SCENA c16_righe — Le righe dei vostri
Immagine: righe_barrate
Testo: Le righe delle persone che conoscete stanno su pagine vicine, come in una rubrica. Dei tre che vi hanno guidato, due sono barrate nel frutteto, con lo stesso tratto lungo. La terza riga è fresca e non è barrata. In margine, a matita rossa: «in sospeso». Qualcuno, da qualche parte sotto di voi, sta ancora respirando, e il registro lo sa.

DIALOGO
- [[Personaggi minori#Cifrato 4411]] (leggendo a mezza voce): «Riga non barrata. Titolare in transito. Data di barratura: da stabilire.»

SCELTE
1. Leggete la riga in sospeso → c16_verita
   Riuscita: il nome c'è, in grafia piccola e storta, come se chi scriveva avesse esitato. Effetti: eco +1, xp 30
2. Cercate la riga del Ribasso → c16_verita
   Requisito: ?segno: c14_ribasso_pagato
   Riuscita: la trovate: «saldato al Ribasso, grammi 31, ricevuto». Accanto, un altro nome ha un tratto in più. Effetti: eco +1, xp 40
3. Strappate una pagina → c16_verita
   Riuscita: sentite un lamento lungo, da qualche parte nel buio. La pagina è vostra. Effetti: lumite 40, xp 25

AMBIENTE
- La matita rossa del margine è la stessa che usa il Consiglio per i conti, tenera, quasi grassa.

REGIA
- Leggete tre nomi di fila: due volte il tratto lungo, la terza volta una pausa.

LOG
- Scoperto: delle tre guide due sono barrate; una riga è in sospeso.
- Personaggi: [[Personaggi minori#Cifrato 4411]].
- Segni: ?c14_ribasso_pagato.
- Aperto: chi sta ancora respirando.

### SCENA c16_verita — I tre registri
Immagine: tre_registri
Testo: Tre scaffali, uno accanto all'altro, con tre sigle: FONDAZIONE, ORLO, LETTURA. Cifrato 4411 li apre per voi, uno a uno, e legge a voce piana le prime righe senza guardarle, come chi le sa a memoria. Non c'è bisogno di aggiungere niente. La stanza è così quieta che ogni cifra si sente fino in fondo.

DIALOGO
- [[Personaggi minori#Cifrato 4411]] (meccanico): «Fondazione. Primo archivista. Nome: barrato. Pena: leggere ciò che cade.»
- [[Personaggi minori#Cifrato 4411]]: «Orlo. Lampioni accesi: dodicimilaquarantaquattro. Nomi bruciati per notte: sessantaquattro. Letti: nessuno.»
- [[Personaggi minori#Cifrato 4411]]: «Taglio. Gettati: tre a settimana. Nome letto dal banditore: sì. Depositato: sì. Barili: tre.»
- [[Personaggi minori#Cifrato 4411]]: «Lettura. Arretrato: quarantunmila nomi. In pari: mai.»

SCELTE
1. Rileggete le righe di Orlo → c16_veglia
   Riuscita: ogni lampione ha un numero accanto, e ogni numero ha un nome. Ogni sera Orlo si accende bruciando quelli che l'archivista non ha ancora letto. Effetti: eco +1, xp 40
2. Mettete insieme i tre registri → c16_veglia
   Requisito: ?segno: lumite_rivelata
   Prova: MEN 14
   Riuscita: tutto torna. La lumite è fatta di nomi, e Orlo li brucia prima che qualcuno li legga. Ciò che brucia non si ripete più. Una candela, una lampada, una cura: ogni luce è un morto che non tornerà. Effetti: xp 70, eco +1
   Fallimento: i numeri si mescolano. Capite abbastanza per avere freddo. Effetti: eco +1, xp 25
3. Cercate la riga dei Sordinati → c16_veglia
   Requisito: ?segno: c13_sottrazione
   Riuscita: i Sordinati non hanno righe: le pagine sono bianche, una dopo l'altra, in file ordinate. Il Mastro li ha sottratti alla lista, uno a uno, e ognuno è un nome che nessuno leggerà più. Effetti: eco +1, xp 50
4. Chiudete i registri → c16_veglia
   Riuscita: chiudete tutto con le due mani. Il rumore di tre libri di pietra resta nell'aria un attimo. Effetti: xp 15

AMBIENTE
- Nel registro di LETTURA, l'ultima riga di ogni pagina è dello stesso inchiostro: oggi.

REGIA
- Fate leggere le quattro frasi di Cifrato da una persona sola, senza enfasi, con un secondo di pausa tra una e l'altra.

LOG
- Scoperto: il Primo Popolo condannò il suo archivista a leggere; Orlo brucia ogni sera i nomi che non sono stati letti; il Taglio fabbrica lumite; l'arretrato non si recupererà mai.
- Personaggi: [[Personaggi minori#Cifrato 4411]], [[L'Appello]] (nominato come l'archivista).
- Segni: ?lumite_rivelata ?c13_sottrazione.
- Aperto: chi continua a scrivere.

### SCENA c16_veglia — Le nostre pagine
Immagine: scaffali_sera
Testo: Tra due scaffali c'è una nicchia con una panca di pietra. Vi sedete, uno accanto all'altro, con il registro sulle ginocchia. Ognuno ha tirato fuori la propria pagina, la propria riga, la propria data. Le leggete in silenzio, poi a voce bassa. Nessuno ride. Qualcuno, dopo un po', mette il proprio piede contro quello del vicino, senza guardarlo.

SCELTE
1. Leggetevi la pagina a vicenda → c16_barratura
   Riuscita: il proprio nome, detto da un altro, scotta meno. Effetti: eco -1, xp 30
2. Condividete l'ultimo pezzo di pane → c16_barratura
   Effetti: vita +4, xp 20
3. Restate zitti, con le spalle contro lo scaffale → c16_barratura
   Effetti: xp 15

AMBIENTE
- Una pagina, sotto la panca, ha una macchia a forma di dito tinta di vino. È l'unico vino che abbiate visto da giorni.

REGIA
- Non fate musica. Aspettate che qualcuno al tavolo dica un nome vero, anche inventato, e tenete la pausa.

LOG
- Scoperto: i registri non fanno distinzione tra chi legge e chi è letto.
- Personaggi: nessuno.
- Segni: nessuno.
- Aperto: il passo di chi viene a prendervi.

### SCENA c16_barratura — L'ombra con la penna
Immagine: ombra_penna
Testo: L'ombra smette di scrivere. Non ha viso. Alza la penna, lunga quanto un braccio, e punta il pennino verso la panca. «Siete in ritardo» dice. «Vi ho già scritti. Tutti.» Sfiora l'aria con un tratto lungo, e uno di voi porta la mano alla gola: la riga che portava il suo nome, in un registro lontano, si è appena coperta d'inchiostro. Non risponde più al proprio nome.

DIALOGO
- [[Lo Scrivano]] (impassibile, al passato prossimo): «Il nome è corretto. La data no.»
- [[Lo Scrivano]]: «Non lo cancello. Lo barro. È diverso.»

SCELTE
1. Leggete il suo nome a voce alta, a turno → c16_scrivano
   Prova: SQUADRA MEN 30
   Riuscita: al terzo giro il nome tiene. Chi era stato barrato lo ripete con voi, a bocca storta, e lo riconosce. Effetti: eco +1, xp 60
   Fallimento: il nome scivola dalla bocca dei lettori come acqua da un secchio bucato. Chi era barrato si accascia a metà. Effetti: vita -6, eco +1
2. Date il vostro nome al suo posto → c16_scrivano
   Riuscita: l'ombra gira la penna e barra voi. Chi era stato cancellato respira, con una smorfia di vomito. Chi ha dato non sente più il proprio nome per ore. Effetti: eco +2, xp 70
3. Rispondete alla sua domanda → c16_scrivano
   Prova: MEN 15
   Riuscita: «Chi vi ha mandato?» «Nessuno.» Lo Scrivano esita, per la prima volta, e la riga si ritira di un dito. Effetti: xp 40
   Fallimento: non trovate le parole. La penna si avvicina. Effetti: eco +2, vita -4

AMBIENTE
- Dove cade l'ombra della penna, la carta si bagna. Le gocce hanno un odore di ferro e di tè.

REGIA
- Chi interpreta lo Scrivano parla sempre al passato prossimo, senza future e senza dubbi. Un solo pennino, ogni tre secondi.

LOG
- Scoperto: lo Scrivano barra i nomi dei vivi per scriverli come morti; un nome barrato non risponde.
- Personaggi: [[Lo Scrivano]].
- Segni: nessuno.
- Aperto: come si ferma una penna.

### SCENA c16_scrivano — Lo Scrivano
Immagine: scrivano_ombra
Testo: Lo Scrivano si alza dal leggio. Il braccio che regge la penna è più lungo dell'altro, e dove cade la penna cade un nome. Scrive nell'aria, e le righe si piantano sul pavimento come pali di inchiostro. Cammina tra gli scaffali senza muoversi. Dietro di lui, il registro che stava scrivendo gira da solo le pagine. Si ferma su una pagina bianca, in fondo, con la riga più lunga di tutte.

DIALOGO
- [[Lo Scrivano]] (verifiche, senza domande): «Il vostro nome è corretto. Il vostro peso è corretto. Il vostro tempo è stato calcolato.»

SCELTE
1. Combattetelo → c16_penna
   Prova: SQUADRA AGI 30
   Riuscita: l'ombra si spezza a metà, e il pennino cade in una pozza di inchiostro che non si asciuga. Effetti: xp 90, eco +1
   Fallimento: i pali di inchiostro prendono chi non salta. Il tratto è freddo come una lama. Effetti: vita -8, eco +1
2. Dite la risposta di Zanetta → c16_penna
   Requisito: ?segno: indovinello_maren
   Riuscita: «Il nome.» Una sola parola, detta a voce chiara, e la penna si ferma a mezz'aria. Per la prima volta l'ombra non ha da scrivere. Si siede, e si spegne. Effetti: xp 100, eco -1
3. Porgetegli un nome falso → c16_penna
   Prova: MEN 15
   Riuscita: lo Scrivano lo scrive con cura, e la penna, capendo la differenza, lo barra da sola. Si ferma. Cade. Effetti: xp 70
   Fallimento: il nome falso diventa vero a metà. Qualcuno, laggiù, ne porterà la colpa. Effetti: eco +2, vita -4

BARK
- Lo Scrivano · entra in combattimento · «Siete in ritardo. Vi ho già scritti.»
- Lo Scrivano · colpo · «Il nome è corretto. La data no.»
- Lo Scrivano · seconda fase (metà vita) · (la penna si allunga e scrive a mezz'aria una riga intera: ogni lettera è un palo di inchiostro che cala)
- Lo Scrivano · muore · «Non lo cancello. Lo… barro.»

AMBIENTE
- Sul leggio, accanto al registro, una tazzina di tè freddo. Il cucchiaino ha il manico rotto.

REGIA
- Fase 1: il pennino ogni tre secondi. Fase 2: due pennini contemporaneamente, a ritmi diversi. Alla morte, nessuno dei due.

LOG
- Scoperto: lo Scrivano scrive ciò che l'Appello legge; muore qui, in C16.
- Personaggi: [[Lo Scrivano]].
- Segni: ?indovinello_maren.
- Aperto: la penna di lumite.

### SCENA c16_penna — La penna di lumite
Immagine: penna_lumite
Testo: La penna è caduta sul pavimento, lunga come un braccio, pesante, calda al tatto come un animale appena morto. Fa luce da sola, una luce bassa, di un verde molto lento. È l'oggetto che sceglie chi viene scritto e chi no. Tutti i nomi passano di qui. Nessuno ha mai pensato di prenderla. Cifrato 4411 la guarda per la prima volta, e per la prima volta alza gli occhi.

DIALOGO
- [[Personaggi minori#Cifrato 4411]] (sottovoce, senza più meccanica): «Non l'ho mai vista da qui.»

SCELTE
1. Prendete la penna → c16_pagina
   Riuscita: pesa quanto una promessa. Capite quanti nomi potete scrivere, e quanti no. Effetti: xp 40, eco +1, +segno: c16_penna_presa
2. Lasciatela dov'è → c16_pagina
   Riuscita: una penna così non dovrebbe esistere in mano a nessuno. Effetti: xp 30
3. Spezzatela → c16_pagina
   Riuscita: si rompe a metà come un osso. Da dentro scappa una luce lunga, e per un momento sentite tutte le righe del registro cantare insieme, una nota, poi niente. Effetti: lumite 80, eco +1

AMBIENTE
- Nella punta della penna, a occhio nudo, una fessura fine: ci passava l'inchiostro. L'inchiostro è lumite sciolta.

REGIA
- La penna può essere un oggetto vero, anche un cucchiaio o una matita. Chi la prende, la tiene in mano per tutto il resto del capitolo.

LOG
- Scoperto: la penna di lumite decide chi viene scritto; l'inchiostro è lumite sciolta.
- Personaggi: [[Personaggi minori#Cifrato 4411]].
- Segni: +c16_penna_presa (se la prendete).
- Aperto: la pagina bianca.

### SCENA c16_pagina — La pagina sola
Immagine: pagina_bianca
Testo: Dal registro si solleva una pagina sola, bianca, pulita, grande come un tavolo. È l'unica pagina senza nome in tutta la Matricola. Non frusciando: sospesa, col bordo che oscilla appena. Nessun Sordinato, nessun matricolato, nessuno è tornato a guardarla. «Per l'ultimo» sembra dire il silenzio. Cifrato 4411 resta indietro, con una mano alla fronte.

SCELTE
1. Avvicinate la mano alla pagina → c16_pagina_aperta
   Requisito: ?segno: indovinello_maren
2. Avvicinate la mano alla pagina → c16_pagina_chiusa
   Requisito: !segno: indovinello_maren

AMBIENTE
- Nel centro della pagina, a una spanna di altezza, un punto più chiaro: il punto dove, un giorno, qualcuno ha cominciato a scrivere e ha smesso.

REGIA
- Nessun suono. Lasciate un secondo di vuoto prima che qualcuno si decida a muoversi.

LOG
- Scoperto: una pagina bianca, l'unica, sospesa sopra il registro.
- Personaggi: [[Personaggi minori#Cifrato 4411]].
- Segni: ?indovinello_maren.
- Aperto: che cosa risponde la pagina.

### SCENA c16_pagina_aperta — Il nome
Immagine: pagina_aperta
Condizione: ?segno: indovinello_maren
Testo: La pagina si apre prima che la tocchiate. Sul bordo, in grafia piccola, di quando gli occhi c'erano, una sola parola, che conoscete: la risposta di Zanetta. Sotto la parola, uno spazio lungo e pulito, grande quanto un nome. Cifrato 4411, alle vostre spalle, dice la parola prima di voi, a voce piana, e subito si porta la mano alla bocca.

DIALOGO
- [[Personaggi minori#Cifrato 4411]]: «Il nome. Il quattro-quattro-uno-uno lo sapeva. Non l'ha detto.»

SCELTE
1. Scrivete un nome sulla pagina → fine_capitolo
   Riuscita: il nome che avete scelto si scrive da solo, con la calligrafia di chi legge, e la pagina si chiude lenta. Sapete già a chi appartiene. Effetti: xp 60, eco +1, +segno: nome_scritto
2. Strappate la pagina → fine_capitolo
   Riuscita: il registro intero trema, poi si calma. Quel nome non esisterà mai. Cifrato 4411 sorride per la prima volta, e comincia a sparire. Effetti: xp 60, eco +1, +segno: pagina_strappata
3. Lasciate la pagina bianca → fine_capitolo
   Riuscita: la pagina si richiude da sola, piano, come una palpebra. Effetti: xp 40

AMBIENTE
- La penna, se l'avete presa, ha una piccola gemma di lumite sulla punta: si è accesa quando la parola è comparsa.

REGIA
- Chi sceglie di scrivere un nome lo dice a voce alta. Gli altri non devono sapere in anticipo quale sarà.

LOG
- Scoperto: la risposta all'indovinello di Zanetta apre la pagina; si può scrivere un nome, strapparla o lasciarla.
- Personaggi: [[Zanetta Spluga]] (nominata), [[Personaggi minori#Cifrato 4411]].
- Segni: +nome_scritto o +pagina_strappata o nessuno ?indovinello_maren.
- Aperto: il Kaiadas, e chi viene letto per primo.

### SCENA c16_pagina_chiusa — La pagina sigillata
Immagine: pagina_chiusa
Condizione: !segno: indovinello_maren
Testo: La pagina non si apre. Il bordo è incollato come una ferita rimarginata, e la superficie è dura come la cera. Si capisce che qualcuno, una parola, l'avrebbe aperta. Nessuno di voi la sa. Cifrato 4411 si tormenta le mani: la sa, e non può dirla: ha il numero al posto del nome. Sulla copertina della pagina, il vuoto è liscio come uno specchio.

SCELTE
1. Strappate la pagina → fine_capitolo
   Riuscita: la cera si spacca con un rumore da ossa. Il registro intero trema, poi si calma. Effetti: vita -4, xp 60, +segno: pagina_strappata
2. Scrivete sulla copertina, col sangue → fine_capitolo
   Riuscita: un nome sul vuoto, a lettere storte. La pagina lo accetta come si accetta una ferita, senza aprirsi. Effetti: vita -4, eco +1, xp 60, +segno: nome_scritto
3. Lasciate la pagina com'è → fine_capitolo
   Effetti: xp 40

AMBIENTE
- Sulla copertina della pagina, a una spanna dal bordo, qualcuno ha inciso una piccola croce, come per ricordare dove mettere la mano.

REGIA
- Nessuna musica. Una sola goccia, quella di chi si taglia, su un foglio vero.

LOG
- Scoperto: senza la risposta di Zanetta, la pagina è sigillata; si può strappare o scriverci con il sangue.
- Personaggi: [[Personaggi minori#Cifrato 4411]].
- Segni: +pagina_strappata o +nome_scritto o nessuno ?indovinello_maren.
- Aperto: il Kaiadas, e chi viene letto per primo.

## Versione B (scaletta)
**L'archivio d'ardesia.** Stesso scopo: capire la verità intera, abbattere lo Scrivano, scegliere la pagina.
1. Apertura: gli scaffali sono tavolette d'ardesia appese a catene; il pennino stride come un gesso.
2. Raccordo: le righe dei tre che vi hanno guidato sono incise a rilievo; due sono barrate con un taglio di lama, la terza è graffiata appena (`c14_ribasso_pagato` letto in margine).
3. Chiave 1: i tre registri sono tre pozzi con un cartello ciascuno (FONDAZIONE, ORLO, LETTURA); la verità intera si legge calandosi con una lanterna.
4. Intimità: una panca di pietra, la lampada passa di mano; ci si legge la riga l'un l'altro.
5. Chiave 2: lo Scrivano barra uno di voi; chi vuole salvarlo dà il proprio nome o legge il suo, a turno (prova di squadra MEN).
6. Boss: lo Scrivano, due fasi; con `indovinello_maren` si ferma dicendo la risposta.
7. Chiusura: la pagina bianca, aperta o sigillata a seconda di `indovinello_maren`; nascono `nome_scritto` o `pagina_strappata`.

## Versione C (scaletta)
**La stanza dei numeri.** Stesso scopo, luogo e colpo di scena diversi.
1. Apertura: un lungo corridoio di celle-scaffale, ognuna con un numero e una finestrella; si legge guardando dentro.
2. Raccordo: le righe in sospeso sono finestrelle illuminate; la terza ha una lampada accesa.
3. Chiave 1: la verità si ascolta, non si legge: tre matricolati la recitano come una filastrocca.
4. Intimità: si divide il lume; ognuno legge il proprio numero a voce alta.
5. Chiave 2: lo Scrivano barra uno di voi con un colpo di timbro; chi lo salva paga con un nome (`eco +2`).
6. Boss: lo Scrivano in forma di timbro gigante che cala sul pavimento; si ferma con la risposta di Zanetta.
7. Chiusura: la pagina bianca, a cassetto, che si apre o resta chiusa; stessi segni.

## Da collegare
- `pagina_strappata` e `nome_scritto`: letti in [[C18 Il Baratro]] (c18_libro) e da [[Il foglio bianco]], [[La pagina piena]], [[Il nuovo Scrivano]], [[La bocca sul petto]].
- `c16_penna_presa`: letto in [[C18 Il Baratro]] (c18_libro: con la penna si può scrivere direttamente).
- `indovinello_maren`: letto qui (c16_pagina, c16_scrivano) e da [[L'archivista cieca]].
- Lo [[Lo Scrivano]] muore sempre qui, in C16.
- La riga «in sospeso» (c16_righe) è del traditore: rinvia al ritorno in [[C17 Il Kaiadas]] senza nominare chi è.
- Cifrato 4411 ([[Personaggi minori#Cifrato 4411]]) dice la risposta prima dei giocatori solo con `indovinello_maren`; qui l'ho fatto anche con la prova.
