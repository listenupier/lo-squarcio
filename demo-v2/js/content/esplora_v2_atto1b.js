/* Il Baratro v2 — luoghi a stanze dell'atto I, seconda parte: capitoli 5 e 7 (com'è fatto un luogo: js/content/esplora_v2.js e docs/superpowers/specs/2026-12-29-capitolo-5-a-stanze-design.md).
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

/* ---- Capitolo 7. Le gallerie calde: una corda, la nebbia, una parete che batte. Nessuno vi cerca, qui: dormono ---- */
const ILWEN={razza:'umano',genere:'f',classe:'ranger',veste:0,look:{pelle:1,capelli:'coda',crini:'bruno',barba:'nessuna',stoffa:'fumo',segno:'nessuno',alto:0,largo:0,cappuccio:false}};
const ALDOUS={razza:'umano',genere:'m',classe:'chierico',veste:1,look:{pelle:0,capelli:'corti',crini:'cenere',barba:'corta',stoffa:'fumo',segno:'nessuno',alto:0,largo:1,cappuccio:false},arma:{id:'ascia',grado:0,tempra:''}};
const CORDAIA={razza:'umano',genere:'f',classe:'barbaro',veste:1,look:{pelle:1,capelli:'corti',crini:'cenere',barba:'nessuna',stoffa:'ocra',segno:'nessuno',alto:0,largo:1,cappuccio:false}};
const c07_gallerie={
 nome:'Dolmor, le gallerie calde',calmo:true,partenza:'i',inizio:{x:3,y:6},luce:1,
 pianta:[
  'FffFffF#PpPppPp',
  'fffffff#ppppppp',
  'fffffff2ppppppp',
  'FfffffF#PpppppP',
  '###1#######3###',
  'IiiiiiI#OoooooO',
  'iiiiiii#ooooooo',
  'IiiIiiI#OooOooO'],
 stanze:{
  i:{nome:'La galleria della corda',suolo:'terra',dietro:'Una corda che si tende.',entra:'A Dolmor la roccia è calda al tatto, come una fronte con la febbre. Chi vive qui sta legato a una corda per non perdersi. I vostri passi risuonano, le vostre voci no.'},
  f:{nome:'La galleria della nebbia',suolo:'lastre',dietro:'Niente. Nemmeno i vostri passi.',entra:'La nebbia sa di ferro tiepido. Entra e esce dalla galleria, tutta insieme, come da una bocca.'},
  p:{nome:'La parete che batte',suolo:'brace',dietro:'Un colpo. Poi una pausa troppo lunga.',entra:'Sotto la pietra corrono vene rosse. Si accendono e si spengono piano, e fra una volta e l\'altra passa molto tempo.'},
  o:{nome:'La soglia tagliata',suolo:'calce',dietro:'Aria ferma, e polvere.',entra:'Qui i tagli sono netti, fatti a mano. Qualcuno ha scavato per anni e non ha lasciato nemmeno un\'impronta.'}},
 arredi:[{id:'lamp1',forma:'lampione',x:0,y:5},{id:'cas1',forma:'cassa',x:6,y:5},{id:'sac1',forma:'sacchi',x:6,y:7},
  {id:'pie1',forma:'pietra',x:0,y:0},{id:'pie2',forma:'pietra',x:6,y:0},{id:'pil1',forma:'pilastro',x:0,y:3},{id:'pil2',forma:'pilastro',x:6,y:3},
  {id:'fum1',forma:'fumarola',x:8,y:0},{id:'fum2',forma:'fumarola',x:14,y:3},{id:'pie3',forma:'pietra',x:8,y:3},
  {id:'pil3',forma:'pilastro',x:8,y:5},{id:'pil4',forma:'pilastro',x:14,y:5},{id:'sch1',forma:'schegge',x:8,y:7},{id:'lamp2',forma:'lampione',x:14,y:7}],
 passi:[
  {tipo:'scelta',id:'parete',testo:'Qualcosa batte dentro la roccia: trovate la parete, e andatele accanto'},
  {tipo:'arriva',guida:true,celle:rettangolo(8,14,6,6),testo:'Raggiungete insieme la soglia tagliata',titolo:'Un taglio netto',annuncio:'Oltre la parete la galleria cambia: qualcuno l\'ha scavata a mano. Tenetevi vicini, e andateci insieme.'}],
 persone:[],
 sapute:[],
 scelte:[
  {id:'cordaia',x:3,y:7,celle:[{x:3,y:7}],aspetto:CORDAIA,sparisce:true,nome:'Quella che tiene la corda',testo:'Ha la corda avvolta al polso, e la pelle sotto è liscia come vetro. Muove le labbra. Ci mettete un po\' a sentirla.',vie:[
   {n:'Chiedete perché non si sentono le voci',d:'servirà, più avanti',xp:10,parola:'chiede',testo:'«Le voci le tiene lui. Dorme, e quando inspira non sente niente.» Conta tre dita. «Uno, due, e al terzo state zitti. Al terzo anche gli altri dormono.»'},
   {n:'Fatevi legare alla corda',d:'tutti riprendono un po\' di Vita',fa:'medica',parola:'si lega',testo:'Stringe il nodo due volte. Dall\'altra parte della corda qualcuno tira, piano, per dirvi che c\'è.'},
   {n:'Guardate dove finisce la corda',d:'+15 XP, costa 3 di Eco',xp:15,san:3,parola:'segue',testo:'La seguite con gli occhi fin dentro la nebbia. È tesa. Dall\'altro capo non c\'è nessuno, e qualcosa la tiene tesa lo stesso.'}]},
  {id:'nebbia',x:3,y:0,forma:'fumarola',nome:'Dove nasce la nebbia',testo:'Esce da una fessura, resta un momento, e rientra.',vie:[
   {n:'Cercate un passaggio nella nebbia',d:'sulla soglia c\'è qualcosa di freddo',prova:{ab:'sopravvivenza',cd:13},oggetto:'x_fibbia',xp:15,parola:'cerca',testo:'Una galleria scavata dall\'uomo, a tagli netti. Per terra c\'è una fibbia di piombo, grande come un palmo. È l\'unica cosa fredda di tutto Dolmor.',ko:{san:2,testo:'Vi staccate dalla corda per un attimo. Il silenzio vi mangia due passi.'}},
   {n:'Cammina controvento',d:'solo un ranger sa quando muoversi',solo:{classe:'ranger'},oggetto:'x_fibbia',xp:25,parola:'aspetta',testo:'La nebbia non si muove a caso: entra ed esce. Aspetti che entri, e li fai muovere quando esce. Arrivate asciutti. Per terra, dove la nebbia girava intorno, c\'è una fibbia di piombo.'},
   {n:'Lasciatela respirare',d:'non è nebbia vostra',parola:'lascia',testo:'Vi passa sulla faccia, tiepida. Quando rientra porta via l\'odore di casa.'}]},
  {id:'parete',x:10,y:0,forma:'parete',nome:'La parete che batte',testo:'La roccia è calda come una fronte. Sotto, qualcosa va a tempo.',vie:[
   {n:'Toccate la parete',d:'+10 XP, costa 2 di Eco',segno:'c07_roccia_r0',san:2,xp:10,parola:'tocca',testo:'Il calore sale lungo il braccio. Sotto il polpastrello c\'è un ritmo lento.'},
   {n:'Ascoltate il respiro della roccia',d:'e contate',prova:{ab:'percezione',cd:12},segno:'c07_roccia_r2',xp:15,parola:'ascolta',testo:'Non è un respiro. È un conto.',ko:{san:2,testo:'Ascoltate troppo. Una voce che non è di nessuno ripete un nome che avevate perso.'}},
   {n:'Posate una mano e non dite niente',d:'a volte basta',parola:'tace',testo:'La vena sotto la vostra mano si accende un po\' prima delle altre. Poi torna in fila, come se si fosse scusata.'}]},
  {id:'vena',x:13,y:0,forma:'pietra',nome:'Una crepa nella vena',testo:'Dentro c\'è un dito di lumite, ancora molle.',vie:[
   {n:'Staccatene un pezzo',d:'+12 lumite a testa, costa 3 di Eco',lumite:12,san:3,parola:'stacca',testo:'Viene via come cera. Per un colpo intero la parete resta spenta.'},
   {n:'Richiudetela con il fango',d:'+10 XP',xp:10,parola:'richiude',testo:'Il fango secca subito. Il battito, sotto, torna regolare.'}]},
  {id:'segni',x:11,y:7,forma:'schegge',nome:'Un ripiano di prova',testo:'Il primo che hanno scavato: è storto. Ci sono tre schegge, e tre nomi sbagliati e corretti.',vie:[
   {n:'Leggete le correzioni',d:'chi lavorava qui imparava',prova:{ab:'storia',cd:12},xp:15,parola:'legge',testo:'Prima metteva i nomi per data. Poi per famiglia. Poi ha capito che pesavano, e li ha messi per peso.',ko:{testo:'Le lettere sono piccole, e la luce scappa quando vi chinate.'}},
   {n:'Soffiate via la polvere',d:'e basta',parola:'soffia',testo:'Sotto la polvere non c\'è niente. È la polvere che teneva la forma delle lettere.'}]}],
 vinto:'Oltre la soglia l\'aria è ferma. Alle pareti si accende una scheggia, poi quella accanto, poi un\'altra: la luce vi ha visti.'
};

