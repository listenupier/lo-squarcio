---
tipo: capitolo
id: c01
titolo: La corda tagliata
strato: "[[01 La Calata]]"
movimento: I
atto: I
versioni: [A, B, C]
personaggi: [Gnese Cima, Adelasia Cassone, Diacono Cerafredda, Madre Bonadonna del Sale, Vescovo Gaudenzio]
segni_creati: [moschettone_preso, c01_ghita_salva, c01_ragazzo_salvo, c01_fila_intera, c01_fila_muta, c01_te_bevuto, c01_corda_detta, c01_corda_taciuta]
segni_letti: [moschettone_preso]
stato: bozza
---
# C01 La corda tagliata

**Sinossi.** Sul tavolato del Taglio, tra una folla che mangia noci e un culto che canta, una scheggia di lumite con i vostri nomi ferma la leva. Prima di risalire dal [[Reggimento di Orlo]] scendete a guardare la corda maestra: qualcuno l'ha recisa, e vi ha lasciato il moschettone. Chi ha pagato il vostro posto sul tavolato non lo scoprite subito.

## Struttura
- **APERTURA**: c01_taglio
- **CHIAVE 1**: c01_baracche (dopo la 2ª stanza)
- **CHIAVE 2**: c01_corda_netta (dopo la 4ª stanza)
- **BOSS**: nessuno
- **CHIUSURA**: c01_consiglio

Scene di raccordo e di bivio: c01_culto_cerafredda, c01_culto_livia, c01_culto_gaudenzio (alternative: ne vale una sola, secondo il sorteggio `capo_culto`), c01_scheggia, c01_fila (la scelta che costa), c01_minatore, c01_calata (prova di squadra), c01_veglia (intimità), c01_nodo, c01_te.

## Collegamenti
- Viene da: niente. È l'inizio della campagna.
- Porta a: `moschettone_preso` pesa nel Kaiadas e davanti all'[[L'Appello]] (C18); i segni `c01_*` pesano subito, in [[C02 Il Cordaio Impiccato]] (Cappio Basso e Gnese); `c01_te_bevuto` viene letto in [[C03 Gravità storta]] (Zanetta).
- Colpe ([[Canone]] §7): emergono nella lettura del banditore (c01_taglio), nel nome piccolo accanto ai vostri sulla scheggia (c01_scheggia) e nelle parole di Adelasia (c01_te), senza mai nominare un personaggio giocante.

## Versione A (completa)

### SCENA c01_taglio — Il Taglio
Immagine: pozzo
Testo: Il tavolato è bagnato e scivola. Sotto gli stivali il vuoto respira aria calda che sa di rame. Siete legati in fila, polsi dietro la schiena, con altri due condannati: una donna e un ragazzo. Il banditore legge le colpe a una folla che sgranocchia noci. Il boia si asciuga le mani sul grembiule e guarda la leva.
Varianti:
- Piove di traverso sul tavolato. Siete legati in fila, polsi dietro la schiena, con altri due condannati: una donna e un ragazzo. Sotto di voi il vuoto respira aria calda che sa di rame. Il banditore legge le colpe a una folla di ombrelli che sgranocchia noci. Il boia aspetta che la pioggia gli porti via il sudore dalla fronte, poi guarda la leva.
- All'alba il tavolato è coperto di gusci. Siete legati in fila, polsi dietro la schiena, con altri due condannati: una donna e un ragazzo. Il vuoto sotto di voi respira aria calda che sa di rame. Il banditore legge le colpe a una folla che fa colazione. Il boia mastica una mela e guarda la leva.

DIALOGO
- Il banditore (a voce da mercato, senza alzare gli occhi dal foglio): «Per un fratello lasciato sott'acqua. Per un compagno di cava venduto per un debito. Per il fuoco del Fondaco e per la famiglia che dormiva sopra.»
- Il banditore: «Per un padre. Per una corda tagliata. Per una vicina denunciata e poi bruciata. Per un bambino morto dopo una cura sbagliata.»
- Il banditore: «Per una guardia disertata e un villaggio aperto ai Brulli. Per un uomo ucciso nel sonno, per la lumite che aveva addosso. Per un nome rubato a un morto. Per un pozzo avvelenato: sei morti.»
- Il banditore (una pausa, la penna in aria): «E uno per niente. Condannato al posto di un nobile, con il suo nome addosso.»
- Ghita (senza voltarsi): «Guardate in basso solo se dovete. Io ho guardato una volta.»
- Nino (la voce che si rompe): «Per un sacco di noci. Le stesse, guardate.»

SCELTE
1. Implorate il boia di aspettare → c01_culto_cerafredda
   Prova: MEN 10
   Riuscita: Il boia sbuffa e conta fino a dieci, piano, per il gusto. Vi regala un respiro. Effetti: xp 10
   Fallimento: Il boia vi sputa sugli stivali. Il gomito vi trova le costole: «Piangete a metà strada.» Effetti: vita -2
2. Guardate la folla in faccia → c01_culto_cerafredda
   Riuscita: Nessuno distoglie lo sguardo. Una donna smette di masticare, e la sua faccia resta nella memoria. Effetti: xp 10
