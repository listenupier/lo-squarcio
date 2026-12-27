/* Il Baratro — giochi di squadra, terza serie: le regole, senza schermo e senza rete. Stesse convenzioni di js/squadra5e.js.
   «addosso»: Maelis fa domande; i segni che smentiscono le risposte li vedono solo gli altri, addosso a chi risponde.
   «trama»: fili da sciogliere finché non se ne incrociano più; ognuno sposta solo i suoi nodi.
   «stigma»: tutti hanno lo stesso segno sulla mano, tranne uno; lo si trova descrivendoli a voce.
   «volto»: chi disegna non ha visto; gli altri vedono un tratto alla volta e lo descrivono.
   js/squadra5e.js le aggiunge ai suoi TIPI; contenuti in js/content/giochi_v2.js, schermo in js/squadra-terza.js. */
(function(root){
'use strict';
const node=typeof module!=='undefined',{caso,mescola,TIPI}=node?require('./squadra5e.js'):root.SQ_SQUADRA5E;
/* la partenza è uguale per tutti: si comincia quando sono pronti tutti */
const INIZIO=()=>({via:false,pronti:{},quanti:0,giro:0,errori:0,max:0});
function avvio(g,x,ids,comincia){
 if(x.k==='pronto'){if(g.via)return{nulla:true};g.pronti[x.pid]=1}
 if(g.via)return x.k==='batti'?{nulla:true}:null;
 if(!ids.length||!ids.every(i=>g.pronti[i]))return x.k==='pronto'?{g}:x.k==='batti'?{nulla:true}:{errore:'Aspettate che siano tutti pronti'};
 g.via=true;g.quanti=ids.length;comincia();return{g,segna:{via:true}};
}
const comune=(G,g,ids,pid)=>({via:g.via,pronto:!!g.pronti[pid],pronti:ids.filter(p=>g.pronti[p]).length,giro:g.giro,errori:g.errori,sbaglio:G.sbaglio,parole:G.parole});
const pronti=(g,m,salvo)=>m.filter(p=>p.id!==salvo&&!g.pronti[p.id]).map(p=>({pid:p.id,k:'pronto'}))[0]||null;
const nomeDi=(m,id)=>(m.find(p=>p.id===id)||{}).nome||'';
const intero=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;

/* ---------- addosso ---------- */
/* Ogni domanda ha quattro risposte: tre sono smentite da qualcosa che chi risponde ha addosso, una no. Una domanda a testa, almeno quattro. */
const domandeN=n=>Math.max(4,Math.min(6,n)),sospetti=n=>n<=4?2:3;
function domandeDi(G,id,seme){
 const r=caso('addosso:'+id+':'+seme);
 return mescola(G.domande,r).map(d=>{const buona=Math.floor(r()*d.risposte.length);return{chiede:d.chiede,buona,risposte:d.risposte.map(q=>q.t),segni:mescola(d.risposte.filter((q,j)=>j!==buona).map(q=>q.no),r)}});
}
const ADDOSSO={
 nuovo:()=>({...INIZIO(),qui:0,esito:null}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id),a=avvio(g,x,ids,()=>{g.max=sospetti(ids.length)});if(a)return a;
  if(x.k!=='rispondi')return{errore:'Azione non disponibile'};
  if(x.da!==g.giro)return{nulla:true};
  const d=domandeDi(G,g.id,S.c.seme)[g.qui];if(!intero(x.v,d.risposte.length))return{errore:'Risposta non valida'};
  if(ids[g.qui%ids.length]!==x.pid)return{errore:'Maelis non l\'ha chiesto a te'};
  const ok=x.v===d.buona;g.giro++;g.qui++;g.esito={ok,pid:x.pid,detto:d.risposte[x.v]};if(!ok)g.errori++;
  if(g.errori>=g.max)g.fine='male';else if(g.qui>=domandeN(g.quanti))g.fine='bene';
  return{g,segna:{pid:x.pid,risposta:x.v,ok},...(ok?{}:{effetto:{eco:1}})};
 },
 vista(G,g,m,pid,S){
  const ids=m.map(p=>p.id),n=Math.max(1,ids.length),tot=domandeN(g.via?g.quanti:n),qui=Math.min(g.qui,tot-1),d=domandeDi(G,g.id,S.c.seme)[qui],chi=ids[qui%n],altri=ids.filter(p=>p!==chi),i=altri.indexOf(pid);
  /* i segni si dividono fra chi guarda: in due li vede tutti l'altro, da quattro in su uno a testa */
  return{...comune(G,g,ids,pid),max:g.via?g.max:sospetti(n),qui,tot,chiede:d.chiede,chi:nomeDi(m,chi),tocca:chi===pid,risposte:chi===pid?d.risposte.map((t,v)=>({v,t})):[],
   segni:n<2?d.segni:i<0?[]:d.segni.filter((s,j)=>j%altri.length===i%Math.min(altri.length,d.segni.length)),coperti:n<2,esito:g.esito};
 },
 dette(G,g,m,pid,S){if(!g.via||g.fine||m.length<2)return[];const ids=m.map(p=>p.id),chi=ids[g.qui%ids.length];if(chi!==pid)return[];const altri=m.filter(p=>p.id!==chi);
  return domandeDi(G,g.id,S.c.seme)[g.qui].segni.map((s,j)=>({nome:altri[j%altri.length].nome,testo:`Hai ${s}`}))},
 compagno(G,g,m,salvo,S){if(!g.via)return pronti(g,m,salvo);if(g.fine)return null;const p=m[g.qui%m.length];return p.id===salvo?null:{pid:p.id,k:'rispondi',v:domandeDi(G,g.id,S.c.seme)[g.qui].buona,da:g.giro}}
};

/* ---------- trama ---------- */
/* Un disegno senza incroci esiste sempre: nasce sciolto, poi si aggroviglia. Coordinate da 0 a 1000. */
const nodiN=n=>n<=2?8:n<=5?9+n-3:Math.min(14,n+6),TOCCA=16,mosseN=k=>k*3;
const orto=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function distaDa(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
/* due fili si danno noia se si incrociano, o se il nodo di uno sta sopra l'altro */
function sIncrociano(P,[a,b],[c,d]){
 const uguali=[a,b].filter(q=>q===c||q===d);if(uguali.length===2)return false;
 if(uguali.length){const q=uguali[0],s=a===q?b:a,t=c===q?d:c;return distaDa(P[s],P[q],P[t])<TOCCA||distaDa(P[t],P[q],P[s])<TOCCA}
 const A=P[a],B=P[b],C=P[c],D=P[d];if(orto(A,B,C)*orto(A,B,D)<0&&orto(C,D,A)*orto(C,D,B)<0)return true;
 return distaDa(A,C,D)<TOCCA||distaDa(B,C,D)<TOCCA||distaDa(C,A,B)<TOCCA||distaDa(D,A,B)<TOCCA;
}
function incroci(P,fili){const l=[];for(let i=0;i<fili.length;i++)for(let j=i+1;j<fili.length;j++)if(sIncrociano(P,fili[i],fili[j]))l.push([i,j]);return l}
const trame={};
function tramaDi(id,seme,k){
 const c=id+':'+seme+':'+k;if(trame[c])return trame[c];const r=caso('trama:'+c);
 for(;;){
  const P=[];for(let t=0;P.length<k&&t<4000;t++){const p=[60+Math.floor(r()*880),90+Math.floor(r()*820)];if(P.every(q=>Math.hypot((p[0]-q[0])*1.5,p[1]-q[1])>250))P.push(p)}
  if(P.length<k)continue;
  const coppie=[];for(let a=0;a<k;a++)for(let b=a+1;b<k;b++)coppie.push([a,b]);
  coppie.sort((x,y)=>Math.hypot(P[x[0]][0]-P[x[1]][0],P[x[0]][1]-P[x[1]][1])-Math.hypot(P[y[0]][0]-P[y[1]][0],P[y[0]][1]-P[y[1]][1]));
  const fili=[],grado=Array(k).fill(0),meta=Math.round(k*1.5);
  for(const f of coppie){if(fili.length>=meta)break;if(grado[f[0]]>=4||grado[f[1]]>=4||fili.some(q=>sIncrociano(P,q,f)))continue;fili.push(f);grado[f[0]]++;grado[f[1]]++}
  if(grado.some(q=>q<2))continue;
  /* i nodi in cerchio, nell'ordine che li aggroviglia di più fra quelli provati */
  let via=null,peggio=0;for(let t=0;t<30;t++){const o=mescola([...Array(k).keys()],r),Q=[];o.forEach((v,j)=>{const an=(j+.5)/k*Math.PI*2;Q[v]=[Math.round(500+430*Math.cos(an)),Math.round(500+400*Math.sin(an))]});const q=incroci(Q,fili).length;if(q>peggio){peggio=q;via=Q}}
  if(peggio<k)continue;return trame[c]={sciolta:P,fili,via};
 }
}
const TRAMA={
 nuovo:()=>({...INIZIO(),pos:null,restano:0}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id),a=avvio(g,x,ids,()=>{const k=nodiN(ids.length);g.pos=tramaDi(g.id,S.c.seme,k).via.map(p=>p.slice());g.restano=mosseN(k)});if(a)return a;
  if(x.k!=='sposta')return{errore:'Azione non disponibile'};
  const k=g.pos.length;if(!intero(x.v,k)||!intero(x.posto,1001*1001))return{errore:'Posto non valido'};
  if(ids[x.v%ids.length]!==x.pid)return{errore:'Quel nodo ce l\'ha in mano qualcun altro'};
  /* «da» è quante volte si è mosso quel nodo: la rete che ripete non sposta due volte */
  g.passi=g.passi||{};if((g.passi[x.v]||0)!==x.da)return{nulla:true};
  const p=[Math.max(30,Math.min(970,x.posto%1001)),Math.max(50,Math.min(950,Math.floor(x.posto/1001)))];if(p[0]===g.pos[x.v][0]&&p[1]===g.pos[x.v][1])return{nulla:true};
  const L=tramaDi(g.id,S.c.seme,k),prima=incroci(g.pos,L.fili).length;g.pos[x.v]=p;g.passi[x.v]=(g.passi[x.v]||0)+1;g.giro++;g.restano--;const dopo=incroci(g.pos,L.fili).length;
  if(!dopo)g.fine='bene';else if(g.restano<=0)g.fine='male';
  return{g,segna:{pid:x.pid,nodo:x.v,meglio:dopo<prima,restano:dopo},...(g.fine==='male'?{effetto:{eco:1}}:{})};
 },
 vista(G,g,m,pid,S){
  const ids=m.map(p=>p.id),n=Math.max(1,ids.length),k=g.pos?g.pos.length:nodiN(n),L=tramaDi(g.id,S.c.seme,k),P=g.pos||L.via,male=incroci(P,L.fili),storti=new Set(male.flat());
  return{...comune(G,g,ids,pid),nodi:P.map((p,v)=>({v,x:p[0],y:p[1],mio:ids[v%n]===pid,di:nomeDi(m,ids[v%n]),da:(g.passi||{})[v]||0})),fili:L.fili.map(([a,b],j)=>({a,b,storto:storti.has(j)})),incroci:male.length,restano:g.via?g.restano:mosseN(k),mosse:mosseN(k)};
 },
 dette:()=>[],
 compagno(G,g,m,salvo,S){if(!g.via)return pronti(g,m,salvo);if(g.fine)return null;const L=tramaDi(g.id,S.c.seme,g.pos.length),passi=g.passi||{},v=g.pos.findIndex((p,v)=>m[v%m.length].id!==salvo&&(p[0]!==L.sciolta[v][0]||p[1]!==L.sciolta[v][1]));
  return v<0?null:{pid:m[v%m.length].id,k:'sposta',v,posto:L.sciolta[v][1]*1001+L.sciolta[v][0],da:passi[v]||0}}
};

/* ---------- stigma ---------- */
/* Dieci squame, 3-4-3, ognuna scura, a metà o vuota. Una mano sola ha una squama diversa (due, al primo giro). */
const SQUAME=10,maniN=n=>n===1?6:n<=5?Math.max(5,n===2?6:n===3?6:n):n,GIRI_S=3,dubbi=n=>n<=5?2:3;
function maniDi(id,seme,prova,giusti,quante){
 const r=caso(['stigma',id,seme,prova].join(':')),base=Array.from({length:SQUAME},()=>[0,2,0,2,1][Math.floor(r()*5)]),altra=base.slice(),cambia=mescola([...Array(SQUAME).keys()],r).slice(0,giusti?1:2);
 for(const j of cambia)altra[j]=(base[j]+1+Math.floor(r()*2))%3;
 const diversa=Math.floor(r()*quante);return{diversa,mani:Array.from({length:quante},(_,i)=>i===diversa?altra:base)};
}
const STIGMA={
 nuovo:()=>({...INIZIO(),mani:0,giusti:0,voti:{},esito:null}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id),a=avvio(g,x,ids,()=>{g.mani=maniN(ids.length);g.max=dubbi(ids.length)});if(a)return a;
  if(x.k!=='indica')return{errore:'Azione non disponibile'};
  if(x.da!==g.giro)return{nulla:true};if(!intero(x.v,g.mani))return{errore:'Mano non valida'};
  if(g.voti[x.pid]===x.v)return{nulla:true};g.voti[x.pid]=x.v;
  if(!ids.every(i=>g.voti[i]===x.v))return{g,segna:{pid:x.pid,indica:x.v}};
  const L=maniDi(g.id,S.c.seme,g.giro,g.giusti,g.mani),ok=x.v===L.diversa;g.esito={ok,v:x.v,diversa:L.diversa};g.voti={};g.giro++;if(ok)g.giusti++;else g.errori++;
  if(g.giusti>=GIRI_S)g.fine='bene';else if(g.errori>=g.max)g.fine='male';
  return{g,segna:{pid:x.pid,scelta:x.v,ok},...(ok?{}:{effetto:{eco:1}})};
 },
 vista(G,g,m,pid,S){
  const ids=m.map(p=>p.id),n=Math.max(1,ids.length),k=g.via?g.mani:maniN(n),L=maniDi(g.id,S.c.seme,g.giro,g.giusti,k),quale=v=>Math.floor(v/n),doppie=k>n;
  return{...comune(G,g,ids,pid),max:g.via?g.max:dubbi(n),giusti:g.giusti,giri:GIRI_S,esito:g.esito,voto:g.voti[pid]??null,
   mani:L.mani.map((q,v)=>({v,nome:n<2?`${v+1}`:nomeDi(m,ids[v%n])+(doppie?' '+['I','II','III','IV','V','VI'][quale(v)]:''),mia:ids[v%n]===pid,squame:ids[v%n]===pid?q:null,voti:m.filter(p=>g.voti[p.id]===v).map(p=>p.nome)}))};
 },
 dette(G,g,m,pid,S){
  if(!g.via||g.fine||m.length<2)return[];const n=m.length,L=maniDi(g.id,S.c.seme,g.giro,g.giusti,g.mani),dove=['in alto a sinistra','in alto al centro','in alto a destra'],r=[];
  for(let v=0;v<g.mani&&r.length<4;v++){const p=m[v%n];if(p.id===pid)continue;const q=L.mani[v],f=(a,b)=>q.slice(a,b).map(s=>['vuota','a metà','scura'][s]).join(', ');r.push({nome:p.nome+(g.mani>n?' '+['I','II','III','IV','V','VI'][Math.floor(v/n)]:''),testo:`Sopra ${f(0,3)}. In mezzo ${f(3,7)}. Sotto ${f(7,10)}`})}
  return r},
 compagno(G,g,m,salvo,S){if(!g.via)return pronti(g,m,salvo);if(g.fine)return null;const v=maniDi(g.id,S.c.seme,g.giro,g.giusti,g.mani).diversa,p=m.find(p=>p.id!==salvo&&g.voti[p.id]!==v);return p?{pid:p.id,k:'indica',v,da:g.giro}:null}
};

