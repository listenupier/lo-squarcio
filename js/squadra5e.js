/* Il Baratro — giochi di squadra, seconda serie: le regole, senza schermo e senza rete.
   «labirinto»: una pedina sola su una pianta di punti; ognuno vede pericoli diversi e può spingerla solo in certe direzioni.
   «candele»: ognuno ha candele di altezza diversa; si accendono dalla più bassa alla più alta, senza dirsi niente.
   js/giochi5e.js li chiama attraverso TIPI; contenuti in js/content/giochi_v2.js, schermo in js/squadra.js.
   Ogni tipo: nuovo() stato di partenza, agisci(G,g,x,S) -> {errore}|{nulla}|{g,segna?,effetto?}, vista(), dette() e compagno() per la demo e le prove. */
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
  return{cols:L.cols,rows:L.rows,aspetto:G.aspetto,pos:g.pos===null?L.via:g.pos,via:L.via,uscita:L.uscita,soste:L.soste.map((p,j)=>({...punto(p),nome:nomi[j],presa:g.prese.includes(p)})),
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

const API={TIPI:{labirinto:LABIRINTO,candele:CANDELE},caso,mescola,pianta,passo,distanze,mieDirezioni,giriDi,DIR,OSPITE,PASSO,PAUSA};
if(typeof module!=='undefined')module.exports=API;else root.SQ_SQUADRA5E=API;
})(typeof globalThis!=='undefined'?globalThis:this);
