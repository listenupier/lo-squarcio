/* Il Baratro v2 — luoghi a stanze dell'atto I: capitolo 6 (com'è fatto un luogo: js/content/esplora_v2.js e docs/superpowers/specs/2026-12-29-capitolo-6-a-stanze-design.md).
   I segni sono quelli delle scene che il luogo racconta: i capitoli dopo li leggono (js/content/conseguenze_v2.js, indole_v2.js, bivi_v2.js). */
(function(root){
const rettangolo=(x0,x1,y0,y1)=>{const l=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)l.push({x,y});return l};
const MAELIS={razza:'umano',genere:'f',classe:'warlock',veste:2,look:{pelle:0,capelli:'treccia',crini:'argento',barba:'nessuna',stoffa:'fumo',segno:'nessuno',alto:0,largo:0,cappuccio:false}};
const ILWEN={razza:'umano',genere:'f',classe:'ranger',veste:0,look:{pelle:1,capelli:'coda',crini:'bruno',barba:'nessuna',stoffa:'fumo',segno:'nessuno',alto:0,largo:0,cappuccio:false}};
const YSOLDE={razza:'umano',genere:'f',classe:'mago',veste:1,look:{pelle:0,capelli:'coda',crini:'cenere',barba:'nessuna',stoffa:'avorio',segno:'nessuno',alto:0,largo:0,cappuccio:false}};
const VIANDANTE={razza:'umano',genere:'m',classe:'ladro',veste:0,look:{pelle:1,capelli:'corti',crini:'castano',barba:'corta',stoffa:'ocra',segno:'nessuno',alto:0,largo:0,cappuccio:false}};

/* ---- La locanda, la sera. Letti chiari, persiane chiuse, un ospite che dorme da troppo. Nessuno vi cerca: vi aspettano ---- */
const c06_locanda={
 nome:'La locanda di Corvenne',calmo:true,partenza:'s',inizio:{x:4,y:1},luce:1,
 pianta:[
  'SssssS#KkkKkkkK',
  'ssssss1kkkkkkkk',
  'ssssss#kkkkkkkk',
  'SssSss#KkkKkkkK',
  '##2#######3####',
  'BbbbbB#PpppppPp',
  'bbbbbb4pppppppp',
  'BbbBbB#PppPpppP'],
 stanze:{
  s:{nome:'La sala bassa',suolo:'legno',dietro:'',entra:'A Corvenne vi danno una stanza senza chiedere quanto restate. I tavoli sono già apparecchiati per domani. Vicino al camino un ospite dorme seduto, con la forchetta in mano. Nessuno lo sveglia. È educazione.'},
  k:{nome:'La camera dei letti chiari',suolo:'tappeto',dietro:'Lenzuola che si stendono da sole.',entra:'Letti di legno chiaro, uno per ciascuno di voi. Li avevate contati? Nessuno li aveva contati. Le lenzuola sono tiepide, come se qualcuno si fosse alzato adesso per lasciarvi il posto.'},
  b:{nome:'Il bagno',suolo:'piastrelle',dietro:'Una goccia. Poi, in ritardo, la sua eco.',entra:'La vasca è piena fino all\'orlo e l\'acqua non si muove, nemmeno quando entrate. Sulle piastrelle ci sono impronte bagnate. Vanno verso la camera.'},
  p:{nome:'Il portico',suolo:'assi',dietro:'Un colpo di cesoie. Una pausa. Un colpo.',entra:'Da qui si vede il frutteto. Qualcuno pota, di notte, senza lanterna: un colpo, una pausa, un colpo. Le persiane sono spalancate verso di lui.'}},
 arredi:[{id:'lamp1',forma:'lampione',x:0,y:0},{id:'tav1',forma:'banco',x:3,y:3},{id:'lamp2',forma:'lampione',x:0,y:3},
  {id:'let1',forma:'letto',x:7,y:0},{id:'lamp3',forma:'lampione',x:14,y:0},{id:'let3',forma:'letto',x:7,y:3},{id:'let4',forma:'letto',x:10,y:3},
  {id:'lamp4',forma:'lampione',x:5,y:5},{id:'spe1',forma:'specchio',x:0,y:7},{id:'cas1',forma:'cassa',x:3,y:7},{id:'sac1',forma:'sacchi',x:5,y:7},
  {id:'lamp5',forma:'lampione',x:7,y:5},{id:'alb1',forma:'albero',x:7,y:7},{id:'gab1',forma:'gabbia',x:10,y:7},{id:'alb2',forma:'albero',x:14,y:7}],
 passi:[
  {tipo:'scelta',id:'persiane',testo:'Maelis vuole le persiane chiuse, prima di notte: andate sul portico'},
  {tipo:'scelta',id:'sonno',guida:true,testo:'Andate accanto al letto nella camera, e dormite',titolo:'Buonanotte',annuncio:'Con le persiane chiuse le cesoie si sentono meno. In compenso si sente il respiro di chi dorme, in tutte le stanze, a ritmo uguale. Troppo uguale. E vi accorgete di avere sonno anche voi, tutti nello stesso momento.'}],
 persone:[],
 sapute:[],
 scelte:[
  {id:'maelis',x:2,y:1,celle:[{x:2,y:1}],aspetto:MAELIS,volto:'art/storia/maelis.webp',nome:'Maelis',testo:'Ha contato le candele, e ne ha spenta una. «Chi si addormenta per ultimo chiude la porta», dice. «Di solito non serve.»',vie:[
   {n:'Chiedete chi pota di notte',d:'+10 XP',xp:10,parola:'chiede',testo:'«Sarvik.» Prima di dirlo ha guardato se le persiane erano chiuse. Non lo erano. «Toglie i rami di troppo. Decide lui quali.»'},
   {n:'Chiedete perché qui dormono tutti così bene',d:'risponde piano',prova:{ab:'intuizione',cd:12},xp:20,parola:'chiede',testo:'«Perché non chiede niente», dice. Poi si corregge: «Il letto. Il letto non chiede niente.»',ko:{san:2,testo:'«Provate», dice, gentile. E per un momento non vi ricordate più che cosa avevate chiesto.'}}]},
  {id:'ospite',x:1,y:2,celle:[{x:1,y:2}],aspetto:VIANDANTE,nome:'L\'ospite che dorme',testo:'Dorme da tre giorni, dice il registro. Ha la barba di una settimana e un\'espressione contenta.',vie:[
   {n:'Svegliatelo',d:'con le buone',prova:{ab:'persuasione',cd:12},xp:20,parola:'scuote',testo:'Apre gli occhi. Dice il nome di una donna, e sorride. Poi vi chiede chi è. La donna.',ko:{san:2,testo:'Non si sveglia. In compenso adesso respirate a tempo con lui, e ci mettete un po\' a smettere.'}},
   {n:'Toglietegli la forchetta di mano',d:'uno di voi si calma',parola:'toglie',testo:'La mano resta chiusa, della misura giusta. Gli infilate un tovagliolo. Sembra più comodo.'},
   {n:'Guardategli nelle tasche',d:'+12 lumite a testa, costa 2 di Eco',lumite:12,san:2,parola:'fruga',testo:'Una borsa piena, e un biglietto scritto da lui per sé: «ti chiami». Il resto è bianco.'}]},
  {id:'registro',x:5,y:0,forma:'leggio',nome:'Il registro degli ospiti',testo:'Due colonne: arrivi, partenze. La seconda ha molte righe vuote.',vie:[
   {n:'Leggete chi è rimasto',d:'le date non tornano',prova:{ab:'indagare',cd:12},xp:20,parola:'legge',testo:'Chi resta più di sette notti cambia calligrafia. Dopo la nona si firma con una croce. Qui hanno finito l\'inchiostro sulle croci.',ko:{testo:'Le righe sono fitte, e gli occhi si chiudono alla terza.'}},
   {n:'Firmate con un nome falso',d:'non si sa mai',xp:10,parola:'firma',testo:'L\'inchiostro esita, poi asciuga. In fondo alla riga compare un punto interrogativo, piccolo, beneducato.'}]},
  {id:'vasca',x:0,y:5,forma:'vasca',nome:'La vasca piena',testo:'L\'acqua è ferma come un vetro. Riflette il soffitto, e nel soffitto c\'è una tela di ragno che nel soffitto vero non c\'è.',vie:[
   {n:'Lavatevi le ferite',d:'tutti riprendono un po\' di Vita',fa:'medica',parola:'si lava',testo:'È tiepida. Il sangue non la sporca: scende sul fondo, in ordine, come se qualcuno lo raccogliesse.'},
   {n:'Togliete il tappo',d:'+15 XP, costa 2 di Eco',san:2,xp:15,parola:'svuota',testo:'L\'acqua gira, gira, e non cala. Da sotto, dopo un po\', una mano rimette il tappo.'}]},
  {id:'armadio',x:14,y:3,forma:'armadio',nome:'L\'armadio delle camicie da notte',testo:'Sono tutte della vostra misura. Una ha il vostro nome ricamato nel colletto.',vie:[
   {n:'Scucite il nome',d:'mano ferma',prova:{ab:'rapidita_mano',cd:12},xp:20,parola:'scuce',testo:'Il filo viene via intero, bianco, lunghissimo. L\'altro capo entra nel muro. Lo lasciate lì, annodato alla maniglia.',ko:{san:2,testo:'Il filo si spezza, e per un attimo avete un nome più corto.'}},
   {n:'Richiudete, e dormite vestiti',d:'non vi fidate',parola:'chiude',testo:'Dall\'interno dell\'armadio qualcuno sospira, deluso, come un sarto.'}]},
  {id:'persiane',x:13,y:5,forma:'grata',nome:'Le persiane sul frutteto',testo:'Le cesoie si fermano quando vi affacciate. Tra i rami c\'è qualcuno di molto alto, e guarda la finestra come si guarda una siepe.',vie:[
   {n:'Chiudetele piano',d:'+10 XP',xp:10,parola:'chiude',testo:'Il gancio entra senza rumore. Fuori, dopo un momento, il lavoro riprende: un colpo, una pausa, un colpo.'},
   {n:'Contate i colpi',d:'sta potando qualcosa di preciso',prova:{ab:'percezione',cd:12},xp:20,parola:'conta',testo:'Tanti colpi quanti siete voi. Poi una pausa più lunga, e ricomincia. Sta facendo le prove.',ko:{san:2,testo:'Perdete il conto, e lui aspetta. Riprende quando riprendete voi.'}},
   {n:'Salutatelo',d:'costa 2 di Eco',san:2,xp:15,parola:'saluta',testo:'Alza una mano. Ha dita lunghe, e tra le dita due lame. Le apre e le chiude, una volta. È un saluto anche quello.'}]},
  {id:'sonno',da:1,x:10,y:0,forma:'letto',nome:'Il letto di mezzo',testo:'Appena vi coricate, ognuno sogna una cosa diversa: una stanza con l\'acqua fino al petto, una voce che conta nomi, una mano che tiene un libro chiuso. Nessuno ha paura. Questo è il segno.',vie:[
   {n:'Lasciate che il sogno continui',d:'costa 2 di Eco',segno:'c06_sogno_lungo',san:2,parola:'si lascia andare',testo:'L\'acqua sale piano, tiepida, e il libro si apre senza sfogliare.'},
   {n:'Tentate di svegliarvi',d:'servirà, più avanti',prova:{ab:'intuizione',cd:13},segno:'c06_sogno_breve',xp:15,parola:'apre gli occhi',testo:'Aprite gli occhi sul soffitto della stanza. Il sogno resta indietro, come un panno bagnato. Poi li richiudete: ma adesso sapete dov\'è la porta.',ko:{san:2,testo:'Aprite gli occhi, ma sono ancora nell\'acqua: è solo più bassa.'}},
   {n:'Contate i nomi nel sogno',d:'arrivare in fondo è difficile',prova:{ab:'religione',cd:14},segno:'c06_sonno_r2',xp:20,parola:'conta',testo:'La voce conta fino a mille e uno. Il milleunesimo è il vostro.',ko:{san:2,testo:'Perdete il conto a tre. La voce ricomincia da capo, paziente.'}},
   {n:'Fa\' da guida nel sogno',d:'solo un esule conosce tutte quelle porte',solo:{background:'esule'},segni:['id_esul_guida'],segno:'c06_sogno_lungo',xp:25,fa:'medica',parola:'apre una porta',testo:'Nel tuo sonno ci sono sempre state troppe porte. Stanotte servono. Una per ciascuno, e l\'acqua resta fuori. La voce che contava si interrompe, incuriosita.'}]}],
 vinto:'L\'acqua arriva al petto, e non bagna. In fondo alla stanza c\'è qualcosa di bianco, steso come ad asciugare.'
};

/* ---- La stessa locanda, nel sogno. Ogni tre giri il sogno guarda: chi si muove è visto, chi resta fermo respira ---- */
const c06_sogno={
 nome:'La locanda sott\'acqua',partenza:'a',inizio:{x:8,y:7},
 pianta:[
  'TttTTttT#YyYyyY',
  'tttttttt3yyyyyy',
  'tttttttt#yyyyyY',
  'TttttTtt#YyyyyY',
  '##2####5#######',
  'LllLl#AaaaA#GgG',
  'lllll#aaaaa#ggg',
  'Lllll4aaaaa1ggg',
  'lllll#aaaaa#ggg',
  'LllLl#AaAaA#GgG'],
 stanze:{
  a:{nome:'La stanza con l\'acqua alta',suolo:'sommerso',dietro:'',entra:'È la vostra camera, con le stesse travi e lo stesso letto, e l\'acqua al petto. Si respira benissimo. Un lembo di stoffa bianca passa sotto la porta, tra le vostre gambe, e tira piano. Qualcuno, enorme e paziente, ride appena. Non vi chiede niente. Vi guarda, ogni tanto.'},
  t:{nome:'La sala della tela',suolo:'calce',dietro:'Un telaio che va, e nessuno che respira.',entra:'La tela occupa tutta la parete e va oltre. Ogni filo è un nome, ogni nome è una vita. Tra gli ultimi c\'è uno strappo, e il posto è quello dei vostri.'},
  y:{nome:'Il fondo',suolo:'melma',dietro:'Un pennino che gratta, senza fretta.',entra:'Qui l\'acqua è scura e i fili scendono dritti, come pioggia. In mezzo una donna è seduta sul fondo, con i capelli che salgono, e scrive. Non sembra morta. Sembra occupata.'},
  l:{nome:'Il dormitorio',suolo:'legno',dietro:'Molti respiri, e uno solo.',entra:'Letti che nella locanda vera non ci sono, in fila fino al buio. Quelli che dormono hanno tutti la vostra coperta. Uno ha anche la vostra faccia, ma più riposata.'},
  g:{nome:'Il cortile, di giorno',suolo:'selciato',dietro:'Luce sotto la porta. Luce vera.',entra:'È giorno. L\'acqua si ferma sulla soglia come un cane beneducato. In una gabbia vuota qualcuno ha appeso un nastro bianco.'}},
 velo:['a','t','l','y'],
 /* ogni terzo giro. Fermarsi, colpire, cercare, aprire va bene: camminare no */
 sguardo:{ogni:3,san:3,riposo:3,prima:'Al prossimo giro il sogno guarda: mettetevi dove volete restare',ora:'Il sogno guarda: chi cammina perde 3 di Eco, chi resta fermo ne riprende 3',
  inizia:'La risata smette. Il sogno guarda. In questo giro potete colpire, cercare e aprire, ma non camminare: non vede quello che non si muove.',
  visto:'{eroe} si muove, e l\'acqua si gira a guardare.',paga:'{eroe} è stato visto: perde 3 di Eco.',passa:'Lo sguardo vi passa addosso, e non trova niente. Avete ripreso fiato.',trova:'Lo sguardo si ferma su chi si è mosso. Prende un ricordo piccolo, con garbo, e se ne va.'},
 passi:[
  {tipo:'scelta',id:'tela',testo:'Un lembo della tela passa sotto il letto: andategli accanto'},
  {tipo:'pezzi',titolo:'I vostri fili',annuncio:'Nella tela, dove dovrebbero esserci i vostri nomi, c\'è uno strappo. I fili li hanno riavvolti e messi via, con ordine, nelle stanze di questa locanda. Trovate i rocchetti e riportateli alla tela. E quando il sogno guarda, fermi.'},
  {tipo:'scelta',id:'nome',guida:true,respiro:12,testo:'Provate a dire il vostro nome: andate accanto allo specchio, dove avete cominciato',titolo:'Il risveglio',annuncio:'L\'ultimo filo entra nella tela, e vi svegliate. È giorno, la luce passa dalle persiane. Poi qualcuno prova a dire il nome di un fratello, di una madre, e la bocca non lo trova. È assente, come un dente tolto. E l\'acqua, per terra, c\'è ancora.'},
  {tipo:'lavora',guida:true,sveglia:true,respiro:14,testo:'Svegliate chi dorme ancora, nel dormitorio',titolo:'Le cesoie',annuncio:'Non siete svegli. Siete solo più in alto. Finché qualcuno dorme al posto vostro, nel dormitorio, la porta del cortile non si apre. E le cesoie, adesso, sono dentro.'},
  {tipo:'arriva',guida:true,apre:'1',respiro:14,celle:rettangolo(12,14,5,9).filter((q)=>(q.x===13&&q.y!==8)||(q.y>5&&q.y<9&&q.x!==13)),testo:'Uscite insieme nel cortile, di giorno',titolo:'La porta del cortile',annuncio:'Quello che aveva la vostra faccia apre gli occhi, vi guarda, e si sposta per farvi posto. Dall\'altra parte della locanda una porta si apre da sola. Sotto c\'è una riga di luce, e la luce non è bagnata.'},
  {tipo:'scelta',id:'giorno',guida:true,quiete:true,testo:'Ilwen vi aspetta nel cortile: andatele accanto',titolo:'Il giorno dopo',annuncio:'La giornata a Corvenne passa come niente. Il frutteto è sereno, le gabbie sono vuote, qualcuno canticchia. Nessuno parla del sogno. Ilwen conta più piano. Aldous guarda sempre la stessa pianta. Ysmera, lontano, sposta un dito su un foglio di punti.'}],
 agguato:{x:6,y:2,vita:.45,danno:.4,spavento:1,parola:'si china a guardarvi',testo:'Sarvik il potatore entra di lato, perché dritto non passa. Si china, cerca il ramo di troppo, e lo trova. Non dovete abbatterlo: svegliate chi dorme, e uscite. Quando il sogno guarda sta attento anche lui.'},
 meta:{id:'telaio',forma:'telaio',celle:[{x:3,y:0},{x:4,y:0}],nome:'Lo strappo nella tela',comando:'Ricucite un filo nella tela',messo:'{eroe} passa il filo dove mancava, e la tela lo riconosce:',senza:'Lo strappo è largo una spalla. Mancano i fili: cercateli nelle altre stanze.'},
 pezzi:(n)=>(n>=5?3:2),
 pezzo:{uno:'rocchetto',tutti:'rocchetti',avete:'Avete i rocchetti: portateli allo strappo nella tela'},
 spia:{uno:'Vicino alla tela ne contate {n}.',zero:'Vicino alla tela si muovono solo i fili.'},
 rito:{id:'dormiente',forma:'letto',x:0,y:7,nome:'Chi dorme al posto vostro',comando:'Chiamatelo per nome',serve:(n)=>(n<=2?2:n<=4?3:5),
  prova:{ab:['intuizione','persuasione','medicina','intrattenere'],cd:12,si:'{eroe} lo chiama con il nome giusto. Le palpebre tremano, e nel dormitorio un respiro va fuori tempo.',no:'{eroe} lo chiama. Lui sorride, si gira dall\'altra parte, e si tira su la coperta.'},
  fatto:{xp:30,titolo:'Buongiorno',testo:'Si sveglia, e con lui tutta la fila. Vi guardano come si guarda chi ha fatto tardi. Poi, uno alla volta, cominciano a rifare i letti.'}},
 salgono:['isvar'],gregari:{vita:.45,danno:.4,spavento:1},
 tane:['t','l','y'],quanti:(n)=>(n>=6?2:1),arrivi:(n)=>(n>=4?2:1),
 pesoXp:1.2,
 botola:{x:6,y:1,nome:'l\'orlo della tela',esce:'si stacca dalla tela, un ramo alla volta'},
 persone:[],
 sapute:[
  {segno:'c06_sogno_breve',indizi:1,testo:'Vi eravate già svegliati una volta: sapete di sognare, e avete un indizio in più.'},
  {segno:'c06_tela_strappata',allarme:2,testo:'Un filo ha ceduto, e in alto qualcuno ascolta. L\'allarme parte da 2.'}],
 scelte:[
  {id:'tela',x:8,y:9,forma:'telaio',nome:'Un lembo della tela',testo:'«Non chiedo niente», dice la risata. «Ma chi ha dormito dà sempre qualcosa.» I fili sono bianchi, tiepidi, e hanno tutti una fine.',vie:[
   {n:'Toccate la tela',d:'+20 XP, costa 2 di Eco',segno:'c06_tela_r0',xp:20,san:2,parola:'tocca',testo:'Il filo è tiepido e vibra. Sentite un nome che conoscete, forse il vostro, forse quello di un amico.'},
   {n:'Cercate un nome tra i fili',d:'segna un posto sulla mappa',prova:{ab:'indagare',cd:14},fa:'indica',xp:25,parola:'cerca',testo:'Trovate Ysolde Marrenth, l\'ultimo filo cucito. Scende verso il fondo, a destra della tela. E accanto, uno dei vostri è stato portato via da poco: la traccia si vede ancora.',ko:{san:2,testo:'I fili si somigliano tutti. Ne scegliete uno a caso: è sbagliato, e se la prende.'}},
   {n:'Voltate le spalle alla tela',d:'allarme −2',segno:'c06_tela_r2',allarme:-2,parola:'si volta',testo:'La tela resta lì, alle vostre spalle, e vi aspetta senza fretta.'},
   {n:'Restate immobili finché il sogno non guarda altrove',d:'allarme −5, se nessuno respira',prova:{ab:'arcano',cd:12},segno:'c06_tela_r3',allarme:-5,san:2,parola:'si ferma',testo:'I sogni non vedono quello che non si muove. L\'uomo dei rami vi passa in mezzo e vi cerca. Quando se ne va, ognuno di voi ha dimenticato una canzone.',ko:{allarme:1,testo:'Uno di voi sogna di muoversi. Qui basta.'}},
   {n:'Seguite il vostro filo fin dove esce dall\'acqua',d:'+90 XP, allarme −5: lo avete sciolto voi',se:'c06_tela_sciolta',segno:'c06_risaliti',xp:90,allarme:-5,parola:'risale',testo:'Sciolto dagli altri, il filo sale dritto come una fune di Ilwen. Lo risalite a mani alterne, guardate la locanda dall\'alto, e tornate giù. L\'uomo dei rami vi cerca ancora dove i fili erano annodati, e taglia l\'acqua.'},
   {n:'Segui il filo dei Morrel',d:'solo chi ha quel sangue lo riconosce',solo:{background:'sangue'},fa:'indica',xp:35,parola:'scende',testo:'È più grosso degli altri, ed è bagnato. Lo prendi in mano e scendi senza trattenere il fiato: in quell\'acqua, a quanto pare, non serve. Gli altri tengono l\'altro capo.'}]},
  {id:'ysolde',x:12,y:1,celle:[{x:12,y:1}],aspetto:YSOLDE,sparisce:true,nome:'La donna che scrive',testo:'Il suo filo è l\'ultimo cucito, e l\'ago c\'è ancora attaccato. «Avete una domanda», dice Ysolde. «Io ho un filo solo. Se tiro per voi, si accorge.»',vie:[
   {n:'Chiedetele chi l\'ha tradita',d:'+40 XP, allarme +2',segno:'c06_ysolde_parlato',xp:40,allarme:2,parola:'chiede',testo:'«Chi mi ha portato il tè», dice, e scrive un nome sul vostro palmo. Poi il filo si tende. Vi spinge via con la mano libera, senza alzare gli occhi dalla pagina.'},
   {n:'Cucite il vostro filo accanto al suo',d:'+60 XP, allarme −4: mano ferma',prova:{ab:'rapidita_mano',cd:13},segno:'c06_filo_cucito',xp:60,allarme:-4,san:2,parola:'cuce',testo:'Tre punti, storti. Bastano. «Così non sono l\'ultima», dice lei. L\'acqua si abbassa di un dito, e la cosa paziente torna a contare altri fili.',ko:{segno:'c06_ysolde_parlato',allarme:1,testo:'L\'ago vi punge. Una goccia sola, nell\'acqua, ma chi sta sopra la sente.'}},
   {n:'Tagliate il filo e lasciatela andare',d:'Sarvik uscirà più debole',segno:'c06_filo_tagliato',fa:'debole',parola:'taglia',testo:'Il filo si spezza senza rumore. Lei posa la penna, si guarda le mani, e per la prima volta sembra stanca. «Ah», dice. «Si poteva.» Poi non c\'è più nessuno, e nella tela c\'è un buco in cui, più tardi, qualcuno inciamperà.'}]},
  {id:'vasca',x:5,y:3,forma:'vasca',nome:'Una vasca, sott\'acqua',testo:'È l\'unica cosa asciutta della locanda.',vie:[
   {n:'Entrateci un momento',d:'tutti riprendono un po\' di Vita',fa:'medica',parola:'si siede',testo:'Vi sedete a turno, vestiti, all\'asciutto. Da fuori l\'acqua vi guarda come si guarda chi mangia.'},
   {n:'Riempitela',d:'allarme −3, costa 2 di Eco',allarme:-3,san:2,parola:'riempie',testo:'Ci vuole tutta la pazienza che avete. Quando è piena, da qualche parte la risata si quieta, come se le aveste rimboccato le coperte.'}]},
  {id:'libro',x:9,y:3,forma:'leggio',nome:'Il libro chiuso',testo:'Lo tiene una mano, e della mano non si vede altro. La presa è leggera.',vie:[
   {n:'Prendetelo con garbo',d:'+1 indizio, costa 2 di Eco',fa:'indizio',san:2,parola:'prende',testo:'La mano ve lo lascia. È il registro della locanda, e questa volta la colonna delle partenze è piena: c\'è scritto anche da dove.'},
   {n:'Stringete la mano',d:'+20 XP',xp:20,parola:'stringe',testo:'Ricambia. È la prima cosa calda qui dentro. Poi vi conta le dita, una per una, e le trova giuste.'}]},
  {id:'attrezzi',x:0,y:9,forma:'cassa',nome:'La cassetta del potatore',testo:'Lime, olio, un panno. Tutto al suo posto, tranne le cesoie.',vie:[
   {n:'Buttate l\'olio',d:'Sarvik uscirà più debole',prova:{ab:'rapidita_mano',cd:12},fa:'debole',xp:10,parola:'rovescia',testo:'L\'olio sale verso il soffitto, in una colonna sola. Da qualche parte due lame si aprono, e fanno fatica a richiudersi.',ko:{san:2,testo:'Il flacone è pieno di denti da latte. Lo rimettete a posto, girato come prima.'}},
   {n:'Prendete il panno',d:'allarme −2',allarme:-2,parola:'prende',testo:'Lo avvolgete alla maniglia della porta. I sogni si accorgono delle maniglie, più che dei passi.'}]},
  {id:'nome',da:2,x:10,y:5,forma:'specchio',nome:'Lo specchio della camera',testo:'Vi guardate, e muovete le labbra. Lo specchio aspetta il nome, e il nome non arriva.',vie:[
   {n:'Provate a dirlo ancora',d:'finché torna',prova:{ab:'intuizione',cd:13},segno:'c06_nome_tenuto',xp:15,parola:'ripete',testo:'Il nome torna, ma sembra di un altro. Lo tenete stretto.',ko:{segno:'c06_nome_perso',san:2,testo:'La bocca resta vuota. Il nome non c\'è più.'}},
   {n:'Scrivete il nome sul vetro',d:'la mano ricorda meglio',prova:{ab:'indagare',cd:12},segno:'c06_nome_tenuto',xp:10,parola:'scrive',testo:'Scrivere aiuta. Il nome c\'è, al contrario, e sembra lo stesso.',ko:{segno:'c06_nome_perso',san:2,testo:'Il dito non obbedisce. Sul vetro c\'è un altro nome, e lo specchio annuisce.'}},
   {n:'Lasciate perdere',d:'fa meno male',segno:'c06_nome_perso',parola:'lascia',testo:'Il vuoto si fa spazio, e a poco a poco vi sembra normale.'}]},
  {id:'giorno',da:5,compare:true,x:13,y:8,celle:[{x:13,y:8}],aspetto:ILWEN,volto:'art/storia/volto-ilwen.webp',nome:'Ilwen Marr',testo:'Fa e disfa lo stesso nodo. «Avete dormito», dice. Non è una domanda, e non è contenta.',vie:[
   {n:'Raccontate il sogno come una storia, e aspettate gli altri',d:'se qualcuno risponde',prova:{ab:'intrattenere',cd:12},segno:'c06_giorno_r0',xp:15,parola:'racconta',testo:'Quasi tutti hanno sognato l\'acqua, ognuno a modo suo. Il sogno non è privato.',ko:{san:2,testo:'Nessuno vuole parlarne. Il silenzio è più pesante dell\'acqua.'}},
   {n:'Scendete subito a Dolmor',d:'meno si resta, meno si dorme',segno:'c06_subito',parola:'parte',testo:'Meno si resta a Corvenne, meno si dorme. Il prezzo è non sapere.'},
   {n:'Restate un altro giorno a riposare',d:'tutti riprendono un po\' di Vita, costa 2 di Eco',segno:'c06_riposo',fa:'medica',san:2,parola:'riposa',testo:'Il sonno torna, più dolce. Qualcuno, svegliandosi, ha un sorriso che non era suo.'}]}],
 paure:[{id:'inpiedi',forma:'coperto',x:14,y:3,peso:1,nome:'Chi dorme in piedi',cosa:'chi dorme in piedi sotto un lenzuolo',gesto:'Rimboccalo',copri:'gli sistema il lenzuolo sulle spalle. Sotto, qualcuno dice «grazie» senza svegliarsi.'}],
 punti:[
  {id:'arc1',forma:'argano',x:0,y:0,nome:'L\'arcolaio',ab:'indagare',cd:10,perno:'Sul fuso c\'è un rocchetto quasi finito. Il filo dice il vostro nome, a chi ci passa l\'unghia.',altro:{t:'Il fuso gira a vuoto. Da qui si vede tutta la tela, e chi ci sta davanti.',fa:'spia'}},
  {id:'ces1',forma:'sacchi',x:0,y:3,nome:'La cesta dei gomitoli',ab:'rapidita_mano',cd:10,perno:'In fondo alla cesta c\'è un rocchetto più pesante degli altri. È ancora tiepido.',altro:{t:'Gomitoli di nomi che non avete mai sentito. Uno fa le fusa, e aiuta.',fa:'calma'}},
  {id:'scr1',forma:'scrivania',x:11,y:0,nome:'Lo scrittoio della Maestra',ab:'storia',cd:10,perno:'Nel cassetto, usato come fermacarte, c\'è un rocchetto. Sotto, un biglietto: «questo è loro».',altro:{t:'Nel cassetto c\'è una scheggia avvolta in una pagina bianca.',fa:'premio',lumite:14}},
  {id:'bot1',forma:'armadio',x:14,y:2,nome:'L\'armadio che sale',ab:'atletica',cd:10,perno:'L\'armadio galleggia a un palmo da terra. Sotto, dove nessuno guarda, è rotolato un rocchetto.',altro:{t:'Dentro ci sono bende, piegate da qualcuno che sapeva come.',fa:'cura'}},
  {id:'bau1',forma:'cassa',x:0,y:5,nome:'Il baule ai piedi del letto',ab:'rapidita_mano',cd:10,perno:'Sotto le coperte di riserva c\'è un rocchetto, rimboccato come un bambino.',altro:{t:'Coperte di riserva, asciutte. Ci avvolgete i tagli.',fa:'cura'}},
  {id:'cas2',forma:'registri',x:3,y:9,nome:'Il cassettone',ab:'indagare',cd:10,perno:'Calzini spaiati, e in mezzo un rocchetto: è l\'unica cosa che ha un paio.',altro:{t:'Calzini spaiati, a centinaia. Uno è vostro, di quando eravate piccoli. Vi fa bene trovarlo.',fa:'calma'}},
  {id:'mat1',forma:'letto',x:6,y:9,nome:'Il vostro letto',ab:'percezione',cd:10,perno:'Sotto il cuscino, dove si mettono i denti, c\'è un rocchetto.',altro:{t:'Sotto il cuscino c\'è una moneta. Il dente non ve lo ricordate.',fa:'premio',lumite:12}}],
 arredi:[{id:'lamp1',forma:'lampione',x:6,y:5},{id:'lamp2',forma:'lampione',x:7,y:0},{id:'lamp3',forma:'lampione',x:14,y:0},{id:'col1',forma:'pilastro',x:9,y:0},{id:'let1',forma:'letto',x:3,y:5},
  {id:'lamp5',forma:'lampione',x:12,y:5},{id:'gab1',forma:'gabbia',x:14,y:5},{id:'alb1',forma:'albero',x:12,y:9},{id:'alb2',forma:'albero',x:14,y:9}],
 roba:['unguento','corda','sali','feltro','lente','olio'],
 enigmi:[{id:'carillon',forma:'banco',x:10,y:9,nome:'Il cofanetto sul comodino',tipi:['anelli','ampolle','ingranaggi'],ab:'arcano',liv:1,premio:{indizi:2},dice:'2 indizi',vinto:'Il cofanetto si apre e suona la canzone che vi cantavano. Manca una strofa. Dentro c\'è una pianta della locanda, disegnata da chi ci ha dormito troppo.'}],
 acqua:[],
 eventi:[
  {a:5,fa:'arrivo',prima:'qualcosa si stacca dalla tela',testo:'Dall\'orlo della tela si stacca una figura fatta di rami, e i rami hanno mani.'},
  {a:9,fa:'buio',prima:'l\'acqua si scurisce: chi è solo resta al buio',testo:'L\'acqua si scurisce. Dove siete soli, le lampade diventano pesci e se ne vanno.'},
  {a:14,fa:'arrivo',da:{x:3,y:8,nome:'il letto in fondo',esce:'scende dall\'ultimo letto del dormitorio'},prima:'qualcuno si alza nel dormitorio',testo:'Nel dormitorio qualcuno si alza senza svegliarsi, e non finisce di alzarsi.'},
  {a:20,fa:'arrivo',prima:'qualcosa si stacca dalla tela',testo:'Un\'altra figura di rami esce dalla tela, e si porta dietro il filo.'},
  {a:25,fa:'buio',prima:'l\'acqua si scurisce: chi è solo resta al buio',testo:'L\'acqua torna scura. I pesci non tornano.'},
  {a:44,fa:'perso',prima:'vi viene sonno, tutti insieme',testo:'Vi viene sonno, tutti insieme, nello stesso momento. I letti nel dormitorio sono già pronti. Uno per ciascuno. Li avevate contati?'}],
 umori:[
  {id:'attacca',peso:7},
  {id:'avvicina',peso:1,parola:'si avvicina',testo:'{m} si avvicina e vi toglie una foglia dalla spalla.'},
  {id:'fissa',peso:1,parola:'ondeggia',testo:'{m} si ferma e ondeggia, come se da qualche parte ci fosse vento.'},
  {id:'spegne',peso:1,parola:'spegne',testo:'{m} chiude le dita sulla lampada, e la stanza resta al buio.'}],
 voglie:[
  {id:'vicino',peso:4,n:'chi gli è più vicino'},
  {id:'solo',peso:2,n:'chi è più lontano dagli altri'},
  {id:'eco',peso:1,n:'chi ha meno Eco'}],
 segnali:[
  {id:'nome',fa:'voce',peso:1,da:2,cosa:'il nome detto da un altro',prima:'qualcuno prova la vostra voce: chi è solo si sente chiamare',testo:'Una voce chiama uno di voi. È la voce di uno di voi.'},
  {id:'ricamo',fa:'riga',stanza:'t',peso:1,cosa:'la tela che si ricama da sola',prima:'la tela continua da sola: chi è lì la legge',testo:'L\'ago va avanti senza nessuno. Ricama la stanza, e dentro la stanza voi.'},
  {id:'letti',fa:'paura',stanza:'l',peso:1,cosa:'i letti che si riempiono',prima:'nel dormitorio qualcuno si corica: chi è lì lo vede',testo:'Le lenzuola si gonfiano, una per una, e prendono la forma di chi manca.'},
  {id:'niente',fa:'niente',prima:'tutto tace',testo:'La risata si ferma. Poi riprende da dove era rimasta.'}],
 vinto:'Partite che è ancora chiaro. Alle vostre spalle, nel frutteto, un colpo, una pausa, un colpo. Nessuno di voi si volta. Tutti rallentate il passo per andare a tempo.'
};

/* quale scena apre quale luogo. copre = le scene che il luogo racconta; vai = dove si va dopo */
const STORIA={
 c06_sonno:{luogo:'c06_locanda',scontro:[],vai:'c06_tela',copre:['c06_sonno']},
 c06_tela:{luogo:'c06_sogno',scontro:['isvar','isvar','sarvik'],vai:'fine_capitolo',copre:['c06_tela','c06_filo','c06_risveglio','c06_giorno'],soglia:{t:'Scendete nel sogno',testo:'I fili vi scivolano tra le dita e passano sotto la porta. Dall\'altra parte c\'è la vostra camera, la stessa, con l\'acqua fino al petto. La porta è socchiusa. Le maniglie, nei sogni, si aprono sempre verso di voi.'}}
};
const API={LUOGHI:{c06_locanda,c06_sogno},STORIA};
if(typeof module!=='undefined')module.exports=API;else root.SQ_ESPLORA_V2_ATTO1D=API;
})(typeof globalThis!=='undefined'?globalThis:this);
