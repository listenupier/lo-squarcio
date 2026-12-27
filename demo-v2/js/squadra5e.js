/* Il Baratro — giochi di squadra, seconda serie: le regole, senza schermo e senza rete.
   «labirinto»: una pedina sola su una pianta di punti; ognuno vede pericoli diversi e può spingerla solo in certe direzioni.
   «candele»: ognuno ha candele di altezza diversa; si accendono dalla più bassa alla più alta, senza dirsi niente.
   «nomi»: a turno si dice un nome non ancora detto; il tavolo è l'unica memoria.
   «ritmo»: ognuno batte solo i suoi battiti, mentre il polso si sente sempre meno.
   «registro»: frasi sulla storia di questo tavolo, vere o cambiate; si risponde tutti insieme.
   «corde»: uno tiene la testa fuori e vede il guardiano, gli altri sott'acqua vedono le corde; il via lo dà chi vede.
   «stella»: si cammina finché la folla canta e ci si ferma quando tace; uno solo vede arrivare il silenzio.
   «indizi»: una fila da ricostruire; ogni telefono ha indizi diversi, e si incide solo se sono tutti d'accordo.
   «specchi»: un raggio da portare su due nomi voltando schegge, ognuno le sue; chi dorme lo sa un telefono solo.
   «conchiglie»: ogni voce è rotta in due, in mano a due persone; si riconoscono a orecchio.
   «lettere»: uno legge chi era, gli altri hanno le lettere del nome; si incide una lettera a testa.
   js/giochi5e.js li chiama attraverso TIPI; contenuti in js/content/giochi_v2.js, schermo in js/squadra.js.
   Ogni tipo: nuovo() stato di partenza, agisci(G,g,x,S) -> {errore}|{nulla}|{g,segna?,effetto?} (nello stato id, tipo, n, salta, ultimo e fine sono della cornice), vista(), dette() e compagno() per la demo e le prove. */
(function(root){
'use strict';
const caso=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}
 return()=>{h=(h+0x6D2B79F5)|0;let x=Math.imul(h^(h>>>15),1|h);x=(x+Math.imul(x^(x>>>7),61|x))^x;return((x^(x>>>14))>>>0)/4294967296}};
const mescola=(l,r)=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};

/* ---------- labirinto ---------- */
const DIR=[{nome:'Su',dx:0,dy:-1},{nome:'Giù',dx:0,dy:1},{nome:'Sinistra',dx:-1,dy:0},{nome:'Destra',dx:1,dy:0}];
/* chi spinge dove: in due una coppia a testa, in tre uno ne ha due, da quattro in su una a testa (e si ripetono) */
const mieDirezioni=(i,n)=>n<=1?[0,1,2,3]:n===2?(i?[2,3]:[0,1]):n===3?[[0,1],[2],[3]][i]:[i%4];
const COLONNE='ABCDEFGHIJ',casa=(L,p)=>COLONNE[p%L.cols]+(Math.floor(p/L.cols)+1);
const passo=(L,p,d)=>{const x=p%L.cols+DIR[d].dx,y=Math.floor(p/L.cols)+DIR[d].dy;return x<0||y<0||x>=L.cols||y>=L.rows?-1:y*L.cols+x};
/* distanze da p evitando «muri»; il ritorno serve anche al compagno finto per scegliere la mossa */
function distanze(L,p,muri){const d={[p]:0},coda=[p];while(coda.length){const q=coda.shift();for(let k=0;k<4;k++){const z=passo(L,q,k);if(z<0||muri.has(z)||z in d)continue;d[z]=d[q]+1;coda.push(z)}}return d}
const piante={};
/* La pianta di questa partita: partenza in basso a sinistra, uscita in alto a destra, tre soste, pericoli che non chiudono mai la strada
   ma tagliano quella dritta. */
function pianta(G,id,seme){
 const k=id+':'+seme;if(piante[k])return piante[k];const r=caso(k),L={cols:G.cols,rows:G.rows},N=L.cols*L.rows;
 const lontani=(a,b)=>Math.abs(a%L.cols-b%L.cols)+Math.abs(Math.floor(a/L.cols)-Math.floor(b/L.cols));
 for(let giro=0;;giro++){
  const via=(L.rows-1)*L.cols,uscita=L.cols-1,liberi=mescola([...Array(N).keys()].filter(p=>p!==via&&p!==uscita),r),soste=[];
  for(const p of liberi){if(soste.length===G.soste)break;if([via,uscita,...soste].every(q=>lontani(p,q)>=(giro>300?1:2)))soste.push(p)}
  const fermi=[via,uscita,...soste],pericoli=liberi.filter(p=>!soste.includes(p)).slice(0,G.pericoli),d=distanze(L,via,new Set(pericoli));
  /* un pericolo per ogni punto fermo fra le case accanto: chi va dritto senza chiedere ci sbatte */
  const vicini=pericoli.filter(p=>fermi.some(q=>lontani(p,q)===1)).length;
  if(soste.length===G.soste&&fermi.every(p=>p in d)&&vicini>=Math.min(5,G.pericoli)||giro>2000)return piante[k]={...L,via,uscita,soste,pericoli};
 }
}
const LABIRINTO={
 nuovo:()=>({pos:null,prese:[],visti:[],traccia:[],respiro:3}),
 agisci(G,g,x,S){
  const L=pianta(G,g.id,S.c.seme),ids=x.m.map(p=>p.id),i=ids.indexOf(x.pid),pos=g.pos===null?L.via:g.pos;
  if(x.k==='batti')return{nulla:true};
  if(x.k==='riguarda'){if(ids.length>1)return{errore:'La strada la vedono gli altri: chiedetela'};if(g.respiro<2)return{errore:G.ultimo};g.respiro--;g.sguardi=(g.sguardi||0)+1;return{g,segna:{}}}
  if(x.k!=='passo')return{errore:'Azione non disponibile'};
  if(!Number.isInteger(x.v)||!DIR[x.v])return{errore:'Direzione non valida'};
  if(!mieDirezioni(i,ids.length).includes(x.v))return{errore:'Da quella parte spinge qualcun altro'};
  /* mossa pensata per una casa dove la pedina non è più: due dita insieme, o la rete che la ripete */
  if(x.da!==pos)return{nulla:true};
  const z=passo(L,pos,x.v);if(z<0)return{errore:'Di là il foglio finisce'};
  if(L.pericoli.includes(z)){g.pos=pos;g.respiro--;if(!g.visti.includes(z))g.visti.push(z);if(g.respiro<=0)g.fine='male';return{g,segna:{male:z},effetto:{eco:1}}}
  g.traccia=[...g.traccia,pos].slice(-60);g.pos=z;let sosta=null;if(L.soste.includes(z)&&!g.prese.includes(z)){g.prese.push(z);sosta=z}
  if(z===L.uscita&&g.prese.length===L.soste.length)g.fine='bene';
  return{g,segna:{a:z,sosta}};
 },
 vista(G,g,m,pid,S){
  const L=pianta(G,g.id,S.c.seme),ids=m.map(p=>p.id),n=ids.length,i=Math.max(0,ids.indexOf(pid)),nomi=[...m.map(p=>p.nome),...G.nomi].slice(0,L.soste.length);
  const punto=p=>({p,x:p%L.cols,y:Math.floor(p/L.cols),casa:casa(L,p)});
  return{cols:L.cols,rows:L.rows,aspetto:G.aspetto,pos:g.pos===null?L.via:g.pos,uscita:L.uscita,soste:L.soste.map((p,j)=>({...punto(p),nome:nomi[j],presa:g.prese.includes(p)})),
   pericoli:L.pericoli.filter((p,j)=>n<2||j%n===i).map(punto),visti:g.visti.map(punto),coperti:n<2,sguardi:g.sguardi||0,traccia:g.traccia,direzioni:mieDirezioni(i,n).map(d=>({d,nome:DIR[d].nome,puo:passo(L,g.pos===null?L.via:g.pos,d)>=0})),
   respiro:g.respiro,respiroMax:3,sbaglio:G.sbaglio,parole:G.parole};
 },
 dette(G,g,m,pid,S){const L=pianta(G,g.id,S.c.seme),ids=m.map(p=>p.id),n=ids.length,pos=g.pos===null?L.via:g.pos;
  return L.pericoli.map((p,j)=>[p,m[j%n]]).filter(([p,c])=>c.id!==pid&&!g.visti.includes(p)&&Math.abs(p%L.cols-pos%L.cols)+Math.abs(Math.floor(p/L.cols)-Math.floor(pos/L.cols))<=2).map(([p,c])=>({nome:c.nome,testo:`Non passate da ${casa(L,p)}`}))},
 compagno(G,g,m,salvo,S){const L=pianta(G,g.id,S.c.seme),ids=m.map(p=>p.id),pos=g.pos===null?L.via:g.pos,mete=L.soste.filter(p=>!g.prese.includes(p)),muri=new Set(L.pericoli),da=distanze(L,pos,muri),
   meta=(mete.length?mete:[L.uscita]).slice().sort((a,b)=>da[a]-da[b])[0],d=distanze(L,meta,muri),v=[0,1,2,3].find(k=>{const z=passo(L,pos,k);return z>=0&&!muri.has(z)&&d[z]===d[pos]-1});
  const chi=ids.find((id,i)=>id!==salvo&&mieDirezioni(i,ids.length).includes(v));return chi?{pid:chi,k:'passo',v,da:pos}:null}
};

