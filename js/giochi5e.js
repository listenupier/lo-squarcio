/* Il Baratro — giochi di squadra: le regole, senza schermo e senza rete.
   «ferri»: cinque serrature da aprire in ordine; ogni telefono ha indizi suoi e vede le serrature in un modo solo (segno o metallo).
   «manovra»: ogni telefono legge ordini che valgono per le leve di un altro, a tempo.
   Gli altri tipi stanno in js/squadra5e.js. Contenuti in js/content/giochi_v2.js, schermo in js/giochi.js, collegamento in js/campagna.js. */
(function(root){
'use strict';
const node=typeof module!=='undefined';
const CONT=node?require('./content/giochi_v2.js'):root.SQ_GIOCHI_V2;
const RESPIRO=3,VIA=3500,RETE=700,FERMO=6000;
const def=id=>Object.hasOwn(CONT.GIOCHI,id)?CONT.GIOCHI[id]:null;
const SQU=node?require('./squadra5e.js'):root.SQ_SQUADRA5E,{caso,mescola,TIPI}=SQU;
const permuta=l=>l.length<2?[l]:l.flatMap((x,i)=>permuta([...l.slice(0,i),...l.slice(i+1)]).map(p=>[x,...p]));

/* ---------- ferri ---------- */
const VERO={prima:(o,a,b)=>o.indexOf(a)<o.indexOf(b),subito:(o,a,b)=>o.indexOf(b)===o.indexOf(a)+1,noprimo:(o,a)=>o[0]!==a,noultimo:(o,a)=>o[o.length-1]!==a,terzo:(o,a)=>o[2]===a};
/* Serrature, ordine e indizi di questa partita. I primi «minimi» indizi bastano da soli; gli altri, veri anche loro, servono a dare qualcosa a tutti. */
const fatti={};
function enigma(id,seme){
 const k=id+':'+seme;if(fatti[k])return fatti[k];
 const L=def(id),r=caso(k),posti=L.posti.map(p=>p.id),ordine=mescola(posti,r),s=mescola(Object.keys(L.segni),r),m=mescola(Object.keys(L.metalli),r);
 const ferri=Object.fromEntries(posti.map((p,i)=>[p,{segno:s[i],metallo:m[i]}]));
 const poss=[];for(const a of posti){for(const b of posti)if(a!==b)poss.push(['prima',a,b],['subito',a,b]);poss.push(['noprimo',a],['noultimo',a],['terzo',a])}
 const veri=mescola(poss.filter(([t,a,b])=>VERO[t](ordine,a,b)),r),indizi=[];let resta=permuta(posti),terzi=0,vicini=0;
 const usa=c=>indizi.push({t:c[0],a:c[1],b:c[2]||null});
 for(const c of veri){if(resta.length===1)break;if(c[0]==='terzo'&&terzi||c[0]==='subito'&&vicini>1)continue;
  const dopo=resta.filter(o=>VERO[c[0]](o,c[1],c[2]));if(dopo.length===resta.length)continue;resta=dopo;usa(c);if(c[0]==='terzo')terzi++;if(c[0]==='subito')vicini++}
 /* toglie quelli che non servono più */
 for(let i=indizi.length-1;i>=0;i--){const p=indizi.filter((_,j)=>j!==i);if(permuta(posti).filter(o=>p.every(c=>VERO[c.t](o,c.a,c.b))).length===1)indizi.splice(i,1)}
 const minimi=indizi.length;
 for(const c of veri){if(indizi.length>=8)break;if(c[0]==='terzo'||indizi.some(x=>x.a===c[1]&&(x.b||null)===(c[2]||null)))continue;usa(c)}
 return fatti[k]={ordine,ferri,indizi,minimi};
}
/* chi vede che cosa: in due o più, metà tavolo vede i segni e metà i metalli; gli indizi parlano sempre dell'altra metà */
const vedeSegni=i=>i%2===0;
function frase(L,E,c,modo){const n=p=>modo==='segno'?L.segni[E.ferri[p].segno]:L.metalli[E.ferri[p].metallo],a=n(c.a),b=c.b&&n(c.b),A=a.charAt(0).toUpperCase()+a.slice(1);
 return c.t==='prima'?`${A} si apre prima. Più tardi, non per forza subito, ${b}.`:c.t==='subito'?`${A}, e subito dopo ${b}.`:c.t==='noprimo'?`Non cominciate con ${a}.`:c.t==='noultimo'?`Non finite con ${a}.`:`Al terzo posto c'è ${a}.`}
const quanti=(E,n)=>Math.max(E.minimi,Math.min(E.indizi.length,n));

/* ---------- manovra ---------- */
const leveDi=n=>n<=1?5:n===2?4:n<=4?3:2;
const meta=n=>n<=1?14:6*n;
const presaMax=n=>5+Math.floor(n/2);
/* il tempo di un ordine si accorcia verso la fine; da soli non c'è nessuno a cui dirlo */
const dura=(n,q)=>Math.round(n<=1?7500-2500*q:15000-4500*q);
function distribuisci(G,g,m,rng){
 const ids=m.map(p=>p.id),servono=Math.min(G.comandi.length,ids.length*leveDi(ids.length));
 const vecchi=g.leve||{},scelti=mescola(G.comandi,rng).slice(0,servono);g.leve={};
 scelti.forEach((c,i)=>{g.leve[c.id]={pid:ids[i%ids.length],v:vecchi[c.id]?vecchi[c.id].v:Math.floor(rng()*c.v.length)}});
 g.chi=ids;g.ordini={};
}
function nuovoOrdine(G,g,pid,ora,rng,ritardo){
 const presi=Object.values(g.ordini).map(o=>o.c),soli=g.chi.length<2;
 let l=Object.entries(g.leve).filter(([c,x])=>(soli||x.pid!==pid)&&!presi.includes(c)&&c!==g.ordini[pid]?.c);
 if(!l.length)l=Object.entries(g.leve).filter(([,x])=>soli||x.pid!==pid);
 const [c,x]=l[Math.floor(rng()*l.length)],n=G.comandi.find(q=>q.id===c).v.length,v=(x.v+1+Math.floor(rng()*(n-1)))%n;
 g.n++;g.ordini[pid]={n:g.n,c,v,da:ora+(ritardo||0),dura:dura(g.chi.length,g.fatti/meta(g.chi.length)),attesa:ritardo||0};
}

/* ---------- comune ---------- */
function stato(S,id){const g=S.c.gioco,G=def(id);if(g&&g.id===id)return g;
 return{id,tipo:G.tipo,n:0,salta:{},ultimo:null,fine:null,...(TIPI[G.tipo]?TIPI[G.tipo].nuovo(G):G.tipo==='ferri'?{aperti:[],respiro:RESPIRO}:{via:false,pronti:{},leve:{},ordini:{},chi:[],fatti:0,presa:0})}}
/* x = {pid,k,m:[chi è al tavolo],ora,rng,posto,leva,v}. Ritorna {errore} | {nulla} | {g,effetto?} : chi chiama salva g; g.fine dice com'è andata */
function agisci(S,id,x){
 const G=def(id);if(!G)return{errore:'Qui non c\'è niente da fare'};
 const g=JSON.parse(JSON.stringify(stato(S,id))),ids=x.m.map(p=>p.id);if(g.fine)return{errore:'È già finita'};
 const segna=u=>{g.n++;g.ultimo={n:g.n,pid:x.pid,k:x.k,...u}};
 if(x.k!=='batti'&&!ids.includes(x.pid))return{errore:'Non puoi farlo adesso'};
 if(x.k==='salta'){if(g.salta[x.pid])delete g.salta[x.pid];else g.salta[x.pid]=1;
  if(ids.filter(i=>g.salta[i]).length*2>ids.length)g.fine='saltato';return{g}}
 if(TIPI[G.tipo]){const r=TIPI[G.tipo].agisci(G,g,x,S);if(r.segna)segna(r.segna);return r.g?{g:r.g,effetto:r.effetto||null}:r}
 if(G.tipo==='ferri'){
  if(x.k==='batti')return{nulla:true};
  if(x.k!=='apri')return{errore:'Azione non disponibile'};
  const E=enigma(id,S.c.seme);if(!E.ordine.includes(x.posto))return{errore:'Qui non c\'è una serratura'};
  if(g.aperti.includes(x.posto))return{errore:'È già aperta'};
  const ok=E.ordine[g.aperti.length]===x.posto;if(ok)g.aperti.push(x.posto);else g.respiro--;
  segna({posto:x.posto,ok});
  if(g.aperti.length===E.ordine.length)g.fine='bene';else if(g.respiro<=0)g.fine='male';
  return{g,effetto:ok?null:{eco:1}};
 }
 const M=()=>meta(g.chi.length);
 if(x.k==='pronto'){if(g.via)return{errore:'Si è già cominciato'};g.pronti[x.pid]=1}
 if(!g.via){if(!ids.length||!ids.every(i=>g.pronti[i]))return x.k==='pronto'?{g}:x.k==='batti'?{nulla:true}:{errore:'Aspettate che siano tutti alle leve'};
  g.via=true;distribuisci(G,g,x.m,x.rng);g.presa=presaMax(ids.length);for(const p of ids)nuovoOrdine(G,g,p,x.ora,x.rng,VIA);segna({via:true});return{g}}
 /* qualcuno è uscito o rientrato: le leve si dividono da capo, la nave resta dov'è */
 if(ids.length&&(ids.length!==g.chi.length||ids.some(i=>!g.chi.includes(i)))){const q=g.fatti/M();distribuisci(G,g,x.m,x.rng);g.fatti=Math.min(M()-1,Math.round(q*M()));g.presa=Math.min(g.presa,presaMax(ids.length));for(const p of ids)nuovoOrdine(G,g,p,x.ora,x.rng,VIA);segna({cambio:true});return{g}}
 if(x.k==='batti'){
  const o=Object.entries(g.ordini),tardi=o.filter(([,q])=>x.ora>q.da+q.dura+RETE);if(!tardi.length&&!o.some(([,q])=>q.da>x.ora+VIA+1000))return{nulla:true};
  /* il telefono che ospita si era fermato, o il tavolo è passato a un altro orologio: si riparte senza colpa */
  if(tardi.some(([,q])=>x.ora>q.da+q.dura+FERMO)||!tardi.length){for(const [p] of o)nuovoOrdine(G,g,p,x.ora,x.rng,VIA);segna({ripresa:true});return{g}}
  for(const [p] of tardi){g.presa--;nuovoOrdine(G,g,p,x.ora,x.rng)}
  segna({pid:tardi[0][0],scaduti:tardi.map(q=>q[0])});if(g.presa<=0){g.presa=0;g.fine='male'}return{g};
 }
 if(x.k!=='leva')return{errore:'Azione non disponibile'};
 const l=Object.hasOwn(g.leve,x.leva)&&g.leve[x.leva],c=l&&G.comandi.find(q=>q.id===x.leva);
 if(!l||l.pid!==x.pid)return{errore:'Questa leva non è tua'};if(!Number.isInteger(x.v)||x.v<0||x.v>=c.v.length)return{errore:'Posizione non valida'};
 if(l.v===x.v)return{nulla:true};
 l.v=x.v;const fatti=Object.entries(g.ordini).filter(([,o])=>o.c===x.leva&&o.v===x.v&&x.ora>=o.da-VIA).map(o=>o[0]);
 for(const p of fatti){g.fatti++;nuovoOrdine(G,g,p,x.ora,x.rng)}
 segna({leva:x.leva,v:x.v,fatti});if(g.fatti>=M()){g.fatti=M();g.fine='bene'}
 return{g};
}

/* Che cosa vede un telefono (pid = il suo eroe) */
function vista(S,id,m,pid){
 const G=def(id),g=stato(S,id),ids=m.map(p=>p.id),i=ids.indexOf(pid),n=ids.length;
 const v={id,tipo:G.tipo,titolo:G.titolo,testo:G.testo,regola:n>1?G.regola:G.regolaSolo,comincia:G.comincia,io:i>=0?pid:null,ultimo:g.ultimo,fine:g.fine,finale:g.fine&&G.fine[g.fine]?{titolo:G.fine[g.fine].titolo,testo:G.fine[g.fine].testo,res:g.res||''}:null,
  salta:ids.filter(p=>g.salta[p]).length,saltato:!!g.salta[pid],eroi:m.map(p=>({id:p.id,nome:p.nome}))};
 if(TIPI[G.tipo])return{...v,...TIPI[G.tipo].vista(G,g,m,pid,S)};
 if(G.tipo==='ferri'){
  const E=enigma(id,S.c.seme),solo=n<2,segni=solo||vedeSegni(Math.max(0,i)),metalli=solo||!segni,miei=E.indizi.slice(0,quanti(E,n)).filter((_,j)=>solo||j%n===i);
  return{...v,vedo:solo?'tutto':segni?'segni':'metalli',respiro:g.respiro,respiroMax:RESPIRO,aperti:g.aperti,sbaglio:G.sbaglio,
   posti:G.posti.map(p=>({...p,aperto:g.aperti.indexOf(p.id)+1,segno:segni?E.ferri[p.id].segno:null,metallo:metalli?E.ferri[p.id].metallo:null,nomeSegno:segni?G.segni[E.ferri[p.id].segno]:'',nomeMetallo:metalli?E.ferri[p.id].metallo:''})),
   indizi:miei.map((c,j)=>frase(G,E,c,solo?(j%2?'metallo':'segno'):segni?'metallo':'segno'))};
 }
 const o=g.ordini[pid],c=o&&G.comandi.find(q=>q.id===o.c);
 return{...v,via:g.via,pronto:!!g.pronti[pid],pronti:ids.filter(p=>g.pronti[p]).length,fatti:g.fatti,meta:g.via?meta(g.chi.length):meta(n),presa:g.via?g.presa:presaMax(n),presaMax:presaMax(g.via?g.chi.length:n),
  ordine:o?{n:o.n,testo:c.t.replace('{v}',c.v[o.v]),dura:o.dura,attesa:o.attesa}:null,
  leve:G.comandi.filter(q=>g.leve[q.id]?.pid===pid).map(q=>({id:q.id,nome:q.nome,pos:q.v,v:g.leve[q.id].v}))};
}
/* Solo per la demo con i compagni finti: quello che direbbero a voce a chi gioca */
function dette(S,id,m,pid){
 const G=def(id),ids=m.map(p=>p.id),i=ids.indexOf(pid),g=stato(S,id),nome=p=>S.pgs[p].nome;if(ids.length<2)return[];
 if(TIPI[G.tipo])return TIPI[G.tipo].dette(G,g,m,pid,S);
 if(G.tipo==='manovra')return Object.entries(g.ordini).filter(([p,o])=>p!==pid&&g.leve[o.c].pid===pid).map(([p,o])=>({nome:nome(p),testo:G.comandi.find(q=>q.id===o.c).t.replace('{v}',G.comandi.find(q=>q.id===o.c).v[o.v])}));
 const E=enigma(id,S.c.seme),segni=vedeSegni(i),l=E.indizi.slice(0,quanti(E,ids.length)),altro=ids.find((_,j)=>vedeSegni(j)!==segni);
 const out=l.map((c,j)=>[ids[j%ids.length],c]).filter(([p])=>p!==pid).map(([p,c])=>({nome:nome(p),testo:frase(G,E,c,segni?'segno':'metallo')}));
 for(const p of new Set(l.filter((_,j)=>j%ids.length===i).flatMap(c=>[c.a,c.b]).filter(Boolean)))out.push({nome:nome(altro),testo:`${(t=>t.charAt(0).toUpperCase()+t.slice(1))(segni?G.metalli[E.ferri[p].metallo]:G.segni[E.ferri[p].segno])} sta qui: ${G.posti.find(q=>q.id===p).nome}.`});
 return out;
}
/* la prossima mossa di chi non è «salvo»: compagni finti della demo e prove automatiche */
const compagno=(S,id,m,salvo,ora)=>{const G=def(id),t=G&&TIPI[G.tipo];return t?t.compagno(G,stato(S,id),m,salvo,S,ora):null};
const API={compagno,dette,def,enigma,VERO,permuta,quanti,leveDi,meta,presaMax,dura,stato,agisci,vista,RESPIRO,VIA,RETE};
if(node)module.exports=API;else root.SQ_GIOCHI5E=API;
})(typeof globalThis!=='undefined'?globalThis:this);
