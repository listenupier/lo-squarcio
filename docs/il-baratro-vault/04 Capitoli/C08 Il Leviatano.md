---
tipo: capitolo
id: c08
titolo: Il Leviatano
strato: "[[04 Il Caìgo]]"
movimento: I
atto: IV
versioni: [A, B, C]
personaggi: [Adelasia Cassone]
segni_creati: [patto_orsola, orsola_tradita, c08_uova_salvate, c08_venanzio_fiala]
segni_letti: [nome_aperto, c07_lettere_prese, c07_scrittura_riconosciuta, c07_bocche_ascoltate, c07_marchiati_esca, c07_nomi_detti, patto_orsola, c08_uova_salvate]
stato: bozza
---
# C08 Il Leviatano

**Sinossi.** Al molo di vertebre del [[04 Il Caìgo]] scende di persona [[Adelasia Cassone]], con le sue guardie e quarantadue barili vuoti. Offre un patto e un rimedio per il Nome Aperto. Nella nebbia galleggiano uova con occhi umani dentro; sotto il ponte dorme il Leviatano; e quando cade, la lumite che gli esce dal fianco è liquida e piena di facce.

## Struttura
- **APERTURA**: c08_molo
- **CHIAVE 1**: c08_orsola (dopo la 2ª stanza)
- **CHIAVE 2**: c08_cavita (dopo la 4ª stanza)
- **BOSS**: il Leviatano (c08_leviatano, fase 1; c08_leviatano_ferita, fase 2)
- **CHIUSURA**: c08_liquido

Scene di raccordo e di bivio: c08_guardia, c08_rimedio (la scelta che costa), c08_uova, c08_tregua (intimità). Prova di squadra: c08_cavita (scelta 1) e c08_leviatano_ferita (scelta 3).

## Collegamenti
- Viene da: [[C07 Respirare]]. Legge `nome_aperto`, `c07_lettere_prese` (la guardia, Adelasia), `c07_scrittura_riconosciuta` (Adelasia), `c07_bocche_ascoltate` (la guardia), `c07_marchiati_esca` (la tregua), `c07_nomi_detti` (la lumite liquida). Il molo è quello nominato dalla seconda bocca di Casimiro.
- Porta a: [[C09 Le campane]]. Segni creati: `patto_orsola` (accettato il patto, letto da [[C11 Ciò che chiama]] e [[C12 Il Coro]]) oppure `orsola_tradita` (rifiutato; letto in C11 e C18); `c08_uova_salvate` (letto nel boss); `c08_venanzio_fiala` (da leggere in C11).
- Adelasia non dice mai «mi dispiace» né «non sapevo»: chiama «la procedura» il Taglio. Il patto scambia il rimedio e la protezione contro il Leviatano e, poi, contro la strada fino al [[Il Coro|Coro]].

## Versione A (completa)

### SCENA c08_molo — Il ponte di vertebre
Immagine: corda
Testo: Il molo finisce in un ponte di vertebre. Sotto il ponte la nebbia si piega: una corrente lenta, lunga quanto una strada. Ogni dieci respiri sentite un colpo sordo nelle assi. Le assi sono rigate di denti grossi come panche. In fondo al ponte, barili vuoti impilati a perdita d'occhio, e una fila di lanterne rosse: le guardie di Adelasia hanno già montato il campo.
Varianti:
- Il molo si stringe e diventa un ponte fatto di una spina dorsale intera: ogni vertebra è larga come una porta, e tra una e l'altra scorre la nebbia come acqua tra le pietre. Ogni dieci respiri un colpo sordo percorre il ponte da una parte all'altra. In fondo, barili vuoti e lanterne rosse. Qualcuno ha steso un tappeto sulle ossa e vi ha messo sopra due tazze.

DIALOGO
- Il Nome Aperto (dal petto di uno dei due, in sordina): «Scendete interi.»

SCELTE
1. Attraversate il ponte di corsa → continua
   Prova: AGI 13
   Riuscita: Passate prima che il colpo torni. Le assi tremano dietro di voi. Effetti: xp 20
   Fallimento: Il colpo vi prende a metà. Cadete in ginocchio su un dente. Effetti: vita -3