/* ---------- candele ---------- */
const OSPITE='_n',ALTEZZE=100,PASSO=230,PAUSA=3200,FERMO=6000;
const giriDi=n=>n<=2?[2,3,4]:n<=4?[1,2,3]:[1,2];
const errori=n=>n<=4?3:4;
function dai(g,ids,ora,rng){
 const n=giriDi(ids.length)[g.giro],chi=ids.length<2?[...ids,OSPITE]:ids,usati=new Set();g.mani={};
 for(const id of chi)g.mani[id]=[];
 for(let k=0;k<n;k++)for(const id of chi){let v;do v=1+Math.floor(rng()*ALTEZZE);while(usati.has(v));usati.add(v);g.mani[id].push(v)}
 for(const id of chi)g.mani[id].sort((a,b)=>a-b);
 g.accese=[];g.alta=0;g.da=ora+PAUSA;g.quando=ora;
}
const CANDELE={
 nuovo:()=>({via:false,pronti:{},giro:0,giri:0,mani:{},accese:[],alta:0,errori:0,max:3}),
 agisci(G,g,x){
  const ids=x.m.map(p=>p.id),io=x.pid;
  if(x.k==='pronto'){if(g.via)return{nulla:true};g.pronti[io]=1}
  if(!g.via){if(!ids.length||!ids.every(i=>g.pronti[i]))return x.k==='pronto'?{g}:x.k==='batti'?{nulla:true}:{errore:'Aspettate che siano tutti pronti'};
   g.via=true;g.giri=giriDi(ids.length).length;g.max=errori(ids.length);dai(g,ids,x.ora,x.rng);return{g,segna:{via:true}}}
  /* chi è uscito porta via le sue candele; chi arriva ne avrà al giro dopo */
  const usciti=Object.keys(g.mani).filter(id=>id!==OSPITE&&!ids.includes(id)&&g.mani[id].length);for(const id of usciti)g.mani[id]=[];
  const finito=()=>Object.values(g.mani).every(l=>!l.length),avanti=()=>{if(!finito())return;if(g.giro+1>=g.giri){g.fine='bene';return}g.giro++;dai(g,ids,x.ora,x.rng)};
  if(usciti.length&&finito()){avanti();return{g,segna:{cambio:true}}}
  const accendi=(id,v)=>{
   g.mani[id]=g.mani[id].filter(w=>w!==v);const storte=[];
   for(const [p,l] of Object.entries(g.mani)){for(const w of l)if(w<v)storte.push({v:w,pid:p});g.mani[p]=l.filter(w=>w>v)}
   for(const s of storte.sort((a,b)=>a.v-b.v))g.accese.push({...s,storta:1});
   g.accese.push({v,pid:id});g.alta=v;g.da=x.ora;if(storte.length){g.errori++;if(g.errori>=g.max)g.fine='male'}
   const giro=g.giro;if(!g.fine)avanti();
   return{g,segna:{pid:id,v,storte:storte.length,giroNuovo:!g.fine&&g.giro!==giro}};
  };
  if(x.k==='batti'){
   const l=g.mani[OSPITE]||[];if(!l.length)return usciti.length?{g,segna:{cambio:true}}:{nulla:true};
   const quando=g.da+(l[0]-g.alta)*PASSO;if(x.ora<quando&&g.da<=x.ora+PAUSA+1000)return{nulla:true};
   /* chi ospita si era fermato: la mano ricomincia ad aspettare, senza colpa */
   if(x.ora>quando+FERMO||g.da>x.ora+PAUSA+1000){g.da=x.ora;return{g}}
   return accendi(OSPITE,l[0]);
  }
  if(x.k!=='accendi')return{errore:'Azione non disponibile'};
  const mie=g.mani[io]||[];if(!mie.length||!mie.includes(x.v))return{nulla:true}; // già accesa: un doppio tocco, o la rete che la ripete
  if(x.v!==mie[0])return{errore:'Prima la più bassa delle tue'};
  if(x.ora<g.quando+800)return{errore:'Guardale, prima'};
  return accendi(io,x.v);
 },
 vista(G,g,m,pid){
  const ids=m.map(p=>p.id),n=ids.length,nome=id=>id===OSPITE?G.ospite:(m.find(p=>p.id===id)||{}).nome||'';
  return{via:g.via,pronto:!!g.pronti[pid],pronti:ids.filter(p=>g.pronti[p]).length,giro:g.giro+1,giri:g.via?g.giri:giriDi(n).length,giroN:g.giro,mie:(g.mani[pid]||[]).slice(),altezze:ALTEZZE,
   accese:g.accese.map(a=>({v:a.v,storta:!!a.storta,nome:nome(a.pid),mia:a.pid===pid})),altri:Object.entries(g.mani).filter(([id])=>id!==pid).map(([id,l])=>({nome:nome(id),n:l.length})),errori:g.errori,max:g.via?g.max:errori(n),sbaglio:G.sbaglio,parole:G.parole};
 },
 dette:()=>[], // qui nessuno parla
 compagno(G,g,m,salvo,S,ora){if(!g.via)return m.filter(p=>p.id!==salvo&&!g.pronti[p.id]).map(p=>({pid:p.id,k:'pronto'}))[0]||null;
  const l=Object.entries(g.mani).filter(([id,l])=>id!==salvo&&id!==OSPITE&&l.length).map(([pid,l])=>({pid,k:'accendi',v:l[0]})).sort((a,b)=>a.v-b.v)[0];
  return l&&ora>=g.da+(l.v-g.alta)*PASSO?l:null}
};

/* ---------- nomi ---------- */
/* A turno si dice un nome che nessuno ha ancora detto. Chi recita ne vede quattro sul suo telefono; la memoria di quelli già detti
   ce l'ha solo il tavolo. I nomi stanno a coppie che si somigliano: nomi[2k] e nomi[2k+1]. */
const TEMPO=11000,TOLLERA=900,SOSTA=6000;
const quantiNomi=n=>n<=1?10:n<=3?12:n<=5?15:16,voci=n=>n<=4?3:4;
function scegliNomi(G,g,rng){
 const tot=G.nomi.length,detti=g.detti,muti=[...Array(tot).keys()].filter(i=>!detti.includes(i)),gemello=i=>i^1;
 /* l'ultimo detto si vede ancora a galla: non conta come ricordo */
 const vecchi=mescola(detti.length>2?detti.slice(0,-1):detti,rng).slice(0,Math.min(3,Math.floor((detti.length+1)/2)));
 /* il nome buono somiglia, se si può, a uno già detto: è lì che ci si confonde */
 const simili=muti.filter(i=>detti.includes(gemello(i))),buoni=[...mescola(simili,rng),...mescola(muti.filter(i=>!simili.includes(i)),rng)].slice(0,4-vecchi.length);
 g.scelte=mescola([...vecchi,...buoni],rng);
}
const NOMI={
 nuovo:()=>({via:false,pronti:{},detti:[],chi:null,scelte:[],turno:0,da:0,respiro:0,max:0,meta:0,ultimoNome:null}),
 agisci(G,g,x){
  const ids=x.m.map(p=>p.id);
  const tocca=(dopo,attesa)=>{const i=ids.indexOf(dopo);g.chi=ids[(i+1)%ids.length];g.turno++;g.da=x.ora+(attesa||0);scegliNomi(G,g,x.rng)};
  if(x.k==='pronto'){if(g.via)return{nulla:true};g.pronti[x.pid]=1}
  if(!g.via){if(!ids.length||!ids.every(i=>g.pronti[i]))return x.k==='pronto'?{g}:x.k==='batti'?{nulla:true}:{errore:'Aspettate che siano tutti nell\'acqua'};
   g.via=true;g.meta=quantiNomi(ids.length);g.respiro=g.max=voci(ids.length);tocca(ids[ids.length-1],2500);return{g,segna:{via:true}}}
  if(!ids.length)return{nulla:true};
  if(!ids.includes(g.chi)){tocca(null);return{g,segna:{cambio:true}}} // chi recitava è uscito: tocca a un altro, senza colpa
  if(x.k==='batti'){
   const fine=g.da+TEMPO+TOLLERA;if(x.ora<=fine&&g.da<=x.ora+4000)return{nulla:true};
   if(x.ora>fine+SOSTA||g.da>x.ora+4000){g.da=x.ora;return{g}} // chi ospita si era fermato: il respiro ricomincia
   const pid=g.chi;g.respiro--;if(g.respiro<=0)g.fine='male';else tocca(pid);return{g,segna:{pid,muto:true}};
  }
  if(x.k!=='dici')return{errore:'Azione non disponibile'};
  if(x.da!==g.turno)return{nulla:true}; // il dito, o la rete, arriva su un turno già passato
  if(x.pid!==g.chi)return{errore:'Adesso recita qualcun altro'};
  if(!g.scelte.includes(x.v))return{errore:'Non è uno dei tuoi nomi'};
  if(g.detti.includes(x.v)){g.respiro--;if(g.respiro<=0)g.fine='male';else tocca(x.pid,900);return{g,segna:{pid:x.pid,male:x.v},effetto:{eco:1}}}
  g.detti.push(x.v);if(g.detti.length>=g.meta)g.fine='bene';else tocca(x.pid,900);
  return{g,segna:{pid:x.pid,v:x.v}};
 },
 vista(G,g,m,pid){
  const ids=m.map(p=>p.id),n=ids.length,i=ids.indexOf(g.chi),mio=g.chi===pid,u=g.ultimo;
  return{via:g.via,pronto:!!g.pronti[pid],pronti:ids.filter(p=>g.pronti[p]).length,turno:g.turno,chi:g.chi,mio,dopo:n>1&&i>=0?ids[(i+1)%n]:null,
   scelte:g.via&&mio&&!g.fine?g.scelte.map(v=>({v,nome:G.nomi[v]})):[],detto:u&&(u.v!==undefined||u.male!==undefined)?{n:u.n,pid:u.pid,nome:G.nomi[u.v!==undefined?u.v:u.male],male:u.male!==undefined}:null,
   fatti:g.detti.length,meta:g.via?g.meta:quantiNomi(n),respiro:g.via?g.respiro:voci(n),respiroMax:g.via?g.max:voci(n),dura:TEMPO,sbaglio:G.sbaglio,parole:G.parole};
 },
 /* i compagni finti si ricordano tutto, e lo dicono */
 dette(G,g,m,pid){if(!g.via||g.chi!==pid)return[];const altri=m.filter(p=>p.id!==pid);return altri.length?g.scelte.filter(v=>g.detti.includes(v)).slice(0,1).map((v,i)=>({nome:altri[(g.turno+i)%altri.length].nome,testo:`${G.nomi[v]} è già stato detto`})):[]},
 compagno(G,g,m,salvo,S,ora){if(!g.via)return m.filter(p=>p.id!==salvo&&!g.pronti[p.id]).map(p=>({pid:p.id,k:'pronto'}))[0]||null;
  if(g.fine||g.chi===salvo||ora<g.da+1600)return null;const v=g.scelte.find(v=>!g.detti.includes(v));return{pid:g.chi,k:'dici',v,da:g.turno}}
};