/* ---- L'archivio: si rimettono a posto i nomi caduti, si passa l'arco, si dorme dall'altra parte. Ogni terzo giro lui trattiene il respiro ---- */
const c07_archivio={
 nome:'L\'archivio di Dolmor',partenza:'a',inizio:{x:7,y:7},
 pianta:[
  'NnnN#GgGgG#SssS',
  'nnnn#ggggg2ssss',
  'nnnn1ggggg#sSss',
  'NnnN#GgggG#ssss',
  '#######6####7##',
  'RrrR#AaaaA#CccC',
  'rrrr#aaaaa#cccc',
  'rRrr3aaaaa4cccc',
  'rrrr#aaaaa#ccCc',
  'RrrR#AaAaA#CccC'],
 stanze:{
  a:{nome:'La sala dei nomi',suolo:'lastre',dietro:'',entra:'Ripiani di lumite grigia fino al soffitto. Su ogni bordo un nome, inciso a mano: migliaia, in file fitte. La luce segue chi legge. Per terra ci sono dei posti vuoti senza polvere.'},
  r:{nome:'I ripiani bassi',suolo:'legno',dietro:'Schegge che si accendono una dopo l\'altra.',entra:'Questi nomi sono corti. Sono all\'altezza giusta per chi non arriva più in alto.'},
  c:{nome:'La cava',suolo:'terra',dietro:'Un sassolino che rotola in salita.',entra:'Qui scavavano. Gli attrezzi sono in fila, puliti. Manca chi li ha puliti.'},
  s:{nome:'La sala dei nomi spenti',suolo:'calce',dietro:'Molta gente che trattiene il fiato.',entra:'Le schegge qui sono scure. Quando passate non si accendono: si voltano.'},
  g:{nome:'La galleria dell\'arco',suolo:'brace',dietro:'Unghie sulla pietra. Poi silenzio.',entra:'In fondo c\'è un arco di pietra grezza. Tutta la parete è incisa con un\'unghia, sempre la stessa frase: non svegliarlo. In mezzo, uno scaffale è vuoto.'},
  n:{nome:'La nicchia',suolo:'tappeto',dietro:'Qualcuno che conta, sottovoce.',entra:'Una nicchia asciutta, lontana dall\'arco. Odora di cera consumata. Qualcuno ci ha già dormito, e ha rifatto il letto.'}},
 /* ogni terzo giro. Se nessun eroe colpisce o lancia una magia, i mostri restano fermi e l'allarme non sale */
 pausa:{ogni:3,prima:'al prossimo giro la roccia trattiene il respiro',ora:'La roccia trattiene il respiro: se nessuno colpisce, i mostri dormono',inizia:'La roccia trattiene il respiro. Se nessuno di voi colpisce, in questo giro non si muove niente.',rotta:'{eroe} rompe il silenzio. Là intorno, tutti aprono gli occhi.',parola:'dorme',testo:'{m} resta a metà di un passo, con gli occhi chiusi.'},
 passi:[
  {tipo:'scelta',id:'nomi',testo:'Decidete che cosa fare dei nomi: andate accanto al ripiano acceso'},
  {tipo:'pezzi',titolo:'Posti vuoti',annuncio:'Alcune schegge sono cadute dai ripiani, e chi c\'è scritto sopra non riesce a dormire. Trovatele, e rimettetele nello scaffale vuoto davanti all\'arco.'},
  {tipo:'scelta',id:'arco',guida:true,respiro:12,testo:'La scritta sull\'arco è incompiuta: andatele accanto',titolo:'«Non sve»',annuncio:'Lo scaffale è pieno, e la luce si abbassa. Resta accesa solo l\'ultima riga incisa sull\'arco: «non sve». Qualcuno si è fermato lì.'},
  {tipo:'arriva',guida:true,apre:'1',respiro:12,celle:rettangolo(0,3,0,3).filter((q)=>!((q.x===0||q.x===3)&&(q.y===0||q.y===3))),testo:'Passate l\'arco, e raggiungete la nicchia',titolo:'Sotto l\'arco',annuncio:'La pietra si apre di una spalla. Oltre l\'arco c\'è una nicchia, e lì non arriva. Non serve abbatterlo: aspettate che trattenga il respiro, e passate.'},
  {tipo:'scelta',id:'vuoto',guida:true,quiete:true,testo:'Uno di voi si è fermato: andate accanto a Ilwen',titolo:'Il primo vuoto',annuncio:'Oltre l\'arco uno di voi si ferma. Non ha paura, non è ferito. Ha solo smesso di riconoscere il suono del proprio nome. Ilwen lo dice due volte, poi una terza.'},
  {tipo:'scelta',id:'veglia',guida:true,quiete:true,testo:'Aldous resta sveglio: decidete come passare la notte',titolo:'La veglia',annuncio:'Vi sistemate contro la parete. Aldous si siede con la schiena alla roccia calda. Fuori la nebbia ha un battito, e dentro di voi qualcosa risponde, in ritardo, per cortesia.'}],
 agguato:{x:7,y:2,vita:1.2,danno:.6,spavento:1,parola:'esce dalla pietra',testo:'La nebbia rientra tutta insieme nell\'arco, e ne esce Aelwyn. Non dovete abbatterlo: passate sotto l\'arco. Quando la roccia trattiene il respiro, si ferma anche lui.'},
 meta:{id:'scaffale',forma:'schegge',celle:[{x:7,y:0}],nome:'Lo scaffale vuoto',comando:'Rimettete una scheggia al suo posto',messo:'{eroe} posa la scheggia, e la scheggia smette di tremare:',senza:'Lo scaffale aspetta. Mancano le schegge: cercatele nelle altre stanze.'},
 pezzi:(n)=>(n>=5?3:2),
 pezzo:{uno:'scheggia',tutti:'schegge',tutte:true,avete:'Avete le schegge: portatele allo scaffale vuoto, davanti all\'arco'},
 spia:{uno:'Davanti all\'arco ne contate {n}.',zero:'Davanti all\'arco non si muove niente.'},
 tane:['s','r','c'],quanti:(n)=>(n>=6?2:1),arrivi:(n)=>(n>=6?3:n>=4?2:1),
 pesoXp:1.4,
 botola:{x:12,y:8,nome:'il pozzo della cava',esce:'sale dal pozzo della cava senza una corda'},
 persone:[],
 sapute:[
  {segno:'c07_maestra_letta',indizi:1,testo:'I due nomi della Maestra sono accesi, e fanno luce solo dove serve: un indizio in più.'},
  {segno:'c07_nomi_svegli',allarme:3,testo:'Troppi nomi sono svegli, e la luce corre davanti a voi. L\'allarme parte da 3.'},
  {segno:'c07_roccia_r2',indizi:1,testo:'Avete contato con la roccia, e sapete quando tace: un indizio in più.'}],
 scelte:[
  {id:'nomi',x:7,y:9,forma:'schegge',nome:'Il ripiano acceso',testo:'La luce sale lungo le vostre dita e si ferma dove si fermano i vostri occhi.',vie:[
   {n:'Leggete i nomi ad alta voce',d:'+20 XP, costa 2 di Eco',segno:'c07_nomi_letti',xp:20,san:2,parola:'legge',testo:'La roccia assorbe ogni sillaba, come se avesse fame. Lontano, Ilwen smette di contare.'},
   {n:'Cercate il nome della Maestra',d:'è fra gli ultimi',prova:{ab:'indagare',cd:13},segno:'c07_nomi_letti',xp:25,parola:'cerca',testo:'Ysolde Marrenth è in fondo a un ripiano. Il nome è fresco, ancora caldo.',ko:{san:3,testo:'Leggete troppi nomi. Quando alzate gli occhi non sapete più chi cercavate.'}},
   {n:'Non toccate niente',d:'+1 indizio',segno:'c07_nomi_ignorati',fa:'indizio',parola:'aspetta',testo:'Il silenzio è più largo di prima. Sentite i nomi guardarvi. Poi guardano un\'altra cosa, e voi guardate dove guardano loro.'},
   {n:'Voltate le schegge verso il muro',d:'allarme −3, se restano voltate',prova:{ab:'arcano',cd:12},segno:'c07_archivio_r3',allarme:-3,xp:15,parola:'volta',testo:'La luce segue chi legge. Girate cento nomi, uno dopo l\'altro, e la luce se ne va nella galleria sbagliata. Dietro alla luce va anche qualcos\'altro.',ko:{allarme:2,testo:'Una scheggia resta girata. Basta una.'}},
   {n:'Lasciate la luce tra i suoi due nomi',d:'allarme −5: chi la segue resta lì',se:'c07_maestra_letta',segno:'c07_nomi_letti',allarme:-5,xp:30,parola:'lascia',testo:'La luce resta ferma dove l\'avete messa. Qualcosa di lungo scivola giù dai ripiani e le si raccoglie intorno, come un gatto a una stufa.'},
   {n:'Vai allo scaffale giusto',d:'solo un archivista sa com\'è ordinato',solo:{background:'archivista'},segno:'c07_nomi_letti',xp:30,parola:'trova',testo:'Non per nome. Non per data. Per peso. Ci arrivi come a un vecchio banco di lavoro, e la Maestra è lì, in ordine, tra due sconosciuti.'}]},
  {id:'conto',x:3,y:5,forma:'fumarola',nome:'Una fessura calda',testo:'L\'aria entra ed esce. Se ci si mette davanti, spettina.',vie:[
   {n:'Tappatela con un mantello',d:'allarme −3',prova:{ab:'atletica',cd:12},allarme:-3,xp:10,parola:'tappa',testo:'La stoffa si gonfia, si sgonfia, e si rassegna. Per un po\' la galleria respira da un\'altra parte.',ko:{san:2,testo:'La fessura inspira, e il mantello non c\'è più.'}},
   {n:'Respirate insieme a lei',d:'+1 indizio, costa 3 di Eco',fa:'indizio',san:3,parola:'respira',testo:'Al terzo respiro sapete dove sono tutti. Anche quelli che non si muovono. Vi serve uno sforzo per tornare al vostro.'}]},
  {id:'spenti',x:11,y:0,forma:'schegge',nome:'I nomi spenti',testo:'Si voltano quando li guardate. Uno, in basso, non fa in tempo.',vie:[
   {n:'Leggete quello che non si è voltato',d:'+20 XP, costa 4 di Eco',xp:20,san:4,parola:'legge',testo:'È il vostro cognome. Il nome davanti non lo conoscete ancora.'},
   {n:'Accendetene uno con la lanterna',d:'attira qualcuno: Aelwyn uscirà più debole',prova:{ab:'arcano',cd:12},fa:'debole',xp:10,parola:'accende',testo:'La scheggia si scalda, e nella galleria la nebbia perde colore. Un nome in meno su cui contare.',ko:{allarme:2,testo:'Se ne accendono trenta, tutti insieme.'}}]},
  {id:'attrezzi',x:14,y:9,forma:'armadio',nome:'Gli attrezzi in fila',testo:'Mazze fasciate di stracci, per non fare rumore. Le hanno lavate.',vie:[
   {n:'Prendete gli stracci per gli stivali',d:'allarme −3',allarme:-3,parola:'fascia',testo:'I passi diventano passi di qualcun altro, molto più leggero.'},
   {n:'Frugate nella cassetta della paga',d:'+15 lumite a testa, costa 3 di Eco',lumite:15,san:3,parola:'fruga',testo:'La paga di una squadra intera, contata e mai ritirata.'}]},
  {id:'arco',da:2,x:5,y:3,forma:'parete',nome:'La scritta incompiuta',testo:'«Non sve». L\'unghia si è spezzata qui: ce n\'è ancora un pezzo nella pietra.',vie:[
   {n:'Toccate la scritta incompiuta',d:'+20 XP, costa 2 di Eco. Aelwyn si sveglia',segno:'c07_arco_r0',xp:20,san:2,fa:'sveglia',parola:'tocca',testo:'La pietra è tiepida. Un fremito cammina nella galleria, come di qualcosa che si gira nel sonno.'},
   {n:'Chiedete ad Aldous dove ha già visto parole così',d:'Aelwyn si sveglia lo stesso',prova:{ab:'storia',cd:12},segno:'c07_arco_r1',xp:15,fa:'sveglia',parola:'chiede',testo:'«Ho già sentito scrivere così. Lo faceva chi non aveva più nessuno da avvisare.» Lo dice piano. Non abbastanza.',ko:{san:2,fa:'sveglia',testo:'Aldous non risponde. Guarda l\'arco come se potesse sentirlo. E può.'}},
   {n:'Finite la scritta',d:'+25 XP: l\'allarme scende, Aelwyn si sveglia',segno:'c07_arco_inciso',xp:25,allarme:-3,fa:'sveglia',parola:'incide',testo:'La pietra si lascia graffiare. «Non svegliarlo.» Per un attimo il battito rallenta. Poi qualcuno, dall\'altra parte dell\'arco, legge quello che avete scritto.'}]},
  {id:'vuoto',da:4,compare:true,x:1,y:1,celle:[{x:1,y:1}],aspetto:ILWEN,volto:'art/storia/volto-ilwen.webp',nome:'Ilwen Marr',testo:'Tiene per il polso uno di voi. Lui sorride, sereno, e non sa a chi. «Quattro», dice lei. «Poi manca uno.»',vie:[
   {n:'Aiutate il compagno a ricordare',d:'con pazienza',prova:{ab:'medicina',cd:13},segno:'c07_sanita_persa',xp:20,parola:'aiuta',testo:'Ritrova il proprio nome, ma lo dice come una frase imparata.',ko:{segno:'c07_sanita_persa',san:3,testo:'Il nome resta lontano. Lui sorride con calma.'}},
   {n:'Lasciate che riposi',d:'tutti riprendono un po\' di Vita',segno:'c07_sanita_persa',fa:'medica',parola:'copre',testo:'Dorme tre ore senza sognare. Quando si sveglia chiede quanto manca, e non quanto è passato.'},
   {n:'Fate un passo indietro',d:'costa 2 di Eco',segno:'c07_compagno_solo',san:2,parola:'si allontana',testo:'La nicchia sembra restringersi. Nessuno vi segue, ma vi sentite osservati. È lui, e sorride ancora.'}]},
  {id:'veglia',da:5,compare:true,x:2,y:2,celle:[{x:2,y:2}],aspetto:ALDOUS,nome:'Aldous Marr',testo:'«Resto sveglio io», dice. Lo diceva anche l\'altra volta. Ilwen conta i vostri respiri, piano.',vie:[
   {n:'Fate i turni di guardia',d:'+10 XP',segno:'c07_guardia',xp:10,parola:'veglia',testo:'Il turno passa in silenzio. Qualcuno nota che la nebbia segue il vostro ritmo, e non il contrario.'},
   {n:'Dormite tutti insieme',d:'tutti riprendono un po\' di Vita',segno:'c07_vigilia_r1',san:2,fa:'medica',parola:'dorme',testo:'Il sonno è leggero. Sotto c\'è una voce, a mezza altezza.'},
   {n:'Ascoltate Ilwen mentre conta',d:'conta all\'indietro',prova:{ab:'percezione',cd:12},segno:'c07_vigilia_r2',xp:15,parola:'ascolta',testo:'Arriva a zero e ricomincia da dieci. Sta aspettando un nome.',ko:{san:2,testo:'Il conto vi culla, e vi addormentate senza volerlo.'}},
   {n:'Assegna i turni di guardia',d:'solo un hobgoblin sa farlo in quattro parole',solo:{razza:'hobgoblin'},segno:'c07_guardia',xp:35,parola:'ordina',testo:'Quattro parole a testa: chi, quando, dove, con cosa. Nessuno discute. Aldous si ritrova coricato con la coperta addosso. «Chi veglia sempre non veglia mai.» Ilwen smette di contare, e dorme.'}]}],
 paure:[{id:'cavatore',forma:'coperto',x:14,y:5,peso:1,nome:'Il cavatore seduto',cosa:'il cavatore seduto',gesto:'Coprigli gli occhi',copri:'gli chiude gli occhi con due dita. Le palpebre sono calde.'}],
 punti:[
  {id:'rip1',forma:'schegge',x:0,y:5,nome:'Il ripiano dei nomi corti',ab:'indagare',cd:10,perno:'Dietro la fila c\'è una scheggia caduta di piatto. Trema, come chi ha freddo.',altro:{t:'I nomi qui sono tutti in ordine. Uno ha una piccola stella accanto. Vi fa bene saperlo.',fa:'calma'}},
  {id:'rip2',forma:'registri',x:1,y:7,nome:'Il registro dei posti',ab:'storia',cd:10,perno:'Tra due pagine, usata come segnalibro, c\'è una scheggia con un nome.',altro:{t:'Un elenco di posti vuoti. In fondo c\'è una benda pulita, piegata nel libro come una lettera.',fa:'cura'}},
  {id:'rip3',forma:'cassa',x:0,y:9,nome:'La cassa delle schegge grezze',ab:'rapidita_mano',cd:10,perno:'Sono tutte lisce. Una no: ha già un nome, e qualcuno l\'aveva nascosta tra quelle che non ce l\'hanno.',altro:{t:'Schegge lisce, senza nome. In mezzo, qualche lumite buona.',fa:'premio',lumite:14}},
  {id:'spe1',forma:'schegge',x:14,y:0,nome:'L\'ultimo ripiano',ab:'percezione',cd:10,perno:'Una scheggia è girata al contrario. Quando la prendete, le altre si rilassano.',altro:{t:'Da qui, tra due file di nomi, si vede l\'arco.',fa:'spia'}},
  {id:'spe2',forma:'pietra',x:12,y:2,nome:'Il masso con la mano',ab:'atletica',cd:10,perno:'Sotto il masso c\'è una scheggia. L\'impronta della mano, sopra, è della misura della vostra.',altro:{t:'Sotto il masso l\'aria è fresca. Ci restate un momento più del necessario.',fa:'calma'}},
  {id:'cav1',forma:'sacchi',x:13,y:8,nome:'I sacchi della cava',ab:'indagare',cd:10,perno:'In un sacco di polvere c\'è una scheggia intera, avvolta in una camicia da bambino.',altro:{t:'Polvere, e un cestino con il pranzo. È ancora buono, e questo non dovrebbe consolarvi.',fa:'cura'}}],
 arredi:[{id:'cam1',forma:'cassa',x:0,y:0},{id:'cam2',forma:'coperto',x:3,y:0},{id:'cam3',forma:'sacchi',x:0,y:3},{id:'cam4',forma:'lampione',x:3,y:3},
  {id:'gal1',forma:'fumarola',x:5,y:0},{id:'gal2',forma:'pilastro',x:9,y:0},{id:'gal3',forma:'pilastro',x:9,y:3},
  {id:'sal1',forma:'schegge',x:5,y:5},{id:'sal2',forma:'schegge',x:9,y:5},{id:'sal3',forma:'schegge',x:5,y:9},{id:'rip9',forma:'schegge',x:3,y:9},{id:'cav9',forma:'lampione',x:11,y:5},{id:'cav8',forma:'fumarola',x:11,y:9}],
 roba:['unguento','corda','sali','feltro','lente','olio'],
 enigmi:[{id:'cassetta',forma:'banco',x:9,y:9,nome:'Il banco di chi incideva',tipi:['combinazione','anelli','lampade'],ab:'storia',liv:1,premio:{indizi:2},dice:'2 indizi',vinto:'Il banco si apre. Dentro c\'è uno scalpello consumato fino al manico, e una lista di nomi ancora da incidere. Gli ultimi sono i vostri, a matita.'}],
 acqua:[],
 eventi:[
  {a:5,fa:'arrivo',prima:'qualcosa sale dal pozzo della cava',testo:'Dal pozzo della cava esce qualcosa che non ha usato la corda.'},
  {a:8,fa:'buio',prima:'le schegge si voltano verso il muro',testo:'Le schegge si voltano tutte insieme. Resta la luce che avete in mano.'},
  {a:12,fa:'arrivo',da:{x:1,y:6,nome:'i ripiani bassi',esce:'scivola giù dai ripiani bassi'},prima:'qualcosa si muove dietro i ripiani bassi',testo:'Qualcosa di lungo scivola giù dai ripiani, dietro a una luce piccola.'},
  {a:17,fa:'arrivo',prima:'qualcosa sale dal pozzo della cava',testo:'Un altro sale dal pozzo. Ha ancora la corda in mano, tagliata.'},
  {a:21,fa:'buio',prima:'le schegge si voltano verso il muro',testo:'Un\'altra fila di nomi si spegne. Non vogliono vedere.'},
  {a:26,fa:'arrivo',da:{x:1,y:6,nome:'i ripiani bassi',esce:'scivola giù dai ripiani bassi'},prima:'qualcosa si muove dietro i ripiani bassi',testo:'I ripiani bassi si svuotano dalla parte sbagliata.'},
  {a:38,fa:'perso',prima:'il battito accelera',testo:'Il battito accelera, poi si ferma. Per la prima volta da secoli, qualcuno sotto Dolmor apre un occhio.'}],
 umori:[
  {id:'attacca',peso:7},
  {id:'avvicina',peso:1,parola:'si avvicina',testo:'{m} si avvicina e solleva la sua luce, per leggervi in faccia.'},
  {id:'fissa',peso:1,parola:'ascolta',testo:'{m} si ferma e ascolta. Cerca il vostro nome tra quelli che sa.'},
  {id:'spegne',peso:1,parola:'spegne',testo:'{m} passa la mano sulle schegge, e la stanza si spegne.'}],
 voglie:[
  {id:'vicino',peso:4,n:'chi gli è più vicino'},
  {id:'eco',peso:2,n:'chi ha meno Eco'},
  {id:'luce',peso:1,n:'chi porta una luce'},
  {id:'solo',peso:1,n:'chi è più lontano dagli altri'}],
 segnali:[
  {id:'nome',fa:'voce',peso:1,da:2,cosa:'il nome detto piano',prima:'una scheggia prova una voce: chi è solo sente il proprio nome',testo:'Una scheggia dice un nome, piano. Lo dice bene. È quello di chi è rimasto solo.'},
  {id:'righe',fa:'riga',stanza:'g',peso:1,cosa:'la scritta che continua',prima:'sulla parete dell\'arco la scritta va avanti da sola: chi è lì la legge',testo:'L\'unghia che non c\'è riprende a scrivere. Questa volta la frase è diversa.'},
  {id:'volti',fa:'paura',stanza:'s',peso:1,cosa:'i nomi che si girano',prima:'nella sala spenta i nomi si girano: chi è lì li vede',testo:'Si girano tutti, senza fretta. Dietro ogni nome c\'è un po\' di faccia.'},
  {id:'colpo',fa:'chiude',prima:'una porta sta per chiudersi',testo:'Una lastra scivola al suo posto, da sola, con un rumore di denti.'},
  {id:'niente',fa:'niente',prima:'tutto tace',testo:'Nessuna scheggia brilla. Poi ricominciano, da un\'altra parte.'}],
 vinto:'All\'alba, se è l\'alba, la roccia è un po\' meno calda. Sull\'arco la frase è finita. Nessuno di voi si ricorda di averla scritta tutta.'
};