/* ---------- volto ---------- */
/* Otto tratti, quattro modi per ognuno. Chi ha il carbone cambia a ogni tratto e sceglie fra quattro disegni; gli altri vedono quello giusto. */
const TRATTI_V=['viso','capelli','ciglia','occhi','naso','bocca','segno','collo'],MODI=4,macchie=n=>n<=4?2:3;
function voltoDi(id,seme){const r=caso('volto:'+id+':'+seme);return TRATTI_V.map(t=>({t,giusto:Math.floor(r()*MODI),ordine:mescola([0,1,2,3],r)}))}
const VOLTO={
 nuovo:()=>({...INIZIO(),qui:0,messi:[]}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id),a=avvio(g,x,ids,()=>{g.max=macchie(ids.length)});if(a)return a;
  if(x.k!=='traccia')return{errore:'Azione non disponibile'};
  if(x.da!==g.giro)return{nulla:true};if(!intero(x.v,MODI))return{errore:'Tratto non valido'};
  if(ids[g.qui%ids.length]!==x.pid)return{errore:'Il carbone ce l\'ha qualcun altro'};
  const q=voltoDi(g.id,S.c.seme)[g.qui],ok=x.v===q.giusto;
  /* il tratto sbagliato si corregge col dito: resta la macchia, ma il volto va avanti */
  g.messi.push({v:q.giusto,macchia:!ok});g.giro++;g.qui++;if(!ok)g.errori++;
  if(g.errori>=g.max)g.fine='male';else if(g.qui>=TRATTI_V.length)g.fine='bene';
  return{g,segna:{pid:x.pid,tratto:q.t,ok},...(ok?{}:{effetto:{eco:1}})};
 },
 vista(G,g,m,pid,S){
  const ids=m.map(p=>p.id),n=Math.max(1,ids.length),L=voltoDi(g.id,S.c.seme),qui=Math.min(g.qui,TRATTI_V.length-1),q=L[qui],chi=ids[qui%n],tocca=chi===pid,finito=g.qui>=TRATTI_V.length;
  return{...comune(G,g,ids,pid),max:g.via?g.max:macchie(n),qui,tot:TRATTI_V.length,tratto:q.t,nomeTratto:G.tratti[q.t],chi:nomeDi(m,chi),tocca,scelte:tocca&&!finito?q.ordine:[],vedo:tocca||finito?null:q.giusto,
   /* da soli lo si guarda intero per qualche secondo, prima di cominciare */
   intero:n<2?L.map(q=>q.giusto):null,messi:g.messi.map((c,j)=>({t:TRATTI_V[j],...c}))};
 },
 dette:(G,g,m,pid,S)=>{if(!g.via||g.fine||m.length<2||m[g.qui%m.length].id!==pid)return[];const q=voltoDi(g.id,S.c.seme)[g.qui];return[{nome:m.find(p=>p.id!==pid).nome,testo:G.dicono[q.t][q.giusto]}]},
 compagno(G,g,m,salvo,S){if(!g.via)return pronti(g,m,salvo);if(g.fine)return null;const p=m[g.qui%m.length];return p.id===salvo?null:{pid:p.id,k:'traccia',v:voltoDi(g.id,S.c.seme)[g.qui].giusto,da:g.giro}}
};

const NUOVI={addosso:ADDOSSO,trama:TRAMA,stigma:STIGMA,volto:VOLTO},API={NUOVI,domandeDi,domandeN,tramaDi,incroci,nodiN,maniDi,maniN,voltoDi,TRATTI_V,INIZIO,avvio,comune,pronti,nomeDi,intero};
Object.assign(TIPI,NUOVI);
if(node)module.exports=API;else root.SQ_SQUADRA5E_TERZA=API;
})(typeof globalThis!=='undefined'?globalThis:this);
