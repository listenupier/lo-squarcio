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
    ok:{testo:'Lei dice uno. Due lo dite voi. Al tre Ilwen tace, e il conto va avanti lo stesso, da una bocca all\'altra, come l\'avete imparato fuori. Le mani le si aprono da sole. A trecento le ossa si chiudono, e dentro non c\'è rimasto nessuno.',xp:180,eco:1,segno:'c21_ilwen_salvata',scontro:['ymrik'],vai:'c21_dopo'}}],
   pesi:[{scene:['c21_ritmo'],se:{segno:'c21_conto_tenuto'},vita:.88,testo:'Gaul striscia fuori tempo. Voi no.'}]}
 }
};
const segni=()=>Object.values(GIOCHI).flatMap(g=>Object.values(g.fine).map(f=>f.segno)).filter(Boolean);
const API={GIOCHI,segni};
if(typeof module!=='undefined')module.exports=API;else root.SQ_GIOCHI_V2=API;
})(typeof globalThis!=='undefined'?globalThis:this);