/* ---------- ritmo ---------- */
/* Un giro = quattro battiti che sentono tutti, poi otto in cui ognuno batte solo i suoi. Il polso si sente sempre meno: resta il conto a voce.
   Ogni telefono misura da sé di quanto è fuori tempo (gli orologi non sono uguali) e lo manda: qui si decide se va bene. */
const GIRI=[{passo:820,udibili:8},{passo:760,udibili:4},{passo:700,udibili:2},{passo:640,udibili:0}],BATTUTE=8,ATTACCO=4,PRIMA=1600,CODA=2600,TIENE=230;
const crepe=n=>n<=2?3:n<=5?4:5;
/* da soli tre colpi, in due due a testa, da tre in su uno a testa; in otto ognuno ha il suo */
function dividi(ids,rng){const quanti=ids.length<=1?3:ids.length===2?4:ids.length,posti=mescola([...Array(BATTUTE).keys()],rng).slice(0,quanti).sort((a,b)=>a-b),chi=mescola(ids,rng);
 return Object.fromEntries(posti.map((p,i)=>[p,chi[i%chi.length]]))}
const durata=G=>PRIMA+(ATTACCO+BATTUTE)*G.passo+CODA;
const RITMO={
 nuovo:()=>({via:false,pronti:{},giro:0,parti:{},colpi:{},da:0,errori:0,max:0,chi:[]}),
 agisci(G,g,x){
  const ids=x.m.map(p=>p.id),apri=()=>{g.parti=dividi(ids,x.rng);g.colpi={};g.chi=ids;g.da=x.ora;g.prova=(g.prova||0)+1};
  if(x.k==='pronto'){if(g.via)return{nulla:true};g.pronti[x.pid]=1}
  if(!g.via){if(!ids.length||!ids.every(i=>g.pronti[i]))return x.k==='pronto'?{g}:x.k==='batti'?{nulla:true}:{errore:'Aspettate che siano tutti pronti'};
   g.via=true;g.max=crepe(ids.length);apri();return{g,segna:{via:true}}}
  if(!ids.length)return{nulla:true};
  const miei=Object.entries(g.parti).filter(([,p])=>ids.includes(p)),chiudi=()=>{
   const persi=miei.filter(([b])=>g.colpi[b]!==1).length;g.errori=Math.min(g.max,g.errori+persi);const era=g.giro;
   if(g.errori>=g.max)g.fine='male';else if(g.giro+1>=GIRI.length)g.fine='bene';else{g.giro++;apri()}
   return{g,segna:{giro:era,persi}}};
  if(x.k==='batti'){
   const fine=g.da+durata(GIRI[g.giro]);
   if(x.ora>fine+6000||g.da>x.ora+4000){apri();return{g,segna:{ripresa:true}}} // chi ospita si era fermato: si rifà il giro, senza colpa
   /* finito il giro, o hanno già battuto tutti e l'ultimo colpo si è visto */
   return x.ora>fine||miei.every(([b])=>b in g.colpi)&&x.ora>g.da+PRIMA+(ATTACCO+BATTUTE)*GIRI[g.giro].passo+500?chiudi():{nulla:true};
  }
  if(x.k!=='colpo')return{errore:'Azione non disponibile'};
  if(x.da!==g.prova)return{nulla:true};
  if(!Number.isInteger(x.v)||g.parti[x.v]!==x.pid)return{errore:'Quel battito non è tuo'};
  if(x.v in g.colpi)return{nulla:true};
  if(typeof x.scarto!=='number'||!Number.isFinite(x.scarto))return{errore:'Azione non disponibile'};
  const ok=Math.abs(x.scarto)<=TIENE;g.colpi[x.v]=ok?1:0;return{g,segna:{pid:x.pid,b:x.v,ok}};
 },
 vista(G,g,m,pid){
  const n=m.length,q=GIRI[g.giro],nome=id=>(m.find(p=>p.id===id)||{}).nome||'';
  return{via:g.via,pronto:!!g.pronti[pid],pronti:m.filter(p=>g.pronti[p.id]).length,giro:g.giro+1,giri:GIRI.length,prova:g.prova||0,passo:q.passo,udibili:q.udibili,attacco:ATTACCO,prima:PRIMA,tiene:TIENE,
   battute:Array.from({length:BATTUTE},(_,b)=>({b,chi:nome(g.parti[b]),mia:g.parti[b]===pid,colpo:b in g.colpi?g.colpi[b]:null})),errori:g.errori,max:g.via?g.max:crepe(n),sbaglio:G.sbaglio,parole:G.parole};
 },
 dette:()=>[],
 /* i compagni finti battono a tempo */
 compagno(G,g,m,salvo,S,ora){if(!g.via)return m.filter(p=>p.id!==salvo&&!g.pronti[p.id]).map(p=>({pid:p.id,k:'pronto'}))[0]||null;
  if(g.fine)return null;const q=GIRI[g.giro],b=Object.keys(g.parti).map(Number).find(b=>g.parti[b]!==salvo&&!(b in g.colpi)&&ora>=g.da+PRIMA+(ATTACCO+b)*q.passo);
  return b===undefined?null:{pid:g.parti[b],k:'colpo',v:b,scarto:0,da:g.prova}}
};

/* ---------- registro ---------- */
/* Lui legge righe sulla vostra storia, e alcune le ha cambiate. Vale la risposta solo quando il tavolo dice la stessa cosa: prima se ne parla.
   G.righe: {a,b,fa,fb} = due segni che si escludono e le due frasi; si usa se il tavolo ne ha lasciato uno solo. Senza a e b: fa è vera per tutti. */
