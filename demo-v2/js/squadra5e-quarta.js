/* Il Baratro — giochi di squadra, quarta serie: le regole, senza schermo e senza rete. Stesse convenzioni di js/squadra5e.js, partenza comune da js/squadra5e-terza.js.
   «richiamo»: la nebbia chiama con le voci dei compagni; solo chi ha chiamato davvero sa con che parola.
   «schiera»: tenere la fila in piedi dandosi il cambio; chi è fissato si stanca di più, e non lo sa.
   «bilico»: disporsi su una passerella appesa a una catena sola; ognuno conosce solo il proprio peso.
   «tasselli»: chiudere una crepa con pietre di forma diversa, ognuno le sue.
   «tazze»: seguire una moneta sotto tre tazze, quando ognuno vede solo qualche scambio.
   «cerchi»: contro il dio-rospo, un nome alla volta: chi prende l'ultimo lo custodisce.
   Contenuti in js/content/giochi_v2.js, schermo in js/squadra-quarta.js. */
(function(root){
'use strict';
const node=typeof module!=='undefined',{caso,mescola,TIPI}=node?require('./squadra5e.js'):root.SQ_SQUADRA5E,{INIZIO,avvio,comune,pronti,nomeDi,intero}=node?require('./squadra5e-terza.js'):root.SQ_SQUADRA5E_TERZA;

/* ---------- richiamo ---------- */
/* A ogni giro ognuno sente una voce sola: vera, falsa, o vera ma con la parola sbagliata. Da soli le parole dei compagni si leggono prima, poi si coprono. */
const TEMPI_R=[30000,25000,20000],giriR=n=>n===1?5:n===2?4:3,cedimenti=n=>n<=4?2:3,primaR=n=>n<2?6500:3200,TOLLERA_R=1200;
function chiamateDi(G,id,seme,giro,chi){
 const r=caso(['richiamo',id,seme,giro,chi.length].join(':')),solo=chi.length<2,parole=mescola(G.richiami,r),n=chi.length;
 if(solo){
  const c=G.compagni.map((nome,i)=>({nome,parola:parole[i]})),q=c[Math.floor(r()*c.length)],vero=r()<.5;
  return{prima:c,per:[{da:null,nome:q.nome,parola:vero?q.parola:mescola(c.filter(x=>x!==q).map(x=>x.parola).concat(parole[4]),r)[0],vero}],fatte:[]};
 }
 for(;;){
  const fatte=[],per=chi.map((_,i)=>{const da=(i+1+Math.floor(r()*(n-1)))%n,c=r(),p=parole[i*2%parole.length],altra=parole[(i*2+1)%parole.length];
   if(c<.45){fatte.push({da,a:i,parola:p});return{da,parola:p,vero:true}}
   if(c<.72){fatte.push({da,a:i,parola:p});return{da,parola:altra,vero:false}}
   return{da,parola:p,vero:false}});
  if(per.some(q=>q.vero)&&per.some(q=>!q.vero))return{prima:null,per,fatte:mescola(fatte,r)};
 }
}
const RICHIAMO={
 nuovo:()=>({...INIZIO(),chi:[],risposte:{},da:0,esito:null}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id),apri=attesa=>{g.chi=ids;g.risposte={};g.da=x.ora+attesa},solo=()=>g.chi.length<2,dura=()=>TEMPI_R[Math.min(TEMPI_R.length-1,solo()?2:g.giro)];
  if(!g.via){const a=avvio(g,x,ids,()=>{g.max=cedimenti(ids.length);apri(primaR(ids.length))});return a}
  const C=()=>chiamateDi(G,g.id,S.c.seme,g.giro,g.chi);
  const chiudi=()=>{
   /* chi se n'è andato non conta; chi non ha deciso ha taciuto */
   const per=C().per,esito=g.chi.map((pid,i)=>({pid,ok:(g.risposte[pid]===1)===per[i].vero,vero:per[i].vero})).filter(q=>ids.includes(q.pid)),male=esito.filter(q=>!q.ok);
   g.esito=esito;g.errori+=male.length;g.giro++;if(g.errori>=g.max)g.fine='male';else if(g.giro>=giriR(g.quanti))g.fine='bene';else apri(primaR(ids.length)+1200);
   return{g,segna:{giro:g.giro,male:male.map(q=>q.pid)},...(male.length?{effetto:{eco:1}}:{})}};
  if(x.k==='batti'){
   if(!g.chi.some(i=>ids.includes(i))){apri(primaR(ids.length));return{g}}
   const fine=g.da+dura()+TOLLERA_R;if(x.ora>fine+6000||g.da>x.ora+8000){apri(primaR(ids.length));return{g}} // chi ospita si era fermato: il giro ricomincia
   return x.ora>fine||g.chi.every(i=>!ids.includes(i)||i in g.risposte)?chiudi():{nulla:true}}
  if(x.k!=='rispondi')return{errore:'Azione non disponibile'};
  if(x.da!==g.giro)return{nulla:true};if(x.v!==0&&x.v!==1)return{errore:'Risposta non valida'};
  if(!g.chi.includes(x.pid)||x.pid in g.risposte)return{nulla:true};
  g.risposte[x.pid]=x.v;return g.chi.every(i=>!ids.includes(i)||i in g.risposte)?chiudi():{g,segna:{pid:x.pid,deciso:true}};
 },
 vista(G,g,m,pid,S){
  const ids=m.map(p=>p.id),chi=g.via?g.chi:ids,n=Math.max(1,chi.length),i=chi.indexOf(pid),C=chi.length?chiamateDi(G,g.id,S.c.seme,g.giro,chi):null,q=C&&i>=0?C.per[i]:null,chiamo=j=>nomeDi(m,chi[j])||'…';
  return{...comune(G,g,ids,pid),max:g.via?g.max:cedimenti(n),giri:giriR(g.via?g.quanti:n),attesa:primaR(n)+(g.giro?1200:0),dura:TEMPI_R[Math.min(TEMPI_R.length-1,n<2?2:g.giro)],prima:C&&C.prima,
   voce:q?{nome:q.nome||chiamo(q.da),parola:q.parola}:null,fatte:C&&i>=0?C.fatte.filter(f=>f.da===i).map(f=>({nome:chiamo(f.a),parola:f.parola})):[],deciso:g.risposte[pid]??null,mancano:chi.filter(p=>ids.includes(p)&&!(p in g.risposte)).length,
   esito:g.esito?g.esito.map(e=>({nome:nomeDi(m,e.pid),mio:e.pid===pid,ok:e.ok,vero:e.vero})):null};
 },
 dette(G,g,m,pid,S){
  if(!g.via||g.fine||g.chi.length<2)return[];const i=g.chi.indexOf(pid);if(i<0)return[];const C=chiamateDi(G,g.id,S.c.seme,g.giro,g.chi),q=C.per[i],f=C.fatte.find(f=>f.da===q.da&&f.a===i);
  return[{nome:nomeDi(m,g.chi[q.da]),testo:f?`Ti ho chiamato io, ho detto: ${f.parola}`:'Io non ti ho chiamato'}]},
 compagno(G,g,m,salvo,S){if(!g.via)return pronti(g,m,salvo);if(g.fine)return null;const C=chiamateDi(G,g.id,S.c.seme,g.giro,g.chi),i=g.chi.findIndex(p=>p!==salvo&&!(p in g.risposte)&&m.some(q=>q.id===p));return i<0?null:{pid:g.chi[i],k:'rispondi',v:C.per[i].vero?1:0,da:g.giro}}
};

/* ---------- schiera ---------- */
/* Il fiato si calcola dal tempo, non a ogni battito: lo stato cambia (e viaggia in rete) solo quando succede qualcosa. */
const persone=n=>n===1?3:n===2?4:n,servono=k=>Math.ceil(k/2),DURATA=45000,SALE=12,VARCO=14,INDIETRO=5,OCCHIATA=6500,RIPRENDE=40,SPAZIO=22; // chi crolla lascia un buco nella fila
/* quanto stanca stare in piedi: con i cambi giusti la fila regge appena, che siano in tre o in otto */
const cala=k=>SALE*(k-servono(k))/(servono(k)+.9)*0.8;
const passoFiato=(p,v,fissa,k)=>p.su?-cala(k)*(fissa===v?1.9:1):SALE;
const fiatoA=(g,v,ora)=>{const p=g.fila[v],s=Math.max(0,ora-g.t)/1000;return Math.max(0,Math.min(100,p.f+passoFiato(p,v,g.fissa,g.fila.length)*s))};
const varcoA=(g,ora)=>{const s=Math.max(0,ora-g.t)/1000,su=g.fila.filter(p=>p.su).length;return Math.max(0,Math.min(100,g.varco+(su<servono(g.fila.length)?VARCO:-INDIETRO)*s))};
const SCHIERA={
 nuovo:()=>({...INIZIO(),fila:[],fissa:null,varco:0,t:0,da:0,occhi:0,resta:DURATA}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id);
  const scegli=()=>{const su=g.fila.map((p,v)=>v).filter(v=>g.fila[v].su&&v!==g.fissa);g.fissa=su.length?su[Math.floor(caso(['occhi',S.c.seme,g.occhi++].join(':'))()*su.length)]:null;g.cambia=0};
  if(!g.via)return avvio(g,x,ids,()=>{const k=persone(ids.length);g.fila=Array.from({length:k},(_,v)=>({su:v<servono(k)+1&&v<k,f:100}));g.t=x.ora+2500;g.max=1;g.occhi=0;scegli()});
  if(x.ora<g.t)return{nulla:true};
  if(x.ora-g.t>OCCHIATA*2){g.t=x.ora;return{g}} // lo sguardo cambia ogni sei secondi e mezzo: un silenzio così lungo è un telefono addormentato
  const ora=x.ora,fissa=()=>{const f=g.fila.map((_,v)=>fiatoA(g,v,ora)),w=varcoA(g,ora),s=ora-g.t;g.fila.forEach((p,v)=>{p.f=f[v]});g.varco=w;g.resta-=s;g.cambia=(g.cambia||0)+s;g.t=ora;g.giro++};
  if(x.k==='batti'){
   const cade=g.fila.findIndex((p,v)=>p.su&&fiatoA(g,v,ora)<=0),s=ora-g.t;
   if(varcoA(g,ora)>=100){fissa();g.errori=1;g.fine='male';return{g,segna:{varco:true},effetto:{eco:1}}}
   if(s>=g.resta){fissa();g.fine='bene';return{g,segna:{passata:true}}}
   if(cade>=0){fissa();g.fila[cade].su=false;g.fila[cade].giu=true;g.varco=Math.min(99,g.varco+SPAZIO);if(g.fissa===cade)scegli();return{g,segna:{cade}}}
   if((g.cambia||0)+s>=OCCHIATA||g.fissa===null&&g.fila.some(p=>p.su)&&s>800){fissa();scegli();return{g,segna:{occhi:g.fissa}}}
   return{nulla:true}}
  if(x.k!=='alza'&&x.k!=='siedi')return{errore:'Azione non disponibile'};
  if(!intero(x.v,g.fila.length))return{errore:'Posto non valido'};if(ids[x.v%ids.length]!==x.pid)return{errore:'Non sei tu'};
  const p=g.fila[x.v],su=x.k==='alza';if(p.su===su)return{nulla:true};
  if(su&&p.giu&&fiatoA(g,x.v,ora)<RIPRENDE)return{errore:'Non ha ancora ripreso fiato'};
  fissa();p.su=su;p.giu=false;if(!su&&g.fissa===x.v)scegli();return{g,segna:{posto:x.v,su}};
 },
 vista(G,g,m,pid){
  const ids=m.map(p=>p.id),n=Math.max(1,ids.length),fila=g.via?g.fila:Array.from({length:persone(n)},(_,v)=>({su:v<=servono(persone(n)),f:100})),k=fila.length,su=fila.filter(p=>p.su).length,altri=['','Ilwen','Aldous'];
  return{...comune(G,g,ids,pid),serve:servono(k),su,varco:g.varco,passo:su<servono(k)?VARCO:-INDIETRO,attesa:g.giro?0:2500,resta:g.resta,durata:DURATA,riprende:RIPRENDE,
   fila:fila.map((p,v)=>{const mio=ids[v%n]===pid;return{v,pid:v<n?ids[v]:null,nome:n===1&&v?altri[v]:nomeDi(m,ids[v%n])+(k>n&&n>1&&v>=n?' e '+altri[1+v%2]:''),mio,su:p.su,giu:!!p.giu,f:p.f,passo:passoFiato(p,v,g.fissa,g.fila.length),
    /* chi è fissato lo vedono gli altri, lui no. Da soli si vede tutto */
    fissato:g.via&&g.fissa===v&&(!mio||n<2)}})};
 },
 dette(G,g,m,pid){if(!g.via||g.fine||m.length<2||g.fissa===null)return[];const v=g.fissa,c=m[v%m.length];return c.id===pid?[{nome:m.find(p=>p.id!==pid).nome,testo:'Sta guardando te! Siediti, ti do il cambio'}]:[]},
 compagno(G,g,m,salvo,S,ora){
  if(!g.via)return pronti(g,m,salvo);if(g.fine||ora<g.t)return null;
  const mie=g.fila.map((p,v)=>({...p,v,pid:m[v%m.length].id,f:fiatoA(g,v,ora)})).filter(p=>p.pid!==salvo),su=g.fila.filter(p=>p.su).length,serve=servono(g.fila.length),fuori=mie.filter(p=>!p.su&&(!p.giu||p.f>=RIPRENDE)).sort((a,b)=>b.f-a.f)[0],stanco=mie.filter(p=>p.su).sort((a,b)=>(a.f-(g.fissa===a.v?30:0))-(b.f-(g.fissa===b.v?30:0)))[0];
  if(su<serve&&fuori&&fuori.f>15)return{pid:fuori.pid,k:'alza',v:fuori.v};
  if(su>serve&&stanco&&stanco.f<85)return{pid:stanco.pid,k:'siedi',v:stanco.v};
  if(su===serve&&stanco&&fuori&&fuori.f>stanco.f+25)return{pid:fuori.pid,k:'alza',v:fuori.v};
  return null}
};

