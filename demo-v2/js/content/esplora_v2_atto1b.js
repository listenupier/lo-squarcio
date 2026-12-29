/* Il Baratro v2 — luoghi a stanze dell'atto I, seconda parte: capitolo 5 (com'è fatto un luogo: js/content/esplora_v2.js e docs/superpowers/specs/2026-12-29-capitolo-5-a-stanze-design.md).
   I segni sono quelli delle scene che il luogo racconta: i capitoli dopo li leggono (js/content/conseguenze_v2.js, indole_v2.js). */
(function(root){
const rettangolo=(x0,x1,y0,y1)=>{const l=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)l.push({x,y});return l};
const MAELIS={razza:'umano',genere:'f',classe:'warlock',veste:2,look:{pelle:0,capelli:'treccia',crini:'argento',barba:'nessuna',stoffa:'fumo',segno:'nessuno',alto:0,largo:0,cappuccio:false}};
const CANTINIERE={razza:'umano',genere:'m',classe:'barbaro',veste:0,look:{pelle:0,capelli:'corti',crini:'castano',barba:'corta',stoffa:'avorio',segno:'nessuno',alto:0,largo:1,cappuccio:false}};
const CUSTODE={razza:'umano',genere:'f',classe:'ladro',veste:1,look:{pelle:1,capelli:'rasati',crini:'nero',barba:'nessuna',stoffa:'muschio',segno:'nessuno',alto:1,largo:0,cappuccio:false}};
const CENERE={razza:'umano',genere:'m',classe:'ladro',veste:1,look:{pelle:0,capelli:'rasati',crini:'nero',barba:'nessuna',stoffa:'fumo',segno:'nessuno',alto:1,largo:0,cappuccio:true}};

/* ---- Capitolo 5. La sera: il padiglione di Maelis. Si beve, si legge, si guarda che cosa c'è appeso ai rami ---- */
const c05_padiglione={
 nome:'Il padiglione di Corvenne',calmo:true,partenza:'b',inizio:{x:3,y:3},luce:1,
 pianta:[
  'BbbBbbB#LlLLllL',
  'bbbbbbb#lllllll',
  'bbbbbbb1lllllll',
  'BbbbbbB#LlllllL',
  '###2#######3###',
  'SssSssS#OoooooO',
  'sssssss4ooooooo',
  'SssSssS#OooOooO'],
 stanze:{
  b:{nome:'La biblioteca',suolo:'tappeto',dietro:'Tazze che si toccano, piano.',entra:'Un padiglione di legno chiaro, pieno di polvere e di libri tutti uguali, senza titolo. Maelis Ornavane vi ha ascoltati fino in fondo. Adesso riempie una tazza, una sola, e la tiene a mezz\'aria.'},
  l:{nome:'La stanza dei conti',suolo:'legno',dietro:'Una pagina che gira. Poi una penna.',entra:'Una scrivania e un libro mastro grande come una porta. Ogni riga ha un nome, una data, un importo.'},
  s:{nome:'La serra degli innesti',suolo:'terra',dietro:'Qualcosa che cresce, e si sente.',entra:'Rami giovani legati a tronchi vecchi, con strisce di lino. Sul lino ci sono delle iniziali.'},
  o:{nome:'La loggia delle gabbie',suolo:'lastre',dietro:'Ferro che dondola.',entra:'Da qui si vede tutto il frutteto. Ai rami sono appese gabbie di ferro, vuote. Una, in fondo, non lo è.'}},
 arredi:[{id:'tavolino',forma:'scrivania',x:3,y:0},{id:'lib1',forma:'libreria',x:6,y:3},{id:'lamp1',forma:'lampione',x:0,y:3},
  {id:'scr',forma:'scrivania',x:10,y:0},{id:'reg1',forma:'registri',x:8,y:0},{id:'reg2',forma:'registri',x:14,y:0},{id:'arm1',forma:'armadio',x:8,y:3},{id:'lamp2',forma:'lampione',x:14,y:3},
  {id:'alb1',forma:'albero',x:0,y:5},{id:'alb2',forma:'albero',x:6,y:7},{id:'alb3',forma:'albero',x:6,y:5},{id:'vas1',forma:'vasca',x:0,y:7},
  {id:'gab1',forma:'gabbia',x:8,y:5},{id:'gab2',forma:'gabbia',x:8,y:7},{id:'lamp3',forma:'lampione',x:14,y:7}],
 passi:[
  {tipo:'scelta',id:'te',testo:'Maelis vi porge una tazza: andatele accanto'},
  {tipo:'scelta',id:'libro',guida:true,testo:'Maelis vi aspetta davanti al libro dei conti: andatele accanto',titolo:'Si alza',annuncio:'Maelis posa la teiera e passa nella stanza accanto. «Venite, cari. Ho una verità e un conto. Il conto lo pagate voi.» Non ha fretta: prima, se volete, guardatevi intorno.'}],
 persone:[],
 sapute:[
  {segno:'c05_maelis_convinta',testo:'Un mazzo di chiavi è rimasto sul tavolo, accanto allo zucchero. Maelis non lo guarda.'},
  {segno:'c05_maelis_sospetta',testo:'Fuori, una donna alta passa tra gli alberi e controlla i lucchetti, uno per uno.'}],
 scelte:[
  {id:'te',x:3,y:0,celle:[{x:2,y:0},{x:3,y:0}],aspetto:MAELIS,volto:'art/storia/maelis.webp',sparisce:true,nome:'Maelis Ornavane',testo:'Sessantun anni, un abito nero, un anello da vedova. La tazza che vi porge è calda, e il piattino non trema.',vie:[
   {n:'Bevete il tè',d:'tutti riprendono un po\' di Vita',segno:'c05_te_bevuto',fa:'medica',xp:10,parola:'beve',testo:'È dolce, e caldo oltre il dovuto. Maelis annuisce, soddisfatta come per un conto.'},
   {n:'Rifiutate il tè',d:'lei se lo segnerà',segno:'c05_patto_rifiutato',parola:'rifiuta',testo:'Ritira la tazza senza fretta. «Come volete, cari. Il tè si fredda, la verità no.»'},
   {n:'Chiedete perché vi aspettava',d:'forse risponde davvero',prova:{ab:'persuasione',cd:13},segno:'c05_porta_aperta',xp:15,parola:'chiede',testo:'«Perché a Haldrim ho lasciato una porta aperta. E voi siete passati.»',ko:{san:2,testo:'«Alla mia età si aspettano tutti.» Il tè ha un sapore di ferro.'}},
   {n:'«Quegli innesti sono dei Broli»',d:'solo un elfo riconosce la mano',solo:{razza:'elfo'},segno:'c05_porta_aperta',xp:20,parola:'riconosce',testo:'La stessa mano, la stessa lama obliqua. Quegli alberi vengono dalla casa che ha cacciato la tua. Maelis versa il tè più piano. «Speravo che non lo notasse nessuno.»'}]},
  {id:'libri',x:0,y:0,forma:'libreria',nome:'I libri senza titolo',testo:'Tutti uguali, tutti della stessa altezza. Uno solo è consumato sul dorso.',vie:[
   {n:'Aprite quello consumato',d:'meglio adesso che dopo',prova:{ab:'indagare',cd:12},xp:15,parola:'sfoglia',testo:'È un libro di ricette. Per il tè, per le conserve, per far dormire una casa intera. Sull\'ultima pagina la dose è corretta a matita: «per otto».',ko:{san:2,testo:'Le pagine sono bianche. Mentre lo rimetti a posto, qualcuno alle tue spalle dice: «Quello no, caro».'}},
   {n:'Lasciateli in fila',d:'e guardate la polvere',parola:'guarda',testo:'La polvere è dappertutto, tranne che per terra, in una riga dritta dalla porta alla serra. Lì passa qualcuno, tutte le notti.'}]},
  {id:'innesti',x:3,y:5,forma:'albero',nome:'L\'albero con tre nomi',testo:'Tre rami diversi su un tronco solo, e tre targhette. I frutti sono già gonfi, qui dentro. Quando vi avvicinate si girano.',vie:[
   {n:'Guardate da che parte si girano',d:'servirà, là fuori',prova:{ab:'natura',cd:12},segno:'c05_lato_buono',xp:15,parola:'osserva',testo:'Seguono il passo, non la voce. Se si va piano, e dal lato senza frutti, l\'albero resta di spalle.',ko:{san:2,testo:'Uno si apre appena. Dentro c\'è qualcosa che somiglia a dei denti da latte.'}},
   {n:'Leggete le targhette',d:'+10 XP, costa 2 di Eco',xp:10,san:2,parola:'legge',testo:'Un cognome del Concilio, un cognome del porto, e uno raschiato via. La data è la stessa per tutti e tre.'}]},
  {id:'custode',x:13,y:5,celle:[{x:13,y:5}],aspetto:CUSTODE,sparisce:true,nome:'La donna dei lucchetti',testo:'Ha un anello di chiavi e nessuna voglia di parlare. Controlla la gabbia in fondo dalla ringhiera, una volta ogni venti respiri.',vie:[
   {n:'Fatela parlare dei suoi alberi',d:'l\'argano resterà aperto',prova:{ab:'persuasione',cd:12},segno:'c05_lucchetti',xp:15,parola:'chiede',testo:'Ne parla per un quarto d\'ora. Di come si lega, di quanto si aspetta. Quando se ne va, il fermo dell\'argano è ancora aperto, e lei non se n\'è accorta.',ko:{testo:'«Sono alberi», dice. Torna a contare.'}},
   {n:'Contate i suoi giri',d:'+10 XP: saprete quando passa',segno:'c05_lucchetti',san:2,xp:10,parola:'conta',testo:'Venti respiri, e ricomincia. Al diciannovesimo guarda sempre dalla stessa parte. Al terzo giro vi accorgete che respirate con lei.'},
   {n:'Lasciatela lavorare',d:'non è con voi che ce l\'ha',parola:'lascia',testo:'Vi passa accanto e, senza fermarsi, raddrizza il mantello a uno di voi.'}]},
  {id:'gabbie',x:11,y:7,forma:'gabbia',nome:'Una gabbia vuota',testo:'È bassa: chi ci sta dentro non può alzarsi. Il fondo è pulito, spazzato da poco.',vie:[
   {n:'Guardate che cosa c\'è scritto sul fondo',d:'costa 2 di Eco',san:2,xp:15,parola:'legge',testo:'Nove tacche, poi un nome, poi altre nove. Il nome è di chi ha spazzato.'},
   {n:'Chiudete lo sportello',d:'così non aspetta più nessuno',xp:5,parola:'chiude',testo:'Lo sportello scatta. In tutto il frutteto, una dopo l\'altra, le altre gabbie smettono di dondolare.'}]},
  {id:'libro',da:1,compare:true,x:11,y:0,aspetto:MAELIS,volto:'art/storia/maelis.webp',nome:'Maelis, davanti al libro',testo:'«Il Concilio tiene i conti. Il Lutto di Aldrenn è una voce di bilancio, cari. Ve la mostro, se mi consegnate un uomo.» Il dito è fermo su un nome: uno che i Ceneri tengono qui, e che sa troppo.',vie:[
   {n:'Chiedete chi è il prigioniero',d:'meglio saperlo prima',segno:'c05_cantiniere_saputo',xp:10,parola:'chiede',testo:'«Un cantiniere che ha visto il corpo muoversi. Non è un uomo cattivo. Non è un uomo utile.»'},
   {n:'Studiate la pagina del libro',d:'mentre lei parla',prova:{ab:'indagare',cd:14},segno:'c05_conto_letto',xp:20,parola:'legge',testo:'Molti nomi hanno una crocetta. Accanto a Ysolde Marrenth c\'è una crocetta, e la data di ieri.',ko:{san:2,testo:'I numeri si confondono. Ricordate solo la cifra in fondo, che è enorme.'}},
   {n:'Rifiutate di parlare di prigionieri',d:'lei se lo segnerà',segno:'c05_patto_rifiutato',parola:'rifiuta',testo:'Maelis chiude il libro. «È un peccato. Ne riparleremo.»'},
   {n:'Prendete le chiavi accanto allo zucchero',d:'l\'argano sarà più facile',se:'c05_maelis_convinta',segno:'c05_chiavi_prese',xp:40,parola:'prende',testo:'Il mazzo pesa più di quanto dovrebbe. Maelis volta la pagina proprio in quel momento. Se si è accorta delle chiavi, non lo dice.'},
   {n:'Leggi il libro al contrario',d:'solo chi è stato archivista',solo:{background:'archivista'},segno:'c05_conto_letto',xp:25,parola:'legge',testo:'A Velmar si impara a leggere dal lato sbagliato del banco. Le entrate sono persone, le uscite sono inverni caldi. Maelis se ne accorge tardi, e chiude il libro con più forza del necessario.'}]}],
 vinto:'«Pensateci all\'aria aperta», dice Maelis, e vi apre la porta sul frutteto. È già notte. «È nella gabbia in fondo. State attenti ai frutti, cari. Quest\'anno sono maturi presto.»'
};

/* ---- La notte: il frutteto. Si cala la gabbia, si decide di un uomo, e lo si porta dalla parte che si è scelta ---- */
const c05_frutteto={
 nome:'Il frutteto di Corvenne',partenza:'v',inizio:{x:7,y:8},
 pianta:[
  'MmmM#GgGgG#FffF',
  'mmmm#ggggg2ffff',
  'mmmm#ggggg#fFff',
  'Mmmm#ggggG#ffff',
  '#5#####6####7##',
  'AaaA#VvvvV#CccC',
  'aaaa#vvvvv#cccc',
  'aaaa3vvvvv4cccc',
  'aaaA#vvvvv#cccc',
  'AaaA#VvvvV#CccC'],
 stanze:{
  v:{nome:'Il viale degli innesti',suolo:'terra',dietro:'Foglie che si voltano.',entra:'Gli alberi sono in fila, come a tavola. Hanno frutti grossi, tesi, e qualcuno ha una piega che sembra una bocca. Più avanti, nel buio, il ferro di una gabbia cigola.'},
  g:{nome:'La radura della gabbia',suolo:'paglia',dietro:'Un uomo che respira col naso rotto.',entra:'La gabbia è appesa a tre metri, a un ramo grosso come una trave. Dentro c\'è un uomo con la camicia strappata. In basso, l\'argano. Sul tronco, una croce incisa da poco.'},
  f:{nome:'Gli alberi con la faccia',suolo:'melma',dietro:'Qualcosa di maturo che cade, e non rimbalza.',entra:'Qui i frutti sono ovunque, anche per terra. Quelli sui rami girano piano, seguendo i vostri passi.'},
  c:{nome:'Il cancello dei Ceneri',suolo:'selciato',dietro:'Due persone che non parlano tra loro.',entra:'Un cancello di ferro, una lanterna, due maschere di ceramica. Aspettano una consegna. Non guardano voi: guardano dietro di voi.'},
  a:{nome:'Il ricovero degli attrezzi',suolo:'legno',dietro:'Lame appese che si toccano.',entra:'Cesoie, corde, strisce di lino con le iniziali già cucite. Su uno scaffale ci sono le vostre.'},
  m:{nome:'La breccia nel muro',suolo:'lastre',dietro:'Vento, finalmente.',entra:'Le radici hanno spaccato il muro. Dall\'altra parte c\'è una strada, e nessuno che la guarda.'}},
 frutti:[{x:6,y:6},{x:8,y:7},{x:6,y:2},{x:8,y:3},{x:11,y:2},{x:13,y:1},{x:12,y:3},{x:11,y:6},{x:2,y:3},{x:1,y:6}],
 passi:[
  {tipo:'lavora',guida:true,testo:'Calate la gabbia con l\'argano, nella radura'},
  {tipo:'scelta',id:'gabbia',guida:true,respiro:12,testo:'La gabbia è a terra: andate accanto al cantiniere, e decidete',titolo:'La gabbia tocca terra',annuncio:'L\'uomo non prova a scappare. «Sono il cantiniere di Haldrim. Ho visto il corpo. Non ho detto a nessuno.» Vi mostra le mani legate. Tocca a voi decidere da che parte si va.'},
  {tipo:'arriva',guida:true,porta:true,segue:'gabbia',conChi:'lo guida',respiro:12,celle:rettangolo(0,2,0,2).filter((q)=>q.x+q.y>0),testo:'Portatelo alla breccia nel muro',titolo:'Via di qui',annuncio:'Dietro il ricovero degli attrezzi il muro è spaccato. Deve arrivarci chi guida il cantiniere, con almeno due di voi su tre. I frutti hanno cominciato a girarsi.',
   bivio:[{se:'c05_prigioniero_ceduto',celle:rettangolo(12,14,6,8),testo:'Portatelo al cancello dei Ceneri',titolo:'Una consegna',annuncio:'Il cancello è vicino, e qualcuno vi aspetta. Deve arrivarci chi guida il cantiniere, con almeno due di voi su tre. Lui cammina senza farsi tirare. È quasi peggio.'}]},
  {tipo:'scelta',id:'alba',guida:true,quiete:true,testo:'È l\'alba: Maelis è sul viale, andatele accanto',titolo:'All\'alba',annuncio:'L\'alba sale come una cosa lenta e grigia. Maelis cammina tra gli alberi senza sporcarsi le scarpe. «Il corpo si è mosso, cari. Anni fa. Il Concilio ha bruciato chi lo aveva visto. Una domanda ve la devo.»'},
  {tipo:'scelta',id:'ponte',guida:true,quiete:true,testo:'Il sentiero per il ponte è aperto: decidete come andarvene',titolo:'Dopo il patto',annuncio:'Maelis vi stringe la mano con le due sue, calde, sottili. Poi torna verso il padiglione, e gli alberi si spostano per farla passare.'}],
 rito:{id:'argano',forma:'argano',x:9,y:0,nome:'L\'argano della gabbia',comando:'Girate la manovella',serve:(n)=>(n===1?3:n<=4?4:5),
  prova:{ab:['atletica','rapidita_mano','furtivita','sopravvivenza'],cd:12,allarme:1,si:'{eroe} dà un giro di manovella, e la gabbia scende di un palmo.',no:'A {eroe} scappa la manovella. La catena corre, il ferro urla, e tutto il frutteto si volta.'},
  fatto:{xp:25,titolo:'La gabbia tocca terra',testo:'L\'ultima maglia passa senza rumore. Lo sportello non è nemmeno chiuso a chiave: non serviva, lassù.'}},
 tane:['f','g','a'],quanti:(n)=>(n>=6?2:1),arrivi:(n)=>(n>=6?3:n>=4?2:1),
 pesoXp:1.3,
 botola:{x:13,y:2,nome:'le radici',esce:'si stacca dal ramo e cade in piedi'},
 persone:[],
 sapute:[
  {segno:'c05_chiavi_prese',lavoro:2,testo:'Una delle chiavi di Maelis apre il freno dell\'argano: due giri sono già fatti.'},
  {segno:'c05_lucchetti',lavoro:1,testo:'Il fermo dell\'argano è rimasto aperto: un giro è già fatto.'},
  {segno:'c05_lato_buono',indizi:1,testo:'Sapete da che parte guardano i frutti: un indizio in più.'},
  {segno:'c05_maelis_sospetta',allarme:3,testo:'Maelis non vi ha creduto, e il frutteto lo sa. L\'allarme parte da 3.'},
  {segno:'c03_aldric_debito',indizi:1,testo:'La scorta di Aldric è rimasta sotto gli alberi, e ne ha già mandati via due: un indizio in più.'}],
 scelte:[
  {id:'lato',x:12,y:2,forma:'albero',nome:'L\'albero più vecchio',testo:'Ha i frutti tutti da una parte, come una faccia ha gli occhi.',vie:[
   {n:'Passate dal lato senza frutti',d:'se riesce, i frutti si richiudono tutti',prova:{ab:'sopravvivenza',cd:12},segno:'c05_tazza_r3',fa:'spoglia',xp:20,parola:'aggira',testo:'A quattro zampe, nel fango, dietro la schiena dell\'albero. I rami si portano via i mantelli. Poi, uno alla volta, i frutti si sgonfiano come chi si riaddormenta.',ko:{allarme:2,testo:'Il lato giusto era l\'altro. Un frutto scoppia a un palmo da te, e gli altri lo sentono.'}},
   {n:'Dategli qualcosa di vostro',d:'costa 4 di Eco: allarme −4',san:4,allarme:-4,parola:'offre',testo:'Un ramo si abbassa, prende, e torna su. Per un po\' l\'albero è occupato. Mastica.'},
   {n:'«Lasciateci passare»',d:'solo un druido sa come si chiede',solo:{classe:'druido'},fa:'spoglia',xp:25,parola:'parla',testo:'Sono tre alberi in uno, e non vanno d\'accordo. Tu li metti d\'accordo per il tempo di un passaggio. I frutti si voltano dall\'altra parte, offesi.'}]},
  {id:'attrezzi',x:3,y:8,forma:'armadio',nome:'La rastrelliera',testo:'Le cesoie sono grandi, pulite, ancora tiepide.',vie:[
   {n:'Prendete le cesoie',d:'i frutti rimasti cadono, allarme +1',fa:'spoglia',allarme:1,xp:10,parola:'taglia',testo:'Un taglio per picciolo. Cadono sulla paglia senza scoppiare, uno dopo l\'altro, con un piccolo sospiro.'},
   {n:'Prendete il grasso per le catene',d:'un giro di argano già fatto',lavoro:1,parola:'unge',testo:'Un barattolo di grasso scuro. Sull\'etichetta c\'è scritto per che cosa serve, e non è per le catene. Funziona lo stesso.'},
   {n:'Bruciate le strisce con le vostre iniziali',d:'+15 XP, allarme −2',xp:15,allarme:-2,parola:'brucia',testo:'Il lino prende subito. Fuori, qualche ramo giovane si affloscia, come se avesse perso l\'appuntamento.'}]},
  {id:'ceneri',fino:2,x:14,y:5,aspetto:CENERE,nome:'Il Cenere al cancello',testo:'Sotto la maschera respira piano. «Il prigioniero», dice. «O niente.»',vie:[
   {n:'Dite che state arrivando con lui',d:'allarme −4, se ci crede',prova:{ab:'inganno',cd:12},allarme:-4,xp:10,parola:'mente',testo:'Annuisce, e abbassa la lanterna. Per un po\' nessuno verrà a vedere che cosa fate.',ko:{allarme:2,testo:'La maschera si inclina. «Allora vi accompagno.» E batte due colpi sul cancello.'}},
   {n:'Chiedete che cosa ne faranno',d:'+1 indizio, costa 3 di Eco',fa:'indizio',san:3,parola:'chiede',testo:'«Una croce», dice. Poi, siccome sembrate non capire: «Su un albero.» Vi indica quale.'}]},
  {id:'gabbia',da:1,compare:true,x:7,y:1,aspetto:CANTINIERE,nome:'Il cantiniere di Haldrim',chiama:'Il cantiniere',testo:'Ha un occhio gonfio e uno sguardo chiaro. «Non cambierebbe niente se lo dicessi. Ma qualcuno deve restare con i nomi, dopo.»',vie:[
   {n:'Accettate di consegnarlo ai Ceneri',d:'+60 lumite a testa, costa 6 di Eco. La strada è corta',segno:'c05_prigioniero_ceduto',lumite:60,san:6,xp:10,allarme:-3,parola:'consegna',testo:'Vi guarda senza accusa, come chi ha già pagato per tutti. Una mano, dal buio, vi fa scivolare una borsa nel palmo. Come una mancia.'},
   {n:'Dite di sì a lei, e portatelo via',d:'se riesce, nessuno se ne accorge subito',prova:{ab:'inganno',cd:13},segno:'c05_patto_accettato',xp:20,allarme:-3,parola:'finge',testo:'«Lo portiamo noi», dite forte, verso il padiglione. Poi tagliate i lacci. L\'uomo non dice niente. Cammina.',ko:{segno:'c05_patto_accettato',allarme:2,san:2,testo:'Un nodo fa rumore. Dal padiglione arriva una voce gentile: «Intelligente, cari. Ma non quanto me».'}},
   {n:'Rifiutate di vendere un uomo',d:'+15 XP: lui sa dove il muro è rotto',segno:'c05_prigioniero_salvato',xp:15,fa:'indizio',parola:'rifiuta',testo:'«Allora la verità la leggerete da soli», dice Maelis, dal buio, quasi dispiaciuta. Il cantiniere raccoglie una sbarra di ferro e si mette al vostro passo. «Dietro gli attrezzi. Le radici hanno spaccato il muro.»'}]},
  {id:'alba',da:3,compare:true,x:7,y:5,celle:[{x:7,y:5}],aspetto:MAELIS,volto:'art/storia/maelis.webp',sparisce:true,nome:'Maelis Ornavane',testo:'«Un patto è un dono. Si restituisce sempre.» Tra gli alberi un ramo innestato si muove contro il vento.',vie:[
   {n:'Chiedete come può muoversi un corpo morto',d:'lei c\'era',prova:{ab:'arcano',cd:13},segno:'c05_candele',xp:25,parola:'chiede',testo:'«Una notte tutte le candele si sono girate insieme.» Poi, con voce quasi tenera: «Dopo non c\'erano più candele, né chi le teneva.»',ko:{san:2,testo:'Maelis tace, e vi lascia il resto da immaginare.'}},
   {n:'Chiedete perché lo dice proprio a voi',d:'e guardatela mentre risponde',segno:'c05_maelis_confida',xp:15,parola:'chiede',testo:'«Perché sono vecchia, e devo pur dirlo a qualcuno. E voi, a differenza degli altri, scenderete.»'},
   {n:'Andatevene senza risposta',d:'lei se lo segnerà',segno:'c05_alba_r2',parola:'tace',testo:'Il padiglione si chiude dietro di voi come un libro.'}]},
  {id:'ponte',da:4,x:9,y:9,forma:'portale',nome:'Il sentiero per il ponte',testo:'Nell\'aria c\'è un odore dolce di fiori guasti. Nessun canto di uccelli.',vie:[
   {n:'Parlate di quello che avete fatto',d:'+10 XP, e un po\' di pace',segno:'c05_dopo_r0',xp:10,parola:'parla',testo:'Parlare non cambia niente. Ma lo fa stare nelle parole, invece che nelle mani.'},
   {n:'Camminate in silenzio',d:'tutti riprendono un po\' di Vita',segno:'c05_dopo_r1',fa:'medica',parola:'cammina',testo:'Il silenzio dura fino al ponte di legno. Poi qualcuno dice un nome.'},
   {n:'Tornate a guardare la gabbia',d:'qualcosa non torna',prova:{ab:'percezione',cd:12},segno:'c05_due_croci',xp:50,parola:'guarda',testo:'La gabbia è vuota. Sul tronco, adesso, c\'è una seconda croce.',ko:{san:2,testo:'La gabbia c\'è ancora, o vi sembra.'}},
   {n:'Appoggia la fronte alla corteccia',d:'solo un druido sente la lite',solo:{classe:'druido'},segno:'c05_dopo_r1',xp:40,parola:'ascolta',testo:'Sono tre alberi in uno, e litigano. Uno dei tre ha visto dove il Concilio seppellisce i registri: sotto di sé. Non gli piace.'}]}],
 paure:[{id:'mantello',forma:'appeso',x:11,y:0,peso:1,nome:'Quello che è maturato per ultimo',cosa:'quello che è maturato per ultimo',gesto:'Copri il frutto grande',copri:'ci butta sopra un telo. Sotto, qualcosa smette di masticare.'}],
 punti:[
  {id:'cassetta0',forma:'cassa',x:0,y:5,nome:'La cassetta delle bende',ab:'medicina',cd:10,perno:'',altro:{t:'Lino pulito, tagliato in strisce. Queste non hanno iniziali.',fa:'cura'}},
  {id:'tronco',forma:'albero',x:5,y:0,nome:'Il tronco con la croce',ab:'percezione',cd:11,perno:'',altro:{t:'Sotto la croce nuova ce ne sono altre, chiuse dalla corteccia. L\'albero le ha contate tutte.',fa:'calma'}},
  {id:'sacco',forma:'sacchi',x:0,y:9,nome:'I sacchi del raccolto',ab:'indagare',cd:11,perno:'',altro:{t:'Sul fondo c\'è quello che i frutti non hanno digerito. Anelli, soprattutto.',fa:'premio',lumite:14}},
  {id:'bacheca',forma:'registri',x:14,y:9,nome:'Il registro delle consegne',ab:'storia',cd:12,perno:'',altro:{t:'Una firma per ogni notte, e la notte di oggi è già firmata. L\'inchiostro è della sera prima.',fa:'calma'}}],
 arredi:[{id:'alb1',forma:'albero',x:5,y:5},{id:'alb2',forma:'albero',x:5,y:9},{id:'alb3',forma:'albero',x:9,y:5},{id:'alb4',forma:'albero',x:9,y:3},{id:'alb5',forma:'albero',x:14,y:0},
  {id:'gabbia0',forma:'gabbia',x:7,y:0},{id:'muro1',forma:'pietra',x:0,y:0},{id:'muro2',forma:'pietra',x:3,y:0},{id:'alb6',forma:'albero',x:0,y:3},{id:'banco1',forma:'banco',x:3,y:5},{id:'lamp1',forma:'lampione',x:11,y:5},{id:'lamp2',forma:'lampione',x:11,y:9}],
 roba:['unguento','corda','olio','feltro','torcia','sali'],
 enigmi:[{id:'cassetta',forma:'banco',x:3,y:9,nome:'La cassetta dei semi',tipi:['scrigno','mosaico','anelli'],ab:'indagare',liv:1,premio:{indizi:2},dice:'2 indizi',vinto:'La cassetta si apre. I semi sono divisi per famiglia, con i cognomi. Uno scomparto è vuoto, ed è della vostra misura.'}],
 acqua:[{x:1,y:9}],
 eventi:[
  {a:5,fa:'arrivo',prima:'un frutto grande si stacca dal ramo',testo:'Qualcosa si stacca da un ramo, cade in piedi, e si guarda le mani nuove.'},
  {a:8,fa:'buio',prima:'le foglie si chiudono sulle lanterne',testo:'Le foglie si chiudono attorno a una lanterna, come attorno a un frutto.'},
  {a:12,fa:'arrivo',da:{x:6,y:8,nome:'il viale',esce:'esce dalla terra del viale'},prima:'la terra del viale si gonfia',testo:'La terra del viale si gonfia e si apre. Quello che esce è già maturo.'},
  {a:17,fa:'arrivo',prima:'un frutto grande si stacca dal ramo',testo:'Un altro tonfo morbido. Un altro che impara a camminare.'},
  {a:21,fa:'buio',prima:'le foglie si chiudono sulle lanterne',testo:'Un\'altra lanterna sparisce tra i rami. Si vedono solo i frutti: hanno una luce loro.'},
  {a:26,fa:'arrivo',da:{x:6,y:8,nome:'il viale',esce:'esce dalla terra del viale'},prima:'la terra del viale si gonfia',testo:'Il viale non è più in fila.'},
  {a:38,fa:'perso',prima:'gli alberi chiudono il cerchio',testo:'Gli alberi si prendono per i rami, tutti insieme, e il frutteto si chiude come una mano.'}],
 umori:[
  {id:'attacca',peso:7},
  {id:'avvicina',peso:1,parola:'si avvicina',testo:'{m} si avvicina e annusa. Decide se siete maturi.'},
  {id:'fissa',peso:1,parola:'vi guarda',testo:'{m} resta fermo, e si gonfia un po\'.'},
  {id:'spegne',peso:1,parola:'spegne',testo:'{m} chiude una lanterna tra le dita. Il succo sfrigola.'}],
 voglie:[
  {id:'vicino',peso:4,n:'chi gli è più vicino'},
  {id:'ferito',peso:2,n:'chi ha perso più Vita'},
  {id:'solo',peso:1,n:'chi è più lontano dagli altri'}],
 segnali:[
  {id:'nome',fa:'voce',peso:1,da:2,cosa:'la voce nell\'albero',prima:'un albero prova una voce: chi è solo sente la sua',testo:'L\'albero accanto a chi è rimasto solo dice una frase. È una frase sua, di quando era piccolo.'},
  {id:'targhe',fa:'riga',stanza:'a',peso:1,cosa:'le iniziali sul lino',prima:'nel ricovero il lino si cuce da solo: chi è lì legge le iniziali',testo:'L\'ago passa e ripassa senza una mano. Alla fine le iniziali sono quelle di chi guarda.'},
  {id:'facce',fa:'paura',stanza:'f',peso:1,cosa:'i frutti con la faccia',prima:'tra gli alberi i frutti aprono gli occhi: chi è lì li vede',testo:'Si aprono tutti insieme. Non guardano voi: guardano chi manca.'},
  {id:'colpo',fa:'chiude',prima:'un cancelletto sta per chiudersi',testo:'Un cancelletto sbatte, e il vento non c\'era.'},
  {id:'niente',fa:'niente',prima:'tutto tace',testo:'Le foglie si fermano. Il frutteto trattiene il fiato, o digerisce.'}],
 vinto:'Il ponte di legno regge. Dietro di voi, a Corvenne, qualcuno raddrizza le tazze e apre una pagina nuova.'
};

/* quale scena apre quale luogo. copre = le scene che il luogo racconta; vai = dove si va dopo */
const STORIA={
 c05_biblioteca:{luogo:'c05_padiglione',scontro:[],vai:'c05_prigione',copre:['c05_biblioteca','c05_tazza'],soglia:{t:'Alzatevi da tavola',testo:'Maelis raccoglie le tazze, una per una, e guarda dove avete appoggiato le labbra. Poi ne prende una pulita.'}},
 c05_prigione:{luogo:'c05_frutteto',scontro:['pellun','pellun'],vai:'fine_capitolo',copre:['c05_prigione','c05_alba','c05_dopo']}
};
const API={LUOGHI:{c05_padiglione,c05_frutteto},STORIA};
if(typeof module!=='undefined')module.exports=API;else root.SQ_ESPLORA_V2_ATTO1B=API;
})(typeof globalThis!=='undefined'?globalThis:this);