const RIGHE=6,SBAGLI=3;
function scegliRighe(G,segni,seme){
 const r=caso('registro:'+seme),buone=G.righe.map((q,i)=>({q,i})).filter(({q})=>!q.a||!!segni[q.a]!==!!segni[q.b]),vissute=mescola(buone.filter(x=>x.q.a),r).slice(0,RIGHE-1),fisse=mescola(buone.filter(x=>!x.q.a),r);
 const scelte=[...vissute,...fisse].slice(0,RIGHE).sort((x,y)=>x.i-y.i),vere=mescola(scelte.map((_,k)=>k%2===0),r);
 return scelte.map(({q,i},k)=>{const primo=q.a?!!segni[q.a]:true;return{i,f:primo===vere[k]?'fa':'fb',vero:vere[k]}});
}
const REGISTRO={
 nuovo:()=>({via:false,pronti:{},righe:[],qui:0,voti:{},errori:0,letta:null}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id);
  if(x.k==='pronto'){if(g.via)return{nulla:true};g.pronti[x.pid]=1}
  if(!g.via){if(!ids.length||!ids.every(i=>g.pronti[i]))return x.k==='pronto'?{g}:x.k==='batti'?{nulla:true}:{errore:'Aspettate che siano tutti pronti'};
   g.via=true;g.righe=scegliRighe(G,S.c.segni||{},S.c.seme);return{g,segna:{via:true}}}
  if(x.k==='voto'){if(x.da!==g.qui)return{nulla:true};if(x.v!==0&&x.v!==1)return{errore:'Risposta non valida'};if(g.voti[x.pid]===x.v)return{nulla:true};g.voti[x.pid]=x.v}
  else if(x.k!=='batti')return{errore:'Azione non disponibile'};
  /* anche al battito: se chi non era d'accordo se n'è andato, gli altri non restano fermi */
  if(!ids.length||!ids.every(i=>i in g.voti)||new Set(ids.map(i=>g.voti[i])).size>1)return x.k==='voto'?{g}:{nulla:true};
  const riga=g.righe[g.qui],giusto=(g.voti[ids[0]]===1)===riga.vero;g.letta={...riga,giusto};if(!giusto)g.errori++;
  g.voti={};g.qui++;if(g.errori>=SBAGLI)g.fine='male';else if(g.qui>=g.righe.length)g.fine='bene';
  return{g,segna:{letta:g.qui,giusto}};
 },
 vista(G,g,m,pid){
  const testo=q=>q&&G.righe[q.i][q.f],n=g.righe.length||RIGHE;
  return{via:g.via,pronto:!!g.pronti[pid],pronti:m.filter(p=>g.pronti[p.id]).length,qui:g.qui,righe:n,riga:g.via&&!g.fine?testo(g.righe[g.qui]):'',mio:g.voti[pid]??null,
   voti:m.map(p=>({id:p.id,nome:p.nome,v:g.voti[p.id]??null})),letta:g.letta?{testo:testo(g.letta),vero:g.letta.vero,giusto:g.letta.giusto}:null,errori:g.errori,max:SBAGLI,sbaglio:G.sbaglio,parole:G.parole};
 },
 dette:()=>[],
 /* i compagni finti: da soli ricordano tutto; con chi gioca, gli danno ragione */
 compagno(G,g,m,salvo){if(!g.via)return m.filter(p=>p.id!==salvo&&!g.pronti[p.id]).map(p=>({pid:p.id,k:'pronto'}))[0]||null;
  if(g.fine)return null;const v=salvo&&m.some(p=>p.id===salvo)?g.voti[salvo]:+g.righe[g.qui].vero;if(v===undefined)return null;
  const p=m.find(p=>p.id!==salvo&&g.voti[p.id]!==v);return p?{pid:p.id,k:'voto',v,da:g.qui}:null}
};

/* ---------- corde ---------- */
/* Tutti sott'acqua tranne uno, che tiene fuori la testa e vede dove si volta il guardiano. Chi è sotto vede solo le corde: quanti fili restano.
   Ci si sceglie il posto parlando, poi chi è di vedetta dà il via: il guardiano si ferma, guarda due posti, gli altri tagliano un filo a testa.
   A ogni battuta la vedetta cambia: bisogna respirare. */
const CORDE_N=7,BRACCIATE=2;
const misura=n=>{const t=n<=1?1:n-1;return{fili:[0,8,12,14,16,17,18,19][t],battute:[0,14,10,9,8,7,7,6][t],max:n<=4?3:4}};
const sotto=(g,ids)=>ids.length<2?ids:ids.filter(id=>id!==g.vede);
const guardati=g=>[g.va,g.va+g.lato].filter(p=>p>=0&&p<CORDE_N);
/* dove si ferma la prossima volta: non lontano da dov'è, e guarda sempre due posti */
function volta(g,rng){const l=[...Array(CORDE_N).keys()].filter(p=>p!==g.sta&&Math.abs(p-g.sta)<=3);g.va=l[Math.floor(rng()*l.length)];g.lato=g.va===0?1:g.va===CORDE_N-1?-1:rng()<.5?-1:1}
const CORDE={
 nuovo:()=>({via:false,pronti:{},sta:3,va:3,lato:1,corde:[],chi:{},scelte:{},vede:null,battuta:0,battute:0,visti:0,max:3,letta:null}),
 agisci(G,g,x){
  const ids=x.m.map(p=>p.id),entra=()=>ids.forEach((id,i)=>{if(!(id in g.chi))g.chi[id]=(i*2+1)%CORDE_N});
  if(x.k==='pronto'){if(g.via)return{nulla:true};g.pronti[x.pid]=1}
  if(!g.via){if(!ids.length||!ids.every(i=>g.pronti[i]))return x.k==='pronto'?{g}:x.k==='batti'?{nulla:true}:{errore:'Aspettate che siano tutti nell\'acqua'};
   const q=misura(ids.length);g.via=true;g.battute=q.battute;g.max=q.max;g.corde=Array(CORDE_N).fill(1);
   for(let k=q.fili-CORDE_N;k>0;k--){const l=g.corde.map((_,i)=>i).filter(i=>g.corde[i]<4);g.corde[l[Math.floor(x.rng()*l.length)]]++}
   entra();g.vede=ids.length>1?ids[0]:null;volta(g,x.rng);return{g,segna:{via:true}}}
  if(!ids.length)return{nulla:true};
  /* la vedetta è uscita, o è rimasto uno solo: il posto passa, senza colpa */
  if(ids.length<2?g.vede!==null:!ids.includes(g.vede)){entra();g.vede=ids.length<2?null:ids[g.battuta%ids.length];delete g.scelte[g.vede];if(x.k==='batti')return{g,segna:{cambio:true}}}
  entra();
  if(x.k==='batti')return{nulla:true};
  if(x.da!==g.battuta)return{nulla:true}; // il dito, o la rete, arriva su una battuta già passata
  const giu=sotto(g,ids);
  if(x.k==='posto'){
   if(!giu.includes(x.pid))return{errore:'Tu tieni la testa fuori: dite agli altri dove guarda'};
   if(!Number.isInteger(x.v)||x.v<0||x.v>=CORDE_N)return{errore:'Posto non valido'};
   if(Math.abs(x.v-g.chi[x.pid])>BRACCIATE)return{errore:'Troppo lontano: due posti per volta'};
   if(g.scelte[x.pid]===x.v)return{nulla:true};g.scelte[x.pid]=x.v;return{g};
  }
  if(x.k!=='ora')return{errore:'Azione non disponibile'};
  if(ids.length>1&&x.pid!==g.vede)return{errore:'Il via lo dà chi vede fuori'};
  if(!giu.every(id=>id in g.scelte))return{errore:'Qualcuno non ha ancora scelto dove andare'};
  const male=guardati(g),scoperti=[],tagli=[];
  for(const id of giu){const p=g.chi[id]=g.scelte[id];if(male.includes(p))scoperti.push(id);else if(g.corde[p]>0){g.corde[p]--;tagli.push(p)}}
  /* una voce che si alza per il tavolo intero: tre teste viste insieme contano come una */
  if(scoperti.length)g.visti++;
  g.letta={va:g.va,lato:g.lato,scoperti,tagli};g.sta=g.va;g.scelte={};g.battuta++;
  if(g.corde.every(f=>!f))g.fine='bene';else if(g.visti>=g.max||g.battuta>=g.battute)g.fine='male';
  else{volta(g,x.rng);if(ids.length>1)g.vede=ids[(ids.indexOf(g.vede)+1)%ids.length]}
  return{g,segna:{va:g.sta,visti:scoperti.length,tagli:tagli.length},...(scoperti.length?{effetto:{eco:1}}:{})};
 },
 vista(G,g,m,pid){
  const ids=m.map(p=>p.id),n=ids.length,q=misura(n),vedo=g.via&&!g.fine&&(n<2||g.vede===pid),giu=sotto(g,ids),nuoto=g.via&&giu.includes(pid);
  return{via:g.via,pronto:!!g.pronti[pid],pronti:ids.filter(p=>g.pronti[p]).length,battuta:g.battuta,battute:g.via?g.battute:q.battute,visti:g.visti,max:g.via?g.max:q.max,sta:g.sta,vedo,nuoto,vede:g.vede,
   guarda:vedo?guardati(g):[],mio:g.scelte[pid]??null,sono:g.chi[pid]??null,
   /* chi ha la testa fuori non vede le corde, e chi è sotto non vede il guardiano */
   corde:g.corde.map((f,p)=>({p,fili:nuoto||g.fine?f:null,libera:!f,puo:nuoto&&!g.fine&&Math.abs(p-g.chi[pid])<=BRACCIATE})),
   chi:giu.map(id=>({id,nome:(m.find(p=>p.id===id)||{}).nome,p:g.scelte[id]??g.chi[id],pronto:id in g.scelte})),tutti:g.via&&giu.every(id=>id in g.scelte),letta:g.letta,sbaglio:G.sbaglio,parole:G.parole};
 },
 /* la vedetta finta dice dove guarda; con chi gioca di vedetta, gli altri ascoltano */
 dette(G,g,m,pid){if(!g.via||g.fine||m.length<2||g.vede===pid)return[];const v=m.find(p=>p.id===g.vede);return v?[{nome:v.nome,testo:'Guarda '+guardati(g).sort().map(p=>p+1).join(' e ')}]:[]},
 compagno(G,g,m,salvo){if(!g.via)return m.filter(p=>p.id!==salvo&&!g.pronti[p.id]).map(p=>({pid:p.id,k:'pronto'}))[0]||null;
  if(g.fine)return null;const ids=m.map(p=>p.id),giu=sotto(g,ids),male=guardati(g),resta=g.corde.slice();for(const id of giu)if(id in g.scelte&&!male.includes(g.scelte[id]))resta[g.scelte[id]]--;
  const io=giu.find(id=>id!==salvo&&!(id in g.scelte));
  if(io){const qui=g.chi[io],vicina=p=>Math.min(99,...resta.map((f,i)=>f>0?Math.abs(i-p):99));
   const v=[...Array(CORDE_N).keys()].filter(p=>Math.abs(p-qui)<=BRACCIATE&&!male.includes(p)).sort((a,b)=>(resta[b]>0)-(resta[a]>0)||(resta[a]>0?resta[b]-resta[a]:vicina(a)-vicina(b)))[0];return{pid:io,k:'posto',v,da:g.battuta}}
  const chi=ids.length<2?ids[0]:g.vede;return chi!==salvo&&giu.every(id=>id in g.scelte)?{pid:chi,k:'ora',da:g.battuta}:null}
};

