---
tipo: capitolo
id: c01
titolo: La chiamata
strato: "[[01 Haldrim]]"
movimento: I
atto: I
versioni: [A]
personaggi: [Caldrith Venn]
segni_creati: [c01_anticipo_preso, c01_domanda_fatta, c01_cassa_aperta, c01_cassa_sigillata, c01_uomo_senza_ombra]
segni_letti: []
stato: bozza v2
---
# C01 La chiamata

**Sinossi.** Aldrenn è una città ricca e ordinata che brucia lumite senza chiedersi cosa sia. Il mercante Caldrith Venn paga in anticipo la discesa a Haldrim per una cassa sigillata. Sulle scale c'è un uomo che non ha ombra, e in fondo la cassa canta.

## Struttura
- **APERTURA**: c01_sala
- **CHIAVE 1**: c01_scale (dopo la 2ª stanza)
- **CHIAVE 2**: c01_cassa (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c01_risalita

Scene di raccordo e di bivio: c01_anticipo, c01_lampade, c01_cantine.

## Collegamenti
- Viene da: niente. È l'inizio della campagna.
- Porta a: `c01_cassa_aperta` e `c01_cassa_sigillata` pesano in C08 (il Lutto); `c01_uomo_senza_ombra` torna in C16, quando Caldrith Venn si rivela.

## Versione A (completa)

### SCENA c01_sala — La sala di legno scuro
Immagine: tazza_tavolo
Testo: Caldrith Venn vi riceve in una sala di legno scuro, con un cappotto blu e guanti sottili. Il suo sorriso non cambia mai, nemmeno quando parla di cose tristi. Sul tavolo ci sono una borsa di monete nuove e un foglio con un solo indirizzo: Haldrim, la prima cantina sotto la città. Chiede una cassa sigillata. Paga adesso. «Nessuno qui fa domande», dice, «è per questo che le case sono pulite.»

DIALOGO
- Caldrith Venn (gentile, sempre uguale): «Una cantina, una cassa, una porta che si apre da sola. Vi aspetterò a casa.»

SCELTE
1. Accettate senza fare domande → c01_anticipo
   Riuscita: Le monete sono fredde e perfette. Il mercante annuisce, come a un conto che torna. Effetti: lumite 40, +segno: c01_anticipo_preso
2. Chiedete cosa c'è nella cassa → c01_anticipo
   Prova: MEN 12
   Riuscita: «Ciò che la città ha già dimenticato», dice, e per un attimo il sorriso resta fermo un battito di troppo. Effetti: xp 15, +segno: c01_domanda_fatta
   Fallimento: «Le domande si pagano a parte.» Vi accorgete di non ricordare il colore dei suoi occhi. Effetti: eco +1
3. Rifiutate e uscite → c01_anticipo
   Riuscita: Non vi ferma. «Come volete.» Fuori, sul tavolo che non vedete più, la borsa è già sparita e voi avete la tasca pesante. Effetti: lumite 20

AMBIENTE
- Sul camino brucia un blocco di lumite grigia: nessuno nella sala lo guarda.

REGIA
- Silenzio. Il tintinnio delle monete che cadono sul legno, una per una.

LOG
- Scoperto: Il mercante ingaggia il gruppo e paga in anticipo.
- Personaggi: Caldrith Venn
- Segni: +c01_anticipo_preso ?c01_domanda_fatta
- Aperto: Cosa c'è nella cassa

### SCENA c01_anticipo — Le monete nuove
Immagine: lumite
Testo: Fuori, la città brilla. Ogni lampione ha una scheggia grigia nel vetro e ogni finestra è chiusa. Le monete in tasca sono nuove, senza usura, senza testa né croce: sopra c'è un nome diverso su ognuna, troppo piccolo da leggere. Una lampionaia sistema una scheggia e non alza gli occhi.

SCELTE
1. Chiedete alla lampionaia da dove viene la lumite → c01_lampade
   Riuscita: «Dalle cantine», dice. «Poi dal Concilio. Poi basta.» Effetti: xp 10
2. Controllate i nomi sulle monete → c01_lampade
   Prova: MEN 14
   Riuscita: Su una moneta leggete: Ysolde. Qualcuno ha inciso un nome vero su una moneta. Effetti: xp 15, +segno: c01_nome_moneta
   Fallimento: I segni si confondono. Vi ricordate di aver visto un nome, ma non quale. Effetti: eco +1
3. Tirate dritto verso le scale → c01_lampade
   Riuscita: La città non vi trattiene. Questo è già il sospetto.

AMBIENTE
- Le scalinate di Aldrenn sono pulite come un tavolo apparecchiato.

REGIA
- Rumore di carrucole lontane, poi il passo della lampionaia che si allontana.

LOG
- Scoperto: Le monete portano nomi.
- Personaggi: una lampionaia
- Segni: ?c01_nome_moneta
- Aperto: Di chi sono i nomi

### SCENA c01_lampade — I lampioni
Immagine: lanterna
Testo: Il quartiere finisce in una piazzetta con una porta bassa, senza stemma. Dietro di voi i lampioni si accendono uno a uno e sembrano guardarvi. Una guardia del Concilio sorveglia la porta. Non vi saluta e non chiede carte: scosta un chiavistello, come se foste attesi. Dall'interno sale un fiato caldo che sa di cera e di ferro.

SCELTE
1. Passate davanti alla guardia → c01_scale
   Riuscita: Non vi guarda in faccia. Vi guarda i piedi.
2. Provate a parlare con la guardia → c01_scale
   Prova: AGI 12
   Riuscita: Lei muove le labbra senza suono: «Scendete in fretta. Più tardi chiudono.» Effetti: xp 10
   Fallimento: Si volta, offesa o spaventata. La porta si chiude un attimo dopo che l'avete passata. Effetti: vita -1
3. Aspettate che i lampioni si spengano → c01_scale
   Riuscita: Non si spengono. Qualcosa nella luce non vuole che aspettiate. Effetti: eco +1

AMBIENTE
- Un cane scuro in fondo alla piazzetta non abbaia: osserva.

REGIA
- Il crepitio della lumite nei vetri, regolare come un respiro.

LOG
- Scoperto: L'ingresso è sorvegliato dal Concilio ma lascia passare.
- Personaggi: una guardia
- Segni: nessuno
- Aperto: Perché lasciano passare

### SCENA c01_scale — Le scale
Immagine: scala_calda
Testo: Le scale puzzano di cera e di sangue vecchio. A metà discesa un uomo vi aspetta contro il muro, in giacca da cantiniere. La lanterna lo illumina bene, eppure il muro dietro di lui resta pulito: non ha ombra. Nessuno dei vostri compagni sembra notarlo, tranne chi guarda a lungo. L'uomo vi saluta con un cenno e riprende a contare i gradini.

DIALOGO
- L'uomo senza ombra (piano, pacifico): «Il primo strato non è mai vuoto, signori. Solo ben tenuto.»

SCELTE
1. Chiedete come si chiama → c01_cantine
   Prova: MEN 13
   Riuscita: «Non c'è un nome per quello che faccio», dice, e sul muro una crepa si allunga di un dito. Effetti: xp 15, +segno: c01_uomo_senza_ombra
   Fallimento: Vi risponde con il vostro nome. Non l'avete detto. Effetti: eco +1
2. Guardate per terra dietro di lui → c01_cantine
   Prova: AGI 12
   Riuscita: Nessuna ombra, e nessun sangue sul gradino: lo hanno già lavato. Effetti: xp 10, +segno: c01_uomo_senza_ombra
3. Scendete fingendo di non vederlo → c01_cantine
   Riuscita: Lui conta fino a nove, poi smette. Al decimo gradino ripete da capo.

AMBIENTE
- Le candele alle pareti sono tutte spente da poco: il fumo sale ancora.

REGIA
- Il conteggio dei gradini, sempre a mezza voce, sfasato rispetto ai vostri passi.

LOG
- Scoperto: Un uomo senza ombra sorveglia le scale.
- Personaggi: l'uomo senza ombra
- Segni: +c01_uomo_senza_ombra
- Aperto: Chi lo ha messo lì

### SCENA c01_cantine — Le cantine
Immagine: ossa
Testo: A Haldrim le volte sono basse e i ganci pendono dalle travi, in file, vuoti. Sul pavimento qualcuno ha lavato il pavimento con l'acqua, ma il sangue è nella calce. In fondo, su un tavolo, c'è una cassa di legno scuro, sigillata in cera nera. Canta, appena: una nota sola, bassa, come un bicchiere di vetro sfiorato.

SCELTE
1. Avvicinatevi alla cassa → c01_cassa
   Riuscita: Il canto scende di mezzo tono, quasi a farsi ascoltare.
2. Esaminate prima i ganci → c01_cassa
   Prova: AGI 13
   Riuscita: Su ogni gancio, in ordine, c'è un'incisione: una data. L'ultima è di tre giorni fa. Effetti: xp 15
   Fallimento: Un gancio vi sfila di mano la lanterna. Ha preso peso, o voi forza. Effetti: vita -2
3. Chiamate ad alta voce → c01_cassa
   Riuscita: L'eco torna con una sillaba in più. Nessuno rispende, ma qualcosa muove un passo sopra le travi. Effetti: eco +1

AMBIENTE
- L'aria è più calda al centro della stanza che alle pareti.

REGIA
- La nota della cassa, e sotto una seconda nota, quasi inudibile, che non è la sua.

LOG
- Scoperto: Haldrim è un'antica cantina di macello con date sui ganci.
- Personaggi: nessuno
- Segni: nessuno
- Aperto: Chi macellava qui

### SCENA c01_cassa — La cassa
Immagine: lumite
Testo: La cera nera si stacca in scaglie sottili. Dentro il legno c'è un vuoto grande quanto una mano, e nel vuoto una scheggia di lumite bianca con un foro al centro. Il canto è uno solo, adesso, e conta: un nome per ogni battuta. Non conoscete nessuno dei nomi.

SCELTE
1. Aprite la cassa fino in fondo → c01_risalita
   Prova: MEN 13
   Riuscita: La scheggia smette di cantare. Uno dei nomi è il vostro, ma al passato. Effetti: xp 20, +segno: c01_cassa_aperta
   Fallimento: Un nome entra nella testa di uno di voi e non esce: non è il suo. Effetti: eco +2, +segno: c01_cassa_aperta
2. Richiudete la cassa così com'è → c01_risalita
   Riuscita: La cera non si ricompone. Basta il legno a tenere il canto basso. Effetti: +segno: c01_cassa_sigillata
3. Spaccate la scheggia → c01_risalita
   Riuscita: La scheggia si apre senza rumore. Un respiro scende per le scale, come se qualcosa fosse stato liberato. Effetti: xp 15, eco +1, +segno: c01_cassa_aperta

AMBIENTE
- La cera nera, a terra, forma da sola una piccola croce.

REGIA
- Il canto smette in mezzo a un nome. Silenzio piatto, poi un respiro lontano.

LOG
- Scoperto: La cassa contiene una scheggia di lumite che canta nomi.
- Personaggi: nessuno
- Segni: +c01_cassa_aperta +c01_cassa_sigillata
- Aperto: Perché Venn la vuole

### SCENA c01_risalita — La risalita
Immagine: porta
Testo: Risalite con la cassa. All'ultimo gradino Caldrith Venn è già lì, a un passo dalla porta, con la mano guantata aperta come per una stretta. Il suo sorriso è uguale a prima. Prende la cassa senza guardarla e vi dice di tornare più tardi: ci sarà un altro incarico, più giù. La porta si chiude da sola.

DIALOGO
- Caldrith Venn (caldo, definitivo): «Un lavoro fatto bene non si ringrazia. Si ricorda.»

SCELTE
1. Chiedete cosa farà della cassa → fine_capitolo
   Prova: MEN 13
   Riuscita: «La custodirò», dice. Un lampione fuori si spegne e non si riaccende. Effetti: xp 15
   Fallimento: «La città se ne occupa.» Vi sembra di non aver chiesto niente. Effetti: eco +1
2. Prendete il compenso e andate → fine_capitolo
   Riuscita: La borsa è più pesante di come l'avete lasciata. Effetti: lumite 60
3. Guardate l'ombra del mercante sul muro → fine_capitolo
   Prova: AGI 14
   Riuscita: C'è, ma è più alta di lui e non ha la sua stessa forma. Effetti: xp 20, +segno: c01_uomo_senza_ombra

AMBIENTE
- Il pavimento della sala è tiepido, come se la cantina respirasse sotto.

REGIA
- La porta si chiude con un solo scatto, senza maniglia.

LOG
- Scoperto: Il mercante riprende la cassa e promette un altro incarico.
- Personaggi: Caldrith Venn
- Segni: ?c01_cassa_aperta ?c01_cassa_sigillata
- Aperto: Cosa c'è sotto Haldrim