2. Cercate un altro passaggio → continua
   Prova: MEN 13
   Riuscita: Sotto il ponte, una passerella di funi per i pescatori, bagnata ma sicura. Effetti: xp 20
   Fallimento: Perdete un'ora, e un guanto. Effetti: vita -1
3. Leggete la corrente come una mappa → continua
   Requisito: razza caighi
   Riuscita: La corrente è un respiro. Passate nel tempo dell'inspirare, e il ponte non si accorge di voi. Effetti: xp 25

AMBIENTE
- Su una vertebra, qualcuno ha inciso con la punta di un coltello una mano aperta, il sigillo della Mano Cinerea.

REGIA
- Un colpo sordo ogni dieci respiri, davvero. Contatelo ad alta voce, una volta, poi smettete.

LOG
- Scoperto: il molo è un ponte di vertebre sopra una corrente viva; le guardie di Adelasia hanno montato il campo.
- Personaggi: nessuno.
- Segni: nessuno.
- Aperto: che cosa c'è sotto.

### SCENA c08_guardia — La guardia che soffoca
Immagine: lama
Testo: Una guardia di Adelasia vi segue da dieci passi. La branchia sulla guancia le si gonfia, rossa. Cade in ginocchio e vi mostra un tappo di sughero, sporco di sangue. «Ordini,» dice con quello che ha di fiato. «Dovrei uccidervi. Aiutatemi.» Ha la divisa grigia e il sigillo della mano aperta sul petto. Con l'altra mano regge una fiala vuota.