3. Sciogliete il nodo coi denti → c01_culto_cerafredda
   Requisito: classe scorticatore
   Prova: AGI 11
   Riuscita: Il nodo cede. Tenete la corda in pugno, pronti a colpire. Effetti: xp 15
   Fallimento: Il boia vi vede e vi stringe il nodo fino al sangue. Effetti: vita -2
4. Dite il vostro nome al ragazzo → c01_culto_cerafredda
   Riuscita: «Nino» dice lui, anche se non l'avete chiesto. Ha sedici anni e il labbro già tagliato dai denti. Effetti: xp 10

AMBIENTE
- Sotto il tavolato, appese a ganci, ci sono corde senza nodo: il Taglio non le usa mai, ma le tiene in mostra.

REGIA
- Rumore di noci schiacciate tra i denti, a ondate. Silenzio brevissimo quando il banditore dice l'ultima colpa. Il motore apre la scena c01_culto_* la cui Condizione sul sorteggio `capo_culto` è vera.

LOG
- Scoperto: il Taglio butta i condannati nel vuoto; le colpe si leggono in piazza, in ordine, davanti a chi mangia.
- Personaggi: Ghita e Nino, legati con voi.
- Segni: nessuno.
- Aperto: chi sta guidando il canto in mezzo alla folla.

### SCENA c01_culto_cerafredda — La cera
Immagine: lanterna
Condizione: ?sorteggio: capo_culto=cerafredda
Testo: Dalla folla esce un uomo alto, imbiancato, con le mani guantate di cera indurita. La tonaca è bianco sporco, con una goccia rossa sul petto. Passa lungo la fila con una candela e a ogni condannato lascia cadere una goccia sul labbro, poi legge il nome da una tavoletta. Dietro di lui i [[Mondatori]] spargono sale sul tavolato. La folla canta piano: tre battute lente e una breve.

DIALOGO
- [[Diacono Cerafredda]] (basso, uniforme, senza guardare nessuno in faccia): «Voi darete il nome. Non è una richiesta: è una descrizione.»
- [[Diacono Cerafredda]] (alla goccia che si indurisce): «La cera non fa male. Fa silenzio.»

SCELTE
1. Lasciate cadere la goccia → c01_scheggia
   Riuscita: Brucia un attimo e poi è fredda. Sul labbro resta un bottone liscio. Il diacono annuisce, come a un conto che torna. Effetti: eco +1
2. Sputate la cera → c01_scheggia
   Riuscita: La goccia cade sul tavolato. Il diacono la guarda, poi guarda voi. «Anche questo si tiene.» Un Mondatore la raccoglie con un cucchiaio. Effetti: xp 10
3. Chiedete cosa fa dei nomi → c01_scheggia
   Prova: MEN 12
   Riuscita: «Li teniamo» dice. «Un nome fermo dentro il corpo non si perde. Vi stupireste di quanto pesa.» Sulla tavoletta ogni riga ha una crocetta, e un segno di cera accanto. Effetti: xp 15
   Fallimento: Non risponde. La cera nell'orecchio vi fa un silenzio di cantina, e resta per ore. Effetti: eco +1
4. Leggete la tavoletta da lumitaro → c01_scheggia
   Requisito: classe lumitaro
   Riuscita: Nomi in colonna. Accanto a molti una crocetta e una data: ieri, l'altro ieri. Gli ultimi tre non sono ancora barrati. Effetti: xp 20

AMBIENTE
- I Mondatori si portano due dita alle labbra a ogni battuta lenta, tutti insieme, senza guardarsi.

REGIA
- Il canto cresce di mezzo tono a ogni crocetta. Pausa quando il diacono si china verso Nino. Questa scena e le sue due gemelle (livia, gaudenzio) sono alternative: tutte portano a c01_scheggia.

LOG
- Scoperto: il capo del culto al Taglio è Cerafredda: cera sulle labbra, i nomi letti da una tavoletta.
- Personaggi: Diacono Cerafredda, Mondatori.
- Segni: nessuno.
- Aperto: perché il culto conta i nomi che cadono.

### SCENA c01_culto_livia — Il sale sulle labbra
Immagine: lanterna
Condizione: ?sorteggio: capo_culto=livia
Testo: Una donna tarchiata, in un saio chiaro macchiato di sale, sale sul tavolato con un secchio. Le mani sono screpolate. A ogni battito di ciglia dagli occhi le cade una polvere bianca. Prende il sale a manciate e lo strofina sulle labbra dei condannati, piano, come si lava un bambino. I [[Mondatori]] cantano a bocca chiusa: tre battute lente e una breve. Il sale brucia nei tagli.

DIALOGO
- [[Madre Bonadonna del Sale]] (a bassa voce, strofinando): «Il sale lava, figli. Il fuoco asciuga. Vi siete lavati?»
- [[Madre Bonadonna del Sale]] (a Nino, non a voi): «Che il sale ti sia lieve, figlio. Che non ti si sciolga in bocca troppo presto.»

SCELTE
1. Lasciate che vi tocchi → c01_scheggia
   Riuscita: Le dita sono ruvide e calde. Il sale vi entra nei tagli e tra i denti. «Brava gente.» Vi infila in tasca un sacchetto di sale. Effetti: vita -1, xp 10
