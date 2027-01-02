/* Il Baratro v2 — campagna selezionabile (anteprima).
   Con ?campagna=v2 nell'indirizzo il gioco usa i 24 capitoli del vault v2 (js/content/vault_v2_storia.js)
   al posto delle vecchie storie 1-3. Senza parametro non cambia nulla.
   I salvataggi v2 stanno in uno spazio separato (prefisso "v2_" in ui.js): quelli vecchi restano intatti.
   Va caricato dopo storia1-3, vault_storia.js e vault_v2_storia.js, prima di campagna.js. */
(function(root){
const node=typeof module!=='undefined';
/* Uno scontro per capitolo, sulle uscite della scena CHIAVE 2: un nemico comune dello strato nel primo capitolo,
   il capo dello strato nel secondo; C23 Tsathoggua, C24 Nyarlathotep. Quanti nemici in campo lo decide il motore. */
function nemiciCapitolo(c,i,strato,NV){
 if(!NV)return null;
 if(c.id==='c23')return NV.scheda('tsathoggua')?['tsathoggua']:null;
 if(c.id==='c24')return NV.scheda('nyarlathotep')?['nyarlathotep']:null;
 if(i%2===1){const k=NV.capo(strato);return k?[k.id]:null}
 const l=NV.comuni(strato);return l.length?[l[Math.floor(i/2)%l.length].id]:null;
}
const SOSTA_CITTA=['c01','c09','c17'];
const TOGLIE_STIGMA=['c11_sangue_preso'];
/* Ritmo (js/content/ritmo_v2.js): scontro breve sulla prima scena chiave e una missione facoltativa per atto. */
const vaiDi=(o,e)=>(e&&e.vai)||o.vai;
function conRitmo(V,capitoli,scene,NV,R){
 if(!R||!NV)return scene;
 const caps=V.capitoli||[],breve={};
 if((R.SCONTRI_PER_CAPITOLO||1)>=2)caps.forEach((c,i)=>{
  if((R.SENZA_BREVE||[]).includes(c.id))return;
  const k=(c.chiave||[])[0],k2=(c.chiave||[])[1];if(!k||(k2&&k2.scena===k.scena))return;
  const l=NV.comuni(capitoli[i].strato);if(!l.length)return;
  const v=(R.OBIETTIVI||{})[c.id]||R.VARIANTI_BREVI[i%R.VARIANTI_BREVI.length];
  breve[k.scena]={ids:[l[(i+1)%l.length].id],variante:{...v}}});
 let out=scene.map(sc=>{const b=breve[sc.id];if(!b)return sc;
  const fx=e=>e&&typeof e==='object'?{...e,scontro:b.ids.slice(),variante:{...b.variante}}:e;
  return{...sc,scelte:(sc.scelte||[]).map(o=>({...o,ok:fx(o.ok),ko:fx(o.ko)}))}});
 for(const m of R.MISSIONI||[]){
  const ci=caps.findIndex(c=>c.id===m.cap);const k=ci>=0&&(caps[ci].chiave||[])[0];
  const host=k&&out.find(s=>s.id===k.scena);if(!host||!(host.scelte||[]).length)continue;
  const dest=vaiDi(host.scelte[0],host.scelte[0].ok);
  /* solo se tutte le uscite portano allo stesso posto: la missione si infila lì in mezzo */
  if(!host.scelte.every(o=>[o.ok,o.ko].every(e=>!e||vaiDi(o,e)===dest)))continue;
  const l=NV.comuni(capitoli[ci].strato),ids=l.slice(0,2).map(n=>n.id),premio={lumite:m.lumite,xp:m.xp};
  const voce=m.id+'_voce',luogo=m.id+'_luogo',base={tipo:'capitolo',cap:m.cap,strato:host.strato,req:null,varianti:[],dialogo:[],ambiente:[],regia:[]};
  const L=m.luogo,F=L.furtivo;
  out.push({...base,id:voce,titolo:m.voce.titolo,vis:m.voce.vis,testo:m.voce.testo,missione:m.id,scelte:[
   {t:m.voce.si,vai:luogo,prova:null,ok:{testo:'Vi incamminate.',vai:luogo}},
   {t:m.voce.no,vai:dest,prova:null,ok:{testo:'Riprendete la strada.',vai:dest}}]});
  out.push({...base,id:luogo,titolo:L.titolo,vis:L.vis,testo:L.testo,missione:m.id,scelte:[
   {t:F.t,vai:dest,prova:{stat:F.stat,cd:F.cd},ok:{testo:F.ok,...premio,vai:dest},ko:{testo:F.ko,...premio,...(F.eco?{eco:F.eco}:{}),scontro:ids.slice(),vai:dest}},
   {t:L.forza.t,vai:dest,prova:null,ok:{testo:L.forza.testo,...premio,scontro:ids.slice(),vai:dest}},
   {t:L.lascia.t,vai:dest,prova:null,ok:{testo:L.lascia.testo,vai:dest}}]});
  const rimanda=(o,e)=>e&&typeof e==='object'?{...e,vai:voce}:e;
  out=out.map(s=>s.id!==host.id?s:{...s,scelte:s.scelte.map(o=>({...o,vai:voce,ok:rimanda(o,o.ok),ko:rimanda(o,o.ko)}))});
 }
 return out;
}
/* Converte il corpus del vault v2 nel formato delle storie giocabili (capitoli + scene). */
function adatta(V,NV,RITMO){
 if(RITMO===undefined)RITMO=node?require('./ritmo_v2.js'):root.SQ_RITMO_V2;
 const numStrato=s=>{const n=parseInt(String(s||''),10);return Number.isFinite(n)?Math.max(0,Math.min(11,n-1)):0};
 const capitoli=(V.capitoli||[]).map(c=>({id:c.id,atto:c.atto,strato:numStrato(c.strato),titolo:c.titolo,sinossi:c.sinossi||'',
  apertura:c.apertura,stanze:5,chiave:(c.chiave||[]).map(k=>({dopo:k.dopo,scena:k.scena})),
  /* i boss del vault sono nomi (Tsathoggua, Nyarlathotep), non ancora mostri del motore: niente boss per ora */
  boss:null,chiusura:c.chiusura,missione:null,
  /* sosta prima del capitolo: Aldrenn all'inizio di ogni atto (C01, C09, C17), altrimenti l'accampamento nello strato */
  sosta:SOSTA_CITTA.includes(c.id)?'citta':'campo'}));
 let scene=(V.scene||[]).filter(s=>s&&s.id);
 const CAN=node?require('./canone_v2.js'):root.SQ_CANONE_V2;
 if(CAN)scene=CAN.conCanone(scene);
 const conScontro={};
 (V.capitoli||[]).forEach((c,i)=>{const k=(c.chiave||[])[1]||(c.chiave||[])[0];const ids=k&&nemiciCapitolo(c,i,capitoli[i].strato,NV);if(ids)conScontro[k.scena]=ids});
 scene=scene.map(sc=>{const ids=conScontro[sc.id];if(!ids)return sc;
  const fx=e=>e&&typeof e==='object'?{...e,scontro:ids.slice()}:e;
  return{...sc,scelte:(sc.scelte||[]).map(o=>({...o,ok:fx(o.ok),ko:fx(o.ko)}))}});
 scene=conRitmo(V,capitoli,scene,NV,RITMO);
 const CONS=node?require('./conseguenze_v2.js'):root.SQ_CONSEGUENZE_V2;
 if(CONS)scene=CONS.conScelte(scene).map(sc=>{const img=sc.img||CONS.ART[sc.id]||(CONS.CITTA.includes(sc.id)?'sfondo_citta':'');return img?{...sc,img}:sc});
 const BIVI=node?require('./bivi_v2.js'):root.SQ_BIVI_V2;
 if(BIVI){const strati={};capitoli.forEach(c=>strati[c.id]=c.strato);scene=BIVI.conBivi(scene,strati)}
 const VIE=node?require('./vie_v2.js'):root.SQ_VIE_V2;
 if(VIE)scene=VIE.conVie(scene);
 const IDE=node?require('./identita_v2.js'):root.SQ_IDENTITA_V2;
 if(IDE)scene=IDE.conIdentita(scene);
 const IND=node?require('./indole_v2.js'):root.SQ_INDOLE_V2;
 if(IND)scene=IND.conIndole(scene);
 const CAPI=node?require('./capi_v2.js'):root.SQ_CAPI_V2;
 if(CAPI)scene=CAPI.conCapi(scene);
 const PROVE=node?require('./prove_v2.js'):root.SQ_PROVE_V2;
 if(PROVE)scene=PROVE.conAbilita(scene);
 const DUBBI=node?require('./dubbi_v2.js'):root.SQ_DUBBI_V2;
 if(DUBBI)scene=DUBBI.conDubbi(scene);
 const LUO=node?require('./luoghi_v2.js'):root.SQ_LUOGHI_V2;
 if(LUO)scene=LUO.conLuoghi(scene);
 const STZ=node?require('./esplora_v2.js'):root.SQ_ESPLORA_V2;
 if(STZ&&STZ.conStanze)scene=STZ.conStanze(scene);
 /* Il sangue dei Selvani cancella gli Stigmi, a un prezzo (canone C11). */
 const pulisci=e=>e&&typeof e==='object'&&TOGLIE_STIGMA.includes(e.segno)?{...e,togliStigma:true}:e;
 scene=scene.map(sc=>({...sc,scelte:(sc.scelte||[]).map(o=>({...o,ok:pulisci(o.ok),ko:pulisci(o.ko)}))}));
 return{capitoli,scene,finali:V.finali||[]};
}
const NOMI={"Gnese Cima":"Ilwen Marr","Giobatta Cima":"Aldous Marr","Adelasia Cassone":"Maelis Ornavane","Zanetta Spluga":"Ysmera Tolle","Alvise Mezzaluce":"Aldric Vael","Gavino Mannaro":"Gavrek Thorn","Tilde Cappio":"Tilwen Carrow","Agnese Rocca":"Anya Verrel","Aldo Sbieco":"Haldo Brenn","Zita Carrucola":"Zerin Kovan","Nanni Ferro":"Nolan Karst","Fedra Cenci":"Fenra Mool","Dente Rosso":"Torsk Redd","Sora Pina":"Pennae Hollis","Dario Occhio":"Darrow Ilk","Mino Ali Bruciate":"Mirel Ashwing","Brenno Radice":"Brannic Ruel","Lisa Ragno":"Lysa Venarr","Ottone Mezzomuso":"Otheon Halve","Pia Foglia":"Pelia Moss","Tomaso Pelle":"Tolvan Skerr","Cenno":"Cennar Voss","Berta Tenaglia":"Berra Holt","Fra Cinerio":"Fra Cinarth","Marta Ossa":"Mirra Bonn","Osvaldo Coro":"Orswin Hale","Sibilla Tre Voci":"Sethra Threnn","Dorino Lama":"Dorrik Sael","Bice Filo":"Beselle Vorn","Rina Pietra":"Rhenna Cole","Ulfo Remo":"Ulvar Hesk","Nives Lenza":"Niveth Lorn","Marzia Fune":"Marzen Falk","Giacomo Zattera":"Jarrow Dunn","Tetto":"Ettu","Eliodoro Bronzo":"Elidar Brask","Lena Annegata":"Lenne Maris","Radu Sale":"Radek Sallow","Cesco Doppio":"Cesk Doran","Ilse Battaglio":"Ilsa Bellwen","Gemma Voce":"Gemmen Cael","Vesto":"Vesten Ruud","Nonno Zeno":"Zarek il Vecchio","Ila":"Ilu Nhor","Tobia Nodo":"Tobrin Knott","Il Musico Senza Mani":"Ohrmael il Musico","Giobatta":"Aldous","Alvise":"Aldric","Adelasia":"Maelis","sicario di Adelasia":"sicario di Maelis Ornavane","guardie di Adelasia":"guardie di Maelis Ornavane","Ex capo della Lanterna di Ferro":"Ex capo dei Lanternieri di Karn","Mercenario della Lanterna di Ferro":"Mercenario dei Lanternieri di Karn","zattera della Lanterna":"zattera dei Lanternieri","Lanterna di Ferro":"Lanternieri di Karn","Lame Spezzate":"Lame d'Ossidiana","Cartografo del Silenzio":"Tracciatore di Eld","Cartografi del Silenzio":"Tracciatori di Eld","cartografa del Silenzio":"tracciatrice di Eld","degli Ombriti":"dei Nyrrhi","Ombriti":"Nyrrhi","Ombrita":"Nyrrha","Ordine della Corda":"Eredi di Marr","li vende all'Ordine, che li paga a peso":"li vende agli Eredi di Marr, che li pagano a peso","Cordata Grigia":"Compagnia Grigia","Tornare a Orlo":"Tornare ad Aldrenn","Orlo":"Aldrenn","Boia del Taglio":"Boia dei Ceneri","condanne al Taglio":"condanne dei Ceneri","calato sua figlia al Taglio":"calato sua figlia ai Ceneri","finisce al Taglio":"finisce ai Ceneri","lo Squarcio":"il Baratro","Corda del primo Taglio":"Corda della prima discesa","La prima corda che Orlo tagliò.":"La prima corda calata sotto Aldrenn.","Il fondo dello Squarcio":"Il fondo del Baratro"};
/* Sostituisce nomi e luoghi vecchi (Orlo, Taglio, PNG con nomi italiani) con quelli v2, in profondità, chiavi più lunghe prima. */
const CHIAVI=Object.keys(NOMI).sort((a,b)=>b.length-a.length);
const rinominaTesto=t=>CHIAVI.reduce((s,k)=>s.split(k).join(NOMI[k]),t);
function rinomina(x){if(typeof x==='string')return rinominaTesto(x);if(Array.isArray(x))return x.map(rinomina);
 if(x&&typeof x==='object'){const o={};for(const k in x)o[k]=rinomina(x[k]);return o}return x}
const attiva=q=>/(^|[?&])campagna=v2(&|$)/.test(String(q||''));
if(node){module.exports={adatta,attiva,SOSTA_CITTA,NOMI,rinomina};return}
/* L'anteprima pubblicata (scripts/anteprima.sh) imposta window.SQ_ANTEPRIMA={campagna:'v2'}: lì l'indirizzo non porta parametri. */
const forzata=!!(root.SQ_ANTEPRIMA&&root.SQ_ANTEPRIMA.campagna==='v2');
if(!(forzata||attiva(root.location&&root.location.search))||!root.SQ_VAULT_V2)return;
const S=adatta(root.SQ_VAULT_V2,root.SQ_NEMICI5E);
root.SQ_CAMPAGNA_V2=true;
root.SQ_STORIA1={capitoli:S.capitoli,scene:S.scene};
root.SQ_STORIA2={capitoli:[],scene:[],finali:(root.SQ_FINALI_V2&&root.SQ_FINALI_V2.FINALI)||S.finali};
root.SQ_STORIA3={capitoli:[],scene:[]};
root.SQ_VAULT=root.SQ_VAULT_V2; /* il Master IA riceve il canone v2 */
/* Descrizioni della città: via quelle del vecchio Taglio (boia, condannati, Orlo, Consiglio). */
const L=root.SQ_LUOGHI;if(L&&L.citta)L.citta=L.citta.filter(t=>!/Taglio|condannat|boia|Orlo|Consiglio/i.test(t));
if(L)L.taglio=[];
/* Eventi casuali v2 canonici (12, uno per strato 0-11); scene personali vecchie spente. */
root.SQ_EVENTI2=root.SQ_EVENTI_V2||[];root.SQ_PERSONALI=root.SQ_PERSONALI_V2||[];root.SQ_DONI=root.SQ_DONI_V2||[];root.SQ_ARMI=root.SQ_ARMI_V2||[];
/* PNG, stanze e varianti: stessi testi, nomi v2. */
if(root.SQ_PNG)root.SQ_PNG=rinomina(root.SQ_PNG);
if(root.SQ_STANZE)root.SQ_STANZE=rinomina(root.SQ_STANZE);
if(root.SQ_VARIANTI)root.SQ_VARIANTI=rinomina(root.SQ_VARIANTI);
})(this);
