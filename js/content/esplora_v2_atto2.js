/* Il Baratro v2 — luoghi a stanze dell'atto II: capitolo 9 (com'è fatto un luogo: js/content/esplora_v2.js e docs/superpowers/specs/2026-12-29-capitolo-9-a-stanze-design.md).
   I segni sono quelli delle scene che il luogo racconta: i capitoli dopo li leggono (js/content/conseguenze_v2.js, indole_v2.js, bivi_v2.js). */
(function(root){
const rettangolo=(x0,x1,y0,y1)=>{const l=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)l.push({x,y});return l};
const SACERDOTE={razza:'umano',genere:'m',classe:'chierico',veste:2,look:{pelle:0,capelli:'rasati',crini:'cenere',barba:'nessuna',stoffa:'avorio',segno:'nessuno',alto:1,largo:0,cappuccio:false}};
const RASCHIATRICE={razza:'umano',genere:'f',classe:'druido',veste:0,look:{pelle:1,capelli:'coda',crini:'cenere',barba:'nessuna',stoffa:'fumo',segno:'nessuno',alto:0,largo:0,cappuccio:true}};
const FEDELE={razza:'umano',genere:'m',classe:'monaco',veste:0,look:{pelle:2,capelli:'corti',crini:'nero',barba:'corta',stoffa:'avorio',segno:'nessuno',alto:0,largo:1,cappuccio:false}};

/* ---- Le passerelle. Una città da cui escono solo i campanili, gente che cancella nomi con cura, e un sacerdote gentile. Nessuno vi cerca ---- */
const c09_passerelle={
 nome:'Le passerelle di Ymrath',calmo:true,partenza:'p',inizio:{x:3,y:2},luce:1,
 pianta:[
  'PpppPp#KkKkKkKk',
  'pppppp1kkkkkkkk',
  'pppppp#kkkkkkkk',
  'PppPpP#KkkkkkkK',
  '##2#######3####',
  'TttTttT#RrrRrrR',
  'ttttttt4rrrrrrr',
  'TtttTtT#RrrRrrR'],
 stanze:{
  p:{nome:'La prima passerella',suolo:'assi',dietro:'',entra:'Ymrath è una città annegata. Dall\'acqua nera escono i campanili, qualche tetto, e tra l\'uno e l\'altro assi e lanterne. Gente in tonaca raschia i nomi dal bronzo delle campane, li brucia in ciotole, e versa la cenere in acqua, come si innaffia un orto. Nessuno vi guarda in faccia: guardano le ferite.'},
  k:{nome:'La cappella dei tre santi',suolo:'calce',dietro:'Cera che cola, e nessun fumo.',entra:'Tre nicchie, e una candela per ognuna. Santa Ilvane ha le mani aperte, San Brond una lanterna, San Hael un libro chiuso. Per terra la cenere è disposta in cerchi, e qualcuno l\'ha pettinata.'},
  t:{nome:'La stanza delle campane basse',suolo:'lastre',dietro:'Ferro su bronzo. Un raschio lungo, e una pausa.',entra:'Le campane qui sono scese a terra, e i nomi si leggono ad altezza d\'occhi. Metà sono già lisci. Sulle altre c\'è una riga di gesso: dove ricominciare domattina.'},
  r:{nome:'La sala della ruota',suolo:'terra',dietro:'Un cigolio lento, che non ha mai fretta.',entra:'In fondo gira piano una ruota da campana. Ai raggi è legato qualcuno, con cura, con nodi che non fanno male. Quando la testa arriva in basso, sorride.'}},
 arredi:[{id:'lamp1',forma:'lampione',x:0,y:0},{id:'par1',forma:'parapetto',x:3,y:3},{id:'cas1',forma:'cassa',x:5,y:3},
  {id:'lamp2',forma:'lampione',x:7,y:0},{id:'nic1',forma:'nicchia',x:9,y:0},{id:'nic3',forma:'nicchia',x:13,y:0},{id:'pil1',forma:'pilastro',x:7,y:3},{id:'lamp3',forma:'lampione',x:14,y:3},
  {id:'cam1',forma:'campana',x:0,y:5},{id:'cam2',forma:'campana',x:3,y:5},{id:'lamp4',forma:'lampione',x:0,y:7},{id:'sca1',forma:'registri',x:4,y:7},{id:'cas2',forma:'cassa',x:6,y:7},
  {id:'lamp5',forma:'lampione',x:8,y:5},{id:'lamp6',forma:'lampione',x:14,y:5},{id:'sac1',forma:'sacchi',x:8,y:7},{id:'vas1',forma:'vasca',x:11,y:7},{id:'pil2',forma:'pilastro',x:14,y:7}],
 passi:[
  {tipo:'scelta',id:'canto',testo:'Qualcuno canta sotto la prima campana: andatele accanto'},
  {tipo:'scelta',id:'cappella',guida:true,testo:'Il sacerdote di cenere vi aspetta nella cappella: andategli accanto',titolo:'Tre santi',annuncio:'Il canto si sposta, e la gente si sposta con lui. In cima al campanile qualcuno ha acceso tre candele, e una mano grigia fino al gomito vi fa segno di entrare.'},
  {tipo:'scelta',id:'offerta',guida:true,testo:'Il sacerdote vi offre una cura nella sala della ruota: andategli accanto',titolo:'La ferita',annuncio:'Uno di voi zoppica da Dolmor, e non lo aveva detto. Il sacerdote sì. «Venite di là», dice. «Dove gira la ruota. Lì si sente meno.»'}],
 persone:[],
 sapute:[],
 scelte:[
  {id:'canto',x:4,y:0,forma:'campana',nome:'La prima campana',testo:'Il canto ripete tre nomi, sempre quelli. A ogni giro una lama toglie una lettera dal bronzo.',vie:[
   {n:'Ascoltate il canto dei santi',d:'tra le assi galleggia qualcosa',prova:{ab:'percezione',cd:12},segno:'c09_santi_ascoltati',oggetto:'x_campanello',xp:15,parola:'ascolta',testo:'Santa Ilvane, San Brond, San Hael: nomi veri, di morti veri. Tra le assi galleggia un campanello senza battaglio. Lo scuotete, e per un attimo smettete di sentire il canto.',ko:{san:2,testo:'Il canto ha un ritmo che si aggancia al respiro. Vi accorgete di cantare anche voi.'}},
   {n:'Chiedete dove sono i morti',d:'+10 XP',segno:'c09_valle_r1',xp:10,parola:'chiede',testo:'«Nella cenere», dice una donna senza voltarsi. «Dove devono essere.»'},
   {n:'Attraversate senza fermarvi',d:'qualcosa resta addosso lo stesso',segno:'c09_valle_r2',parola:'passa',testo:'Nessuno vi ferma. Nessuno vi guarda. La cenere vi resta sulle scarpe.'},
   {n:'Guarda le impronte sulle assi',d:'solo un cacciatore le legge',solo:{background:'cacciatore'},segno:'c09_santi_ascoltati',xp:25,parola:'segue le tracce',testo:'Quelle che arrivano alle campane sono scalze e bagnate, quelle che se ne vanno portano scarpe. Qualcuno sale dall\'acqua a farsi cancellare. Lo dici piano, e il canto intorno a voi perde una voce.'}]},
  {id:'donna',x:1,y:1,celle:[{x:1,y:1}],aspetto:RASCHIATRICE,sparisce:true,nome:'La donna che raschia',testo:'Ha una lama corta e un panno. Prima di togliere un nome ci passa sopra il dito, una volta.',vie:[
   {n:'Chiedetele se sa leggere',d:'+10 XP',xp:10,parola:'chiede',testo:'«No.» Ci pensa. «È per questo che scelgono me.»'},
   {n:'Tenetele ferma la lanterna',d:'tutti riprendono un po\' di Vita',fa:'medica',parola:'fa luce',testo:'Lavora meglio, con la luce. Quando ha finito vi passa il panno pulito, e indica i vostri tagli. Con quelli sì che sa che cosa fare.'}]},
  {id:'ciotola',x:0,y:3,forma:'monete',nome:'Una ciotola di cenere',testo:'È ancora calda. Galleggia una scheggia grigia, grande come un\'unghia.',vie:[
   {n:'Prendete la scheggia',d:'+10 lumite a testa, costa 2 di Eco',lumite:10,san:2,parola:'prende',testo:'Appena la chiudete nel pugno sapete come si chiamava. Appena lo aprite, non più.'},
   {n:'Versatela in acqua, come fanno loro',d:'+10 XP',xp:10,parola:'versa',testo:'La cenere non va a fondo. Fa il giro della passerella e si ferma dalla vostra parte.'}]},
  {id:'santi',x:11,y:0,forma:'nicchia',nome:'La nicchia di San Brond',testo:'La lanterna che ha in mano è vera. Sotto il vetro, al posto della fiamma, c\'è una scheggia di lumite.',vie:[
   {n:'Cercate una data',d:'i santi avevano un\'età',prova:{ab:'storia',cd:12},xp:20,parola:'cerca',testo:'È dietro il piedistallo, dove non arriva la mano. Trentun anni. Sotto, più piccolo: «portinaio». Nessuno lo aveva mai chiamato santo, da vivo.',ko:{san:2,testo:'La statua ha girato la testa. O l\'avevate vista male prima.'}},
   {n:'Accendete una candela per qualcuno',d:'uno di voi si calma',parola:'accende',testo:'Non dite per chi. Il sacerdote, dall\'altra parte della stanza, muove le labbra lo stesso: ha indovinato.'}]},
  {id:'cappella',da:1,fino:1,compare:true,x:11,y:2,celle:[{x:11,y:2}],aspetto:SACERDOTE,nome:'Il sacerdote di cenere',testo:'Vi saluta senza stringervi la mano. «Non offriamo niente che non abbiate già perso.» Più sotto, nella scala allagata, i campanari annegati tirano corde che non ci sono più.',vie:[
   {n:'Chiedete cosa fanno ai nomi',d:'+10 XP',segno:'c09_nomi_spiegati',xp:10,parola:'chiede',testo:'«Li purifichiamo. Un nome bruciato non pesa più sul vivo.»'},
   {n:'Chiedete se i santi erano persone vere',d:'potrebbe non rispondere',prova:{ab:'religione',cd:13},segno:'c09_santi_veri',xp:20,parola:'chiede',testo:'«Lo erano. Erano i primi che il Concilio ha bruciato, quando la città era giovane.»',ko:{san:2,testo:'Il sacerdote sorride senza rispondere. Una delle tre candele si spegne da sola.'}},
   {n:'Rifiutate di parlare con lui',d:'se ne ricorderà',segno:'c09_cappella_r2',parola:'tace',testo:'Annuisce, paziente come chi ha il tempo dalla sua parte.'},
   {n:'Battete sulle assi il ritmo delle campane',d:'servirà, quando l\'acqua sale',prova:{ab:'intrattenere',cd:12},segno:'c09_cappella_r3',xp:20,parola:'batte',testo:'Con le nocche, con i talloni: tre colpi e una pausa. Nell\'acqua i campanari si fermano, credono che sia ora, e tornano giù a suonare. A voi il ritmo resta nelle mani.',ko:{san:2,testo:'Sbagliate la pausa. Dalla scala allagata qualcuno sale tre gradini, e resta lì ad aspettare quella giusta.'}},
   {n:'Di\' la preghiera intera',d:'solo un chierico conosce la quarta strofa',solo:{classe:'chierico'},segno:'c09_santi_veri',xp:30,parola:'prega',testo:'C\'è una quarta strofa, che qui non canta nessuno. Chiede scusa ai morti. Il sacerdote muove le labbra insieme a te: la conosceva. Si era proibito di ricordarla.'}]},
  {id:'nomi',x:6,y:5,forma:'campana',nome:'Una campana ancora piena',testo:'Duecento nomi, in righe strette. Il gesso comincia dalla terza.',vie:[
   {n:'Leggeteli, almeno una volta',d:'ad alta voce: costa 2 di Eco',san:2,xp:20,parola:'legge',testo:'Ci vuole più di quanto sembri. Alla fine il bronzo è tiepido, e la donna con la lama è ferma sulla porta. Aspetta che abbiate finito, e poi comincia.'},
   {n:'Cancellate il segno di gesso',d:'un giorno in più, per duecento persone',xp:10,parola:'cancella',testo:'Domattina dovranno ricontare da dove ripartire. Non è molto. È un giorno.'}]},
  {id:'offerta',da:2,compare:true,x:11,y:6,celle:[{x:11,y:6}],aspetto:SACERDOTE,nome:'Il sacerdote, accanto alla ruota',testo:'«Posso guarirla. Un nome in cambio: uno solo, di una persona che amate. Lo bruceremo per voi e la ferita si chiuderà. Non fa male. Dopo, non saprete cosa vi manca.»',vie:[
   {n:'Accettate l\'offerta',d:'tutti riprendono Vita: costa un nome, e 3 di Eco',segno:'c09_ferita_curata',fa:'medica',san:3,parola:'accetta',testo:'Il sacerdote chiude gli occhi. La ferita si richiude come un sipario. Dite un nome, tutti insieme. Un momento dopo state cercando di ricordare che cosa avete detto.'},
   {n:'Rifiutate, e curate la ferita da soli',d:'il nome lo tenete',prova:{ab:'medicina',cd:12},segno:'c09_nome_tenuto',fa:'medica',xp:20,parola:'fascia',testo:'Una benda, un\'imprecazione, un po\' di tempo. Il sacerdote non insiste.',ko:{segno:'c09_nome_tenuto',san:2,testo:'Il lavoro è mal fatto, e brucia. Il nome però ce l\'avete ancora: lo ripetete piano, per esserne sicuri.'}},
   {n:'Offrite il nome di un nemico',d:'forse il fuoco non controlla',prova:{ab:'religione',cd:13},segno:'c09_ferita_curata',fa:'medica',xp:15,parola:'offre',testo:'Il sacerdote esita. «Il dolore ha un prezzo, ma non ogni nome ha lo stesso peso.» Accetta.',ko:{san:2,testo:'«Non è un nome che amate.» Ritira le mani.'}},
   {n:'Chiedetegli quale nome ha bruciato lui',d:'se riuscite a dirlo senza cattiveria',prova:{ab:'intuizione',cd:13},segno:'c09_nome_tenuto',xp:20,parola:'chiede',testo:'Il sacerdote apre la bocca e non trova niente. Resta così, con le mani a mezz\'aria, e intanto voi avete finito di fasciare. «Non me lo aveva mai chiesto nessuno», dice. La ruota, dietro di lui, si ferma.',ko:{segno:'c09_nome_tenuto',san:1,testo:'«Un nome bello», risponde subito. Troppo in fretta: lo dice a tutti. Fasciate la ferita da soli, senza guardarlo.'}},
   {n:'Chiudi la ferita senza prendere niente',d:'solo un chirurgo può farlo davanti a lui',solo:{background:'chirurgo'},segni:['id_chir_gratis'],segno:'c09_nome_tenuto',fa:'medica',xp:30,parola:'cuce',testo:'Ago, filo, acqua bollita. Il sacerdote guarda le tue mani come si guarda una bestemmia ben detta. «E il prezzo?», chiede. È la prima volta che un Sethis risponde: «Nessuno».'}]},
  {id:'ruota',x:11,y:5,forma:'ruota',nome:'Chi è legato alla ruota',testo:'Gira a testa in giù, poi a testa in su. A ogni giro vi guarda come se foste appena entrati.',vie:[
   {n:'Chiedetegli se vuole scendere',d:'+10 XP, costa 2 di Eco',san:2,xp:10,parola:'chiede',testo:'«Chi?», dice. Si guarda le mani, i polsi, i nodi. Poi il giro ricomincia, e ve lo chiede di nuovo.'},
   {n:'Allentate un nodo',d:'uno solo, che non si veda',prova:{ab:'rapidita_mano',cd:12},xp:20,parola:'allenta',testo:'La mano libera resta dov\'era, aperta. Al giro dopo trova la vostra, la stringe, e la lascia andare in tempo.',ko:{san:2,testo:'La corda è bagnata, e sotto la corda non c\'è un polso. C\'è legno.'}}]}],
 vinto:'Il sacerdote spegne le candele con due dita. «Restate fino a sera», dice. «Quando l\'acqua sale, da qui si vede bene.»'
};

/* ---- La torre delle campane. Ogni tre giri l'acqua prende una stanza; la campana piccola la fa scendere, e si fa sentire ---- */
const c09_campane={
 nome:'La torre delle campane',partenza:'a',inizio:{x:7,y:7},
 pianta:[
  'CccC#EeEeE#FffF',
  'cccc2eeeee#ffff',
  'cccc#eeeee#ffff',
  'CccC#EeeeE#FffF',
  '##3###4#####1##',
  'BbbB#AaaaA#ddDD',
  'bbbb5aaaaa6dddd',
  'bbbB#aaaaa#dddD',
  'bbbb#aaaaa#dddd',
  'BbbB#AaAaA#DddD'],
 stanze:{
  a:{nome:'La cella della campana liscia',suolo:'lastre',dietro:'',entra:'Vi siete seduti a riposare, e manca qualcosa. Non un oggetto. Un volto: la persona di cui avete parlato sulla scala, e che adesso nessuno ricorda. Sulla campana, sopra di voi, c\'è un tratto di bronzo liscio che prima non c\'era. Sotto, l\'acqua ha cominciato a salire.'},
  b:{nome:'La navata',suolo:'piastrelle',dietro:'Acqua ferma. Poi, piano, acqua che non è più ferma.',entra:'Le panche sono in fila davanti a un altare che sta già sotto. Sullo schienale di ognuna c\'è un numero. I posti sono tutti prenotati.'},
  c:{nome:'La stanza delle raschiature',suolo:'legno',dietro:'Qualcosa di sottile che cade, a mucchi.',entra:'La polvere di bronzo copre tutto, fine come farina. Qui portano quello che resta delle lettere, prima del fuoco. Qualcuno ci ha camminato dentro, avanti e indietro, tutta la notte.'},
  d:{nome:'Il pontile',suolo:'assi',dietro:'Assi che sbattono, e una corda che tira.',entra:'Da qui partiva la passerella per la torre maggiore. Tre pali, due tavole, e poi l\'acqua. Dall\'altra parte una porta, e una luce sotto la porta.'},
  e:{nome:'La campana grande',suolo:'mattoni',dietro:'Un ronzio basso, che si sente nei denti.',entra:'Riempie la stanza. Sul bordo non resta un nome solo, e però ronza: ogni volta che qualcuno di voi parla, ripete l\'ultima parola.'},
  f:{nome:'La loggia della torre maggiore',suolo:'calce',dietro:'Fumo, e un canto con un\'altra voce.',entra:'L\'acqua non arriva fin qui. Dalle finestre si vedono i campanili accendersi, uno per volta, e in mezzo una colonna di fumo più alta delle altre.'}},
 /* ogni terzo giro. L'ordine delle stanze è quello in cui stanno in basso */
 marea:{ogni:3,stanze:['b','d','c','e'],danno:1,nuota:['nuvren'],
  inizia:'L\'acqua gorgoglia sotto le assi. A fine giro prende un\'altra stanza: chi suona la campana piccola può farla scendere.',sale:'L\'acqua entra: {dove}. Lì si cammina a fatica, e a fine giro il freddo toglie Vita.',gelo:'{eroe} ha l\'acqua nera alla vita',
  campana:{x:5,y:5,comando:'Suona la campana piccola',suona:'{eroe} tira la corda. L\'acqua, sotto, si ricorda di avere un posto, e scende: {dove}.'}},
 passi:[
  {tipo:'scelta',id:'volto',testo:'Sulla campana manca un volto: andatele accanto'},
  {tipo:'pezzi',titolo:'L\'acqua sale',annuncio:'La passerella da cui siete arrivati non c\'è più. L\'altra, quella per la torre maggiore, comincia al pontile e finisce dopo due tavole. Trovate delle assi e rimettetela in piedi. La campana piccola, qui, fa scendere l\'acqua di una stanza ogni volta che la suonate.'},
  {tipo:'lavora',guida:true,sveglia:true,respiro:12,testo:'Suonate la campana grande',titolo:'La ruota si stacca',annuncio:'La passerella regge. Dall\'altra parte la porta è chiusa: a Ymrath la torre si apre solo al suono della campana grande. Alle vostre spalle qualcosa cade dal perno, si raddrizza, e comincia a rotolare. Non era legato alla ruota. È la ruota.'},
  {tipo:'arriva',guida:true,apre:'1',respiro:14,celle:rettangolo(11,14,0,2).filter((q)=>!(q.y===0&&(q.x===11||q.x===14))),testo:'Attraversate insieme, fino alla torre maggiore',titolo:'La porta della torre',annuncio:'Dall\'altra parte tolgono la sbarra. La passerella è larga due tavole, e la ruota no: lì sopra non vi può seguire.'},
  {tipo:'scelta',id:'sera',guida:true,quiete:true,asciuga:true,testo:'Il sacerdote ha portato la zuppa: andategli accanto',titolo:'La sera a Ymrath',annuncio:'Alla sera i campanili si illuminano di piccoli fuochi, uno per finestra. Chi ha cantato tutto il giorno ora dorme sulle assi. Il sacerdote vi lascia una scodella e non chiede niente. Dalla torre più alta sale una colonna di fumo, e il canto che arriva da lì ha un\'altra voce.'}],
 agguato:{x:12,y:7,vita:.6,danno:.4,spavento:1,parola:'rotola fuori dall\'acqua',testo:'La ruota batte due volte contro le assi e si ferma in piedi. I raggi si aprono come dita, e in mezzo c\'è ancora quel sorriso. Ghel. Non dovete abbatterlo: suonate la campana grande, e attraversate.'},
 meta:{id:'pontile',forma:'passerella',celle:[{x:13,y:5},{x:14,y:5}],nome:'La passerella rotta',comando:'Inchiodate un\'asse alla passerella',messo:'{eroe} stende l\'asse e ci sale sopra, per prova. Tiene:',senza:'La passerella finisce dopo due tavole. Mancano le assi: cercatele nelle altre stanze.'},
 pezzi:(n)=>(n>=5?3:2),
 pezzo:{uno:'asse',tutti:'assi',tutte:true,avete:'Avete le assi: portatele alla passerella, sul pontile'},
 spia:{uno:'Sul pontile ne contate {n}.',zero:'Sul pontile sbattono solo le tavole.'},
 rito:{id:'grande',forma:'campana',x:7,y:0,nome:'La campana grande',comando:'Tirate la corda grossa',serve:(n)=>(n<=2?2:n<=4?3:5),
  prova:{ab:['atletica','intrattenere','religione','percezione'],cd:12,si:'{eroe} si appende alla corda. Un colpo pieno: l\'acqua, in tutta la torre, fa un cerchio solo.',no:'{eroe} tira fuori tempo. La campana risponde con mezza nota, e qualcuno, sotto, si offende.'},
  fatto:{xp:30,titolo:'Tre colpi e una pausa',testo:'All\'ultimo colpo rispondono tutte, anche quelle lisce, anche quelle sotto. I campanari annegati lasciano quello che hanno in mano: è ora. Dall\'altra parte del pontile qualcuno toglie una sbarra.'}},
 /* chi arriva dopo: solo i campanari. Una specie sola fa meno paura di tre */
 salgono:['nuvren'],gregari:{vita:.55,danno:.45,spavento:1},
 tane:['b','e','d'],quanti:(n)=>(n>=6?2:1),arrivi:(n)=>(n>=4?2:1),
 pesoXp:1,
 botola:{x:1,y:7,nome:'l\'acqua della navata',esce:'sale dall\'acqua della navata, una mano sulla corda'},
 persone:[],
 sapute:[
  {segno:'c09_santi_ascoltati',indizi:1,testo:'Conoscete il canto, e a quale strofa prendono fiato: un indizio in più.'},
  {segno:'c09_volto_macchiato',allarme:2,testo:'Sul bronzo è rimasta una macchia con due occhi, e la seguono tutti. L\'allarme parte da 2.'}],
 scelte:[
  {id:'volto',x:7,y:9,forma:'campana',nome:'Il bronzo liscio',testo:'Qui manca un volto. Non è un\'amnesia: un nome è andato, e con il nome il resto. Nel bronzo vi specchiate tutti, e c\'è un posto vuoto.',vie:[
   {n:'Provate a ricostruire il volto',d:'partendo da quello che resta',prova:{ab:'indagare',cd:14},segno:'c09_volto_tenuto',xp:20,parola:'ricostruisce',testo:'Un profilo, un taglio di capelli. Poco. Ma resta.',ko:{san:2,testo:'Il volto non si forma. Al suo posto c\'è una porta.'}},
   {n:'Chiedete agli altri se se lo ricordano',d:'costa 2 di Eco',segno:'c09_guarigione_r1',san:2,xp:10,parola:'chiede',testo:'Nessuno. Ilwen conta in fretta. Aldous distoglie lo sguardo.'},
   {n:'Lasciate perdere',d:'fa meno male',segno:'c09_volto_perso',xp:10,parola:'lascia',testo:'Il vuoto si chiude come una ferita. Strano: fa meno male di prima.'},
   {n:'Incidete il disegno nel bronzo',d:'+60 XP: perché resti',se:'c09_volto_disegnato',segno:'c09_volto_inciso',xp:60,parola:'incide',testo:'Con la punta di un coltello, a turno, seguite il carbone. Il bronzo canta appena, ogni volta che la lama gira. Quando avete finito date un colpo con le nocche. La campana suona, e per un attimo sapete di chi parla.'}]},
  {id:'corda',x:5,y:3,forma:'argano',nome:'Le corde dei campanari',testo:'Scendono dal soffitto ed entrano nell\'acqua. Ogni tanto, da sotto, qualcuno controlla che siano tese.',vie:[
   {n:'Tirate tre colpi e una pausa',d:'allarme −5: credono che sia ora',se:'c09_cappella_r3',allarme:-5,xp:25,parola:'tira',testo:'Il ritmo ce l\'avete ancora nelle mani. Da sotto rispondono, tutti insieme, contenti. Per un po\' hanno da fare.'},
   {n:'Annodate le corde tra loro',d:'allarme −3, se siete svelti',prova:{ab:'rapidita_mano',cd:12},allarme:-3,xp:15,parola:'annoda',testo:'Quando il primo tira, tira anche gli altri. Li sentite litigare, educati, sott\'acqua.',ko:{allarme:1,testo:'Una corda vi scappa, e la campana dà un mezzo rintocco.'}},
   {n:'Seguitene una con le mani',d:'+1 indizio, costa 3 di Eco',fa:'indizio',san:3,parola:'segue',testo:'In fondo c\'è una mano, fredda e paziente. Vi scrive qualcosa sul palmo, con un dito. Poi vi rimanda su.'}]},
  {id:'fedele',x:1,y:2,celle:[{x:1,y:2}],fino:1,aspetto:FEDELE,sparisce:true,nome:'Un fedele con il setaccio',testo:'Setaccia la polvere di bronzo, e mette da parte i pezzetti che sembrano lettere. Ha le ginocchia bagnate.',vie:[
   {n:'Chiedetegli dove sono le assi',d:'segna un posto sulla mappa',fa:'indica',parola:'chiede',testo:'Non alza la testa. Indica con il setaccio. «Le hanno tolte loro. Dicono che chi vuole arrivare, arriva.»'},
   {n:'Aiutatelo a comporre una parola',d:'+20 XP, costa 2 di Eco',san:2,xp:20,parola:'compone',testo:'Mancano due lettere. Ne prendete due simili. Lui legge, e gli si aprono gli occhi: era il suo.'},
   {n:'Mandatelo via, prima che salga l\'acqua',d:'ferma la ruota: Ghel uscirà più debole',prova:{ab:'persuasione',cd:12},fa:'debole',xp:15,parola:'convince',testo:'Lascia il setaccio, prende un chiodo lungo. Passando accanto alla ruota lo infila tra due raggi, come si chiude una finestra.',ko:{san:2,testo:'«Salga pure», dice. «Io so nuotare.» Sotto la tonaca non ha più le gambe da un pezzo.'}}]},
  {id:'altare',x:3,y:9,forma:'nicchia',nome:'L\'altare della navata',testo:'Le candele sono accese, e l\'acqua ci passa sopra senza spegnerle.',vie:[
   {n:'Prendete le offerte',d:'+14 lumite a testa, costa 3 di Eco',lumite:14,san:3,parola:'prende',testo:'Schegge, e un anello troppo piccolo. Quando le mettete in borsa, le candele si girano verso di voi.'},
   {n:'Lasciate qualcosa',d:'+15 XP',xp:15,parola:'lascia',testo:'Un bottone, una moneta storta. Il giorno dopo, vi dicono, le offerte tornano a galla. Quelle vere.'}]},
  {id:'sera',da:4,compare:true,x:12,y:0,celle:[{x:12,y:0}],aspetto:SACERDOTE,nome:'Il sacerdote, con la zuppa',testo:'Nella scodella galleggia una scheggia di lumite. La toglie con un cucchiaio, e la mette in tasca. «Domani c\'è molta gente», dice.',vie:[
   {n:'Andate a vedere il fuoco grande',d:'+15 XP: contate le uscite',segno:'c09_fuoco_visto',xp:15,parola:'esce',testo:'Camminate nel buio, da una passerella all\'altra. Il canto cresce. Contate le uscite, senza dirvelo.'},
   {n:'Aspettate l\'alba',d:'costa 2 di Eco',san:2,parola:'aspetta',testo:'Il fumo sale tutta la notte. Alle prime luci è ancora lì.'},
   {n:'Chiedete che rito è',d:'forse ve lo dice',prova:{ab:'religione',cd:12},segno:'c09_sera_r2',xp:15,parola:'chiede',testo:'«Il rogo. Domani, a mezzogiorno. Venite, se volete capire.»',ko:{san:2,testo:'Il sacerdote sorride. Nessuna risposta.'}},
   {n:'Ripeti il canto della torre',d:'solo un kenku ha quella voce',solo:{razza:'kenku'},segno:'c09_fuoco_visto',xp:35,parola:'canta',testo:'Una strofa sola, con la voce esatta di chi canta lassù. Il sacerdote lascia cadere il cucchiaio. Poi risponde alla domanda che nessuno ha ancora fatto, a bassa voce, guardandoti come si guarda un parente morto.'}]}],
 paure:[{id:'annegato',forma:'uomo',x:14,y:9,peso:1,nome:'Chi dorme sul pontile',cosa:'chi dorme con la faccia nell\'acqua',gesto:'Voltalo',copri:'lo volta su un fianco. Lui si sistema, e continua a dormire.'}],
 punti:[
  {id:'nav1',forma:'banco',x:0,y:5,nome:'La panca in fondo',ab:'indagare',cd:10,perno:'Il sedile si solleva: è un\'asse sola, dritta, lunga il giusto. Sotto, inciso: «occupato».',altro:{t:'Sotto il sedile ci sono bende asciutte, piegate in un fazzoletto da messa.',fa:'cura'}},
  {id:'nav3',forma:'registri',x:0,y:9,nome:'I libri dei canti',ab:'storia',cd:10,perno:'Lo scaffale è fatto di assi buone. Una esce, e i libri restano dov\'erano.',altro:{t:'Tra due pagine c\'è una scheggia, a tenere il segno.',fa:'premio',lumite:14}},
  {id:'ras1',forma:'scrivania',x:0,y:0,nome:'Il tavolo dei raschiatori',ab:'indagare',cd:10,perno:'Il piano è un\'asse posata su due barili. Sotto ci sono incise tutte le lettere, per chi non le sa.',altro:{t:'Tra la polvere ci sono lettere intere. Le girate, e dicono «calma». Sarà un caso.',fa:'calma'}},
  {id:'ras2',forma:'armadio',x:3,y:0,nome:'L\'armadio delle lame',ab:'rapidita_mano',cd:10,perno:'Il fondo dell\'armadio è un\'asse chiodata male. Basta tirare.',altro:{t:'Lame in fila, dalla più lunga. In fondo, un vasetto di unguento: ci si taglia spesso.',fa:'cura'}},
  {id:'cam1',forma:'cassa',x:9,y:0,nome:'La cassa dei battagli',ab:'atletica',cd:10,perno:'Il coperchio viene via intero: è un\'asse di quercia, e galleggerebbe.',altro:{t:'Battagli, a decine, ognuno con un cartellino. Da qui si vede il pontile.',fa:'spia'}},
  {id:'pon1',forma:'cassa',x:14,y:7,nome:'La barca rovesciata',ab:'atletica',cd:10,perno:'Dal fondo della barca viene via un\'asse, già curva al punto giusto. Sotto, qualcuno aveva dormito.',altro:{t:'Sotto la barca c\'è un fagotto: bende, e un biglietto. «Torno.»',fa:'cura'}},
  {id:'pon2',forma:'sacchi',x:11,y:9,nome:'Le reti',ab:'rapidita_mano',cd:10,perno:'Impigliata nelle reti c\'è un\'asse della passerella vecchia. Ha ancora il chiodo.',altro:{t:'Nelle reti ci sono solo campanelli, piccoli, da bambino. Uno suona. State zitti finché non smette.',fa:'calma'}}],
 arredi:[{id:'campanella',forma:'campanella',x:5,y:5},{id:'lamp1',forma:'lampione',x:9,y:5},{id:'lamp2',forma:'lampione',x:5,y:9},{id:'pil1',forma:'pilastro',x:3,y:5},{id:'nav2',forma:'vasca',x:3,y:7},{id:'cam2',forma:'ganciera',x:9,y:3},{id:'lamp3',forma:'lampione',x:0,y:3},{id:'mon1',forma:'monete',x:3,y:3},
  {id:'pil2',forma:'pilastro',x:5,y:0},{id:'lamp4',forma:'lampione',x:11,y:0},{id:'par1',forma:'parapetto',x:14,y:0},{id:'pil3',forma:'pilastro',x:11,y:3},{id:'cas1',forma:'cassa',x:14,y:3}],
 roba:['unguento','corda','sali','feltro','lente','olio'],
 enigmi:[{id:'carillon',forma:'banco',x:9,y:9,nome:'Il banco del campanaro',tipi:['ingranaggi','anelli','ampolle'],ab:'indagare',liv:1,premio:{indizi:2},dice:'2 indizi',vinto:'Il meccanismo scatta, e un carillon da tasca suona quattro note. Sul coperchio c\'è scritto a chi andava dato. Il nome è ancora intero.'}],
 acqua:[{x:3,y:7}],
 eventi:[
  {a:6,fa:'arrivo',prima:'qualcuno sale dall\'acqua della navata',testo:'Nella navata una corda si tende, e qualcuno risale.'},
  {a:10,fa:'buio',prima:'il vento spegne le lampade: chi è solo resta al buio',testo:'Il vento entra dalle feritoie. Dove siete soli, le lampade si spengono.'},
  {a:14,fa:'arrivo',da:{x:1,y:2,nome:'la finestra delle raschiature',esce:'entra dalla finestra delle raschiature, bagnando la polvere'},prima:'qualcuno bussa alla finestra delle raschiature',testo:'Dove si raschiano i nomi c\'è una finestra, e dietro la finestra c\'è solo acqua. Bussano.'},
  {a:20,fa:'arrivo',prima:'qualcuno sale dall\'acqua della navata',testo:'Un\'altra mano, sul bordo della navata. Questa ha ancora un anello.'},
  {a:25,fa:'buio',prima:'il vento spegne le lampade: chi è solo resta al buio',testo:'Il vento torna, e sa già dove sono le lampade.'},
  {a:30,fa:'arrivo',da:{x:1,y:2,nome:'la finestra delle raschiature',esce:'entra dalla finestra delle raschiature, bagnando la polvere'},prima:'qualcuno bussa alla finestra delle raschiature',testo:'Bussano di nuovo, tutti insieme. Poi smettono di bussare.'},
  {a:44,fa:'perso',prima:'l\'acqua arriva alle campane',testo:'L\'acqua arriva alle campane, e le campane smettono. Sotto è tutto molto ordinato. C\'è un posto con il vostro nome.'}],
 umori:[
  {id:'attacca',peso:7},
  {id:'avvicina',peso:1,parola:'si avvicina',testo:'{m} si avvicina e vi porge la corda, per cortesia.'},
  {id:'fissa',peso:1,parola:'conta',testo:'{m} si ferma e conta i colpi. Ne manca uno.'},
  {id:'spegne',peso:1,parola:'spegne',testo:'{m} chiude la mano bagnata sulla lampada, e la stanza resta al buio.'}],
 voglie:[
  {id:'vicino',peso:4,n:'chi gli è più vicino'},
  {id:'solo',peso:2,n:'chi è più lontano dagli altri'},
  {id:'ferito',peso:2,n:'chi ha perso più Vita'},
  {id:'luce',peso:1,n:'chi porta una luce'}],
 segnali:[
  {id:'panche',fa:'paura',stanza:'b',peso:1,cosa:'le panche che si riempiono',prima:'nella navata qualcuno prende posto: chi è lì lo vede',testo:'Le panche scricchiolano tutte insieme, come quando ci si siede.'},
  {id:'polvere',fa:'riga',stanza:'c',peso:1,cosa:'il nome nella polvere',prima:'la polvere di bronzo si muove: chi è lì la legge',testo:'La polvere si mette in fila da sola, e forma una parola.'},
  {id:'niente',fa:'niente',prima:'tutto tace',testo:'L\'acqua smette di battere contro i muri. Ascolta anche lei.'}],
 vinto:'Vi addormentate a turno, con la schiena contro la pietra asciutta. Sotto, le campane lisce suonano piano, e nessuno sa più per chi.'
};

/* quale scena apre quale luogo. copre = le scene che il luogo racconta; vai = dove si va dopo */
const STORIA={
 c09_valle:{luogo:'c09_passerelle',scontro:[],vai:'c09_guarigione',copre:['c09_valle','c09_cappella','c09_offerta']},
 c09_guarigione:{luogo:'c09_campane',scontro:['nuvren','nuvren','ghel'],vai:'fine_capitolo',copre:['c09_guarigione','c09_sera'],soglia:{t:'Rialzatevi: l\'acqua sale',testo:'Sotto le assi qualcosa gorgoglia. La scala da cui siete arrivati ha un gradino in meno, poi due. In un angolo della cella pende una campana piccola, con la corda ancora asciutta.'}}
};
const API={LUOGHI:{c09_passerelle,c09_campane},STORIA};
if(typeof module!=='undefined')module.exports=API;else root.SQ_ESPLORA_V2_ATTO2=API;
})(typeof globalThis!=='undefined'?globalThis:this);
