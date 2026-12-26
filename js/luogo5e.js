/* Il Baratro — luoghi da frugare: le regole, senza schermo e senza rete.
   Ognuno agisce quando vuole dal suo telefono, finché ha mosse. Il rumore è di tutti.
   Contenuti in js/content/luoghi_v2.js, schermo in js/luogo.js, collegamento in js/campagna.js. */
(function(root){
'use strict';
const node=typeof module!=='undefined';
const CONT=node?require('./content/luoghi_v2.js'):root.SQ_LUOGHI_V2;
const RUMORE_FRETTA=2,RUMORE_FALLITO=1,RUMORE_SIGILLI=2,GUARDIA=2;
const def=id=>CONT.LUOGHI[id]||null;
/* mosse a testa: tra cinque e otto in tutto, quanti che siano */
const mani=n=>n<=1?5:Math.max(1,[0,5,3,2,2][n]||1);
/* fino a quattro eroi la prima mossa di tutti, anche in fretta, non basta a farsi scoprire */
const rumoreMax=n=>n>=4?10:n===3?8:6;

function hash(t){let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
/* l'ordine dei segni di questa partita: tre buoni in fila, il quarto è quello falso */
function ordine(id,seme){const l=Object.keys(def(id).segni);let h=hash(seme+':'+id);
 for(let i=l.length-1;i>0;i--){h=(Math.imul(h^(h>>>15),2246822519)+i)>>>0;const j=h%(i+1);[l[i],l[j]]=[l[j],l[i]]}
 return{buoni:l.slice(0,3),falso:l[3]}}
/* finché nessuno ha toccato niente lo stato non è salvato: è sempre lo stesso per la stessa partita */
function stato(S,id){const l=S.c.luogo;return l&&l.id===id?l:{id,rumore:0,usate:{},guardia:{},trovati:{},prove:0,aperta:false,scoperti:false,ultimo:null,n:0}}
const maxDi=(m)=>rumoreMax(m.length);
const restano=(l,m,pid)=>Math.max(0,mani(m.length)-(l.usate[pid]||0));
function testoTrovato(id,seme,p){const L=def(id),o=ordine(id,seme),k=p.da.indizio==='primo'?o.buoni[0]:p.da.indizio==='ultimo'?o.buoni[2]:p.da.indizio==='falso'?o.falso:null,n=k?L.segni[k]:'';
 return p.da.testo.replace('{segno}',n).replace('{Segno}',n.charAt(0).toUpperCase()+n.slice(1))}

/* Un'azione. x = {pid,m:[eroi in piedi],k,punto,modo,ordine,tira(abilita,cd)->{d,tot,ok}}.
   Ritorna {errore} oppure {l,effetto?,tiro?}: chi chiama salva l e applica l'effetto. */
function agisci(S,id,x){
 const L=def(id),l=JSON.parse(JSON.stringify(stato(S,id))),max=maxDi(x.m);
 if(!L)return{errore:'Qui non c\'è niente da frugare'};
 if(l.scoperti)return{errore:'Vi hanno sentiti: bisogna andare'};
 const fatto=u=>{l.n++;l.ultimo={n:l.n,pid:x.pid,k:x.k,...u};if(l.rumore>=max&&!l.aperta){l.rumore=max;l.scoperti=true}else l.rumore=Math.min(max,l.rumore)};
 if(x.k==='dillo'){const t=Object.hasOwn(l.trovati,x.punto)&&l.trovati[x.punto];if(!t||t.pid!==x.pid)return{errore:'Non l\'hai trovato tu'};t.detto=true;l.n++;return{l}}
 if(x.k==='sigilli'){
  if(l.aperta)return{errore:'La cassa è già aperta'};
  const o=ordine(id,S.c.seme).buoni,v=x.ordine;if(!Array.isArray(v)||v.length!==3||v.some(k=>typeof k!=='string'||!Object.hasOwn(L.segni,k))||new Set(v).size!==3)return{errore:'Servono tre segni diversi'};
  const ok=v.every((k,i)=>k===o[i]);l.prove++;
  if(ok){l.aperta=true;l.fila=v.slice()}else l.rumore+=RUMORE_SIGILLI;
  fatto({ok,rumore:ok?0:RUMORE_SIGILLI,ordine:v});
  return{l,effetto:ok?null:{eco:1}};
 }
 if(!restano(l,x.m,x.pid))return{errore:'Non hai più mosse'};
 if(x.k==='guardia'){if(l.guardia[x.pid])return{errore:'Stai già facendo la guardia'};if(!l.rumore)return{errore:'È già tutto fermo'};
  l.guardia[x.pid]=1;l.usate[x.pid]=(l.usate[x.pid]||0)+1;const g=Math.min(l.rumore,GUARDIA);l.rumore-=g;fatto({ok:true,rumore:-g});return{l}}
 if(x.k!=='cerca')return{errore:'Azione non disponibile'};
 const p=L.punti.find(q=>q.id===x.punto);if(!p)return{errore:'Qui non c\'è niente'};
 if(l.trovati[p.id])return{errore:'Già frugato'};
 if(p.segreto&&x.vede!==x.pid)return{errore:'Non vedi niente, lì'};
 l.usate[x.pid]=(l.usate[x.pid]||0)+1;
 const calma=x.modo!=='fretta',tiro=calma?x.tira(p.calma.abilita,p.calma.cd):null,ok=calma?tiro.ok:true,rum=calma?(ok?0:RUMORE_FALLITO):RUMORE_FRETTA;
 l.rumore+=rum;if(ok)l.trovati[p.id]={pid:x.pid};
 fatto({punto:p.id,ok,rumore:rum});
 let effetto=null;if(ok){const{testo,indizio,...e}=p.da;effetto=indizio?{...e,xp:10}:{...e}}
 return{l,effetto,tiro,punto:p};
}
/* come finisce, quando il tavolo se ne va o viene sentito */
const esito=l=>l.aperta?'aperta':l.scoperti?'scoperti':'forzata';

/* Che cosa vede un telefono: miei = i suoi eroi. I ritrovamenti degli altri si sanno, ma non che cosa dicono. */
function vista(S,id,m,miei,vede){
 const L=def(id),l=stato(S,id),max=maxDi(m),q=l.rumore/max,nome=pid=>S.pgs[pid]?.nome||'';
 return{id,titolo:L.titolo,aiuto:L.aiuto,minaccia:{...L.minaccia,stato:L.minaccia.stati[l.scoperti?3:Math.min(3,Math.ceil(q*3))]},rumore:l.rumore,max,aperta:l.aperta,fila:l.fila||null,scoperti:l.scoperti,prove:l.prove,ultimo:l.ultimo,segni:L.segni,cassa:L.cassa,
  eroi:m.map(p=>({id:p.id,nome:p.nome,restano:restano(l,m,p.id),guardia:!!l.guardia[p.id],mio:miei.includes(p.id)})),
  punti:L.punti.filter(p=>!p.segreto||miei.includes(vede)||l.trovati[p.id]?.detto).map(p=>{const t=l.trovati[p.id],leggo=t&&(t.detto||miei.includes(t.pid)||!!S.assenti?.[t.pid]); /* chi si è staccato non porta via gli indizi */
   return{id:p.id,x:p.x,y:p.y,piede:p.piede,nome:p.nome,testo:p.testo,calma:p.calma,fretta:p.fretta,segreto:!!p.segreto,trovato:!!t,di:t?nome(t.pid):'',mio:!!t&&miei.includes(t.pid),detto:!!t?.detto,indizio:!!p.da.indizio,dice:leggo?testoTrovato(id,S.c.seme,p):''}})};
}
const API={def,mani,rumoreMax,ordine,stato,restano,agisci,esito,vista,testoTrovato};
if(node)module.exports=API;else root.SQ_LUOGO5E=API;
})(typeof globalThis!=='undefined'?globalThis:this);