2. Voltate la faccia → c01_scheggia
   Riuscita: Un Mondatore vi gira il mento con due dita. Bonadonna sorride, ancora paziente: il sale lo riceverete lo stesso. Effetti: vita -2
3. Mordetele la mano → c01_scheggia
   Riuscita: Le prendete un dito fino all'osso. Bonadonna non grida: guarda la mano, poi voi. «Questo lo segno, figlio.» Il Mondatore vi rompe due denti con il manico. Effetti: vita -3, xp 10
4. Dite che il sale lo conoscete → c01_scheggia
   Requisito: razza camalli
   Riuscita: «Lo so, figlio. Quelli dei moli sono gli unici a non piangere sopra.» Vi lascia più sale di tutti. Effetti: xp 15

AMBIENTE
- I Mondatori si portano due dita alle labbra a ogni battuta lenta, tutti insieme, senza guardarsi.

REGIA
- Sibilo del sale nel secchio. La voce di Bonadonna non sale mai sopra il sussurro, e non dà ordini: augura. Alternativa di c01_culto_cerafredda e c01_culto_gaudenzio: porta a c01_scheggia.

LOG
- Scoperto: il capo del culto al Taglio è Bonadonna: sale sulle labbra dei condannati, sacchetti di sale ai graziati.
- Personaggi: Madre Bonadonna del Sale, Mondatori.
- Segni: nessuno.
- Aperto: perché il sale deve conservare il nome.

### SCENA c01_culto_gaudenzio — Il pulpito
Immagine: lanterna
Condizione: ?sorteggio: capo_culto=gaudenzio
Testo: Su un carro-pulpito sopra la folla, un uomo pingue dal viso rosso, in tonaca ricamata d'oro, predica con una voce calda che riempie la piazza. La folla ripete ogni sua frase, su un ritmo di tre battute lente e una breve. Da una mano tesa accetta una noce e la lascia cadere. Con l'altra indica voi, uno a uno, e restituisce a ognuno la propria colpa con una gioia da banchetto.

DIALOGO
- [[Vescovo Gaudenzio]] (a pieni polmoni, sorridendo prima di parlare): «Figliuoli, chi ha fame ha ragione! La Gola ha fame, e voi avete pane. Fate i conti!»
- La folla: «I conti! I conti!»
- [[Vescovo Gaudenzio]] (abbassando la voce, per voi soli): «Io non condanno. Io rendo grazie. Voi chinate il capo: è la stessa cosa, vista di lato.»

SCELTE
1. Sostenete il suo sguardo → c01_scheggia
   Prova: MEN 11
   Riuscita: Non abbassate gli occhi. Gaudenzio inclina la testa, come davanti a un cavallo da comprare. Effetti: xp 15
   Fallimento: «Chinate il capo!» Un Mondatore lo fa per voi, con il pugno. Effetti: vita -2
2. Chinate il capo → c01_scheggia
   Riuscita: La folla ride, il pulpito scricchiola. Un guscio vi cade nel colletto e ci resta. Effetti: xp 10
3. Gridate voi la vostra colpa → c01_scheggia
   Riuscita: Per un momento la folla tace, delusa: non c'è gusto a condannare chi si è già condannato da solo. Effetti: xp 20, eco -1
4. Chiedete acqua per Nino → c01_scheggia
   Requisito: classe cerusico
   Riuscita: Un Mondatore sbuffa e porta una ciotola. Nino beve e ne sputa metà: è salata. Effetti: xp 10

AMBIENTE
- I [[Mondatori]] ai piedi del carro si portano due dita alle labbra a ogni battuta lenta, tutti insieme, senza guardarsi.

REGIA
- Voce del vescovo calda e a tutto volume, poi un sussurro improvviso, vicinissimo. Alternativa di c01_culto_cerafredda e c01_culto_livia: porta a c01_scheggia.

LOG
- Scoperto: il capo del culto al Taglio è Gaudenzio: predica dal carro, la folla ripete.
- Personaggi: Vescovo Gaudenzio, Mondatori.
- Segni: nessuno.
- Aperto: cosa intende per «fare i conti».

### SCENA c01_scheggia — La scheggia
Immagine: lumite
Testo: Un cavaliere del [[Reggimento di Orlo]] sfonda la folla con un panno di velluto tra le mani. Sul velluto c'è una scheggia di lumite lunga come un dito. Dentro, incisi a freddo, leggete i vostri nomi, uno sotto l'altro. Accanto a ciascuno, più piccolo, un altro nome. Il boia toglie la mano dalla leva. Nella folla qualcuno smette di masticare.

DIALOGO
- Il cavaliere (affannato, a voi, non al boia): «Questi nomi. Sciogliete quelli che leggo. Il Consiglio li vuole interi.»
- Il cavaliere (a mezza voce): «Era nel secchio dei minatori, in cima al mucchio, stamattina. Nessuno l'ha messa lì. Non chiedetemi altro.»