/* ---------- bilico ---------- */
/* Dieci posti, cinque per parte: conta il peso per la distanza dalla catena. Una soluzione esatta c'è sempre; ne basta una quasi. */
const POSTI_B=[-5,-4,-3,-2,-1,1,2,3,4,5],REGGE=2,PROVE_B=3,pesiN=n=>Math.max(5,n);
const biliche={};
function bilicoDi(id,seme,k){
 const c=[id,seme,k].join(':');if(biliche[c])return biliche[c];const r=caso('bilico:'+c);
 for(;;){const posti=mescola([...POSTI_B.keys()],r).slice(0,k),pesi=posti.map(()=>2+Math.floor(r()*8));
  if(new Set(pesi).size<Math.min(4,k)||posti.reduce((s,p,i)=>s+POSTI_B[p]*pesi[i],0))continue;return biliche[c]={posti,pesi}}
}
const pende=(dove,pesi)=>dove.reduce((s,p,i)=>s+(p===null?0:POSTI_B[p]*pesi[i]),0);
const BILICO={
 nuovo:()=>({...INIZIO(),dove:[],si:{},esito:null}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id),a=avvio(g,x,ids,()=>{g.dove=Array(pesiN(ids.length)).fill(null);g.max=PROVE_B});if(a)return a;const k=g.dove.length;
  if(x.k==='metti'){
   if(!intero(x.v,k)||!(x.posto===null||x.posto===-1||intero(x.posto,POSTI_B.length)))return{errore:'Posto non valido'};
   if(ids[x.v%ids.length]!==x.pid)return{errore:'Quello lo muove qualcun altro'};
   const p=x.posto===-1?null:x.posto;if(g.dove[x.v]===p)return{nulla:true};
   if(p!==null){const chi=g.dove.indexOf(p);if(chi>=0){if(ids[chi%ids.length]!==x.pid)return{errore:'Lì c\'è già qualcuno'};g.dove[chi]=null}}
   g.dove[x.v]=p;g.si={};g.esito=null;return{g,segna:{pid:x.pid,metti:x.v,posto:p}}}
  if(x.k!=='passa')return{errore:'Azione non disponibile'};
  if(x.da!==g.giro)return{nulla:true};if(g.dove.includes(null))return{errore:'Dovete salirci tutti'};
  if(g.si[x.pid])return{nulla:true};g.si[x.pid]=1;if(!ids.every(i=>g.si[i]))return{g,segna:{pid:x.pid,si:true}};
  const q=pende(g.dove,bilicoDi(g.id,S.c.seme,k).pesi),ok=Math.abs(q)<=REGGE;g.giro++;g.si={};g.esito={lato:ok?0:Math.sign(q),molto:Math.abs(q)>12};
  if(ok)g.fine='bene';else{g.errori++;if(g.errori>=g.max)g.fine='male'}
  return{g,segna:{passata:ok,lato:Math.sign(q)},...(ok?{}:{effetto:{eco:1}})};
 },
 vista(G,g,m,pid,S){
  const ids=m.map(p=>p.id),n=Math.max(1,ids.length),k=g.via?g.dove.length:pesiN(n),L=bilicoDi(g.id,S.c.seme,k),dove=g.via?g.dove:Array(k).fill(null);
  return{...comune(G,g,ids,pid),max:PROVE_B,posti:POSTI_B,esito:g.esito,si:!!g.si[pid],mancano:m.filter(p=>!g.si[p.id]).map(p=>p.nome),pieno:!dove.includes(null),
   pesi:dove.map((p,v)=>{const mio=ids[v%n]===pid;return{v,p,mio,nome:n===1?(v?G.carichi[v-1]:nomeDi(m,pid)):v<n?nomeDi(m,ids[v]):G.carichi[v-n],di:v<n?'':nomeDi(m,ids[v%n]),kg:mio||g.fine?L.pesi[v]:null}})};
 },
 dette(G,g,m,pid,S){if(!g.via||g.fine||m.length<2)return[];const n=m.length,L=bilicoDi(g.id,S.c.seme,g.dove.length);return L.pesi.map((q,v)=>[q,v]).filter(([,v])=>m[v%n].id!==pid).map(([q,v])=>({nome:m[v%n].nome,testo:v<n?`Io peso ${q}`:`${G.carichi[v-n]}, ${q}`}))},
 compagno(G,g,m,salvo,S){
  if(!g.via)return pronti(g,m,salvo);if(g.fine)return null;const n=m.length,L=bilicoDi(g.id,S.c.seme,g.dove.length),v=g.dove.findIndex((p,v)=>m[v%n].id!==salvo&&p!==L.posti[v]&&(!g.dove.includes(L.posti[v])||m[g.dove.indexOf(L.posti[v])%n].id===m[v%n].id));
  if(v>=0)return{pid:m[v%n].id,k:'metti',v,posto:L.posti[v]};
  if(g.dove.includes(null)||salvo&&!g.si[salvo])return null;const p=m.find(p=>p.id!==salvo&&!g.si[p.id]);return p?{pid:p.id,k:'passa',da:g.giro}:null}
};