/* ---------- stella ---------- */
/* Finché cantano si cammina, tenendo premuto; quando tacciono si voltano tutti. Uno solo, a turno, vede il sacerdote prendere fiato un attimo prima, e lo dice.
   Ogni telefono misura da sé quanto ha camminato e se si è fermato in tempo (gli orologi non sono uguali) e lo manda; qui si tiene il conto. */
const STROFE=4,TRATTI=3,AVVIO=3000,SILENZIO=2300,AVVISO=1300,LENTO=320,META=22000,INDIETRO=1500,SGUARDI=3;
/* quattro versi corti e otto lunghi, mischiati: contare i secondi non basta, serve la voce di chi vede */
const mazzo=rng=>mescola([...Array(STROFE*TRATTI).keys()].map(i=>i<4),rng),strofa=(corti,rng)=>corti.map(c=>c?1000+Math.floor(rng()*900):3400+Math.floor(rng()*1800));
/* inizio e fine di ogni pezzo di canto, dal principio della strofa */
const tempi=piano=>{let t=AVVIO;return piano.map(d=>{const r={a:t,b:t+d};t+=d+SILENZIO;return r})};
const lunga=piano=>AVVIO+piano.reduce((s,d)=>s+d+SILENZIO,0);
const STELLA={
 nuovo:()=>({via:false,pronti:{},strofa:0,prova:0,mazzo:[],piano:[],da:0,fatti:{},passi:{},colti:0,vede:null}),
 agisci(G,g,x){
  const ids=x.m.map(p=>p.id),apri=()=>{g.piano=strofa(g.mazzo.slice(g.strofa*TRATTI,(g.strofa+1)*TRATTI),x.rng);g.fatti={};g.da=x.ora;g.prova++;g.vede=ids[g.strofa%ids.length]};
  const arrivati=()=>ids.every(id=>(g.passi[id]||0)>=META);
  if(x.k==='pronto'){if(g.via)return{nulla:true};g.pronti[x.pid]=1}
  if(!g.via){if(!ids.length||!ids.every(i=>g.pronti[i]))return x.k==='pronto'?{g}:x.k==='batti'?{nulla:true}:{errore:'Aspettate che siano tutti pronti'};
   g.via=true;g.mazzo=mazzo(x.rng);for(const id of ids)g.passi[id]=0;apri();return{g,segna:{via:true}}}
  if(!ids.length)return{nulla:true};
  /* chi arriva a metà parte da dov'è l'ultimo; se chi vedeva è uscito, vede un altro */
  for(const id of ids)if(!(id in g.passi))g.passi[id]=Math.min(...Object.values(g.passi));
  if(!ids.includes(g.vede)){g.vede=ids[g.strofa%ids.length];if(x.k==='batti')return{g,segna:{cambio:true}}}
  if(x.k==='batti'){
   if(arrivati()){g.fine='bene';return{g,segna:{strofa:g.strofa}}}
   const fine=g.da+lunga(g.piano)+1200;
   if(x.ora>fine+6000||g.da>x.ora+4000){apri();return{g,segna:{ripresa:true}}} // chi ospita si era fermato: la strofa ricomincia
   if(x.ora<=fine)return{nulla:true};
   const era=g.strofa;if(g.strofa+1>=STROFE)g.fine='male';else{g.strofa++;apri()}
   return{g,segna:{strofa:era}};
  }
  if(x.k!=='tratto')return{errore:'Azione non disponibile'};
  if(x.da!==g.prova)return{nulla:true};
  if(!Number.isInteger(x.v)||x.v<0||x.v>=g.piano.length||typeof x.scarto!=='number'||!Number.isFinite(x.scarto))return{errore:'Azione non disponibile'};
  const k=x.pid+':'+x.v;if(k in g.fatti)return{nulla:true};
  const colto=x.posto===1,passi=Math.max(0,Math.min(g.piano[x.v],Math.round(x.scarto)));g.fatti[k]=colto?0:1;
  g.passi[x.pid]=Math.max(0,Math.min(META,(g.passi[x.pid]||0)+passi-(colto?INDIETRO:0)));
  /* si voltano una volta sola: due colti nello stesso silenzio contano come uno */
  if(colto){const prima=Object.entries(g.fatti).filter(([q,v])=>!v&&q.endsWith(':'+x.v)).length===1;if(prima)g.colti++;if(g.colti>=SGUARDI)g.fine='male';return{g,segna:{pid:x.pid,colto:true},...(prima?{effetto:{eco:1}}:{})}}
  if(arrivati())g.fine='bene';
  return{g,segna:{pid:x.pid,passi}};
 },
 vista(G,g,m,pid){
  return{via:g.via,pronto:!!g.pronti[pid],pronti:m.filter(p=>g.pronti[p.id]).length,strofa:g.strofa+1,strofe:STROFE,prova:g.prova,tempi:tempi(g.piano),silenzio:SILENZIO,avviso:AVVISO,lento:LENTO,meta:META,
   vedo:g.via&&g.vede===pid,vede:g.vede,mio:g.passi[pid]||0,fatti:g.piano.map((_,k)=>g.fatti[pid+':'+k]??null),passi:m.map(p=>({id:p.id,nome:p.nome,q:(g.passi[p.id]||0)/META})),colti:g.colti,max:SGUARDI,sbaglio:G.sbaglio,parole:G.parole};
 },
 dette:()=>[],
 /* i compagni finti si fermano in tempo, ma non camminano fino all'ultimo */
 compagno(G,g,m,salvo,S,ora){if(!g.via)return m.filter(p=>p.id!==salvo&&!g.pronti[p.id]).map(p=>({pid:p.id,k:'pronto'}))[0]||null;
  if(g.fine)return null;const t=tempi(g.piano);
  for(let k=0;k<t.length;k++)if(ora>=g.da+t[k].b)for(const p of m)if(p.id!==salvo&&!((p.id+':'+k) in g.fatti))return{pid:p.id,k:'tratto',v:k,scarto:(t[k].b-t[k].a)*.8,posto:0,da:g.prova};
  return null}
};

/* ---------- indizi ---------- */
/* Sei posti in fila, cinque nomi e un posto senza nome. Ogni telefono ha indizi suoi: da soli non bastano a nessuno, insieme lasciano una fila sola.
   Il tavolo è uno: chiunque sposta, e si incide solo quando sono tutti d'accordo sulla stessa fila. */
