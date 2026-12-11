---
tipo: capitolo
id: c02
titolo: Il Cordaio Impiccato
strato: "[[01 La Calata]]"
movimento: I
atto: I
versioni: [A, B, C]
personaggi: [Nessa Tagliacorda, Il ladro di corde, Il Cordaio Impiccato]
segni_creati: [ladro_liberato, cordaio_frammento, cordaio_bruciato, c02_nessa_dita]
segni_letti: [c01_ghita_salva, c01_ragazzo_salvo, c01_fila_intera, c01_fila_muta, c01_corda_detta, c01_corda_taciuta]
stato: bozza
---
# C02 Il Cordaio Impiccato

**Sinossi.** Nella taverna Cappio Basso Nessa chiede di scendere con voi. Sul ponte di corda una gabbia regge un ladro mezzo morto, e liberarlo costa. Più in basso, appeso alla corda maestra, il Cordaio ripete l'ultima frase di Bruno: «Scusatemi. Non c'era altro modo.» Dietro i denti ha un frammento di lumite.

## Struttura
- **APERTURA**: c02_taverna
- **CHIAVE 1**: c02_gabbia (dopo la 2ª stanza)
- **CHIAVE 2**: c02_cordai (dopo la 4ª stanza)
- **BOSS**: [[Il Cordaio Impiccato]]
- **CHIUSURA**: c02_risalita

Scene di raccordo e di bivio: c02_scampato_ghita, c02_scampato_nino, c02_scampato_intera, c02_scampato_muta (alternative: ne vale una, secondo i segni di C01), c02_nessa, c02_discesa (prova di squadra), c02_ladro, c02_veglia (intimità), c02_voce, c02_dopo.

## Collegamenti
- Viene da: [[C01 La corda tagliata]]. Legge `c01_ghita_salva`, `c01_ragazzo_salvo`, `c01_fila_intera`, `c01_fila_muta` (chi è uscito dal Taglio al posto di chi), `c01_corda_detta` e `c01_corda_taciuta` (cosa sa Nessa del taglio).
- Porta a: `ladro_liberato` (C14 e C18), `cordaio_frammento` e `cordaio_bruciato` (C17). `c02_nessa_dita` viene letto in [[C04 Il Tessitore di Volti]].
- Nasce qui il rapporto con [[Nessa Tagliacorda]]: da ora è con voi fino al capitolo 6.

## Versione A (completa)

### SCENA c02_taverna — Cappio Basso
Immagine: fuoco
Testo: La taverna Cappio Basso odora di sego e di piedi. Ogni tavolo ha un moschettone appeso, uno per morto. Il barista conta le monete con la lingua tra i denti. «Pagate prima, scendete dopo.» Sopra il camino c'è un pezzo di corda annerita. Sotto, [[Nessa Tagliacorda|Nessa]] siede da sola e non beve. Nell'aria c'è il rumore di una sala che fa finta di non guardare.

DIALOGO
- Il barista (senza alzare gli occhi): «Chi scende paga la corda. Chi sale paga la sedia.»

SCELTE
1. Offrite da bere a tutti → c02_scampato_ghita
   Riuscita: La taverna vi ama per mezza serata. Un vecchio vi dice: «Il Cordaio guarda chi risale, non chi scende.» Effetti: xp 15, lumite -20
2. Interrogate il barista sul Cordaio → c02_scampato_ghita
   Prova: MEN 11
   Riuscita: «Gaspare Berrà. Dieci anni fa. Lo impiccò il Consiglio per un difetto di corda che non c'era.» Si segna. «Pende ancora.» Effetti: xp 15
   Fallimento: «Fatti i fatti tuoi.» Vi serve vino annacquato. Lo bevete lo stesso. Effetti: vita -2
3. Sfidate un minatore a braccio di ferro → c02_scampato_ghita
   Requisito: classe cavatore
   Prova: FOR 11
   Riuscita: Il tavolo si incrina. Il minatore paga e non vi guarda più. Effetti: lumite 25, xp 10
   Fallimento: Il polso scrocchia. Il minatore ride. Voi no. Effetti: vita -3

AMBIENTE
- Alla finestra passa un Mondatore con il secchio del sale. Nessa, senza girarsi, si porta due dita alle labbra e le toglie subito.
- Sotto il bancone c'è una cassetta di moschettoni nuovi, già forati per il filo: la taverna li appende prima che servano.

REGIA
- Brusio che si abbassa quando entrate. Qui il motore apre la scena c02_scampato_* la cui Condizione sui segni di C01 è vera.

LOG
- Scoperto: a Cappio Basso si appende un moschettone per ogni morto; il Cordaio «guarda chi risale».
- Personaggi: il barista, Nessa Tagliacorda.
- Segni: nessuno.
- Aperto: chi, tra quelli del Taglio, è sceso e chi no.