/* ---------- tasselli ---------- */
/* La crepa nasce già divisa in pietre, poi le pietre si girano a caso. Coordinate: colonna + riga*COL. */
const COL=13,RIG=4,pietreN=n=>Math.max(5,Math.min(8,n)),toglie=n=>n<=3?5:7;
const crepe={};
const gira=(f,q)=>{let l=f.map(([x,y])=>[x,y]);for(let i=0;i<q;i++)l=l.map(([x,y])=>[-y,x]);const a=Math.min(...l.map(c=>c[0])),b=Math.min(...l.map(c=>c[1]));return l.map(([x,y])=>[x-a,y-b]).sort((p,r)=>p[1]-r[1]||p[0]-r[0])};
const firma=f=>[0,1,2,3].map(q=>gira(f,q).join('|')).sort()[0];
function crepaDi(id,seme,k){
 const c=[id,seme,k].join(':');if(crepe[c])return crepe[c];const r=caso('crepa:'+c),dentro=(x,y)=>x>=0&&y>=0&&x<COL&&y<RIG;
 for(;;){
  const presa=new Set(),pietre=[],vicine=l=>l.flatMap(p=>[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[p%COL+a,Math.floor(p/COL)+b]).filter(([x,y])=>dentro(x,y)).map(([x,y])=>y*COL+x)).filter(p=>!presa.has(p)&&!l.includes(p));
  let da=Math.floor(r()*RIG)*COL;
  for(let i=0;i<k;i++){
   const quante=k>=8?3+Math.floor(r()*3):4+Math.floor(r()*2),l=[da];
   while(l.length<quante){const v=vicine(l);if(!v.length)break;l.push(v[Math.floor(r()*v.length)])}
   if(l.length<3)break;l.forEach(p=>presa.add(p));pietre.push(l);
   /* la prossima comincia dal bordo più a destra: la crepa va avanti, non si ammucchia */
   const v=vicine([...presa]).filter(p=>!presa.has(p)).sort((a,b)=>b%COL-a%COL);if(!v.length)break;da=v[Math.floor(r()*Math.min(3,v.length))];
  }
  if(pietre.length<k||new Set(pietre.map(l=>firma(l.map(p=>[p%COL,Math.floor(p/COL)])))).size<Math.min(k,5))continue;
  const casi=mescola(pietre,r).map(l=>{const xy=l.map(p=>[p%COL,Math.floor(p/COL)]),x=Math.min(...xy.map(c=>c[0])),y=Math.min(...xy.map(c=>c[1])),q=Math.floor(r()*4),forma=gira(xy,q);return{forma,giusta:{p:y*COL+x,q:(4-q)%4}}});
  return crepe[c]={celle:[...presa].sort((a,b)=>a-b),pietre:casi};
 }
}
const copre=(L,v,posto,q)=>gira(L.pietre[v].forma,q).map(([x,y])=>{const X=posto%COL+x,Y=Math.floor(posto/COL)+y;return X<COL&&Y<RIG?Y*COL+X:-1});
const TASSELLI={
 nuovo:()=>({...INIZIO(),messe:[]}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id),a=avvio(g,x,ids,()=>{g.messe=Array(pietreN(ids.length)).fill(null);g.max=toglie(ids.length)});if(a)return a;const k=g.messe.length,L=crepaDi(g.id,S.c.seme,k);
  if(x.k!=='posa'&&x.k!=='leva')return{errore:'Azione non disponibile'};if(!intero(x.v,k))return{errore:'Pietra non valida'};
  if(ids[x.v%ids.length]!==x.pid)return{errore:'Quella pietra ce l\'ha in mano qualcun altro'};if(x.da!==g.giro)return x.k==='posa'&&!g.messe[x.v]?{errore:'La crepa è cambiata: riprova'}:{nulla:true};
  if(x.k==='leva'){if(!g.messe[x.v])return{nulla:true};g.messe[x.v]=null;g.errori++;g.giro++;if(g.errori>=g.max)g.fine='male';return{g,segna:{pid:x.pid,leva:x.v},...(g.fine?{effetto:{eco:1}}:{})}}
  if(g.messe[x.v])return{nulla:true};if(!intero(x.posto,COL*RIG)||!intero(x.leva,4))return{errore:'Posto non valido'};
  const piene=new Set(g.messe.flatMap((q,v)=>q?copre(L,v,q.p,q.q):[])),l=copre(L,x.v,x.posto,x.leva);
  if(!l.every(p=>L.celle.includes(p)&&!piene.has(p)))return{errore:'Lì non entra'};
  g.messe[x.v]={p:x.posto,q:x.leva};g.giro++;if(g.messe.every(Boolean))g.fine='bene';return{g,segna:{pid:x.pid,posa:x.v}};
 },
 vista(G,g,m,pid,S){
  const ids=m.map(p=>p.id),n=Math.max(1,ids.length),k=g.via?g.messe.length:pietreN(n),L=crepaDi(g.id,S.c.seme,k),messe=g.via?g.messe:Array(k).fill(null);
  return{...comune(G,g,ids,pid),max:g.via?g.max:toglie(n),cols:COL,rows:RIG,celle:L.celle,pietre:L.pietre.map((q,v)=>({v,forma:q.forma,mia:ids[v%n]===pid,di:nomeDi(m,ids[v%n]),messa:messe[v],copre:messe[v]?copre(L,v,messe[v].p,messe[v].q):[]}))};
 },
 dette:()=>[],
 compagno(G,g,m,salvo,S){if(!g.via)return pronti(g,m,salvo);if(g.fine)return null;const L=crepaDi(g.id,S.c.seme,g.messe.length),piene=new Set(g.messe.flatMap((q,v)=>q?copre(L,v,q.p,q.q):[])),v=g.messe.findIndex((q,v)=>!q&&m[v%m.length].id!==salvo&&copre(L,v,L.pietre[v].giusta.p,L.pietre[v].giusta.q).every(p=>!piene.has(p)));
  return v<0?null:{pid:m[v%m.length].id,k:'posa',v,posto:L.pietre[v].giusta.p,leva:L.pietre[v].giusta.q,da:g.giro}}
};