SCELTE
1. Leggete il nome accanto al vostro → c01_fila
   Prova: MEN 11
   Riuscita: Non è un estraneo. È un nome che avete detto ogni notte, o evitato ogni notte, o sentito gridare. Nessuno lo ripete ad alta voce. Effetti: xp 15
   Fallimento: Le lettere sono più calde di voi. Uno dei nomi non è il vostro, e lo dite lo stesso. Effetti: eco +1
2. Chiedete chi l'ha portata → c01_fila
   Riuscita: «Nessuno» dice il cavaliere. «Il Consiglio ha mandato me a prendere voi, non a capire perché.» Effetti: xp 10
3. Esaminate la scheggia da lumitaro → c01_fila
   Requisito: classe lumitaro
   Prova: MEN 12
   Riuscita: Non è lavoro d'incisore. La lumite è cresciuta intorno alle lettere, come intorno a un osso. Effetti: xp 20, lumite 15
   Fallimento: Fissate le lettere troppo a lungo. Si muovono. Effetti: eco +1

AMBIENTE
- Sul velluto, accanto alla scheggia, c'è la macchia di un dito: qualcuno l'ha tenuta in mano senza guanto.

REGIA
- Il canto della folla si ferma a metà battuta. Tutto il rumore che resta è il vento nel vuoto.

LOG
- Scoperto: sulla scheggia ci sono i vostri nomi e, accanto a ciascuno, il nome di un morto che vi riguarda.
- Personaggi: cavaliere del Consiglio.
- Segni: nessuno.
- Aperto: chi ha messo la scheggia nel secchio.

### SCENA c01_fila — Il Taglio non salta
Immagine: pozzo
Testo: Il cavaliere taglia i vostri legacci. Restano tese due corde: quella della donna e quella del ragazzo. Il boia guarda il capo del culto, che guarda in basso. «Il Taglio non salta» dice il cavaliere, piano. «Il Consiglio non ha chiesto che voi. Ma una leva, quando la mano è sopra, si tira.» Il ragazzo vi cerca gli occhi.

DIALOGO
- Il cavaliere (senza guardare nessuno): «Uno solo, sulla vostra parola. L'altro resta qui.»
- Nino (la voce rotta): «Io le noci le ho solo rubate. Io non...»
- Ghita (la schiena dritta): «Il ragazzo non ha detto niente di sbagliato. Io sì. L'ho detto in piazza.»

SCELTE
1. Chiedete la grazia per Ghita → c01_baracche
   Riuscita: Il cavaliere fa un cenno. Il ragazzo cade in quaranta secondi di silenzio. Ghita non lo guarda: guarda voi, per tutto il tempo. Effetti: eco +1, +segno: c01_ghita_salva
2. Chiedete la grazia per Nino → c01_baracche
   Riuscita: Il boia tira. La donna non grida. Nino urla per tutta la caduta un nome che non è il suo: è quello di sua madre. Effetti: eco +1, +segno: c01_ragazzo_salvo
3. Tentate di salvarli entrambi → c01_baracche
   Prova: MEN 15
   Riuscita: Il cavaliere cede per stanchezza. Il capo del culto no. «Il debito resta» dice, e vi tocca il petto con un dito. Pagate con lumite per il cavaliere. Effetti: lumite -50, xp 25, +segno: c01_fila_intera
   Fallimento: Il cavaliere perde la pazienza e fa un cenno solo. Il boia tira per tutti e due. Effetti: eco +1, +segno: c01_fila_muta
4. Tacete → c01_baracche
   Riuscita: Nessuno dei due viene scelto, quindi vengono presi entrambi. Il boia tira una volta, due. Le corde si tendono, poi niente. Effetti: eco +2, +segno: c01_fila_muta

AMBIENTE
- Il ragazzo ha ancora una noce in tasca. La sente battere contro la coscia a ogni respiro.

REGIA
- Pausa lunga prima della leva. Il rumore delle noci nella folla si ferma. Dopo la caduta, nessuno riprende a masticare per qualche secondo.

LOG
- Scoperto: il Consiglio libera chi è sulla scheggia; il Taglio, però, deve tirare la leva per qualcuno.
- Personaggi: Ghita, Nino, il cavaliere, il boia.
- Segni: +c01_ghita_salva oppure +c01_ragazzo_salvo oppure +c01_fila_intera oppure +c01_fila_muta.
- Aperto: dove finisce chi viene scampato.

### SCENA c01_baracche — Le baracche
Immagine: corda
Testo: Le baracche dei minatori pendono dalle carrucole come nidi. Un ragazzo vi indica il passaggio per due monete di lumite. Dietro di lui una donna cuce un uomo: il braccio gonfio e, sotto la pelle verde, qualcosa che luccica. «Cresce da stamattina» dice, senza alzare gli occhi dall'ago. Dal basso sale un ticchettio regolare, come di unghie su vetro.

SCELTE
1. Guardate il braccio da vicino → c01_minatore
   Prova: MEN 11
   Riuscita: La lumite è dentro le vene. Segue il sangue, come un filo segue l'ago. Effetti: xp 15
   Fallimento: Dentro il cristallo c'è una faccia, grande come un'unghia. Vi guarda. Effetti: eco +1