### SCENA c02_scampato_ghita — La donna con i gusci
Immagine: fuoco
Condizione: ?segno: c01_ghita_salva
Testo: Ghita siede sotto la finestra con un pane intero davanti e non lo tocca. Ha i polsi segnati dalla corda e il collo dritto. Quando entrate non alza la testa. Il barista le ha dato da bere senza farsi pagare, e non l'ha fatto per nessun altro. Sul tavolo, accanto al pane, c'è una manciata di gusci di noce raccolti dal tavolato.

DIALOGO
- Ghita (senza guardarvi): «Ho contato. Quaranta. Il ragazzo non ha smesso di chiamare per tutti e quaranta.»
- Ghita: «Non vi dico grazie. Se lo dico, è come se mi andasse bene.»

SCELTE
1. Sedetevi con lei in silenzio → c02_nessa
   Riuscita: Restate. Dopo un po' Ghita spezza il pane in due e ve ne passa metà, senza guardarvi. Effetti: eco -1
2. Lasciatele un po' di lumite → c02_nessa
   Riuscita: Lei guarda le monete come guarderebbe un insulto. Poi le prende. «Per il pane» dice. Effetti: lumite -20, xp 10
3. Andate via → c02_nessa
   Riuscita: Alle vostre spalle sentite i gusci contro il legno: li fa scorrere nel palmo, uno alla volta. Effetti: eco +1

AMBIENTE
- Sul bavero di Ghita c'è un granello di sale, rimasto dal tavolato.

REGIA
- Il rumore dei gusci è l'unico suono che resta in primo piano. Nessuna musica.

LOG
- Scoperto: Ghita è sopravvissuta al Taglio al posto di Nino, e lo sa.
- Personaggi: Ghita.
- Segni: ?c01_ghita_salva.
- Aperto: cosa farà Ghita una volta fuori dal cancello.

### SCENA c02_scampato_nino — Il ragazzo con il guscio
Immagine: fuoco
Condizione: ?segno: c01_ragazzo_salvo
Testo: Nino è seduto sul pavimento accanto al camino, perché sulla sedia non riesce a restare. Ha un pezzo di pane in una mano e nell'altra un guscio di noce, che gira e rigira. Il barista gli ha dato una coperta. Quando vi vede si alza di scatto, e poi non sa cosa fare delle mani.

DIALOGO
- Nino (a voce bassa e veloce): «La donna. Ghita. Ha detto il mio nome all'ultimo, non il suo. L'avete sentito?»
- Nino (guardando il guscio): «Mia madre non sa. Non so come si dice a una madre.»

SCELTE
1. Offritevi di dirlo voi a sua madre → c02_nessa
   Riuscita: Nino scrive l'indirizzo su un guscio con il carbone: Vico dei Tre Ganci, la porta con il chiodo rosso. Effetti: xp 15, eco +1
2. Dategli pane e una moneta → c02_nessa
   Riuscita: Prende il pane. La moneta la guarda a lungo, poi la mette sul tavolo, con cura, come per un conto. Effetti: lumite -10
3. Ditegli che non c'era altro modo → c02_nessa
   Riuscita: «Sì» dice Nino. «Lo dicono tutti, vero?» Effetti: eco +1

AMBIENTE
- Il guscio di noce che Nino gira è stato aperto da un solo lato, con cura: qualcuno ci ha tenuto dentro una cosa piccola.

REGIA
- Il ragazzo parla piano e veloce, senza respirare. Lasciate una pausa lunga dopo «una madre».

LOG
- Scoperto: Nino è sopravvissuto al Taglio; Ghita è caduta al suo posto.
- Personaggi: Nino.
- Segni: ?c01_ragazzo_salvo.
- Aperto: sua madre non sa.

### SCENA c02_scampato_intera — Un pane solo
Immagine: fuoco
Condizione: ?segno: c01_fila_intera
Testo: Ghita e Nino sono seduti allo stesso tavolo, il ragazzo con la coperta sulle spalle, la donna con le mani aperte sul legno. Hanno un pane solo, e il ragazzo non lo spezza. Il barista ha messo il conto sul loro tavolo e non su altri: il Consiglio ha pagato uno, non due, e il culto si è tenuto il resto del debito.

DIALOGO
- Ghita (senza alzare la voce): «Il debito con quelli del sale è nostro, adesso. Non guardate così. Sappiamo cosa vuol dire.»
- Nino: «Ha detto che verranno a riprenderselo. Ma intanto si beve.»

SCELTE
1. Pagate il conto → c02_nessa
   Riuscita: Il barista conta le monete con la lingua tra i denti. Ghita non vi guarda. Nino sì, e poi guarda altrove. Effetti: lumite -30, xp 15
2. Dite loro di lasciare Orlo → c02_nessa
   Riuscita: «E andare dove?» dice Ghita. Non c'è risposta. Effetti: xp 10
3. Lasciate la corda di scorta a Nino → c02_nessa
   Requisito: classe cordaio
   Riuscita: Lui la tiene contro il petto come un cane da guardia. Effetti: xp 15

