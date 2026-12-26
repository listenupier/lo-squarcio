/* Il Baratro v2 — luoghi da frugare (js/luogo5e.js, js/luogo.js): punti, testi, premi.
   x,y = centesimi del disegno della scena; piede = dove sta in piedi chi cerca lì.
   calma: prova di abilità; fretta: riesce sempre ma fa rumore. da = che cosa si trova:
   indizio 'primo' | 'ultimo' | 'falso' (con {segno}: il segno estratto per questa partita), oppure premio.
   Testi: chi cerca è {eroe}; mai dire se è uomo o donna. */
(function(root){
'use strict';
const LUOGHI={
 c01_cantine:{
  scelta:'Vi avvicinate alla cassa',
  aiuto:'Muovi la lanterna con il dito. Quello che brilla si può frugare.',
  minaccia:{nome:'Sopra le travi',fig:'scontro/harkul-retro',x:60,stati:['Tutto tace.','Un gancio dondola.','Qualcosa cambia trave.','È sopra di voi. Ascolta.']},
  segni:{candela:'la Candela',uncino:'l\'Uncino',goccia:'la Goccia',occhio:'l\'Occhio'},
  cassa:{x:72.4,y:52,piede:{x:65,y:71},nome:'La cassa',testo:'Quattro segni premuti nella cera nera. Tre vanno toccati, nell\'ordine giusto. Uno è lì per chi sbaglia.',
   giusto:'La cera si apre da sola, come una bocca che ha finito di parlare. Il canto resta, ma adesso ubbidisce a voi.',
   sbagliato:'La nota si spezza in un grido corto. {eroe} sente il proprio nome, pronunciato male.'},
  punti:[
   {id:'ganci',x:41.3,y:21,piede:{x:39,y:80},nome:'I ganci in fila',testo:'Su ogni gancio c\'è una data. L\'ultimo è ancora sporco di cera.',
    calma:{t:'Leggete le date una per una',abilita:'indagare',cd:12},fretta:{t:'Staccate il gancio e guardatelo alla luce'},
    da:{indizio:'primo',testo:'Sull\'ultimo gancio la cera è fresca e ha la forma del segno: {segno}. Chi ha chiuso la cassa ha cominciato da lì.'}},
   {id:'pilastro',x:41.5,y:58,piede:{x:48.5,y:73},nome:'Graffi sul pilastro',testo:'Qualcuno ha inciso la pietra all\'altezza degli occhi, più volte, sempre uguale.',
    calma:{t:'Seguite i graffi con le dita',abilita:'storia',cd:11},fretta:{t:'Grattate via la calce con una lama'},
    da:{indizio:'ultimo',testo:'Tre tacche, e accanto alla terza un segno: {segno}. Sotto, una riga netta. Dopo quello non si tocca più niente.'}},
   {id:'nicchia',x:51.3,y:52,piede:{x:55,y:67},nome:'Qualcuno respira',testo:'In fondo all\'arco, dietro i sacchi, c\'è un uomo rannicchiato. Ha le mani legate e una giacca da cantiniere. Questo l\'ombra ce l\'ha.',
    calma:{t:'Parlategli piano',abilita:'persuasione',cd:11},fretta:{t:'Tiratelo fuori di lì'},
    da:{indizio:'falso',segno:'c01_cantiniere_libero',testo:'«Li ho visti chiuderla», sussurra. «{Segno} non toccatelo. Lo mettono per i ladri.» Poi striscia verso lo scolo, e sparisce.'}},
   {id:'travi',x:63,y:24,piede:{x:60,y:84},nome:'Due punti lucidi',testo:'Lassù, dove la trave finisce, due punti riflettono la vostra luce. Non si muovono mai insieme.',
    calma:{t:'Coprite la lanterna e aspettate',abilita:'percezione',cd:12},fretta:{t:'Alzate la lanterna di colpo'},
    da:{segno:'c01_travi_viste',testo:'Si muove di gancio in gancio, e lascia sempre scoperta la spalla sinistra. Se scende, sapete dove colpire.'}},
   {id:'muro',x:28.5,y:58,piede:{x:24,y:74},nome:'Una pietra smossa',testo:'Una pietra sporge di un dito dal muro. La calce intorno è più chiara.',
    calma:{t:'Sfilatela senza farla cadere',abilita:'atletica',cd:11},fretta:{t:'Fatela saltare con un calcio'},
    da:{oggetto:'caso',testo:'Dietro la pietra c\'è un involto di tela cerata. Qualcuno contava di tornare a prenderlo.'}},
   {id:'scolo',x:55.5,y:77,piede:{x:63,y:88},nome:'Lo scolo',testo:'Il sangue vecchio corre tutto verso la stessa fessura. In fondo, qualcosa brilla.',
    calma:{t:'Infilate due dita tra le pietre',abilita:'rapidita_mano',cd:11},fretta:{t:'Sollevate la lastra'},
    da:{lumite:12,tutti:1,testo:'Schegge di lumite, lavate giù con l\'acqua. Nessuno le ha contate. Dodici a testa.'}},
   {id:'arcata',x:92,y:45,piede:{x:88,y:82},segreto:true,nome:'Una fessura nell\'arcata',testo:'La luce ci entra e non torna indietro. Gli altri ci passano davanti senza vederla.',
    calma:{t:'Infilate la mano, piano',abilita:'intuizione',cd:11},fretta:{t:'Allargatela con un ferro'},
    da:{lumite:30,testo:'Una borsa con un cartellino: «per chi guarda». Trenta di lumite, e nessuno ti ha visto. Dirlo o no, tocca a te.'}}],
  fine:{
   aperta:{segno:'c01_sigilli',xp:25,testo:'I tre segni sono spenti e la cassa è vostra. Sopra le travi il passo si è fermato: aspetta il canto, e il canto lo tenete voi.'},
   forzata:{eco:1,testo:'Non sapete l\'ordine, e la cera va rotta con le mani. Il canto entra dalle dita. Sopra di voi il passo ricomincia, più svelto.'},
   scoperti:{segno:'c01_svegliato',eco:1,testo:'Un gancio cade, poi un altro. Quello che stava sulle travi è sceso di metà strada e adesso sa dove siete. La cera della cassa si è crepata da sola, per lo spavento.'}},
  /* aggiunte alla storia: la cassa aperta bene toglie lo scontro, le scoperte tornano più avanti */
  poi:{
   scelte:[{scena:'c01_cassa',t:'Fatela tacere con i tre segni, al contrario',req:{segno:'c01_sigilli'},prova:null,
    ok:{testo:'Ultimo, secondo, primo. La nota scende e si spegne a metà di un nome. Sopra di voi il passo gira in tondo, non trova più niente da seguire, e si allontana. Nessuno ha dovuto alzare un\'arma.',xp:20,segno:'c01_cassa_aperta',vai:'c01_risalita',evita:true}}],
   pesi:[{scene:['c01_cassa','c01_travi'],se:{segno:'c01_travi_viste'},vita:.8,testo:'Sapete che lascia scoperta la spalla sinistra.'},
    {scene:['c01_cassa','c01_travi'],se:{segno:'c01_svegliato'},vita:1.15,testo:'Vi ha sentiti frugare: è già sveglio.'}],
   testi:[{scena:'c05_prigione',req:{segno:'c01_cantiniere_libero'},testo:'Vi riconosce prima lui. «Voi. Lo scolo.» Muove appena le mani legate. «Ero fuori. Sono tornato giù per gli altri.»'}]}
 }
};
/* i giochi di squadra (giochi_v2.js) entrano nella storia dalla stessa porta */
const GIO=typeof module!=='undefined'?require('./giochi_v2.js'):root.SQ_GIOCHI_V2;
const GIOCHI=GIO?GIO.GIOCHI:{},TUTTI=[...Object.values(LUOGHI),...Object.values(GIOCHI)];
/* scelte in più nelle scene dopo; «evita» = stessa esperienza dello scontro che si salta */
function conLuoghi(scene){
 const agg=TUTTI.flatMap(l=>l.poi?.scelte||[]);
 return scene.map(sc=>{const l=LUOGHI[sc.id],g=GIOCHI[sc.id],a=agg.filter(x=>x.scena===sc.id);if(!l&&!g&&!a.length)return sc;
  const con=(sc.scelte||[]).map(o=>o.ok).find(e=>e&&e.scontro);
  return{...sc,...(l?{luogo:sc.id}:{}),...(g?{gioco:sc.id}:{}),scelte:[...sc.scelte,...a.map(({scena,ok,...o})=>{const{evita,...e}=ok;
   return{...o,vai:e.vai,ok:{...e,...(evita&&con?{evitato:{scontro:con.scontro.slice(),...(con.variante?{variante:{...con.variante}}:{})}}:{})}}})]}});
}
const poi=k=>TUTTI.flatMap(l=>(l.poi||{})[k]||[]);
/* segni che nascono frugando, non da una scelta scritta: servono al canone e al controllo dei contenuti */
const segni=()=>Object.values(LUOGHI).flatMap(l=>[...l.punti.map(p=>p.da.segno),...Object.values(l.fine).map(f=>f.segno)]).concat(GIO?GIO.segni():[]).filter(Boolean);
const API={LUOGHI,conLuoghi,poi,segni};
if(typeof module!=='undefined')module.exports=API;else root.SQ_LUOGHI_V2=API;
})(typeof globalThis!=='undefined'?globalThis:this);
