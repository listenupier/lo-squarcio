/* Il Baratro v2 — luoghi a stanze dell'atto I, terza parte: capitolo 8 (com'è fatto un luogo: js/content/esplora_v2.js e docs/superpowers/specs/2026-12-29-capitolo-8-a-stanze-design.md).
   I segni sono quelli delle scene che il luogo racconta: i capitoli dopo li leggono (js/content/conseguenze_v2.js, indole_v2.js, epilogo_v2.js). */
(function(root){
const rettangolo=(x0,x1,y0,y1)=>{const l=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)l.push({x,y});return l};
const ILWEN={razza:'umano',genere:'f',classe:'ranger',veste:0,look:{pelle:1,capelli:'coda',crini:'bruno',barba:'nessuna',stoffa:'fumo',segno:'nessuno',alto:0,largo:0,cappuccio:false}};
const ALDOUS={razza:'umano',genere:'m',classe:'chierico',veste:1,look:{pelle:0,capelli:'corti',crini:'cenere',barba:'corta',stoffa:'fumo',segno:'nessuno',alto:0,largo:1,cappuccio:false},arma:{id:'ascia',grado:0,tempra:''}};
const SMARRITO={razza:'umano',genere:'m',classe:'barbaro',veste:0,look:{pelle:0,capelli:'corti',crini:'cenere',barba:'lunga',stoffa:'avorio',segno:'nessuno',alto:1,largo:0,cappuccio:false}};

/* ---- Il diario letto. Una nicchia asciutta, un libro che parla, e fuori la nebbia che ascolta. Nessuno vi cerca ---- */
const c08_nicchia={
 nome:'La nicchia del diario',calmo:true,partenza:'n',inizio:{x:3,y:2},luce:1,
 pianta:[
  'NnNnnN#CcccCccC',
  'nnnnnn1cccccccc',
  'nnnnnn#cccccccc',
  'NnnnnN#CccccccC',
  '##2#######3####',
  'VvvvvvV#MmMmMmM',
  'vvvvvvv4mmmmmmm',
  'VvvVvvV#MmMmMmM'],
 stanze:{
  n:{nome:'La nicchia',suolo:'tappeto',dietro:'',entra:'Avete posato il diario cifrato sul leggio. Con la cartografa e Ilwen riuscite a leggerlo: i caratteri si compongono come le mani di una donna che scrive piano. Poi la voce arriva davvero, a mezza altezza. «Questo è il Lutto di Aldrenn», dice, «e io ero lì.»'},
  c:{nome:'La stanza della cera',suolo:'legno',dietro:'Una penna che si ferma quando vi fermate voi.',entra:'Qualcuno ha scritto qui per molte notti. La cera è colata dal tavolo al pavimento, e ha fatto un secondo tavolo più piccolo.'},
  v:{nome:'La loggia sulla nebbia',suolo:'lastre',dietro:'Due note di corno, lontane.',entra:'La roccia si apre sul vuoto. Lontano, nella nebbia, un corno suona due note. Qualcuno, più lontano ancora, risponde «arrivo». Ilwen stringe la corda. «Mirak», dice. «Chiama quelli che si perdono. Poi li tiene.»'},
  m:{nome:'La stanza dei testimoni',suolo:'calce',dietro:'Sedie. Molte, e nessuno seduto.',entra:'Sedie in fila, voltate verso il muro. Sulla parete, davanti a ognuna, c\'è un rettangolo più chiaro: lì prima c\'era un ritratto.'}},
 arredi:[{id:'lamp1',forma:'lampione',x:0,y:0},{id:'cas1',forma:'cassa',x:5,y:0},{id:'sac1',forma:'sacchi',x:0,y:3},{id:'arm1',forma:'armadio',x:5,y:3},
  {id:'lib1',forma:'libreria',x:7,y:0},{id:'reg1',forma:'registri',x:14,y:0},{id:'lamp2',forma:'lampione',x:7,y:3},{id:'cas2',forma:'cassa',x:14,y:3},
  {id:'pil1',forma:'pilastro',x:0,y:5},{id:'pil2',forma:'pilastro',x:6,y:5},{id:'fum1',forma:'fumarola',x:0,y:7},{id:'lamp3',forma:'lampione',x:6,y:7},
  {id:'sed1',forma:'sedia_vuota',x:8,y:5},{id:'sed2',forma:'sedia_vuota',x:10,y:5},{id:'sed3',forma:'sedia_vuota',x:12,y:5},{id:'lamp4',forma:'lampione',x:14,y:5},
  {id:'sed4',forma:'sedia_vuota',x:8,y:7},{id:'sed5',forma:'sedia_vuota',x:12,y:7},{id:'sed6',forma:'sedia_vuota',x:14,y:7}],
 passi:[
  {tipo:'scelta',id:'diario',testo:'La voce della Maestra vi aspetta: andate accanto al leggio'},
  {tipo:'scelta',id:'pagina',guida:true,testo:'La pagina del Lutto è rimasta sul suo tavolo: andatele accanto',titolo:'Manca una pagina',annuncio:'La voce si ferma a metà di una riga. Il foglio dopo è stato tolto, con cura. Dalla stanza accanto la voce riprende, più bassa: è lì che l\'ha lasciato.'},
  {tipo:'arriva',guida:true,celle:rettangolo(0,6,6,6),testo:'La nebbia entra: raggiungete insieme la loggia',titolo:'La nebbia vi ha sentiti',annuncio:'Il corno, adesso, è più vicino. La nebbia passa sotto la porta e vi arriva alle ginocchia. Ilwen si lega la corda al polso. «Nella loggia», dice. «Tutti insieme. E d\'ora in poi nessuno resta solo.»'}],
 persone:[],
 sapute:[],
 scelte:[
  {id:'diario',x:2,y:0,forma:'leggio',nome:'Il diario di Ysolde Marrenth',testo:'«Se mi sentite, siete scesi abbastanza. Io non scendo più.» Il libro non odora di cuoio, ma di cera consumata.',vie:[
   {n:'Ascoltate fino in fondo',d:'+20 XP',segno:'c08_lutto_noto',xp:20,parola:'ascolta',testo:'La voce non si ferma finché non avete ascoltato tutto. Alla fine dice: «Grazie». Non l\'aveva scritto.'},
   {n:'Interrompete e pretendete una risposta',d:'forse vi sente',prova:{ab:'intimidire',cd:13},segno:'c08_lutto_noto',xp:15,parola:'interrompe',testo:'La voce sembra rispondere, ma è già avanti. Capite lo stesso.',ko:{san:2,testo:'La voce si ferma e ripete la frase di prima, da capo. Con lo stesso respiro.'}},
   {n:'Chiudete il diario',d:'non volete saperlo',segno:'c08_lutto_negato',parola:'chiude',testo:'Il libro si apre di nuovo da solo, alla stessa pagina.'}]},
  {id:'aldous',x:4,y:2,celle:[{x:4,y:2}],aspetto:ALDOUS,sparisce:true,nome:'Aldous Marr',testo:'Guarda il libro come si guarda un cane che ha già morso. Ha le mani sporche di fuliggine, e non ha acceso nessun fuoco.',vie:[
   {n:'Chiedetegli della fuliggine',d:'+10 XP',xp:10,parola:'chiede',testo:'«Ho lavorato al forno grande, da ragazzo. Di giorno.» Si guarda le mani. «Di notte non ci facevano entrare. Dicevano che era per il caldo.»'},
   {n:'Dategli qualcosa da fare',d:'tutti riprendono un po\' di Vita',fa:'medica',parola:'affida',testo:'Taglia bende per un quarto d\'ora, tutte uguali. Quando ha finito le conta, e ne taglia ancora una.'}]},
  {id:'pagina',da:1,x:11,y:0,forma:'scrivania',nome:'La pagina del Lutto',testo:'«Dieci anni fa, una notte, tutte le candele di Aldrenn si sono girate insieme. Qualcosa, sotto la roccia, si è mosso, per un respiro. Chi lo ha visto è stato arrestato. Il Concilio li ha bruciati nel forno grande, uno a uno. Poi ha bruciato i loro nomi, perché non tornassero a dirlo.»',vie:[
   {n:'Chiedete dove sono finiti i nomi',d:'con una scheggia in mano',prova:{ab:'arcano',cd:13},segno:'c08_pagina_r0',xp:25,parola:'chiede',testo:'«Nella lumite», dice la voce. «Ogni scheggia grigia è un morto che non ha potuto dirlo.» La scheggia, nella vostra mano, si scalda appena.',ko:{san:2,testo:'La voce passa oltre. Resta solo la parola lumite.'}},
   {n:'Chiedete chi ha dato l\'ordine',d:'+20 XP',segno:'c08_lutto_noto',xp:20,parola:'chiede',testo:'«Il Concilio. Ma uno solo ha scritto la lista, e non era dei loro.» La voce arriva al nome, si ferma, e volta pagina.'},
   {n:'Non volete sentire altro',d:'costa 2 di Eco',segno:'c08_pagina_r2',san:2,parola:'si alza',testo:'Qualcuno vi prende il braccio. Ilwen. «Non si può smettere di sapere.»'}]},
  {id:'corno',x:3,y:7,forma:'parapetto',nome:'Il parapetto',testo:'Sotto, solo nebbia. Ogni tanto il corno. Ogni volta, dopo, qualcuno risponde con una voce diversa.',vie:[
   {n:'Ascoltate chi risponde',d:'servirà, tra poco',prova:{ab:'percezione',cd:12},xp:15,parola:'ascolta',testo:'Tre note, poi un vuoto, poi tre note. Rispondono solo quelli che sono soli. Chi ha una mano sulla spalla, o una lampada accanto, sta zitto.',ko:{san:2,testo:'Una delle voci è la vostra. Non avete aperto bocca.'}},
   {n:'Chiamate voi, per primi',d:'costa 3 di Eco',san:3,xp:15,parola:'chiama',testo:'Il corno tace, sorpreso. Poi ripete la vostra nota, un po\' stonata. Sta imparando.'},
   {n:'Tirate indietro chi si sporge',d:'uno di voi si sporge troppo',parola:'trattiene',testo:'Non se n\'era accorto. Dice che gli sembrava di aver sentito sua madre.'}]},
  {id:'sedie',x:10,y:7,forma:'sedia_vuota',nome:'La sedia voltata',testo:'È l\'unica che non guarda il muro. Il cuscino è ancora schiacciato.',vie:[
   {n:'Contate le sedie',d:'+10 XP',xp:10,parola:'conta',testo:'Quarantuno segni per terra, e sette sedie. Le altre qualcuno le ha bruciate per scaldarsi, e poi se n\'è pentito: ha messo da parte i chiodi.'},
   {n:'Sedetevi',d:'costa 2 di Eco',san:2,xp:15,parola:'siede',testo:'Da qui si vede la porta. Chi stava seduto qui aspettava qualcuno. Il cuscino, sotto di voi, è tiepido.'},
   {n:'Voltatela come le altre',d:'per rispetto',parola:'volta',testo:'Quando uscite, è di nuovo girata verso la porta.'}]}],
 vinto:'La nebbia vi arriva alla cintura, poi al petto. Qualcuno tiene la mano a qualcuno. Il corno suona una volta sola, e suona come un nome.'
};

/* ---- Le sette lampade. Ogni tre giri Mirak suona il corno: chi è solo e lontano dalle lampade gli va incontro ---- */
const c08_galleria={
 nome:'Le sette lampade di Dolmor',partenza:'a',inizio:{x:7,y:7},
 pianta:[
  'FfffFfffffFfffF',
  'fffffffffffffff',
  '#######1#######',
  'DddD#CCccC#EeeE',
  'dddd2ccccc3eeee',
  'dDdd#ccccc#eeEe',
  '##4####5####6##',
  'BbbB#aaaaa#GggG',
  'bbbb7aaaaa8gggg',
  'BbbB#AaAaA#GggG'],
 stanze:{
  a:{nome:'La sala del leggio',suolo:'tappeto',dietro:'',entra:'L\'ultima pagina è una pianta: la città, la roccia, e sotto la roccia una forma larga e vuota. «Non è un mostro», dice la Maestra. «Non so che cosa sia. So che dorme finché ha addosso un nome. Ogni nome bruciato ne leva un po\'.» In ogni stanza, qui intorno, brucia una lampada. Sono sette.'},
  b:{nome:'Il dormitorio',suolo:'legno',dietro:'Qualcuno che si gira nel letto.',entra:'Brande in fila, rifatte. Su ogni cuscino c\'è un capo di corda, e l\'altro capo esce dalla finestra, nella nebbia.'},
  g:{nome:'La stanza delle ciotole',suolo:'piastrelle',dietro:'Un cucchiaio che gratta un fondo vuoto.',entra:'La tavola è apparecchiata per quarantuno. In ogni ciotola c\'è un dito di cenere grigia.'},
  d:{nome:'La ringhiera',suolo:'lastre',dietro:'Vento, e molti passi che non arrivano.',entra:'La stanza finisce con una ringhiera di ferro. Oltre la ringhiera, dentro la nebbia, c\'è gente in piedi. Aspettano con educazione.'},
  e:{nome:'Il guardaroba dei perduti',suolo:'terra',dietro:'Stoffa che si muove, senza vento.',entra:'Mantelli appesi, a decine. Le tasche sono state cucite. Quando passate, una manica vi sfiora e poi si scusa, ritirandosi.'},
  c:{nome:'La rotonda',suolo:'melma',dietro:'Un respiro lungo, come prima di una nota.',entra:'La nebbia esce dal pozzo e gira in tondo. Sul banco di pietra c\'è una cornice di ferro, vuota: la lista stava qui. In fondo, una porta stretta sale alla galleria alta.'},
  f:{nome:'La galleria alta',suolo:'calce',dietro:'Aria pulita.',entra:'È lunga e stretta, e la nebbia non ci sale. Da qui il corno sembra il verso di un animale piccolo.'}},
 /* ogni terzo giro. Chi non ha un compagno entro due caselle, e non è accanto a una lampada accesa, fa tre passi verso il corno */
 corno:{ogni:3,vicini:2,passi:3,inizia:'Mirak prende fiato. A fine giro suona il corno: state accanto a un compagno o a una lampada accesa.',ora:'Corno a fine giro',nessuno:'siete al sicuro',suona:'Il corno suona due note.',tutti:'Il corno suona due note. Siete vicini, e nessuno di voi risponde.',va:'{eroe} dice «arrivo», con calma, e va incontro al corno.'},
 passi:[
  {tipo:'scelta',id:'pianta',testo:'Leggete l\'ultima pagina: andate accanto al leggio'},
  {tipo:'pezzi',titolo:'La lista dei nomi',annuncio:'Un colpo di vento strappa la lista dal libro, e la nebbia se la porta via a strisce. Sono i nomi di quelli che Mirak ha chiamato. Trovate le strisce, e ricomponetela sul banco della rotonda.'},
  {tipo:'lavora',guida:true,sveglia:true,respiro:12,testo:'Chiamate i nomi della lista dalla ringhiera',titolo:'Il corno, da vicino',annuncio:'La lista è intera. Dalla nebbia esce Mirak, e la nebbia dietro di lui è piena di persone. Non dovete abbatterlo. Andate alla ringhiera e chiamatele con il loro nome: quello vero vale più di un corno.'},
  {tipo:'arriva',guida:true,apre:'1',respiro:14,celle:rettangolo(1,13,0,1).filter((q)=>!(q.y===0&&(q.x===4||q.x===10))),testo:'Salite insieme nella galleria alta',titolo:'La galleria alta',annuncio:'La porta stretta si apre. La galleria alta è troppo stretta per la sua fune e per la sua nebbia: lì non vi segue.'},
  {tipo:'scelta',id:'giuramento',guida:true,quiete:true,testo:'Ilwen vi ha fatto una domanda: andatele accanto',titolo:'Quarantuno nomi',annuncio:'Sotto, il corno smette. Ilwen piega la lista e se la mette in tasca. «Se la lumite è fatta di nomi, ogni lampione di Aldrenn è un morto che brucia.» Qualcuno deve dire che cosa fate, adesso che lo sapete.'},
  {tipo:'scelta',id:'lampade',guida:true,quiete:true,testo:'Le sette lampade bruciano ancora: andate accanto alla settima',titolo:'Le lampade di Dolmor',annuncio:'Nessuno di voi si era chiesto da cosa venisse questa luce. Nel vetro la scheggia trema appena, come chi è stato chiamato e non è sicuro di aver sentito bene.'},
  {tipo:'scelta',id:'saluto',guida:true,quiete:true,testo:'La discesa comincia in fondo alla galleria: andate accanto alla roccia',titolo:'Fine dell\'atto primo',annuncio:'Dolmor tace. Dietro di voi resta un archivio di nomi, davanti una discesa. Aldrenn, lontana, brucia ancora: lo sentite nella roccia, tiepida come una mano. Chi vi ha mandato a scendere sapeva che cosa avreste trovato.'}],
 agguato:{x:7,y:4,vita:.75,danno:.5,spavento:1,parola:'esce dalla nebbia',testo:'Il corno suona da vicino. Mirak esce dal pozzo con la nebbia addosso, come un mantello troppo lungo. Non dovete abbatterlo. Ogni tre giri suona: non restate soli.'},
 meta:{id:'banco',forma:'scrivania',celle:[{x:6,y:3}],nome:'La cornice vuota',comando:'Rimettete una striscia nella cornice',messo:'{eroe} stende la striscia nella cornice, e i nomi si allineano da soli:',senza:'La cornice aspetta. Mancano le strisce della lista: cercatele nelle altre stanze.'},
 pezzi:(n)=>(n>=5?3:2),
 pezzo:{uno:'striscia',tutti:'strisce',tutte:true,avete:'Avete le strisce: portatele alla cornice, nella rotonda'},
 spia:{uno:'Nella rotonda ne contate {n}.',zero:'Nella rotonda si muove solo la nebbia.'},
 rito:{id:'nomi',forma:'parapetto',x:1,y:5,nome:'La ringhiera sulla nebbia',comando:'Chiamate un nome della lista',serve:(n)=>(n<=2?n+1:n<=4?4:5),
  prova:{ab:['persuasione','storia','religione','intimidire','percezione'],cd:12,si:'{eroe} legge un nome ad alta voce. Nella nebbia qualcuno si volta, e torna indietro.',no:'{eroe} sbaglia una lettera. Nella nebbia nessuno si muove, per cortesia.'},
  fatto:{xp:30,titolo:'Si voltano tutti',testo:'All\'ultimo nome si voltano tutti insieme. Vi guardano, contano fino a sette, e se ne vanno ognuno per la sua strada. Mirak resta con il corno in mano e nessuno dietro. Sopra di voi una porta stretta si apre.'}},
 /* chi arriva dopo: solo la gente della fune. Una specie sola fa meno paura di tre */
 salgono:['dolven'],
 tane:['e','b','g'],quanti:(n)=>(n>=6?2:1),arrivi:(n)=>(n>=4?2:1),
 pesoXp:1,
 botola:{x:8,y:5,nome:'il pozzo della rotonda',esce:'sale dal pozzo della rotonda, tirandosi su con una fune'},
 persone:[],
 sapute:[
  {segno:'c08_voci_distinte',indizi:1,testo:'Avete già sentito come sbaglia le vostre voci: un indizio in più.'},
  {segno:'c08_voci_confuse',allarme:3,testo:'Nella nebbia ci sono le vostre voci, e continuano a chiamare. L\'allarme parte da 3.'},
  {segno:'c07_guardia',indizi:1,testo:'Una notte di guardia vi ha insegnato il ritmo della nebbia: un indizio in più.'}],
 scelte:[
  {id:'pianta',x:7,y:9,forma:'leggio',nome:'La pagina con la pianta',testo:'La forma sotto la città è disegnata con l\'inchiostro più scuro. In margine c\'è un numero: un conteggio che scende.',vie:[
   {n:'Rifate i conti degli anni',d:'quanti nomi mancano?',prova:{ab:'storia',cd:14},segno:'c08_corpo_r0',xp:25,parola:'conta',testo:'La Maestra non lo sa. Ilwen sì: «Quattro anni. Forse meno.»',ko:{san:2,testo:'Il numero è in un\'altra scrittura. Non riuscite a leggerlo.'}},
   {n:'Chiedete come si sveglia',d:'+15 XP',segno:'c08_corpo_r1',xp:15,parola:'chiede',testo:'«Bruciando lumite, un po\' per volta. E non c\'è modo di sapere quanto sia troppo.»'},
   {n:'Guardate l\'inchiostro scuro',d:'costa 2 di Eco',prova:{ab:'percezione',cd:12},segno:'c08_corpo_r2',san:2,xp:20,parola:'guarda',testo:'L\'inchiostro è vivo: si muove appena, lungo la forma.',ko:{allarme:1,testo:'Il foglio si stacca dalla pagina. Fate in tempo a prenderlo, non a tenerlo fermo.'}},
   {n:'Coprite le lampade e restate zitti',d:'allarme −5: il corno cerca altrove',se:'c08_voci_distinte',allarme:-5,xp:25,parola:'tace',testo:'Spalla contro spalla, senza respirare. Sulla soglia qualcuno chiama con le voci giuste e le parole sbagliate. Dopo un po\' si sente solo l\'acqua.'},
   {n:'Di\' quanti nomi mancano',d:'solo un esule lo sa già',solo:{background:'esule'},segno:'c08_corpo_r0',xp:30,san:2,parola:'dice',testo:'«Quarantuno.» Lo dici prima della Maestra, con la stessa voce. Lei tace. In margine, dove c\'era una macchia, adesso si legge il numero.'}]},
  {id:'fune',x:3,y:3,forma:'argano',nome:'Una fune tesa',testo:'Entra dalla ringhiera e finisce in un groviglio di nodi. Ogni tanto Dolven, dall\'altro capo, controlla che tenga.',vie:[
   {n:'Sciogliete i nodi, invece di tagliarli',d:'allarme −4, se avete le dita buone',prova:{ab:'rapidita_mano',cd:12},allarme:-4,xp:20,parola:'scioglie',testo:'La fune non finisce, però ogni nodo sciolto è un passo che Dolven non fa. Alla fine, dall\'altro capo, tirano due volte: grazie.',ko:{allarme:1,testo:'Un nodo sciolto ne stringe altri tre.'}},
   {n:'Tagliatela',d:'+10 XP, ma si sente: allarme +2',xp:10,allarme:2,parola:'taglia',testo:'Il capo tagliato scivola via oltre la ringhiera, molto più in fretta di come dovrebbe.'},
   {n:'Seguitela con le mani',d:'+1 indizio, costa 3 di Eco',fa:'indizio',san:3,parola:'segue',testo:'Dopo dieci nodi trovate una mano. Vi stringe le dita, ve le chiude attorno alla fune, e vi rimanda indietro.'}]},
  {id:'smarrito',x:9,y:4,celle:[{x:9,y:4}],fino:1,aspetto:SMARRITO,sparisce:true,nome:'Un uomo che dice «arrivo»',testo:'Lo dice ogni tre respiri, al pozzo, con tono paziente. Ha gli stivali consumati fino al calcagno.',vie:[
   {n:'Chiedetegli come si chiama',d:'Mirak uscirà più debole',prova:{ab:'persuasione',cd:12},fa:'debole',xp:15,parola:'chiede',testo:'Ci pensa a lungo. Poi lo dice, sorpreso, e si siede per terra a piangere di sollievo. Nel pozzo qualcosa perde il filo.',ko:{san:2,testo:'Dice il vostro. Con la vostra voce.'}},
   {n:'Rispondete voi al posto suo',d:'allarme −3, costa 4 di Eco',allarme:-3,san:4,parola:'risponde',testo:'«Arriva», dite al pozzo. Il pozzo ci crede. Una parte di voi, da allora, sta andando.'},
   {n:'Tappategli la bocca, piano',d:'+1 indizio',fa:'indizio',parola:'zittisce',testo:'Sotto la vostra mano le labbra continuano. Seguendole, capite: conta. A tre, il corno suona.'}]},
  {id:'ciotole',x:11,y:9,forma:'monete',nome:'La cenere nelle ciotole',testo:'È lumite bruciata fino in fondo. Accanto a ogni ciotola c\'è un cucchiaio, usato.',vie:[
   {n:'Setacciate la cenere',d:'+14 lumite a testa, costa 3 di Eco',lumite:14,san:3,parola:'setaccia',testo:'Sul fondo resta sempre qualche scheggia buona. Resta anche un dente.'},
   {n:'Rovesciate le ciotole',d:'+15 XP',xp:15,parola:'rovescia',testo:'La cenere non cade. Rimane un momento a mezz\'aria, nella forma di chi era, e poi esce dalla porta.'}]},
  {id:'giuramento',da:4,compare:true,x:7,y:0,celle:[{x:7,y:0}],aspetto:ILWEN,volto:'art/storia/volto-ilwen.webp',nome:'Ilwen Marr',testo:'«Io conto i nodi. Questo è il primo che non voglio sciogliere.» Vi guarda uno per uno. «E voi? La brucerete ancora?»',vie:[
   {n:'Giurate di non bruciare più lumite',d:'qualcuno se ne ricorderà',segno:'c08_bruciare_mai',xp:25,parola:'giura',testo:'Ilwen annuisce. Aldous non dice niente: ha già deciso da tempo.'},
   {n:'Dite che brucerete solo se serve',d:'una promessa con un\'uscita',segno:'c08_bruciare_forse',xp:15,parola:'promette',testo:'Ilwen la guarda a lungo, questa promessa. Poi distoglie gli occhi.'},
   {n:'Non rispondete',d:'costa 2 di Eco',san:2,parola:'tace',testo:'Il silenzio è una risposta. Anche se non la scegliete, la date.'},
   {n:'Giura, a mani nude',d:'solo un paladino, con la mano sulla roccia',solo:{classe:'paladino'},segno:'c08_bruciare_mai',xp:35,parola:'giura',testo:'Appoggi il palmo sulla roccia calda finché non fa male, e giuri. Nessun altro parla. Poi, uno alla volta, appoggiano la mano anche loro. Resta un\'impronta sola, più grande di tutte.'}]},
  {id:'lampade',da:5,compare:true,x:10,y:0,forma:'lampione',nome:'La settima lampada',testo:'«Allora cominciate da qui», dice Ilwen. Sotto ogni lampada c\'è un cerchio pulito nella polvere: qualcuno le ha sempre rimesse allo stesso posto.',vie:[
   {n:'Spegnetele tutte, una per una',d:'+30 XP',segno:'c08_lampade_spente',xp:30,parola:'spegne',testo:'Sette soffi. A ogni lampada, prima del buio, qualcuno accanto a voi dice piano come si chiamava. Uscite a tentoni, tenendovi per la cintura. Nessuno inciampa.'},
   {n:'Leggete ogni nome prima di spegnerla',d:'ad alta voce',prova:{ab:'indagare',cd:14},segno:'c08_lampade_spente',xp:60,parola:'legge',testo:'Sette nomi, letti ad alta voce. Aldous li ripete muovendo le labbra. Al settimo la nebbia, sotto, si è fermata ad ascoltare.',ko:{segno:'c08_lampade_spente',san:3,testo:'Al quarto nome sbagliate una lettera. Nel buio qualcuno vi corregge, ed è troppo vicino.'}},
   {n:'Mettete in tasca le schegge accese',d:'+30 lumite a testa: il giuramento è rotto',se:'c08_bruciare_mai',segno:'c08_giuramento_rotto',lumite:30,san:2,parola:'prende',testo:'Scottano appena. Ilwen vi guarda riempire la borsa e non dice niente. Il giuramento è durato meno di una lampada.'},
   {n:'Prendete le schegge: può servire',d:'+30 lumite a testa, costa 2 di Eco',se:'c08_bruciare_forse',lumite:30,san:2,parola:'prende',testo:'Scottano appena. «Solo se serve», ripete Ilwen, e spegne con le dita l\'ultima fiammella rimasta sullo stoppino.'},
   {n:'Lasciatele accese',d:'qualcuno, qui, ha paura del buio',parola:'lascia',testo:'Vi voltate una volta sola. Le sette luci si sono abbassate un po\', come si fa per dormire.'},
   {n:'Posa la mano sul vetro',d:'solo un aasimar sa come si fa',solo:{razza:'aasimar'},segno:'c08_lampade_spente',xp:35,parola:'posa la mano',testo:'La scheggia smette di tremare. Sotto il tuo palmo la luce si fa chiara e ferma, e il nome si legge da solo. Poi si spegne, piano, come chi finalmente può dormire. Ne restano sei. Aspettano il loro turno.'}]},
  {id:'saluto',da:6,compare:true,x:14,y:0,forma:'parete',nome:'La roccia in fondo alla galleria',testo:'È calda di un calore preciso. Da qui si scende verso Ymrath.',vie:[
   {n:'Scendete verso Ymrath',d:'+25 XP',xp:25,parola:'scende',testo:'La galleria si apre. Il sonno di Dolmor vi lascia, o lo credete.'},
   {n:'Rileggete il diario prima di partire',d:'forse c\'è ancora una riga',prova:{ab:'indagare',cd:13},segno:'c08_avviso',xp:30,parola:'rilegge',testo:'Ysolde ha un\'ultima frase, sbiadita: «Non fidatevi di chi paga in anticipo.»',ko:{san:2,testo:'Il diario si richiude da solo. Basta così.'}},
   {n:'Scrivete il nome della Maestra',d:'per chi verrà dopo',segno:'c08_nome_inciso',xp:20,parola:'incide',testo:'La roccia si scalda sotto le lettere. Quando finite, il nome non si legge più. C\'è.'},
   {n:'Incidi il nome della tua strada',d:'solo un umano ne ha una, ad Aldrenn',solo:{razza:'umano'},segno:'c08_nome_inciso',xp:35,parola:'incide',testo:'Non il tuo. Una via di Aldrenn, tre lampioni, un fornaio. «Se devo pensare che lassù brucia qualcuno», dici, «voglio ricordarmi per chi fa luce.»'}]}],
 paure:[{id:'dormiente',forma:'uomo',x:3,y:9,peso:1,nome:'Il letto occupato',cosa:'chi dorme con la corda al polso',gesto:'Coprilo',copri:'gli tira la coperta fin sopra il viso. Da sotto, una voce assonnata dice grazie.'}],
 punti:[
  {id:'bra1',forma:'sacchi',x:3,y:7,nome:'I cuscini',ab:'indagare',cd:10,perno:'Cucita dentro un cuscino c\'è una striscia di carta piena di nomi. Chi dormiva qui la sentiva sotto l\'orecchio.',altro:{t:'Piume, e una lettera cominciata: «Cara, qui si dorme molto». Vi fa bene leggerla.',fa:'calma'}},
  {id:'bra2',forma:'cassa',x:0,y:9,nome:'La cassa ai piedi del letto',ab:'rapidita_mano',cd:10,perno:'Tra le coperte c\'è una striscia della lista, ancora umida di nebbia.',altro:{t:'Coperte pulite, e bende. Qualcuno si aspettava di guarire.',fa:'cura'}},
  {id:'cio1',forma:'armadio',x:11,y:7,nome:'La credenza',ab:'indagare',cd:10,perno:'Dietro i piatti, piegata in quattro, c\'è una striscia. Un nome è stato cerchiato: è quello del cuoco.',altro:{t:'Quarantuno piatti. In quello in fondo c\'è della lumite buona, messa da parte per qualcuno.',fa:'premio',lumite:14}},
  {id:'cio2',forma:'vasca',x:14,y:9,nome:'L\'acquaio',ab:'percezione',cd:10,perno:'Sul fondo dell\'acqua c\'è una striscia. L\'inchiostro non si è sciolto: si è spostato per farsi leggere.',altro:{t:'Nell\'acqua si riflette la rotonda, e non dovrebbe.',fa:'spia'}},
  {id:'man1',forma:'appeso',x:11,y:3,nome:'Il mantello più pesante',ab:'rapidita_mano',cd:10,perno:'Tagliate la cucitura della tasca. Dentro c\'è una striscia, piegata intorno a una chiave di casa.',altro:{t:'Nella fodera ci sono bende arrotolate, e un biscotto. Il biscotto lo lasciate.',fa:'cura'}},
  {id:'man2',forma:'specchio',x:13,y:5,nome:'Lo specchio del guardaroba',ab:'percezione',cd:10,perno:'Infilata nella cornice c\'è una striscia. Nello specchio la state già leggendo.',altro:{t:'Per una volta, dietro di voi non c\'è nessuno. Ci restate un momento.',fa:'calma'}}],
 arredi:[{id:'lamp1',forma:'lampione',x:5,y:9},{id:'lamp2',forma:'lampione',x:0,y:7},{id:'lamp3',forma:'lampione',x:14,y:7},{id:'lamp4',forma:'lampione',x:0,y:3},{id:'lamp5',forma:'lampione',x:14,y:3},{id:'lamp6',forma:'lampione',x:5,y:3},
  {id:'rot1',forma:'pilastro',x:9,y:3},{id:'gal1',forma:'cassa',x:0,y:0},{id:'gal2',forma:'pilastro',x:4,y:0}],
 roba:['unguento','corda','sali','feltro','lente','olio'],
 enigmi:[{id:'cassetta',forma:'banco',x:9,y:9,nome:'La cassetta della Maestra',tipi:['tubi','scrigno','bilancia'],ab:'arcano',liv:1,premio:{indizi:2},dice:'2 indizi',vinto:'La cassetta si apre. C\'è un pennino, e una lista con la scrittura di Ysolde: le cose da non dimenticare. La prima è «mangiare». L\'ultima è «loro».'}],
 acqua:[],
 eventi:[
  {a:5,fa:'arrivo',prima:'qualcosa sale dal pozzo della rotonda',testo:'Una fune si tende nel pozzo della rotonda, e qualcuno ci si arrampica.'},
  {a:8,fa:'buio',prima:'la nebbia copre le lampade: chi è solo resta al buio',testo:'La nebbia si stringe attorno alle lampade. Dove siete soli, si spengono.'},
  {a:12,fa:'arrivo',da:{x:2,y:8,nome:'il dormitorio',esce:'si alza da una branda del dormitorio'},prima:'qualcuno si sveglia nel dormitorio',testo:'Nel dormitorio una corda si tende, e chi c\'è attaccato si alza.'},
  {a:17,fa:'arrivo',prima:'qualcosa sale dal pozzo della rotonda',testo:'Un\'altra fune, nel pozzo. Questa volta sale più in fretta.'},
  {a:21,fa:'buio',prima:'la nebbia copre le lampade: chi è solo resta al buio',testo:'La nebbia torna, e sa già dove sono le lampade.'},
  {a:26,fa:'arrivo',da:{x:2,y:8,nome:'il dormitorio',esce:'si alza da una branda del dormitorio'},prima:'qualcuno si sveglia nel dormitorio',testo:'Nel dormitorio si alzano dalle brande, in ordine.'},
  {a:44,fa:'perso',prima:'il corno suona senza più fermarsi',testo:'Il corno suona una nota sola, e non smette. Uno alla volta, con calma, dite «arrivo».'}],
 umori:[
  {id:'attacca',peso:7},
  {id:'avvicina',peso:1,parola:'si avvicina',testo:'{m} si avvicina e vi tende la mano, per accompagnarvi.'},
  {id:'fissa',peso:1,parola:'ascolta',testo:'{m} piega la testa. Aspetta di sentirvi rispondere.'},
  {id:'spegne',peso:1,parola:'spegne',testo:'{m} soffia sulla lampada, e la stanza resta al buio.'}],
 voglie:[
  {id:'vicino',peso:4,n:'chi gli è più vicino'},
  {id:'solo',peso:3,n:'chi è più lontano dagli altri'},
  {id:'eco',peso:1,n:'chi ha meno Eco'},
  {id:'luce',peso:1,n:'chi porta una luce'}],
 segnali:[
  {id:'maniche',fa:'paura',stanza:'e',peso:1,cosa:'le maniche che si alzano',prima:'nel guardaroba i mantelli si muovono: chi è lì li vede',testo:'I mantelli alzano una manica, tutti insieme, come a scuola.'},
  {id:'pagine',fa:'riga',stanza:'a',peso:1,cosa:'la voce che detta',prima:'sul leggio la voce riprende: chi è lì l\'ascolta',testo:'La Maestra detta ancora una riga. È una riga che parla di adesso.'},
  {id:'cucchiai',fa:'paura',stanza:'g',peso:1,cosa:'i cucchiai che si alzano',prima:'nella stanza delle ciotole i cucchiai si alzano: chi è lì li vede',testo:'Quarantuno cucchiai si alzano dalla tavola, e aspettano che cominciate voi.'},
  {id:'niente',fa:'niente',prima:'tutto tace',testo:'La nebbia si ferma. Dentro, qualcuno tossisce e chiede scusa.'}],
 vinto:'Scendete. Dietro di voi, a Dolmor, il corno prova ancora una volta. Questa volta non risponde nessuno.'
};

/* quale scena apre quale luogo. copre = le scene che il luogo racconta; vai = dove si va dopo */
const STORIA={
 c08_lettura:{luogo:'c08_nicchia',scontro:[],vai:'c08_corpo',copre:['c08_lettura','c08_pagina']},
 c08_corpo:{luogo:'c08_galleria',scontro:['dolven','dolven','mirak'],vai:'fine_capitolo',copre:['c08_corpo','c08_decisione','c08_lampade','c08_fine_atto'],soglia:{t:'Seguite la luce delle lampade',testo:'La nebbia si apre di un passo, e in fondo c\'è una lampada. Poi un\'altra. Qualcuno ne ha accesa una per stanza, perché ci si potesse ritrovare.'}}
};
const API={LUOGHI:{c08_nicchia,c08_galleria},STORIA};
if(typeof module!=='undefined')module.exports=API;else root.SQ_ESPLORA_V2_ATTO1C=API;
})(typeof globalThis!=='undefined'?globalThis:this);