2. Pagate il ragazzo, tirate dritto → c01_minatore
   Riuscita: Il ragazzo sparisce con le monete. La donna recide il filo coi denti. Effetti: lumite -10
3. Tagliate via la parte malata → c01_minatore
   Requisito: classe cerusico
   Prova: MEN 11
   Riuscita: Il cristallo esce con un suono di vetro. L'uomo sviene, ma respira. Effetti: xp 25, lumite 15
   Fallimento: La lama scivola. L'uomo urla finché non smette. La donna non vi ringrazia. Effetti: eco +1

AMBIENTE
- Appeso alla trave, tra i panni, c'è un paio di scarpe di bambino con la suola nuova.

REGIA
- Il ticchettio sotto il rumore del vento. Si ferma quando qualcuno parla, poi riprende.

LOG
- Scoperto: la lumite cresce nei vivi dei minatori; le baracche vivono con un ticchettio nelle pareti.
- Personaggi: una cucitrice, un minatore malato.
- Segni: nessuno.
- Aperto: quanto in fretta cresce.

### SCENA c01_minatore — Tre figli
Immagine: lumite
Testo: Il minatore apre gli occhi. Il braccio è lumite fino alla spalla e il cristallo sale verso la gola con un ticchettio. «Tagliatemelo» dice. «Prima che arrivi alla bocca. Ho tre figli.» La donna vi porge una sega da macellaio. Sulla lama c'è ancora il grasso di ieri.

SCELTE
1. Segategli il braccio → c01_calata
   Prova: FOR 11
   Riuscita: Osso e cristallo, venti colpi. Vive. La donna vi bacia la mano sporca. Effetti: xp 20, lumite 10
   Fallimento: Il cristallo vi apre i palmi. Il braccio cede a pezzi. L'uomo non si sveglia più. Effetti: vita -3
2. Date il tonico e andate via → c01_calata
   Riuscita: Beve, ringrazia. Il ticchettio continua. Lo sentite fino alla scala. Effetti: eco +1
3. Risparmiategli l'attesa → c01_calata
   Requisito: razza camalli
   Riuscita: Un colpo solo. La donna gira la faccia al muro, poi vi ringrazia a mezza voce. Effetti: xp 15, eco +1

AMBIENTE
- Sul tavolo, accanto al tonico, tre cucchiai di legno di tre misure.

REGIA
- Il ticchettio sale di tono quando si parla della gola. Silenzio dopo la scelta, senza musica.

LOG
- Scoperto: il cristallo uccide risalendo; chi lo ha addosso chiede di essere tagliato.
- Personaggi: minatore, cucitrice.
- Segni: nessuno.
- Aperto: nessuno.

### SCENA c01_calata — La scala di servizio
Immagine: corda
Testo: La scala di servizio scende lungo la parete del pozzo, appesa a ganci arrugginiti. Ogni quattro pioli ne manca uno. Il vento sale caldo e vi gonfia i vestiti. Sotto, la corda maestra luccica di umidità. In cima, la carrucola del montacarichi comincia a gemere: qualcuno ha deciso di aiutarvi a scendere più in fretta.

SCELTE
1. Scendete in catena, mano nella mano → c01_veglia
   Prova: SQUADRA AGI 30
   Riuscita: Il piolo mancante lo prendete in tre. Nessuno cade, nessuno lo dice. Effetti: xp 20
   Fallimento: Un gancio cede. Cadete per quattro metri di corda altrui e di ginocchia. Effetti: vita -3
2. Calate prima i più pesanti → c01_veglia
   Prova: SQUADRA FOR 30
   Riuscita: Chi pesa di più regge la scala, chi pesa meno passa. La scala geme ma tiene. Effetti: xp 20
   Fallimento: La scala si piega a metà. Un piolo vi si pianta nelle costole. Effetti: vita -3
3. Legate una sagola di sicurezza → c01_veglia
   Requisito: classe cordaio
   Riuscita: Un nodo di recupero ogni cinque pioli. Il nodo tiene meglio di quanto la scala meriti. Effetti: xp 15

AMBIENTE
- Su un piolo, un nome inciso con la punta di un coltello, e la data di ieri.

REGIA
- Il cigolio della carrucola sopra di voi accelera quando mancano pochi metri. Poi si ferma, tutto insieme.

LOG
- Scoperto: la discesa al pozzo è una scala appesa; sopra, qualcuno ha fretta di vedervi sparire.
- Personaggi: nessuno.
- Segni: nessuno.
- Aperto: chi ha messo in moto il montacarichi.

### SCENA c01_veglia — La cengia
Immagine: fuoco
Testo: Sul fondo, una cengia asciutta. Accendete il fornello a sego e dividete il pane che il Consiglio vi ha dato per ridere: duro come suola. Nessuno nomina la scheggia. Qualcuno spezza il pane in parti uguali, qualcuno lo conta. Sopra di voi la corda maestra dondola senza vento. Il caldo sa di rame e di frutta lasciata troppo tempo nel sacco.

SCELTE
1. Dividete il pane in parti uguali → c01_corda_netta
   Riuscita: Un pezzo a testa, e uno in più messo da parte senza dire per chi. Nessuno lo prende. Effetti: vita +4