AMBIENTE
- Sul bavero di Ghita e sulla spalla di Nino, lo stesso granello di sale: un solo Mondatore li ha toccati.

REGIA
- Un tavolo solo, in luce calda. Alle loro spalle il resto della taverna è appena fuori fuoco.

LOG
- Scoperto: avete salvato entrambi pagando; il culto non lo ha dimenticato.
- Personaggi: Ghita, Nino.
- Segni: ?c01_fila_intera.
- Aperto: quando verranno a riscuotere il debito.

### SCENA c02_scampato_muta — Due sedie vuote
Immagine: fuoco
Condizione: ?segno: c01_fila_muta
Testo: In fondo alla sala c'è un tavolo con due sedie vuote e un moschettone appeso sopra. Il barista l'ha attaccato stamattina e non spiega per chi. Sul legno qualcuno ha inciso due nomi con la punta di un coltello. Le lettere sono ancora bianche. A un tavolo vicino, un uomo beve guardando la parete, e non quel tavolo.

DIALOGO
- Il barista (senza alzare gli occhi dal bancone): «Due, stamattina. Io non li conoscevo. Metto il moschettone lo stesso: l'uso è l'uso.»

SCELTE
1. Chiedete i nomi incisi → c02_nessa
   Riuscita: Il barista ve li legge. «Ghita. Nino.» Poi, più piano: «Quarantadue anni lei, sedici lui. Si sanno le età, quando si incide.» Effetti: eco +1
2. Pagate un giro per loro → c02_nessa
   Riuscita: La taverna alza i bicchieri senza sapere perché. Tre persone non bevono. Effetti: lumite -20, eco -1
3. Voltate le spalle al tavolo → c02_nessa
   Riuscita: Il moschettone dondola quando passate. Non si ferma subito. Effetti: eco +1

AMBIENTE
- Sul tavolo, un guscio di noce intero: nessuno l'ha rotto.

REGIA
- Quasi silenzio. La musica, se c'è, è quella della sala vicina, lontana.

LOG
- Scoperto: i due condannati del vostro tavolato sono caduti; la taverna ha appeso un moschettone per loro.
- Personaggi: il barista.
- Segni: ?c01_fila_muta.
- Aperto: nessuno.

### SCENA c02_nessa — Il cavo in mano
Immagine: corda
Testo: [[Nessa Tagliacorda|Nessa]] si alza quando le passate accanto. Ha le mani rosse di nodi, e la destra, di nuovo, in tasca. «Uno, due, tre.» Si ferma. «Vengo con voi. So le corde, so medicare, so cos'ha fatto mio padre.» Non è una richiesta. «Se muoio, muoio col cavo in mano. Voglio solo sapere chi l'ha tagliato.»

DIALOGO
- [[Nessa Tagliacorda]] (guardando il fuoco, non voi): «Il Consiglio mi ha dato un permesso di discesa senza data. Per cercare la corda. Non per cercare lui. Ho letto la riga due volte.»
- [[Nessa Tagliacorda]]: «Non vi chiedo di fidarvi. Vi chiedo di non lasciarmi indietro.»

SCELTE
1. Portatela con voi → c02_discesa
   Riuscita: «Quattro» dice lei, e smette di contare. Si mette in spalla il suo cavo. Effetti: xp 15, rapporto: Nessa Tagliacorda +1
2. Ditele del taglio e portatela → c02_discesa
   Requisito: ?segno: c01_corda_taciuta
   Riuscita: Nessa ascolta fino in fondo. «Lo sapevo.» Poi: «Chi altro lo sa?» Vi segue. Effetti: xp 25, rapporto: Nessa Tagliacorda +1
3. Ditele che il Consiglio lo sa già → c02_discesa
   Requisito: ?segno: c01_corda_detta
   Riuscita: «Lo ha gridato il banditore stamattina, in piazza. Tagliata di netto.» Si morde l'interno della guancia. «A loro costava poco dirlo.» Viene lo stesso. Effetti: xp 10, rapporto: Nessa Tagliacorda -1
4. Dite che dovrà obbedire → c02_discesa
   Riuscita: «Obbedisco ai nodi, non agli uomini.» Si mette in spalla il cavo e passa avanti. Effetti: xp 10, rapporto: Nessa Tagliacorda -1

AMBIENTE
- Sul tavolo di Nessa c'è un solo bicchiere, vuoto, capovolto sul sottobicchiere: lo ha rovesciato per non berlo.

REGIA
- Nessa parla e conta con la stessa voce piatta. Dopo «cos'ha fatto mio padre», una breve pausa.

LOG
- Scoperto: Nessa ha un permesso di discesa senza data e vuole sapere chi ha tagliato la corda di suo padre.
- Personaggi: Nessa Tagliacorda (compagna da ora).
- Segni: ?c01_corda_taciuta, ?c01_corda_detta.
- Aperto: cosa tiene nella tasca; perché dice «so cos'ha fatto».