DIALOGO
- [[Personaggi minori#Venanzio Sughero|Venanzio Sughero]] (rauco, ansimando): «Ordini. Dovrei uccidervi. Aiutatemi.»

SCELTE
1. Strappate la branchia → continua
   Prova: FOR 12
   Riuscita: La branchia viene via con un suono di stoffa bagnata. Venanzio tossisce acqua e non parlerà più. Vi seguirà, a dieci passi. Effetti: xp 15
   Fallimento: Sanguina sulle vostre mani e svuota la fiala. Effetti: vita -2
2. Lasciatelo soffocare → continua
   Riuscita: Smette di muoversi in pochi minuti. Il tappo di sughero rotola fino ai vostri piedi. Effetti: eco +1
3. Date la fiala d'aria → continua
   Riuscita: Beve. Il colore gli torna in faccia. «Non vi dimentico,» dice, e non lo dice come una minaccia. Effetti: xp 20, vita -2, +segno: c08_venanzio_fiala
4. Mostrategli le lettere di Adelasia → continua
   Requisito: ?segno: c07_lettere_prese
   Riuscita: Le legge con gli occhi che si allargano. «Questa è la sua mano.» Poi, piano: «Porta un patto in tasca. Prende i barili, poi i nomi. Non firmate senza leggere.» Effetti: xp 30
5. Ditegli di Adelasia e del molo → continua
   Requisito: ?segno: c07_bocche_ascoltate
   Riuscita: «Quarantadue barili,» dice Venanzio. «Li ha contati tre volte.» Poi: «Il rimedio è vero. Costa poco, a lei.» Effetti: xp 25

AMBIENTE
- Sul tappo di sughero c'è inciso un nome di donna, rovinato dall'uso.

REGIA
- Il respiro rauco della guardia, ritmico. Poi un silenzio vero.

LOG
- Scoperto: gli ordini di Adelasia per i suoi sono ambigui; Venanzio ha una branchia e poco fiato.
- Personaggi: [[Personaggi minori#Venanzio Sughero]].
- Segni: +c08_venanzio_fiala (se la fiala è data); letti ?c07_lettere_prese, ?c07_bocche_ascoltate.
- Aperto: che cosa ha in tasca Adelasia.

### SCENA c08_orsola — Il tè di Adelasia
Immagine: consiglio
Testo: Una gabbia di vimini scende dalla nebbia lungo una corda sottile, piano, con un tintinnio di tazze. Dentro, [[Adelasia Cassone]] in piedi, il vestito stirato, i fili di lumite ai polsi, quattro guardie dietro di lei. Posa sul parapetto un tavolino pieghevole e due tazze. «Cari. Che viaggio. Vi ho aspettato col tè. Si è raffreddato, ma il resto no.»

DIALOGO
- [[Adelasia Cassone]] (versando): «Il Nome Aperto, vero? È una cosa spiacevole. Ho un rimedio. Lo porto sempre con me.»
- [[Adelasia Cassone]] (senza alzare gli occhi): «Gli altri vi offrono solo corda. Io vi offro un patto. Il Leviatano, per ora. Poi, quando il Coro risponde, mi chiamate. Tutto qui.»
- [[Adelasia Cassone]] (porgendo la tazza): «Gli ordini che avete visto erano per chi rifiuta, cari.»

SCELTE
1. Accettate il patto → c08_rimedio
   Riuscita: Adelasia sorride appena. «Bravi.» Il rimedio basta per uno, adesso. Per l'altro, dopo il Leviatano. Effetti: xp 30, rapporto: Adelasia Cassone +1, +segno: patto_orsola
2. Posate sul tavolino le sue lettere → continua
   Requisito: ?segno: c07_lettere_prese
   Riuscita: Le guarda una per una e non cambia espressione. «Ho scritto cose peggiori, cari. Il culto è un cliente, e i clienti hanno i loro giorni.» Poi: «Il rimedio per tutti e due.» Effetti: xp 40, rapporto: Adelasia Cassone -1, +segno: patto_orsola
3. Ditele che avete riconosciuto la sua mano → continua
   Requisito: ?segno: c07_scrittura_riconosciuta
   Riuscita: «Lo so, cari. Il profumo,» dice, versandovi il tè. «Rimedio per tutti e due, e una guardia in meno alle vostre spalle.» Effetti: xp 30, +segno: patto_orsola
4. Rifiutate il tè e il patto → continua
   Riuscita: Adelasia ritira la tazza senza fretta. «Come volete, cari. Il tè si fredda, la corda no.» Le guardie non si muovono. Ancora. Effetti: xp 20, rapporto: Adelasia Cassone -1, +segno: orsola_tradita
5. Puntate l'arma su Adelasia → continua
   Riuscita: Adelasia non si muove. «Mettetela giù, cari, prima che qualcuno si faccia male. Sono io che ho il tè.» Un calcio di fucile vi trova le costole. Effetti: vita -3, +segno: orsola_tradita

AMBIENTE
- Le due tazze sono già piene, e non fumano. Una ha un segno di rossetto dal lato dove si beve.

REGIA
- Il tintinnio delle tazze, una volta. Adelasia parla senza fretta, e senza mai alzare il tono. Fate pause lunghe.

LOG
- Scoperto: Adelasia offre il rimedio e un patto: il Leviatano ora, il Coro dopo.
- Personaggi: [[Adelasia Cassone]].
- Segni: +patto_orsola oppure +orsola_tradita; letti ?c07_lettere_prese, ?c07_scrittura_riconosciuta.
- Aperto: che cosa farà del Coro.

### SCENA c08_rimedio — Il rimedio basta per uno
Immagine: lumite
Testo: Il rimedio sta in una fiala: lumite liquida, azzurra, tiepida. Adelasia la tiene alta e la fa girare. «Per uno,» dice. «L'altro aspetta il Leviatano.» Il marchio di chi non la riceverà si apre, appena, come una risposta. Il marchio dell'altro si ritrae, quasi per educazione. Nessuno dei due vi guarda.

DIALOGO
- [[Adelasia Cassone]] (con gentilezza): «Decidete voi, cari. Io non scelgo mai tra i miei ospiti.»

SCELTE
1. Datelo a chi ha il marchio più aperto → continua
   Riuscita: Il rimedio entra nella bocca come acqua in un panno. La voce cala. Chi lo riceve si lascia andare sulle assi; l'altro resta con la voce intera. Effetti: eco -1 (a chi lo riceve), vita -4 (all'altro)
2. Datelo a chi lo ha chiesto per primo → continua
   Riuscita: Lo versa Adelasia in persona, con la mano ferma. L'altro guarda altrove. Effetti: eco -1 (a chi lo riceve), vita -4 (all'altro)
3. Dividete la fiala a metà → continua
   Prova: MEN 14
   Riuscita: Metà dose ciascuno: le bocche si ritraggono di mezzo dito. Nessuno dorme, ma entrambi respirano. Effetti: xp 25, eco -1
   Fallimento: La mano trema e metà del liquido cade sulle assi, e fuma azzurro. Ne resta un dito. Effetti: vita -2

AMBIENTE
- Dove il rimedio cade sul legno si forma una macchia chiara, e dentro, per un istante, si legge una lettera.

REGIA
- Lasciate che chi gioca i due marchiati decida a voce, senza fretta, prima di dare l'esito.

LOG
- Scoperto: il rimedio basta per uno dei due marchiati; Adelasia lascia scegliere ai giocatori.
- Personaggi: [[Adelasia Cassone]].
- Segni: nessuno.
- Aperto: che cosa dirà l'altro.

### SCENA c08_uova — Le uova
Immagine: occhio
Testo: Nella nebbia galleggiano uova grosse come botti, legate fra loro da cordoni di gelatina. Dentro ognuna c'è un pesce senza squame con due occhi umani, aperti, che seguono il vostro passaggio. Le guardie di Adelasia le aprono a colpi d'ascia, una per una. Dal guscio colano fili d'oro. L'occhio dentro l'uovo più vicino guarda il petto di chi porta il marchio.

DIALOGO
- Guardia di [[Adelasia Cassone]] (spaccando, senza fiato): «Ordini. Sono più di cento. Non devono schiudersi prima del Fondo.»

SCELTE
1. Aiutate a romperle → continua
   Riuscita: Le uova si aprono con il suono dei meloni. Il pesce muore con gli occhi aperti. I fili d'oro vi restano sulle mani: sono caldi. Effetti: xp 10, lumite +50, eco +1
2. Fermate le guardie → continua
   Prova: FOR 14
   Riuscita: Mettete il piede sull'ascia. Le guardie vi guardano. Nessuna riprende l'ascia. Effetti: xp 30, +segno: c08_uova_salvate, rapporto: Adelasia Cassone -1
   Fallimento: Un'impugnatura vi arriva alla tempia. Altre dieci uova cadono. Effetti: vita -3
3. Parlate all'occhio con la bocca del marchio → continua
   Requisito: ?segno: nome_aperto
   Riuscita: Il marchio dice un nome, e dentro l'uovo il pesce chiude gli occhi. Dal guscio cola un filo d'oro che si indurisce sul vostro palmo: lumite chiara. Effetti: xp 25, lumite +40, eco +1

AMBIENTE
- Una delle uova è già aperta e vuota: dentro, sul fondo, c'è un grumo di ciglia lunghe, da donna.

REGIA
- Il rumore dell'ascia nella gelatina, a intervalli. Quando gli occhi si chiudono, un silenzio senza fiato.

LOG
- Scoperto: le uova del Leviatano hanno occhi umani; Adelasia le fa rompere per la lumite.
- Personaggi: [[Adelasia Cassone]] (le guardie).
- Segni: +c08_uova_salvate (se salvate); letto ?nome_aperto.
- Aperto: che cosa schiuderebbero.

### SCENA c08_tregua — La tregua sul ponte
Immagine: fuoco
Testo: Il ponte ha un tratto largo, un'impalcatura di costole dove le guardie non vengono. Vi sedete spalla contro spalla. Il fuoco è una lanterna aperta. Le bocche sul petto dei marchiati mormorano e non dicono niente che sia parola. Qualcuno ha pane. Qualcuno ha una gavetta con acqua. Nessuno nomina chi è rimasto nel frutteto.

SCELTE
1. Tenete la mano sul marchio dell'altro → continua
   Riuscita: La bocca vi succhia piano il polso, poi smette. Quando riprendete il braccio c'è un cerchio di saliva fredda. Effetti: xp 25, eco -1
2. Applicate il rimedio sul marchio dell'altro → continua
   Requisito: ?segno: patto_orsola
   Riuscita: Il liquido azzurro scivola tra le labbra. La voce si abbassa. L'altro vi prende il polso per non cadere. Effetti: xp 20, eco -1
3. Parlate di chi avete usato da esca → continua
   Requisito: ?segno: c07_marchiati_esca
   Riuscita: Chi aveva camminato scoperto sulla catena non dice niente. Poi dice: «Ci sarei andato comunque.» Il silenzio che segue è lungo. Effetti: xp 30, eco -1
4. Dormite a turni → continua
   Riuscita: Il pane è asciutto, l'acqua sa di ferro. Alle tre una bocca ride piano e smette. Effetti: vita +5, eco +1

AMBIENTE
- Dal bordo dell'impalcatura si vede la nebbia salire e scendere, piano, a ritmo con qualcosa che respira sotto.

REGIA
- Pausa lunga all'inizio. Sussurri brevi, senza musica. Lasciate che il fuoco sia solo una lanterna.

LOG
- Scoperto: sul ponte c'è un tratto sicuro; il marchio si lascia curare dalla mano.
- Personaggi: nessuno oltre ai giocatori.
- Segni: letti ?patto_orsola, ?c07_marchiati_esca.
- Aperto: il Leviatano.

### SCENA c08_cavita — Il Leviatano dorme
Immagine: occhio
Testo: Il Leviatano dorme in una cavità di nebbia ferma. Il corpo è una collina di pelle grigia lunga quanto una strada, e respira piano: ogni respiro è un vento tiepido sulla faccia. Ha cicatrici di arpioni in fila, vecchie da prima di Orlo. Una guardia di Adelasia inciampa su un osso. Il rumore corre lungo tutto il corpo, e l'occhio, grande come una botte, si apre di una fessura.

DIALOGO
- Guardia di [[Adelasia Cassone]] (a mezza voce): «Non è un mostro. È un mare con la fame.»

SCELTE
1. Piantate gli arpioni in silenzio, tutti insieme → c08_leviatano
   Prova: SQUADRA AGI 36
   Riuscita: Sei arpioni, sei corde, nessun suono. Quando l'occhio si apre siete già pronti. Effetti: xp 40
   Fallimento: Un arpione batte su un osso. Il Leviatano si volta prima che siate pronti. Effetti: vita -4
2. Svegliatelo con il richiamo dei marchi → c08_leviatano
   Requisito: ?segno: nome_aperto
   Riuscita: Le bocche sul petto lo chiamano. Obbedisce, lento, e il suo sguardo cerca chi le porta. Effetti: xp 20, vita -3
3. Mandate avanti le guardie → c08_leviatano
   Riuscita: Le guardie avanzano con le asce. Il rumore sveglia tutto. Effetti: xp 10, eco +1

AMBIENTE
- Tra le cicatrici di arpione ce n'è una piccola, tonda, nuova, con i fili di una cucitura.

REGIA
- Respiro lentissimo, ogni quindici secondi. Quando l'occhio si apre, interrompete tutto.

LOG
- Scoperto: il Leviatano dorme, ferito da arpioni vecchi; una cicatrice è nuova.
- Personaggi: nessuno.
- Segni: letto ?nome_aperto.
- Aperto: come reagirà il marchio.

### SCENA c08_leviatano — Il Leviatano
Immagine: occhio
Testo: Il Leviatano non attacca: si alza, come si alza un mare. La nebbia scivola dal suo dorso a ondate. Il ponte di vertebre geme. Ogni cosa che fa rumore, fa rumore insieme a lui. Le bocche sul petto dei marchiati si aprono tutte, e il Leviatano si volta verso di loro con la lentezza di chi siede a tavola.

DIALOGO
- Il Nome Aperto (dal petto di uno dei due, forte): «Scendete interi.»

SCELTE
1. Tirate le corde degli arpioni → c08_leviatano_ferita
   Prova: FOR 14
   Riuscita: Le corde si tendono. Il Leviatano scuote il fianco e perde un lembo di pelle. Effetti: xp 30, vita -2
   Fallimento: Una corda vi frusta le mani fino alle ossa. Effetti: vita -5
2. Attirate lo sguardo con il marchio → c08_leviatano_ferita
   Requisito: ?segno: nome_aperto
   Riuscita: Chi porta il marchio avanza, scoperto. L'occhio lo segue, e gli altri colpiscono dove non guarda. Effetti: xp 35, vita -4
3. Lasciate schiudere le uova salvate → c08_leviatano_ferita
   Requisito: ?segno: c08_uova_salvate
   Riuscita: I pesci con occhi umani schiudono e nuotano nel suo campo visivo. Il Leviatano esita. Effetti: xp 40

BARK
- Il Leviatano · entra in combattimento · «(un respiro lungo come una strada)»
- Il Leviatano · colpo · «(il colpo sordo delle assi, una volta)»
- Il Leviatano · fase 2 · «(un suono come un secchio che si riempie)»

AMBIENTE
- Il ponte oscilla a tempo con il suo respiro, e a ogni colpo cade nella nebbia una vertebra.

REGIA
- Fate sentire il corpo prima di descriverlo: il respiro, poi il silenzio, poi di nuovo il respiro.

LOG
- Scoperto: il Leviatano segue i marchi con lo sguardo.
- Personaggi: nessuno.
- Segni: letti ?nome_aperto, ?c08_uova_salvate.
- Aperto: che cosa esce dalla ferita.

### SCENA c08_leviatano_ferita — La ferita
Immagine: lumite
Testo: Dalla ferita sgorga lumite liquida, azzurra, calda: scende dal fianco a cascate lente. Il Leviatano spinge con tutta la sua lunghezza contro il ponte, e le guardie di Adelasia, a decine, corrono a riempire barili sotto il getto. Le bocche dei marchiati chiamano più forte. L'occhio si gira verso chi le porta.

SCELTE
1. Affondate il colpo nella gola → c08_liquido
   Prova: FOR 15
   Riuscita: La lama entra fino all'elsa. Il Leviatano si affloscia, senza gridare. Effetti: xp 40, vita -3
   Fallimento: La lama scivola sull'osso e vi toglie il fiato. Effetti: vita -5
2. Fate scoppiare un barile di lumite sulla ferita → c08_liquido
   Requisito: classe lumitaro
   Riuscita: La lumite incontra la lumite: un lampo azzurro, un colpo sordo, e la ferita si richiude dall'interno. Effetti: xp 35, lumite -50
3. Tirate tutti insieme l'arpione maestro → c08_liquido
   Prova: SQUADRA FOR 36
   Riuscita: Il cavo si tende da un capo all'altro del ponte. Il Leviatano cede e cade con tutta la sua lunghezza. Effetti: xp 45
   Fallimento: Il cavo si spezza. Qualcuno finisce in acqua. Effetti: vita -6

BARK
- Il Leviatano · morte · «(la corrente si ferma, e per la prima volta tace)»

AMBIENTE
- Nella lumite che cade, per un attimo, si distingue una mano che stringe un anello.

REGIA
- Il rumore del getto, caldo e fitto. Quando il Leviatano cade, fate un silenzio lungo, senza nebbia.

LOG
- Scoperto: il Leviatano è pieno di lumite liquida; le guardie di Adelasia raccolgono sotto la ferita.
- Personaggi: nessuno.
- Segni: nessuno.
- Aperto: le facce nella lumite.

### SCENA c08_liquido — Le facce
Immagine: lumite
Testo: Il Leviatano si affloscia. La lumite liquida, azzurra e calda, fa un lago sulle assi, e dentro galleggiano sagome: facce, mani, un cappello da marinaio. Adelasia ordina di riempire i barili. Non guarda le facce. Alcune bocche si muovono. Una dice, senza suono, qualcosa che somiglia a un nome.

DIALOGO
- [[Adelasia Cassone]] (compilando un registro): «Quarantadue barili. Più di quanto sperassi.»
- [[Adelasia Cassone]] (senza alzare gli occhi): «Non guardate, cari. Non fa bene all'appetito.»

SCELTE
1. Riempite un barile per voi → fine_capitolo
   Riuscita: Il barile pesa come un uomo. Il liquido è tiepido, e sulla superficie tremano linee di scrittura che non riuscite a leggere. Effetti: lumite +100, eco +1
2. Impedite che raccolgano le facce → fine_capitolo
   Prova: FOR 14
   Riuscita: Rovesciate un barile. La lumite scivola nella nebbia con le sue facce, e per un momento tutte guardano in su. Effetti: xp 30, eco -1, rapporto: Adelasia Cassone -1
   Fallimento: Le guardie vi spingono via. Un barile vi cade su un piede. Effetti: vita -3
3. Dividete la parte con Adelasia → fine_capitolo
   Riuscita: Adelasia annuisce, segna la cifra, e vi fa mettere a parte la vostra quota. Non guarda la lumite, guarda voi. Effetti: lumite +50, rapporto: Adelasia Cassone +1
4. Dite il nome alla faccia che lo mormora → fine_capitolo
   Requisito: ?segno: c07_nomi_detti
   Prova: MEN 14
   Riuscita: Ricordate i grani sulla palma. Pronunciate il nome che la bocca forma: la faccia chiude gli occhi, il liquido si condensa in un grano chiaro e vi cade in mano. Adelasia alza lo sguardo dal registro per la prima volta. Effetti: lumite +50, eco +1, xp 40
   Fallimento: Sbagliate una sillaba. La faccia riapre gli occhi, e non è contenta. Effetti: eco +1

AMBIENTE
- Accanto al cappello da marinaio galleggia una faccia più piccola, di bambino, con gli occhi chiusi, e nessuno la raccoglie.

REGIA
- Il rumore dei barili che si riempiono, regolare. Lasciate che la voce di Adelasia resti quella di sempre.

LOG
- Scoperto: la lumite liquida del Leviatano è piena di facce che muovono la bocca.
- Personaggi: [[Adelasia Cassone]].
- Segni: letto ?c07_nomi_detti.
- Aperto: che cosa farà Adelasia dei barili, al Fondo.

## Versione B (scaletta)
1. Il molo è un trampolo di legno su pali neri; sotto, la corrente è una gola d'acqua larga come una strada, e a ogni colpo si alza un'ondata.
2. La guardia che soffoca è un caigo con una branchia gonfia; la fiala d'aria resta la scelta, stessi segni.
3. Adelasia scende in una barca laccata con un samovar; il patto e il rimedio sono gli stessi, segni `patto_orsola` e `orsola_tradita`.
4. Le uova sono appese a una rete tesa da una riva all'altra; stessa scelta, segno `c08_uova_salvate`.
5. Tregua: un barcone abbandonato con un fuoco acceso; stessi gesti, stesse letture.
6. Boss: il Leviatano come un banco di nebbia vivo, con la ferita come un portone; prova di squadra con gli arpioni.
7. Chiusura: la lumite liquida in una vasca di legno; i barili; Adelasia e i registri.

## Versione C (scaletta)
1. Il molo è una scala di costole che scende fino a pelo d'acqua, con un campo di tende rosse in fondo.
2. La guardia è una donna con la branchia gonfia, che chiede la fiala; stessi esiti.
3. Adelasia arriva su un ascensore a corda, ha un servizio da tè completo; il rimedio è offerto in tazza; segni `patto_orsola` / `orsola_tradita`.
4. Le uova sono dentro una grotta di conchiglie; guardie e uova come nella versione A.
5. Tregua su una piattaforma di ossa; la mano sul marchio, la lettura dei segni.
6. Boss: il Leviatano come un'onda che sale a cascata; fase 2 con la lumite che cola dal soffitto; prova di squadra con un arpione maestro.
7. Chiusura: le facce nella lumite, il barile, Adelasia.

## Da collegare
- `patto_orsola`: letto da [[C11 Ciò che chiama]] e [[C12 Il Coro]]; `orsola_tradita`: letto in C11 e [[C18 Il Baratro]].
- `c08_venanzio_fiala`: creato qui, da leggere in C11 (Venanzio Sughero si mette tra Adelasia e voi). Se C11 non lo legge, va tolto.
- Adelasia chiama «la procedura» il Taglio e non dice mai «mi dispiace»: nelle scene dice «è una cosa spiacevole» e rimane gentile.
- Convenzione di routing: dopo c08_orsola, la scelta 1 va a c08_rimedio; le altre riprendono il tabellone. c08_cavita porta al boss; c08_leviatano_ferita alla chiusura.
- Segni `patto_orsola` e `orsola_tradita` sono alternativi: nessuna scena li crea insieme.