2. Dite a un compagno la vostra colpa → c01_corda_netta
   Riuscita: Due parole, non di più. Qualcuno sputa nel fuoco. Qualcuno apre la bocca e la richiude. Un compagno vi passa il pane senza guardarvi. Effetti: eco -1
3. Fate la prima guardia da soli → c01_corda_netta
   Riuscita: Ascoltate la parete: ticchetta, a ritmo di respiro, come lumite che cresce. Non svegliate nessuno. Effetti: xp 15

AMBIENTE
- Qualcuno ha lasciato sulla cengia un fiasco vuoto e una lettera in cui c'è scritto soltanto «scusa».

REGIA
- Il fornello sibila. Lasciate una pausa lunga prima di girare la carta: è il momento in cui parlano gli altri, non voi.

LOG
- Scoperto: sul fondo il caldo sa di frutta; la parete ticchetta.
- Personaggi: i compagni di discesa.
- Segni: nessuno.
- Aperto: nessuno.

### SCENA c01_corda_netta — Il taglio netto
Immagine: corda
Testo: Sul fondo del pozzo la corda maestra pende da un anello e finisce di colpo. Non è sfilacciata: è recisa con un solo colpo di lama, e il capo è nero di sangue secco. Sul muschio c'è il moschettone, con due lettere incise sull'occhiello: B. T. L'impugnatura è tiepida, anche se il sangue sopra è vecchio di anni.

SCELTE
1. Esaminate il taglio → c01_nodo
   Prova: MEN 11
   Riuscita: Un solo colpo, netto, tirato verso chi tagliava. Chi ha tagliato non era in preda al panico: era sicuro. Effetti: xp 20
   Fallimento: Fissate il nero finché non vi pare che respiri. Effetti: eco +1
2. Raccogliete il moschettone → c01_nodo
   Riuscita: Pesa più del dovuto. Nell'occhiello c'è un capello grigio, attorcigliato. Effetti: lumite 10, oggetto: Moschettone della corda maestra (raro), +segno: moschettone_preso
3. Seguite l'angolo del taglio → c01_nodo
   Requisito: classe cordaio
   Prova: AGI 12
   Riuscita: Tagliata dal basso verso l'alto. Chi ha tagliato era sotto, e stava risalendo. Effetti: xp 25
   Fallimento: Il muschio cede. Scivolate sulla roccia viva. Effetti: vita -2
4. Lasciate tutto com'è → c01_nodo
   Riuscita: Non toccate niente. Il moschettone dondola appena quando vi allontanate, come se qualcuno l'avesse appena lasciato. Effetti: xp 10

AMBIENTE
- Il muschio, intorno al moschettone, è stato schiacciato da un ginocchio e si è rialzato a metà.

REGIA
- Pausa. Niente musica. Si sente solo la corda che dondola contro l'anello, un colpo ogni tanto, senza ritmo.

LOG
- Scoperto: la corda maestra è stata recisa con un colpo sicuro; il moschettone porta le iniziali B. T. ed è caldo.
- Personaggi: nessuno.
- Segni: +moschettone_preso se lo prendete.
- Aperto: chi ha tagliato, e perché lo ha lasciato lì.

### SCENA c01_nodo — Il settimo nodo
Immagine: corda
Testo: Alla stazione delle carrucole una ragazza in divisa dell'[[Ordine della Corda]] passa le dita su un cavo, nodo dopo nodo. «Uno, due, tre.» Si ferma al sesto. Ha la voce piatta di chi la tiene ferma con le mani. Quando vi sente arrivare chiude la destra dentro la tasca, e non per il freddo.
Varianti:
- Alla stazione delle carrucole una ragazza in divisa dell'[[Ordine della Corda]] pesa un cavo sul palmo, poi lo srotola e lo conta, nodo dopo nodo. «Uno, due, tre.» Si ferma al sesto. Ha la voce piatta di chi la tiene ferma con le mani. Quando vi sente arrivare porta la destra in tasca, e non per il freddo.

DIALOGO
- [[Gnese Cima]] (senza voltarsi): «Questa corda l'ha annodata mio padre. Il settimo nodo non c'è.»
- [[Gnese Cima]] (contando di nuovo, più piano): «Sette, otto. Li ho contati tutti i giorni, da quando è sceso.»

SCELTE
1. Chiedetele chi è suo padre → c01_te
   Riuscita: «Giobatta. Giobatta Cima. Dieci anni fa. Tagliò la corda con undici persone appese sotto.» Le trema il labbro, solo quello. Effetti: xp 10, rapporto: Gnese Cima +1
2. Ditele di non toccare nulla → c01_te
   Riuscita: «Contare non è toccare.» Riprende: «Sette, otto.» Non vi guarda più. Effetti: rapporto: Gnese Cima -1
3. Mostratele il nodo dell'Ordine → c01_te
   Requisito: classe cordaio
   Riuscita: Lei risponde con il nodo di recupero. Parlate la stessa lingua di cavo, e nessuno dei due lo dice. Effetti: xp 15, rapporto: Gnese Cima +1