const FILA=6,PROVE=3,NESSUNO=FILA-1;
const permuta=n=>n?permuta(n-1).flatMap(p=>Array.from({length:n},(_,i)=>[...p.slice(0,i),n-1,...p.slice(i)])):[[]];
/* un indizio: vale(dove) con dove[nome]=posto. Le parole nascono qui, così non possono dire altro da quello che la regola controlla */
function indizi(G,nomi,cose){
 const l=[],n=i=>i===NESSUNO?'chi non ha nome':nomi[i],N=i=>i===NESSUNO?'Chi non ha nome':nomi[i],tutti=[...Array(FILA).keys()];
 for(const a of tutti){
  l.push({tipo:'capo',testo:`${N(a)} stava a un capo della fila.`,vale:d=>d[a]===0||d[a]===FILA-1},{tipo:'mezzo',testo:`${N(a)} aveva qualcuno da tutte e due le parti.`,vale:d=>d[a]>0&&d[a]<FILA-1});
  for(const b of tutti)if(a!==b){
   l.push({tipo:'subito',testo:`${N(a)} stava subito a sinistra di ${n(b)}.`,vale:d=>d[b]-d[a]===1},{tipo:'prima',testo:`${N(a)} stava più a sinistra di ${n(b)}.`,vale:d=>d[a]<d[b]});
   if(a<b)l.push({tipo:'lontani',testo:`${N(a)} e ${n(b)} non stavano vicini.`,vale:d=>Math.abs(d[a]-d[b])>1},{tipo:'uno',testo:`Tra ${n(a)} e ${n(b)} c'era una persona sola.`,vale:d=>Math.abs(d[a]-d[b])===2})}
  for(const p of tutti){
   l.push({tipo:'accanto',testo:`${N(a)} stava accanto a chi portava ${G.cose[cose[p]].nome}.`,vale:d=>Math.abs(d[a]-p)===1});
   for(const q of tutti)if(p<q)l.push({tipo:'nega',testo:`${N(a)} non portava né ${G.cose[cose[p]].nome} né ${G.cose[cose[q]].nome}.`,vale:d=>d[a]!==p&&d[a]!==q},{tipo:'oppure',testo:`${N(a)} portava ${G.cose[cose[p]].nome} o ${G.cose[cose[q]].nome}.`,vale:d=>d[a]===p||d[a]===q})}}
 return l;
}
const file={},ORDINI=permuta(FILA);
/* La fila di questa partita e i suoi indizi: i primi `servono` bastano e nessuno di loro è di troppo; quelli dopo aiutano, e ci sono perché in otto ognuno abbia il suo. */
function filaDi(G,id,seme){
 const k=id+':'+seme;if(file[k])return file[k];const r=caso('fila:'+k),nomi=mescola(G.nomi,r).slice(0,FILA-1),cose=mescola([...Array(FILA).keys()],r),dove=mescola([...Array(FILA).keys()],r),veri=indizi(G,nomi,cose).filter(q=>q.vale(dove));
 for(;;){
  const scelti=[],tipi={};let restano=ORDINI;
  for(const q of mescola(veri,r)){if(restano.length===1)break;if((tipi[q.tipo]||0)>=2)continue;const dopo=restano.filter(q.vale);if(dopo.length===restano.length||dopo.length<restano.length*.12)continue;tipi[q.tipo]=(tipi[q.tipo]||0)+1;scelti.push(q);restano=dopo}
  if(restano.length>1)continue;
  for(const q of scelti.slice())if(ORDINI.filter(o=>scelti.every(s=>s===q||s.vale(o))).length===1)scelti.splice(scelti.indexOf(q),1);
  if(scelti.length<5||scelti.length>6)continue;
  const aiuti=mescola(veri.filter(q=>!scelti.includes(q)&&['lontani','nega','prima','mezzo'].includes(q.tipo)),r).slice(0,8-scelti.length);
  return file[k]={nomi,cose,dove,servono:scelti.length,indizi:[...scelti,...aiuti].map(q=>q.testo),regole:scelti};
 }
}
const mieiIndizi=(L,i,n)=>L.indizi.slice(0,Math.max(L.servono,n)).filter((_,j)=>j%n===i);
const INDIZI={
 nuovo:()=>({via:false,pronti:{},fila:Array(FILA).fill(null),giro:0,si:{},errori:0,reggono:null}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id),L=filaDi(G,g.id,S.c.seme);
  if(x.k==='pronto'){if(g.via)return{nulla:true};g.pronti[x.pid]=1}
  if(!g.via){if(!ids.length||!ids.every(i=>g.pronti[i]))return x.k==='pronto'?{g}:x.k==='batti'?{nulla:true}:{errore:'Aspettate che siano tutti pronti'};g.via=true;return{g,segna:{via:true}}}
  if(x.k==='metti'){
   if(!Number.isInteger(x.v)||x.v<0||x.v>=FILA||!Number.isInteger(x.posto)||x.posto<0||x.posto>=FILA)return{errore:'Posto non valido'};
   const da=g.fila.indexOf(x.v);if(da===x.posto)return{nulla:true};
   /* se il posto è preso, i due si scambiano; se il nome veniva dal mucchio, l'altro ci torna */
   const era=g.fila[x.posto];g.fila[x.posto]=x.v;if(da>=0)g.fila[da]=era;g.si={};g.giro++;return{g,segna:{pid:x.pid,metti:x.v}};
  }
  if(x.k==='incidi'){if(x.da!==g.giro)return{nulla:true};if(g.fila.includes(null))return{errore:'Manca ancora qualcuno nella fila'};if(g.si[x.pid])return{nulla:true};g.si[x.pid]=1}
  else if(x.k!=='batti')return{errore:'Azione non disponibile'};
  /* anche al battito: se chi doveva dire sì se n'è andato, gli altri non restano fermi */
  if(!ids.length||!ids.every(i=>g.si[i]))return x.k==='incidi'?{g}:{nulla:true};
  g.reggono=g.fila.filter((v,p)=>L.dove[v]===p).length;g.si={};g.giro++;const giusta=g.reggono===FILA;
  if(giusta)g.fine='bene';else if(++g.errori>=PROVE)g.fine='male';
  return{g,segna:{incisa:true,giusta,reggono:g.reggono},...(giusta?{}:{effetto:{eco:1}})};
 },
 vista(G,g,m,pid,S){
  const L=filaDi(G,g.id,S.c.seme),ids=m.map(p=>p.id),i=Math.max(0,ids.indexOf(pid)),n=Math.max(1,ids.length),nome=v=>v===NESSUNO?G.parole.nessuno:L.nomi[v];
  return{via:g.via,pronto:!!g.pronti[pid],pronti:ids.filter(p=>g.pronti[p]).length,giro:g.giro,posti:g.fila.map((v,p)=>({p,v,nome:v===null?'':nome(v),vuoto:v===NESSUNO,cosa:G.cose[L.cose[p]]})),
   mucchio:[...Array(FILA).keys()].filter(v=>!g.fila.includes(v)).map(v=>({v,nome:nome(v),vuoto:v===NESSUNO})),miei:mieiIndizi(L,i,n),piena:!g.fila.includes(null),si:!!g.si[pid],mancano:m.filter(p=>!g.si[p.id]).map(p=>p.nome),
   reggono:g.reggono,errori:g.errori,max:PROVE,sbaglio:G.sbaglio,parole:G.parole};
 },
 /* i compagni finti leggono ad alta voce tutto quello che hanno */
 dette(G,g,m,pid,S){if(!g.via||g.fine)return[];const L=filaDi(G,g.id,S.c.seme),n=m.length;return m.flatMap((p,i)=>p.id===pid?[]:mieiIndizi(L,i,n).map(testo=>({nome:p.nome,testo})))},
 compagno(G,g,m,salvo,S){if(!g.via)return m.filter(p=>p.id!==salvo&&!g.pronti[p.id]).map(p=>({pid:p.id,k:'pronto'}))[0]||null;
  if(g.fine)return null;const altri=m.filter(p=>p.id!==salvo);
  if(salvo&&m.some(p=>p.id===salvo)){const p=g.si[salvo]&&altri.find(p=>!g.si[p.id]);return p?{pid:p.id,k:'incidi',da:g.giro}:null}
  const L=filaDi(G,g.id,S.c.seme),v=L.dove.findIndex((p,v)=>g.fila[p]!==v);if(v>=0)return{pid:altri[v%altri.length].id,k:'metti',v,posto:L.dove[v]};
  const p=altri.find(p=>!g.si[p.id]);return p?{pid:p.id,k:'incidi',da:g.giro}:null}
};

/* ---------- specchi ---------- */
/* Un raggio entra di lato e rimbalza sulle schegge; ogni scheggia ha due versi e la volta solo chi ce l'ha. Il raggio esce sempre su un ripiano, e ogni ripiano ha un nome:
   due sono da illuminare, alcuni dormono e non vanno toccati, e chi dorme lo sa un telefono solo. Ripiani contati in tondo: sopra, destra, sotto, sinistra. */
