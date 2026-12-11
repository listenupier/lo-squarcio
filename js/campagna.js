/* Il regista automatico: capitoli, scene votate, eventi, PNG, finali. Niente master umano.
   Gira solo sul telefono che ospita la partita; usa il motore di js/rules.js. */
(function(root){
const node=typeof module!=='undefined';
const SQ=node?require('./rules.js'):root.SQ;
const G=node?{}:root;
const {OGGETTI,RAZZE,GILDE}=SQ.D;
const _=SQ._;
const C={};

/* ---------- contenuti ---------- */
C.carica=(src)=>{
 const S1=src.SQ_STORIA1||{capitoli:[],scene:[]},S2=src.SQ_STORIA2||{capitoli:[],scene:[],finali:[]},S3=src.SQ_STORIA3||{capitoli:[],scene:[]};
 C.CAP=[...S1.capitoli,...S2.capitoli,...S3.capitoli].sort((a,b)=>+a.id.slice(1)-+b.id.slice(1));
 C.SCENE={};[...S1.scene,...S2.scene,...S3.scene,...(src.SQ_PERSONALI||[]),...(src.SQ_EVENTI2||[])].forEach(s=>C.SCENE[s.id]=s);
 C.FINALI=[...(S2.finali||[]),...(S3.finali||[])];C.SORTEGGI={...(S1.sorteggi||{}),...(S2.sorteggi||{}),...(S3.sorteggi||{})};C.EVENTI=src.SQ_EVENTI2||[];C.PERSONALI=src.SQ_PERSONALI||[];C.PNG={};(src.SQ_PNG||[]).forEach(p=>C.PNG[p.id]=p);
 C.STANZE=src.SQ_STANZE||[];C.VAR=src.SQ_VARIANTI||{stanze:[],mostri:[]};C.LUOGHI=src.SQ_LUOGHI||{citta:[],taglio:[]};
};
if(!node)C.carica(G);

C.nuova=nome=>{const S=SQ.nuovaCampagna(nome);S.v=3;S.c={cap:0,fase:'citta',scena:null,esito:null,voti:{},votoT:0,pronti:{},segni:{},png:{},visti:[],personali:[],lettore:0,stanze:0,chiave:[],dopo:null,descr:'',turnoT:0,turnoK:'',finale:null};C.estrai(S);return S};

/* ---------- condizioni ---------- */
const membri=S=>_.attivi(S);
C.requisito=(S,r)=>{
 if(!r)return true;const m=membri(S),c=S.c;
 if(r.gilda&&!m.some(p=>p.gilda===r.gilda))return false;
 if(r.razza&&!m.some(p=>p.razza===r.razza))return false;
 if(r.segno&&!c.segni[r.segno])return false;
 if(r.nonSegno&&c.segni[r.nonSegno])return false;
 if(r.estratto&&Object.entries(r.estratto).some(([k,v])=>(c.estr||{})[k]!==v))return false;
 if(r.segni&&r.segni.some(x=>!c.segni[x]))return false;
 if(r.oggetto&&!m.some(p=>p.zaino.includes(r.oggetto)||p.arma===r.oggetto||p.armatura===r.oggetto))return false;
 if(r.png){const v=c.png[r.png.id]||0;if(r.png.rel>0?v<r.png.rel:v>r.png.rel)return false}
 if(r.segni&&!r.segni.every(x=>c.segni[x]))return false;
 return true;
};
C.scelte=(S,sc)=>{const l=(sc?.scelte||[]).map((o,i)=>({...o,i})).filter(o=>C.requisito(S,o.req));return l.length?l:(sc?.scelte||[]).slice(0,1).map((o,i)=>({...o,i}))};
/* Varietà: a ogni nuova partita si estraggono la versione di ogni capitolo e le varianti dei testi.
   Un capitolo può avere versioni:[{apertura,chiave,boss,chiusura,sinossi,...}]; una scena testi:["…","…"]. */
const hash=(str)=>{let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
C.cap=(S,i)=>{const b=C.CAP[i];if(!b)return b;const v=b.versioni;if(!v||!v.length)return b;const k=(S.c.estr&&S.c.estr['v_'+b.id])|0;return k?{...b,...v[k-1]}:b};
C.scena=S=>{const sc=C.SCENE[S.c.scena];if(!sc||!sc.testi||!sc.testi.length)return sc;const k=hash((S.c.seme||0)+':'+sc.id)%(sc.testi.length+1);return k?{...sc,testo:sc.testi[k-1]}:sc};
C.estrai=S=>{const c=S.c;c.seme=c.seme||(Date.now()^Math.floor(SQ.rng()*1e9))>>>0;c.estr=c.estr||{};
 C.CAP.forEach(b=>{if(b.versioni&&b.versioni.length&&c.estr['v_'+b.id]==null)c.estr['v_'+b.id]=hash(c.seme+':'+b.id)%(b.versioni.length+1)});
 for(const [k,lista] of Object.entries(C.SORTEGGI||{}))if(c.estr[k]==null&&lista.length)c.estr[k]=lista[hash(c.seme+':'+k)%lista.length]};
C.lettore=S=>{const m=membri(S);return m.length?m[S.c.lettore%m.length]:null};
C.testo=(S,t)=>String(t||'').replace(/\{nome\}/g,C.lettore(S)?.nome||'');

/* ---------- effetti ---------- */
function applicaEffetti(S,e,p){
 const c=S.c,out=[];if(!e)return '';
 const tgt=e.tutti?membri(S):[p].filter(Boolean);
 tgt.forEach(x=>{if(e.hp){if(e.hp>0)_.cura(x,e.hp);else _.ferisci(S,x,-e.hp)}if(e.eco)_.eco(S,x,e.eco);if(e.lumite)_.lumite(x,e.lumite);if(e.xp)_.daiXp(S,x,e.xp)});
 if(e.hp)out.push((e.hp>0?'+':'')+e.hp+' vita');if(e.eco)out.push((e.eco>0?'+':'')+e.eco+' Eco');if(e.lumite)out.push((e.lumite>0?'+':'')+e.lumite+' lumite');if(e.xp)out.push('+'+e.xp+' XP');
 if(e.tutti&&out.length)out[out.length-1]+=' a tutti';
 if(e.oggetto&&p){const it=e.oggetto==='caso'?_.oggettoCasuale(S.strato):e.oggetto==='raro'?_.oggettoCasuale(S.strato,1):OGGETTI[e.oggetto]?e.oggetto:null;if(it){p.zaino.push(it);out.push(OGGETTI[it].n)}}
 if(e.segno)c.segni[e.segno]=1;if(e.togliSegno)delete c.segni[e.togliSegno];
 if(e.png?.id){c.png[e.png.id]=(c.png[e.png.id]||0)+(e.png.rel||0)}
 return out.join(', ');
}

/* ---------- flusso ---------- */
function vaiA(S,dest){
 const c=S.c;c.esito=null;c.voti={};c.votoT=0;
 if(!dest||dest==='continua'){
  const ev=c.inStanza;c.inStanza=null;c.scena=null;c.fase='gioco';
  if(ev&&S.stanza){S.stanza.risolta=true;S.fase='stanza'}
  return dopoStanza(S);
 }
 if(dest==='fine_capitolo')return fineCapitolo(S);
 if(dest==='fine_campagna'&&C.CAP[c.cap+1])return fineCapitolo(S);
 if(dest==='fine_campagna'){c.fase='epilogo';c.scena=null;_.log(S,'Fine della campagna.','morte','');return}
 if(!C.SCENE[dest]){_.log(S,'(scena mancante: '+dest+')','mst','');return vaiA(S,'continua')}
 c.scena=dest;c.fase='scena';c.lettore++;
 const sc=C.SCENE[dest];_.flash(S,{k:'scena',tit:sc.titolo,vis:sc.vis});
}
C.iniziaCapitolo=S=>{
 const c=S.c,cap=C.cap(S,c.cap);if(!cap)return 'La campagna è finita';
 _.nonMorti(S).forEach(p=>{if(p.stato==='recuperato'||p.stato==='terra'){p.stato='ok';p.hp=Math.max(p.hp,Math.ceil(SQ.hpMax(p)/2))}});
 const m=membri(S);if(!m.length)return 'Nessuno al tavolo';
 S.strato=cap.strato;S.mappa=SQ.generaMappa(cap.strato,false);S.fase='mappa';S.stanza=null;S.giorno++;
 c.stratiVisti=c.stratiVisti||[];const primo=!c.stratiVisti.includes(cap.strato);if(primo)c.stratiVisti.push(cap.strato);
 if(primo)m.forEach(p=>{const e=Math.max(0,SQ.D.STRATI[cap.strato].eco-SQ.bonus(p,'ecoMeno')+SQ.bonus(p,'ecoPiu')-SQ.passiva(p,'ecoScudo'));if(e)_.eco(S,p,e)});
 c.stanze=0;c.chiave=[];c.pronti={};
 _.log(S,`Capitolo ${c.cap+1}: ${cap.titolo}.`,'mst','');
 _.flash(S,{k:'capitolo',tit:`Capitolo ${c.cap+1}`,sub:cap.titolo,strato:cap.strato});
 vaiA(S,cap.apertura);
};
function fineCapitolo(S){
 const c=S.c,cap=C.cap(S,c.cap);
 if(cap?.missione&&!S.fatte[cap.missione]){S.fatte[cap.missione]={chi:'la compagnia',t:Date.now()};const m=SQ.D.MISSIONI.find(x=>x.id===cap.missione);const cp=SQ.capo(S);if(m&&cp)cp.zaino.push(m.ogg)}
 S.stratoMax=Math.max(S.stratoMax,cap?cap.strato:0);S.fama+=2;
 _.nonMorti(S).forEach(p=>{if(p.stato==='terra')_.recupero(S,p);else if(p.stato==='recuperato')p.stato='ok'});
 c.cap++;c.fase='citta';c.scena=null;S.fase='citta';S.mappa=null;S.stanza=null;S.combat=null;
 const v=C.LUOGHI.citta;c.descr=v.length?_.pick(v):'';
 _.log(S,`Fine del capitolo: ${cap?.titolo||''}. La compagnia torna a Orlo.`,'crit','');
 _.flash(S,{k:'citta',tit:'Ritorno a Orlo',sub:c.descr});
}
function dopoStanza(S){
 const c=S.c,cap=C.cap(S,c.cap);if(!cap||!S.mappa)return;
 const n=S.mappa.nodi[S.mappa.pos],key=S.giorno+':'+S.mappa.pos;c._visto=c._visto||{};if(c._visto[key])return;c._visto[key]=1;
 if(n?.tipo==='fondo'&&S.stanza?.risolta)return vaiA(S,cap.chiusura);
 const k=(cap.chiave||[]).find(x=>x.dopo<=c.stanze&&!c.chiave.includes(x.scena));
 if(k){c.chiave.push(k.scena);return vaiA(S,k.scena)}
}
function entra(S,nodo){
 const c=S.c,cap=C.cap(S,c.cap),n=S.mappa.nodi[nodo];
 c.stanze++;const L=C.STANZE[S.strato]||[];c.descr=L.length?_.pick(L):'';
 if(n.tipo==='fondo'&&!cap.boss){n.visto=n.fatto=true;S.mappa.pos=n.id;S.stanza={tipo:'fondo',nodo:n.id,risolta:true};S.fase='stanza';return vaiA(S,cap.chiusura)}
 const e=SQ.applica(S,{type:'vai',nodo},{dev:'cpu',master:true});if(e)return e;
 if(S.stanza?.tipo==='mercante')S.stanza.risolta=true;
 if(S.stanza?.tipo==='trappola')_.nonMorti(S).filter(p=>p.stato==='terra').forEach(p=>{p.stato='ok';p.hp=1;_.log(S,'si rialza a fatica, con una sola goccia di forza.','fail',p.nome)});
 if(S.combat){if(n.tipo==='fondo'&&cap.boss&&S.combat.nemici[0]?.id!==cap.boss){S.combat=null;_.iniziaCombattimento(S,[[cap.boss]],'fondo')}variante(S)}
 if(S.stanza?.tipo==='evento'&&!S.stanza.risolta){
  const pers=C.PERSONALI.filter(p=>!c.personali.includes(p.id)&&C.requisito(S,p.req));
  let ev=null;
  if(pers.length&&_.d(100)<=30){ev=_.pick(pers);c.personali.push(ev.id)}
  else{const ok=C.EVENTI.filter(x=>(x.strati||[]).includes(S.strato)&&C.requisito(S,x.req));let pool=ok.filter(x=>!c.visti.includes(x.id));if(!pool.length){c.visti=c.visti.filter(id=>!ok.some(x=>x.id===id));pool=ok}
   if(pool.length){const tot=pool.reduce((t,x)=>t+(x.peso||1),0);let r=_.d(tot);for(const x of pool){r-=(x.peso||1);if(r<=0){ev=x;break}}}}
  if(ev){c.visti.push(ev.id);c.inStanza=ev.id;vaiA(S,ev.id)}
 }
}
function variante(S){
 const V=C.VAR.mostri;if(!V.length||!S.combat)return;
 S.combat.nemici.forEach(n=>{if(n.elite||_.d(100)>35)return;const v=_.pick(V);n.n=`${n.n} ${String(v.prefisso).toLowerCase()}`;n.max=n.hp=Math.max(4,Math.round(n.hp*(v.vita||1)));n.atk+=v.atk||0;n.dif+=v.dif||0;if(v.abil)n.abil=v.abil;n.var=v.testo});
}
function risolviScena(S){
 const c=S.c,sc=C.scena(S),opts=C.scelte(S,sc);if(!sc||!opts.length)return;
 const conta={};for(const pid in c.voti){const v=c.voti[pid];conta[v]=(conta[v]||0)+1}
 let best=opts[0].i,max=-1;const lv=c.voti[C.lettore(S)?.id];
 opts.forEach(o=>{const n=conta[o.i]||0;if(n>max||(n===max&&o.i===lv)){best=o.i;max=n}});
 const o=sc.scelte[best],voters=membri(S).filter(p=>c.voti[p.id]===best),pool=voters.length?voters:membri(S);
 let ok=true,chi=C.lettore(S),d=0,tot=0;
 if(o.prova){const st=o.prova.stat;chi=pool.slice().sort((a,b)=>SQ.stat(b,st)-SQ.stat(a,st))[0];const b=SQ.stat(chi,st)+SQ.passiva(chi,'eventi')+(st==='MEN'?SQ.eco(chi.eco)[1]:0);d=_.d(20);tot=d+b;ok=d!==1&&(d===20||tot>=o.prova.cd);
  _.flash(S,{k:'dado',d,tot,esito:ok?'RIUSCITO':'FALLITO',ok,chi:chi.nome,az:o.t})}
 const eff=(ok?o.ok:o.ko)||o.ok||{};const res=applicaEffetti(S,eff,chi);
 c.esito={scelta:o.t,ok,testo:C.testo(S,eff.testo),res,chi:chi?.nome,prova:o.prova?{d,tot,cd:o.prova.cd,stat:o.prova.stat}:null,vai:eff.vai||'continua',mostro:eff.mostro||null};
 _.log(S,`«${o.t}»${o.prova?` (${o.prova.stat} ${d}→${tot} su ${o.prova.cd})`:''}: ${c.esito.testo} ${res?'('+res+')':''}`,o.prova&&!ok?'fail':'',chi?.nome||'');
 c.voti={};c.votoT=0;
 if(!membri(S).length){_.sconfitta(S);c.fase='citta';c.scena=null;c.esito=null}
}
function risolviStrada(S){
 const c=S.c,conta={};for(const pid in c.voti){const v=c.voti[pid];conta[v]=(conta[v]||0)+1}
 const r=SQ.raggiungibili(S);let best=r[0],max=-1;r.forEach(n=>{if((conta[n]||0)>max){max=conta[n]||0;best=n}});
 c.voti={};c.votoT=0;return entra(S,best);
}
function risolviRiposo(S){const c=S.c,conta=[0,0];for(const p in c.voti)conta[c.voti[p]]++;c.voti={};c.votoT=0;return SQ.applica(S,{type:'scelta',idx:conta[1]>conta[0]?1:0},{dev:'cpu',master:true})}

/* chi deve votare adesso, e su cosa */
C.votazione=S=>{
 const c=S.c;
 if(c.fase==='citta')return {tipo:'pronti'};
 if(c.fase==='scena')return c.esito?{tipo:'avanti'}:{tipo:'scena'};
 if(c.fase==='gioco'){
  if(S.combat)return null;
  if(S.fase==='stanza'&&S.stanza&&!S.stanza.risolta&&S.stanza.tipo==='riposo')return {tipo:'riposo'};
  if(S.fase==='mappa'||(S.fase==='stanza'&&S.stanza?.risolta))return {tipo:'strada'};
 }
 return null;
};
function tuttiVotato(S){const m=membri(S);return m.length&&m.every(p=>p.id in S.c.voti)}
function risolvi(S){
 const v=C.votazione(S);if(!v)return;
 if(v.tipo==='scena')return risolviScena(S);
 if(v.tipo==='strada')return risolviStrada(S);
 if(v.tipo==='riposo')return risolviRiposo(S);
}

/* ---------- unico ingresso: azioni dei giocatori + ticchettio dell'host ---------- */
const TEMPO_VOTO=45000,TEMPO_TURNO=90000;
C.applica=(S,a,ctx)=>{
 if(!S.c)return SQ.applica(S,a,ctx);
 const c=S.c,p=a.pid?S.pgs[a.pid]:null,mio=p&&p.owner===ctx.dev;
 const r=(()=>{switch(a.type){
 case 'voto':{if(!mio||p.stato!=='ok')return 'Non puoi votare';const v=C.votazione(S);if(!v||!['scena','strada','riposo'].includes(v.tipo))return 'Niente da votare';
  if(v.tipo==='scena'&&!C.scelte(S,C.scena(S)).some(o=>o.i===a.v))return 'Scelta non valida';
  if(v.tipo==='strada'&&!SQ.raggiungibili(S).includes(a.v))return 'Strada non valida';
  if(v.tipo==='riposo'&&![0,1].includes(a.v))return 'Scelta non valida';
  c.voti[p.id]=a.v;if(!c.votoT)c.votoT=Date.now();if(tuttiVotato(S))return risolvi(S);return}
 case 'avanti':{if(!mio)return 'Non tuo';if(c.fase!=='scena'||!c.esito)return 'Niente da fare';const e=c.esito;
  if(e.mostro){c.dopo=e.vai;c.esito=null;c.scena=null;c.fase='gioco';const pool=Object.keys(SQ.D.MOSTRI).filter(k=>SQ.D.MOSTRI[k].s===S.strato&&!SQ.D.MOSTRI[k].elite);_.iniziaCombattimento(S,[[SQ.D.MOSTRI[e.mostro]?e.mostro:_.pick(pool)]],'evento');variante(S);return}
  return vaiA(S,e.vai)}
 case 'pronto':{if(!mio||p.stato==='morto')return 'Non tuo';if(c.fase!=='citta')return 'Siete già laggiù';c.pronti[p.id]=!c.pronti[p.id];const m=_.nonMorti(S);if(m.length&&m.every(x=>c.pronti[x.id]))return C.iniziaCapitolo(S);return}
 case 'tick':{if(ctx.dev!=='host')return 'No';
  if(c.votoT&&Date.now()-c.votoT>TEMPO_VOTO)return risolvi(S);
  if(S.combat){const k=SQ.diTurno(S)+':'+S.combat.round+':'+S.combat.idx;if(c.turnoK!==k){c.turnoK=k;c.turnoT=Date.now();return}if(Date.now()-c.turnoT>TEMPO_TURNO){c.turnoK='';return SQ.applica(S,{type:'mossa',pid:SQ.diTurno(S),m:'difendi'},{dev:'cpu',master:true})}}
  return 'nulla'}
 case 'mossa':case 'usa':case 'equip':case 'compra':case 'vendi':case 'tempio':case 'cicatrice':case 'unisci':case 'lascia':case 'punto':case 'versa':case 'costruisci':case 'potenzia':case 'resuscita':case 'onore':return SQ.applica(S,a,ctx);
 default:return 'Azione non disponibile';
 }})();
 // dopo un combattimento nato da una scena si riprende il copione; dopo una sconfitta si ricomincia il capitolo
 if(!S.combat){
  if(S.fase==='citta'&&c.fase!=='citta'&&c.fase!=='epilogo'){c.fase='citta';c.scena=null;c.esito=null;c.dopo=null;c.voti={}}
  else if(c.dopo){const d=c.dopo;c.dopo=null;vaiA(S,d)}
  else if(c.fase==='gioco'&&S.stanza?.risolta)dopoStanza(S);
 }
 return r||null;
};
C.finaliDisponibili=S=>C.FINALI.filter(f=>C.requisito(S,f.req));
if(node)module.exports=C;else root.SQ_C=C;
})(this);
