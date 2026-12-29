/* Il Baratro v2 — luoghi a stanze (regole: js/dnd5e/esplora5e.js).
   pianta: una riga per fila di caselle. Lettera minuscola = pavimento di quella stanza, maiuscola = lo stesso posto ma occupato (mobile o punto),
   «#» = muro, cifra = porta. Ogni stanza deve avere almeno una porta, e i punti stanno su una maiuscola.
   punti: «perno» è il testo se lì c'è un perno, «altro» se non c'è. Un luogo nuovo si aggiunge qui, poi si mette in ritmo_v2.js. */
(function(root){
const LUOGHI={
 cantina_ferri:{
  nome:'Sotto la cella',
  pianta:[
   'DdDD#EEEeE#fFFf',
   'dddd#eeeee#ffff',
   'dddd#eeeee1fffF',
   '#2####3####ffff',
   'cccccccccc#ffff',
   'cccCcccccC#Ffff',
   '##4####5###ffff',
   'aaaaa#gggG#ffff',
   'aaaaA#gGgg6ffff',
   'aAaaa#GgGG#Ffff'],
  partenza:'a',
  /* all'inizio c'è solo la domanda; l'obiettivo vero arriva parlando, trovando un pezzo o vedendo la meta */
  mistero:'Scoprite che cosa sale da qui sotto',
  capito:'Salgono dal condotto, e la grata che lo chiudeva non ha più i perni. Trovateli e richiudetela.',
  stanze:{
   a:{nome:'La cella',suolo:'paglia',dietro:''},
   c:{nome:'Il corridoio dei ganci',suolo:'mattoni',dietro:'Catene che oscillano piano. Non c\'è vento.',entra:'Il corridoio è basso. I ganci dondolano come se qualcuno fosse appena passato.'},
   d:{nome:'Il deposito dei sacchi',suolo:'terra',dietro:'Tela che striscia sulla pietra.',entra:'I sacchi sono impilati fino al soffitto. Uno respira, ed è troppo piccolo per essere un sacco.'},
   e:{nome:'La stanza dei registri',suolo:'tappeto',dietro:'Odore di inchiostro e di cenere bagnata.',entra:'Scaffali di registri, tutti con la stessa scrittura. L\'inchiostro dell\'ultima pagina è ancora lucido.'},
   g:{nome:'Il lavatoio',suolo:'piastrelle',dietro:'Una goccia. Poi un\'altra, più vicina.',entra:'La vasca di pietra è piena fino all\'orlo di acqua scura. Il pavimento è in pendenza verso lo scolo.'},
   f:{nome:'Il condotto',suolo:'melma',dietro:'Qualcosa di pesante sale un gradino alla volta.',entra:'In fondo si apre il condotto. La grata che lo chiudeva pende da un lato: ecco da dove salgono.'}},
  /* dove aspettano i nemici, nell'ordine in cui si aggiungono */
  tane:['d','f','f','e','f','g','f'],
  botola:{x:8,y:4,nome:'la botola del corridoio'},
  quanti:(n)=>(n>=5?2:1), /* nemici già dentro quando si comincia: gli altri arrivano, uno alla volta e annunciati */
  /* persone: ogni domanda costa un'azione e si fa una volta. dopo = numero della domanda che la sblocca.
     fa: indica (segna un pezzo) | indizio (+1 indizio al gruppo) | calma (+Eco a chi chiede) | cura (+Vita a chi chiede). peso = chi ascolta affronta una paura; allarme = rumore */
  persone:[
   {id:'maestra',forma:'sedia',x:4,y:8,nome:'La Maestra',chi:'Ysolde, legata alla sedia. Ha gli occhi aperti.',domande:[
    {n:'Dove sono i perni?',d:'segna un posto sulla mappa',fa:'indica',testo:'Ysolde muove appena il mento. «Li hanno tolti loro, i perni. Uno l\'ho sentito cadere.» Poi indica: {dove}.',finito:'Ysolde vi guarda le mani. «Li avete già tutti.»'},
    {n:'Chi cammina qui sotto?',d:'+1 indizio',fa:'indizio',testo:'«Non guardateli in faccia quando finisce il giro. Quando si fermano, vi cercano gli occhi.»'},
    {n:'Che cosa ti hanno fatto?',d:'+1 indizio, ma fa paura',dopo:1,fa:'indizio',peso:1,testo:'Ysolde lo racconta senza cambiare voce. A metà vi accorgete che sta contando.'}]},
   {id:'copista',forma:'copista',x:9,y:0,nome:'Il copista',chi:'Un uomo piccolo sotto lo scaffale. Scrive su un registro senza guardare la mano.',domande:[
    {n:'Che cosa scrivi?',d:'+1 indizio',fa:'indizio',testo:'«Quello che fate. Adesso state chiedendo.» Gira il registro verso di voi: è vero, e la riga dopo c\'è già.'},
    {n:'Hai visto un perno?',d:'segna un posto, allarme +1',allarme:1,fa:'indica',testo:'Ride, troppo forte. «L\'ho messo in inventario.» Poi legge ad alta voce: {dove}.',finito:'«Risultano tutti consegnati a voi.»'},
    {n:'Leggi la riga che parla di me',d:'+1 indizio, ma fa paura',dopo:0,fa:'indizio',peso:2,testo:'La legge. È la prima cosa che avete pensato stamattina.'}]},
   {id:'lavandaia',forma:'lavandaia',x:9,y:9,nome:'La lavandaia',chi:'Una donna anziana strizza un panno asciutto.',domande:[
    {n:'Stai bene?',d:'ti calma: +Eco',fa:'calma',testo:'«Meglio di te.» Ti prende le mani e le lava, un dito alla volta. L\'acqua è tiepida.'},
    {n:'Fasciami, per favore',d:'+Vita a chi chiede',fa:'cura',testo:'Strappa il panno in tre strisce uguali. Stringe forte, senza chiedere scusa.'},
    {n:'Di chi sono questi grembiuli?',d:'+1 indizio, ma fa paura',dopo:0,fa:'indizio',peso:1,testo:'«Di quelli che scendono.» Conta sulle dita, poi conta voi.'}]}],
  /* paure ferme: a fine giro chi è entro 3 caselle nella stessa stanza le affronta. Coprirle costa un'azione e salva tutti */
  paure:[
   {id:'appeso',forma:'appeso',x:9,y:5,peso:1,nome:'Quello che è appeso',cosa:'quello che è appeso',gesto:'Voltalo verso il muro',copri:'gli gira la testa verso il muro. Adesso sembra solo un cappotto.'},
   {id:'specchio',forma:'specchio',x:9,y:7,peso:2,nome:'Lo specchio sopra lo scolo',cosa:'lo specchio, che è in ritardo',gesto:'Copri lo specchio',copri:'gli butta sopra un grembiule. Sotto la stoffa, il riflesso ci mette un attimo a fermarsi.'}],
  meta:{id:'grata',forma:'grata',celle:[{x:12,y:0},{x:13,y:0}],nome:'La grata',comando:'Mettete un perno nella grata',messo:'{eroe} batte il perno al suo posto:',senza:'La grata non sta su: mancano i perni. Cercateli nelle altre stanze.'},
  pezzo:{uno:'perno',tutti:'perni',avete:'Avete i perni: portateli alla grata'},
  spia:{uno:'Nel condotto ne contate {n}.',zero:'Nel condotto non si muove niente.'},
  punti:[
   {id:'sacchi',forma:'sacchi',x:0,y:0,nome:'I sacchi',ab:'indagare',cd:12,perno:'Il perno è cucito in fondo a un sacco, tra le pietre che dovevano farlo affondare.',altro:{t:'Nel sacco ci sono bende pulite.',fa:'cura'}},
   {id:'ganciera',forma:'ganciera',x:3,y:0,nome:'La rastrelliera',ab:'atletica',cd:12,perno:'Uno dei ganci non è un gancio: è il perno, piegato a forza nel legno.',altro:{t:'Dietro la rastrelliera c\'è una fessura. Da lì si vede il condotto.',fa:'spia'}},
   {id:'registri',forma:'registri',x:6,y:0,celle:[{x:6,y:0},{x:7,y:0}],nome:'I registri',ab:'storia',cd:12,perno:'L\'ultimo registro è troppo pesante. Tra le pagine hanno scavato il posto per il perno.',altro:{t:'Una pagina non parla di voi, né di nessuno che conoscete. Leggerla vi fa bene.',fa:'calma'}},
   {id:'argano_rotto',forma:'cassa',x:3,y:5,nome:'La cassa dei ferri',ab:'rapidita_mano',cd:12,perno:'Sotto le tenaglie, avvolto in uno straccio, c\'è il perno.',altro:{t:'Tenaglie, chiodi, e in fondo un vasetto ancora sigillato.',fa:'cura'}},
   {id:'vasca',forma:'vasca',x:7,y:8,nome:'La vasca',ab:'percezione',cd:12,perno:'Il braccio entra fino alla spalla. Sul fondo, tra le monete, le dita trovano il perno.',altro:{t:'Sul fondo non c\'è niente. L\'acqua però è pulita, e fredda.',fa:'calma'}},
   {id:'armadio',forma:'armadio',x:8,y:9,nome:'L\'armadio dei grembiuli',ab:'percezione',cd:12,perno:'Nella tasca dell\'ultimo grembiule c\'è il perno. Il grembiule è ancora umido.',altro:{t:'I grembiuli sono sei. I ganci sono sette. Dal condotto arriva un passo.',fa:'spia'}}],
  /* scelte sulla mappa: due vie, ognuna con il suo prezzo. Il segno torna nel racconto (js/content/conseguenze_v2.js) */
  scelte:[
   {id:'uomo',forma:'uomo',x:2,y:0,nome:'Il sacco che respira',testo:'Dentro c\'è un uomo vivo, cucito fino al collo.',vie:[
    {n:'Tagliate la cucitura',d:'sa qualcosa, ma tossisce: allarme +1',allarme:1,fa:'indica',segno:'c02_sacco_aperto',testo:'Tossisce così forte che i ganci del corridoio rispondono. Poi indica: «Uno lo hanno nascosto lì.» E sparisce su per la scala.'},
    {n:'Richiudete il sacco',d:'nessun rumore, ma perdi 4 di Eco',san:4,segno:'c02_sacco_chiuso',testo:'Lui capisce prima di voi. Smette di respirare forte, per farvi un favore.'}]}],
  /* cose da trovare (js/content/roba_v2.js): alcune a terra, altre nei punti dove non c'è un pezzo. Una per ogni partita, prese a caso */
  roba:['sali','olio','mannaia','grembiule','moneta','lente','olio','sali'],
  /* passaggio segreto: si scopre esaminando «punto», qualunque cosa ci sia dentro. a e b sono le due bocche, su caselle libere */
  varco:{punto:'ganciera',a:{x:3,y:1},b:{x:11,y:2},nome:'La fessura',comando:'Infilati nella fessura',chi:'Una fessura nel muro, larga quanto una spalla. Porta dall\'altra parte.',
   trovato:'Dietro la rastrelliera il muro è finto: una fessura sbuca dritta nel condotto.',passa:'{eroe} si infila di fianco, trattiene il fiato, e sbuca dall\'altra parte.'},
  /* rompicapo (regole js/dnd5e/enigmi5e.js, testi js/content/enigmi_v2.js). Ogni partita ne pesca uno per posto da «tipi». Un'azione dà alcune mosse, e il lavoro resta.
     Non sono mai obbligatori: con «porta» tengono chiusa una porta, ma alla meta si deve arrivare anche da un'altra strada */
  enigmi:[
   {id:'scolo',forma:'scolo',x:6,y:9,nome:'Lo scolo del lavatoio',tipi:['tubi','ampolle'],ab:'percezione',liv:1,premio:{indizi:2,allarme:-2},dice:'2 indizi, allarme −2',vinto:'L\'acqua scura se ne va tutta insieme. Il rumore copre i vostri passi, e sul fondo restano due cose da leggere. Due indizi in più, e l\'allarme scende di 2.'},
   {id:'banco',forma:'banco',x:5,y:0,nome:'Il banco dell\'archivista',tipi:['combinazione','scrigno','bilancia','mosaico','lampade'],ab:'storia',liv:1,premio:{indizi:2},dice:'2 indizi',vinto:'Il cassetto si apre da solo. Dentro ci sono due pagine strappate dal registro, e parlano di qui sotto. Due indizi in più.'},
   {id:'chiusa',porta:'1',x:10,y:2,nome:'La porta senza maniglia',tipi:['catenaccio','ingranaggi','anelli'],ab:'rapidita_mano',liv:1,premio:{apre:true},dice:'apre la via breve per il condotto',vinto:'La serratura cede con un rumore piccolo. La porta si apre sul condotto.'}],
  sapute:[{segno:'c02_inosservati',indizi:2,testo:'Seduti tra i sacchi avete ascoltato i passi: due indizi in più.'}],
  /* come è andata: il primo che vale lascia il suo segno */
  andata:[{sotto:6,segno:'c02_in_silenzio'},{sopra:10,segno:'c02_tutti_svegli'}],
  /* il luogo reagisce quando l'allarme arriva a «a» */
  eventi:[
   {a:5,fa:'arrivo',prima:'qualcuno sale dalla botola',testo:'La botola del corridoio si solleva e qualcuno sale.'},
   {a:7,fa:'buio',prima:'le lampade si spengono',testo:'Le lampade si spengono tutte insieme, poi tornano. Chi era lontano dagli altri ha sentito una mano.'},
   {a:10,fa:'arrivo',prima:'qualcuno sale dalla botola',testo:'La botola si solleva ancora.'},
   {a:13,fa:'buio',prima:'le lampade si spengono',testo:'Il buio torna, e stavolta conta fino a tre.'},
   {a:16,fa:'assalto',prima:'si aprono tutte le porte',testo:'Le porte si aprono tutte insieme, da sole.'},
   {a:23,fa:'arrivo',prima:'qualcuno sale dalla botola',testo:'La botola non fa più in tempo a richiudersi.'},
   {a:36,fa:'perso',prima:'il condotto si svuota, e per voi è finita',testo:'Dal condotto salgono tutti insieme. Vi trovate sulla scala senza ricordare chi ha gridato di correre.'}],
  /* dove si riempie un secchio */
  acqua:[{x:7,y:8}],
  /* quando tocca al Baratro, un mostro può fare altro che attaccare. peso: quanto spesso (attaccare vale 5) */
  umori:[
   {id:'attacca',peso:5},
   {id:'avvicina',peso:2,parola:'si avvicina',testo:'{m} si avvicina e si ferma. Aspetta che alziate gli occhi.'},
   {id:'fissa',peso:1,parola:'vi guarda',testo:'{m} non si muove. Vi guarda, uno alla volta.'},
   {id:'sfonda',peso:1,parola:'la porta',testo:'{m} non cerca voi: va alla porta.'},
   {id:'spegne',peso:1,parola:'buio',testo:'{m} chiude la mano sulla lampada. Si sente friggere, poi non si vede più niente.'},
   {id:'chiama',peso:1,parola:'allarme +1',testo:'{m} batte tre volte sul muro. Da sotto rispondono.'},
   {id:'beve',peso:2,parola:'si richiude',testo:'{m} si infila le dita nel taglio e lo richiude.'}],
  /* chi cerca un mostro: lo si dice a tutti all'inizio del giro, e il nome cambia mentre vi muovete. peso: quanto spesso */
  voglie:[
   {id:'vicino',peso:3,n:'chi gli è più vicino'},
   {id:'ferito',peso:2,n:'chi ha perso più Vita'},
   {id:'eco',peso:2,n:'chi ha meno Eco'},
   {id:'luce',peso:2,n:'chi porta una luce'},
   {id:'solo',peso:2,n:'chi è più lontano dagli altri'},
   {id:'carico',peso:1,n:'chi porta più cose'}],
  /* tra un allarme e l'altro il luogo prepara qualcosa di piccolo: si annuncia un giro prima (prima), succede a fine giro. da = in quanti bisogna essere */
  segnali:[
   {id:'ganci',fa:'ganci',stanza:'c',danno:[1,4,1],cd:12,prima:'i ganci falciano il corridoio',testo:'I ganci del corridoio partono tutti insieme.'},
   {id:'acqua',fa:'paura',stanza:'g',peso:1,cosa:'il volto sotto l\'acqua',prima:'qualcosa sale a galla nel lavatoio',testo:'L\'acqua della vasca si alza, piano, nella forma di un viso.'},
   {id:'riga',fa:'riga',stanza:'e',peso:1,cosa:'la riga che si scrive da sola',prima:'sui registri compare una riga nuova: chi è lì la legge',testo:'Sui registri la penna si muove da sola.'},
   {id:'voce',fa:'voce',peso:1,da:2,cosa:'la voce che lo chiama',prima:'una voce chiama chi è solo',testo:'Una voce chiama per nome chi è rimasto solo.'},
   {id:'olio',fa:'fuoco',stanza:'d',prima:'una lampada sta per cadere sui sacchi',testo:'La lampada si stacca. I sacchi prendono fuoco come se aspettassero.'},
   {id:'carta',fa:'fuoco',stanza:'e',prima:'nella stanza dei registri si sente odore di bruciato',testo:'Un registro si accende da solo, dalla riga che parla di voi.'},
   {id:'colpo',fa:'chiude',prima:'una porta sta per chiudersi',testo:'Una porta sbatte, senza vento.'},
   {id:'niente',fa:'niente',prima:'tutto tace',testo:'Per un momento non si muove niente. Contate i respiri: ce n\'è uno in più.'}],
  vinto:'La grata scende di colpo e i perni tengono. Sotto, qualcosa spinge una volta sola. Poi se ne va.'}
};
/* La stessa cantina, aperta dalla storia senza passare dall'illustrazione: quello che si sceglieva nella scena si sceglie al tavolo.
   È un luogo a parte: chi ha salvato a metà nella cantina vecchia, o nella scena, la ritrova com'era */
LUOGHI.c02_sotto={...LUOGHI.cantina_ferri,
 pianta:LUOGHI.cantina_ferri.pianta.map((r,y)=>y===7?'A'+r.slice(1):r),
 scelte:[{id:'tavolo',forma:'scrivania',x:0,y:7,nome:'Il tavolo degli strumenti',testo:'Un martelletto da calzolaio, tenaglie lunghe, e un registro: una colonna di domande scritta fitta, una di risposte quasi vuota. Ysolde vi guarda guardarlo.',vie:[
   {n:'Chiedetele cosa vuole che facciate',d:'+10 XP',segno:'c02_maestra_ascoltata',xp:10,parola:'chiede',testo:'«Che non mi lasciate qui.» Poi: «Anzi. Lasciatemi. Prendete quello che vi darò dopo.»'},
   {n:'Leggete il registro dell\'interrogatorio',d:'+15 XP',prova:{ab:'indagare',cd:12},segno:'c02_ferri_r1',xp:15,parola:'legge',testo:'Le domande sono sempre le stesse: dove vanno i nomi, chi li brucia, chi li compra. Le risposte sono sempre: non lo so.',ko:{san:1,testo:'Le righe si accavallano. Leggete troppo e capite poco.'}},
   {n:'Fate cessare la sua pena con una lama',d:'nessuno ve lo ha chiesto',segno:'c02_maestra_pietosa',parola:'alza la lama',testo:'Lei vi guarda un istante, poi socchiude gli occhi. «No. Non ancora. Prima il libro.»'},
   {n:'Fingetevi sacchi tra i sacchi',d:'+1 indizio, allarme −2, se reggete',prova:{ab:'intrattenere',cd:11},fa:'indizio',allarme:-2,segno:'c02_inosservati',parola:'si finge un sacco',testo:'Vi sedete contro il muro, curvi, con i mantelli sulla testa. Qualcuno passa, vi conta, ne solleva uno per provare il peso. Poi lo posa. Adesso sapete che passo ha.',ko:{allarme:1,testo:'Uno dei sacchi starnutisce. Gli altri, quelli veri, si voltano.'}},
   {n:'Strappa la pagina con i vostri nomi',d:'solo un archivista sa dove guardare',solo:{background:'archivista'},segno:'id_arch_pagina',xp:20,parola:'strappa',testo:'Ultima colonna, in fondo, «da sentire». Ci siete tutti. La pagina viene via senza rumore, come vengono via le pagine a chi lo ha fatto di mestiere.'}]},...LUOGHI.cantina_ferri.scelte]};
/* i luoghi degli altri capitoli stanno nei file del loro atto */
const ATTI=(typeof module!=='undefined'?[require('./esplora_v2_atto1.js'),require('./esplora_v2_atto1b.js'),require('./esplora_v2_atto1c.js'),require('./esplora_v2_atto1d.js'),require('./esplora_v2_atto2.js')]:[root.SQ_ESPLORA_V2_ATTO1,root.SQ_ESPLORA_V2_ATTO1B,root.SQ_ESPLORA_V2_ATTO1C,root.SQ_ESPLORA_V2_ATTO1D,root.SQ_ESPLORA_V2_ATTO2]).filter(Boolean),STORIA=Object.assign({c02_ferri:{luogo:'c02_sotto',scontro:['sodd'],vai:'c02_diario',copre:['c02_ferri']}},...ATTI.map(a=>a.STORIA));
for(const a of ATTI)Object.assign(LUOGHI,a.LUOGHI);
/* le scene che aprono un luogo invece di mostrarsi (js/campagna.js, vaiA) */
const conStanze=scene=>scene.map(sc=>STORIA[sc.id]?{...sc,dentro:STORIA[sc.id]}:sc);
/* tutti i segni che un luogo può lasciare */
const segni=()=>Object.values(LUOGHI).flatMap(L=>[...(L.scelte||[]).flatMap(s=>s.vie.flatMap(v=>[v.segno,v.ko&&v.ko.segno])),...(L.punti||[]).map(p=>p.segno),...(L.rito?[L.rito.fermo,L.rito.compiuto,L.rito.fatto].map(x=>x&&x.segno):[]),...(L.andata||[]).map(a=>a.segno)]).filter(Boolean);
const SQ_ESPLORA_V2={LUOGHI,STORIA,conStanze,segni};
if(typeof module!=='undefined')module.exports=SQ_ESPLORA_V2;else root.SQ_ESPLORA_V2=SQ_ESPLORA_V2;
})(typeof globalThis!=='undefined'?globalThis:this);