/* quale scena apre quale luogo. copre = le scene che il luogo racconta; vai = dove si va dopo */
const STORIA={
 c05_biblioteca:{luogo:'c05_padiglione',scontro:[],vai:'c05_prigione',copre:['c05_biblioteca','c05_tazza'],soglia:{t:'Alzatevi da tavola',testo:'Maelis raccoglie le tazze, una per una, e guarda dove avete appoggiato le labbra. Poi ne prende una pulita.'}},
 c05_prigione:{luogo:'c05_frutteto',scontro:['pellun','pellun'],vai:'fine_capitolo',copre:['c05_prigione','c05_alba','c05_dopo']},
 c07_roccia:{luogo:'c07_gallerie',scontro:[],vai:'c07_archivio',copre:['c07_roccia']},
 c07_archivio:{luogo:'c07_archivio',scontro:['lurr','lurr','aelwyn'],vai:'fine_capitolo',copre:['c07_archivio','c07_arco','c07_sanita','c07_vigilia'],soglia:{t:'Entrate nell\'archivio',testo:'Ilwen posa l\'ultima scheggia e resta un momento con la mano aperta. «Qui dentro qualcuno respira piano», dice. «E non è nessuno dei nomi.»'}}
};
const API={LUOGHI:{c05_padiglione,c05_frutteto,c07_gallerie,c07_archivio},STORIA};
if(typeof module!=='undefined')module.exports=API;else root.SQ_ESPLORA_V2_ATTO1B=API;
})(typeof globalThis!=='undefined'?globalThis:this);