/* ---------- tazze ---------- */
/* Tre mani: tre tazze, poi quattro. Ogni scambio lo vede una persona sola; da soli si vedono tutti, ma più in fretta. */
const MANI_T=[{tazze:3,scambi:5,passo:2600},{tazze:3,scambi:7,passo:2200},{tazze:4,scambi:7,passo:2100}],GIUSTE=3,PRIMA_T=3600,distratti=n=>n<=4?2:3,PASSO_SOLO=[720,580,520];
function giocoTazze(id,seme,giro,giuste,n){
 const M=MANI_T[Math.min(giuste,MANI_T.length-1)],r=caso(['tazze',id,seme,giro].join(':')),parte=Math.floor(r()*M.tazze),l=[],scambi=n<2?M.scambi+2:Math.max(M.scambi,Math.min(n,8));let dove=parte;
 while(l.length<scambi){const a=Math.floor(r()*M.tazze),b=Math.floor(r()*M.tazze);if(a>=b)continue;const u=l[l.length-1];if(u&&u[0]===a&&u[1]===b)continue;l.push([a,b])}
 for(const [a,b] of l)dove=dove===a?b:dove===b?a:dove;
 const vede=[];while(vede.length<l.length)vede.push(...mescola([...Array(Math.max(1,n)).keys()],r));
 return{tazze:M.tazze,passo:n<2?PASSO_SOLO[Math.min(giuste,2)]:M.passo,parte,scambi:l,dove,vede:vede.slice(0,l.length)};
}
const TAZZE={
 nuovo:()=>({...INIZIO(),giuste:0,da:0,chi:[],esito:null}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id),apri=()=>{g.chi=ids;g.da=x.ora},a=avvio(g,x,ids,()=>{g.max=distratti(ids.length);apri()});if(a)return a;
  if(x.k!=='alza')return{errore:'Azione non disponibile'};if(x.da!==g.giro)return{nulla:true};
  const L=giocoTazze(g.id,S.c.seme,g.giro,g.giuste,g.chi.length),chi=ids.includes(g.chi[g.giro%g.chi.length])?g.chi[g.giro%g.chi.length]:ids[0];
  if(!intero(x.v,L.tazze))return{errore:'Tazza non valida'};if(chi!==x.pid)return{errore:'Venn guarda qualcun altro'};
  if(x.ora<g.da+PRIMA_T+L.scambi.length*L.passo-1500&&x.ora>=g.da)return{errore:'Le mani di Venn si muovono ancora'};
  const ok=x.v===L.dove;g.esito={ok,v:x.v,dove:L.dove};g.giro++;if(ok)g.giuste++;else g.errori++;if(g.giuste>=GIUSTE)g.fine='bene';else if(g.errori>=g.max)g.fine='male';else apri();
  return{g,segna:{pid:x.pid,alza:x.v,dove:L.dove,ok},...(ok?{}:{effetto:{eco:1}})};
 },
 vista(G,g,m,pid,S){
  const ids=m.map(p=>p.id),chi=g.via?g.chi:ids,n=Math.max(1,chi.length),L=giocoTazze(g.id,S.c.seme,g.giro,g.giuste,n),alza=ids.includes(chi[g.giro%n])?chi[g.giro%n]:ids[0];
  return{...comune(G,g,ids,pid),max:g.via?g.max:distratti(n),giuste:g.giuste,mani:GIUSTE,tazze:L.tazze,passo:L.passo,prima:PRIMA_T,parte:L.parte,esito:g.esito,tocca:alza===pid,chi:nomeDi(m,alza),
   scambi:L.scambi.map((s,j)=>{const io=n<2||chi[L.vede[j]]===pid||!ids.includes(chi[L.vede[j]]);return io?s:null})};
 },
 dette(G,g,m,pid,S){if(!g.via||g.fine||g.chi.length<2)return[];const L=giocoTazze(g.id,S.c.seme,g.giro,g.giuste,g.chi.length);return L.scambi.map(([a,b],j)=>({nome:nomeDi(m,g.chi[L.vede[j]]),testo:`${a+1} con ${b+1}`,j,mia:g.chi[L.vede[j]]===pid})).filter(q=>!q.mia)},
 compagno(G,g,m,salvo,S,ora){if(!g.via)return pronti(g,m,salvo);if(g.fine)return null;const L=giocoTazze(g.id,S.c.seme,g.giro,g.giuste,g.chi.length),c=g.chi[g.giro%g.chi.length],chi=m.some(p=>p.id===c)?c:m[0].id;
  return chi===salvo||ora<g.da+PRIMA_T+L.scambi.length*L.passo?null:{pid:chi,k:'alza',v:L.dove,da:g.giro}}
};

