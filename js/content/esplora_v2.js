/* Il Baratro v2 — luoghi a stanze (regole: js/dnd5e/esplora5e.js).
   pianta: una riga per fila di caselle. Lettera minuscola = pavimento di quella stanza, maiuscola = lo stesso posto ma occupato (mobile o punto),
   «#» = muro, cifra = porta. Ogni stanza deve avere almeno una porta, e i punti stanno su una maiuscola.
   punti: «perno» è il testo se lì c'è un perno, «altro» se non c'è. Un luogo nuovo si aggiunge qui, poi si mette in ritmo_v2.js. */
(function(root){
const LUOGHI={
 cantina_ferri:{
  nome:'Sotto la cella',
  pianta:[
   'DdDD#eEEee#fFFf',
   'dddd#eeeee#ffff',
   'dddd#eeeee1fffF',
   '#2####3####ffff',
   'cccccccccc#ffff',
   'cccCcccccc#Ffff',
   '##4####5###ffff',
   'aaaaa#gggg#ffff',
   'aaaaA#gGgg6ffff',
   'aAaaa#ggGg#Ffff'],
  partenza:'a',
  stanze:{
   a:{nome:'La cella',dietro:''},
   c:{nome:'Il corridoio dei ganci',dietro:'Catene che oscillano piano. Non c\'è vento.',entra:'Il corridoio è basso. I ganci dondolano come se qualcuno fosse appena passato.'},
   d:{nome:'Il deposito dei sacchi',dietro:'Tela che striscia sulla pietra.',entra:'I sacchi sono impilati fino al soffitto. Uno respira, ed è troppo piccolo per essere un sacco.'},
   e:{nome:'La stanza dei registri',dietro:'Odore di inchiostro e di cenere bagnata.',entra:'Scaffali di registri, tutti con la stessa scrittura. L\'inchiostro dell\'ultima pagina è ancora lucido.'},
   g:{nome:'Il lavatoio',dietro:'Una goccia. Poi un\'altra, più vicina.',entra:'La vasca di pietra è piena fino all\'orlo di acqua scura. Il pavimento è in pendenza verso lo scolo.'},
   f:{nome:'Il condotto',dietro:'Qualcosa di pesante sale un gradino alla volta.',entra:'In fondo si apre il condotto. La grata che lo chiudeva pende da un lato: ecco da dove salgono.'}},
  /* dove aspettano i nemici, nell'ordine in cui si aggiungono */
  tane:['d','f','f','e','f','g','f'],
  botola:{x:8,y:4,nome:'la botola del corridoio'},
  guida:{id:'maestra',forma:'sedia',x:4,y:8,nome:'La Maestra',comando:'Chiedete alla Maestra',breve:'sa dove sono i perni',
   testo:'Ysolde muove appena il mento. «Li hanno tolti loro, i perni. Li ho sentiti cadere.» Poi indica: {dove}.',finito:'Ysolde vi guarda le mani. «Li avete già tutti.»'},
  meta:{id:'grata',forma:'grata',celle:[{x:12,y:0},{x:13,y:0}],nome:'La grata',comando:'Mettete un perno nella grata',messo:'{eroe} batte il perno al suo posto:',senza:'La grata non sta su: mancano i perni. Cercateli nelle altre stanze.'},
  pezzo:{uno:'perno',tutti:'perni',avete:'Avete i perni: portateli alla grata'},
  spia:{uno:'Nel condotto ne contate {n}.',zero:'Nel condotto non si muove niente.'},
  punti:[
   {id:'sacchi',forma:'sacchi',x:0,y:0,nome:'I sacchi',ab:'indagare',cd:12,perno:'Il perno è cucito in fondo a un sacco, tra le pietre che dovevano farlo affondare.',altro:{t:'Nel sacco ci sono bende pulite e un vasetto di unguento.',fa:'cura'}},
   {id:'ganciera',forma:'ganciera',x:3,y:0,nome:'La rastrelliera',ab:'atletica',cd:12,perno:'Uno dei ganci non è un gancio: è il perno, piegato a forza nel legno.',altro:{t:'Dietro la rastrelliera c\'è una fessura. Da lì si vede il condotto.',fa:'spia'}},
   {id:'registri',forma:'registri',x:6,y:0,celle:[{x:6,y:0},{x:7,y:0}],nome:'I registri',ab:'storia',cd:12,perno:'L\'ultimo registro è troppo pesante. Tra le pagine hanno scavato il posto per il perno.',altro:{t:'Una pagina non parla di voi, né di nessuno che conoscete. Leggerla vi fa bene.',fa:'calma'}},
   {id:'argano_rotto',forma:'cassa',x:3,y:5,nome:'La cassa dei ferri',ab:'rapidita_mano',cd:12,perno:'Sotto le tenaglie, avvolto in uno straccio, c\'è il perno.',altro:{t:'Tenaglie, chiodi, e in fondo una fiaschetta di unguento ancora sigillata.',fa:'cura'}},
   {id:'vasca',forma:'vasca',x:7,y:8,nome:'La vasca',ab:'percezione',cd:12,perno:'Il braccio entra fino alla spalla. Sul fondo, tra le monete, le dita trovano il perno.',altro:{t:'Sul fondo non c\'è niente. L\'acqua però è pulita, e fredda.',fa:'calma'}},
   {id:'armadio',forma:'armadio',x:8,y:9,nome:'L\'armadio dei grembiuli',ab:'percezione',cd:12,perno:'Nella tasca dell\'ultimo grembiule c\'è il perno. Il grembiule è ancora umido.',altro:{t:'I grembiuli sono sei. I ganci sono sette. Dal condotto arriva un passo.',fa:'spia'}}],
  /* scelte sulla mappa: due vie, ognuna con il suo prezzo. Il segno torna nel racconto (js/content/conseguenze_v2.js) */
  scelte:[
   {id:'uomo',forma:'uomo',x:2,y:0,nome:'Il sacco che respira',testo:'Dentro c\'è un uomo vivo, cucito fino al collo.',vie:[
    {n:'Tagliate la cucitura',d:'sa qualcosa, ma tossisce: allarme +1',allarme:1,fa:'indica',segno:'c02_sacco_aperto',testo:'Tossisce così forte che i ganci del corridoio rispondono. Poi indica: «Uno lo hanno nascosto lì.» E sparisce su per la scala.'},
    {n:'Richiudete il sacco',d:'nessun rumore, Sanità −2',san:2,segno:'c02_sacco_chiuso',testo:'Lui capisce prima di voi. Smette di respirare forte, per farvi un favore.'}]}],
  /* come è andata: il primo che vale lascia il suo segno */
  andata:[{sotto:6,segno:'c02_in_silenzio'},{sopra:10,segno:'c02_tutti_svegli'}],
  /* il luogo reagisce quando l'allarme arriva a «a» */
  eventi:[
   {a:4,fa:'arrivo',prima:'qualcuno sale dalla botola',testo:'La botola del corridoio si solleva e qualcuno sale.'},
   {a:7,fa:'buio',prima:'le lampade si spengono',testo:'Le lampade si spengono tutte insieme, poi tornano. Chi era lontano dagli altri ha sentito una mano.'},
   {a:10,fa:'arrivo',prima:'qualcuno sale dalla botola',testo:'La botola si solleva ancora.'},
   {a:13,fa:'buio',prima:'le lampade si spengono',testo:'Il buio torna, e stavolta conta fino a tre.'},
   {a:16,fa:'assalto',prima:'si aprono tutte le porte',testo:'Le porte si aprono tutte insieme, da sole.'}],
  vinto:'La grata scende di colpo e i perni tengono. Sotto, qualcosa spinge una volta sola. Poi se ne va.'}
};
/* tutti i segni che un luogo può lasciare */
const segni=()=>Object.values(LUOGHI).flatMap(L=>[...(L.scelte||[]).flatMap(s=>s.vie.map(v=>v.segno)),...(L.andata||[]).map(a=>a.segno)]);
const SQ_ESPLORA_V2={LUOGHI,segni};
if(typeof module!=='undefined')module.exports=SQ_ESPLORA_V2;else root.SQ_ESPLORA_V2=SQ_ESPLORA_V2;
})(typeof globalThis!=='undefined'?globalThis:this);