### SCENA c02_discesa — I nodi con i nomi
Immagine: corda
Testo: La corda maestra scende nel buio con un cigolio regolare. Ogni dieci metri c'è un nodo, e ogni nodo ha un nome inciso nel cuoio: i nomi di chi è caduto. Il muschio vi lascia le mani verdi e luminose. Sale un odore dolce, di frutta lasciata troppo tempo nel sacco. Nessa scende per prima e tocca ogni nome con un dito.

SCELTE
1. Scendete in cordata, Nessa in testa → c02_gabbia
   Prova: SQUADRA AGI 30
   Riuscita: Nessa detta il ritmo con i nodi, e nessuno sbaglia un appoggio. Effetti: xp 20, rapporto: Nessa Tagliacorda +1
   Fallimento: Un nodo scorre. Due di voi si bruciano i palmi fino alla carne. Effetti: vita -3
2. Leggete i nomi mentre scendete → c02_gabbia
   Prova: MEN 11
   Riuscita: Ne leggete cinquanta. L'ultimo è nuovo, e ha la vostra età. Effetti: xp 15
   Fallimento: Un nome ripete il vostro, sottovoce, a ogni nodo. Effetti: eco +1
3. Frenate la discesa col vostro peso → c02_gabbia
   Requisito: razza camalli
   Riuscita: La corda geme. I nodi tengono. Sotto di voi qualcuno ride di sollievo. Effetti: xp 15

AMBIENTE
- Il nome sul nodo che Nessa tocca più a lungo è scritto in una grafia che non è quella degli altri.

REGIA
- Il cigolio della corda scandisce il tempo. Una breve pausa a ogni nodo toccato da Nessa.

LOG
- Scoperto: i nodi della corda maestra portano i nomi dei caduti.
- Personaggi: Nessa Tagliacorda.
- Segni: nessuno.
- Aperto: il nome che Nessa tocca più a lungo.

### SCENA c02_gabbia — La gabbia
Immagine: corda
Testo: Un ponte di corda attraversa la gola. A metà pende una gabbia di vimini con dentro un uomo che non si muove. Ha le labbra blu. Sulla gabbia c'è un cartello: «Ladro di corde». I minatori hanno lasciato sotto un secchio d'acqua. Il secchio è vuoto da giorni. Quando Nessa posa il piede sul ponte, il ponte si abbassa di una spanna.

DIALOGO
- [[Nessa Tagliacorda]] (guardando il cartello): «Chi taglia le corde, quaggiù, lo appendono a una. È la regola. È scritta da qualche parte.»

SCELTE
1. Ordinate a Nessa di tenere la sagola → c02_ladro
   Riuscita: Nessa avvolge la sagola attorno alla mano libera e tira. Il vimini cede, l'uomo cade tra le vostre braccia. Quando Nessa molla, la corda le porta via due dita. Non grida. Dice: «Otto.» Effetti: xp 15, rapporto: Nessa Tagliacorda -1, +segno: ladro_liberato, +segno: c02_nessa_dita
2. Tenete voi la sagola, a mani nude → c02_ladro
   Prova: FOR 13
   Riuscita: I palmi si aprono, ma la sagola tiene. L'uomo cade tra le vostre braccia, leggero come un sacco di paglia. Effetti: vita -4, +segno: ladro_liberato
   Fallimento: La sagola vi scappa. Nessa la prende al volo, e il peso se la porta via insieme alle dita. L'uomo cade lo stesso, vivo. Effetti: vita -3, +segno: ladro_liberato, +segno: c02_nessa_dita
3. Lasciatelo dov'è → c02_veglia
   Riuscita: Passate. Alle vostre spalle la gabbia dondola da sola. Effetti: eco +1

AMBIENTE
- Il secchio sotto la gabbia ha il fondo segnato dal rosso della ruggine, e da un sedimento più chiaro: acqua evaporata, sale.

REGIA
- Il ponte che scende di una spanna: un colpo basso di corda tesa. Pausa lunga prima che Nessa si offra, se lo fa.

LOG
- Scoperto: i minatori appendono i ladri di corde in gabbia sopra il vuoto; liberare uno costa a chi tiene la corda.
- Personaggi: Nessa Tagliacorda, il ladro di corde.
- Segni: +ladro_liberato, +c02_nessa_dita (se Nessa tiene la corda).
- Aperto: cosa sa il ladro del Cordaio.

### SCENA c02_ladro — Il filo del ladro
Immagine: ossa
Testo: L'uomo respira. Ha il naso rotto e sul polso un tatuaggio da cordaio: sei anelli, uno cancellato. Tossisce sangue sul vimini. Sulle spalle, segni di corda fatti e rifatti. Nessa ha una mano avvolta nella manica e non la guarda: guarda lui, perché è più facile. L'uomo vi osserva a lungo, come si pesa un carico.

