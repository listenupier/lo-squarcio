/* Il Baratro v2 — luoghi a stanze dell'atto I, capitolo per capitolo (com'è fatto un luogo: js/content/esplora_v2.js e docs/superpowers/specs/2026-12-29-capitolo-1-a-stanze-design.md).
   I segni sono quelli delle scene che il luogo racconta: i capitoli dopo li leggono (js/content/conseguenze_v2.js, indole_v2.js). */
(function(root){
/* ---- Capitolo 1. Sopra: la sala di Caldrith Venn, la via dei lampioni, la porta bassa. Nessun pericolo: si impara a muoversi, aprire, parlare ---- */
const CALDRITH={razza:'umano',genere:'m',classe:'stregone',veste:2,look:{pelle:0,capelli:'corti',crini:'nero',barba:'nessuna',stoffa:'notte',segno:'nessuno',alto:1,largo:0,cappuccio:false}};
const SOPRA={
 pianta:[
  'AaaAaaA#BbbbbbB',
  'aaaAaaa#bbbbbbb',
  'aaaaaaa1bbbBbbb',
  'aAaaaaa#bbbbbbB',
  'aaaaaaa##2#####',
  '########pppppPp',
  '#######pppppppP',
  '#######PppppppP'],
 stanze:{
  a:{nome:'La sala di legno scuro',suolo:'tappeto',dietro:'Una sedia che si sposta.',entra:'Caldrith Venn vi aspetta in piedi, cappotto blu e guanti sottili. Sul tavolo, una borsa di monete nuove.'},
  b:{nome:'La via dei lampioni',suolo:'selciato',dietro:'Un ronzio basso, come vetro che pensa.',entra:'Fuori la città brilla. Ogni lampione ha una scheggia grigia nel vetro, e ogni finestra è chiusa.'},
  p:{nome:'La porta bassa',suolo:'lastre',dietro:'Un fiato caldo, che sa di cera e di ferro.',entra:'Una piazzetta, una porta senza stemma, una guardia del Concilio. Scosta il chiavistello come se foste attesi.'}},
 arredi:[{id:'tavolo',forma:'scrivania',x:3,y:0},{id:'libreria',forma:'libreria',x:0,y:0},{id:'credenza',forma:'armadio',x:6,y:0},
  {id:'l1',forma:'lampione',x:8,y:0},{id:'l2',forma:'lampione',x:14,y:0},{id:'l3',forma:'lampione',x:14,y:3},{id:'l4',forma:'lampione',x:7,y:7},{id:'porta',forma:'portale',x:14,y:6}]
};
const c01_aldrenn={...SOPRA,
 nome:'Aldrenn, prima di scendere',calmo:true,partenza:'a',inizio:{x:3,y:3},luce:1,
 passi:[
  {tipo:'scelta',id:'incarico',testo:'Caldrith Venn aspetta una risposta: andategli accanto'},
  {tipo:'arriva',guida:true,celle:[{x:12,y:6},{x:13,y:6},{x:12,y:7},{x:13,y:7},{x:11,y:6},{x:11,y:7},{x:12,y:5},{x:11,y:5}],testo:'Andate alla porta bassa',titolo:'Adesso tocca a voi',annuncio:'Haldrim è in fondo alla via, dietro la porta bassa. Per strada potete parlare con chi trovate.'}],
 scelte:[
  {id:'incarico',x:3,y:1,aspetto:CALDRITH,nome:'Caldrith Venn',testo:'«Una cantina, una cassa, una porta che si apre da sola. Vi aspetterò a casa.» Paga adesso.',vie:[
   {n:'Accettate senza fare domande',d:'+40 lumite a testa',segno:'c01_anticipo_preso',lumite:40,parola:'accetta',testo:'Le monete sono fredde e perfette. Il mercante annuisce, come a un conto che torna.'},
   {n:'Chiedete che cosa c\'è nella cassa',d:'niente anticipo, ma forse capite qualcosa',prova:{ab:'persuasione',cd:12},segno:'c01_domanda_fatta',xp:15,parola:'chiede',testo:'«Ciò che la città ha già dimenticato», dice, e per un attimo il sorriso resta fermo un battito di troppo.',
    ko:{san:3,testo:'«Le domande si pagano a parte.» Vi accorgete di non ricordare il colore dei suoi occhi.'}},
   {n:'Rifiutate e uscite',d:'lui non si offende',segno:'c01_sala_r2',lumite:20,parola:'rifiuta',testo:'Non vi ferma. «Come volete.» La borsa è già sparita dal tavolo, e voi avete la tasca pesante.'}]},
  {id:'monete',da:1,x:1,y:3,forma:'monete',nome:'Le monete nuove',testo:'Su ognuna c\'è un nome diverso, troppo piccolo da leggere.',vie:[
   {n:'Controllate i nomi',d:'ci vuole occhio',prova:{ab:'indagare',cd:14},segno:'c01_nome_moneta',xp:15,parola:'legge',testo:'Su una moneta leggete: Ysolde. Qualcuno ha inciso un nome vero su una moneta.',ko:{san:3,testo:'I segni si confondono. Vi ricordate di aver visto un nome, ma non quale.'}},
   {n:'Li riconosci: sono nomi di Velmar',d:'solo chi è stato archivista',solo:{background:'archivista'},segno:'c01_nome_moneta',xp:20,parola:'riconosce',testo:'Nomi cancellati, pagati a riga. Qualcuno li ha tolti dai registri e li ha messi in tasca a voi. Uno dice Ysolde.'}]},
  {id:'lampionaia',x:11,y:2,aspetto:{razza:'umano',genere:'f',classe:'ranger',veste:1},nome:'Una lampionaia',testo:'Sistema una scheggia nel vetro e non alza gli occhi.',vie:[
   {n:'Chiedetele da dove viene la lumite',d:'risponde a chi chiede',segno:'c01_anticipo_r0',xp:10,parola:'chiede',testo:'«Dalle cantine», dice. «Poi dal Concilio. Poi basta.»'},
   {n:'Aspettate che i lampioni si spengano',d:'costa 3 di Eco a chi aspetta',segno:'c01_lampade_r2',san:3,parola:'aspetta',testo:'Non si spengono. Qualcosa nella luce non vuole che aspettiate.'}]},
  {id:'guardia',x:13,y:5,aspetto:{razza:'umano',genere:'m',classe:'guerriero',veste:0,arma:{id:'lancia',grado:0,tempra:''}},nome:'La guardia del Concilio',testo:'Non vi saluta e non chiede carte. Vi guarda i piedi.',vie:[
   {n:'Provate a parlarle',d:'potrebbe dirvi qualcosa di utile laggiù',prova:{ab:'persuasione',cd:12},segno:'c01_lampade_r1',xp:10,parola:'parla',testo:'Muove le labbra senza suono: «Scendete in fretta. Più tardi chiudono.» Con un dito vi indica una fessura, accanto alla porta: lo scolo.',ko:{testo:'Si volta, offesa o spaventata. Non aprirà più bocca.'}},
   {n:'Passatele davanti',d:'senza dire niente',segno:'c01_lampade_r0',parola:'passa',testo:'Non vi guarda in faccia. Vi guarda i piedi.'}]}],
 vinto:'La porta bassa si chiude alle vostre spalle. Le scale scendono, e puzzano di cera.'
};

/* ---- Le cantine di Haldrim: la prima discesa. Pochi mostri, un capo che scende solo se lo si sveglia ---- */
const c01_haldrim={
 nome:'Le cantine di Haldrim',pianta:[
  'SsSs#PPppP#kKkk',
  'ssss#ppPpp#kkkk',
  'ssss#ppppP#Kkkk',
  '#2####3####4###',
  'ccccccccCccccCc',
  'CccccCccccccccc',
  '####1####5#####',
  'Aaaaaaa#nnnnnnN',
  'Aaaaaaa#nnNnnnn',
  'AaaaaaA#Nnnnnnn'],
 partenza:'a',
 passi:[
  {tipo:'pezzi'},
  {tipo:'scelta',id:'cassa',testo:'La cera è aperta: decidete che cosa fare della cassa',titolo:'La cera si apre',annuncio:'Dentro la cassa c\'è una scheggia bianca, e canta un nome per ogni battuta. Che cosa ne fate, si decide insieme.'},
  {tipo:'arriva',guida:true,porta:true,respiro:28,celle:[1,2,3].flatMap(x=>[7,8,9].map(y=>({x,y}))),testo:'Portate la cassa alle scale',titolo:'Via di qui',annuncio:'La cassa è vostra. Tornate alle scale: deve arrivarci chi ce l\'ha, con almeno due di voi su tre.'}],
 mistero:'Trovate la cassa di Venn, in fondo alla cantina',
 capito:'La cassa è chiusa con la cera nera, e la cera ha dei segni. Vanno toccati quelli giusti: cercateli nelle altre stanze.',
 stanze:{
  a:{nome:'Le scale',suolo:'mattoni',dietro:'Il primo gradino.',entra:'In fondo alle scale c\'è un uomo in giacca da cantiniere. La lanterna lo illumina bene, eppure il muro dietro di lui resta pulito.'},
  c:{nome:'La volta dei ganci',suolo:'calce',dietro:'Ferro contro ferro, piano.',entra:'I ganci pendono dalle travi, in file, vuoti. Hanno lavato il pavimento, ma il sangue è rimasto nella calce.'},
  s:{nome:'Lo scolo',suolo:'melma',dietro:'Qualcosa raschia la pietra, sempre nello stesso punto.',entra:'Un dito d\'acqua tiepida. Sul muro qualcuno ha raschiato un nome fino a cancellarlo.'},
  p:{nome:'La stanza dei pilastri',suolo:'piastrelle',dietro:'Silenzio. Poi un colpo secco, come una tacca.',entra:'Tacche sui pilastri, dappertutto, alla stessa altezza. All\'altezza dei vostri occhi.'},
  n:{nome:'La dispensa',suolo:'terra',dietro:'Un respiro trattenuto.',entra:'Sacchi, botti, e in fondo qualcuno rannicchiato con le mani legate.'},
  k:{nome:'La stanza della cassa',suolo:'tappeto',dietro:'Una nota sola, bassa, come un bicchiere sfiorato.',entra:'Su un tavolo c\'è una cassa di legno scuro, sigillata in cera nera. Canta, appena.'}},
 arredi:[{id:'scale',forma:'scale',celle:[{x:0,y:7},{x:0,y:8},{x:0,y:9}],x:0,y:8}],
 tane:['s','n','p'],
 quanti:(n)=>(n>=5?2:1),
 pesoXp:1.7,
 /* se la guardia vi ha parlato, qui sotto ne sapete già qualcosa */
 sapute:[{segno:'c01_lampade_r1',indizi:1,varco:true,testo:'La guardia aveva indicato lo scolo: la fessura c\'è davvero. Un indizio in più.'},{segno:'c01_domanda_fatta',indizi:1,testo:'Sapete già che nella cassa c\'è qualcosa che la città ha dimenticato. Un indizio in più.'}],
 botola:{x:12,y:5,nome:'la grata dello scolo',esce:'spinge la grata ed esce dallo scolo'},
 agguato:{x:12,y:1,vita:1.6,parola:'scende',testo:'Il canto smette, e qualcosa si lascia cadere dalle travi. Non dovete abbatterlo per forza: portate via la cassa.'},
 persone:[],
 scelte:[
  {id:'senzaombra',x:6,y:9,aspetto:{razza:'umano',genere:'m',classe:'monaco',veste:1},senzaOmbra:true,nome:'L\'uomo senza ombra',testo:'«Il primo strato non è mai vuoto, signori. Solo ben tenuto.» Riprende a contare i gradini.',vie:[
   {n:'Chiedete come si chiama',d:'prova a capire chi è',prova:{ab:'persuasione',cd:13},segno:'c01_uomo_senza_ombra',xp:15,fa:'indizio',parola:'chiede',testo:'«Non c\'è un nome per quello che faccio», dice, e sul muro una crepa si allunga di un dito.',ko:{san:3,testo:'Vi risponde con il vostro nome. Non l\'avete detto.'}},
   {n:'Guardate per terra dietro di lui',d:'+1 indizio, se vedi bene',prova:{ab:'percezione',cd:12},segno:'c01_uomo_senza_ombra',xp:10,fa:'indizio',parola:'guarda',testo:'Nessuna ombra, e nessun sangue sul gradino: lo hanno già lavato.',ko:{testo:'Vi sposta la lanterna con un dito. «Attenti a dove mettete i piedi.»'}},
   {n:'Fingete di non vederlo',d:'niente da perdere',segno:'c01_scale_r2',parola:'passa',testo:'Lui conta fino a nove, poi smette. Al decimo gradino ripete da capo.'},
   {n:'Pestate solo i gradini già contati',d:'allarme −2, ma perdete 8 lumite',segno:'c01_scale_r3',allarme:-2,lumite:-8,parola:'in fila',testo:'La fune attorno alla gru si gonfia, annusa, e si riavvolge. Una borsa scivola nel pozzo, e nessuno si sporge a guardare dove.'}]},
  {id:'travi',forma:'gancio',x:0,y:5,nome:'Due punti lucidi sulle travi',testo:'Riflettono la vostra luce. Non si muovono mai insieme.',vie:[
   {n:'Coprite la lanterna e aspettate',d:'se scende, saprete dove colpirlo',prova:{ab:'percezione',cd:12},segno:'c01_travi_viste',xp:10,fa:'debole',parola:'aspetta',testo:'Si muove di gancio in gancio, e lascia sempre scoperta la spalla sinistra. Se scende, sapete dove colpire.',ko:{san:3,testo:'Un solo punto lucido, adesso. L\'altro è più vicino.'}},
   {n:'Chiamate ad alta voce',d:'+1 indizio, allarme +2',segno:'c01_cantine_r2',fa:'indizio',allarme:2,parola:'chiama',testo:'L\'eco torna con una sillaba in più: viene dalla stanza in fondo. Qualcosa muove un passo sopra le travi.'}]},
  {id:'cantiniere',x:14,y:7,aspetto:{razza:'nano',genere:'m',classe:'ladro',veste:1},sparisce:true,nome:'Il cantiniere legato',testo:'Ha le mani legate e una giacca da cantiniere. L\'ombra, lui, ce l\'ha.',vie:[
   {n:'Slegatelo e parlategli piano',d:'segna un posto sulla mappa',segno:'c01_cantiniere_libero',fa:'indica',parola:'libera',testo:'«Li ho visti chiuderla», sussurra, e vi dice dove guardare. Poi striscia verso lo scolo, e sparisce.'},
   {n:'Lasciatelo dov\'è',d:'allarme −1: nessuno se ne accorge',allarme:-1,san:3,parola:'lascia',testo:'Abbassa gli occhi prima di voi. Qualcuno, più tardi, conterà ancora un cantiniere.'}]},
  {id:'cassa',da:1,forma:'',x:12,y:0,nome:'La cassa aperta',testo:'Il canto conta: un nome per ogni battuta. Non conoscete nessuno dei nomi.',vie:[
   {n:'Apritela fino in fondo',d:'sveglia quello che sta sulle travi',prova:{ab:'intuizione',cd:13},segno:'c01_cassa_aperta',xp:20,fa:'sveglia',parola:'apre',testo:'La scheggia smette di cantare. Uno dei nomi è il vostro, ma al passato.',ko:{segno:'c01_cassa_aperta',san:6,fa:'sveglia',testo:'Un nome ti entra nella testa e non esce: non è il tuo.'}},
   {n:'Richiudetela così com\'è',d:'nessun rumore, ma non saprete che cos\'è',segno:'c01_cassa_sigillata',parola:'chiude',testo:'La cera non si ricompone. Basta il legno a tenere il canto basso.'},
   {n:'Spaccate la scheggia',d:'+15 XP, costa 3 di Eco e sveglia tutto',segno:'c01_cassa_aperta',xp:15,san:3,allarme:1,fa:'sveglia',parola:'spacca',testo:'La scheggia si apre senza rumore. Un respiro scende per le scale, come se qualcosa fosse stato liberato.'},
   {n:'Fatela tacere: i segni, al contrario',d:'spende 2 indizi, non sveglia nessuno',indizi:2,segno:'c01_cassa_aperta',xp:20,parola:'silenzio',testo:'Ultimo, secondo, primo. La nota si spegne a metà di un nome. Sopra di voi il passo gira in tondo, non trova niente da seguire, e si allontana.'}]},
  {id:'moneta',da:2,forma:'gancio',x:13,y:4,nome:'Il gancio che dondola',testo:'Qualcosa vi segue, da un gancio all\'altro. Ascolta.',vie:[
   {n:'Lanciate una moneta in fondo alla cantina',d:'allarme −3, perdete 10 lumite',segno:'c01_travi_r1',allarme:-3,lumite:-10,san:3,parola:'lancia',testo:'La moneta tintinna lontano, e il passo la segue. Era una di quelle con un nome sopra. Ti sembra di averlo saputo.'}]}],
 paure:[{id:'cappotto',forma:'appeso',x:9,y:2,peso:1,nome:'Quello che è appeso',cosa:'quello che è appeso',gesto:'Voltalo verso il muro',copri:'lo gira verso il muro. Adesso sembra solo un cappotto.'}],
 meta:{id:'cera',forma:'cassa_nera',celle:[{x:12,y:0}],nome:'La cassa',comando:'Toccate un segno sulla cera',messo:'{eroe} preme il segno, e la cera si ammorbidisce:',senza:'La cera ha quattro segni, e uno è lì per chi sbaglia. Prima scoprite quali toccare.'},
 pezzo:{uno:'segno',tutti:'segni',avete:'Sapete quali segni toccare: andate alla cassa'},
 spia:{uno:'Dove sta la cassa ne contate {n}.',zero:'Dove sta la cassa non si muove niente. Il canto sì.'},
 punti:[
  {id:'ganci',forma:'ganciera',x:8,y:4,segno:'c01_cantine_r1',nome:'I ganci in fila',ab:'indagare',cd:11,perno:'Su ogni gancio c\'è una data. Sull\'ultimo la cera è fresca, e ha la forma di un segno: la Candela.',altro:{t:'Su ogni gancio, in ordine, c\'è una data. L\'ultima è di tre giorni fa. Da qui si sente la stanza in fondo.',fa:'spia'}},
  {id:'pilastro',forma:'pilastro',x:7,y:1,nome:'I graffi sul pilastro',ab:'storia',cd:11,perno:'Tre tacche, e accanto alla terza un segno: l\'Occhio. Sotto, una riga netta.',altro:{t:'Tacche e basta. Chi le ha fatte, però, contava i giorni che mancavano, non quelli passati.',fa:'calma'}},
  {id:'consegne',forma:'registri',x:5,y:0,celle:[{x:5,y:0},{x:6,y:0}],nome:'Il libro delle consegne',ab:'indagare',cd:12,perno:'In fondo all\'ultima riga, al posto della firma, c\'è un segno: la Goccia.',altro:{t:'Firme, tutte uguali. Tra due pagine, bende pulite.',fa:'cura'}},
  {id:'pietra',forma:'pietra',x:0,y:0,nome:'La pietra smossa',ab:'atletica',cd:11,perno:'Dietro la pietra, un tappo di cera nera con un segno: l\'Uncino.',altro:{t:'Dietro la pietra c\'è un involto di tela cerata. Qualcuno contava di tornare a prenderlo.',fa:'cura'}},
  {id:'fessura',forma:'canaletta',x:2,y:0,nome:'La fessura dello scolo',ab:'rapidita_mano',cd:11,perno:'In fondo alla fessura, tra le schegge, un sigillo rotto. Il segno si legge ancora: la Chiave.',altro:{t:'Schegge di lumite, lavate giù con l\'acqua. Nessuno le ha contate.',fa:'premio',lumite:12}},
  {id:'sacchi',forma:'sacchi',x:10,y:8,nome:'I sacchi della dispensa',ab:'percezione',cd:11,perno:'Sotto i sacchi, sul pavimento, qualcuno ha provato la cera prima di usarla. Un segno solo: la Spina.',altro:{t:'Una borsa con un cartellino: «per chi guarda».',fa:'premio',lumite:10}}],
 roba:['sali','olio','moneta','lente','unguento','feltro','olio'],
 varco:{punto:'fessura',a:{x:2,y:1},b:{x:11,y:1},nome:'La fessura nell\'arcata',comando:'Infilati nella fessura',chi:'La luce ci entra e non torna indietro. Porta dall\'altra parte.',
  trovato:'Dietro lo scolo il muro è finto: una fessura sbuca nella stanza della cassa.',passa:'{eroe} si infila di fianco, trattiene il fiato, e sbuca dall\'altra parte.'},
 enigmi:[{id:'cassetta',forma:'banco',x:8,y:9,nome:'La cassetta della dispensa',tipi:['scrigno','bilancia','combinazione'],ab:'indagare',liv:1,premio:{indizi:2},dice:'2 indizi',vinto:'La cassetta si apre. Dentro c\'è la ricetta della cera nera, con un avvertimento: «cantando si apre, tacendo si scorda». Due indizi in più.'}],
 andata:[{sotto:7,segno:'c01_sigilli'},{sopra:14,segno:'c01_svegliato'}],
 eventi:[
  {a:6,fa:'arrivo',prima:'qualcosa spinge la grata dello scolo',testo:'La grata dello scolo si solleva di un palmo, e resta su.'},
  {a:9,fa:'buio',prima:'le lanterne si spengono',testo:'Le lanterne si abbassano tutte insieme, come se qualcuno ci avesse respirato sopra.'},
  {a:13,fa:'arrivo',prima:'qualcosa spinge la grata dello scolo',testo:'La grata cade di lato. Non la rimette a posto nessuno.'},
  {a:18,fa:'buio',prima:'le lanterne si spengono',testo:'Il buio torna, e stavolta si sente contare.'},
  {a:24,fa:'arrivo',prima:'qualcosa spinge la grata dello scolo',testo:'Dallo scolo sale tutto quello che era rimasto.'},
  {a:42,fa:'perso',prima:'chiudono la porta in cima alle scale',testo:'In cima alle scale qualcuno chiude la porta. «Più tardi chiudono», diceva la guardia.'}],
 acqua:[{x:2,y:0}],
 umori:[
  {id:'attacca',peso:6},
  {id:'avvicina',peso:2,parola:'si avvicina',testo:'{m} si avvicina e si ferma. Aspetta che alziate gli occhi.'},
  {id:'fissa',peso:1,parola:'vi guarda',testo:'{m} non si muove. Vi conta.'},
  {id:'sfonda',peso:1,parola:'la porta',testo:'{m} non cerca voi: va alla porta.'},
  {id:'chiama',peso:1,parola:'allarme +1',testo:'{m} batte sul ferro di un gancio. Dallo scolo rispondono.'}],
 voglie:[
  {id:'vicino',peso:4,n:'chi gli è più vicino'},
  {id:'luce',peso:2,n:'chi porta una luce'},
  {id:'solo',peso:2,n:'chi è più lontano dagli altri'},
  {id:'ferito',peso:1,n:'chi ha perso più Vita'}],
 segnali:[
  {id:'ganci',fa:'ganci',stanza:'c',danno:[1,4,0],cd:11,prima:'i ganci falciano la volta',testo:'I ganci partono tutti insieme.'},
  {id:'canto',fa:'paura',stanza:'k',peso:1,cosa:'il canto della cassa',prima:'il canto sale di mezzo tono: chi è accanto alla cassa lo sente',testo:'La nota sale, e per un attimo sembra una voce che conoscete.'},
  {id:'nome',fa:'riga',stanza:'s',peso:1,cosa:'il nome sul muro',prima:'sul muro dello scolo il nome torna leggibile: chi è lì lo legge',testo:'Il nome raschiato torna a galla nella pietra.'},
  {id:'voce',fa:'voce',peso:1,da:2,cosa:'chi conta i gradini',prima:'l\'uomo delle scale ricomincia a contare: chi è solo lo sente vicino',testo:'«Nove», dice una voce accanto a chi è rimasto solo.'},
  {id:'colpo',fa:'chiude',prima:'una porta sta per chiudersi',testo:'Una porta sbatte, senza vento.'},
  {id:'niente',fa:'niente',prima:'tutto tace',testo:'I ganci si fermano. Tutti nello stesso istante.'}],
 vinto:'Risalite con la cassa. Contate i gradini anche voi, e ne manca uno.'
};

/* ---- Il ritorno: la stessa piazzetta, più tardi ---- */
const c01_ritorno={...SOPRA,
 nome:'La porta bassa, più tardi',calmo:true,partenza:'p',
 stanze:{...SOPRA.stanze,p:{...SOPRA.stanze.p,entra:'All\'ultimo gradino Caldrith Venn è già lì, a un passo dalla porta, con la mano guantata aperta come per una stretta. Prende la cassa senza guardarla.'}},
 passi:[{tipo:'scelta',id:'commiato',testo:'Caldrith Venn ha la vostra cassa: andategli accanto'}],
 scelte:[{id:'commiato',x:13,y:5,aspetto:CALDRITH,nome:'Caldrith Venn',testo:'«Un lavoro fatto bene non si ringrazia. Si ricorda.»',vie:[
  {n:'Chiedete che cosa farà della cassa',d:'e guardategli le mani',prova:{ab:'intuizione',cd:13},segno:'c01_risalita_r0',xp:15,parola:'chiede',testo:'«La custodirò», dice. Un lampione fuori si spegne e non si riaccende.',ko:{san:3,testo:'«La città se ne occupa.» Ti sembra di non aver chiesto niente.'}},
  {n:'Prendete il compenso e andate',d:'+60 lumite a testa',segno:'c01_risalita_r1',lumite:60,parola:'prende',testo:'La borsa è più pesante di come l\'avete lasciata.'},
  {n:'Guardate la sua ombra sul muro',d:'ci vuole occhio',prova:{ab:'percezione',cd:14},segno:'c01_uomo_senza_ombra',xp:20,parola:'guarda',testo:'C\'è, ma è più alta di lui e non ha la sua stessa forma.',ko:{testo:'Un\'ombra come tutte. O forse no: siete stanchi.'}},
  {n:'Conta le monete davanti a lui',d:'solo chi è stato predone: +85 lumite a testa',solo:{background:'predone'},lumite:85,parola:'conta',testo:'Tutte, una per una, ad alta voce. Ne mancano nove. Caldrith Venn le ha già in mano, come se le avesse sempre avute. «Mi piace chi controlla», dice.'}]}],
 vinto:'Ci sarà un altro incarico, più giù. La porta si chiude da sola.'
};

/* ---- Capitolo 3. Un posto solo in due momenti: la sera si conosce, la notte si difende ---- */
const ALDRIC={razza:'aasimar',genere:'m',classe:'bardo',veste:1,look:{pelle:0,capelli:'indietro',crini:'argento',barba:'nessuna',stoffa:'notte',segno:'nessuno',alto:1,largo:0,cappuccio:false}};
const ILWEN={razza:'umano',genere:'f',classe:'ranger',veste:0,look:{pelle:1,capelli:'coda',crini:'bruno',barba:'nessuna',stoffa:'fumo',segno:'nessuno',alto:0,largo:0,cappuccio:false}};
const ALDOUS={razza:'umano',genere:'m',classe:'chierico',veste:1,look:{pelle:0,capelli:'corti',crini:'cenere',barba:'corta',stoffa:'fumo',segno:'nessuno',alto:0,largo:1,cappuccio:false},arma:{id:'ascia',grado:0,tempra:''}};
const PORTUALE={razza:'umano',genere:'m',classe:'barbaro',veste:0};
const PORTO={
 pianta:[
  'MmmmMmmmM#RrrRr',
  'mmmmmmmmm1rrrrr',
  'mmmmmmmmm#rrrrR',
  '####2########3#',
  'TttttttTT#CccCc',
  'ttttttttt4ccccc',
  'tttTtttTt###5##',
  'ttttttttt#kkkkk',
  'Ttttttttt6kkkkK',
  'TttTtttTt#KkkKk'],
 stanze:{
  m:{nome:'Il molo',suolo:'lastre',dietro:'Catene che si tendono, tutte insieme.',entra:'Il porto non guarda il mare: guarda una parete d\'acqua nera, a picco. Le navi pendono dalle catene. Aldric Vael aspetta con il cappello in mano.'},
  t:{nome:'La taverna',suolo:'legno',dietro:'Un cucchiaio nel piatto. Qualcuno che conta.',entra:'Odore di zuppa e di sale. Una donna con le mani rosse di nodi conta sottovoce, con una borsa da medica aperta davanti.'},
  r:{nome:'Il magazzino delle reti',suolo:'melma',dietro:'Tela bagnata che si strizza da sola.',entra:'Reti appese fino al soffitto, e un palmo d\'acqua. Tre portuali vi guardano le tasche. Non si sono accorti che una rete, dietro, si muove.'},
  c:{nome:'La cucina',suolo:'piastrelle',dietro:'Un coperchio che batte, piano.',entra:'Pentole tiepide. Sul muro qualcuno ha segnato i giorni, poi le persone.'},
  k:{nome:'La dispensa',suolo:'terra',dietro:'Acqua, sotto le assi.',entra:'Botti e sacchi di sale. Nel pavimento c\'è una botola, e sotto la botola c\'è il porto.'}},
 arredi:[{id:'lm',forma:'lampione',x:0,y:0},{id:'focolare',forma:'armadio',x:0,y:4},{id:'banco2',forma:'banco',x:8,y:4},{id:'botti',forma:'vasca',x:14,y:8},{id:'sacchi2',forma:'sacchi',x:13,y:9}]
};
const c03_sera={...PORTO,
 nome:'Vessarak, la sera',calmo:true,partenza:'m',inizio:{x:3,y:2},luce:1,
 passi:[
  {tipo:'scelta',id:'aldric',testo:'Aldric Vael vi tende la mano: andategli accanto'},
  {tipo:'scelta',id:'ilwen',guida:true,testo:'Entrate nella taverna: una donna sta contando',titolo:'Dentro fa più caldo',annuncio:'Uno di voi sanguina ancora. Nella taverna c\'è una medica. Prima, se volete, il porto è vostro: guardatelo.'},
  {tipo:'scelta',id:'aldous',guida:true,testo:'Un uomo anziano fissa Ilwen: andategli accanto',titolo:'La porta si apre',annuncio:'Entra un uomo con la schiena dritta. Ilwen smette di contare. È Aldous Marr: dieci anni fa tagliò la corda, con undici persone sotto.'},
  {tipo:'scelta',id:'frammento',guida:true,testo:'Aldric ha posato qualcosa sul tavolo: decidete',titolo:'Una prugna grigia',annuncio:'La notte è fredda e il braciere è uno solo. Aldric posa sul tavolo un frammento di lumite, grande quanto una prugna. «Si accende, e dura giorni.»'}],
 scelte:[
  {id:'aldric',x:4,y:0,aspetto:ALDRIC,sparisce:true,nome:'Aldric Vael',testo:'«Mezza luce, mezza fama. La Compagnia ha un motto, ma io lo dico per primo.»',vie:[
   {n:'Stringetegli la mano',d:'un amico al porto, con un prezzo',segno:'c03_aldric_mano',parola:'stringe',testo:'La mano è asciutta e calda. «Amici ne servono, e a Vessarak costano meno degli alleati.» Fa un cenno, e sui tetti qualcuno risponde.'},
   {n:'Chiedetegli che cosa vuole',d:'forse lo dice',prova:{ab:'persuasione',cd:12},segno:'c03_porto_r1',xp:10,parola:'chiede',testo:'«La cassa. Non adesso. Più tardi.» Il sorriso non cambia.',ko:{san:3,testo:'Ride, ma è una risata studiata. «Un amico non fa conti.»'}},
   {n:'Rifiutate la sua protezione',d:'stanotte sarete soli',segno:'c03_aldric_rifiutato',parola:'rifiuta',testo:'«Come volete. A Vessarak le cose cambiano in fretta.» Si rimette il cappello.'}]},
  {id:'sacchi',x:8,y:0,forma:'sacchi',nome:'I sacchi da affondare',testo:'Li pesano, li segnano, li calano giù. Uno respira.',vie:[
   {n:'Slegatelo mentre nessuno guarda',d:'o ve ne accorgete tardi',prova:{ab:'rapidita_mano',cd:12},xp:15,parola:'slega',testo:'Dentro c\'è un ragazzo. Non ringrazia: corre. L\'addetto conta i sacchi, li riconta, e scrive lo stesso numero.',ko:{san:3,testo:'Il nodo è fatto bene. Quando lo aprite, dentro c\'è solo acqua.'}},
   {n:'Leggete il registro dei pesi',d:'+10 lumite: le mance sono sotto',lumite:10,parola:'legge',testo:'Ogni riga ha un peso, e nessuna ha un nome. Le mance le tengono sotto l\'ultima pagina.'}]},
  {id:'portuali',x:13,y:0,aspetto:PORTUALE,sparisce:true,nome:'I tre portuali',testo:'Un coltello solo e molta fame. Dietro di loro una rete si gonfia, senza vento.',vie:[
   {n:'Avvertiteli: «Dietro di voi»',d:'vi dovranno un favore',segno:'c03_portuali',parola:'avverte',testo:'Il più vecchio si volta, vede, e tira la corda del tramaglio. La cosa resta giù, per adesso. «Stanotte dormiamo in taverna», dice. «Se serve, battete tre colpi.»'},
   {n:'Tagliate le reti addosso a tutti',d:'o tutto, o niente',prova:{ab:'acrobazia',cd:13},segno:'c03_portuali',xp:20,parola:'taglia',testo:'Cadono in un solo mucchio, uomini e cosa. Gli uomini ne escono di corsa. La cosa no.',ko:{san:4,testo:'Le reti prendono i tre. La cosa scivola nell\'acqua, e vi guarda mentre lo fa.'}},
   {n:'Lasciate che li prenda',d:'+35 lumite, costa 6 di Eco',segno:'c03_reti_r1',lumite:35,san:6,parola:'lascia',testo:'Le reti si chiudono. In una giacca abbandonata c\'è di che pagare una settimana. Nessuno vi chiede com\'è arrivata a voi.'}]},
  {id:'ilwen',da:1,x:7,y:6,aspetto:ILWEN,nome:'Ilwen Marr',testo:'Cuce la ferita di uno di voi senza chiedere niente. «Cinque. Sei.»',vie:[
   {n:'Ringraziatela e chiedete il prezzo',d:'tutti riprendono un po\' di Vita',segno:'c03_ilwen_con_voi',fa:'medica',parola:'ringrazia',testo:'«Niente. Avevo bisogno di contare qualcosa che finisse.»'},
   {n:'Chiedetele perché conta',d:'è una domanda delicata',prova:{ab:'persuasione',cd:12},segno:'c03_ilwen_con_voi',xp:15,parola:'chiede',testo:'«Perché quando ho smesso, ho perso qualcuno.» Poi riprende: «Quattro. Cinque.»',ko:{segno:'c03_ilwen_con_voi',san:3,testo:'Lei smette, vi guarda, e riprende da capo senza rispondere.'}},
   {n:'Lasciatela lavorare in silenzio',d:'a volte basta',segno:'c03_ilwen_con_voi',parola:'aspetta',testo:'Finisce e vi lascia un\'ultima benda. «Sette», dice, a nessuno.'},
   {n:'Prendi un ago e cuci dall\'altro lato',d:'solo chi è stato chirurgo',solo:{background:'chirurgo'},segno:'c03_ilwen_con_voi',xp:20,fa:'medica',parola:'cuce',testo:'Cucite in due, uno per lato, senza parlarvi. Alla fine confronta i punti. «I tuoi sono più piccoli», ammette.'}]},
  {id:'nodi',da:1,x:7,y:4,forma:'monete',nome:'La cima dei nodi',testo:'Un nodo diverso per ogni persona che Ilwen ha curato.',vie:[
   {n:'Contate i nodi',d:'e guardate l\'ultimo',prova:{ab:'indagare',cd:12},xp:10,parola:'conta',testo:'Undici sono tutti uguali, fatti lo stesso giorno. Il dodicesimo l\'ha cominciato e non l\'ha chiuso.',ko:{testo:'Perdete il conto. Lei, senza voltarsi, dice: «Trentuno».'}},
   {n:'Aggiungete un nodo vostro',d:'costa 3 di Eco a chi lo fa',san:3,xp:10,parola:'annoda',testo:'Lo stringi, e per un momento sai con esattezza quante persone respirano in questa stanza. Una in più di quelle che vedi.'}]},
  {id:'balla',da:1,x:10,y:4,forma:'sacchi',nome:'Una balla di stoffa',testo:'Respira solo quando ha fame.',vie:[
   {n:'Datele da mangiare',d:'−14 lumite di provviste a testa',segno:'c03_taverna_r3',lumite:-14,xp:15,parola:'nutre',testo:'Le svuotate davanti le provviste, e lei ci si chiude sopra, piano. Quando ha finito, si sposta un po\' verso di voi.'},
   {n:'Lasciatela stare',d:'non è affar vostro',parola:'lascia',testo:'Respira più piano. Forse dorme. Forse è educata.'}]},
  {id:'aldous',da:2,compare:true,x:0,y:8,aspetto:ALDOUS,nome:'Aldous Marr',testo:'Metà del viso è di cristallo pallido. «Ho fatto il conto più grande che si possa fare. Non ne sono uscito in pari.»',vie:[
   {n:'Chiedete della corda',d:'non gli piacerà',prova:{ab:'intuizione',cd:13},segno:'c03_aldous_r0',xp:20,parola:'chiede',testo:'«La corda tirava. Reggeva il peso di più persone di quante ce ne fossero. Ho tagliato per quelli sopra.» Non si giustifica.',ko:{san:3,testo:'Sposta lo sguardo. «Non qui.»'}},
   {n:'Offritegli di scendere con voi',d:'stanotte veglierà anche lui',segno:'c03_aldous_con_voi',parola:'offre',testo:'Annuisce. «Scendo con voi. Non per voi.» Slega un\'ascia corta dalla cintura e la posa sul tavolo.'},
   {n:'Evitate di parlargli',d:'non dice niente nemmeno lui',segno:'c03_aldous_r2',parola:'evita',testo:'Resta dov\'è, a guardare la schiena della figlia.'}]},
  {id:'frammento',da:3,compare:true,x:3,y:6,aspetto:ALDRIC,nome:'Il frammento di Aldric',testo:'È tiepido anche prima di accenderlo. Sapete che cosa c\'è dentro, o iniziate a sospettarlo.',vie:[
   {n:'Bruciate il frammento',d:'luce tutta la notte, costa 4 di Eco',segno:'c03_lumite_bruciata',xp:15,san:4,parola:'brucia',testo:'La stanza si riempie di una luce pulita, quasi gentile. Qualcuno, lontano, si addormenta senza saperlo.'},
   {n:'Rifiutate di accenderlo',d:'farà freddo',segno:'c03_lumite_intatta',parola:'rifiuta',testo:'Il freddo entra dalle fessure. Ilwen vi guarda a lungo, poi si avvicina al braciere con le mani vuote.'},
   {n:'Chiedete che cos\'è davvero',d:'e guardatelo negli occhi',prova:{ab:'intuizione',cd:14},segno:'c03_lumite_r2',xp:20,parola:'chiede',testo:'Aldric abbassa gli occhi. «Non lo so, gloria. So che brucia bene.»',ko:{san:3,testo:'«È lumite.» Non aggiunge altro.'}}]}],
 vinto:'Ci si sistema per dormire. Ilwen si siede accanto al muro e conta, a occhi chiusi. Fuori la nebbia sale lungo i vetri.'
};

/* La notte: Ilwen conta nel sonno, e qualcosa nell'acqua conta con lei */
const c03_buio={...PORTO,
 nome:'Vessarak, la notte',partenza:'t',inizio:{x:5,y:7},
 stanze:{...PORTO.stanze,
  t:{...PORTO.stanze.t,entra:'Vi sveglia il silenzio. Ilwen dorme seduta e conta. Sotto le assi, a ogni numero, qualcosa risponde con un colpo.'},
  m:{...PORTO.stanze.m,entra:'Il molo è bagnato fino alla porta. Le impronte arrivano dall\'acqua, e nessuna torna indietro.'},
  r:{...PORTO.stanze.r,entra:'Le reti sono vuote, e tutte tagliate dall\'interno.'},
  c:{...PORTO.stanze.c,entra:'Le pentole sono fredde. Sul muro c\'è una tacca nuova.'},
  k:{...PORTO.stanze.k,entra:'La botola si solleva di un dito e ricade. Aspetta il numero dopo.'}},
 passi:[
  {tipo:'proteggi',giri:9,testo:'Tenete Ilwen in piedi fino all\'alba'},
  {tipo:'scelta',id:'conto',quiete:true,testo:'È l\'alba: Aldric Vael aspetta una risposta',titolo:'L\'alba',annuncio:'Al nono colpo Ilwen apre gli occhi e smette di contare. Nell\'acqua, qualcosa perde il segno e se ne va. Aldric scende le scale con il cappello in mano: la protezione costa.'}],
 perso:'Ilwen non conta più. Nell\'acqua, qualcosa finisce il numero per lei.',
 protetto:{nome:'Ilwen',x:2,y:7,aspetto:ILWEN,volto:'art/storia/volto-ilwen.webp',vita:1.5},
 tane:['k','r','k'],quanti:(n)=>(n>=5?2:1),arrivi:(n)=>(n>=6?9:n>=4?6:3),
 pesoXp:1.2,
 botola:{x:12,y:7,nome:'la botola sull\'acqua',esce:'solleva la botola ed esce dall\'acqua'},
 persone:[],
 sapute:[
  {segno:'c03_portuali',accorcia:1,testo:'I portuali del magazzino dormono di sopra, con un occhio solo. La notte sarà più corta di un giro.'},
  {segno:'c03_aldous_con_voi',indizi:1,testo:'Aldous Marr siede contro la porta, con l\'ascia sulle ginocchia. Vi dice che cosa ascoltare: un indizio in più.'},
  {segno:'c03_lumite_bruciata',indizi:1,testo:'Il frammento arde ancora nel braciere. Nella sua luce vedete ombre che dovrebbero essere altrove: un indizio in più.'}],
 scelte:[
  {id:'campana',x:4,y:0,forma:'gancio',nome:'La campana del molo',testo:'Batte le ore per chi è sott\'acqua. Se suona l\'alba, ci credono.',vie:[
   {n:'Suonate l\'alba prima del tempo',d:'la notte si accorcia di 2 giri',prova:{ab:'atletica',cd:12},accorcia:2,xp:15,parola:'suona',testo:'Nove rintocchi, tirati con tutto il peso. L\'acqua si abbassa di un palmo, confusa.',ko:{allarme:2,accorcia:1,testo:'La corda scappa di mano a metà. Cinque rintocchi: qualcuno sotto ci crede, qualcun altro viene a vedere.'}},
   {n:'Fermate il battaglio con uno straccio',d:'allarme −3',allarme:-3,parola:'zittisce',testo:'Senza la campana, quelli in fondo perdono il conto delle ore.'}]},
  {id:'conta',x:3,y:6,forma:'monete',nome:'La cima dei nodi di Ilwen',testo:'Nel sonno le sue dita la cercano. Un nodo per ogni numero.',vie:[
   {n:'Sciogliete l\'ultimo nodo',d:'1 giro in meno',prova:{ab:'rapidita_mano',cd:12},accorcia:1,xp:10,parola:'scioglie',testo:'Il conto salta un numero. Sotto le assi, il colpo arriva in ritardo.',ko:{san:4,testo:'Il nodo si stringe da solo. Attorno al tuo dito.'}},
   {n:'Contate con lei, ma al contrario',d:'spende 2 indizi: 2 giri in meno',indizi:2,accorcia:2,xp:15,parola:'conta',testo:'Nove, otto, sette. A metà strada vi incontrate sullo stesso numero, e per un momento non lo dice nessuno.'}]},
  {id:'patto',x:8,y:4,aspetto:ALDRIC,sparisce:true,nome:'Aldric Vael, sveglio',testo:'Sta seduto al buio con il cappello sulle ginocchia. Non sembra sorpreso.',vie:[
   {n:'«Avevamo stretto la mano»',d:'2 giri in meno',se:'c03_aldric_mano',accorcia:2,parola:'ricorda',testo:'Fischia una volta. Sui tetti si aprono delle ali, e per un pezzo di notte nell\'acqua cade di tutto.'},
   {n:'Pagatelo',d:'−20 lumite a testa: 1 giro in meno',lumite:-20,accorcia:1,parola:'paga',testo:'Conta le monete con calma, mentre la botola batte. «Gloria», dice, e fischia.'},
   {n:'Chiedetegli che cosa c\'è là sotto',d:'+1 indizio, costa 3 di Eco',fa:'indizio',san:3,parola:'chiede',testo:'«Quelli che pesiamo troppo poco.» Guarda Ilwen. «Lei li conta. Loro vogliono essere contati.»'}]},
  {id:'grata',x:10,y:9,forma:'grata',nome:'La sbarra della botola',testo:'È di ferro, ed è appoggiata al muro. Qualcuno l\'ha tolta da sotto.',vie:[
   {n:'Rimettetela al suo posto',d:'allarme −4',prova:{ab:'atletica',cd:13},allarme:-4,xp:10,parola:'sbarra',testo:'La sbarra entra nei ganci con un colpo solo. Sotto, qualcuno la prova. Poi prova un\'altra strada.',ko:{san:3,testo:'Pesa troppo, e da sotto una mano la tira dall\'altra parte.'}}]},
  {id:'conto',da:1,compare:true,x:7,y:6,aspetto:ALDRIC,nome:'Aldric Vael',testo:'«Il conto arriva più tardi. Ma arriva.» Ilwen e suo padre sono svegli, in angoli opposti.',vie:[
   {n:'Accettate il debito',d:'+15 XP: verrà a riscuoterlo',segno:'c03_aldric_debito',xp:15,parola:'accetta',testo:'Annuisce senza vantarsene. «Non lo dimenticherò.»'},
   {n:'Rinviate ogni accordo',d:'nessuno si offende, per ora',segno:'c03_notte_r1',parola:'rinvia',testo:'Fa spallucce. «A domani, allora. A Vessarak non c\'è fretta di morire.»'},
   {n:'Guardate Ilwen e suo padre',d:'e non rispondetegli',prova:{ab:'percezione',cd:12},segno:'c03_ilwen_sveglia',xp:10,parola:'guarda',testo:'Ilwen guarda il padre. Lui era sveglio da un\'ora. Nessuno dei due lo dice.',ko:{testo:'Una tavola scricchiola, e tutti e due guardano altrove.'}},
   {n:'Ricordategli chi ha salvato la nave',d:'il conto è pari',se:'c03_nave_salva',segno:'c03_conto_pari',xp:15,parola:'ricorda',testo:'Fa per parlare, poi ci ripensa. Strappa un foglio dal registro e lo brucia alla candela. «Siamo pari. Non fateci l\'abitudine.»'}]}],
 paure:[{id:'rete',forma:'appeso',x:14,y:2,peso:1,nome:'Quello che è nella rete',cosa:'quello che è nella rete',gesto:'Copri la rete',copri:'ci butta sopra un telo. Smette di gocciolare.'}],
 punti:[
  {id:'borsa',forma:'cassa',x:0,y:4,nome:'La borsa da medica',ab:'medicina',cd:10,perno:'',altro:{t:'Bende pulite, piegate in nove.',fa:'cura'}},
  {id:'dispensa',forma:'sacchi',x:13,y:4,nome:'Gli scaffali della cucina',ab:'percezione',cd:11,perno:'',altro:{t:'Dietro la farina c\'è una fiasca. Qualcuno la teneva per una notte così.',fa:'calma'}},
  {id:'registro',forma:'registri',x:10,y:0,nome:'Il registro delle reti',ab:'indagare',cd:12,perno:'',altro:{t:'Pesi, date, e una colonna in più: «quanti tornano». L\'ultima riga è di stanotte.',fa:'calma'}},
  {id:'giacca',forma:'armadio',x:13,y:0,nome:'Una giacca abbandonata',ab:'percezione',cd:11,perno:'',altro:{t:'In tasca c\'è la paga di qualcuno.',fa:'premio',lumite:12}}],
 roba:['unguento','cuneo','torcia','sali','olio','corda'],
 enigmi:[{id:'cassetta',forma:'banco',x:13,y:9,nome:'La cassetta del sale',tipi:['scrigno','anelli','bilancia'],ab:'indagare',liv:1,premio:{indizi:2},dice:'2 indizi',vinto:'La cassetta si apre. Il sale è disposto in file, come una tabellina: chi l\'ha fatto sapeva contare al contrario.'}],
 acqua:[{x:10,y:7}],
 eventi:[
  {a:2,fa:'arrivo',prima:'la botola della dispensa si solleva',testo:'La botola della dispensa si spalanca. Un numero, un colpo, un passo.'},
  {a:4,fa:'arrivo',da:{x:4,y:1,nome:'l\'acqua del molo',esce:'esce dall\'acqua nera e sale sul molo'},prima:'qualcosa sale sul molo',testo:'Le catene suonano tutte insieme. Dal molo arrivano passi bagnati.'},
  {a:6,fa:'buio',prima:'il braciere si abbassa',testo:'Il braciere si abbassa. Al buio, Ilwen conta più forte.'},
  {a:8,fa:'arrivo',prima:'la botola della dispensa si solleva',testo:'La botola non fa in tempo a richiudersi.'},
  {a:11,fa:'arrivo',da:{x:4,y:1,nome:'l\'acqua del molo',esce:'esce dall\'acqua nera e sale sul molo'},prima:'qualcosa sale sul molo',testo:'L\'acqua arriva alla soglia, e porta su qualcuno.'}],
 umori:[
  {id:'attacca',peso:7},
  {id:'avvicina',peso:1,parola:'si avvicina',testo:'{m} si avvicina e inclina la testa. Ascolta il conto.'},
  {id:'sfonda',peso:2,parola:'la porta',testo:'{m} non cerca voi: va alla porta.'},
  {id:'spegne',peso:1,parola:'spegne',testo:'{m} chiude la mano su una fiamma. La stanza resta al buio.'}],
 voglie:[
  {id:'caro',peso:5,n:'chi conta nel sonno'},
  {id:'vicino',peso:4,n:'chi gli è più vicino'},
  {id:'luce',peso:1,n:'chi porta una luce'},
  {id:'solo',peso:1,n:'chi è più lontano dagli altri'}],
 segnali:[
  {id:'numero',fa:'voce',peso:1,da:2,cosa:'il numero sbagliato',prima:'Ilwen salta un numero: chi è solo sente dire il suo nome',testo:'«Otto», dice Ilwen. Un\'altra voce, accanto a chi è rimasto solo, dice: «Tu».'},
  {id:'reti',fa:'riga',stanza:'r',peso:1,cosa:'quello che scrivono le reti',prima:'nel magazzino le reti formano una parola: chi è lì la legge',testo:'Le maglie si tendono tutte insieme, e per un attimo c\'è scritto qualcosa.'},
  {id:'acqua',fa:'paura',stanza:'k',peso:1,cosa:'la faccia sotto le assi',prima:'sotto le assi della dispensa passa una faccia: chi è lì la vede',testo:'Una faccia passa sotto le assi, lenta, e conta con le labbra.'},
  {id:'colpo',fa:'chiude',prima:'una porta sta per chiudersi',testo:'Una porta sbatte, senza vento.'},
  {id:'niente',fa:'niente',prima:'tutto tace',testo:'Le catene si fermano. Anche il conto, per un respiro.'}],
 vinto:'Vessarak si sveglia. Sul molo ci sono undici paia di impronte bagnate, tutte rivolte verso la taverna.'
};

/* quale scena apre quale luogo. copre = le scene che il luogo racconta; vai = dove si va dopo */
const STORIA={
 c01_sala:{luogo:'c01_aldrenn',scontro:[],vai:'c01_scale',copre:['c01_sala','c01_anticipo','c01_lampade']},
 c01_scale:{luogo:'c01_haldrim',scontro:['veyrn','harkul'],vai:'c01_risalita',copre:['c01_scale','c01_cantine','c01_cassa']},
 c01_risalita:{luogo:'c01_ritorno',scontro:[],vai:'fine_capitolo',copre:['c01_risalita']},
 c03_porto:{luogo:'c03_sera',scontro:[],vai:'c03_notte',copre:['c03_porto','c03_taverna','c03_aldous','c03_lumite'],soglia:{t:'Andate alla banchina',testo:'La gente vi fa largo. In fondo alla banchina, un uomo con le ali pallide e un cappello con la piuma bruciata vi stava già aspettando.'}},
 c03_notte:{luogo:'c03_buio',scontro:['ombrell','marchak','sivane'],vai:'fine_capitolo',copre:['c03_notte']}
};
const API={LUOGHI:{c01_aldrenn,c01_haldrim,c01_ritorno,c03_sera,c03_buio},STORIA};
if(typeof module!=='undefined')module.exports=API;else root.SQ_ESPLORA_V2_ATTO1=API;
})(typeof globalThis!=='undefined'?globalThis:this);