4. Lasciatele tenere il moschettone → c01_te
   Requisito: ?segno: moschettone_preso
   Riuscita: Lo prende con due dita, come si prende una cosa che morde. Lo stringe finché la mano non diventa bianca. Poi ve lo rende, senza una parola. Effetti: rapporto: Gnese Cima +1
5. Chiedetele cosa tiene in tasca → c01_te
   Prova: MEN 12
   Riuscita: «Il cavo di scorta» dice. Ma un cavo non tintinna contro una fibbia, e dalla tasca viene un suono sottile, di vetro. Effetti: xp 15
   Fallimento: «Fatti i fatti tuoi.» Si volta dall'altra parte. Effetti: rapporto: Gnese Cima -1

AMBIENTE
- Sul cavo, sopra il sesto nodo, c'è un segno di coltello: un taglio piccolo, fatto da chi voleva solo ricordare dove.

REGIA
- Il rumore dei nodi che scorrono tra le dita. Silenzio, quando Gnese si ferma.

LOG
- Scoperto: la ragazza dell'Ordine è figlia di Giobatta Cima, la guida che tagliò la corda con undici persone appese sotto. Nasconde qualcosa che tintinna.
- Personaggi: Gnese Cima.
- Segni: ?moschettone_preso (Gnese lo tiene in mano un momento).
- Aperto: cosa tiene nella tasca destra.

### SCENA c01_te — Il tè di Adelasia
Immagine: consiglio
Testo: Risalite con la scala di servizio. Il boia vi ha tolto i legacci, non lo sguardo. Nella sala dei tavoli lunghi la scheggia sta in mezzo, su velluto nuovo. [[Adelasia Cassone]] ha messo una tazza davanti a ciascuno. Il seggio della Lanterna è vuoto da dieci anni, e la polvere sulla sedia è fresca. Sul tè galleggia una sola foglia.

DIALOGO
- [[Adelasia Cassone]] (versando, senza fretta): «Bevete, cari. Siete pallidi.»
- [[Adelasia Cassone]]: «La grazia è semplice. Scendete nella Gola, trovate chi vi chiama, risalite con il nome. Chi rifiuta torna sulla piattaforma, e la procedura riprende dove si era fermata.»
- [[Adelasia Cassone]] (spostando la tazza di mezzo dito verso di voi): «Ognuno di voi ha un debito, cari. Il nome accanto al vostro è il conto aperto. Pagatelo laggiù, e nessuno lo scriverà quassù.»
- [[Adelasia Cassone]] (come per caso, ripiegando il tovagliolo): «Ho già mandato qualcuno a precedervi, cari: più in basso troverete una cartografa cieca, che mi deve un favore. E ho mandato qualcuno a seguirvi, a cinque giorni: un falenide con la sua cordata, che pago io. Siate gentili con tutti e due.»

SCELTE
1. Bevete il tè di Adelasia → c01_consiglio
   Riuscita: È dolce, e dietro la dolcezza c'è il ferro. Adelasia annuisce. «Bravi, cari.» Effetti: rapporto: Adelasia Cassone +1, +segno: c01_te_bevuto
2. Rifiutate il tè, accettate la discesa → c01_consiglio
   Riuscita: Adelasia ritira la tazza senza fretta. «Come volete, cari. Il tè si fredda, la corda no.» Effetti: xp 10, rapporto: Adelasia Cassone -1
3. Chiedete cosa sa di quei nomi → c01_consiglio
   Requisito: razza calatini
   Riuscita: Adelasia ha una pausa lunga una tazza. «Niente, cari. Niente che si dica a tavola.» Effetti: xp 15, rapporto: Adelasia Cassone -1

AMBIENTE
- Sul vassoio c'è una tazza in più, piena, per nessuno: fuma ancora.

REGIA
- Tintinnio di porcellana. Adelasia parla sempre piano, come si parla in una stanza dove dorme qualcuno.

LOG
- Scoperto: Adelasia offre la grazia (scendere, trovare chi vi chiama, risalire con il nome) e sa dei debiti dietro ogni nome sulla scheggia.
- Personaggi: Adelasia Cassone; annunciati Zanetta e Alvise.
- Segni: +c01_te_bevuto se bevete.
- Aperto: il seggio della Lanterna; la tazza in più.

### SCENA c01_consiglio — Cosa dire
Immagine: consiglio
Testo: Adelasia poggia le dita sulla scheggia. «La corda era tagliata, cari?» Lo sa, oppure vuole sapere cosa sapete voi. Il banditore ha la penna pronta. Alla parete un arazzo mostra la Gola come un pozzo pieno d'oro. In fondo alla sala la ragazza dell'Ordine vi guarda e non conta niente.

SCELTE
1. Raccontate tutto al Consiglio → fine_capitolo
   Riuscita: Il taglio netto, il sangue, il capello grigio. Il banditore scrive. Qualcuno sotto il tavolo smette di dondolare il piede. Effetti: xp 25, rapporto: Adelasia Cassone +1, +segno: c01_corda_detta
2. Tacete sul taglio → fine_capitolo
   Riuscita: «La corda è rotta, ecco tutto.» Adelasia annuisce piano. La ragazza dell'Ordine capisce di cosa avete taciuto. Effetti: xp 25, +segno: c01_corda_taciuta