/* ---------- cerchi ---------- */
/* Si toglie quanti nomi si vuole da un cerchio solo. Con la mossa giusta (xor zero) chi comincia vince sempre; il dio sa giocare, ma ha sonno. */
const PARTITE=[[1,3,4],[2,3,5],[3,4,5]],SONNO=[.5,.35,.25],xor=l=>l.reduce((a,b)=>a^b,0);
const mosseDi=l=>l.flatMap((k,c)=>Array.from({length:k},(_,i)=>({c,q:i+1})));
const bit=(m,q)=>{let r=0;for(let i=11;i>=0&&q>0;i--)if(m>>i&1){r|=1<<i;q--}return r},conta=m=>{let k=0;for(;m;m&=m-1)k++;return k};
const buona=l=>{const x=xor(l);if(!x)return null;const c=l.findIndex(k=>(k^x)<k);return{c,q:l[c]-(l[c]^x)}};
const CERCHI={
 nuovo:()=>({...INIZIO(),cerchi:[],restano:[],mossa:0,lui:null}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id),apri=()=>{g.cerchi=PARTITE[Math.min(g.errori,2)].slice();g.restano=g.cerchi.map(k=>(1<<k)-1);g.lui=null},a=avvio(g,x,ids,()=>{g.max=3;apri()});if(a)return a;
  if(x.k!=='prendi')return{errore:'Azione non disponibile'};if(x.da!==g.giro)return{nulla:true};
  if(ids[g.mossa%ids.length]!==x.pid)return{errore:'Adesso allunga la mano qualcun altro'};
  if(!intero(x.v,g.cerchi.length)||!Number.isInteger(x.posto)||x.posto<1||(x.posto&~g.restano[x.v]))return{errore:'Mossa non valida'};
  const togli=(c,m)=>{g.restano[c]&=~m;g.cerchi[c]=conta(g.restano[c]);return{c,q:conta(m),m}};
  const tolti=togli(x.v,x.posto);g.giro++;g.mossa++;
  if(!g.cerchi.some(Boolean)){g.lui=null;g.fine='bene';return{g,segna:{pid:x.pid,tolti}}}
  const r=caso(['rospo',S.c.seme,g.giro].join(':')),tutte=mosseDi(g.cerchi),giusta=buona(g.cerchi),ultima=tutte.find(q=>g.cerchi.every((k,c)=>c===q.c?k===q.q:!k)),sua=ultima||(giusta&&r()>=SONNO[Math.min(g.errori,2)]?giusta:tutte[Math.floor(r()*tutte.length)]);
  g.lui=togli(sua.c,bit(g.restano[sua.c],sua.q));
  if(!g.cerchi.some(Boolean)){const sue=g.lui;g.errori++;if(g.errori>=g.max){g.fine='male';return{g,segna:{pid:x.pid,tolti,lui:sue,persa:true},effetto:{eco:1}}}apri();return{g,segna:{pid:x.pid,tolti,lui:sue,persa:true},effetto:{eco:1}}}
  return{g,segna:{pid:x.pid,tolti,lui:g.lui}};
 },
 vista(G,g,m,pid){
  const ids=m.map(p=>p.id),n=Math.max(1,ids.length),chi=ids[g.mossa%n];
  return{...comune(G,g,ids,pid),max:3,cerchi:g.via?g.cerchi:PARTITE[0],restano:g.via?g.restano:PARTITE[0].map(k=>(1<<k)-1),pieni:PARTITE[Math.min(g.errori,2)],nomi:G.nomi,lui:g.lui,tocca:chi===pid,chi:nomeDi(m,chi),consiglio:g.errori?G.consigli[Math.min(g.errori,G.consigli.length)-1]:null};
 },
 dette(G,g,m,pid){if(!g.via||g.fine||m.length<2)return[];const b=buona(g.cerchi);return b&&m[g.mossa%m.length].id===pid?[{nome:m.find(p=>p.id!==pid).nome,testo:`Io ne prenderei ${b.q} dal ${['primo','secondo','terzo'][b.c]}`}]:[]},
 compagno(G,g,m,salvo){if(!g.via)return pronti(g,m,salvo);if(g.fine)return null;const p=m[g.mossa%m.length];if(p.id===salvo)return null;const q=buona(g.cerchi)||mosseDi(g.cerchi)[0];return{pid:p.id,k:'prendi',v:q.c,posto:bit(g.restano[q.c],q.q),da:g.giro}}
};

const NUOVI={richiamo:RICHIAMO,schiera:SCHIERA,bilico:BILICO,tasselli:TASSELLI,tazze:TAZZE,cerchi:CERCHI},API={NUOVI,chiamateDi,fiatoA,varcoA,servono,persone,bilicoDi,pende,POSTI_B,crepaDi,copre,gira,pietreN,giocoTazze,PARTITE,buona,xor,bit};
Object.assign(TIPI,NUOVI);
if(node)module.exports=API;else root.SQ_SQUADRA5E_QUARTA=API;
})(typeof globalThis!=='undefined'?globalThis:this);
