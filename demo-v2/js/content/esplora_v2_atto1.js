/* Il Baratro v2 — luoghi a stanze dell'atto I, capitolo per capitolo (com'è fatto un luogo: js/content/esplora_v2.js e docs/superpowers/specs/2026-12-29-capitolo-1-a-stanze-design.md).
   I segni sono quelli delle scene che il luogo racconta: i capitoli dopo li leggono (js/content/conseguenze_v2.js, indole_v2.js). */
(function(root){
/* ---- Capitolo 1. Sopra: la sala di Caldrith Venn, la via dei lampioni, la porta bassa. Nessun pericolo: si impara a muoversi, aprire, parlare ---- */
const CALDRITH={razza:'umano',genere:'m',classe:'stregone',veste:2,look:{pelle:0,capelli:'corti',crini:'neri',barba:'nessuna',stoffa:'notte',segno:'nessuno',alto:1,largo:0,cappuccio:false}};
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

/* quale scena apre quale luogo. copre = le scene che il luogo racconta; vai = dove si va dopo */
const STORIA={
 c01_sala:{luogo:'c01_aldrenn',scontro:[],vai:'c01_scale',copre:['c01_sala','c01_anticipo','c01_lampade']},
 c01_scale:{luogo:'c01_haldrim',scontro:['veyrn','harkul'],vai:'c01_risalita',copre:['c01_scale','c01_cantine','c01_cassa']},
 c01_risalita:{luogo:'c01_ritorno',scontro:[],vai:'fine_capitolo',copre:['c01_risalita']}
};
const API={LUOGHI:{c01_aldrenn,c01_haldrim,c01_ritorno},STORIA};
if(typeof module!=='undefined')module.exports=API;else root.SQ_ESPLORA_V2_ATTO1=API;
})(typeof globalThis!=='undefined'?globalThis:this);