3. Mentite con mezza verità → fine_capitolo
   Requisito: classe lumitaro
   Prova: MEN 12
   Riuscita: Date al Consiglio un taglio da frana. Adelasia vi crede, o fa un buon lavoro. Effetti: lumite 30, +segno: c01_corda_taciuta
   Fallimento: Adelasia sorride. «Cari, che brutto mentire male.» Il banditore smette di scrivere. Effetti: rapporto: Adelasia Cassone -1, eco +1, +segno: c01_corda_taciuta

AMBIENTE
- Sull'arazzo, in basso, c'è una fila di figure piccole che cadono. Nessuna ha una faccia.

REGIA
- Pausa prima della risposta di Adelasia. Il tè nelle tazze ha smesso di fumare.

LOG
- Scoperto: il Consiglio vuole sapere cosa avete visto sul fondo del pozzo.
- Personaggi: Adelasia Cassone, Gnese Cima.
- Segni: +c01_corda_detta oppure +c01_corda_taciuta.
- Aperto: come Gnese userà quello che ha saputo, o quello che non le avete detto.

## Versione B (scaletta)
Stessa tappa, con un altro scenario: il Taglio all'ora in cui scende la nebbia dei mercanti.
- Il Taglio avviene su un barcone al largo, non sul tavolato: la leva è un remo. La folla è fatta di barcaioli che pescano con lumi sull'acqua; il capo del culto (per sorteggio) benedice dal pontile.
- La scheggia arriva dentro una pagnotta rotta, portata da un garzone del Consiglio. I nomi si leggono sul fondo, alla luce. Accanto a ciascuno, il nome di un morto.
- La scelta che costa: sul barcone ci sono il vecchio Nardo e una ragazzina muta, legati insieme. Il Consiglio concede uno solo. I segni sono gli stessi di A (`c01_ghita_salva` ecc., con i nomi cambiati in scena e non nel segno).
- Le baracche diventano una banchina di scaricatori che portano barili di lumite grezza: uno si scopre il petto e mostra il cristallo che gli è cresciuto sotto.
- La corda maestra non si raggiunge a scala ma in barca, lungo la parete del pozzo: si trova il moschettone sul bordo di una chiatta. `moschettone_preso` nasce come in A.
- Gnese è sul ponte di carico, conta i nodi di una gomena. Adelasia riceve in cabina, con la teiera sul fornello a bordo.

## Versione C (scaletta)
Stessa tappa, in un'altra stagione del Taglio: la giornata di festa del culto, con processione.
- Il Taglio è una festa: bancarelle di noci e di sale, bambini sulle spalle. Il capo del culto (per sorteggio) guida la processione; i condannati sfilano a piedi nudi fino al tavolato.
- La scheggia la porta una bambina che l'ha trovata in un secchio e non vuole darla al cavaliere. Si legge un nome alla volta, ad alta voce, tra la folla.
- La scelta che costa: una madre e un figlio piccolo sono legati accanto ai giocatori. Il Consiglio può salvare solo uno dei due. Stessi segni di A.
- Le baracche sono un mercato di corde di seconda mano; il minatore malato è un cordaio. Le scene rimangono equivalenti.
- La corda maestra la si raggiunge con il montacarichi dei barili: sul fondo il moschettone è appeso a un chiodo, con un cartellino. `moschettone_preso` nasce come in A.
- Gnese legge i nodi sulla corda di recupero, a una rastrelliera. Il tè di Adelasia è servito sul sagrato, in tazze di stagno.

## Da collegare
- `moschettone_preso`: letto in C18 (registro). All'[[L'Appello]] il moschettone riconosce la prima corda tagliata.
- I segni `c01_ghita_salva`, `c01_ragazzo_salvo`, `c01_fila_intera`, `c01_fila_muta`, `c01_corda_detta`, `c01_corda_taciuta` sono letti in C02 (taverna e Gnese). `c01_te_bevuto` è letto in C03 (Zanetta).
- Le tre scene `c01_culto_cerafredda`, `c01_culto_livia`, `c01_culto_gaudenzio` sono alternative: il motore deve aprire quella la cui Condizione `capo_culto` è vera (c01_taglio punta alla prima per convenzione).
- Personaggi minori nuovi da aggiungere a `02 Personaggi/Personaggi minori.md`: Ghita (condannata di mezza età, parlò in piazza contro il Consiglio), Nino (ragazzo di sedici anni, condannato per un sacco di noci; nome scelto per non collidere con Tobia Potatore).
- Il gesto dei Mondatori (due dita alle labbra a ogni battuta lenta, ritmo di tre lente e una breve) è un indizio per la [[La Notte della Bocca]]: lo riprendono Zanetta (C03, batte il ritmo) e Alvise (C03, tic di due dita alle labbra).
- Indizio per Gnese: la mano in tasca e il suono di vetro (c01_nodo).
- Nota sul canone: Cerafredda raccoglie nomi su una tavoletta (indizio sulla lumite), Bonadonna usa il sale per «tenere il nome in bocca»: coerente con §1 del Canone, mai spiegato.
