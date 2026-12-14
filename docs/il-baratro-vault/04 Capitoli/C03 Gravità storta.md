---
tipo: capitolo
id: c03
titolo: Gravità storta
strato: "[[02 Il Fondaco]]"
movimento: I
atto: II
versioni: [A, B, C]
personaggi: [Zanetta Spluga, Alvise Mezzaluce, Gnese Cima]
segni_creati: [indovinello_maren, ivo_amico, c03_mappe_condivise, c03_maren_mano, c03_duilio_spezzato]
segni_letti: [c01_te_bevuto, moschettone_preso, cordaio_frammento, cordaio_bruciato]
stato: bozza
---
# C03 Gravità storta

**Sinossi.** Sotto la Calata il Fondaco comincia con una dogana scavata nella roccia. Nell'archivio siede [[Zanetta Spluga]], che vi dà un indovinello e vi guida fino alle sale dei pesi; alla fine decide di scendere con voi. Nelle sale dei pesi la gravità si rovescia, e [[Alvise Mezzaluce]] arriva con la [[Cordata Grigia]] proprio quando bisogna scegliere chi tenere.

## Struttura
- **APERTURA**: c03_dogana
- **CHIAVE 1**: c03_indovinello (dopo la 2ª stanza)
- **CHIAVE 2**: c03_ivo (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c03_fuoco

Scene di raccordo e di bivio: c03_archivio, c03_ivo_mappe, c03_sala_pesi (prova di squadra), c03_caduta (la scelta che costa), c03_fuoco (intimità).

## Collegamenti
- Viene da: [[C02 Il Cordaio Impiccato]] e [[C01 La corda tagliata]]. Legge `c01_te_bevuto` (Adelasia), `moschettone_preso`, `cordaio_frammento` e `cordaio_bruciato`: Zanetta annusa ciò che portate addosso.
- Porta a: `indovinello_maren` (C16: la risposta apre la pagina bianca della Matricola); `ivo_amico` (C06 e C17); `c03_maren_mano` e `c03_duilio_spezzato` (letti in [[C04 Il Tessitore di Volti]]).
- Primo indizio sulla lumite (§1 del Canone): la tavola dei dazi e i cartellini dei barili in c03_dogana. Mai spiegato.
- Da qui Zanetta e Alvise viaggiano con voi, insieme a [[Gnese Cima]], fino alla Notte della Bocca (C06).

## Versione A (completa)

### SCENA c03_dogana — La dogana
Immagine: moneta
Testo: Dopo la corda, il Fondaco comincia con un cancello di ferro e una dogana scavata nella roccia. Lucernai tagliati nel soffitto fanno cadere colonne di luce sporca sui banchi dei doganieri. Sulla parete, una tavola dei dazi in sei lingue. Barili di lumite aspettano in fila, ognuno con un cartellino legato al coperchio. Un doganiere vi guarda i polsi per vedere se pagano.

DIALOGO
- Il doganiere (annoiato, senza alzare lo sguardo dal registro): «Merci? Armi? Bocche da sfamare?»

SCELTE
1. Leggete la tavola dei dazi → c03_archivio
   Riuscita: «Lumite grezza, un soldo a lettera. Lumite chiara, due.» Sotto, in corpo minore: «Peso escluso.» Effetti: xp 15
2. Guardate i cartellini dei barili → c03_archivio
   Prova: MEN 12
   Riuscita: Ogni cartellino ha un nome, una data, una cifra. I nomi sono scritti a mano, con cura, in grafie diverse. Effetti: xp 20
   Fallimento: Il doganiere vi vede. «Quelli sono affari dell'imbarco.» Allunga la mano: serve una moneta. Effetti: lumite -10
3. Pagate il dazio e passate → c03_archivio
   Riuscita: Il doganiere timbra senza contare. Effetti: lumite -20
4. Chiedete dell'archivio → c03_archivio
   Riuscita: «Fondo del corridoio, la porta col catenaccio. La vecchia non ha mai pagato il dazio.» Effetti: xp 10

AMBIENTE
- Sul pavimento, davanti ai barili, c'è un solco lucido: tutte le ruote dei carri sono passate di qui per anni e hanno lasciato la stessa curva.

REGIA
- Eco di voci in tante lingue. Sotto, in fondo, un tamburellare lento di unghie su legno, appena percettibile: tre colpi lenti e uno breve.

LOG
- Scoperto: il Fondaco ha una dogana che tassa la lumite a lettera; ogni barile ha un cartellino con un nome scritto a mano.
- Personaggi: un doganiere.
- Segni: nessuno.
- Aperto: perché la lumite si tassa a lettere.

### SCENA c03_archivio — Zanetta
Immagine: mappa
Testo: L'archivio della dogana è una grotta tagliata nella roccia, con scaffali scavati fino al soffitto. Mappe appese, arrotolate, cucite alle pareti con filo nero. Al centro, tra i registri, siede [[Zanetta Spluga|Zanetta]], senza occhi, le dita che disegnano nell'aria. Con l'unghia batte sul tavolo un ritmo lento. Odora di inchiostro di seppia e di tabacco freddo. «Entrate. Non toccate la terza mappa.»

DIALOGO
- [[Zanetta Spluga]] (senza voltarsi): «Sapete di corda e di sego. Siete passati da Cappio Basso.»
- [[Zanetta Spluga]] (con un sorriso che non arriva da nessuna parte): «Non ditemi i nomi. Li conosco già. Li metto sulla mappa come stazioni.»

SCELTE
1. Toccate la terza mappa → c03_indovinello
   Prova: MEN 12
   Riuscita: È pelle, non carta. Segna un punto che ancora non esiste. Zanetta ride. Effetti: xp 20
   Fallimento: Le dita si incollano. Ve le staccate con un lembo di pelle. Effetti: vita -2
2. Salutate Zanetta con rispetto → c03_indovinello
   Riuscita: «Buone maniere. Quelle si pagano caro, in basso.» Vi indica uno sgabello di ossa. Effetti: xp 10, rapporto: Zanetta Spluga +1
3. Mostratele il moschettone → c03_indovinello
   Requisito: ?segno: moschettone_preso
   Riuscita: Lo sfiora con la punta delle dita, poi con il naso. «Ferro della Calata. Ha tenuto un peso grosso, poi la mano di qualcuno. Poi niente.» Effetti: xp 20, rapporto: Zanetta Spluga +1
4. Fatele annusare il frammento → c03_indovinello
   Requisito: ?segno: cordaio_frammento
   Riuscita: Zanetta tira indietro la testa di scatto. «Toglietelo da qui. Parla.» Poi, più piano: «Ha una voce che conosco.» Effetti: xp 20, eco +1
5. Dite che il Cordaio è bruciato → c03_indovinello
   Requisito: ?segno: cordaio_bruciato
   Riuscita: «Si è bruciato in fretta.» Sorride. «Ciò che brucia non ricorda. A qualcuno fa comodo.» Effetti: xp 15
6. Lasciatele sentire il vostro fiato → c03_indovinello
   Requisito: ?segno: c01_te_bevuto
   Riuscita: Zanetta inclina la testa. «Ferro e cannella. Avete bevuto da Adelasia.» Lo dice senza giudizio, come si dice che piove. Effetti: xp 15

AMBIENTE
- Su una mappa srotolata, in un angolo, c'è un segno che non è di cartografia: un cerchio con tre linee. Zanetta gli posa sopra la mano prima che lo guardiate.
- Sul tavolo, accanto alla mano di Zanetta, c'è una tazza che non fuma: contiene un fondo di tè scuro e una foglia.

REGIA
- Il tamburellare di unghie continua sotto le battute, tre colpi lenti e uno breve. Si ferma solo quando Zanetta ascolta davvero.

LOG
- Scoperto: Zanetta conosce già i vostri nomi; riconosce dall'odore dove siete stati.
- Personaggi: Zanetta Spluga.
- Segni: ?moschettone_preso, ?cordaio_frammento, ?cordaio_bruciato, ?c01_te_bevuto.
- Aperto: cosa sa di Adelasia; cosa segna il cerchio con tre linee che ha coperto con la mano.

### SCENA c03_indovinello — L'indovinello
Immagine: occhio
Testo: Zanetta chiude le palpebre vuote. Quando parla, la voce è un'altra. «Nasce con te e lo usano gli altri. Si consuma quando lo usi tu. Chi lo perde non sa di averlo perso. Dimmi cos'è e ti dico dove ho lasciato il diario.» Il battito sul tavolo si ferma.

DIALOGO
- [[Zanetta Spluga]] (alzandosi, una mano sulla corda tesa lungo la parete): «Vi porto fino alla sala dei pesi. Il passo lo conosco. Oltre, si vedrà: tutto ciò che do, lo scambio.»

SCELTE
1. Rispondete: un debito → c03_ivo
   Riuscita: «No.» Zanetta sorride senza gioia. «I debiti si portano. Questo no.» Effetti: eco +1
2. Rispondete: la voce → c03_ivo
   Riuscita: «Vicino» dice Zanetta. «Ma la voce si perde. Questo no.» Effetti: xp 10
3. Rispondete: un nome → c03_ivo
   Riuscita: Zanetta non dice niente per un tempo lungo. «Si dice "il nome". Non dirlo più forte: le pareti, qui, ascoltano.» Poi: «Il diario l'ho lasciato dove le radici reggono le colonne. Più in basso.» Effetti: xp 30, rapporto: Zanetta Spluga +1, +segno: indovinello_maren
4. Tacete e aspettate → c03_ivo
   Riuscita: «Il silenzio è una risposta. Non quella giusta.» Torna a battere il ritmo sul tavolo. Effetti: rapporto: Zanetta Spluga -1

AMBIENTE
- Sul tavolo, Zanetta ha disegnato con l'unghia una riga di lettere nel legno: una fila di nomi senza spazi.

REGIA
- Ferma la musica quando Zanetta cambia voce. La risposta giusta si ottiene senza prova: va pensata, non tirata.

LOG
- Scoperto: Zanetta pone un indovinello la cui risposta è «il nome»; custodisce un diario più in basso.
- Personaggi: Zanetta Spluga.
- Segni: +indovinello_maren se risolto.
- Aperto: il diario.

### SCENA c03_ivo — Mezza luce
Immagine: lanterna
Testo: Un falenide siede su un traliccio sopra di voi, a testa in giù, e sgranocchia qualcosa. Ali pallide, polverose, un cappello con la piuma bruciata. Quattro in mantello grigio aspettano più in là, tra i barili, senza parlare. «[[Alvise Mezzaluce]]. [[Cordata Grigia]]. Mezza luce, mezza fama. Voi siete quelli della scheggia, gloria. Cinque giorni dietro di voi a respirare la vostra polvere.»

DIALOGO
- [[Alvise Mezzaluce]] (scendendo con un salto da gatto, senza guardare uno di voi, a uno di voi): «Quello della scheggia. Il resto è contorno, gloria. Ho i soldi di Adelasia e nessuna idea. Dividiamo e arriviamo insieme, oppure vi resto dietro a raccogliere quello che lasciate.»
- [[Alvise Mezzaluce]] (portandosi due dita alle labbra e togliendole subito): «Scusate. Cattiva abitudine. Il sale mi si attacca.»

SCELTE
1. Chiedetegli cosa vuole → c03_ivo_mappe
   Riuscita: «Una mappa, gloria. E non sparire sotto un ramo.» Ride, e le ali tremano. Effetti: xp 10
2. Minacciate di buttarlo giù → c03_ivo_mappe
   Prova: FOR 12
   Riuscita: Lo afferrate per la caviglia. Ride, ma le ali tremano. Effetti: xp 15, rapporto: Alvise Mezzaluce -1
   Fallimento: Si libera e vi spazza la faccia con le ali. Polvere negli occhi. Effetti: vita -2
3. Parlategli nella lingua di polvere → c03_ivo_mappe
   Requisito: razza falenidi
   Riuscita: Alvise ride davvero. «Un parente. Che disgrazia.» Vi allunga un pezzo di pane. Effetti: xp 15, rapporto: Alvise Mezzaluce +1

AMBIENTE
- Sulla piuma bruciata del cappello c'è ancora un granello di sale grosso, incastrato tra le barbe.

REGIA
- Polvere che cade dalle ali in una colonna di luce. Pausa dopo il tic di Alvise: lo si nota o non lo si nota.

LOG
- Scoperto: Alvise e la sua Cordata (quattro grigi) sono pagati da Adelasia e vi seguono da cinque giorni; ha un tic delle dita sulle labbra.
- Personaggi: Alvise Mezzaluce, Bastiana, Duilio, Tullio, Casimiro.
- Segni: nessuno.
- Aperto: perché Alvise porta sale addosso.

### SCENA c03_ivo_mappe — Le mappe
Immagine: mappa
Testo: Alvise si siede su un barile e dispiega le mappe sulle ginocchia. I suoi grigi non parlano. Il più grosso, Duilio, tiene sulle spalle il carico di tutti, e ricorda ogni cosa che si dice in sua presenza. [[Zanetta Spluga|Zanetta]] tende la mano, senza guardare: «Il resto lo disegno io. Basta che mi dica cosa vede.»

DIALOGO
- [[Alvise Mezzaluce]] (a Zanetta, per la prima volta senza sorridere per finta): «Un ponte, due colonne, un pozzo. Il pozzo ha una corda dentro.»

SCELTE
1. Condividete le mappe con Alvise → c03_sala_pesi
   Riuscita: Alvise studia i fogli con la lingua tra i denti. «Accidenti, gloria.» Non sorride per finta. Effetti: xp 20, rapporto: Alvise Mezzaluce +1, +segno: c03_mappe_condivise
2. Seminatelo tra i barili → c03_sala_pesi
   Prova: AGI 13
   Riuscita: Cambiate corridoio tre volte. Quando vi cerca siete già oltre, ma lo ritrovate seduto sul parapetto della sala dei pesi, a ridere. Effetti: xp 20, rapporto: Alvise Mezzaluce -1
   Fallimento: Cadete verso l'alto e vi spaccate un labbro. Alvise vi guarda andare, ridendo. Effetti: vita -3, rapporto: Alvise Mezzaluce -1
3. Vendetegli una mappa falsa → c03_sala_pesi
   Requisito: classe lumitaro
   Prova: MEN 13
   Riuscita: Alvise paga, annusa la carta e sorride. «Inchiostro di ieri, gloria. Ma il prezzo lo pago lo stesso: mi piace chi ci prova.» Effetti: lumite 40
   Fallimento: Alvise annusa. «Inchiostro di ieri.» Vi restituisce la mappa e il disprezzo. Effetti: rapporto: Alvise Mezzaluce -1

AMBIENTE
- Sul retro di una delle mappe di Alvise, qualcuno ha cancellato un nome con un tratto di inchiostro nero, poi ci ha scritto sopra.

REGIA
- Carta che si apre. Il rumore di mani che si sfiorano senza toccarsi.

LOG
- Scoperto: Alvise ha mappe sue, con nomi cancellati.
- Personaggi: Alvise Mezzaluce, Zanetta Spluga, i quattro grigi.
- Segni: +c03_mappe_condivise se avete condiviso.
- Aperto: il nome cancellato.

### SCENA c03_sala_pesi — La sala dei pesi
Immagine: lanterna
Testo: La sala dei pesi è un corridoio di bilance grandi come barche, ognuna sospesa a una catena che sparisce nel soffitto. Il pavimento qui ha un'idea sua. A metà sala la parete diventa soffitto senza avvisare: i barili rotolano verso l'alto, le lanterne penzolano di sbieco. La catena della bilancia più vicina tira verso il basso, che adesso è di lato. In fondo, qualcuno urla in una lingua che conoscete poco.

SCELTE
1. Attraversate legati, uno all'altro → c03_caduta
   Prova: SQUADRA AGI 30
   Riuscita: La corda tiene quando la gravità cambia verso. Passate con tre ginocchia sbucciate e nessuno perso. Effetti: xp 25
   Fallimento: La gravità vi riprende a metà. Cadete di lato, uno sull'altro, contro il ferro. Effetti: vita -4
2. Seguite le catene delle bilance → c03_caduta
   Prova: MEN 13
   Riuscita: Le catene non tirano a caso: tirano verso il barile più pesante. Seguite quello. Effetti: xp 20
   Fallimento: Le catene tirano verso di voi. Le sentite sulla schiena. Effetti: vita -3
3. Lasciate che Alvise apra la strada in volo → c03_caduta
   Requisito: ?segno: c03_mappe_condivise
   Riuscita: Alvise plana a un metro dalle catene, contando i secondi tra una inversione e l'altra. «Ottanta, gloria. Ne abbiamo ottanta.» Effetti: xp 25, rapporto: Alvise Mezzaluce +1

AMBIENTE
- Su ogni bilancia, sul piatto più basso, c'è un peso a forma di lettera: A, B, C. I piatti più alti sono vuoti.

REGIA
- Cigolio di catene in tutte le direzioni. Il momento in cui la gravità gira dev'essere un colpo secco, senza preavviso.

LOG
- Scoperto: nel Fondaco la gravità cambia verso a intervalli di circa ottanta secondi.
- Personaggi: Alvise Mezzaluce, Zanetta Spluga.
- Segni: ?c03_mappe_condivise.
- Aperto: chi urla in fondo alla sala.

### SCENA c03_caduta — Chi tenere
Immagine: lanterna
Testo: La gravità si rovescia di nuovo, e questa volta non perdona. Zanetta, aggrappata a una catena con una mano sola, pende sopra il vuoto delle bilance con il registro stretto al petto. Poco più in là Duilio, il Grigio più grosso, ha un piede nell'anello di una catena che sta cedendo, e sul dorso il carico di tutti. Avete una mano libera ciascuno. Due catene, e il tempo di tirarne una.

DIALOGO
- [[Alvise Mezzaluce]] (dall'alto, le ali spalancate, senza il solito gioco): «Duilio! Prendete Duilio! No, la signora, la signora, ha il peso...»
- [[Personaggi minori#Duilio il Mulo|Duilio il Mulo]] (un monosillabo, senza fiato): «Porto io.»
- [[Zanetta Spluga]] (calma, a denti stretti): «Tre passi sotto di me c'è un parapetto. Lui non ce l'ha.»

SCELTE
1. Tirate la catena di Duilio → c03_fuoco
   Riuscita: Duilio arriva sul parapetto e si regge in due.  Zanetta non ce la fa: la catena le scappa di mano, e la mano che la teneva si chiude nell'anello di ferro. Si sente. Dice solo «Ah», come davanti a un conto sbagliato. Effetti: xp 20, rapporto: Alvise Mezzaluce +1, +segno: c03_maren_mano
2. Tirate la catena di Zanetta → c03_fuoco
   Riuscita: Zanetta arriva sul parapetto con il registro stretto al petto. Duilio cade sul piatto più basso di una bilancia e la gamba sinistra si spezza sotto il ginocchio. Alvise scende a prenderlo senza una battuta, e lo fa rialzare a metà. Effetti: eco +1, rapporto: Alvise Mezzaluce -1, +segno: c03_duilio_spezzato
3. Tentate di prenderli entrambi → c03_fuoco
   Prova: SQUADRA FOR 30
   Riuscita: Siete in troppi per una catena sola, e basta. Il peso si divide. Alvise prende Duilio per la cinghia, voi Zanetta per il polso. A Duilio resta una caviglia storta. Effetti: xp 40, vita -3
   Fallimento: Il peso vi trascina tutti. Duilio scivola sul piatto di una bilancia e la gamba si piega male. Zanetta cade sulla mano. Effetti: vita -5, +segno: c03_duilio_spezzato, +segno: c03_maren_mano

AMBIENTE
- Nel registro che Zanetta stringe al petto, tra una pagina e l'altra, spunta il bordo di una foglia secca.

REGIA
- Il rumore delle catene che si spezzano deve coprire i dialoghi. Dopo la scelta, un silenzio breve, poi il tamburellare delle unghie di Zanetta che riprende, più piano.

LOG
- Scoperto: nelle sale dei pesi la gravità non perdona; Duilio o Zanetta dovevano pagare.
- Personaggi: Zanetta Spluga, Alvise Mezzaluce, Duilio il Mulo.
- Segni: +c03_maren_mano, +c03_duilio_spezzato (o nessuno, se la prova di squadra riesce).
- Aperto: come reagirà Alvise.

### SCENA c03_fuoco — Fuoco di assi
Immagine: fuoco
Testo: Una cantina senza finestre, lontano dalle bilance. Accendete un fuoco con le assi di una cassa di dogana. Brucia di sbieco, come se la gravità qui tirasse da una parte sola. Zanetta sta seduta con la schiena al muro e la testa inclinata verso il crepitio. I grigi mangiano da una sola gavetta. Alvise spezza il pane, e non lo offre a nessuno: lo mette per terra, in mezzo. Bastiana, Tullio e Casimiro fanno posto a Duilio come a un carico.

SCELTE
1. Passate a Alvise il pane e il fiasco → fine_capitolo
   Requisito: ?segno: c03_mappe_condivise
   Riuscita: Alvise lo prende e per un attimo non ha niente da dire. «Cinque, siamo: io e quattro grigi. Pagati in anticipo. Sono l'unico che ha ancora il cappello.» Effetti: xp 25, rapporto: Alvise Mezzaluce +1, +segno: ivo_amico
2. Ascoltate Zanetta raccontare → fine_capitolo
   Riuscita: «Nei sogni, il trentunesimo giorno, tocco una campana. La più piccola. Non è sulla mappa: la sento.» Si stringe le dita. «Non si ferma. Dorme.» Effetti: xp 20
3. Chiedete a Zanetta dove vuole arrivare → fine_capitolo
   Riuscita: «Mi manca il foglio dell'ultimo strato. Lo voglio sotto le dita, non nei racconti.» Poi: «Vengo con voi. Scendo. Non è una richiesta: è una stazione.» Effetti: xp 15
4. Dormite a turni → fine_capitolo
   Riuscita: Qualcuno parla nel sonno con la voce di un altro. Il fuoco di sbieco vi tiene svegli a metà. Effetti: vita +6, eco +1

AMBIENTE
- Sull'asse che brucia c'è ancora un'etichetta con un nome, mezzo carbonizzato: si legge solo la prima lettera.

REGIA
- Fuoco basso. Lasciate un silenzio prima che Alvise spezzi il pane. Nessuna battuta dopo.

LOG
- Scoperto: Zanetta vuole il foglio dell'ultimo strato e scende con la compagnia; Alvise ha quattro grigi.
- Personaggi: Alvise Mezzaluce, Zanetta Spluga, i grigi.
- Segni: +ivo_amico se avete condiviso le mappe.
- Aperto: perché Zanetta non si perde mai.

## Versione B (scaletta)
Stessa tappa, con una dogana diversa: un porto franco interno, con le sue gru e le sue banchine di pietra.
- Si arriva a un molo di legno nella roccia: i doganieri sono dragomanni che traducono i dazi in sei lingue. La tavola dei dazi tassa la lumite a lettera, come in A.
- L'archivio di Zanetta è una nave capovolta appesa al soffitto: dentro, le mappe sono stese come vele. Zanetta fa l'indovinello con una lanterna spenta tra le mani. Stessi segni (`indovinello_maren`) e stesse reazioni al moschettone e al frammento.
- Alvise arriva su una gru, con la Cordata, mentre si scarica un barile. La sua offerta è la stessa; il tic delle due dita sulle labbra resta.
- Il corridoio dei pesi è una banchina inclinata che a tratti diventa parete. La scelta che costa è la stessa: due ganci, un uomo e una vecchia. Stessi segni.
- La notte la si passa sotto una tettoia di barili. L'amicizia con Alvise nasce al fuoco con `ivo_amico`.
- Zanetta dice «dove finisce la scala» come in A, ma al termine di una lunga mappa disegnata sulla pietra.

## Versione C (scaletta)
Stessa tappa, con un Fondaco abitato: un mercato di notte nell'archivio.
- Si arriva a un mercato sotterraneo di cartografi, con le bancarelle accese a lanterna. Un doganiere vende la tavola dei dazi a pezzi. Il cartellino coi nomi è appeso agli orecchini delle commesse.
- L'indovinello lo propone Zanetta da dietro un banco di mappe, come un gioco: chi indovina vince una mappa. `indovinello_maren` nasce come in A. Zanetta si offre di camminare con voi per «vedere come finisce».
- Alvise vi segue dall'alto, tra le travi: salta giù per vendervi una mappa e restare. Stesso tic.
- La sala dei pesi è un magazzino con scale a spirale che si rovesciano. La scelta che costa: una scala sola regge un peso. Duilio o Zanetta, stessi segni.
- Fuoco al mercato chiuso, con gli avanzi. `ivo_amico` come in A.
- Zanetta, sola con voi, dice che tutto quel rumore le pesa e che il silenzio è dove va.

## Da collegare
- `indovinello_maren`: letto in C16 (la risposta, «un nome», apre la pagina bianca della Matricola).
- `ivo_amico`: letto in C06 e C17. Può nascere anche in C04 o C05; qui nasce se si condividono le mappe e poi si divide il pane al fuoco.
- `c03_maren_mano` e `c03_duilio_spezzato`: letti in [[C04 Il Tessitore di Volti]] (c04_sali).
- I quattro grigi sono quelli della nota di Alvise: Bastiana Bigio, Duilio il Mulo, Tullio Spago, Casimiro Due Bocche. Duilio è ferito in c03_caduta solo se si sceglie Zanetta, ma non muore (la nota lo vuole morto nel nido, C06). Tullio e Casimiro compaiono morti/vivi in C07: il revisore decida come arrivano lì dopo la Notte della Bocca (nota: se la Cordata non c'è più alla fine di C06, restano fuori scena).
- Indizi per la [[La Notte della Bocca]] (i tre possibili traditori):
  - Zanetta: batte con l'unghia il ritmo del canto del culto (tre lente e una breve); copre un segno del culto sulla mappa; non chiede i nomi; sa del tè di Adelasia; copre con la mano il segno del cerchio a tre linee; non chiede i nomi perché li conosce già (c03_archivio, c03_fuoco).
  - Alvise: sa chi siete prima che vi presentiate («quello della scheggia»), tic di due dita alle labbra, grano di sale sul cappello, nome cancellato sulla mappa, «i soldi di Adelasia» (c03_ivo, c03_ivo_mappe).
  - Gnese: presente in scena senza battute rilevanti in C03; i suoi indizi sono in C01, C02 e C04.
- Primo indizio della lumite: la tavola dei dazi a lettera e i cartellini coi nomi (c03_dogana), il cartellino carbonizzato nel fuoco (c03_fuoco). Mai spiegato.
- Il diario di Zanetta sta «dove le radici reggono le colonne»: [[03 I Broli]]. Zanetta scende con la compagnia alla fine di C03 (dichiarato in c03_fuoco); in c03_archivio e c03_indovinello fa da guida fino alla sala dei pesi.