DIALOGO
- [[Il ladro di corde]] (a mezza bocca, la voce di chi non beve da giorni): «Non m'importa il vostro nome. M'importa il vostro peso.»
- [[Il ladro di corde]] (dopo un colpo di tosse): «Sotto il Cordaio c'è un varco. Il Cordaio dice l'ultima frase di chi è passato per ultimo. Me l'ha detta tutta la notte.»
- [[Il ladro di corde]] (infilandovi in mano un fischio d'osso, senza spiegare): «Se vi serve una corda. La Lunga arriva dove la mettete.»

SCELTE
1. Prendete il fischio → c02_veglia
   Riuscita: È d'osso lisciato, ancora caldo. Il ladro si alza da solo, si tiene al vimini e risale il ponte senza voltarsi, a mani nude. Effetti: oggetto: Fischio del ladro (raro), xp 10
2. Restate con lui, tenetegli la testa → c02_veglia
   Riuscita: Tossisce per un'ora. Non muore. Vi lascia un livido a forma di dita sul polso. Poi se ne va senza dire dove. Effetti: eco -1, xp 15
3. Fasciategli i polmoni → c02_veglia
   Requisito: classe cerusico
   Prova: MEN 12
   Riuscita: Respira meglio. Vi indica una scorciatoia e vi lascia il fischio, come si lascia una mancia. Effetti: lumite 25, xp 20
   Fallimento: Il sangue gli esce a fiotti. Vi guarda ancora, poi, a fatica, torna a respirare da solo. Effetti: eco +1

AMBIENTE
- Nel vimini rotto è rimasta impigliata una ciocca di corda annodata a mano: un nodo da ladro, mai visto in nessuna stazione.

REGIA
- Respiro rotto del ladro in primo piano. Il rumore del vimini che cede, sullo sfondo. Il ladro non dice grazie e non dice il proprio nome.

LOG
- Scoperto: il ladro è stato nella cordata di Bruno e ha visto il Cordaio dire l'ultima frase; vi lascia un fischio.
- Personaggi: il ladro di corde.
- Segni: ?ladro_liberato (implicito).
- Aperto: dove va, con la sua corda.

### SCENA c02_veglia — Il conto dei nodi
Immagine: fuoco
Testo: Una cengia sopra il vuoto, la lanterna al minimo. Nessa avvolge un cavo di scorta in anelli uguali, uno dopo l'altro, senza guardarli. Fuori dal cerchio di luce la corda maestra continua a scendere. Il sego brucia con un sibilo che somiglia a una parola. Il pane è finito. C'è del formaggio, e un fiasco che il barista vi ha venduto a prezzo da amici.

DIALOGO
- [[Nessa Tagliacorda]] (guardando il cavo, non voi): «Conto i nodi quando non riesco a dormire. Mio padre me li contava per farmi addormentare.»

SCELTE
1. Chiedetele di suo padre → c02_cordai
   Prova: MEN 12
   Riuscita: «Contava i nodi per farmi dormire. Adesso li conto io, per lui.» Si asciuga la faccia con il dorso della mano. Effetti: xp 20, rapporto: Nessa Tagliacorda +1
   Fallimento: Nessa si alza e va a sedersi più in là. Conta, ma non ad alta voce. Effetti: rapporto: Nessa Tagliacorda -1
2. Fasciatele la mano → c02_cordai
   Requisito: ?segno: c02_nessa_dita
   Riuscita: Lei si lascia fare con lo sguardo altrove. Il moncone è pulito, quasi ordinato. «Se la perdo tutta, i nodi li faccio con l'altra.» Effetti: xp 20, rapporto: Nessa Tagliacorda +1
3. Dormite a turni → c02_cordai
   Riuscita: Nel sonno qualcuno, accanto a voi, parla con la voce di un altro. Effetti: vita +6, eco +1
4. Restate svegli a guardare Nessa → c02_cordai
   Prova: MEN 11
   Riuscita: Quando crede che dormiate, tira fuori dalla tasca una cosa piccola e bianca, lunga come un dito. La porta all'orecchio. Parla, senza suono, e la rimette via. Effetti: xp 20
   Fallimento: Vi addormentate. Svegliandovi trovate la sua branda vuota e calda, e il suo cavo in ordine. Effetti: eco +1

AMBIENTE
- Nessa lega ogni anello con un nodo che non ha nome: uno diverso per ognuno.

REGIA
- Il sego sibila. Lasciate una pausa lunga prima della domanda su suo padre: è il momento in cui parla Nessa, non voi.

LOG
- Scoperto: Nessa conta i nodi per dormire; il padre li contava per lei.
- Personaggi: Nessa Tagliacorda.
- Segni: ?c02_nessa_dita.
- Aperto: la cosa bianca che tiene in tasca e porta all'orecchio.

### SCENA c02_cordai — I cordai appesi
Immagine: ossa
Testo: Appesi alla corda maestra, a venti passi l'uno dall'altro, penzolano sei cadaveri vestiti da cordai. Hanno la faccia di cera. Il vento li fa ondeggiare insieme. Il più vicino tiene la mano chiusa a pugno, e dal pugno cola qualcosa di scuro. Ognuno ha al collo un nodo fatto bene. Sulla tonaca, una targhetta con un nome.

SCELTE
1. Aprite la mano del cadavere → c02_voce
   Prova: FOR 12
   Riuscita: Le dita si spezzano come legno. Dentro, un anello dell'[[Ordine della Corda]] con un numero di matricola. Effetti: lumite 30, xp 10
   Fallimento: Il polso gira e vi afferra. Per un minuto resta attaccato al guanto. Effetti: vita -3, eco +1
2. Passate senza guardare → c02_voce
   Riuscita: Sentite una mano sfiorarvi la nuca. Non vi voltate. Effetti: eco +1
3. Salite fino al più alto → c02_voce
   Requisito: razza falenidi
   Prova: AGI 12
   Riuscita: Dall'alto vedete la corda finire in un cappio. Il cappio ha una faccia. Effetti: xp 20
   Fallimento: Un'ala si impiglia nel cavo e perde polvere a manciate. Effetti: vita -3
4. Leggete le targhette → c02_voce
   Prova: MEN 11
   Riuscita: Sei targhette, sei nomi, sei nodi uguali. In alto, dove la corda sale, manca la targa del settimo: c'è solo il chiodo. Effetti: xp 20

AMBIENTE
- Dalla tonaca del più alto cola cera, come da una candela: ha un odore di cantina chiusa.

REGIA
- Cigolio di cadaveri che si muovono insieme. Se qualcuno parla, il cigolio si ferma a metà.

LOG
- Scoperto: i sei cordai appesi portano ciascuno un nodo fatto bene; ne manca un settimo, più in alto.
- Personaggi: nessuno.
- Segni: nessuno.
- Aperto: chi è il settimo cordaio.

### SCENA c02_voce — Una voce di gola rotta
Immagine: corda
Testo: Dal fondo della corda arriva uno scricchiolio ritmico. Uno, due, tre. Poi una voce di gola rotta: «Scusatemi. Non c'era altro modo.» Non è la voce di un cordaio. Ha la cadenza di chi chiede perdono, e Nessa si è fermata con le dita sul cavo. Il cappio gira piano verso di voi.

DIALOGO
- [[Nessa Tagliacorda]] (immobile, le dita sul cavo): «Mio padre non ha mai chiesto scusa a nessuno. Mai. Neanche a mia madre.»

SCELTE
1. Rispondete alla voce → c02_cordaio
   Prova: MEN 12
   Riuscita: «Chi sei?» Silenzio. Poi, più piano: «Non c'era altro modo.» Il cappio si ferma ad ascoltarvi. Effetti: xp 20
   Fallimento: La voce vi risponde coi vostri toni. Vi segue per un'ora. Effetti: eco +1
2. Tappatevi le orecchie e avanzate → c02_cordaio
   Riuscita: Il suono vi segue lo stesso, fin nello stomaco. Effetti: xp 10
3. Tenete Nessa lontana dalla voce → c02_cordaio
   Riuscita: «Non mi proteggere» dice Nessa. Poi non si muove più dalla vostra spalla. Effetti: xp 15, rapporto: Nessa Tagliacorda +1

AMBIENTE
- Lo scricchiolio è una corda nuova che passa in una carrucola vecchia, a tempo: tre colpi lenti e uno breve.

REGIA
- La voce del Cordaio entra a metà battuta dello scricchiolio. Silenzio prima. Nessuna musica.

LOG
- Scoperto: la voce che ripete «Scusatemi. Non c'era altro modo» non è di un cordaio, ha la cadenza di chi chiede perdono.
- Personaggi: Nessa Tagliacorda, il Cordaio.
- Segni: nessuno.
- Aperto: perché Bruno chiede scusa a una corda.

### SCENA c02_cordaio — Il Cordaio Impiccato
Immagine: corda
Testo: [[Il Cordaio Impiccato]] pende dal punto più alto della corda maestra, una sagoma di cuoio e sego con la faccia di cera. Ogni volta che si volta, un cadavere più in basso si volta con lui. Il nodo sul collo non è fatto da mani vive. Scende lungo il cavo, a testa in giù, e ripete la frase una volta ancora, con tutta la gola.

DIALOGO
- [[Il Cordaio Impiccato]] (con la voce di Bruno, a gola rotta): «Scusatemi. Non c'era altro modo.»
- [[Nessa Tagliacorda]] (a voi, a denti stretti): «Non è lui. Dite che non è lui.»

SCELTE
1. Affrontatelo sulla corda → c02_dopo
   Prova: SQUADRA FOR 30
   Riuscita: Lo staccate dal cavo a colpi di lama e di peso. Cade, e resta appeso a un solo filo. Effetti: xp 50
   Fallimento: Il cappio vi trova e stringe. Vi liberate lasciando pelle. Effetti: vita -6, eco +1
2. Tagliate i cavi dei cadaveri → c02_dopo
   Prova: SQUADRA AGI 30
   Riuscita: I cordai appesi cadono uno dopo l'altro, e ogni caduta toglie al Cordaio una voce. Effetti: xp 40
   Fallimento: I cavi vi frustano le mani. Il Cordaio ride con voci che non sono sue. Effetti: vita -4, eco +1
3. Fate contare i nodi a Nessa → c02_dopo
   Riuscita: Nessa conta. Il Cordaio conta con lei, uno, due, tre. Al sesto si ferma, perché sa che manca il settimo. Per un respiro intero non attacca. Effetti: xp 40, rapporto: Nessa Tagliacorda +1

BARK
- Il Cordaio Impiccato · entra in combattimento · «Scusatemi.»
- Il Cordaio Impiccato · prima fase, colpo di cappio · «Non c'era altro modo.»
- Il Cordaio Impiccato · prima fase, colpo andato a vuoto · «Il nodo è storto. Il nodo è storto.»
- Il Cordaio Impiccato · seconda fase, a metà vita, i cadaveri si staccano · «Non c'era... non c'era...»
- Il Cordaio Impiccato · morte · «Uno, due, tre. Sette.»

AMBIENTE
- Nel punto in cui il Cordaio è appeso, il cuoio del cappio ha il segno di una mano: un'impronta unta di grasso, di quelle fatte da chi stringe forte.

REGIA
- Fase uno: il Cordaio scende e risale lungo il cavo. Fase due: si staccano i cadaveri e cadono sulla piattaforma. Tre colpi lenti e uno breve dello scricchiolio come base del combattimento. Silenzio di un respiro alla morte.

LOG
- Scoperto: il Cordaio ripete l'ultima frase di Bruno e smette di attaccare quando Nessa conta i nodi.
- Personaggi: il Cordaio Impiccato, Nessa Tagliacorda.
- Segni: nessuno.
- Aperto: chi ha annodato il settimo nodo.

### SCENA c02_dopo — Il settimo nodo
Immagine: lumite
Testo: Il Cordaio cade e resta appeso a un solo filo. Sul collo, ai sei nodi di prima se ne è aggiunto uno nuovo, fatto bene: il settimo. Dietro i denti c'è un frammento di lumite con una riga incisa. «Scusatemi. Non c'era altro modo.» Il corpo è già verde fino al ginocchio. Cresce mentre lo guardate.

SCELTE
1. Prendete il frammento → c02_risalita
   Riuscita: È caldo come una gola. Dentro la lumite si muove qualcosa, piccolo, a ritmo di respiro. Effetti: lumite 30, eco +1, xp 15, +segno: cordaio_frammento
2. Date fuoco al corpo → c02_risalita
   Riuscita: Brucia a lungo, senza fumo. La lumite scoppietta come ossa. Più in basso, qualcosa risponde con un rumore di campana. Effetti: xp 15, +segno: cordaio_bruciato
3. Lasciate che Nessa prenda il frammento → c02_risalita
   Riuscita: Nessa taglia il nodo e prende il frammento prima che qualcuno lo chieda. «È suo» dice, o «è mio». Lo infila nella tasca dove ne ha già un altro. Effetti: xp 20, rapporto: Nessa Tagliacorda +1, +segno: cordaio_frammento

AMBIENTE
- La riga incisa sul frammento è una sola parola, a rovescio: guardandola dal basso si legge «scusa».

REGIA
- Silenzio prima del fuoco. Un fruscio di lumite che cresce, come di un tessuto che si strappa piano.

LOG
- Scoperto: dietro i denti del Cordaio c'è un frammento di lumite che si muove a ritmo di respiro.
- Personaggi: Nessa Tagliacorda.
- Segni: +cordaio_frammento oppure +cordaio_bruciato.
- Aperto: cosa dirà il frammento, o chi lo cercherà se bruciato.

### SCENA c02_risalita — La luce di fuori
Immagine: pozzo
Testo: In superficie piove. Dalla piattaforma del Taglio calano due condannati, un uomo e una ragazza. Nessuno li ferma. Il banditore legge i loro nomi una seconda volta, a voce piena, quando sono già lontani. Sulla parete della Gola la lumite brilla appena di più. Il boia vi saluta con la mano pulita.

SCELTE
1. Guardate la caduta fino in fondo → fine_capitolo
   Prova: MEN 12
   Riuscita: Cadono quaranta secondi. La parete li accoglie, e per un attimo il verde si fa più denso. Effetti: xp 20, eco +1
   Fallimento: Distogliete lo sguardo. Non ricordate il rumore, solo la luce. Effetti: xp 10
2. Voltate le spalle e salite → fine_capitolo
   Riuscita: Dietro di voi il boia fischietta. Il fischio si ferma a metà. Effetti: xp 10
3. Prendete Nessa per il braccio → fine_capitolo
   Riuscita: Nessa non conta. Si lascia portare via, con gli occhi sulla piattaforma e la destra in tasca. Effetti: xp 15, rapporto: Nessa Tagliacorda +1

AMBIENTE
- Un secchio di gusci di noce è rovesciato sul tavolato: la folla ha lasciato il sedimento della sua giornata.

REGIA
- Pioggia sul tavolato. Il rumore di due corpi che sfiorano la parete e la luce che aumenta: un'unica nota alta, poi niente.

LOG
- Scoperto: il banditore ripete i nomi dei caduti quando sono già lontani; la lumite sulla parete si addensa.
- Personaggi: Nessa Tagliacorda, il boia, il banditore.
- Segni: nessuno.
- Aperto: perché leggono il nome due volte.

## Versione B (scaletta)
Stessa tappa, con una taverna diversa e un Cordaio diverso nel modo ma uguale nello scopo.
- La taverna è il «Nodo Doppio», sull'acqua: un galleggiante ancorato sotto il ponte dei barili. I segni di C01 si leggono nella persona che serve il vino (la ragazzina muta, o il vecchio Nardo, o nessuno e due candele).
- Nessa chiede di scendere sul pontile di recupero, non al tavolo: si offre di portare il cavo di sicurezza. Stesso rapporto e stesse dichiarazioni.
- Il ponte è una passerella di tavole sopra il gorgo; la gabbia è una nassa da pesca con un uomo dentro. La scelta che costa: la nassa si libera solo con una corda tenuta da una mano. `ladro_liberato` e `c02_nessa_dita` come in A.
- I cordai appesi sono sagome di cera sulle gru dismesse; il Cordaio è un impiccato che pende da una gru, e ripete «Scusatemi. Non c'era altro modo» con il rumore di una puleggia.
- Il boss si combatte in cima alla gru, con la squadra che deve sbilanciare il contrappeso. Equivalente: si può far contare i nodi a Nessa.
- Il frammento è nella tasca del Cordaio, avvolto in un nodo. Si può prendere o bruciare insieme al cappio.

## Versione C (scaletta)
Stessa tappa, in un'altra ora: la taverna di notte, quando si appendono i moschettoni dei morti del giorno.
- La taverna si chiama «Il Moschettone Giusto». Un coro di minatori canta i nomi dei morti del giorno. I segni di C01 si leggono nel numero dei moschettoni appesi stamattina: due, uno, nessuno, due uguali.
- Nessa si unisce quando i giocatori sono già alla porta: li ferma con il cavo teso a mezz'aria, come un confine.
- La gabbia sta sulla corda stessa, con una carrucola: il ladro dondola sopra il vuoto. La scelta che costa è la stessa: una corda, una mano.
- I cordai appesi sono veri cordai che hanno scelto di morire lì, in fila, ciascuno con il proprio nodo. Il Cordaio è l'ultimo della fila, non il primo.
- Il boss si risolve anche senza uccidere: se Nessa conta e voi tagliate il nodo, il Cordaio si ferma. Il frammento resta tra i denti.
- Chiusura con la luce di fuori: il banditore, a mezzogiorno, legge i nomi dei condannati del giorno prima.

## Da collegare
- `ladro_liberato`: letto in C14 (messaggio nel Ribasso) e C18.
- `cordaio_frammento` e `cordaio_bruciato`: letti in C17 (nel Kaiadas il frammento parla con la voce di Bruno; se bruciato, il nome manca).
- `c02_nessa_dita`: letto in [[C04 Il Tessitore di Volti]] (c04_sali).
- I segni di C01 (`c01_ghita_salva`, `c01_ragazzo_salvo`, `c01_fila_intera`, `c01_fila_muta`, `c01_corda_detta`, `c01_corda_taciuta`) sono letti qui. Le quattro scene `c02_scampato_*` sono alternative: il motore deve aprire quella la cui Condizione è vera (c02_taverna punta alla prima per convenzione).
- Il ladro non dice il proprio nome (come da nota). Il fischio d'osso (oggetto Fischio del ladro) è nuovo: da citare in C14 se serve.
- Nino (ragazzo scampato) ha nome scelto per non collidere con Tobia Potatore.
- Indizi per la [[La Notte della Bocca]], solo Nessa è presente in C02: il gesto di saluto del culto davanti al Mondatore (c02_taverna), la mano in tasca e la cosa bianca portata all'orecchio (c02_veglia), la targhetta in bianco, il frammento infilato nella tasca dove ne ha già un altro (c02_dopo).
- Il ritmo di tre battute lente e una breve ricompare nello scricchiolio della carrucola (c02_voce): è il ritmo del canto del culto di C01.
- Minori nuovi: il barista di Cappio Basso, Ghita e Nino (da aggiungere a Personaggi minori solo se il revisore vuole destini).
