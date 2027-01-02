/* Il Baratro v2 — giochi di squadra (regole js/giochi5e.js, schermo js/giochi.js): testi, comandi, premi.
   Si giocano prima delle scelte della scena: le scelte restano tutte.
   fine: 'bene' | 'male' con premi e segno; poi = che cosa cambia più avanti (scelte, pesi, testi, come in luoghi_v2.js).
   Testi: mai dire se un eroe è uomo o donna. */
(function(root){
'use strict';
const GIOCHI={
 c02_cella:{
  tipo:'ferri',titolo:'La sedia di ferro',fondo:'cap_02',
  testo:'La Maestra è chiusa nella sedia da cinque serrature. Chi le ha montate ha previsto che qualcuno venisse a liberarla: se ne aprite una nel momento sbagliato, le altre stringono.',
  regola:'Ogni telefono sa cose diverse. Non mostratelo: ditelo a voce.',
  regolaSolo:'Leggi gli indizi e trova l\'ordine delle cinque serrature.',
  comincia:'Avvicinatevi alla sedia',
  /* posti sul disegno cap_02, in centesimi; il nome del posto è l'unica cosa che vedono tutti */
  posti:[{id:'petto',x:35,y:41,nome:'petto'},{id:'polso_sx',x:29.3,y:55,nome:'polso sinistro'},{id:'polso_dx',x:40.8,y:53.5,nome:'polso destro'},{id:'piede_sx',x:26.2,y:87,nome:'caviglia sinistra'},{id:'piede_dx',x:47.5,y:77,nome:'caviglia destra'}],
  segni:{candela:'la Candela',uncino:'l\'Uncino',goccia:'la Goccia',occhio:'l\'Occhio',chiave:'la Chiave'},
  metalli:{oro:'la serratura d\'oro',rame:'la serratura di rame',argento:'la serratura d\'argento',piombo:'la serratura di piombo',ottone:'la serratura d\'ottone'},
  sbaglio:'Le altre serrature scattano di un dente. La Maestra perde il fiato.',
  fine:{
   bene:{segno:'c02_sedia_aperta',xp:25,titolo:'I ferri sono aperti',testo:'L\'ultima serratura cade sul pavimento. La Maestra respira fino in fondo, per la prima volta da giorni. Restano solo le funi, e quelle non fanno male a nessuno.'},
   male:{segno:'c02_sedia_forzata',eco:1,titolo:'I ferri cedono male',testo:'Il meccanismo si blocca e poi salta tutto insieme. La Maestra non grida. Respira corto, e ci mette molto a ricominciare. «È aperta», dice. «Va bene lo stesso.»'}},
  poi:{
   testi:[{scena:'c02_diario',req:{segno:'c02_sedia_aperta'},testo:'Parla senza fermarsi a prendere fiato, e guarda le scale. «Quello che verrà a cercarmi cammina appeso a una rotaia. Se lo fate scendere, zoppica.»'},
    {scena:'c02_diario',req:{segno:'c02_sedia_forzata'},testo:'Ogni tre parole deve fermarsi. Dice solo quelle che servono.'}],
   pesi:[{scene:['c02_tenda'],se:{segno:'c02_sedia_aperta'},vita:.85,testo:'La Maestra vi ha detto dove colpirlo.'}]}
 },
 c03_porto:{
  tipo:'manovra',titolo:'La nave appesa',fondo:'giochi/porto',nave:'giochi/nave',
  testo:'Una catena del porto cede con un colpo secco. Una nave della Compagnia resta appesa a un gancio solo, con la gente sopra. Un uomo vi spinge verso le leve: «Tiratela su, o viene giù tutto!»',
  regola:'Sul tuo telefono leggi un ordine, ma la leva ce l\'ha un altro. Gridaglielo. Intanto ascolta: qualcuno sta chiamando le tue.',
  regolaSolo:'Leggi l\'ordine e muovi la leva giusta prima che scada.',
  comincia:'Alle leve',
  /* v = posizioni della leva; t = come si legge l'ordine */
  comandi:[
   {id:'argano',nome:'Argano',v:['1','2','3','4'],t:'Argano sul {v}'},
   {id:'timone',nome:'Timone',v:['sinistra','dritto','destra'],t:'Timone: {v}'},
   {id:'freno',nome:'Freno',v:['molla','tira'],t:'Freno: {v}'},
   {id:'zavorra',nome:'Zavorra',v:['poca','mezza','tutta'],t:'Zavorra: {v}'},
   {id:'vela',nome:'Vela',v:['chiusa','mezza','piena'],t:'Vela: {v}'},
   {id:'campana',nome:'Campana',v:['1','2','3'],t:'Campana: rintocco {v}'},
   {id:'pompa',nome:'Pompa',v:['ferma','piano','forte'],t:'Pompa: {v}'},
   {id:'lanterna',nome:'Lanterna',v:['spenta','rossa','verde'],t:'Lanterna: {v}'},
   {id:'gru',nome:'Gru',v:['bassa','media','alta'],t:'Gru: {v}'},
   {id:'botola',nome:'Botola',v:['chiusa','aperta'],t:'Botola: {v}'},
   {id:'carrucola',nome:'Carrucola',v:['1','2','3','4'],t:'Carrucola sul {v}'},
   {id:'puntello',nome:'Puntello',v:['dentro','fuori'],t:'Puntello: {v}'},
   {id:'ancora',nome:'Ancora',v:['su','giù'],t:'Ancora: {v}'},
   {id:'verricello',nome:'Verricello',v:['A','B','C'],t:'Verricello su {v}'},
   {id:'gancio',nome:'Gancio',v:['corto','medio','lungo'],t:'Gancio: {v}'},
   {id:'passerella',nome:'Passerella',v:['ritira','stendi'],t:'Passerella: {v}'}],
  fine:{
   bene:{segno:'c03_nave_salva',xp:25,lumite:15,titolo:'La nave è salva',testo:'Lo scafo tocca la banchina e nessuno esulta: scendono in fila, e ognuno vi mette in mano qualcosa. Sono quindici di lumite a testa. Il capitano della nave non dice niente. Si toglie il cappello, e lo tiene in mano finché non siete passati.'},
   male:{segno:'c03_nave_persa',eco:1,titolo:'La nave è andata',testo:'L\'ultimo gancio si apre piano, come una mano stanca. La nave scende nella nebbia senza un rumore. Il rumore arriva dopo, da molto sotto. Metà della gente era riuscita a saltare.'}},
  poi:{
   testi:[{scena:'c03_porto',req:{segno:'c03_nave_salva'},testo:'«Quella nave era mia», dice, e guarda le vostre mani. «Non lo dimentico. Di solito mi conviene.»'},
    {scena:'c03_porto',req:{segno:'c03_nave_persa'},testo:'«Quella nave era mia», dice. Non alza la voce. «Avete provato. Qui, di solito, non prova nessuno.»'},
    {scena:'c03_notte',req:{segno:'c03_nave_salva'},testo:'Questa volta, quando dice «protezione», guarda verso il porto, dove la nave è ancora al suo gancio.'}],
   scelte:[{scena:'c03_notte',t:'Ricordategli chi ha salvato la nave',req:{segno:'c03_nave_salva'},prova:null,
    ok:{testo:'Aldric fa per parlare, poi ci ripensa. Strappa un foglio dal registro e lo brucia alla candela. «Il conto era quello», dice. «Siamo pari. Non fateci l\'abitudine.»',xp:15,segno:'c03_conto_pari',vai:'fine_capitolo'}}]}
 },
 c04_mappa:{
  tipo:'labirinto',aspetto:'carta',cols:7,rows:4,soste:3,pericoli:10,titolo:'La mappa senza linee',
  testo:'Ysmera non può disegnare la strada: i Ceneri frugano le tasche. Deve restarvi in testa. «Tre punti portano il vostro nome. Passate da quelli, poi alla porta. Dove c\'è una lanterna, c\'è uno di loro.»',
  regola:'Ogni telefono vede lanterne diverse, e spinge il segno solo da certe parti. Parlatevi: «B2 no, passa sotto».',
  regolaSolo:'Le lanterne si vedono per poco. Tienile a mente, poi muovi il segno.',
  comincia:'Guardate la carta',
  nomi:['Ilwen','Aldous','Ysmera'],
  parole:{pericolo:'una lanterna dei Ceneri',uscita:'La porta',respiro:'Quanto manca prima che vi notino',sai:'Le lanterne che vedi tu',spingi:'Tu spingi',riguarda:'Riguarda le lanterne',vince:'Ora alla porta'},
  ultimo:'Se guardate ancora, vi vedono',
  sbaglio:'Una lanterna si volta verso di voi. Il dito di Ysmera torna indietro.',
  fine:{
   bene:{segno:'c04_strada_a_mente',xp:25,titolo:'La strada è vostra',testo:'Ysmera volta il foglio. È bianco. «Adesso ce l\'avete voi, e a voi nessuno può frugarla.» Lascia scoperto un angolo: «Un\'ultima cosa. Quei due piatti sulla dogana pendono sempre a sinistra.»'},
   male:{segno:'c04_strada_vista',eco:1,titolo:'Vi hanno contati',testo:'In fondo al portico una lanterna si ferma, si alza, e resta alzata il tempo di contarvi. Ysmera ripiega il foglio di colpo. «La strada la sapete. Adesso la sanno anche loro.»'}},
  poi:{
   testi:[{scena:'c05_biblioteca',req:{segno:'c04_strada_a_mente'},testo:'Siete arrivati per la strada che avevate in testa, e nessuna lanterna vi ha seguiti. Maelis guarda la porta alle vostre spalle, e per un momento perde il filo.'},
    {scena:'c05_biblioteca',req:{segno:'c04_strada_vista'},testo:'Le tazze sul tavolo sono già tante quanti siete voi. Qualcuno vi ha contati per strada.'}],
   pesi:[{scene:['c04_nome'],se:{segno:'c04_strada_a_mente'},vita:.88,testo:'Sapete da che parte pende.'}]}
 },
 c05_biblioteca:{
  tipo:'addosso',titolo:'Quello che avete addosso',
  testo:'Maelis versa il tè e intanto vi guarda: le maniche, le scarpe, le mani. «Raccontatemi di voi», dice. «Ho tutta la sera.» Sorride solo con la bocca. Le bugie, qui, le legge sui vestiti.',
  regola:'Maelis fa una domanda a uno di voi. Tre risposte su quattro le smentisce qualcosa che ha addosso, e quello lo vedono solo gli altri. Diteglielo sottovoce, poi risponda.',
  regolaSolo:'Prima di ogni domanda ti vedi per qualche secondo nella teiera. Ricorda che cosa hai addosso: tre risposte su quattro lo smentiscono.',
  comincia:'Sedetevi',
  domande:[
   {chiede:'«Avete dormito, stanotte?»',risposte:[{t:'In un letto, come si deve.',no:'fieno nei capelli'},{t:'Per terra, accanto al fuoco.',no:'il mantello zuppo'},{t:'Io no. Ho fatto la guardia.',no:'gli occhi gonfi di sonno'},{t:'In barca, dondolando.',no:'polvere di strada fino alle ginocchia'}]},
   {chiede:'«Quelle mani. Che mestiere fate?»',risposte:[{t:'Scrivo lettere per chi non sa farlo.',no:'i calli della corda sulle dita'},{t:'Faccio il pane.',no:'odore di pece sulle mani'},{t:'Cucio.',no:'un bottone appeso a un filo, da giorni'},{t:'Suono il liuto.',no:'le unghie spezzate'}]},
   {chiede:'«Avete incontrato qualcuno, venendo qui?»',risposte:[{t:'Nessuno. Strada vuota.',no:'un capello bianco, lungo, sulla spalla'},{t:'Una pattuglia. Ha controllato le carte.',no:'le carte ancora chiuse col nastro'},{t:'Un cane. Mi è saltato addosso.',no:'i pantaloni puliti, senza un pelo'},{t:'Un mercante. Ho comprato una mela.',no:'la borsa ancora cucita'}]},
   {chiede:'«E avete già mangiato, cari?»',risposte:[{t:'Niente, da ieri.',no:'l\'odore del vino sul fiato'},{t:'Vino, soltanto.',no:'la borraccia del vino ancora piena'},{t:'Pane, camminando.',no:'una pagnotta intera che spunta dalla tasca'},{t:'Una zuppa, seduti.',no:'il cucchiaio pulito, avvolto nel panno'}]},
   {chiede:'«Voi non portate lumite, vero?»',risposte:[{t:'Mai toccata.',no:'polvere grigia che luccica sulle dita'},{t:'Una scheggia, in tasca.',no:'le tasche rovesciate'},{t:'L\'ho venduta ieri.',no:'il borsellino vuoto'},{t:'L\'ho bruciata per strada.',no:'la lampada nuova, con lo stoppino bianco'}]},
   {chiede:'«Chi vi manda?»',risposte:[{t:'Nessuno. Siamo curiosi.',no:'una lettera d\'incarico infilata in cintura'},{t:'Nessuno. Ci siamo persi.',no:'una mappa che spunta dallo stivale'},{t:'Il Concilio.',no:'i polsi segnati dai ceppi del Concilio'},{t:'Il mestiere. Vendiamo stoffe.',no:'la bisaccia vuota'}]},
   {chiede:'«Da quanto siete in viaggio?»',risposte:[{t:'Da stamattina.',no:'tre toppe diverse sullo stesso gomito'},{t:'Da una settimana, a piedi.',no:'le suole nuove'},{t:'Da tre giorni, a cavallo.',no:'gli speroni ancora incartati'},{t:'Da ieri, su un carro.',no:'fango fino alle ginocchia'}]}],
  parole:{domanda:'Domanda',tocca:'Maelis lo chiede a te',ascolta:'Chiedi agli altri che cosa hai addosso, poi rispondi.',vedi:'Addosso ha',vediUno:'Addosso hai',chiede:'Maelis lo chiede a',dillo:'Diglielo, senza farti sentire da lei.',creduto:'Maelis annuisce e versa.',scoperto:'Maelis posa la teiera.',pazienza:'Quanto vi crede ancora',teiera:'Guardati nella teiera'},
  sbaglio:'Maelis non dice niente. Guarda il punto preciso, a lungo, e poi vi riempie la tazza fino all\'orlo.',
  fine:{
   bene:{segno:'c05_maelis_convinta',xp:45,titolo:'Un\'altra tazza',testo:'Maelis si appoggia allo schienale. «Che bella compagnia», dice, e per la prima volta sembra crederci. Si alza da sola a prendere il libro. Lascia le chiavi sul tavolo, accanto allo zucchero.'},
   male:{segno:'c05_maelis_sospetta',eco:1,titolo:'Il tè è freddo',testo:'«Mentite male», dice Maelis. «È una cosa bella, alla vostra età.» Fa un cenno verso gli alberi. Qualcuno, là fuori, chiude un cancello.'}},
  poi:{
   testi:[{scena:'c05_tazza',req:{segno:'c05_maelis_convinta'},testo:'Le chiavi sono ancora accanto allo zucchero. Lei non le guarda.'},
    {scena:'c05_tazza',req:{segno:'c05_maelis_sospetta'},testo:'Mentre parla, una donna alta passa tra gli alberi e controlla i lucchetti, uno per uno.'},
    {scena:'c05_alba',req:{segno:'c05_chiavi_prese'},testo:'Prima di lasciarvi la mano dice, a voce più bassa: «E le chiavi tenetele. Aprono anche altro.»'}],
   scelte:[{scena:'c05_tazza',t:'Prendete le chiavi e fatevi accompagnare da lei',req:{segno:'c05_maelis_convinta'},prova:null,
    ok:{testo:'«Vi mostro io la strada», dice Maelis, e prende sottobraccio uno di voi. Gli alberi gonfi si voltano appena, al passaggio. Con lei accanto nessun frutto si apre. Se si è accorta delle chiavi, non lo dice.',xp:90,segno:'c05_chiavi_prese',vai:'c05_prigione'}}],
   pesi:[{scene:['c05_tazza'],se:{segno:'c05_maelis_convinta'},vita:.9,testo:'Gli alberi non sanno se siete ospiti.'}]}
 },
 c06_tela:{
  tipo:'trama',titolo:'I fili si sono presi',
  testo:'Da vicino la tela è un groviglio. I fili si accavallano, e dove si toccano i nomi si confondono: ne leggete uno e sentite la voce di un altro. L\'acqua è ferma. Se la muovete troppo, qualcuno si accorge.',
  regola:'Spostate i nodi finché nessun filo ne incrocia un altro. Ognuno muove solo i suoi, quelli chiari: ditevi dove metterli. Ogni spostamento muove l\'acqua.',
  regolaSolo:'Sposta i nodi finché nessun filo ne incrocia un altro. Ogni spostamento muove l\'acqua.',
  comincia:'Mettete le mani nell\'acqua',
  parole:{incroci:'Incroci',acqua:'L\'acqua è ferma ancora per',mosse:'mosse',mossa:'mossa',come:'Trascina i nodi chiari, o toccane uno e poi il posto.'},
  sbaglio:'L\'acqua si increspa fino ai muri, e qualcuno, più in alto, smette di ridere.',
  fine:{
   bene:{segno:'c06_tela_sciolta',xp:45,titolo:'Ogni nome al suo filo',testo:'L\'ultimo filo si stende e la tela smette di ronzare. Adesso i nomi si leggono uno alla volta. Il vostro è lì, tra due che non conoscete, dritto e intero. La presenza sopra l\'acqua respira più piano, come chi è stato pettinato.'},
   male:{segno:'c06_tela_strappata',eco:1,titolo:'Un filo cede',testo:'L\'acqua si alza da un lato solo. Un filo si spezza, piano, e per un secondo nessuno di voi ricorda che giorno è. In alto la risata è finita. Adesso ascolta.'}},
  poi:{
   testi:[{scena:'c06_risveglio',req:{segno:'c06_tela_sciolta'},testo:'Ma il vostro, di nome, lo avete visto scritto. Quello c\'è.'},
    {scena:'c06_risveglio',req:{segno:'c06_tela_strappata'},testo:'Sulle dita avete il segno di un filo, sottile, rosso. Non fa male.'},
    {scena:'c06_giorno',req:{segno:'c06_risaliti'},testo:'Avete tutti la stessa riga rossa nel palmo, da un lato all\'altro, come chi ha tirato una fune tutta la notte.'}],
   scelte:[{scena:'c06_tela',t:'Seguite il vostro filo fin dove esce dall\'acqua',req:{segno:'c06_tela_sciolta'},prova:null,
    ok:{testo:'Sciolto dagli altri, il filo sale dritto come una fune di Ilwen. Lo risalite a mani alterne. L\'uomo dei rami vi cerca in basso, dove i fili erano annodati, e taglia l\'acqua.',xp:90,segno:'c06_risaliti',vai:'c06_risveglio'}}],
   pesi:[{scene:['c06_tela'],se:{segno:'c06_tela_sciolta'},vita:.9,testo:'Isvar non trova nodi a cui aggrapparsi.'}]}
 },
 c07_archivio:{
  tipo:'specchi',titolo:'La luce segue chi legge',
  testo:'Un filo di luce entra da una crepa e rimbalza sulle schegge. Dove si posa, un nome si accende. Da qualche parte ci sono i due della Maestra. Ilwen vi ferma la mano. «Piano», dice. «Alcuni di questi dormono. Se li leggete, si svegliano.»',
  regola:'Portate la luce prima su un nome della Maestra, poi sull\'altro. Ognuno volta solo le sue schegge. Chi dorme lo sa un telefono solo: ditevelo prima di voltare.',
  regolaSolo:'Volta le schegge e porta la luce sui due nomi della Maestra. Non farla passare su chi dorme.',
  comincia:'Voltate le schegge',
  mete:['Ysolde','Marrenth'],
  nomi:['Orvath','Bessa','Corin','Halda','Ruvo','Nehme','Tamsin','Olk','Perrin','Sava','Edda','Morren','Ghist','Lio','Varda','Quill','Anselm','Dova','Irke','Fenn','Tessaly','Brann','Osk'],
  parole:{dorme:'dorme',legge:'da leggere',letto:'letto',tua:'Le tue schegge brillano',svegli:'Quanti ancora potete svegliarne',luce:'La luce è su'},
  sbaglio:'Un nome si accende e prende fiato. La scheggia vi torna indietro nella mano, tiepida.',
  fine:{
   bene:{segno:'c07_maestra_letta',xp:35,titolo:'Ysolde Marrenth',testo:'Il secondo nome si accende, e il primo gli risponde dall\'altra parte della sala. Per un momento c\'è luce solo lì, tra i due. Ilwen legge senza muovere le labbra. Poi conta le schegge spente intorno. «Li ha messi a dormire lei», dice. «A uno a uno.»'},
   male:{segno:'c07_nomi_svegli',eco:1,titolo:'Troppi svegli',testo:'Tre nomi accesi, e poi quelli accanto, e quelli sotto. La luce corre lungo i ripiani senza più bisogno di voi. Nessuna voce. Solo il rumore di molta gente che si gira nel letto.'}},
  poi:{
   testi:[{scena:'c07_arco',req:{segno:'c07_maestra_letta'},testo:'Riconoscete la mano. È la stessa che ha inciso i ripiani, ma qui aveva fretta.'},
    {scena:'c07_arco',req:{segno:'c07_nomi_svegli'},testo:'Dietro di voi l\'archivio è ancora acceso. La luce arriva fin qui, e si muove come se qualcuno la portasse.'}],
   scelte:[{scena:'c07_archivio',t:'Lasciate la luce tra i suoi due nomi, e passate al buio',req:{segno:'c07_maestra_letta'},prova:null,
    ok:{testo:'La luce resta ferma dove l\'avete messa. Qualcosa di lungo scivola giù dai ripiani e le si raccoglie intorno, come un gatto a una stufa. Voi passate dall\'altra parte, una mano sulla spalla di chi sta davanti. Nessuno di quelli che dormono si gira.',xp:60,segno:'c07_nomi_letti',vai:'c07_arco'}}],
   pesi:[{scene:['c07_archivio'],se:{segno:'c07_maestra_letta'},vita:.88,testo:'Sapete dove sta la luce. Lui la segue, e voi lo aspettate al buio.'}]}
 },
 c08_corpo:{
  tipo:'richiamo',titolo:'Chi ti ha chiamato',
  testo:'Un corno, lontano. Poi la nebbia entra nella nicchia e non vi vedete più le mani. Qualcuno, là dentro, vi chiama per nome. Ha la voce di uno di voi. «Rispondete solo se siete sicuri», dice Ilwen. O forse non è lei.',
  regola:'Una voce ti chiama e dice una parola. Chiedi a quel compagno se ti ha chiamato davvero, e che cosa ha detto: la nebbia sbaglia una delle due cose. Poi rispondi, o taci.',
  regolaSolo:'Prima leggi che parola dirà ogni compagno. Poi la nebbia ti chiama: rispondi solo se la voce e la parola vanno insieme.',
  comincia:'Tenetevi vicini',
  compagni:['Ilwen','Aldous','Ysmera'],
  richiami:['fune','sale','ponte','cenere','pane','chiave','neve','lampada','ferro','vento','anello','porta'],
  parole:{giro:'Voce',sente:'La voce di',dice:'dice',rispondi:'Rispondi',taci:'Taci',tu:'Tu hai chiamato',nessuno:'Tu non hai chiamato nessuno',con:'dicendo',aspetti:'Aspetti gli altri',risposto:'Hai risposto',taciuto:'Hai taciuto',nebbia:'Quanto resta fuori la nebbia',bene:'Siete ancora tutti qui.',male:'La nebbia si è presa qualcosa di',prima:'Ricordati le parole',attesa:'La nebbia si richiude'},
  sbaglio:'Una mano fredda prende la tua, stringe, e poi si accorge che non sei chi cercava.',
  fine:{
   bene:{segno:'c08_voci_distinte',xp:45,titolo:'Siete tutti qui',testo:'Il corno suona ancora, ma da più lontano. La nebbia prova un ultimo nome, lo sbaglia, e si ritira sotto la porta. Vi contate toccandovi le spalle. Il numero è giusto.'},
   male:{segno:'c08_voci_confuse',eco:1,titolo:'Avete risposto in troppi',testo:'Nella nebbia adesso ci sono le vostre voci, tutte, che si chiamano tra loro. Continuano anche quando state zitti. Il corno suona, vicino, contento.'}},
  poi:{
   testi:[{scena:'c08_decisione',req:{segno:'c08_voci_distinte'},testo:'Prima di parlare, adesso, vi guardate in faccia. È un\'abitudine nuova.'},
    {scena:'c08_decisione',req:{segno:'c08_voci_confuse'},testo:'Fuori, a tratti, qualcuno ripete quello che dite. Con la vostra voce, un attimo dopo.'}],
   scelte:[{scena:'c08_corpo',t:'Spegnete la lampada e restate zitti finché il corno passa',req:{segno:'c08_voci_distinte'},prova:null,
    ok:{testo:'Al buio, spalla contro spalla. Mirak arriva sulla soglia e chiama. Usa le voci giuste e le parole sbagliate. Nessuno si muove. Dopo un po\' si sente solo l\'acqua, e il corno che va a cercare qualcun altro.',xp:90,vai:'c08_decisione'}}],
   pesi:[{scene:['c08_corpo'],se:{segno:'c08_voci_distinte'},vita:.9,testo:'Mirak chiama. Voi sapete già come sbaglia.'}]}
 },
 c09_guarigione:{
  tipo:'volto',titolo:'Che faccia aveva',
  testo:'Sul bronzo liscio si può disegnare. Aldous stacca un carbone da una lanterna e lo dà a uno di voi. «Un pezzo per uno ce l\'avete ancora», dice. «Per poco. Ditelo a chi disegna, prima che vada via.»',
  regola:'Chi ha il carbone non ricorda niente: vede quattro disegni e deve scegliere. Gli altri vedono il tratto giusto e lo descrivono a parole. A ogni tratto il carbone cambia mano.',
  regolaSolo:'Vedrai il volto intero per qualche secondo. Poi lo disegni a memoria, un tratto alla volta.',
  comincia:'Prendete il carbone',
  tratti:{viso:'il viso',capelli:'i capelli',ciglia:'le sopracciglia',occhi:'gli occhi',naso:'il naso',bocca:'la bocca',segno:'un segno',collo:'che cosa aveva al collo'},
  dicono:{viso:['Era lungo, un ovale stretto','Era tondo, tutto guance','Aveva la mascella larga, quadrata','Finiva a punta, sul mento'],
   capelli:['Ricci, corti, dappertutto','Lunghi e lisci, con la riga in mezzo','Raccolti in cima alla testa','Una frangia dritta sulla fronte'],
   ciglia:['Folte e dritte','Sottili, ad arco','Cadevano verso fuori, tristi','Si toccavano, in mezzo'],
   occhi:['Grandi e rotondi','Due fessure','Con le palpebre pesanti, mezzi chiusi','Uno aperto e uno chiuso'],
   naso:['Lungo e dritto','Largo, con le narici grandi','Piccolo, all\'insù','Storto, come rotto'],
   bocca:['Larga, che rideva','Una riga sottile','Piccola e piena','Tirata su da una parte sola'],
   segno:['Un neo sotto un occhio','Una cicatrice su una guancia','Le lentiggini','Un taglio sul mento'],
   collo:['Un colletto alto, abbottonato','Uno scialle incrociato','Una medaglia, su una catenina','Un fazzoletto annodato']},
  parole:{tratto:'Tratto',tocca:'Il carbone ce l\'hai tu: chiedi com\'era',vedi:'Era così. Descrivilo a',disegna:'Disegna',macchie:'Quante macchie regge il bronzo',guarda:'Guardalo bene. Tra poco non c\'è più.',solo:'Com\'era',scegli:'Scegli il disegno'},
  sbaglio:'Il carbone sbava. Per un attimo quel pezzo non lo ricorda più nessuno.',
  fine:{
   bene:{segno:'c09_volto_disegnato',xp:45,titolo:'Eccolo',testo:'Vi allontanate di un passo tutti insieme. Dal bronzo vi guarda qualcuno. Il nome non torna, quello è cenere. Ma uno di voi ride, senza motivo, e dice: «Cantava male.» E gli altri dicono: «Malissimo.»'},
   male:{segno:'c09_volto_macchiato',eco:1,titolo:'Troppo nero',testo:'Una mano passa sul bronzo per correggere e porta via anche il resto. Rimane una macchia con due occhi, forse. Aldous rimette il carbone nella lanterna, e lo guarda bruciare.'}},
  poi:{
   testi:[{scena:'c09_sera',req:{segno:'c09_volto_disegnato'},testo:'Sulla campana del primo campanile, stasera, c\'è una faccia. Due fedeli si sono fermati a guardarla, e non l\'hanno raschiata via.'},
    {scena:'c09_sera',req:{segno:'c09_volto_macchiato'},testo:'Avete ancora il nero sotto le unghie. Con l\'acqua di Ymrath non viene via.'},
    {scena:'c10_piazza',req:{segno:'c09_volto_inciso'},testo:'Da lontano arriva una campana sola, un po\' stonata. È quella che avete inciso. Qualcuno, laggiù, la sta suonando.'}],
   scelte:[{scena:'c09_guarigione',t:'Incidete il disegno nel bronzo, perché resti',req:{segno:'c09_volto_disegnato'},prova:null,
    ok:{testo:'Con la punta di un coltello, a turno, seguite il carbone. Il bronzo canta appena, ogni volta che la lama gira. Quando avete finito date un colpo con le nocche. La campana suona, e per un attimo sapete di chi parla.',xp:80,eco:-1,segno:'c09_volto_inciso',vai:'c09_sera'}}],
   pesi:[]}
 },
 c10_piazza:{
  tipo:'stella',titolo:'Quattro strofe',
  testo:'La catasta è dall\'altra parte della folla. Finché cantano, gli Ymrathi tengono gli occhi chiusi. Tra un verso e l\'altro tacciono, e si voltano a guardare chi è rimasto in piedi accanto a loro. Il sacerdote prende fiato un attimo prima.',
  regola:'Tenete premuto per camminare finché cantano. Quando tacciono, fermi tutti. A turno uno solo vede il sacerdote prendere fiato: gridi «Fermi!» agli altri.',
  regolaSolo:'Tieni premuto per camminare finché cantano. Quando il sacerdote prende fiato, fermati.',
  comincia:'Entrate nella folla',
  parole:{cammina:'Tieni premuto e cammina',arrivato:'Sei sotto la catasta',canto:'Cantano',silenzio:'Silenzio',fiato:'Prende fiato! Di\' «Fermi!»',fiatoSolo:'Prende fiato! Fermati',vedi:'Tu vedi il sacerdote',vede:'vede il sacerdote',visto:'Ti hanno visto',sguardi:'Quante volte possono ancora vedervi',strofa:'Strofa'},
  sbaglio:'Il canto non riprende subito. Cento teste, voltate dalla stessa parte.',
  fine:{
   bene:{segno:'c10_sotto_catasta',xp:35,titolo:'In prima fila',testo:'La legna vi arriva al petto e sa di pece. Nessuno si è voltato. Da qui vedete i polsi dell\'uomo, il nodo, e che le dita si muovono ancora. Lui abbassa gli occhi, vi conta, e torna a guardare davanti a sé.'},
   male:{segno:'c10_visti_folla',eco:1,titolo:'Si voltano tutti',testo:'Nessuno vi tocca. Vi fanno spazio, ed è peggio: adesso intorno a voi c\'è un cerchio vuoto, largo quanto quello intorno alla catasta. Il canto riprende da dove si era fermato.'}},
  poi:{
   testi:[{scena:'c10_scelta',req:{segno:'c10_sotto_catasta'},testo:'Siete così vicini che sentite il calore della torcia sulla faccia.'},
    {scena:'c10_scelta',req:{segno:'c10_visti_folla'},testo:'Il cerchio vuoto intorno a voi non si è richiuso. Qualunque cosa facciate, la vedranno tutti.'}],
   scelte:[{scena:'c10_scelta',t:'Tagliategli i nodi da dietro, prima che la torcia arrivi',req:{segno:'c10_sotto_catasta'},prova:null,
    ok:{testo:'Il nodo è vecchio e cede al secondo colpo. L\'uomo non si muove finché la torcia non tocca il legno. Poi si lascia cadere all\'indietro, addosso a voi. La catasta brucia lo stesso, con il palo vuoto in mezzo, e per tutta la quarta strofa gli Ymrathi cantano a occhi chiusi.',xp:140,segno:'c10_condannato_salvo',vai:'c10_gola'}}],
   pesi:[{scene:['c10_scelta'],se:{segno:'c10_sotto_catasta'},vita:.9,testo:'I Ghel guardano la folla. Voi siete già davanti.'}]}
 },
 c11_cacciata:{
  tipo:'stigma',titolo:'Quale mano',
  testo:'«L\'acqua di Selvane segna tutti», dice il più anziano. «Domani va via. Lo Stigma vecchio no.» Vi guardate le mani: squame scure, le stesse per tutti. Quasi. «Trovatelo voi», dice. «Se lo troviamo noi, è peggio.»',
  regola:'Ognuno vede solo le proprie mani. Descrivetele a voce, senza mostrare il telefono: una non è uguale alle altre. Toccate tutti la stessa mano per indicarla. Poi il segno si sposta.',
  regolaSolo:'Sei mani, ma ne puoi guardare una alla volta. Una non è uguale alle altre: trovala, poi indicala. Il segno si sposta tre volte.',
  comincia:'Guardatevi le mani',
  parole:{trovati:'Trovato',di:'di',tue:'Le tue mani',tua:'La tua mano',indica:'Qual è diversa?',insieme:'Dovete toccare tutti la stessa.',giusta:'È quella. Il segno si sposta.',sbagliata:'Non era quella. Era',pietre:'Quante pietre restano in mano agli anziani',indicaSolo:'È questa',scopri:'Tocca una mano per guardarla'},
  sbaglio:'Una pietra vi passa accanto alla testa, bassa, precisa. Non volevano colpirvi. Questa volta.',
  fine:{
   bene:{segno:'c11_mano_trovata',xp:45,titolo:'Si ferma',testo:'Il segno smette di spostarsi. Si allarga un poco sotto la pelle, come chi si siede. L\'anziano posa la sua pietra sul binario, con cura, e gli altri dopo di lui. «Adesso sapete dov\'è», dice. «È già molto.»'},
   male:{segno:'c11_mano_sbagliata',eco:1,titolo:'Hanno contato loro',testo:'«Basta», dice l\'anziano. Vi prende le mani una per una e le volta verso la lampada. Quando trova quella giusta non lo dice. La lascia andare in fretta, e si pulisce le dita sulla camicia.'}},
  poi:{
   testi:[{scena:'c11_notte',req:{segno:'c11_mano_trovata'},testo:'Il segno non si è più mosso. Ogni tanto, a turno, gli date un\'occhiata.'},
    {scena:'c11_notte',req:{segno:'c11_mano_sbagliata'},testo:'Nessuno si toglie i guanti, neanche per mangiare.'},
    {scena:'c12_voci',req:{segno:'c11_usciti_insieme'},testo:'In tasca avete ancora la pietra dell\'anziano, con il pesce. Qui sotto è diventata calda.'}],
   scelte:[{scena:'c11_cacciata',t:'Mettetevi intorno a chi ce l\'ha e uscite così',req:{segno:'c11_mano_trovata'},prova:null,
    ok:{testo:'Chi ha il segno cammina in mezzo, gli altri intorno, spalla contro spalla. La fila degli anziani si apre senza una parola. L\'ultimo vi mette in mano la sua pietra: è tiepida, e ci ha inciso sopra un pesce.',xp:90,eco:-1,segno:'c11_usciti_insieme',vai:'c11_notte'}}],
   pesi:[]}
 },
 c12_voci:{
  tipo:'conchiglie',titolo:'Due volte la stessa voce',
  testo:'Dietro l\'altare c\'è una nicchia piena di conchiglie più piccole. Dentro ognuna c\'è una voce, e la stessa voce è in un\'altra conchiglia, uguale nota per nota. «Se le mettete vicine tacciono», dice la donna Selvana. «Se sbagliate, chiamano.»',
  regola:'Toccate le vostre conchiglie per ascoltarle. Trovate chi ha la stessa voce: canticchiatela, descrivetela. Poi posatele sull\'altare, una a testa.',
  regolaSolo:'Tocca le conchiglie per ascoltarle. Posa sull\'altare, una dopo l\'altra, le due con la stessa voce.',
  comincia:'Prendete le conchiglie',
  parole:{posa:'Posa sull\'altare',riprendi:'Riprendi',tocca:'Tocca una conchiglia e ascolta',chi:'Chi ha la stessa voce?',altrui:'ha posato una voce. È uguale a una delle tue?',tua:'La tua è sull\'altare. Chi ha la stessa voce?',secondaSolo:'Adesso quella uguale',tace:'Tacciono.',chiama:'Non era la stessa. Sotto, qualcosa ha sentito.',vicine:'Quanto manca prima che vi senta',mute:'Voci riunite',finite:'Le tue tacciono. Ascolta con gli altri.'},
  sbaglio:'Le due voci si toccano e non combaciano. Il suono scende sotto il pavimento, e qualcosa, sotto, si volta.',
  fine:{
   bene:{segno:'c12_voci_riunite',xp:40,titolo:'Tutte zitte',testo:'L\'ultima coppia tace, e il silenzio che resta non è la quiete di prima. È più piccolo, e onesto. Adesso si sente quello che le voci coprivano: un respiro solo, enorme, che parte da sotto l\'altare e finisce molto lontano.'},
   male:{segno:'c12_voci_chiamano',eco:1,titolo:'Chiamano',testo:'Le conchiglie rimaste cominciano tutte insieme. Non chiamano voi. Chiamano sotto. L\'acqua del pozzo, che non bagnava, vi lascia un anello scuro intorno alle caviglie.'}},
  poi:{
   testi:[{scena:'c12_scelta',req:{segno:'c12_voci_riunite'},testo:'La donna guarda la nicchia, e le conchiglie zitte. Per un attimo il sorriso le scivola. «Non lo aveva mai fatto nessuno», dice.'},
    {scena:'c12_scelta',req:{segno:'c12_voci_chiamano'},testo:'Avete ancora in testa una di quelle voci. Uno di voi la sta canticchiando, e non se ne accorge.'}],
   scelte:[{scena:'c12_voci',t:'Restate in ascolto del respiro, senza rispondere',req:{segno:'c12_voci_riunite'},prova:null,
    ok:{testo:'Contate il respiro come lo conterebbe Ilwen. Dentro ci sono tutti i nomi, uno sull\'altro, e dicono la stessa cosa: «Siamo nel corpo». Poi il respiro riprende il suo passo. Non vi ha sentiti. Non c\'era più nessuno a chiamarlo.',xp:90,segno:'c12_voci_ascoltate',vai:'c12_scelta'}}],
   pesi:[{scene:['c12_voci'],se:{segno:'c12_voci_riunite'},vita:.88,testo:'Le voci tacciono. Aurgon vi cerca a orecchio, e non trova niente.'}]}
 },
 c13_ingresso:{
  tipo:'candele',titolo:'Le candele di Noruun',
  testo:'Prima di lasciarvi passare, i Noruuni vi mettono in mano delle candele. Vanno accese dalla più bassa alla più alta, tutte, anche quelle degli altri. Nessuno vi spiega come si fa a sapere quando tocca a voi. È quella, la prova.',
  regola:'Qui non si parla. Neanche voi, al tavolo: niente numeri, niente gesti. Guardatevi, e aspettate il momento giusto.',
  regolaSolo:'Un Noruuno accende con te, e non ti dirà che candele ha. Più la tua è alta, più devi aspettare.',
  comincia:'Fate silenzio',ospite:'Il Noruuno',
  parole:{tocca:'Accendi la',mie:'Le tue candele',finite:'Le tue sono accese. Aspetta gli altri.',altri:'In mano agli altri',nessuna:'Guardate le vostre candele.'},
  sbaglio:'Una candela più bassa era ancora spenta. Si piega da sola, e i Noruuni abbassano gli occhi.',
  fine:{
   bene:{segno:'c13_silenzio_imparato',xp:30,titolo:'Tutte accese',testo:'L\'ultima luce sale fino in cima alla cera. I Noruuni non applaudono: si spostano di mezzo passo, tutti insieme, e tra loro si apre un corridoio che prima non c\'era. Il più anziano vi tocca il petto con due dita. Non la bocca: il petto.'},
   male:{segno:'c13_candele_storte',eco:1,titolo:'Il buio torna indietro',testo:'La cera si piega e le luci si spengono una dopo l\'altra, dall\'ultima alla prima. Nessuno vi rimprovera. Vi lasciano passare lo stesso, come si lascia passare chi non ha capito dove si trova.'}},
  poi:{
   testi:[{scena:'c13_cella',req:{segno:'c13_silenzio_imparato'},testo:'Quando entrate, i due Noruuni portano due dita al petto. Vi fanno posto accanto alla sedia.'},
    {scena:'c13_cella',req:{segno:'c13_candele_storte'},testo:'I due Noruuni non si voltano nemmeno. Per loro siete rumore.'}],
   scelte:[{scena:'c13_scena',t:'Posate due dita sul petto, e aspettate',req:{segno:'c13_silenzio_imparato'},prova:null,
    ok:{testo:'Il Noruuno con l\'ago vi guarda le mani. Poi guarda le sue. Posa l\'ago sul bracciolo, scioglie le caviglie dell\'uomo ed esce senza voltarsi. Nessuno ha detto una parola. Il testimone beve per primo.',xp:35,eco:-1,segno:'c13_testimone_liberato',vai:'c13_testimone'}}]}
 },
 c14_ceneri:{
  tipo:'schiera',titolo:'Nessuno si siede',
  testo:'Non hanno fretta. Il Cenere con il bordo spezzato alza la lanterna e aspetta che la fila si apra da sola. Dietro di voi il testimone respira piano. Dovete solo restare in piedi. È la cosa più pesante che vi abbiano chiesto.',
  regola:'Tenete in piedi abbastanza persone, e datevi il cambio: chi sta in piedi si stanca, chi siede riprende fiato. Chi crolla lascia un buco. Chi il Cenere sta fissando si stanca il doppio, e non se ne accorge: diteglielo.',
  regolaSolo:'Tenete in piedi almeno due persone, e fatele cambiare: chi sta in piedi si stanca, chi siede riprende fiato. Chi crolla lascia un buco. Chi il Cenere fissa si stanca il doppio.',
  comincia:'Alzatevi',
  parole:{servono:'In piedi',di:'ne servono',alza:'Alzati',siedi:'Siediti',alzaLui:'In piedi',siediLui:'Seduto',giu:'Riprende fiato',fissato:'Il Cenere lo fissa',fissatoSolo:'Il Cenere lo fissa',varco:'Il passo del Cenere',tieni:'La fila tiene',apre:'La fila si apre'},
  sbaglio:'Uno spazio, largo una spalla. Al Cenere basta.',
  fine:{
   bene:{segno:'c14_fila_tenuta',xp:45,titolo:'La lanterna si abbassa',testo:'Il Cenere guarda la fila un\'ultima volta, da una parte all\'altra, come si legge una riga. Poi fa mezzo passo indietro. Nessuno di voi si siede finché non lo ha fatto anche il testimone.'},
   male:{segno:'c14_fila_aperta',eco:1,titolo:'Passa',testo:'Non spinge. Cammina, e dove cammina non c\'è più nessuno. Si ferma davanti al testimone e gli sistema il colletto, con due dita. Poi si volta verso di voi e aspetta di sentire che cosa dite.'}},
  poi:{
   testi:[{scena:'c14_uscita',req:{segno:'c14_fila_tenuta'},testo:'Le gambe vi fanno male. Nessuno lo dice.'},
    {scena:'c14_uscita',req:{segno:'c14_fila_aperta'},testo:'Continuate a vedere quelle due dita sul colletto.'}],
   scelte:[{scena:'c14_ceneri',t:'Restate fermi, finché sono loro ad andarsene',req:{segno:'c14_fila_tenuta'},prova:null,
    ok:{testo:'Passa un tempo che nessuno conta, neanche Ilwen. Poi la fila dei Ceneri si gira, tutta insieme, e la luce della lanterna se ne va lungo il muro. Dalle nicchie escono le mani dei Noruuni, una alla volta, e vi tirano dentro.',xp:120,eco:-1,vai:'c14_nicchie'}}],
   pesi:[]}
 },
 c15_rito:{
  tipo:'nomi',titolo:'Un nome per respiro',
  testo:'L\'acqua vi arriva alle ginocchia. Il sacerdote dice il primo nome, e aspetta. Poi tocca a voi: uno per ciascuno, a turno, finché la marea è piena. L\'acqua tiene quelli che ha già sentito. A sentirli due volte si offende.',
  regola:'Quando tocca a te, scegli un nome che nessuno ha ancora detto e dillo ad alta voce. Gli altri possono fermarti: nessuno, da solo, se li ricorda tutti.',
  regolaSolo:'Scegli ogni volta un nome che non hai ancora detto. Dilli ad alta voce: aiuta.',
  comincia:'Entrate nell\'acqua',
  nomi:['Oreval','Orevan','Maruth','Maruk','Selka','Selda','Dorrin','Dorran','Ismer','Isner','Vaela','Vaelo','Tessun','Tessur','Brannoc','Brannar','Halven','Halvor','Ninne','Nirre','Kelan','Kelar','Edda','Ebba','Lorn','Lorne','Pherul','Pherun'],
  parole:{tuo:'Tocca a te. Quale non è ancora stato detto?',altrui:'recita. Ascolta, e ricordatelo.',voce:'Voce',male:'già detto',muto:'Nessun nome. L\'acqua sale di un dito.',dopo:'Poi'},
  sbaglio:'L\'acqua quel nome lo aveva già. Si alza di un dito, e a chi ha parlato manca la voce.',
  fine:{
   bene:{segno:'c15_nomi_tenuti',xp:30,titolo:'La marea è piena',testo:'L\'ultimo nome non affonda. Resta a galla accanto agli altri, in ordine, e per un momento li vedete tutti: una fila di luci basse che va verso il fondo. Il sacerdote chiude gli occhi. «Li avete tenuti», dice. Non lo diceva da anni.'},
   male:{segno:'c15_nomi_persi',eco:1,titolo:'L\'acqua ne ha avuto abbastanza',testo:'Aprite la bocca e non esce niente. L\'acqua vi arriva al petto, poi scende da sola. «Succede», dice il sacerdote, e finisce lui la fila, a bassa voce. Uno dei nomi che dice è il vostro.'}},
  poi:{
   testi:[{scena:'c15_sigillo',req:{segno:'c15_nomi_tenuti'},testo:'I nomi che avete detto vi vengono dietro, nell\'acqua del cunicolo. Una fila di luci basse, in ordine.'},
    {scena:'c15_sigillo',req:{segno:'c15_nomi_persi'},testo:'Il sacerdote parla piano e scandisce, come si fa con chi ha perso la voce.'},
    {scena:'c22_archivio',req:{segno:'c15_ysolde_tenuta'},testo:'Sul terzo registro, quello vuoto, la pietra è umida in un punto solo. Se ci posate la mano, sentite l\'acqua di Thessalor, e sotto un nome che il Concilio aveva bruciato.'},
    {scena:'c24_scontro_mente',req:{segno:'c15_ysolde_tenuta'},testo:'Arrivato a Ysolde Marrenth, si ferma. Cerca la riga e non la trova. «Questa», dice, «la tiene qualcun altro.»'}],
   scelte:[{scena:'c15_uscita',t:'Chiedete che l\'acqua tenga anche il nome di Ysolde',req:{segno:'c15_nomi_tenuti'},prova:null,
    ok:{testo:'Il sacerdote ci pensa a lungo. Poi vi fa cenno. Lo dite insieme, una volta sola: Ysolde Marrenth. Il nome scende di un palmo, si ferma, e si accende. «Adesso c\'è qualcuno che lo tiene», dice. «Bruciare un registro non basterà più.»',xp:30,eco:-1,segno:'c15_ysolde_tenuta',vai:'fine_capitolo'}}]}
 },
 c16_chiusa:{
  tipo:'corde',titolo:'Undici adepti, sette corde',
  testo:'Tuul cammina tra gli adepti e tiene il tempo. Non guarda mai due volte dalla stessa parte. Le corde scendono nell\'acqua e finiscono in sette anelli di ferro. Lì sotto si arriva solo trattenendo il fiato, e uno di voi deve restare con la testa fuori.',
  regola:'Chi ha la testa fuori vede dove guarderà Tuul, ma non le corde. Chi è sotto vede le corde, ma non Tuul. Parlatevi, scegliete un posto a testa, poi chi è fuori dà il via.',
  regolaSolo:'Scegli una corda e taglia un filo per volta. Dove guarda Tuul, non farti trovare.',
  comincia:'Entrate in acqua',
  parole:{vedetta:'Hai la testa fuori. Di\' agli altri dove guarda Tuul.',solo:'Scegli dove tagliare, lontano da dove guarda.',scegli:'Sei sott\'acqua. Scegli dove tagliare.',aspetta:'Aspetta il via di',mancano:'Non hanno ancora scelto',ora:'Adesso',libera:'libera',visti:'Quante volte può ancora vedervi',conta:'Giri di Tuul',guarda:'Tuul guarda qui',nessuno:'Tuul ha guardato altrove.',visto:'Tuul ha visto'},
  sbaglio:'La bacchetta si ferma a mezz\'aria. Tuul guarda l\'acqua, e conta di nuovo le teste.',
  fine:{
   bene:{segno:'c16_corde_tagliate',xp:50,titolo:'Un filo per corda',testo:'A ogni corda ne avete lasciato uno solo, il più sottile. Gli adepti l\'hanno sentito cedere e non hanno mosso le mani. Continuano a recitare, con la stessa voce. Però adesso vi guardano, tutti e undici, e aspettano.'},
   male:{segno:'c16_corde_viste',eco:1,titolo:'Un nome in più',testo:'Tuul si china e infila un braccio nell\'acqua fino alla spalla. Tira su un capo di corda tagliato, lo guarda, lo riannoda. Poi aggiunge un posto alla conta. «Dodici», dice, dalla vostra parte.'}},
  poi:{
   testi:[{scena:'c16_rivelazione',req:{segno:'c16_corde_tagliate'},testo:'Avete ancora la canapa sotto le unghie. Da sotto le assi le voci non tengono più lo stesso tempo.'},
    {scena:'c16_rivelazione',req:{segno:'c16_corde_viste'},testo:'Quando salite, Maelis non alza la testa. «Dodici», dice. Il numero era arrivato prima di voi.'}],
   scelte:[{scena:'c16_chiusa',t:'Fate cenno agli adepti: adesso',req:{segno:'c16_corde_tagliate'},prova:null,
    ok:{testo:'Undici corde si spezzano nello stesso momento, e fanno un rumore solo. Nessuno scappa. Si alzano, vanno da Tuul e gli passano la canapa intorno ai polsi, un giro a testa. Lui continua a contare. Arriva a undici, ricomincia, e nessuno gli risponde.',xp:520,eco:-1,segno:'c16_adepti_liberi',vai:'c16_rivelazione'}}],
   pesi:[{scene:['c16_chiusa'],se:{segno:'c16_corde_tagliate'},vita:.88,testo:'Tuul conta gli adepti, e il conto non gli torna.'}]}
 },
 c17_pianura:{
  tipo:'bilico',titolo:'Una catena sola',
  testo:'Il ballatoio finisce, e dall\'altra parte ne comincia uno uguale. In mezzo c\'è una lastra di ferro appesa a una catena sola, nel punto esatto dove la catena la prende. Ysmera la tocca con la canna. La lastra ci pensa, poi pende. «Ci si sale tutti», dice. «O nessuno.»',
  regola:'Ognuno conosce solo il suo peso, e quello delle cose che porta: ditelo. Conta il peso per la distanza dalla catena. Le due parti devono pareggiarsi, poi si passa tutti insieme.',
  regolaSolo:'Mettiti sulla lastra con quello che porti. Conta il peso per la distanza dalla catena: le due parti devono pareggiarsi.',
  comincia:'Salite sulla lastra',
  carichi:['Lo zaino','La fune','Il forziere','La lampada'],
  parole:{peso:'peso',scegli:'Tocca un peso chiaro, poi il suo posto',passa:'Muovetevi insieme',passaSolo:'Muoviti',aspetta:'Aspettate',lato1:'a sinistra',lato2:'a destra',molto:'La lastra si inclina di colpo',poco:'La lastra si inclina appena',catena:'Catena',togli:'Scendi'},
  sbaglio:'La lastra pende, il ferro urla, e tutto Xhorneth si ferma ad ascoltare.',
  fine:{
   bene:{segno:'c17_lastra_passata',xp:45,titolo:'Dritta',testo:'La lastra resta dritta come un tavolo. La attraversate in fila, un passo tutti insieme, poi un altro. Dall\'altra parte Ysmera vi aspetta già. Nessuno ha visto come ci è arrivata.'},
   male:{segno:'c17_lastra_caduta',eco:1,titolo:'Un anello si apre',testo:'Saltate. L\'ultimo lo tirate su per il collo della giacca. La lastra cade per molto tempo, e batte su ogni piano di celle, e a ogni piano qualcuno risponde battendo anche lui.'}},
  poi:{
   testi:[{scena:'c17_accampamento',req:{segno:'c17_lastra_passata'},testo:'Da qui si vede la lastra, sospesa nel buio. Non dondola neanche.'},
    {scena:'c17_accampamento',req:{segno:'c17_lastra_caduta'},testo:'In basso qualcuno sta ancora battendo sul ferro. Un colpo, una pausa, un colpo.'}],
   scelte:[{scena:'c17_pianura',t:'Tirate la lastra dalla vostra parte, perché nessuno vi segua',req:{segno:'c17_lastra_passata'},prova:null,
    ok:{testo:'La catena scorre senza un rumore. Zhurak arriva sul bordo opposto, conta le chiavi, conta voi, e poi il vuoto in mezzo. Ricomincia da capo. Stanotte dormirete con un lato coperto.',xp:80,eco:-1,vai:'c17_accampamento'}}],
   pesi:[{scene:['c17_accampamento'],se:{segno:'c17_lastra_passata'},vita:.92,testo:'Nessuno ha sentito passare la lastra. Vorgul si sveglia tardi.'}]}
 },
 c18_iscrizione:{
  tipo:'lettere',titolo:'Una lettera a testa',
  testo:'Sotto l\'iscrizione l\'osso è inciso fitto. Quattro nomi sono consumati fino alla riga, e lì sotto qualcosa pulsa, rosso, tra una vertebra e l\'altra. «Quelli non tengono più», dice Ysmera. Stacca un chiodo dal pilastro e ve lo dà. «Li conoscete. Riscriveteli.»',
  regola:'Uno di voi legge chi era. Le lettere del nome sono divise fra i telefoni, con qualcuna di troppo. Trovate il nome, poi incidetelo in ordine, una lettera alla volta.',
  regolaSolo:'Leggi chi era, trova il nome e incidilo in ordine, una lettera alla volta.',
  comincia:'Prendete il chiodo',
  nomi:[
   {nome:'Ysolde',chi:'Vi aspettava legata a una sedia di ferro.'},{nome:'Ilwen',chi:'Cordaia. Conta i respiri degli altri.'},{nome:'Aldous',chi:'Ha cinquantadue anni, e una figlia che conta.'},
   {nome:'Ysmera',chi:'Vi ha mostrato una mappa senza linee.'},{nome:'Aldric',chi:'Ali pallide, e una piuma bruciata sul cappello.'},{nome:'Maelis',chi:'Vi ha parlato come a figli attesi, con un libro mastro in mano.'},
   {nome:'Caldrith',chi:'Cappotto blu, guanti sottili. Vi ha pagati prima che scendeste.'},{nome:'Dolgrim',chi:'Un carrello che nessuno spinge.'},{nome:'Noruun',chi:'La città dove si parla con le mani.'},
   {nome:'Dolmor',chi:'Dove la roccia è calda come una fronte con la febbre.'},{nome:'Haldrim',chi:'Il posto da cui siete partiti.'},{nome:'Corvenne',chi:'Il posto dove portava la mappa di Ysmera.'}],
  parole:{legge:'legge chi era',tu:'Leggi agli altri chi era',nome:'Nome',tue:'Le tue lettere',nessuna:'Non hai più lettere per questo nome',osso:'Quanti sbagli regge ancora l\'osso'},
  sbaglio:'Il chiodo scivola e l\'osso si scheggia. Da sotto sale un fiato caldo, dolce.',
  fine:{
   bene:{segno:'c18_nomi_riscritti',xp:45,titolo:'Tengono',testo:'All\'ultima lettera il rosso si spegne, un tratto per volta, come una fila di finestre. Il gradino sotto i vostri piedi diventa freddo. Ysmera passa il pollice sui quattro nomi. «Scritti bene», dice. Lo dice come si dice di un punto di sutura.'},
   male:{segno:'c18_osso_scheggiato',eco:1,titolo:'L\'osso si apre',testo:'La crepa corre da un nome all\'altro e li unisce tutti. Il rosso si allarga. La scala dà un colpo solo, dal basso, come chi si gira nel sonno e urta il muro.'}},
  poi:{
   testi:[{scena:'c18_discesa',req:{segno:'c18_nomi_riscritti'},testo:'Il respiro è lento e regolare. Quattro nomi in più, e si sente la differenza.'},
    {scena:'c18_discesa',req:{segno:'c18_osso_scheggiato'},testo:'Il respiro non è regolare. Si ferma, riprende, si ferma. Qualcosa lo disturba, e siete voi.'}],
   scelte:[{scena:'c18_iscrizione',t:'Rileggete i quattro nomi scendendo, uno per rampa',req:{segno:'c18_nomi_riscritti'},prova:null,
    ok:{testo:'Uno per rampa, a mezza voce. A ogni nome Zhurak, dalle costole più alte, sposta un piede verso di voi e poi lo ritira. All\'ultimo gradino è ancora lassù, seduto, con la testa inclinata. Ascolta se ne avete altri.',xp:90,segno:'c18_iscrizione_letta',vai:'c18_discesa'}}],
   pesi:[{scene:['c18_iscrizione'],se:{segno:'c18_nomi_riscritti'},vita:.88,testo:'Le vertebre sotto Zhurak sono fredde, adesso. Si muove più piano.'}]}
 },

 c19_incrinatura:{
  tipo:'tasselli',titolo:'Le pietre delle soglie',
  testo:'Aldous non ce la fa da solo. Ilwen torna con le braccia piene: pietre di soglia, quelle con i nomi cancellati. «Non le aspetta più nessuno», dice. Ne avvicina una al bordo. La crepa si ferma, come chi sente un odore conosciuto.',
  regola:'Riempite la crepa con le pietre, senza lasciare buchi. Ognuno ha le sue: guardatele tutte insieme e decidete dove vanno, prima di posarle. Ogni pietra tolta allarga il bordo.',
  regolaSolo:'Riempi la crepa con le pietre, senza lasciare buchi. Guardale tutte, prima di posarle: ogni pietra tolta allarga il bordo.',
  comincia:'Prendete le pietre',
  parole:{posate:'Pietre',di:'di',gira:'Gira',togli:'Togli',bordo:'Quante volte potete ancora togliere una pietra',scegli:'Tocca una tua pietra, girala, poi trascinala o tocca la crepa.',finite:'Le tue pietre sono al loro posto. Aiuta gli altri.',altri:'Le altre'},
  sbaglio:'La pietra viene via con un pezzo di bordo attaccato. Da sotto sale aria calda.',
  fine:{
   bene:{segno:'c19_crepa_chiusa',xp:60,titolo:'Tiene',testo:'L\'ultima pietra entra con un rumore di porta. Il fumo si assottiglia, e poi non c\'è. Sulle soglie, dove i nomi erano cancellati, adesso si legge qualche lettera. Aldous ci appoggia l\'orecchio. «Dormono», dice.'},
   male:{segno:'c19_crepa_larga',eco:1,titolo:'Si allarga',testo:'Il bordo si sbriciola, e le pietre vanno giù tutte insieme, senza rumore. Ilwen le conta mentre cadono. Arriva a undici e smette, perché dal basso qualcuno conta con lei.'}},
  poi:{
   testi:[{scena:'c19_vael',req:{segno:'c19_crepa_chiusa'},testo:'Il suo cavallo mette uno zoccolo su una delle vostre pietre, si ferma, e la scavalca con cura.'},
    {scena:'c19_vael',req:{segno:'c19_crepa_larga'},testo:'La crepa, dietro di lui, è più larga di stamattina. Lui la guarda come si guarda una porta aperta.'}],
   scelte:[{scena:'c19_incrinatura',t:'Leggete ad alta voce le lettere che sono tornate',req:{segno:'c19_crepa_chiusa'},prova:null,
    ok:{testo:'Sono pezzi di nomi: una O, due lettere che potrebbero essere un cognome. Le leggete tutte. Oroc arriva con il suo timbro, ascolta fino in fondo, e non trova niente da tassare. Se ne va in punta di piedi, con tutti i piedi che ha.',xp:130,eco:-1,segno:'c19_cancello_chiuso',vai:'m3_voce'}}],
   pesi:[{scene:['c19_incrinatura'],se:{segno:'c19_crepa_chiusa'},vita:.9,testo:'La crepa è chiusa. Oroc non ha da dove tirare il fiato.'}]}
 },
 c20_offerta:{
  tipo:'tazze',titolo:'Tre tazze',
  testo:'«Prima di parlare di prezzi, un gioco», dice Venn. Capovolge le tazze sul banco e sotto una fa scivolare una moneta di lumite. «Se la trovate, vi leggo anche le righe piccole.» Comincia a spostarle. Ha più mani di prima, o sono solo più veloci.',
  regola:'Le maniche di Venn coprono quasi tutto: ognuno vede solo qualche scambio. Quando ne vedi uno, dillo subito ad alta voce, e seguite tutti la moneta a mente. Alla fine uno solo alza la tazza.',
  regolaSolo:'Segui la tazza con la moneta. Quando le mani di Venn si fermano, alzala.',
  comincia:'Guardategli le mani',
  parole:{mano:'Trovata',di:'di',guarda:'La moneta è qui',segui:'Dillo ad alta voce',segui0:'Ascolta gli altri',tocca:'Alza tu la tazza',altri:'alza la tazza. Diteglielo.',giusta:'La moneta è vostra.',vuota:'Vuota. Venn sospira.',pazienza:'Quanto gioca ancora con voi',con:'con'},
  sbaglio:'Sotto non c\'è niente. Neanche il segno di una moneta. «Peccato», dice Venn, e sembra dispiaciuto davvero.',
  fine:{
   bene:{segno:'c20_righe_piccole',xp:60,titolo:'Le righe piccole',testo:'Tre monete, in fila sul banco. Venn le guarda, poi guarda voi. Per la prima volta il sorriso arriva in ritardo. Volta il contratto e ci posa sopra la lente. «Un patto è un patto», dice. «Leggete pure.»'},
   male:{segno:'c20_monete_perse',eco:1,titolo:'Il banco vince',testo:'Le tazze tornano dritte, una dopo l\'altra, e in ognuna c\'è già il tè. Venn fa sparire la moneta nella manica. «Le righe piccole le scoprirete strada facendo», dice. «Come tutti.»'}},
  poi:{
   testi:[{scena:'c20_prezzo',req:{segno:'c20_righe_piccole'},testo:'Sul fondo del foglio, dove c\'era la lente, l\'inchiostro è ancora più grande del resto.'},
    {scena:'c20_prezzo',req:{segno:'c20_monete_perse'},testo:'Le tazze sono tre. Nessuno di voi riesce a guardarle senza contarle.'}],
   scelte:[{scena:'c20_offerta',t:'Leggete ad alta voce la riga più piccola',req:{segno:'c20_righe_piccole'},prova:null,
    ok:{testo:'«La parte che offre conserva una copia del nome.» Silenzio. Nel retro qualcuno smette di scrivere: Lisaeu posa la penna, si pulisce le mani nel grembiule, e per oggi ha finito. Venn riprende la lente. «Nessuno la legge mai», dice.',xp:140,segno:'c20_venn_smascherato',vai:'c20_prezzo'}}],
   pesi:[{scene:['c20_offerta'],se:{segno:'c20_righe_piccole'},vita:.9,testo:'Lisaeu ha copiato una riga sbagliata. L\'avete letta voi, giusta.'}]}
 },
 c21_ritmo:{
  tipo:'ritmo',titolo:'Il conto',
  testo:'La cenere si alza e si abbassa. È un conto, e qualcuno deve portarlo avanti. Ilwen vi prende il polso, uno per uno, e a ognuno lascia un numero. «Quando non si sente più», dice, «lo tenete voi.»',
  regola:'Ascoltate i primi quattro battiti, poi ognuno batte solo sul suo. Il polso si spegne sempre prima: contate insieme, ad alta voce.',
  regolaSolo:'Ascolta i primi quattro battiti, poi batti solo sui tuoi. Il polso si spegne sempre prima: conta ad alta voce.',
  comincia:'Tenete il conto',
  parole:{ascolta:'Ascoltate',conta:'Contate',batti:'Batti',crepe:'Quanto regge il conto'},
  sbaglio:'Un numero salta. L\'arco scricchiola da una parte sola.',
  fine:{
   bene:{segno:'c21_conto_tenuto',xp:45,titolo:'Il conto torna',testo:'Adesso il ritmo siete voi. La cenere vi viene dietro, con mezzo battito di ritardo, come un animale che ha deciso di fidarsi. Ilwen toglie le mani dal petto. Non tremano più. «Ecco», dice. «Così.»'},
   male:{segno:'c21_conto_perso',eco:1,titolo:'Saltate un numero',testo:'Uno di voi batte dove non c\'era niente, e per un secondo intero la cenere resta su. Poi ricade tutta insieme. Ilwen conta da sola, piano, finché il ritmo riprende. Ha le unghie bianche.'}},
  poi:{
   testi:[{scena:'c21_cancello',req:{segno:'c21_conto_tenuto'},testo:'State ancora contando, tutti, senza accorgervene. L\'arco si apre sul vostro tempo, non sul suo.'},
    {scena:'c21_cancello',req:{segno:'c21_conto_perso'},testo:'L\'arco si apre a scatti, un battito sì e uno no. Ilwen li conta anche per voi.'}],
   scelte:[{scena:'c21_ossa',t:'Prendete il conto al posto suo, un numero a testa',req:{segno:'c21_conto_tenuto'},prova:null,
    ok:{testo:'Lei dice uno. Due lo dite voi. Al tre Ilwen tace, e il conto va avanti lo stesso, da una bocca all\'altra, come l\'avete imparato fuori. Così non deve scordarsi niente: la strada di casa, la voce di sua madre, il nodo. Le mani, però, sono ancora le sue. A trecento le ossa si chiudono. Fuori, l\'ultimo numero che dite è il suo nome, e lo sapete tutti.',xp:180,eco:1,segni:['c21_nome_bruciato','c21_nome_tenuto'],scontro:['ymrik'],vai:'c21_dopo'}}],
   pesi:[{scene:['c21_ritmo'],se:{segno:'c21_conto_tenuto'},vita:.88,testo:'Gaul striscia fuori tempo. Voi no.'}]}
 },
 c22_archivio:{
  tipo:'indizi',titolo:'Il nome che manca',
  testo:'Sotto il registro vuoto c\'è un fregio: sei servi in fila, ognuno con quello che portava ai padroni. I volti sono consumati. Accanto sono incisi cinque nomi, e qualche riga su chi stava dove. Aldous conta le figure, poi i nomi. «Ne manca uno», dice. «Hanno tolto solo lui.»',
  regola:'Ognuno ha righe diverse sul suo telefono: leggetele ad alta voce. Mettete i nomi al loro posto, e lasciate senza nome il posto giusto. Si incide quando siete tutti d\'accordo.',
  regolaSolo:'Leggi le righe, metti i nomi al loro posto e lascia senza nome il posto giusto.',
  comincia:'Guardate il fregio',
  nomi:['Orsk','Veth','Ummar','Ishel','Dorran','Nibu','Sarre','Tolm','Quen','Hadda'],
  cose:[{id:'coppa',nome:'la coppa'},{id:'chiave',nome:'la chiave'},{id:'lanterna',nome:'la lanterna'},{id:'pane',nome:'il pane'},{id:'fune',nome:'la fune'},{id:'campana',nome:'la campana'}],
  parole:{nessuno:'senza nome',righe:'Le tue righe',scegli:'Tocca un nome, poi il suo posto',incidi:'Incidete',incidiSolo:'Incidi',aspetta:'Aspettate',reggono:'Nell\'ultima prova, al posto giusto erano',prove:'Quante prove restano prima che la pietra ceda'},
  sbaglio:'La pietra si sbriciola sotto lo scalpello. In fondo alla sala qualcuno sospira, con pazienza.',
  fine:{
   bene:{segno:'c22_fila_ricomposta',xp:60,titolo:'Sei',testo:'L\'ultima lettera entra nella pietra, e il fregio cambia peso. Adesso sono cinque servi con un nome e uno senza. Guardate in basso, sotto la sesta figura: ha lo scalpello in mano. La frase della parete l\'ha scritta lui.'},
   male:{segno:'c22_fila_persa',eco:1,titolo:'La pietra cede',testo:'Il fregio si stacca dal muro e va in polvere, dolce, sulla lingua di tutti. Restano sei paia di piedi. Aldous raccoglie un frammento con mezza mano sopra e non sa dove metterlo.'}},
  poi:{
   testi:[{scena:'c22_sera',req:{segno:'c22_fila_ricomposta'},testo:'Aldous ripete sottovoce cinque nomi. Dopo il quinto fa una pausa, lunga quanto un nome. Poi ricomincia.'},
    {scena:'c22_sera',req:{segno:'c22_fila_persa'},testo:'Avete ancora la polvere del fregio nelle pieghe dei vestiti. Aldous la spazzola via piano, dentro una mano, e non la butta.'}],
   scelte:[{scena:'c22_archivio',t:'Leggete i cinque nomi, e per il sesto fate silenzio',req:{segno:'c22_fila_ricomposta'},prova:null,
    ok:{testo:'Cinque nomi, uno alla volta. Al sesto tacete, tutti insieme, per il tempo che ci vorrebbe a dirlo. Il silenzio resta nella sala anche dopo. Poi, dalle vasche d\'argento, si sente l\'acqua che si muove.',xp:120,eco:-1,segno:'c22_servi_capiti',vai:'c22_coppa'}}],
   pesi:[{scene:['c22_archivio','c22_coppa'],se:{segno:'c22_fila_ricomposta'},vita:.9,testo:'Vhaalor chiama i servi. Cinque si voltano verso di voi, invece.'}]}
 },
 c23_trono:{
  tipo:'cerchi',titolo:'Il dio ha voglia di giocare',
  testo:'«Restate un momento», dice il dio-rospo. «Non viene mai nessuno.» Con un dito grande come una colonna libera tre cerchi di nomi dal mucchio e li spinge verso di voi. «Uno alla volta. Chi prende l\'ultimo, lo custodisce lui.»',
  regola:'A turno, voi e lui, togliete da un cerchio solo quanti nomi volete. Vince chi prende l\'ultimo nome. Prima di toccare, parlatene: ogni volta tocca a uno diverso di voi.',
  regolaSolo:'A turno, tu e lui, togliete da un cerchio solo quanti nomi volete. Vince chi prende l\'ultimo nome.',
  comincia:'Sedetevi per terra',
  nomi:['Orsk','Veth','Ummar','Ishel','Dorran','Nibu','Sarre','Tolm','Quen','Hadda','Ilvane','Brond'],
  consigli:['Ysmera, a bassa voce: «Quando restano due cerchi, lasciateglieli uguali. Poi rifate quello che fa lui.»','Ysmera: «Uno, due e tre. Se gli lasciate un cerchio da uno, uno da due e uno da tre, ha già perso.»'],
  parole:{tocca:'Tocca a te: scegli i nomi, tutti dallo stesso cerchio',altri:'allunga la mano. Diteglielo.',lui:'Il dio-rospo ne prende',dal:'dal',cerchio:['primo cerchio','secondo cerchio','terzo cerchio'],inizia:'Cominciate voi.',persa:'L\'ultimo lo prende lui. «Ancora», dice.',prendi:'Prendi',sonno:'Partite',nome:'nome',nomi:'nomi'},
  sbaglio:'Una lingua lunga e lenta raccoglie l\'ultimo nome dal pavimento. Per un attimo non ricordi il tuo.',
  fine:{
   bene:{segno:'c23_gioco_vinto',xp:70,titolo:'L\'ultimo è vostro',testo:'Il dio-rospo resta con il dito sospeso sul pavimento vuoto. Poi ride, e dalla volta cade polvere. «Tienilo bene», dice. È un nome corto, tiepido, di qualcuno che non conoscete. Pesa quanto un uccello.'},
   male:{segno:'c23_gioco_perso',eco:1,titolo:'Li tiene lui',testo:'Tre volte l\'ultimo nome sparisce tra le sue labbra, senza rumore. «Non siete bravi», dice il dio-rospo, gentile. «Ma siete rimasti.» Chiude un occhio, e l\'altro resta su di voi.'}},
  poi:{
   testi:[{scena:'c23_dopo',req:{segno:'c23_gioco_vinto'},testo:'Il nome che avete vinto è ancora caldo. Nella sala vuota è l\'unico rimasto, e lo portate voi.'},
    {scena:'c23_dopo',req:{segno:'c23_gioco_perso'},testo:'Dove c\'erano i tre cerchi del gioco il pavimento è più liscio.'}],
   scelte:[{scena:'c23_trono',t:'Posate il nome vinto in mezzo ai cerchi e chiedete di passare',req:{segno:'c23_gioco_vinto'},prova:null,
    ok:{testo:'Valkor alza il libro, cerca il nome, e lo trova già scritto. Per una volta il conto torna. Il dio-rospo tira indietro una zampa quel tanto che basta. «Chi custodisce può passare», dice. «È sempre stata l\'unica regola.»',xp:220,eco:-1,vai:'c23_cerchi'}}],
   pesi:[{scene:['c23_trono'],se:{segno:'c23_gioco_vinto'},vita:.9,testo:'Valkor cerca il vostro nome, e trova quello che avete vinto.'}]}
 },
 c24_scontro_mente:{
  tipo:'registro',titolo:'Il registro',
  testo:'Nyarlathotep si siede sul pavimento d\'ombra e apre un libro. «La vostra storia», dice. «L\'ho copiata io. Vi leggo qualche riga.» Sorride. «Qualcuna l\'ho migliorata.»',
  regola:'Dite se la riga è vera o se l\'ha cambiata lui. La risposta vale solo quando siete tutti d\'accordo. Parlatene: ognuno ricorda un pezzo.',
  regolaSolo:'Di\' se la riga è vera o se l\'ha cambiata lui.',
  comincia:'Ascoltatelo',
  righe:[
   {a:'c01_cassa_aperta',b:'c01_cassa_sigillata',fa:'Haldrim. La cassa l\'avete aperta, e ci avete guardato dentro.',fb:'Haldrim. La cassa l\'avete richiusa com\'era.'},
   {fa:'Prima ancora di scendere, qualcuno vi aveva già pagati.',fb:'Siete scesi per conto vostro. Nessuno vi aveva pagati.'},
   {a:'c02_sedia_aperta',b:'c02_sedia_forzata',fa:'La sedia di ferro. Le serrature le avete aperte una per una, nell\'ordine giusto.',fb:'La sedia di ferro. L\'ordine non l\'avete trovato, e i ferri li avete forzati.'},
   {fa:'La Maestra era legata a una sedia di ferro.',fb:'La Maestra era chiusa in un pozzo.'},
   {a:'c03_nave_salva',b:'c03_nave_persa',fa:'Vessarak. La nave appesa l\'avete tirata su, con la gente sopra.',fb:'Vessarak. La nave appesa vi è caduta.'},
   {a:'c03_aldric_mano',b:'c03_aldric_rifiutato',fa:'Ad Aldric avete stretto la mano.',fb:'Aldric vi ha offerto protezione, e gli avete detto di no.'},
   {a:'c03_lumite_bruciata',b:'c03_lumite_intatta',fa:'Vi hanno dato un frammento di lumite, per il freddo. L\'avete bruciato.',fb:'Vi hanno dato un frammento di lumite, per il freddo. L\'avete lasciato intero.'},
   {fa:'Ilwen contava. Contava sempre.',fb:'Ilwen cantava. Cantava sempre.'},
   {a:'c04_piazza_parlato',b:'c04_piazza_taciuta',fa:'La piazza di Vessarak, l\'uomo al palo. Uno di voi si è fatto avanti.',fb:'La piazza di Vessarak, l\'uomo al palo. Siete rimasti zitti con gli altri.'},
   {a:'c04_nome_dato',b:'c04_nome_negato',fa:'Ysmera voleva un nome da bruciare. Glielo avete dato.',fb:'Ysmera voleva un nome da bruciare. Glielo avete negato.'},
   {a:'c05_prigioniero_ceduto',b:'c05_prigioniero_salvato',fa:'Il cantiniere nella gabbia. Lo avete consegnato.',fb:'Il cantiniere nella gabbia. Vi siete rifiutati di venderlo.'},
   {a:'c06_subito',b:'c06_riposo',fa:'Dopo il sogno siete partiti subito, senza un giorno di riposo.',fb:'Dopo il sogno vi siete fermati un giorno intero a riposare.'},
   {a:'c07_nomi_letti',b:'c07_nomi_ignorati',fa:'L\'archivio di Dolmor. I nomi sulla roccia li avete letti.',fb:'L\'archivio di Dolmor. Non avete toccato niente, e non avete letto.'},
   {a:'c09_ferita_curata',b:'c09_nome_tenuto',fa:'La ferita, sulle passerelle di Ymrath. L\'avete pagata con un nome.',fb:'La ferita, sulle passerelle di Ymrath. Ve la siete curata da soli.'},
   {a:'c10_condannato_salvo',b:'c10_condannato_bruciato',fa:'L\'uomo sulla catasta. Lo avete tolto dal fuoco.',fb:'L\'uomo sulla catasta. È bruciato, e voi eravate lì.'},
   {a:'c11_stigma_mostrato',b:'c11_stigma_nascosto',fa:'A Selvane avete mostrato lo Stigma a testa alta.',fb:'A Selvane lo Stigma lo avete rimesso sotto il guanto.'},
   {a:'c13_testimone_liberato',b:'c13_testimone_lasciato',fa:'Noruun, l\'uomo sulla sedia, gli aghi. Li avete fermati.',fb:'Noruun, l\'uomo sulla sedia, gli aghi. Avete lasciato che continuassero.'},
   {a:'c14_giurato',b:'c14_prima_scendere',fa:'Usciti dalle catacombe, avete giurato di fermare il Concilio.',fb:'Usciti dalle catacombe, avete detto che prima andava finita la discesa.'},
   {fa:'Aldous è il padre di Ilwen.',fb:'Aldous era il maestro di Ilwen.'},
   {a:'c15_nomi_tenuti',b:'c15_nomi_persi',fa:'I nomi nell\'acqua, a Thessalor. Li avete detti tutti senza ripeterne uno.',fb:'I nomi nell\'acqua, a Thessalor. Vi è mancata la voce prima della fine.'},
   {a:'c16_adepti_liberi',b:'c16_adepti_taciuti',fa:'Gli adepti legati sotto le assi. Avete tagliato le corde.',fb:'Gli adepti legati sotto le assi. Siete rimasti sott\'acqua finché non hanno finito.'},
   {a:'c16_corde_tagliate',b:'c16_corde_viste',fa:'Tuul e la sua conta. Sott\'acqua non vi ha trovati.',fb:'Tuul e la sua conta. Vi ha visti nell\'acqua, e ha detto dodici.'},
   {a:'c18_vene_chiuse',b:'c18_vene_aperte',fa:'Le vene sotto il Cancello. Le avete chiuse.',fb:'Le vene sotto il Cancello. Ne avete raccolto la lumite, e le avete lasciate aperte.'},
   {a:'c19_debito_pagato',b:'c19_debito_rifiutato',fa:'Vael vi ha chiesto di aprire il Cancello. Lo avete aperto.',fb:'Vael vi ha chiesto di aprire il Cancello. Gli siete rimasti davanti.'},
   {a:'c20_offerta_accettata',b:'c20_offerta_rifiutata',fa:'Nella mia bottega avete preso la penna.',fb:'Nella mia bottega avete rifiutato l\'offerta.'},
   {fa:'Il Cancello è fatto di ossa.',fb:'Il Cancello è fatto di ferro.'},
   {a:'c22_servo_con_voi',b:'c22_servi_comandati',fa:'I servi dai mille occhi vi hanno dato una coppa. Ci avete messo la vostra acqua.',fb:'I servi dai mille occhi vi hanno dato una coppa. Avete risposto con un ordine.'},
   {fa:'Il mio cappotto era blu.',fb:'Il mio cappotto era rosso.'}],
  parole:{vero:'È andata così',falso:'L\'ha cambiata lui',discordi:'Non siete d\'accordo. Parlatene.',aspetta:'Aspetti gli altri',eraVera:'Era vera.',eraFalsa:'L\'aveva cambiata lui.',memoria:'Quanto vi resta della vostra storia'},
  sbaglio:'Lui segna la riga con l\'unghia. Adesso la ricordate come l\'ha scritta.',
  fine:{
   bene:{segno:'c24_memoria_tenuta',xp:120,titolo:'La vostra versione',testo:'Lui volta pagina, e la pagina dopo è bianca. La guarda a lungo. «Non è possibile», dice, e per la prima volta la voce è una sola. Il libro pesa meno, nelle sue mani. Il resto lo state tenendo voi.'},
   male:{segno:'c24_memoria_incrinata',eco:2,titolo:'La sua versione',testo:'Le righe si chiudono una sull\'altra. Adesso qualcuno di voi ricorda una cosa che non ha fatto, e ne è sicuro. «Ecco», dice lui, e chiude il libro con due dita. «Molto meglio.»'}},
  poi:{
   testi:[{scena:'c24_nome',req:{segno:'c24_memoria_tenuta'},testo:'Il libro è a terra, aperto. Le righe sono scritte con la vostra calligrafia.'},
    {scena:'c24_nome',req:{segno:'c24_memoria_incrinata'},testo:'Vi guardate, e per un momento ognuno controlla di sapere il nome degli altri.'}],
   scelte:[{scena:'c24_scontro_mente',t:'Leggetegli voi la riga dopo',req:{segno:'c24_memoria_tenuta'},prova:null,
    ok:{testo:'Gli togliete il libro di mano. La riga dopo non c\'è, e la dite lo stesso: che cosa farete adesso, uno per uno. Lui cerca la pagina dove l\'ha scritto. Non l\'ha scritto.',xp:150,eco:1,segno:'c24_venn_sconfitto',scontro:['nyarlathotep'],vai:'c24_nome'}}],
   pesi:[{scene:['c24_scontro_mente'],se:{segno:'c24_memoria_tenuta'},vita:.9,testo:'Il registro lo tenete voi. Lui deve inventare.'}]}
 }
};
const segni=()=>Object.values(GIOCHI).flatMap(g=>Object.values(g.fine).map(f=>f.segno)).filter(Boolean);
const API={GIOCHI,segni};
if(typeof module!=='undefined')module.exports=API;else root.SQ_GIOCHI_V2=API;
})(typeof globalThis!=='undefined'?globalThis:this);