const SPE={cols:8,rows:4,schegge:8,dormono:5},RIPIANI=2*(SPE.cols+SPE.rows),SVEGLI=3;
/* dove va il raggio: celle attraversate e ripiano d'uscita. versi = un bit per scheggia: 0 «/», 1 «\\» */
function raggio(L,versi){
 if(!L.dove){L.dove=Array(L.cols*L.rows).fill(-1);L.schegge.forEach((c,i)=>{L.dove[c]=i})}
 let x=-1,y=L.via,dx=1,dy=0;const punti=[[x,y]],toccate=[];
 for(;;){x+=dx;y+=dy;if(x<0||y<0||x>=L.cols||y>=L.rows)break;const i=L.dove[y*L.cols+x];if(i<0)continue;punti.push([x,y]);toccate.push(i);if(versi>>i&1)[dx,dy]=[dy,dx];else[dx,dy]=[-dy,-dx]}
 punti.push([x,y]);return{punti,toccate,esce:y<0?x:x>=L.cols?L.cols+y:y>=L.rows?L.cols+L.rows+x:2*L.cols+L.rows+y};
}
/* la strada più corta che illumina quel che manca senza svegliare nessuno: l'elenco delle schegge da voltare */
function stradaLuce(L,versi,presi,liberi){
 const pieno=(1<<L.mete.length)-1,m0=L.mete.reduce((s,p,i)=>s|(presi.includes(p)?1<<i:0),0),chiave=(c,m)=>c*4+m,da={[chiave(versi,m0)]:null},coda=[[versi,m0]];
 while(coda.length){const [c,m]=coda.shift();if(m===pieno){const l=[];for(let q=chiave(c,m);da[q];q=da[q][0])l.unshift(da[q][1]);return l}
  for(let i=0;i<L.schegge.length;i++){const d=c^(1<<i),e=L.esce[d];if(!liberi&&L.dormono.includes(e))continue;const t=L.mete.indexOf(e),w=t<0?m:m|1<<t,q=chiave(d,w);if(q in da)continue;da[q]=[chiave(c,m),i];coda.push([d,w])}}
 return null;
}
const archivi={};
function archivio(G,id,seme){
 const k=id+':'+seme;if(archivi[k])return archivi[k];const r=caso('luce:'+k),N=SPE.cols*SPE.rows;
 for(;;){
  const L={cols:SPE.cols,rows:SPE.rows,via:Math.floor(r()*SPE.rows),schegge:mescola([...Array(N).keys()],r).slice(0,SPE.schegge)},tutti=1<<SPE.schegge;L.esce=Array.from({length:tutti},(_,c)=>raggio(L,c).esce);
  const escono=mescola([...new Set(L.esce)],r);if(escono.length<SPE.dormono+4)continue;
  L.versi=Math.floor(r()*tutti);const altri=escono.filter(e=>e!==L.esce[L.versi]);L.mete=altri.slice(0,2);L.dormono=altri.slice(2,2+SPE.dormono);
  const s=stradaLuce(L,L.versi,[]);if(!s||s.length<6||s.length>11||new Set(s).size<4)continue;
  /* chi va dritto senza chiedere ne sveglia almeno uno */
  let c=L.versi;if(!stradaLuce(L,L.versi,[],true).some(i=>{c^=1<<i;return L.dormono.includes(L.esce[c])}))continue;
  const via=2*L.cols+L.rows+L.via,nomi=mescola(G.nomi,r);let j=0;L.nomi=Array.from({length:RIPIANI},(_,p)=>p===via?'':L.mete.includes(p)?G.mete[L.mete.indexOf(p)]:nomi[j++]);
  return archivi[k]=L;
 }
}
const SPECCHI={
 nuovo:()=>({via:false,pronti:{},versi:null,giro:0,presi:[],visti:[],svegli:0}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id),L=archivio(G,g.id,S.c.seme);
  if(x.k==='pronto'){if(g.via)return{nulla:true};g.pronti[x.pid]=1}
  if(!g.via){if(!ids.length||!ids.every(i=>g.pronti[i]))return x.k==='pronto'?{g}:x.k==='batti'?{nulla:true}:{errore:'Aspettate che siano tutti pronti'};g.via=true;g.versi=L.versi;return{g,segna:{via:true}}}
  if(x.k==='batti')return{nulla:true};
  if(x.k!=='volta')return{errore:'Azione non disponibile'};
  if(!Number.isInteger(x.v)||x.v<0||x.v>=L.schegge.length)return{errore:'Scheggia non valida'};
  if(x.v%ids.length!==ids.indexOf(x.pid))return{errore:'Quella scheggia la tiene qualcun altro'};
  if(x.da!==g.giro)return{nulla:true}; // pensata per una luce che non c'è più: due dita insieme, o la rete che ripete
  const versi=g.versi^(1<<x.v),e=L.esce[versi];g.giro++;
  /* chi si sveglia si ricorda: la scheggia torna com'era, ma adesso quel ripiano lo vedono tutti */
  if(L.dormono.includes(e)){if(!g.visti.includes(e))g.visti.push(e);g.svegli++;if(g.svegli>=SVEGLI)g.fine='male';return{g,segna:{pid:x.pid,sveglia:e,volta:x.v},effetto:{eco:1}}}
  g.versi=versi;let nuovo=null;if(L.mete.includes(e)&&!g.presi.includes(e)){g.presi.push(e);nuovo=e}if(g.presi.length===L.mete.length)g.fine='bene';
  return{g,segna:{pid:x.pid,volta:x.v,nome:nuovo}};
 },
 vista(G,g,m,pid,S){
  const L=archivio(G,g.id,S.c.seme),ids=m.map(p=>p.id),n=Math.max(1,ids.length),i=ids.indexOf(pid),versi=g.versi??L.versi,q=raggio(L,versi);
  return{via:g.via,pronto:!!g.pronti[pid],pronti:ids.filter(p=>g.pronti[p]).length,cols:L.cols,rows:L.rows,sorgente:L.via,giro:g.giro,punti:q.punti,esce:q.esce,
   schegge:L.schegge.map((c,j)=>({v:j,x:c%L.cols,y:Math.floor(c/L.cols),verso:versi>>j&1,mia:j%n===i,di:(m[j%n]||{}).nome||'',luce:q.toccate.includes(j)})),
   ripiani:L.nomi.map((nome,p)=>({p,nome,meta:L.mete.includes(p),preso:g.presi.includes(p),dorme:g.visti.includes(p)||(n<2||L.dormono.indexOf(p)%n===i)&&L.dormono.includes(p)})).filter(r=>r.nome),
   svegli:g.svegli,max:SVEGLI,sbaglio:G.sbaglio,parole:G.parole};
 },
 dette(G,g,m,pid,S){if(!g.via||g.fine)return[];const L=archivio(G,g.id,S.c.seme),n=m.length;return L.dormono.map((p,j)=>[p,m[j%n]]).filter(([p,c])=>c.id!==pid&&!g.visti.includes(p)).map(([p,c])=>({nome:c.nome,testo:`${L.nomi[p]} dorme`}))},
 compagno(G,g,m,salvo,S){if(!g.via)return m.filter(p=>p.id!==salvo&&!g.pronti[p.id]).map(p=>({pid:p.id,k:'pronto'}))[0]||null;
  if(g.fine)return null;const L=archivio(G,g.id,S.c.seme),s=stradaLuce(L,g.versi,g.presi);if(!s||!s.length)return null;const p=m[s[0]%m.length];return p.id===salvo?null:{pid:p.id,k:'volta',v:s[0],da:g.giro}}
};

/* ---------- conchiglie ---------- */
/* Ogni voce è rotta in due conchiglie, sempre in mano a due persone diverse. Le proprie si riascoltano quanto si vuole; quella posata sull'altare la sentono tutti, una volta.
   Le voci si somigliano a due a due: cambia una nota sola. */
