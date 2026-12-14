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
/* Converte il corpus del vault v2 nel formato delle storie giocabili (capitoli + scene). */
function adatta(V,NV){
 const numStrato=s=>{const n=parseInt(String(s||''),10);return Number.isFinite(n)?Math.max(0,Math.min(11,n-1)):0};
 const capitoli=(V.capitoli||[]).map(c=>({id:c.id,atto:c.atto,strato:numStrato(c.strato),titolo:c.titolo,sinossi:c.sinossi||'',
  apertura:c.apertura,stanze:5,chiave:(c.chiave||[]).map(k=>({dopo:k.dopo,scena:k.scena})),
  /* i boss del vault sono nomi (Tsathoggua, Nyarlathotep), non ancora mostri del motore: niente boss per ora */
  boss:null,chiusura:c.chiusura,missione:null,
  /* sosta prima del capitolo: Aldrenn all'inizio di ogni atto (C01, C09, C17), altrimenti l'accampamento nello strato */
  sosta:SOSTA_CITTA.includes(c.id)?'citta':'campo'}));
 let scene=(V.scene||[]).filter(s=>s&&s.id);
 const conScontro={};
 (V.capitoli||[]).forEach((c,i)=>{const k=(c.chiave||[])[1]||(c.chiave||[])[0];const ids=k&&nemiciCapitolo(c,i,capitoli[i].strato,NV);if(ids)conScontro[k.scena]=ids});
 scene=scene.map(sc=>{const ids=conScontro[sc.id];if(!ids)return sc;
  const fx=e=>e&&typeof e==='object'?{...e,scontro:ids.slice()}:e;
  return{...sc,scelte:(sc.scelte||[]).map(o=>({...o,ok:fx(o.ok),ko:fx(o.ko)}))}});
 return{capitoli,scene,finali:V.finali||[]};
}
const attiva=q=>/(^|[?&])campagna=v2(&|$)/.test(String(q||''));
if(node){module.exports={adatta,attiva,SOSTA_CITTA};return}
/* L'anteprima pubblicata (scripts/anteprima.sh) imposta window.SQ_ANTEPRIMA={campagna:'v2'}: lì l'indirizzo non porta parametri. */
const forzata=!!(root.SQ_ANTEPRIMA&&root.SQ_ANTEPRIMA.campagna==='v2');
if(!(forzata||attiva(root.location&&root.location.search))||!root.SQ_VAULT_V2)return;
const S=adatta(root.SQ_VAULT_V2,root.SQ_NEMICI5E);
root.SQ_CAMPAGNA_V2=true;
root.SQ_STORIA1={capitoli:S.capitoli,scene:S.scene};
root.SQ_STORIA2={capitoli:[],scene:[],finali:S.finali};
root.SQ_STORIA3={capitoli:[],scene:[]};
root.SQ_VAULT=root.SQ_VAULT_V2; /* il Master IA riceve il canone v2 */
/* Descrizioni della città: via quelle del vecchio Taglio (boia, condannati, Orlo, Consiglio). */
const L=root.SQ_LUOGHI;if(L&&L.citta)L.citta=L.citta.filter(t=>!/Taglio|condannat|boia|Orlo|Consiglio/i.test(t));
})(this);