const NOTE=[196,233.1,261.6,293.7,349.2,392,466.2],SILLABE=5,coppieDi=n=>Math.max(5,n),stonate=n=>n<=5?3:4;
const nastri={};
function vociDi(id,seme,quante){
 const k=id+':'+seme+':'+quante;if(nastri[k])return nastri[k];const r=caso('voci:'+k),l=[],c=m=>m.join();
 while(l.length<quante){
  let m;if(l.length%2){m=l[l.length-1].slice();const i=1+Math.floor(r()*(SILLABE-1));let v;do v=Math.floor(r()*NOTE.length);while(Math.abs(v-m[i])<2);m[i]=v}
  else m=Array.from({length:SILLABE},()=>Math.floor(r()*NOTE.length));
  if(new Set(m).size<3||m.some((v,i)=>i&&v===m[i-1])||l.some(q=>c(q)===c(m))){if(l.length%2&&r()<.1)l.pop();continue}
  l.push(m)}
 return nastri[k]=mescola(l,r);
}
/* conchiglie 2k e 2k+1: la stessa voce. Date in giro una a testa, le due metà non toccano mai alla stessa persona */
const diChi=(s,ids)=>ids[s%ids.length];
const CONCHIGLIE={
 nuovo:()=>({via:false,pronti:{},coppie:0,zitte:[],altare:null,giro:0,errori:0,max:0,esito:null}),
 agisci(G,g,x){
  const ids=x.m.map(p=>p.id);
  if(x.k==='pronto'){if(g.via)return{nulla:true};g.pronti[x.pid]=1}
  if(!g.via){if(!ids.length||!ids.every(i=>g.pronti[i]))return x.k==='pronto'?{g}:x.k==='batti'?{nulla:true}:{errore:'Aspettate che siano tutti pronti'};g.via=true;g.coppie=coppieDi(ids.length);g.max=stonate(ids.length);return{g,segna:{via:true}}}
  if(x.k==='batti')return{nulla:true};
  if(x.da!==g.giro)return{nulla:true};
  if(x.k==='riprendi'){if(!g.altare||g.altare.pid!==x.pid)return{nulla:true};g.altare=null;g.giro++;return{g,segna:{pid:x.pid,ripresa:true}}}
  if(x.k!=='posa')return{errore:'Azione non disponibile'};
  if(!Number.isInteger(x.v)||x.v<0||x.v>=g.coppie*2)return{errore:'Conchiglia non valida'};
  if(g.zitte.includes(x.v)||g.altare&&g.altare.s===x.v)return{nulla:true};
  if(diChi(x.v,ids)!==x.pid)return{errore:'Quella conchiglia ce l\'ha qualcun altro'};
  g.giro++;
  if(!g.altare||g.altare.pid===x.pid&&ids.length>1){g.altare={s:x.v,pid:x.pid};return{g,segna:{pid:x.pid,posa:x.v}}}
  const prima=g.altare,uguali=prima.s>>1===x.v>>1;g.altare=null;g.esito={uguali,a:prima.pid,b:x.pid};
  if(uguali){g.zitte.push(prima.s,x.v);if(g.zitte.length>=g.coppie*2)g.fine='bene';return{g,segna:{pid:x.pid,posa:x.v,uguali:true}}}
  g.errori++;if(g.errori>=g.max)g.fine='male';return{g,segna:{pid:x.pid,posa:x.v,uguali:false},effetto:{eco:1}};
 },
 vista(G,g,m,pid,S){
  const ids=m.map(p=>p.id),n=Math.max(1,ids.length),coppie=g.via?g.coppie:coppieDi(n),voci=vociDi(g.id,S.c.seme,coppie),nome=id=>(m.find(p=>p.id===id)||{}).nome||'',tutte=[...Array(coppie*2).keys()];
  /* l'ordine in mano non deve dire quale va con quale */
  const mano=mescola(tutte.filter(s=>ids.length&&diChi(s,ids)===pid),caso('mano:'+S.c.seme+pid));
  return{via:g.via,pronto:!!g.pronti[pid],pronti:ids.filter(p=>g.pronti[p]).length,giro:g.giro,mie:mano.map(s=>({s,voce:voci[s>>1],zitta:g.zitte.includes(s),posata:!!g.altare&&g.altare.s===s})),
   altare:g.altare?{s:g.altare.s,nome:nome(g.altare.pid),mia:g.altare.pid===pid,voce:voci[g.altare.s>>1]}:null,altri:m.filter(p=>p.id!==pid).map(p=>({nome:p.nome,n:tutte.filter(s=>diChi(s,ids)===p.id&&!g.zitte.includes(s)).length})),
   fatte:g.zitte.length/2,coppie,errori:g.errori,max:g.via?g.max:stonate(n),sbaglio:G.sbaglio,parole:G.parole};
 },
 dette:()=>[],
 /* i compagni finti hanno buon orecchio: rispondono a quella sull'altare, e intanto si trovano fra loro */
 compagno(G,g,m,salvo){if(!g.via)return m.filter(p=>p.id!==salvo&&!g.pronti[p.id]).map(p=>({pid:p.id,k:'pronto'}))[0]||null;
  if(g.fine)return null;const ids=m.map(p=>p.id);
  if(g.altare){const v=g.altare.s^1,pid=diChi(v,ids);return pid===salvo?null:{pid,k:'posa',v,da:g.giro}}
  const libere=[...Array(g.coppie).keys()].filter(c=>!g.zitte.includes(c*2)),c=libere.find(c=>diChi(c*2,ids)!==salvo&&diChi(c*2+1,ids)!==salvo);
  if(c!==undefined)return{pid:diChi(c*2,ids),k:'posa',v:c*2,da:g.giro};
  return null}
};

/* ---------- lettere ---------- */
/* Quattro nomi consumati da riscrivere. Uno solo legge chi era; le lettere sono in tasca a tutti, con qualcuna di troppo. Si incide dalla prima all'ultima:
   chi sbaglia lettera sciupa l'osso, e quella giusta si scopre da sé, così nessun nome resta a metà. */
const NOMI_DA=4,TROPPE='AEIORSTLNDMC',scalfiti=n=>n<=5?4:5;
function lettereDi(G,id,seme,n){
 const r=caso('lettere:'+id+':'+seme),nomi=mescola(G.nomi,r).slice(0,NOMI_DA);
 return nomi.map(q=>{const l=[...q.nome.toUpperCase()],fuori=mescola([...TROPPE].filter(c=>!l.includes(c)),r);return{...q,lettere:l,tasca:mescola([...l,...fuori.slice(0,Math.max(2,n-l.length))],caso(id+seme+q.nome+n))}});
}
const LETTERE={
 nuovo:()=>({via:false,pronti:{},quanti:0,qui:0,messe:0,usate:[],giro:0,errori:0,max:0,corrette:[]}),
 agisci(G,g,x,S){
  const ids=x.m.map(p=>p.id);
  if(x.k==='pronto'){if(g.via)return{nulla:true};g.pronti[x.pid]=1}
  if(!g.via){if(!ids.length||!ids.every(i=>g.pronti[i]))return x.k==='pronto'?{g}:x.k==='batti'?{nulla:true}:{errore:'Aspettate che siano tutti pronti'};g.via=true;g.quanti=ids.length;g.max=scalfiti(ids.length);return{g,segna:{via:true}}}
  if(x.k==='batti')return{nulla:true};
  if(x.k!=='lettera')return{errore:'Azione non disponibile'};
  if(x.da!==g.giro)return{nulla:true}; // due insieme, o la rete che ripete: vale la prima
  const q=lettereDi(G,g.id,S.c.seme,g.quanti)[g.qui];
  if(!Number.isInteger(x.v)||x.v<0||x.v>=q.tasca.length||g.usate.includes(x.v))return{errore:'Lettera non valida'};
  if(ids[x.v%ids.length]!==x.pid)return{errore:'Quella lettera ce l\'ha qualcun altro'};
  const giusta=q.lettere[g.messe],ok=q.tasca[x.v]===giusta,quale=ok?x.v:q.tasca.findIndex((c,j)=>c===giusta&&!g.usate.includes(j));
  g.usate.push(quale);if(!ok){g.errori++;g.corrette.push(g.messe)}g.messe++;g.giro++;
  let finito=null;if(g.messe>=q.lettere.length){finito=q.nome;g.qui++;g.messe=0;g.usate=[];g.corrette=[]}
  if(g.errori>=g.max)g.fine='male';else if(g.qui>=NOMI_DA)g.fine='bene';
  return{g,segna:{pid:x.pid,lettera:giusta,ok,finito},...(ok?{}:{effetto:{eco:1}})};
 },
 vista(G,g,m,pid,S){
  const ids=m.map(p=>p.id),n=Math.max(1,ids.length),tutti=lettereDi(G,g.id,S.c.seme,g.via?g.quanti:n),i=Math.min(g.qui,NOMI_DA-1),q=tutti[i],finita=g.qui>=NOMI_DA,messe=finita?q.lettere.length:g.messe,legge=ids[i%n];
  return{via:g.via,pronto:!!g.pronti[pid],pronti:ids.filter(p=>g.pronti[p]).length,giro:g.giro,qui:i,nomi:NOMI_DA,fatti:tutti.slice(0,g.qui).map(q=>q.nome),
   posti:q.lettere.map((c,j)=>({c:j<messe?c:'',scalfita:g.corrette.includes(j),ora:j===messe})),mie:q.tasca.map((c,v)=>({v,c})).filter(({v})=>ids[v%n]===pid&&!g.usate.includes(v)),
   chi:legge===pid?q.chi:null,legge:(m.find(p=>p.id===legge)||{}).nome||'',errori:g.errori,max:g.via?g.max:scalfiti(n),sbaglio:G.sbaglio,parole:G.parole};
 },
 dette(G,g,m,pid,S){if(!g.via||g.fine||!m.length)return[];const p=m[g.qui%m.length];return p.id===pid?[]:[{nome:p.nome,testo:lettereDi(G,g.id,S.c.seme,g.quanti)[g.qui].chi}]},
 compagno(G,g,m,salvo,S){if(!g.via)return m.filter(p=>p.id!==salvo&&!g.pronti[p.id]).map(p=>({pid:p.id,k:'pronto'}))[0]||null;
  if(g.fine)return null;const q=lettereDi(G,g.id,S.c.seme,g.quanti)[g.qui],v=q.tasca.findIndex((c,j)=>c===q.lettere[g.messe]&&!g.usate.includes(j)&&m[j%m.length].id!==salvo);return v<0?null:{pid:m[v%m.length].id,k:'lettera',v,da:g.giro}}
};

const API={TIPI:{labirinto:LABIRINTO,candele:CANDELE,nomi:NOMI,ritmo:RITMO,registro:REGISTRO,corde:CORDE,stella:STELLA,indizi:INDIZI,specchi:SPECCHI,conchiglie:CONCHIGLIE,lettere:LETTERE},lettereDi,vociDi,diChi,NOTE,archivio,raggio,stradaLuce,filaDi,ORDINI,tempi,lunga,META,STROFE,guardati,misura,CORDE_N,scegliRighe,RIGHE,GIRI,TIENE,quantiNomi,TEMPO,TOLLERA,caso,mescola,pianta,passo,distanze,mieDirezioni,giriDi,DIR,OSPITE,PASSO,PAUSA};
if(typeof module!=='undefined'){module.exports=API;require('./squadra5e-terza.js');require('./squadra5e-quarta.js')}else root.SQ_SQUADRA5E=API; // terza e quarta serie si aggiungono da sé ai TIPI
})(typeof globalThis!=='undefined'?globalThis:this);
