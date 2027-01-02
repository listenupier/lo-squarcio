/* Lo Squarcio — motore di regole. Gira solo sul telefono del master (fonte di verità). */
(function(root){
const D=typeof module!=='undefined'?require('./data.js'):root.SQ_DATA;
const {RAZZE,GILDE,STRATI,MOSTRI,OGGETTI,EVENTI,TRAPPOLE,MISSIONI,FAMA,RAZZA_ALIAS,GILDA_ALIAS,SEDE}=D;
const SQ={D,rng:Math.random};
/* scontro tattico 5e: moduli caricati più tardi nel browser, quindi si cercano al momento dell'uso */
const L5=()=>typeof module!=='undefined'?require('./scontro5e-live.js'):root.SQ_LIVE5E;
const D5x=()=>typeof module!=='undefined'?require('./dnd5e/data5e.js'):root.SQ_DND5E;
const MG5=()=>typeof module!=='undefined'?require('./dnd5e/magia5e.js'):root.SQ_MAGIA5E;
const R5x=()=>typeof module!=='undefined'?require('./dnd5e/rules5e.js'):root.SQ_RULES5E;
const SP5=()=>typeof module!=='undefined'?require('./dnd5e/armi-speciali5e.js'):root.SQ_SPECIALI5E;
const AS5=()=>typeof module!=='undefined'?require('./dnd5e/aspetto5e.js'):root.SQ_ASPETTO5E;
const DO5=()=>typeof module!=='undefined'?require('./dnd5e/doni5e.js'):root.SQ_DONI5E;
const CL5=()=>typeof module!=='undefined'?require('./dnd5e/classi5e.js'):root.SQ_CLASSI5E;
const AL5=()=>typeof module!=='undefined'?require('./dnd5e/albero5e.js'):root.SQ_ALBERO5E;
const nomeArma=id=>SP5()?.def(id)?.n||D5x().ARMI[id]?.nome||D5x().ARMATURE[id]?.nome||id;
const armaMia=(p,id)=>(p.armi||[]).includes(id)||(p.speciali||{}).arma===id;
const STR5=()=>typeof module!=='undefined'?require('./dnd5e/strade5e.js'):root.SQ_STRADE5E;
const PR5=()=>typeof module!=='undefined'?require('./dnd5e/progressione5e.js'):root.SQ_PROGRESSIONE5E;
const SN5=()=>typeof module!=='undefined'?require('./dnd5e/sanita5e.js'):root.SQ_SANITA5E;
const d=n=>n>0?1+Math.floor(SQ.rng()*n):0;
/* SRD 5.1 (CC-BY-4.0): vantaggio/svantaggio. Non si sommano: contano solo come +1, -1 o 0. */
SQ.d20=v=>{const a=d(20);if(!v)return a;const b=d(20);return v>0?Math.max(a,b):Math.min(a,b)};
SQ.vantaggio=(fx,bersaglio)=>Math.max(-1,Math.min(1,(fx&&fx.vantaggio?1:0)+(bersaglio&&bersaglio.stordito?1:0)-(fx&&fx.svantaggio?1:0)));
const tira=([n,f,b=0])=>{let t=b;for(let i=0;i<n;i++)t+=d(f);return t};
const pick=a=>a[Math.floor(SQ.rng()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=([n,f,b=0])=>n?`${n}d${f}${b?'+'+b:''}`:'0';
SQ.fmt=fmt;

/* ---------- personaggi ---------- */
SQ.lvl=p=>p&&p.v5e?(p.livello||1):Math.min(10,1+Math.floor((p.xp||0)/100));
/* bonus da razza (forze e debolezze) e da equipaggiamento (sempre, o per affinità di classe/razza) */
SQ.affine=(p,o)=>!!(o&&o.aff&&((o.aff.gilda||[]).includes(p.gilda)||(o.aff.razza||[]).includes(p.razza)));
SQ.portati=p=>[p.arma,p.armatura,...(p.zaino||[]).filter(i=>OGGETTI[i]?.tipo==='reliquia')].filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).map(i=>OGGETTI[i]).filter(Boolean);
SQ.bonus=(p,k)=>{let t=(RAZZE[p.razza]?.fx?.[k])||0;for(const o of SQ.portati(p)){t+=(o.bonus?.[k])||0;if(SQ.affine(p,o))t+=(o.aff.bonus?.[k])||0}return t};
SQ.minimo=(p,k,def)=>{let v=RAZZE[p.razza]?.fx?.[k]||def;for(const o of SQ.portati(p)){if(o.bonus?.[k])v=Math.min(v,o.bonus[k]);if(SQ.affine(p,o)&&o.aff.bonus?.[k])v=Math.min(v,o.aff.bonus[k])}return v};
/* punti statistica: uno a livello, salire costa 1, poi 2, poi 3 punti (massimo +3 per statistica) */
SQ.punti=p=>Math.max(0,SQ.lvl(p)-1-Object.values(p.alloc||{}).reduce((t,k)=>t+k*(k+1)/2,0));
SQ.stat=(p,s)=>(RAZZE[p.razza]?.[s]||0)+(GILDE[p.gilda]?.[s]||0)+((p.alloc||{})[s]||0)+SQ.bonus(p,s);
SQ.MAX_GIOCATORI=8;
SQ.hpMax=p=>p&&p.v5e?(p.hpMax||1):Math.max(6,12+(RAZZE[p.razza]?.hp||0)+(GILDE[p.gilda]?.hp||0)+4*(SQ.lvl(p)-1)+SQ.bonus(p,'hp'));
SQ.passiva=(p,k)=>(p.zaino||[]).reduce((t,i)=>t+((OGGETTI[i]?.tipo==='reliquia'&&OGGETTI[i].fx?.[k])||0),0);
SQ.dif=p=>10+Math.floor(SQ.stat(p,'AGI')/2)+(OGGETTI[p.armatura]?.dif||0)+SQ.bonus(p,'dif');
SQ.abilita=p=>(GILDE[p.gilda]?.ab||[]).filter(a=>a.lv<=SQ.lvl(p));
SQ.eco=e=>e>=10?["Smarrito",0]:e>=7?["Visioni",-2]:e>=4?["Sussurri",-1]:["Lucido",0];
SQ.fama=f=>{let r=0;FAMA.forEach((x,i)=>{if(f>=x.min)r=i});return r};
SQ.nuovoPg=({id,owner,nome,razza,gilda,ritratto,genere})=>{
 razza=RAZZA_ALIAS[razza]||razza;gilda=GILDA_ALIAS[gilda]||gilda;
 const g=GILDE[gilda]?gilda:'cavatore',r=RAZZE[razza]?razza:'calatini',k=GILDE[g].kit;
 const p={id,owner,nome:String(nome||'Senza nome').slice(0,30),razza:r,gilda:g,genere:genere==='f'?'f':'m',ritratto:ritratto?1:0,xp:0,eco:0,cicatrice:0,lumite:20,
  arma:k.find(i=>OGGETTI[i].tipo==='arma'),armatura:k.find(i=>OGGETTI[i].tipo==='armatura'),zaino:k.filter(i=>!['arma','armatura'].includes(OGGETTI[i].tipo)),stato:'ok'};
 p.hp=SQ.hpMax(p);return p;
};
/* Una scheda arriva dal telefono di chi si siede: quello che le regole sanno calcolare lo ricalcola il tavolo, il resto non può
   superare quanto si guadagna al suo livello. Un personaggio cresciuto giocando passa identico (test/scheda-onesta.test.js). */
const STAT_BASE=80; /* creazione più tratti di razza: si parte da 75 (data5e.js, DOTAZIONE), le schede vecchie arrivano a 76 */
function onesto(p){
 const D=D5x(),R=R5x(),M=MG5(),raz=D.RAZZE[p.razza]||D.RAZZE.umano,cl=D.CLASSI[p.classe]||D.CLASSI.guerriero;
 p.razza=raz.id;p.classe=cl.id;p.livello=Math.min(p.livello,R.livelloDaXp(p.xp));
 if(p.classi){const altre=Object.keys(p.classi).filter(k=>D.CLASSI[k]&&k!==p.classe&&p.classi[k]>0).slice(0,1),k=altre[0];if(k&&p.classi[k]<p.livello)p.classi={[p.classe]:p.livello-p.classi[k],[k]:p.classi[k]};else delete p.classi}

 const L=p.livello,asi=asiDi(p),K=Object.keys(p.stats);
 if(p.asiFatti)p.asiFatti=Math.min(p.asiFatti,asi);if(p.puntiFatti)p.puntiFatti=Math.min(p.puntiFatti,puntiAvuti(p)-2*(p.asiFatti||0));
 if(p.nodi){p.nodi=AL5().pulisci(p,puntiAvuti(p)-puntiInCaratteristiche(p));if(!p.nodi.length)delete p.nodi}
 for(const k of K)p.stats[k]=Math.min(20,Math.floor(p.stats[k]));
 let troppo=K.reduce((t,k)=>t+p.stats[k],0)-(STAT_BASE+(p.puntiFatti||0)+2*(p.asiFatti||0));
 for(;troppo>0;troppo--)p.stats[K.reduce((a,b)=>p.stats[b]>p.stats[a]?b:a)]--;
 if(p.prossima&&!destinazioneValida(p,p.prossima))delete p.prossima;
 p.armi=p.armi.filter(a=>D.ARMI[a]);if(p.armatura&&!D.ARMATURE[p.armatura])p.armatura=null;
 const pieno=Math.max(0,...Object.keys(M.slotDi(p)).map(Number));
 p.incantesimi=[...new Set(p.incantesimi)].filter(i=>D.INCANTESIMI[i]&&D.INCANTESIMI[i].livello<=pieno).slice(0,10+M.guadagnateDi(p));
 p.lumite=Math.min(p.lumite,500+1000*L);
 p.tsCompetenti=[...cl.ts];p.velBase=raz.vel;p.scurovisione=raz.scurovisione;p.bonusHpLivello=raz.bonusHpLivello;
 p.hpMax=R.hpMax(p);p.hp=Math.min(p.hp,p.hpMax);p.ca=R.calcolaCA(p);
 p.sanMax=Math.min(p.sanMax,100);
 return p;
}
function pulisciPg(pg,dev){
 if(!pg||typeof pg.id!=='string'||!pg.id)return null;
 if(pg.stato==='morto')return null;
 if(pg.v5e&&pg.stats){
  const stats={FOR:10,DES:10,COS:10,INT:10,SAG:10,CAR:10};
  for(const k of Object.keys(stats))if(Number.isFinite(+pg.stats[k]))stats[k]=clamp(+pg.stats[k],1,30);
  const cic=clamp(+pg.cicatrice||0,0,9);
  const hMax=clamp(+pg.hpMax||1,1,999);
  const p={
   id:pg.id.slice(0,20),owner:dev,nome:String(pg.nome||'Senza nome').slice(0,30),ritratto:pg.ritratto?1:0,
   v5e:true,razza:String(pg.razza||'umano').slice(0,30),classe:String(pg.classe||'guerriero').slice(0,30),
   livello:clamp(+pg.livello||1,1,20),xp:clamp(+pg.xp||0,0,999999),lumite:clamp(+pg.lumite||0,0,99999),
   cicatrice:cic,eco:clamp(+pg.eco||0,cic,9),stats,
   competenze:Array.isArray(pg.competenze)?pg.competenze.map(String).slice(0,20):[],
   armi:Array.isArray(pg.armi)?pg.armi.map(String).slice(0,10):[],
   armatura:pg.armatura?String(pg.armatura).slice(0,30):null,scudo:Boolean(pg.scudo),
   incantesimi:Array.isArray(pg.incantesimi)?pg.incantesimi.map(String).slice(0,30):[],
   semePaura:pg.semePaura?String(pg.semePaura).slice(0,30):null,
   sfinimento:clamp(+pg.sfinimento||0,0,6),ca:clamp(+pg.ca||10,1,40),
   hpMax:hMax,hp:clamp(+pg.hp||1,1,hMax),
   zaino:Array.isArray(pg.zaino)?pg.zaino.filter(i=>OGGETTI[i]).slice(0,30):[],
   stato:'ok'
  };
  if(pg.genere==='f'||pg.genere==='m')p.genere=pg.genere;
  /* Eco (sostituisce l'Eco nel motore 5e): SAN 0-100, follie permanenti, stigmi, scelte di livello in sospeso */
  p.sanMax=clamp(+pg.sanMax||Math.min(100,stats.SAG*5),1,100);
  p.san=clamp(Number.isFinite(+pg.san)?+pg.san:p.sanMax,0,p.sanMax);
  p.follieIndefinite=Array.isArray(pg.follieIndefinite)?pg.follieIndefinite.map(String).slice(0,10):[];
  p.stigmi=Array.isArray(pg.stigmi)?pg.stigmi.map(String).slice(0,10):[];
   if(pg.classi&&typeof pg.classi==='object'){const c={};Object.keys(pg.classi).slice(0,2).forEach(k=>{const n=clamp(Math.floor(+pg.classi[k])||0,0,20);if(D5x().CLASSI[k]&&n)c[k]=n});if(Object.keys(c).length===2&&c[p.classe])p.classi=c}
  if(typeof pg.prossima==='string'&&D5x().CLASSI[pg.prossima])p.prossima=pg.prossima;
  if(pg.slot&&typeof pg.slot==='object'){const mx=MG5().slotDi(p);p.slot={};for(const l in mx)if(Number.isFinite(+pg.slot[l]))p.slot[l]=clamp(+pg.slot[l],0,mx[l])}
  if(pg.tenaciaUsata)p.tenaciaUsata=true;
  if(STR5()?.di({strada:pg.strada,classe:p.classe,classi:p.classi,livello:p.livello}))p.strada=pg.strada;
  if(pg.asiFatti)p.asiFatti=clamp(+pg.asiFatti||0,0,7);
  if(pg.magieFatte)p.magieFatte=clamp(+pg.magieFatte||0,0,19);
  if(pg.puntiFatti)p.puntiFatti=clamp(+pg.puntiFatti||0,0,40);
  if(Array.isArray(pg.nodi)&&pg.nodi.length)p.nodi=pg.nodi.map(String).slice(0,60);
  {const d=CL5().pulisciDeposito(pg.deposito);if(d)p.deposito=d}
  {const t=AL5().pulisciTempre(pg.tempre);if(Object.keys(t).length)p.tempre=t}
  if(pg.speciali&&SP5()){const q=SP5().pulisci(pg.speciali);if(Object.keys(q).length){p.speciali=q;p.zaino=p.zaino.filter(i=>!Object.values(q).includes(i))}}
  if(pg.potenz&&typeof pg.potenz==='object'){p.potenz={};Object.keys(pg.potenz).slice(0,60).forEach(k=>{const n=clamp(+pg.potenz[k]||0,0,3);if(n)p.potenz[k]=n})}
  if([0,1,2].includes(pg.veste))p.veste=pg.veste;
  {const l=AS5()?.pulisci(pg.look,p.razza);if(l)p.look=l}
  if(DO5()?.def(pg.dono))p.dono=pg.dono;
  if(typeof pg.background==='string'&&/^[a-z_]{2,20}$/.test(pg.background))p.background=pg.background;
  if(pg.segreto&&/^[a-z]{2,20}$/.test(pg.segreto.id||''))p.segreto=pg.segreto.detto?{id:pg.segreto.id,detto:1}:{id:pg.segreto.id};
  if(pg.capiti&&typeof pg.capiti==='object')p.capiti=Object.fromEntries(Object.keys(pg.capiti).filter(k=>OGGETTI[k]&&[1,2].includes(pg.capiti[k])).slice(0,12).map(k=>[k,pg.capiti[k]]));
  ecoDaSan(p);
  if(Array.isArray(pg.tsCompetenti))p.tsCompetenti=pg.tsCompetenti.map(String).slice(0,6);
  if(Number.isFinite(+pg.velBase))p.velBase=clamp(+pg.velBase,0,30);
  if(Number.isFinite(+pg.scurovisione))p.scurovisione=clamp(+pg.scurovisione,0,120);
  if(Number.isFinite(+pg.bonusHpLivello))p.bonusHpLivello=clamp(+pg.bonusHpLivello,0,10);
  if(Array.isArray(pg.follia))p.follia=pg.follia.slice(0,10);
  if(Array.isArray(pg.condizioni))p.condizioni=pg.condizioni.map(String).slice(0,20);
  if(pg.morte&&typeof pg.morte==='object')p.morte={successi:clamp(+pg.morte.successi||0,0,3),fallimenti:clamp(+pg.morte.fallimenti||0,0,3)};
  if(Number.isFinite(+pg.dadiVitaDisp))p.dadiVitaDisp=clamp(+pg.dadiVitaDisp,0,20);
  if(Array.isArray(pg.equip))p.equip=pg.equip.map(String).slice(0,30);
  if(pg.dote)p.dote=1;
  onesto(p);R5x().completaDote(p);MG5().ripristinaFonti(p,pg.fontiMagie);return p;
 }
 const p=SQ.nuovoPg({id:pg.id.slice(0,20),owner:dev,nome:pg.nome,razza:pg.razza,gilda:pg.gilda,genere:pg.genere,ritratto:pg.ritratto});
 p.xp=clamp(+pg.xp||0,0,2000);p.lumite=clamp(+pg.lumite||0,0,99999);p.cicatrice=clamp(+pg.cicatrice||0,0,9);p.eco=clamp(+pg.eco||0,p.cicatrice,9);
 if(OGGETTI[pg.arma]?.tipo==='arma')p.arma=pg.arma;if(OGGETTI[pg.armatura]?.tipo==='armatura')p.armatura=pg.armatura;
 if(Array.isArray(pg.zaino))p.zaino=pg.zaino.filter(i=>OGGETTI[i]).slice(0,30);
 if(pg.alloc&&typeof pg.alloc==='object'){p.alloc={};['FOR','AGI','MEN'].forEach(k=>{const v=clamp(+pg.alloc[k]||0,0,3);if(v)p.alloc[k]=v})}
 p.hp=clamp(+pg.hp||1,1,SQ.hpMax(p));if(pg.stato==='morto')return null;return p;
}

/* partita riaperta: chi era nato con meno armi o magie della sua classe le riceve adesso, e lo legge nel registro */
SQ.completaDoti=S=>{if(!S||S.combat||S.combat5e)return;const D=D5x();Object.values(S.pgs||{}).forEach(p=>{if(!is5ePg(p)||p.stato==='morto')return;const n=R5x().completaDote(p).map(k=>(D.ARMI[k]||D.INCANTESIMI[k]).nome);if(n.length)log(S,`riceve quello che gli mancava dall'inizio: ${n.join(', ')}.`,'crit',p.nome)})};

/* ---------- campagna ---------- */
SQ.nuovaCampagna=nome=>({v:2,nome:String(nome||'Campagna').slice(0,40),t:Date.now(),fama:0,stratoMax:-1,fatte:{},missione:'',pgs:{},membri:[],
 fase:'citta',strato:0,mappa:null,stanza:null,combat:null,combat5e:null,capo:0,accampati:false,smarriti:[],uid:1,log:[],flash:null,giorno:1});
const log=(S,txt,tipo='',chi='')=>{S.log.unshift({t:Date.now(),txt,tipo,chi});if(S.log.length>120)S.log.length=120};
const flash=(S,f)=>{S.flash={t:Date.now()+Math.random(),...f}};
/* eventi visivi del combattimento: la UI li disegna in ordine (solo presentazione, nessun effetto sulle regole) */
const ARMA_VFX={pugnale:'taglio',due_pugnali:'taglio',spada_lunga:'fendente',falce:'fendente',lama_lumite:'fendente',ascia:'mazzata',bastone:'mazzata',verga:'mazzata',arco_corto:'freccia',balestra:'freccia'};
/* legami tra compagni: crescono aiutandosi; danno +1/+2 al tiro quando si combatte insieme */
const chiaveL=(a,b)=>[a,b].sort().join('|');
function lega(S,a,b,n=1){if(!a||!b||a===b)return;S.legami=S.legami||{};const k=chiaveL(a,b);S.legami[k]=(S.legami[k]||0)+n}
SQ.legame=(S,a,b)=>((S.legami||{})[chiaveL(a,b)]||0);
function merita(S,id,n){const C=S.combat;if(!C||!id)return;C.merito=C.merito||{};C.merito[id]=(C.merito[id]||0)+n}
const vfx=(S,e)=>{S.vfxN=(S.vfxN||0)+1;S.vfx=(S.vfx||[]).concat({n:S.vfxN,...e}).slice(-12)};
SQ.log=log;
const attivi=S=>S.membri.map(id=>S.pgs[id]).filter(p=>p&&p.stato==='ok');
const nonMorti=S=>S.membri.map(id=>S.pgs[id]).filter(p=>p&&p.stato!=='morto');
SQ.attivi=attivi;
SQ.capo=S=>{const a=attivi(S);return a.length?a[S.capo%a.length]:null};
SQ.puoScendere=(S,s)=>s===0||(S.stratoMax>=s-1&&(!STRATI[s].req||!!S.fatte[STRATI[s].req]));
SQ.disponibile=(S,m)=>!S.fatte[m.id]&&m.req.every(r=>S.fatte[r]);
SQ.prezzo=(i,mercante,p)=>Math.ceil((OGGETTI[i]?.prezzo||0)*(mercante?1.25:1)*(1-(p?SQ.bonus(p,'sconto'):0)));
SQ.negozio=(S,v5e=false)=>Object.keys(OGGETTI).filter(i=>(v5e||!OGGETTI[i].solo5e)&&OGGETTI[i].prezzo&&!OGGETTI[i].unico&&OGGETTI[i].rar<=Math.min(3,SQ.fama(S.fama)+((S.sede||{}).armeria||0)));
/* le pozioni per un eroe 5e, anche quelle non ancora in vendita: tra = capitoli da chiudere prima che arrivino (ogni capitolo dà 2 di fama) */
SQ.pozioni5e=S=>{const ora=SQ.negozio(S,true),arm=(S.sede||{}).armeria||0;
 return Object.keys(OGGETTI).filter(i=>OGGETTI[i].tipo==='consumo'&&OGGETTI[i].prezzo&&!OGGETTI[i].unico&&utile5e(i)).map(id=>({id,tra:ora.includes(id)?0:Math.max(1,Math.ceil(((FAMA[OGGETTI[id].rar-arm]||{min:0}).min-(S.fama||0))/2))})).sort((a,b)=>a.tra-b.tra)};

/* PG 5e: una sola Eco. Il contatore vero è l'Eco (SAN 0-sanMax); 1 punto Eco = 3 SAN. p.eco resta come valore derivato per barre e scheda. */
const is5ePg=p=>!!(p&&p.v5e&&p.stats);
function ecoDaSan(p){const m=p.sanMax||50;p.eco=clamp(Math.round(10-10*(p.san==null?m:p.san)/m),0,9);return p.eco}
/* Aumenti di caratteristica (5e): livelli 4, 8, 12, 16, 19; il guerriero anche 6 e 14, il ladro anche 10. Si SCELGONO (non automatici). */
const ASI_LIVELLI=c=>[4,8,12,16,19].concat(c==='guerriero'?[6,14]:c==='ladro'?[10]:[]);
/* una riserva sola: un punto a livello (il primo subito), quelli mancati alla creazione (R5.puntiArretrati) e altri due a ogni livello d'aumento. Si spendono nell'albero: caratteristiche (tetto 20) o nodi */
const puntiAvuti=p=>(p.livello||1)+2*asiDi(p)+R5x().puntiArretrati(p),puntiInCaratteristiche=p=>(p.puntiFatti||0)+2*(p.asiFatti||0); /* asiFatti: aumenti scelti prima dell'albero */
SQ.puntiPendenti=p=>is5ePg(p)?Math.max(0,puntiAvuti(p)-puntiInCaratteristiche(p)-AL5().costo(p)):0;
/* magie nuove da scegliere: una a livello per gli incantatori pieni, finché la classe ne ha */
SQ.magieImparabili=p=>is5ePg(p)?MG5().imparabiliDi(p):[];
SQ.magiePendenti=p=>is5ePg(p)?Math.min(SQ.magieImparabili(p).length,Math.max(0,MG5().guadagnateDi(p)-(p.magieFatte||0))):0;
const asiDi=p=>ASI_LIVELLI(R5x().classiDi(p).length<2?p.classe:'').filter(l=>l<=(p.livello||1)).length; /* con due classi contano i livelli totali, senza gli aumenti in più di guerriero e ladro */
/* Slot incantesimo dei PG 5e: frazione 1 = tutti, 0.5 = metà (arrotondata per eccesso) */
SQ.slotRipristina=(p,frac=1)=>{if(!is5ePg(p))return;if(frac>=1)delete p.tenaciaUsata;if(D5x().CLASSI[p.classe]?.incantatore==='patto')frac=1;const mx=MG5().slotDi(p),cur=p.slot||{};p.slot={};for(const l in mx)p.slot[l]=Math.min(mx[l],(frac>=1?0:(+cur[l]||0))+Math.ceil(mx[l]*frac))};
SQ.sanSync=p=>is5ePg(p)?ecoDaSan(p):0;
SQ.ecoPt=p=>is5ePg(p)?Math.max(0,Math.round(((p.sanMax||50)-(p.san==null?p.sanMax||50:p.san))/3)):Math.max(0,(p.eco||0)-(p.cicatrice||0));
/* Stigmi: segni fisici permanenti del Baratro. Compaiono la prima volta che l'Eco scende sotto metà. */
SQ.STIGMI=[
 {id:'branchie',nome:'Branchie del Giuramento',desc:'Fessure sul collo che si aprono quando trattieni il fiato.'},
 {id:'occhio',nome:'Occhio Calcificato',desc:'Un occhio diventa pietra lattiginosa, ma vede ciò che si muove nel buio.'},
 {id:'arto',nome:'Arto Protoplasmatico',desc:'Un braccio a volte si allunga e si piega dove non dovrebbe.'},
 {id:'laringe',nome:'Laringe Alterata',desc:'La voce ha un secondo tono, basso, che non è tuo.'}];
SQ.testoMente=(p,n)=>is5ePg(p)?(n>0?'−':'+')+Math.abs(n)*3+' Eco':(n>0?'+':'')+n+' Eco';
const SOGLIA_FOLLIA=20;
function stigma(S,p){
 p.stigmi=Array.isArray(p.stigmi)?p.stigmi:[];if(p.stigmi.length)return;
 const s=pick(SQ.STIGMI);p.stigmi.push(s.id);
 log(S,`Sulla pelle compare uno Stigma: ${s.nome}. ${s.desc}`,'fail',p.nome);
}
function folliaIndefinita(S,p){
 p.follieIndefinite=Array.isArray(p.follieIndefinite)?p.follieIndefinite:[];if(p.follieIndefinite.length)return;
 const F=SN5().FOLLIE_INDEFINITE,f=F[Math.floor(SQ.rng()*F.length)];p.follieIndefinite.push(f.id);
 log(S,`La mente cede in un punto e non torna più come prima: ${f.nome}.`,'fail',p.nome);
}
function eco(S,p,n){
 if(!p||p.stato==='morto')return;
 if(is5ePg(p)){
  const m=p.sanMax||50;p.san=clamp((p.san==null?m:p.san)-n*3,0,m);
  if(n>0&&p.san<m*(p.background==='sangue'?.65:.5))stigma(S,p); /* il sangue dei Morrel (Innsmouth) lo mostra prima */
  if(n>0&&p.san>0&&p.san<SOGLIA_FOLLIA)folliaIndefinita(S,p);
  if(p.san<=0&&p.stato!=='recuperato'){p.san=Math.max(5,Math.round(m*0.1));p.stato='recuperato';p.hp=Math.max(1,p.hp||0);log(S,'La mente si spezza. Viene riportato in superficie, svuotato, con pochissimo Eco.','fail',p.nome);togliDaOrdine(S,p.id)}
  ecoDaSan(p);return;
 }
 p.eco=clamp((p.eco||0)+n,p.cicatrice||0,10);
 if(p.eco>=10){
  p.stato='morto';p.hp=0;S.membri=S.membri.filter(x=>x!==p.id);
  S.smarriti.push({id:'smarrito_'+p.id,nome:p.nome,s:S.strato,lvl:SQ.lvl(p),lumite:p.lumite});
  log(S,`L'Eco lo sommerge. ${p.nome} non c'è più: ora vaga nel Baratro come Smarrito.`,'morte',p.nome);
  flash(S,{k:'morte',tit:p.nome+' è Smarrito',sub:"L'Eco ha vinto. Il personaggio è perso per sempre."});
  togliDaOrdine(S,p.id);
 }
}
function togliDaOrdine(S,id){const C=S.combat;if(!C)return false;const i=C.ordine.indexOf(id);if(i<0)return false;C.ordine.splice(i,1);const cur=i===C.idx;if(i<=C.idx)C.idx--;return cur}
function ferisci(S,p,n){
 if(!p||p.stato!=='ok')return;
 p.hp=clamp(p.hp-n,0,SQ.hpMax(p));
 if(p.hp===0){p.stato='terra';log(S,'è a terra!','fail',p.nome)}
}
function cura(p,n){if(p.stato==='ok'||p.stato==='terra'){p.hp=clamp(p.hp+n,0,SQ.hpMax(p));if(p.stato==='terra'&&p.hp>0)p.stato='ok'}}
/* I livelli nuovi vanno alla classe scelta con «crescita» (p.prossima), altrimenti alla prima. Al primo livello di una classe che lancia arrivano due trucchetti. */
function cresci(p,l2){
 if(p.prossima&&!destinazioneValida(p,p.prossima))delete p.prossima;
 const k=p.prossima||p.classe,n=l2-(p.livello||1);
 if(k!==p.classe||p.classi){
  const nuova=!p.classi;p.classi=p.classi||{[p.classe]:p.livello||1};p.classi[k]=(p.classi[k]||0)+n;
  if(nuova)MG5().iniziali(k).filter(i=>D5x().INCANTESIMI[i].livello===0&&!(p.incantesimi||[]).includes(i)).forEach(i=>{p.incantesimi=(p.incantesimi||[]).concat(i)});
 }
 p.livello=l2;return p.classi?`Ora è ${SQ.nomeClassi(p)}`:'';
}
SQ.nomeClassi=p=>{const c=R5x().classiDi(p),n=k=>D5x().nomeClasse(k,p.genere);return c.length>1?c.map(([k,l])=>`${n(k)} ${l}`).join(' e '):n(p.classe)};
/* le classi in cui può crescere: la sua, la seconda già presa, o una nuova se ha 13 dove serve */
SQ.classiPossibili=p=>{const mie=R5x().classiDi(p).map(([k])=>k);return Object.keys(D5x().CLASSI).filter(k=>mie.length<2||mie.includes(k)).map(k=>{const r=mie.includes(k)?{ok:true}:PR5().puoMulticlasse(p,k);return{id:k,mia:mie.includes(k),ok:r.ok,motivo:r.motivo||''}})};
function destinazioneValida(p,k){
 if(!Object.prototype.hasOwnProperty.call(D5x().CLASSI,k))return false;
 if(k===p.classe)return true;
 if(p.classi)return Object.prototype.hasOwnProperty.call(p.classi,k)&&p.classi[k]>0;
 return PR5().puoMulticlasse(p,k).ok;
}
SQ.anteprimaCrescita=(p,k)=>{
 if(!p||p.livello>=20||!destinazioneValida(p,k))return null;
 const futuro={...p,prossima:k};
 if(p.classi)futuro.classi={...p.classi};
 cresci(futuro,(p.livello||1)+1);
 return {livello:futuro.livello,nome:SQ.nomeClassi(futuro),vita:R5x().hpMax(futuro),
  slot:MG5().slotDi(futuro),magie:SQ.magiePendenti(futuro),
  trucchetti:(futuro.incantesimi||[]).filter(id=>!(p.incantesimi||[]).includes(id))};
};
function daiXp(S,p,n){if(!p||p.stato==='morto')return;
 if(p.v5e){const l=p.livello||1;p.xp=(p.xp||0)+Math.round(n*(1+SQ.bonus(p,'xp')+.05*((S.sede||{}).archivio||0)));
  const l2=Math.min(20,R5x().livelloDaXp(p.xp));
  if(l2>l){const nuova=cresci(p,l2);p.hpMax=R5x().hpMax(p);p.hp=p.hpMax;SQ.slotRipristina(p,1);const pt=SQ.puntiPendenti(p);log(S,`sale al livello ${l2}!${nuova?` ${nuova}.`:''}${pt?` Ha ${pt} ${pt===1?'punto':'punti'} da spendere.`:''}${SQ.magiePendenti(p)?' Può imparare una nuova magia.':''}`,'crit',p.nome)}
  return}
 const l=SQ.lvl(p);p.xp+=Math.round(n*(1+SQ.bonus(p,'xp')+.05*((S.sede||{}).archivio||0)));const l2=SQ.lvl(p);if(l2>l){p.hp=SQ.hpMax(p);const nu=GILDE[p.gilda].ab.find(a=>a.lv===l2);log(S,`sale al livello ${l2}!${nu?' Nuova abilità: '+nu.n+'.':''}`,'crit',p.nome)}}
/* chi ha saltato una serata torna con l'esperienza e la lumite di chi, fra i presenti, ne ha di meno */
function alPasso(S,p){const altri=S.membri.map(i=>S.pgs[i]).filter(x=>x&&x!==p&&x.stato!=='morto');if(!p.riposa)return;delete p.riposa;if(!altri.length)return;
 const xp=Math.min(...altri.map(x=>x.xp||0)),lu=Math.min(...altri.map(x=>x.lumite||0));
 if((p.lumite||0)<lu)p.lumite=lu;
 if((p.xp||0)<xp){if(p.v5e){p.xp=xp;daiXp(S,p,0)}else daiXp(S,p,xp-(p.xp||0));log(S,'ascolta attorno al fuoco che cosa è successo: è di nuovo al passo con la compagnia.','',p.nome)}}
function lumite(p,n){p.lumite=Math.max(0,(p.lumite||0)+Math.round(n>0?n*(1+0.5*SQ.passiva(p,'lumite')):n))}
/* nello scontro tattico armi e armature vecchie non si impugnano: chi gioca in 5e trova solo cose che gli servono */
const NON_5E=['corda_benedetta','lanterna_lumite','maschera_tessitore'];
const utile5e=i=>{const o=OGGETTI[i];return o.tipo==='consumo'?!o.combat&&!NON_5E.includes(i):o.tipo==='reliquia'&&!o.aff&&!NON_5E.includes(i)};
function oggettoCasuale(s,bonus=0,v5e=false){
 /* grado del bottino: Comune, Raro, Epico, Mitico (Leggendario solo dai capi). Più si scende, più è facile trovare di meglio. */
 const r=SQ.rng()*100+s*4+bonus*15,grado=r<55?0:r<82?1:r<95?2:3;
 for(let g=grado;g>=0;g--){const pool=Object.keys(OGGETTI).filter(i=>{const o=OGGETTI[i];return (v5e||!o.solo5e)&&o.prezzo&&!o.capo&&o.tipo!=='chiave'&&(o.rar||0)===g&&(!v5e||utile5e(i))});if(pool.length)return pick(pool)}
 return null;
}
function oggettoCapo(){return pick(Object.keys(OGGETTI).filter(i=>OGGETTI[i].capo))}
function recupero(S,p){
 const tieni=(p.zaino||[]).filter(i=>OGGETTI[i].tipo==='chiave'||OGGETTI[i].cimelio||i==='maschera_tessitore');
 const persi=(p.zaino||[]).length-tieni.length;
 p.zaino=tieni;p.stato='recuperato';p.hp=1;
 if(p.v5e){log(S,`${typeof SQ_CAMPAGNA_V2!=='undefined'?'si risveglia al campo, trascinato fuori dal buio':"viene recuperato dall'Ordine della Corda e riportato in città"}. Perde lo zaino (${persi} oggetti).`,'fail',p.nome);return}
 p.cicatrice=Math.min(9,(p.cicatrice||0)+1);p.eco=Math.max(p.eco,p.cicatrice);
 log(S,`viene recuperato dall'Ordine della Corda e riportato in città. Perde lo zaino (${persi} oggetti) e porta una nuova cicatrice d'Eco.`,'fail',p.nome);
}

/* ---------- mappa ---------- */
SQ.generaMappa=(s,missione)=>{
 const R=6,nodi=[],righe=[];let id=0;
 for(let r=0;r<R;r++){const n=r===0||r===R-1?1:(d(2)+1);righe.push([]);for(let c=0;c<n;c++){const x=(c+1)/(n+1);const nd={id:id++,r,c,x,y:r/(R-1),tipo:'mostro',link:[],visto:false,fatto:false};nodi.push(nd);righe[r].push(nd)}}
 for(let r=0;r<R-1;r++){const A=righe[r],B=righe[r+1];const k=(i,a,b)=>b===1?0:Math.round(i*(b-1)/Math.max(1,a-1));
  B.forEach((nb,j)=>{const a=A[A.length===1?0:k(j,B.length,A.length)];if(!a.link.includes(nb.id))a.link.push(nb.id)});
  A.forEach((na,i)=>{const b=B[B.length===1?0:k(i,A.length,B.length)];if(!na.link.includes(b.id))na.link.push(b.id);
   if(B.length>1&&SQ.rng()<0.35){const j=clamp(B.indexOf(b)+(SQ.rng()<.5?-1:1),0,B.length-1);if(!na.link.includes(B[j].id))na.link.push(B[j].id)}});
 }
 const pesi=[['mostro',38],['evento',24],['reperto',11],['trappola',12],['riposo',6],['mercante',4],['elite',5]];
 const tot=pesi.reduce((t,x)=>t+x[1],0);
 nodi.forEach(n=>{if(n.r===0){n.tipo='ingresso';n.visto=n.fatto=true;return}if(n.r===R-1){n.tipo='fondo';return}
  let x=SQ.rng()*tot;for(const[t,w]of pesi){if((x-=w)<0){n.tipo=t;break}}if(n.tipo==='elite'&&n.r<2)n.tipo='mostro'});
 const tarde=nodi.filter(n=>n.r>=3&&n.r<R-1);
 if(!tarde.some(n=>n.tipo==='riposo'))pick(tarde).tipo='riposo';
 if(missione){const cand=tarde.filter(n=>n.tipo!=='riposo');(cand.length?pick(cand):pick(tarde)).tipo='missione'}
 return {nodi,pos:0};
};
SQ.raggiungibili=S=>{if(!S.mappa)return[];const n=S.mappa.nodi[S.mappa.pos];return n?n.link:[]};

/* ---------- mostri ---------- */
function creaNemico(S,id,mod){
 let m;
 if(id.startsWith('smarrito_')){const x=S.smarriti.find(z=>z.id===id);if(!x)return null;
  m={n:'Smarrito: '+x.nome,vita:20+x.lvl*6+x.s*6,atk:3+x.lvl+x.s,dif:12+Math.floor(x.lvl/2)+x.s,danno:[2,6,x.s],eco:2,t:'Era uno di voi.'};}
 else m=MOSTRI[id];
 if(!m)return null;
 const alfa=mod==='alfa';
 const np=Math.max(1,attivi(S).length),vita=Math.round(m.vita*(alfa?1.6:1)*(0.55+0.15*np));
 return {uid:'n'+(S.uid++),id,n:m.n+(alfa?' alfa':''),hp:vita,max:vita,atk:m.atk+(alfa?1:0),dif:m.dif,danno:m.danno,eco:m.eco||0,abil:m.abil||'',elite:!!(m.elite||alfa),capo:!!m.elite,stordito:false};
}
function pescaMostri(S,tipo){
 const s=S.strato,pool=Object.keys(MOSTRI).filter(k=>MOSTRI[k].s===s&&!MOSTRI[k].elite);
 const party=attivi(S).length||1;
 if(tipo==='fondo'){const g=Object.keys(MOSTRI).find(k=>MOSTRI[k].s===s&&MOSTRI[k].elite);const l=[g];if(party>=3)l.push(pick(pool));return l.map(x=>[x])}
 if(tipo==='elite')return [[pick(pool),'alfa']].concat(party>=3?[[pick(pool)]]:[]);
 const sm=S.smarriti.filter(x=>x.s===s);
 if(sm.length&&SQ.rng()<0.35)return [[pick(sm).id]];
 const n=clamp(1+Math.floor((party-1)/3)+(SQ.rng()<0.25?1:0),1,3);
 return Array.from({length:n},()=>[pick(pool)]);
}
function iniziaCombattimento(S,lista,origine,variante){
 const att5=attivi(S);
 if(L5()&&L5().puoUsare(S,att5)){
  const st=L5().avvia(S,lista,origine,{attivi:att5,seed:Math.floor(SQ.rng()*1e9),variante});
  S.fase='combattimento';
  const nomi=Object.values(st.scontro.creature).filter(c=>c.lato!=='pg').map(c=>c.nome);
  const luogo=st.scontro.esplora?(typeof module!=='undefined'?require('./content/esplora_v2.js'):root.SQ_ESPLORA_V2).LUOGHI[st.scontro.esplora.luogo]:null;
  log(S,luogo?`${luogo.nome}. Le porte sono chiuse.`:`Combattimento tattico! ${nomi.join(', ')}.`,'mst','');
  const gruppi={};nomi.forEach(n=>{const k=n.replace(/ \d+$/,'');gruppi[k]=(gruppi[k]||0)+1});
  flash(S,{k:'carta',tit:luogo?luogo.nome:Object.entries(gruppi).slice(0,3).map(([k,n])=>n>1?`${k} ×${n}`:k).join(' · '),sub:nomi.length>1?`${nomi.length} nemici`:'',img:luogo?null:{mostro:st.nemici[0]&&st.nemici[0].id},tipo:origine,
   nota:(variante&&variante.testo)||'',tratti:L5().trattiInCampo?L5().trattiInCampo(st):[]});
  if(L5().finito(S))fine5e(S);
  return;
 }
 const nemici=lista.map(([id,mod])=>creaNemico(S,id,mod)).filter(Boolean);
 if(!nemici.length){const pool=Object.keys(MOSTRI).filter(k=>MOSTRI[k].s===S.strato&&!MOSTRI[k].elite);const n=creaNemico(S,pick(pool.length?pool:Object.keys(MOSTRI)));if(n)nemici.push(n)}
 S.combat={nemici,ordine:attivi(S).map(p=>p.id),idx:0,round:1,guardia:{},fiuto:0,veleno:{},origine:origine||'mostro',merito:{},copre:{},colpiR:{},legame:{}};
 attivi(S).forEach(p=>{const m=Math.max(0,...attivi(S).filter(x=>x.id!==p.id).map(x=>SQ.legame(S,p.id,x.id)));S.combat.legame[p.id]=m>=10?2:m>=4?1:0});
 S.fase='combattimento';
 log(S,`Combattimento! ${nemici.map(n=>n.n).join(', ')}.`,'mst','');
 flash(S,{k:'carta',tit:nemici.map(n=>n.n).join(' · '),sub:nemici.length>1?`${nemici.length} nemici`:MOSTRI[nemici[0].id]?.t||'',img:{mostro:nemici[0].id},tipo:origine});
 if(!S.combat.ordine.length)sconfitta(S);
}
const vivi=S=>S.combat.nemici.filter(n=>n.hp>0);
SQ.diTurno=S=>S.combat?S.combat.ordine[S.combat.idx]:null;

function avanzaTurno(S){
 const C=S.combat;if(!C)return;
 if(!vivi(S).length)return vittoria(S);
 for(let g=0;g<60;g++){
  C.idx++;
  if(C.idx>=C.ordine.length){turnoMostri(S);if(!S.combat)return;C.round++;C.guardia={};C.copre={};C.colpiR={};C.idx=0;
   C.ordine=C.ordine.filter(id=>S.pgs[id]&&S.pgs[id].stato!=='morto'&&S.membri.includes(id));
   attivi(S).forEach(p=>{if(!C.ordine.includes(p.id))C.ordine.push(p.id)});}
  if(!attivi(S).length)return sconfitta(S);
  if(!vivi(S).length)return vittoria(S);
  const p=S.pgs[C.ordine[C.idx]];if(p&&p.stato==='ok')return;
  if(p&&p.stato==='terra'&&!p.stabile)tiroMorte(S,p);
 }
 sconfitta(S);
}
/* SRD 5.1: a terra, ogni turno un d20. 10+ successo, 1 vale due fallimenti, 20 rialza con 1 vita.
   3 successi: stabile. 3 fallimenti: caduto (morto, si può riportare in vita al tempio). */
function tiroMorte(S,p){const n=d(20);p.tm=p.tm||{s:0,f:0};
 if(n===20){p.stato='ok';p.hp=1;p.tm=null;log(S,`tira contro la morte: 20! Si rialza con 1 vita.`,'crit',p.nome);return}
 if(n>=10)p.tm.s++;else p.tm.f+=(n===1?2:1);
 if(p.tm.f>=3){p.stato='caduto';p.hp=0;log(S,`tira contro la morte: ${n}. Non respira più.`,'morte',p.nome);togliDaOrdine(S,p.id);return}
 if(p.tm.s>=3){p.stabile=true;log(S,`tira contro la morte: ${n}. Si stabilizza.`,'',p.nome);return}
 log(S,`tira contro la morte: ${n} (${p.tm.s} successi, ${p.tm.f} fallimenti).`,n>=10?'':'fail',p.nome)}
function turnoMostri(S){
 const C=S.combat;
 for(const m of vivi(S)){
  if(m.stordito){m.stordito=false;log(S,'è stordito e non attacca.','',m.n);continue}
  if(m.abil==='rigenera'&&m.hp<m.max){m.hp=Math.min(m.max,m.hp+4);log(S,'si rigenera (+4).','',m.n)}
  const bersagli=attivi(S);if(!bersagli.length)break;
  const colpi=m.abil==='doppio'?2:1;
  for(let k=0;k<colpi;k++){
   const lista=m.abil==='area'?attivi(S):[SQ.rng()<0.5?attivi(S).sort((a,b)=>a.hp/SQ.hpMax(a)-b.hp/SQ.hpMax(b))[0]:pick(attivi(S))].filter(Boolean);
   for(const p0 of lista){
    const cop=C.copre[p0.id]&&S.pgs[C.copre[p0.id]],p=cop&&cop.stato==='ok'?cop:p0;if(p!==p0){log(S,`si mette davanti a ${p0.nome}.`,'',p.nome);lega(S,p.id,p0.id,1)}
    const n=d(20),tot=n+m.atk-SQ.passiva(p,'protezione'),dif=SQ.dif(p)+(C.guardia[p.id]||0);
    if(n===20||(n!==1&&tot>=dif)){
     let dn=tira(m.danno)*(n===20?2:1);if(m.abil==='area')dn=Math.ceil(dn/2);if(m.abil==='veleno')dn+=d(4);
     ferisci(S,p,dn);merita(S,p.id,Math.ceil(dn/2));vfx(S,{k:'artiglio',da:m.uid,a:p.id,dn,crit:n===20,morto:p.stato!=='ok'});
     log(S,`colpisce ${p.nome}${n===20?' con un CRITICO':''}: ${dn} danni (${p.hp}/${SQ.hpMax(p)}).`,'fail',m.n);
     if(m.abil==='ruba'&&p.lumite>0){const r=Math.min(p.lumite,d(6)*2);p.lumite-=r;log(S,`ruba ${r} lumite a ${p.nome}.`,'fail',m.n)}
     if(m.eco&&(m.elite||n>=17))eco(S,p,m.eco);
    }else{vfx(S,{k:'parato',da:m.uid,a:p.id});log(S,`attacca ${p.nome} ma manca (${tot} contro ${dif}).`,'',m.n)}
   }
  }
 }
}
function vittoria(S){
 const C=S.combat,s=S.strato,cand=nonMorti(S).filter(p=>p.stato!=='recuperato');
 let xp=0,lum=0,ogg=C.fiuto;
 C.nemici.forEach(n=>{const sm=n.id.startsWith('smarrito_');xp+=(n.elite?40:12)*(s+1);lum+=(n.elite?3:1)*d(6)*(s+1)*2;if(n.elite||sm||SQ.rng()<0.3)ogg++;
  if(sm){const x=S.smarriti.find(z=>z.id===n.id);if(x){lum+=x.lumite||0;S.smarriti=S.smarriti.filter(z=>z!==x)}}});
 /* lumite: 20% alla cassa comune, il resto metà in parti uguali e metà secondo il merito in battaglia */
 const vivi2=cand.filter(p=>p.stato!=='caduto'),cassa=Math.round(lum*.2);S.cassa=(S.cassa||0)+cassa;
 const resto=lum-cassa,mer=C.merito||{},totM=vivi2.reduce((t,p)=>t+(mer[p.id]||0),0)||1;
 const quote={};vivi2.forEach(p=>{quote[p.id]=Math.round(resto*.5/Math.max(1,vivi2.length)+resto*.5*(mer[p.id]||0)/totM)});
 const quota=Math.round(resto/Math.max(1,vivi2.length));
 const xpTesta=C.xp5e!=null?C.xp5e:xp;
 vivi2.forEach(p=>{daiXp(S,p,p.v5e?xpTesta:xp);lumite(p,quote[p.id]||0)});
 const mvp=vivi2.slice().sort((a,b)=>(mer[b.id]||0)-(mer[a.id]||0))[0];
 if(C.origine==='fondo'&&s>=3&&SQ.rng()<0.35){const lg=oggettoCapo();if(lg&&mvp){mvp.zaino.push(lg);log(S,`Dal capo cade un oggetto Leggendario: ${OGGETTI[lg].n}. Lo prende ${mvp.nome}.`,'crit','')}}
 const trovati=[];for(let i=0;i<ogg;i++){const it=oggettoCasuale(s,C.nemici.some(n=>n.elite)?1:0,cand.every(is5ePg));const p=pick(cand.filter(x=>x.stato==='ok'))||cand[0];if(p&&it){p.zaino.push(it);trovati.push(`${OGGETTI[it].n} (${p.nome})`)}}
 log(S,`Vittoria! +${xpTesta} XP a testa. Lumite: ${cassa} alla cassa comune, il resto diviso per merito (${vivi2.map(p=>p.nome+' '+(quote[p.id]||0)).join(', ')}).${mvp&&(mer[mvp.id]||0)>0?` Il più valoroso: ${mvp.nome}.`:''}${trovati.length?' Bottino: '+trovati.join(', ')+'.':''}`,'crit','');
 nonMorti(S).filter(p=>p.stato==='terra').forEach(p=>{p.stato='ok';p.hp=1;p.tm=null;p.stabile=false;log(S,'si rialza a fatica dopo la battaglia.','',p.nome)});
 attivi(S).forEach(p=>cura(p,Math.ceil(SQ.hpMax(p)*0.25)));
 const origine=C.origine;S.combat=null;
 let extra='';
 if(origine==='fondo'){S.stratoMax=Math.max(S.stratoMax,s);S.fama+=1;extra=' Il guardiano è caduto: la via verso il basso è aperta.';
  const m=MISSIONI.find(x=>x.tipo==='elite'&&x.s===s&&SQ.disponibile(S,x));if(m)completaMissione(S,m,SQ.capo(S)||cand[0]);}
 if(origine==='elite')S.fama+=1;
 S.fase=S.stanza?'stanza':'mappa';if(S.stanza)S.stanza.risolta=true;
 flash(S,{k:'vittoria',tit:'Vittoria',sub:`+${xpTesta} XP · lumite: ${vivi2.map(p=>p.nome+' +'+(quote[p.id]||0)).join(', ')} · ${cassa} alla cassa${trovati.length?' · '+trovati.length+' oggetti':''}${extra}`});
}
function sconfitta(S){
 const vivi=nonMorti(S);vivi.filter(p=>p.stato!=='recuperato'&&p.stato!=='caduto').forEach(p=>{recupero(S,p);p.lumite=Math.floor((p.lumite||0)/2);
});
 /* 5e: dopo una disfatta si riparte con almeno tre quarti dell'Eco, anche chi aveva già la mente spezzata:
    altrimenti si perde di nuovo alla prima scena e il capitolo diventa un muro (gli Stigmi restano) */
 vivi.filter(is5ePg).forEach(p=>{const mx=p.sanMax||50;p.san=Math.max(p.san==null?mx:p.san,Math.round(mx*.75));ecoDaSan(p)});
 S.disfatte=(S.disfatte||0)+1;if(S.c&&S.c.segni)S.c.segni['disfatta_'+Math.min(3,S.disfatte)]=true;
 if(S.onore){S.combat=null;S.fase='citta';S.mappa=null;S.stanza=null;if(S.c){S.c.fase='epilogo';S.c.scena=null;S.c.onoreCaduta=true}
  log(S,"Modalità Onore: la compagnia è caduta e nessuno verrà a prendervi.",'morte','');
  flash(S,{k:'sconfitta',tit:'La corda è tagliata',sub:'Modalità Onore: la campagna finisce qui.'});return}
 S.combat=null;S.fase='citta';S.mappa=null;S.stanza=null;S.accampati=false;
 const v2=typeof SQ_CAMPAGNA_V2!=='undefined';
 log(S,v2?'La compagnia è caduta. Vi risvegliate accanto al fuoco spento: metà della lumite non c\'è più.':"La compagnia è caduta. L'Ordine della Corda vi riporta in superficie, uno per uno.",'morte','');
 flash(S,{k:'sconfitta',tit:'Sconfitta',sub:vivi.length?v2?'Vi risvegliate accanto al fuoco spento. Metà della lumite non c\'è più, ma sapete dove tornare.':"Vi risvegliate al tempio di Aldrenn. Gli zaini sono rimasti laggiù.":"Nessuno è tornato. Il Baratro ha preso tutta la compagnia."});
}
function completaMissione(S,m,p){
 S.fatte[m.id]={chi:p?p.nome:'la compagnia',t:Date.now()};if(S.missione===m.id)S.missione='';
 S.fama+=m.premio.fama;const cand=nonMorti(S).filter(x=>x.stato!=='recuperato');cand.forEach(x=>{lumite(x,Math.ceil(m.premio.lumite/cand.length));daiXp(S,x,60)});
 if(p)p.zaino.push(m.ogg);
 log(S,`★ Missione «${m.n}» completata! ${OGGETTI[m.ogg].n} trovato. +${m.premio.fama} fama, ${m.premio.lumite} lumite divisa.`,'crit',p?p.nome:'');
 flash(S,{k:'missione',tit:'Missione compiuta',sub:`${m.n} · ${OGGETTI[m.ogg].n}`,img:{oggetto:m.ogg}});
}

/* ---------- stanze ---------- */
function entraStanza(S,nodo){
 nodo.visto=true;S.mappa.pos=nodo.id;S.capo=(S.capo+1)%Math.max(1,attivi(S).length);
 const capo=SQ.capo(S),s=S.strato;
 S.stanza={tipo:nodo.tipo,nodo:nodo.id,risolta:false};
 const T=nodo.tipo;
 if(T==='mostro'||T==='elite'||T==='fondo'){nodo.fatto=true;S.stanza.risolta=false;return iniziaCombattimento(S,pescaMostri(S,T),T)}
 S.fase='stanza';nodo.fatto=true;
 if(T==='reperto'){
  const it=oggettoCasuale(s,SQ.rng()<0.25?1:0),lum=d(6)*(s+1)*3;
  if(capo){capo.zaino.push(it)}attivi(S).forEach(p=>lumite(p,Math.ceil(lum/attivi(S).length)));
  S.stanza.oggetto=it;S.stanza.risolta=true;
  log(S,`Reperto! ${OGGETTI[it].n} va a ${capo?capo.nome:'nessuno'}, ${lum} lumite divisa.`,'crit','');
  flash(S,{k:'carta',tit:OGGETTI[it].n,sub:`Reperto · a ${capo?capo.nome:'—'} · +${lum} lumite`,img:{oggetto:it},tipo:'reperto'});
 }
 else if(T==='trappola'){
  const tr=pick(TRAPPOLE);S.stanza.trappola=tr.id;S.stanza.esiti=[];
  attivi(S).forEach(p=>{const b=SQ.stat(p,tr.stat)+SQ.passiva(p,'trappole')+SQ.bonus(p,'trappole')+(tr.stat==='MEN'?SQ.eco(p.eco)[1]:0);const n=d(20),ok=n!==1&&(n===20||n+b>=tr.cd);
   let dn=0;if(!ok){dn=tira(tr.danno);ferisci(S,p,dn);if(tr.eco)eco(S,p,tr.eco)}
   S.stanza.esiti.push({chi:p.nome,n,tot:n+b,ok,dn,eco:ok?0:tr.eco});
   log(S,`${tr.n}: ${n}+${b}=${n+b} contro ${tr.cd} → ${ok?'evitata':'colpito, '+dn+' danni'+(tr.eco?' e +'+tr.eco+' Eco':'')}.`,ok?'':'fail',p.nome)});
  S.stanza.risolta=true;
  flash(S,{k:'carta',tit:tr.n,sub:tr.t,tipo:'trappola'});
  if(!attivi(S).length)sconfitta(S);
 }
 else if(T==='evento'){const ev=pick(EVENTI);S.stanza.evento=ev.id;flash(S,{k:'carta',tit:ev.n,sub:ev.t,tipo:'evento'});log(S,`Evento: ${ev.n}. Decide ${capo?capo.nome:'il master'}.`,'mst','')}
 else if(T==='riposo'){flash(S,{k:'carta',tit:'Riposo',sub:'Un anfratto asciutto, lontano dai rumori.',tipo:'riposo'});log(S,'Un luogo sicuro per riposare.','mst','')}
 else if(T==='mercante'){const pool=Object.keys(OGGETTI).filter(i=>OGGETTI[i].prezzo&&!OGGETTI[i].capo&&OGGETTI[i].rar<=clamp(Math.floor(s*0.7)+1,0,3));const unici=pool.filter(i=>OGGETTI[i].unico);S.stanza.merce=[pick(pool),pick(pool),unici.length?pick(unici):pick(pool),pick(pool)].filter((x,i,a)=>a.indexOf(x)===i);
  flash(S,{k:'carta',tit:'Mercante errante',sub:'Non parla. Indica la merce e alza le dita.',tipo:'mercante'});log(S,'Un mercante errante. Prezzi alti, ma siete lontani dalla città.','mst','')}
 else if(T==='missione'){const m=MISSIONI.find(x=>x.id===S.missione);S.stanza.missione=m?.id;flash(S,{k:'carta',tit:m?m.n:'Missione',sub:m?m.t:'',tipo:'missione',img:m?{oggetto:m.ogg}:null});log(S,`Il luogo della missione: ${m?.n}.`,'mst','')}
}
function effetti(S,eff,p){
 const tgt=eff.tutti?attivi(S):[p].filter(Boolean);const out=[];
 tgt.forEach(x=>{
  if(eff.hp){if(eff.hp>0)cura(x,eff.hp);else ferisci(S,x,-eff.hp)}
  if(eff.eco)eco(S,x,eff.eco);
  if(eff.lumite)lumite(x,eff.lumite);
  if(eff.xp)daiXp(S,x,eff.xp);
 });
 if(eff.hp)out.push((eff.hp>0?'+':'')+eff.hp+' vita');if(eff.eco)out.push((eff.eco>0?'+':'')+eff.eco+' Eco');if(eff.lumite)out.push((eff.lumite>0?'+':'')+eff.lumite+' lumite');if(eff.xp)out.push('+'+eff.xp+' XP');
 if(eff.tutti&&out.length)out[out.length-1]+=' a tutti';
 if(eff.oggetto&&p){const it=eff.oggetto==='caso'?oggettoCasuale(S.strato):eff.oggetto==='raro'?oggettoCasuale(S.strato,1):eff.oggetto;p.zaino.push(it);out.push(OGGETTI[it].n)}
 return out.join(', ');
}

/* ---------- combattimento: mosse ---------- */
function attacco(S,p,bersaglio,fx={}){
 const C=S.combat,arma=OGGETTI[p.arma]||{stat:'FOR',danno:[1,4],tiro:0};
 const st=fx.stat||arma.stat,mod=SQ.stat(p,st)+(fx.dado?0:(arma.tiro||0))+(fx.tiro||0)+SQ.bonus(p,'tiro')+((C.legame&&C.legame[p.id])||0)+(st==='MEN'?SQ.eco(p.eco)[1]:0);
 const n=SQ.d20(SQ.vantaggio(fx,bersaglio)),tot=n+mod,crit=fx.critico||n>=Math.min(fx.critDa||20,SQ.minimo(p,'critDa',20)),colpo=fx.sicuro||crit||(n!==1&&tot>=bersaglio.dif);
 let dn=0;
 if(colpo){dn=fx.dado?tira(fx.dado)+SQ.stat(p,st):tira(arma.danno)+SQ.stat(p,st);dn+=(fx.danno||0)+SQ.passiva(p,'danno')+SQ.bonus(p,'danno')+(fx.dado?0:(arma.dannoPiu||0));dn=Math.max(1,dn);
  if(fx.extra)dn+=tira(fx.extra);if(C.veleno[p.id]){dn+=tira(C.veleno[p.id]);delete C.veleno[p.id]}
  if(crit)dn*=2;dn*=(fx.mult||1);
  if(bersaglio.abil==='corazza'&&!fx.ignora)dn=Math.max(1,dn-3);
  if(fx.esecuzione&&bersaglio.hp<=bersaglio.max/2)dn=bersaglio.hp;
  const giaR=(C.colpiR[bersaglio.uid]||[]).filter(x=>x!==p.id);if(giaR.length&&!fx.area){dn+=2;giaR.forEach(x=>lega(S,p.id,x,1));C.coord=(C.coord||0)+1}
  C.colpiR[bersaglio.uid]=[...new Set([...(C.colpiR[bersaglio.uid]||[]),p.id])];
  bersaglio.hp=Math.max(0,bersaglio.hp-dn);merita(S,p.id,dn+(bersaglio.hp<=0?6:0));
  if(bersaglio.capo&&!bersaglio.fase2&&bersaglio.hp>0&&bersaglio.hp<=bersaglio.max/2){bersaglio.fase2=true;bersaglio.atk+=2;bersaglio.danno=[bersaglio.danno[0],(bersaglio.danno[1]||6)+2,bersaglio.danno[2]||0];if(!bersaglio.abil)bersaglio.abil='area';else if(bersaglio.abil!=='area')bersaglio.abil='doppio';log(S,'entra nella seconda fase: più forte, più rabbioso.','crit',bersaglio.n);vfx(S,{k:'fase',a:bersaglio.uid})}}
 return {n,mod,tot,crit,colpo,dn,dis:n===1};
}
function mossa(S,a,p){
 const C=S.combat,vv=vivi(S);let bers=vv.find(n=>n.uid===a.target)||vv[0];
 let txt='',fl=null;
 if(a.m==='attacca'||a.m==='abil'){
  let fx={},ab=null;
  if(a.m==='abil'){ab=SQ.abilita(p)[a.ab|0];if(!ab)return 'Abilità non disponibile';fx=ab.fx;eco(S,p,ab.eco);if(p.stato==='morto'){avanzaTurno(S);return null}}
  const nome=ab?ab.n:'Attacca';
  if(!fx.tipo||fx.tipo==='colpo'){
   const tg=fx.area?vv:[bers];const parti=[];let primo=null;
   const kv=fx.stat==='MEN'?'arcano':fx.area?'onda':(ARMA_VFX[p.arma]||'pugno');
   for(const t of tg){for(let k=0;k<(fx.doppio?2:1);k++){if(t.hp<=0)break;const r=attacco(S,p,t,fx);primo=primo||r;vfx(S,{k:r.colpo?kv:'mancato',da:p.id,a:t.uid,dn:r.colpo?r.dn:0,crit:!!r.crit,morto:t.hp<=0});
    parti.push(`${t.n}: d20 ${r.n}${r.mod>=0?'+':''}${r.mod}=${r.tot} contro ${t.dif} → ${r.colpo?(r.crit?'CRITICO, ':'')+r.dn+' danni'+(t.hp<=0?', abbattuto!':` (${t.hp}/${t.max})`):'mancato'}`);
    }}
   txt=`${nome} → ${parti.join(' · ')}.`;fl={k:'dado',d:primo.n,tot:primo.tot,esito:primo.crit?'CRITICO':primo.dis?'DISASTRO':primo.colpo?'COLPITO':'MANCATO',ok:primo.colpo,chi:p.nome,az:nome};
  }else if(fx.tipo==='guardia'){attivi(S).forEach(x=>C.guardia[x.id]=(C.guardia[x.id]||0)+fx.dif);merita(S,p.id,6);vfx(S,{k:'scudo',da:p.id,a:attivi(S).map(x=>x.id)});txt=`${nome}: +${fx.dif} difesa a tutta la compagnia.`}
  else if(fx.tipo==='cura'){const tg=fx.tutti?attivi(S):[attivi(S).concat(nonMorti(S).filter(x=>x.stato==='terra')).sort((a,b)=>a.hp/SQ.hpMax(a)-b.hp/SQ.hpMax(b))[0]];
   vfx(S,{k:'cura',da:p.id,a:tg.map(x=>x.id)});const pz=tg.map(x=>{const q=tira(fx.dado)+SQ.stat(p,'MEN')+SQ.bonus(p,'cura')+SQ.bonus(x,'curaRic');cura(x,q);merita(S,p.id,q);lega(S,p.id,x.id,1);if(fx.ecoMeno)eco(S,x,-fx.ecoMeno);return `${x.nome} +${q}`});txt=`${nome}: ${pz.join(', ')}.`}
  else if(fx.tipo==='rialza'){const t=nonMorti(S).find(x=>x.stato==='terra');if(!t){eco(S,p,-ab.eco);return 'Nessun alleato a terra'}t.stato='ok';t.hp=Math.ceil(SQ.hpMax(t)/2);t.tm=null;t.stabile=false;merita(S,p.id,10);lega(S,p.id,t.id,2);vfx(S,{k:'cura',da:p.id,a:[t.id]});if(!C.ordine.includes(t.id))C.ordine.push(t.id);txt=`${nome}: ${t.nome} si rialza con ${t.hp} vita.`}
  else if(fx.tipo==='purifica'){attivi(S).forEach(x=>eco(S,x,-fx.eco));vfx(S,{k:'luce',da:p.id,a:attivi(S).map(x=>x.id)});txt=`${nome}: −${fx.eco} Eco a tutta la compagnia.`}
  else if(fx.tipo==='stordisci'){vv.forEach(n=>n.stordito=true);vfx(S,{k:'buio',da:p.id,a:vv.map(n=>n.uid)});txt=`${nome}: i nemici sono accecati.`}
  else if(fx.tipo==='fiuto'){C.fiuto++;txt=`${nome}: annusa l'aria. Ci sarà qualcosa da trovare.`}
  else if(fx.tipo==='fuga'){if(C.origine==='fondo'){eco(S,p,-ab.eco);return 'Dal guardiano non si fugge'}log(S,`${nome}: la compagnia sparisce nel buio.`,'crit',p.nome);return fuga(S,true)}
 }
 else if(a.m==='resisti'){const b=SQ.stat(p,'MEN'),n=d(20),ok=n!==1&&(n===20||n+b>=12);if(ok)eco(S,p,-2);txt=`Resiste all'Eco: d20 ${n}+${b}=${n+b} contro 12 → ${ok?'−2 Eco':'i sussurri restano'}.`;fl={k:'dado',d:n,tot:n+b,esito:ok?'RESISTE':'FALLITO',ok,chi:p.nome,az:"Resisti all'Eco"}}
 else if(a.m==='copri'){const al=S.pgs[a.ally];if(!al||al.id===p.id||al.stato!=='ok'||!S.membri.includes(al.id))return 'Chi vuoi coprire?';C.copre[al.id]=p.id;C.guardia[p.id]=(C.guardia[p.id]||0)+2;merita(S,p.id,4);vfx(S,{k:'scudo',da:p.id,a:[al.id]});txt=`Si mette davanti a ${al.nome}: i colpi diretti a lui vanno su di sé (+2 difesa).`}
 else if(a.m==='difendi'){C.guardia[p.id]=(C.guardia[p.id]||0)+4;vfx(S,{k:'scudo',da:p.id,a:[p.id]});txt='Si mette in guardia: +4 difesa fino al prossimo round.'}
 else if(a.m==='fuggi'){const n=d(20),tot=n+SQ.stat(p,'AGI'),cd=STRATI[S.strato].fuga+(C.origine==='fondo'?99:0);
  if(n!==1&&tot>=cd){log(S,`Fuga! d20 ${n}+${SQ.stat(p,'AGI')}=${tot} contro ${cd}: la compagnia scappa.`,'crit',p.nome);flash(S,{k:'dado',d:n,tot,esito:'FUGA RIUSCITA',ok:true,chi:p.nome,az:'Fuggi'});return fuga(S,false)}
  txt=`Tenta la fuga: d20 ${n}+${SQ.stat(p,'AGI')}=${tot} contro ${C.origine==='fondo'?'— (dal guardiano non si fugge)':cd}: fallita.`;fl={k:'dado',d:n,tot,esito:'FUGA FALLITA',ok:false,chi:p.nome,az:'Fuggi'}}
 else if(a.m==='usa'){const e=usaOggetto(S,p,a.item,true);if(typeof e==='string'&&e.startsWith('!'))return e.slice(1);txt=e}
 else return 'Mossa sconosciuta';
 log(S,txt,fl&&!fl.ok?'fail':fl?.esito==='CRITICO'?'crit':'',p.nome);
 if(fl)flash(S,fl);
 avanzaTurno(S);return null;
}
function fuga(S){
 const C=S.combat;S.combat=null;S.fase='mappa';
 nonMorti(S).filter(p=>p.stato==='terra').forEach(p=>recupero(S,p));
 if(C.origine==='master'||C.origine==='evento'){S.stanza=null;return null}
 const nodo=S.mappa?.nodi[S.mappa.pos];if(nodo)nodo.fatto=false;
 // si torna al nodo da cui si era arrivati
 if(S.mappa){const prev=S.mappa.nodi.find(n=>n.link.includes(S.mappa.pos)&&n.fatto);if(prev)S.mappa.pos=prev.id}
 S.stanza=null;return null;
}
// Un solo calcolo per anteprima e convalida dell'host. Nessuna mutazione prima dei controlli.
function beneficiari(S,p,fx){
 const gruppo=fx.gruppo||fx.sollievo;
 const lista=gruppo?[...new Set(S.membri||[])].map(id=>S.pgs[id]):[p];
 return lista.filter(x=>is5ePg(x)&&x.stato==='ok'&&x.hp>0).map(x=>{
  const vita=Math.min(fx.fissa||fx.gruppo||0,Math.max(0,SQ.hpMax(x)-x.hp));
  const mente=Math.min(fx.sollievo||fx.ecoSolo||0,Math.max(0,(x.sanMax||50)-(x.san??x.sanMax??50)));
  const scudo=Math.max(0,(fx.scorza||0)-(x.scorza||0));
  return {x,vita,mente,scudo,difesa:!x.presidio && fx.difesa};
 }).filter(b=>b.vita||b.mente||b.scudo||b.difesa);
}
function riepilogoScorta({x,vita,mente,scudo,difesa}){
 if(difesa)return x.nome+' · prossimo luogo a stanze, '+(difesa==='mente'?'evita il primo trauma':'evita la prima ferita ordinaria')+'. Danni, perdita di Eco e crolli restano.';
 return x.nome+' '+[vita&&'+'+vita+' Vita',mente&&'+'+mente+' Eco',scudo&&'+'+scudo+' Vita temporanea'].filter(Boolean).join(', ');
}
SQ.anteprimaScorta=(S,p,id)=>{
 const o=OGGETTI[id];if(!o?.solo5e)return null;
 const l=beneficiari(S,p,o.fx);
 // Il telefono ospite non conosce l'Eco altrui. Decide il tavolo senza sprecare la scorta.
 const privato=o.fx.sollievo&&S.sigillo&&S.membri.some(id=>{
  const x=S.pgs[id];return x?.v5e&&x.stato==='ok'&&x.hp>0&&x.san==null;
 });
 const testi=l.map(riepilogoScorta);
 if(privato)testi.push('Il tavolo verifica l’Eco privata. Se la cura è inutile, conservi la scorta.');
 return {utile:!!(privato||l.length),testo:testi.join(', ')||(o.fx.difesa&&p.presidio?'Hai già una protezione pronta':'Nessun beneficio ora')};
};
function usaOggetto(S,p,item,inCombat){
 const i=p.zaino.indexOf(item),o=OGGETTI[item];
 if(i<0||!o||o.tipo!=='consumo')return '!Oggetto non utilizzabile';
 if(o.combat&&!inCombat)return '!Si usa solo in combattimento';
 const fx=o.fx,parti=[];
 if(o.solo5e){
  if(inCombat||S.combat5e||!is5ePg(p)||p.stato!=='ok'||p.hp<=0||!S.membri.includes(p.id))return '!Serve un eroe attivo fuori dallo scontro';
  const l=beneficiari(S,p,fx);
  if(!l.length)return '!Nessun beneficio ora';
  for(const {x,vita,mente,scudo,difesa} of l){
   if(difesa)x.presidio=difesa;
   if(vita)cura(x,vita);
   if(mente){x.san+=mente;ecoDaSan(x)}
   if(scudo)x.scorza=fx.scorza;
   parti.push(riepilogoScorta({x,vita,mente,scudo,difesa}));
  }
 }
 if(fx.rialza){const t=nonMorti(S).find(x=>x.stato==='terra');if(!t)return '!Nessun alleato a terra';t.stato='ok';t.hp=fx.rialza;if(S.combat&&!S.combat.ordine.includes(t.id))S.combat.ordine.push(t.id);parti.push(`${t.nome} si rialza`)}
 if(fx.cura){const q=tira(fx.cura);cura(p,q);parti.push(`+${q} vita`)}
 if(fx.eco){eco(S,p,-fx.eco);parti.push(SQ.testoMente(p,-fx.eco))}
 if(fx.bomba&&S.combat){vivi(S).forEach(n=>{const q=tira(fx.bomba);n.hp=Math.max(0,n.hp-q);parti.push(`${n.n} −${q}`)})}
 if(fx.veleno&&S.combat){S.combat.veleno[p.id]=fx.veleno;parti.push('lama avvelenata')}
 p.zaino.splice(i,1);
 if(o.solo5e&&(fx.sollievo||fx.ecoSolo))return 'Usa '+o.n+'.';
 return `Usa ${o.n}: ${parti.join(', ')}.`;
}

/* ---------- applica: unico punto d'ingresso ---------- */
SQ.applica=(S,a,ctx)=>{
 if(!a||typeof a.type!=='string')return 'Azione non valida';
 if(S.combat5e&&['lascia','unisci','equip','usa','m.nemico','m.hp','m.eco','m.xp'].includes(a.type))return 'Combattimento in corso';
 const M=!!ctx.master,p=a.pid?S.pgs[a.pid]:null;
 const mio=p&&(p.owner===ctx.dev||M);
 const err=(()=>{switch(a.type){
 case 'riprendi':{ /* partita ripresa: un telefono si prende un personaggio già nel gruppo (telefono cambiato, salvataggio importato, memoria cancellata) */
  const pg=S.pgs[a.pid];if(!pg)return 'Personaggio non trovato';if(pg.stato==='morto')return 'Questo personaggio è Smarrito';
  /* anche a metà scontro: chi ha perso il telefono, o ha riaperto il link in un altro browser, torna subito nel suo eroe */
  const via=!!(S.assenti&&S.assenti[pg.id]);
  if(pg.owner!==ctx.dev&&!via&&!a.forza&&S.assenti)return 'Lo sta giocando un altro telefono';
  const fuori=!S.membri.includes(pg.id);
  if(fuori&&(S.combat||S.combat5e))return 'Rientri appena finisce lo scontro';
  if(fuori&&S.membri.filter(i=>S.pgs[i]&&S.pgs[i].stato!=='morto').length>=SQ.MAX_GIOCATORI)return `Il tavolo è pieno: si gioca al massimo in ${SQ.MAX_GIOCATORI}`;
  if(attivi(S).some(x=>x.owner===ctx.dev&&x.id!==pg.id))return 'Hai già un personaggio al tavolo';
  if(fuori){alPasso(S,pg);S.membri.push(pg.id)}if(via)delete S.assenti[pg.id];
  if(pg.owner!==ctx.dev||fuori){pg.owner=ctx.dev;log(S,'riprende il suo posto al tavolo.','',pg.nome)}return}
 case 'unisci':{const pg=pulisciPg(a.pg,ctx.dev);if(!pg)return 'Personaggio non valido';
  const ex=S.pgs[pg.id];if(ex&&ex.owner!==ctx.dev)return 'Personaggio di un altro giocatore';if(ex?.stato==='morto')return 'Questo personaggio è Smarrito';
  if(!S.membri.includes(pg.id)&&S.membri.filter(i=>S.pgs[i]&&S.pgs[i].stato!=='morto').length>=SQ.MAX_GIOCATORI)return `Il tavolo è pieno: si gioca al massimo in ${SQ.MAX_GIOCATORI}`;
  if(!ex)S.pgs[pg.id]=pg;if(!S.membri.includes(pg.id)){const altri=S.membri.map(i=>S.pgs[i]).filter(x=>x&&x.stato!=='morto');
   const q=S.pgs[pg.id];alPasso(S,q);if(altri.length&&!S.combat){const med=altri.reduce((t,x)=>t+x.xp,0)/altri.length;if(q.xp<med*.75){const g=Math.round(med*.75-q.xp);q.xp+=g;log(S,`ascolta i racconti della compagnia attorno al fuoco: +${g} XP per rimettersi al passo.`,'',q.nome)}}
   S.membri.push(pg.id);log(S,'si unisce alla compagnia.','',q.nome)}
  if(S.combat&&!S.combat.ordine.includes(pg.id)&&S.pgs[pg.id].stato==='ok')S.combat.ordine.push(pg.id);return}
 case 'punto5e':{if(!mio)return 'Non tuo';if(!is5ePg(p))return 'Solo per i personaggi 5e';if(S.combat||S.combat5e)return 'Non durante il combattimento';
  if(SQ.puntiPendenti(p)<1)return 'Nessun punto da spendere';const k=a.stat;if(!['FOR','DES','COS','INT','SAG','CAR'].includes(k))return 'Caratteristica non valida';
  if((p.stats[k]||10)>=20)return 'È già al massimo (20)';
  const hp0=SQ.hpMax(p);p.stats[k]=(p.stats[k]||10)+1;p.puntiFatti=(p.puntiFatti||0)+1;
  p.hpMax=R5x().hpMax(p);p.hp=Math.min(p.hpMax,p.hp+Math.max(0,p.hpMax-hp0));p.ca=R5x().calcolaCA(p);
  log(S,`si allena: ${k} +1.`,'',p.nome);return}
 case 'impara':{if(!mio)return 'Non tuo';if(!is5ePg(p))return 'Solo per i personaggi 5e';if(S.combat||S.combat5e)return 'Non durante il combattimento';
  if(SQ.magiePendenti(p)<1)return 'Nessuna magia da imparare';const sp=SQ.magieImparabili(p).find(x=>x.id===a.inc);if(!sp)return 'Magia non disponibile';
  const magia=MG5(),fonte=a.classe===undefined?magia.fonte(p,sp):a.classe;
  if(!magia.fonti(p,sp).includes(fonte))return 'Questa classe non può insegnare la magia';
  if(p.classi)p.fontiMagie={...p.fontiMagie,[sp.id]:fonte};
  p.incantesimi=(p.incantesimi||[]).concat(sp.id);p.magieFatte=(p.magieFatte||0)+1;log(S,`impara ${sp.nome}.`,'crit',p.nome);return}
 /* albero dei potenziamenti (js/dnd5e/albero5e.js): un nodo costa punti; al campo si possono riprendere tutti */
 case 'nodo':{if(!mio)return 'Non tuo';if(!is5ePg(p))return 'Solo per i personaggi 5e';if(S.combat||S.combat5e)return 'Non durante il combattimento';
  const x=AL5().def(a.nodo);if(!x)return 'Nodo non valido';const no=AL5().manca(p,x.id);if(no)return no;if(SQ.puntiPendenti(p)<x.c)return x.c===1?'Nessun punto da spendere':`Servono ${x.c} punti`;
  p.nodi=(p.nodi||[]).concat(x.id);p.ca=R5x().calcolaCA(p);log(S,`impara: ${x.n}.`,'crit',p.nome);return}
 case 'nodi_via':{if(!mio)return 'Non tuo';if(!is5ePg(p))return 'Solo per i personaggi 5e';if(S.combat||S.combat5e)return 'Non durante il combattimento';if(S.fase!=='citta')return 'Si ricomincia solo al campo';
  if(!(p.nodi||[]).length)return 'Niente da riprendere';delete p.nodi;p.ca=R5x().calcolaCA(p);log(S,'ricomincia l\'albero da capo.','',p.nome);return}
 case 'tempra':{if(!mio)return 'Non tuo';if(!is5ePg(p))return 'Solo per i personaggi 5e';if(S.combat||S.combat5e)return 'Non durante il combattimento';if(S.fase!=='citta')return 'Si lavora al campo o ad Aldrenn';
  const A=AL5(),k=String(a.arma||''),T=A.TEMPRE[a.tempra];if(!T||!Object.keys(A.TEMPRE).includes(a.tempra)||!armaMia(p,k))return 'Tempra non valida';if(A.grado(p,k)<A.TEMPRA.da)return `Prima portala a +${A.TEMPRA.da}`;
  if((p.livello||1)<A.TEMPRA.liv)return `Serve il livello ${A.TEMPRA.liv}`;if((p.tempre||{})[k]===a.tempra)return 'Ce l\'ha già';if(p.lumite<A.TEMPRA.costo)return `Servono ${A.TEMPRA.costo} lumite`;
  p.lumite-=A.TEMPRA.costo;p.tempre={...(p.tempre||{}),[k]:a.tempra};log(S,`tempra ${nomeArma(k)}: ${T.n}.`,'crit',p.nome);return}
 case 'crescita':{if(!mio)return 'Non tuo';if(!is5ePg(p))return 'Solo per i personaggi 5e';if(S.combat||S.combat5e)return 'Non durante il combattimento';
  if(p.livello>=20)return 'Livello massimo raggiunto';
  const c=SQ.classiPossibili(p).find(x=>x.id===a.classe);if(!c)return 'Al massimo due classi';if(!c.ok)return c.motivo;
  if((p.prossima||p.classe)===c.id)return 'Cresce già così';if(c.id===p.classe)delete p.prossima;else p.prossima=c.id;
  log(S,`dal prossimo livello cresce come ${D5x().CLASSI[c.id].nome}.`,'',p.nome);return}
 /* cambiare classe, o dividere i livelli tra due (js/dnd5e/classi5e.js): gratis, solo al campo o ad Aldrenn */
 case 'classi':{if(!mio)return 'Non tuo';if(!is5ePg(p))return 'Solo per i personaggi 5e';if(S.combat||S.combat5e)return 'Non durante il combattimento';if(S.fase!=='citta')return 'Si cambia classe solo al campo o ad Aldrenn';
  const e=CL5().cambia(p,{prima:a.prima,seconda:a.seconda||null,n:a.seconda?Math.floor(+a.n)||0:0});if(e)return e;
  if(p.nodi){p.nodi=AL5().pulisci(p,puntiAvuti(p)-puntiInCaratteristiche(p));if(!p.nodi.length)delete p.nodi}
  p.ca=R5x().calcolaCA(p);SQ.slotRipristina(p,1);log(S,`cambia mestiere: ora è ${SQ.nomeClassi(p)}.`,'crit',p.nome);return}
 /* l'abilità speciale (js/dnd5e/doni5e.js): si sceglie alla creazione; chi è nato prima la sceglie dalla Scheda, e al campo si cambia */
 case 'dono':{if(!mio)return 'Non tuo';if(!is5ePg(p))return 'Solo per i personaggi 5e';if(S.combat||S.combat5e)return 'Non durante il combattimento';
  const d=DO5().def(a.dono);if(!d)return 'Abilità non valida';if(p.dono===d.id)return 'È già la tua';if(p.dono&&S.fase!=='citta')return 'Si cambia solo al campo';
  p.dono=d.id;log(S,`ha un'abilità speciale: ${d.nome}.`,'crit',p.nome);return}
 /* la strada della classe (dal livello 3): si sceglie quando si vuole, si cambia solo al campo */
 case 'strada':{if(!mio)return 'Non tuo';if(!is5ePg(p))return 'Solo per i personaggi 5e';if(S.combat||S.combat5e)return 'Non durante il combattimento';
  const x=STR5().def(a.strada);if(!x||!R5x().livClasse(p,x.classe))return 'Strada non valida';if(R5x().livClasse(p,x.classe)<STR5().DAL)return `Si sceglie dal livello ${STR5().DAL}`;
  if(p.strada===x.id)return 'È già la tua strada';if(p.strada&&S.fase!=='citta')return 'Si cambia strada solo al campo';
  p.strada=x.id;if(p.nodi)p.nodi=AL5().pulisci(p);p.ca=R5x().calcolaCA(p);log(S,`prende la strada: ${x.nome}.`,'crit',p.nome);return}
 case 'lascia':{if(!mio)return 'Non tuo';S.membri=S.membri.filter(x=>x!==a.pid);log(S,'lascia la compagnia.','',p.nome);if(S.combat&&togliDaOrdine(S,a.pid))avanzaTurno(S);else if(S.combat&&!attivi(S).length)sconfitta(S);return}
 case 'compra':{if(!mio)return 'Non tuo';const o=OGGETTI[a.item];const merc=S.fase==='stanza'&&S.stanza?.tipo==='mercante';
  if(!o||!o.prezzo)return 'Non in vendita';if(S.fase!=='citta'&&!merc)return 'Il negozio è in città';
  if(merc&&!S.stanza.merce.includes(a.item))return 'Il mercante non ce l\'ha';if(o.solo5e&&(!is5ePg(p)||merc||S.combat5e))return 'Solo al mercato 5e';
  if(!merc&&!SQ.negozio(S,is5ePg(p)).includes(a.item))return 'Serve più fama';
  const pr=SQ.prezzo(a.item,merc,p);if(p.lumite<pr)return 'Lumite insufficiente';p.lumite-=pr;p.zaino.push(a.item);log(S,`compra ${o.n} per ${pr} lumite.`,'',p.nome);return}
 case 'vendi':{if(!mio)return 'Non tuo';if(S.fase!=='citta')return 'Si vende in città';const i=p.zaino.indexOf(a.item),o=OGGETTI[a.item];if(i<0||!o.prezzo)return 'Non vendibile';p.zaino.splice(i,1);const v=Math.floor(o.prezzo/2);p.lumite+=v;log(S,`vende ${o.n} per ${v} lumite.`,'',p.nome);return}
 case 'indossa':{if(!mio)return 'Non tuo';if(S.combat5e)return 'Non durante uno scontro';const RP=root.SQ_REPERTI5E||(typeof module!=='undefined'?require('./dnd5e/reperti5e.js'):null);if(!RP)return 'Non disponibile';const e=RP.indossa(p,a.item);if(e)return e;log(S,`porta addosso ${OGGETTI[a.item].n}.`,'',p.nome);return}
 /* armi e armature speciali: una per posto, l'equipaggiamento normale resta sotto */
 case 'impugna':case 'riponi':{if(!mio)return 'Non tuo';if(!is5ePg(p))return 'Solo per i personaggi 5e';if(S.combat||S.combat5e)return 'Non durante uno scontro';
  const e=SP5()[a.type](p,a.item);if(e)return e;log(S,`${a.type==='impugna'?'ora usa':'ripone'} ${OGGETTI[a.item].n}.`,'',p.nome);return}
 case 'equip':{if(!mio)return 'Non tuo';if(S.combat)return 'Non durante il combattimento';const i=p.zaino.indexOf(a.item),o=OGGETTI[a.item];if(i<0||!['arma','armatura'].includes(o?.tipo))return 'Non equipaggiabile';
  const slot=o.tipo;const old=p[slot];p.zaino.splice(i,1);if(old)p.zaino.push(old);p[slot]=a.item;log(S,`impugna ${o.n}.`,'',p.nome);return}
 case 'usa':{if(!mio)return 'Non tuo';if(S.combat){if(SQ.diTurno(S)!==a.pid)return 'Non è il tuo turno';return mossa(S,{m:'usa',item:a.item},p)}
  if(p.stato!=='ok'&&p.stato!=='recuperato')return 'Non puoi';const r=usaOggetto(S,p,a.item,false);if(r.startsWith('!'))return r.slice(1);log(S,r,'',p.nome);return}
 case 'cicatrice':{if(!mio)return 'Non tuo';if(S.fase!=='citta')return 'Il tempio è in città';if(!p.cicatrice)return 'Nessuna cicatrice';const c=60*p.cicatrice;if(p.lumite<c)return `Servono ${c} lumite`;p.lumite-=c;p.cicatrice--;p.eco=Math.max(p.cicatrice,p.eco-1);log(S,`fa purificare una cicatrice d'Eco al tempio (${c} lumite).`,'',p.nome);return}
 case 'onore':{if(S.combat||S.combat5e)return 'Non ora';if(S.c&&S.c.cap>0)return 'Si sceglie solo prima del primo capitolo';S.onore=!S.onore;log(S,S.onore?'Modalità Onore attiva: una disfatta chiude la campagna.':'Modalità Onore disattivata.','','');return null}
  case 'punto':{if(!mio)return 'Non tuo';if(S.combat)return 'Non durante il combattimento';if(!['FOR','AGI','MEN'].includes(a.stat))return 'Statistica?';p.alloc=p.alloc||{};const k=p.alloc[a.stat]||0;if(k>=3)return 'Già al massimo (+3)';if(SQ.punti(p)<k+1)return `Servono ${k+1} punti`;p.alloc[a.stat]=k+1;log(S,`allena ${a.stat}: ora +${k+1}.`,'',p.nome);return}
 case 'versa':{if(!mio)return 'Non tuo';const n=Math.floor(+a.n||0);if(n<=0||n>p.lumite)return 'Quanto?';p.lumite-=n;S.cassa=(S.cassa||0)+n;log(S,`versa ${n} lumite nella cassa comune (ora ${S.cassa}).`,'',p.nome);return}
 case 'costruisci':{if(!p&&!M)return 'Chi?';if(S.fase!=='citta')return 'La sede è ad Aldrenn';const e=SEDE[a.edificio];if(!e)return 'Edificio?';S.sede=S.sede||{};const l=S.sede[a.edificio]||0;if(l>=3)return 'Già al massimo';const c=e.costi[l];if((S.cassa||0)<c)return `Servono ${c} lumite nella cassa`;S.cassa-=c;S.sede[a.edificio]=l+1;log(S,`La compagnia costruisce: ${e.n} livello ${l+1} (${e.liv[l]}). Pagato dalla cassa: ${c}.`,'crit',p?.nome||'');return}
 case 'potenzia':{if(!mio)return 'Non tuo';if(S.fase!=='citta')return is5ePg(p)?'Si lavora al campo o ad Aldrenn':'La fucina è ad Aldrenn';
  /* 5e: armi, armature e magie da +1 a +3, al campo e ad Aldrenn (js/dnd5e/albero5e.js) */
  if(is5ePg(p)){const A=AL5(),k=String(a.slot||''),id=k.slice(k.indexOf(':')+1),arm=k==='armatura',sp=k.startsWith('speciale:')&&SP5().portate(p).includes(id)?SP5().def(id):null,mg=k.startsWith('magia:')?A.magie(p).find(x=>x.id===id):null;
   if(sp?!['arma','armatura'].includes(sp.posto):arm?!p.armatura:!(mg||(k.startsWith('arma:')&&(p.armi||[]).includes(id))))return 'Niente da potenziare';
   const F=(S.sede||{}).fucina||0,l5=A.grado(p,id),no=A.fermo(p,l5,F);if(no)return no;
   const c5=A.prezzo(l5,F);if(p.lumite<c5)return `Servono ${c5} lumite`;p.lumite-=c5;p.potenz={...(p.potenz||{}),[id]:l5+1};
   p.ca=R5x().calcolaCA(p);
   log(S,`${mg?'affina':'fa potenziare'} ${mg?mg.nome:nomeArma(arm?p.armatura:id)}: ora +${l5+1} (${c5} lumite).`,'crit',p.nome);return}const slot=a.slot==='armatura'?'armatura':'arma',id=p[slot];if(!id)return 'Niente da potenziare';const o=OGGETTI[id],base=o.base||id,liv=o.liv||0;
  if(liv>=3)return 'Già al massimo (+3)';if(((S.sede||{}).fucina||0)<liv+1)return `Serve la fucina di livello ${liv+1}`;const c=Math.round((OGGETTI[base].prezzo||20)*.5*(liv+1))+20;if(p.lumite<c)return `Servono ${c} lumite`;p.lumite-=c;p[slot]=base+'+'+(liv+1);log(S,`fa potenziare ${OGGETTI[base].n} alla fucina: ora +${liv+1} (${c} lumite).`,'',p.nome);return}
 case 'resuscita':{if(S.fase!=='citta')return 'Il tempio è ad Aldrenn';const t=S.pgs[a.pid];if(!t||t.stato!=='caduto')return 'Nessuno da riportare indietro';const c=40*SQ.lvl(t);if((S.cassa||0)<c)return `Servono ${c} lumite nella cassa`;S.cassa-=c;t.stato='ok';t.hp=Math.ceil(SQ.hpMax(t)/2);t.tm=null;t.stabile=false;t.cicatrice=Math.min(9,(t.cicatrice||0)+1);t.eco=Math.max(t.eco,t.cicatrice);log(S,`viene riportato indietro al tempio, chiamato per nome cento volte. Torna con una cicatrice (${c} lumite dalla cassa).`,'crit',t.nome);return}
 case 'tempio':{if(!mio)return 'Non tuo';if(S.fase!=='citta')return 'Il tempio è in città';const pt=SQ.ecoPt(p),inf=(S.sede||{}).infermeria||0,c=Math.round(pt*8*[1,.7,.4,0][inf]);if(p.lumite<c)return `Servono ${c} lumite`;
  p.lumite-=c;if(is5ePg(p)){p.san=p.sanMax||50;ecoDaSan(p);SQ.slotRipristina(p,1)}else p.eco=p.cicatrice||0;p.hp=SQ.hpMax(p);if(p.stato==='recuperato'||p.stato==='terra'){p.stato='ok';p.tm=null;p.stabile=false}log(S,`riposa al tempio: ferite curate${pt?`, −${pt} Eco (${c} lumite)`:''}.`,'',p.nome);return}
 case 'scelta':{const st=S.stanza;if(S.fase!=='stanza'||!st||st.risolta)return 'Niente da scegliere';const capo=SQ.capo(S);if(!M&&capo?.owner!==ctx.dev)return 'Decide il capo-cordata';
  if(st.tipo==='evento'){const ev=EVENTI.find(e=>e.id===st.evento),o=ev?.o[a.idx|0];if(!o)return 'Scelta non valida';
   let ok=true,tiro='';if(o.stat&&capo){const b=SQ.stat(capo,o.stat)+SQ.passiva(capo,'eventi')+(o.stat==='MEN'?SQ.eco(capo.eco)[1]:0),n=d(20);ok=n!==1&&(n===20||n+b>=o.cd);tiro=` d20 ${n}+${b}=${n+b} contro ${o.cd}:`;flash(S,{k:'dado',d:n,tot:n+b,esito:ok?'RIUSCITO':'FALLITO',ok,chi:capo.nome,az:o.n})}
   const eff=ok?o.ok:o.ko;const res=effetti(S,eff,capo);st.risolta=true;st.esito={scelta:o.n,ok,r:eff.r,res};
   log(S,`«${o.n}»${tiro} ${eff.r||''} ${res?'('+res+')':''}`,ok?'':'fail',capo?capo.nome:'');
   if(eff.mostro){st.risolta=false;iniziaCombattimento(S,pescaMostri(S,'mostro'),'evento')}else if(!attivi(S).length)sconfitta(S);return}
  if(st.tipo==='riposo'){const tg=attivi(S).concat(nonMorti(S).filter(x=>x.stato==='terra'));if(a.idx===1)tg.forEach(x=>eco(S,x,-2));else tg.forEach(x=>{cura(x,Math.ceil(SQ.hpMax(x)*0.4))});tg.forEach(x=>SQ.slotRipristina(x,0.5));st.risolta=true;log(S,a.idx===1?'La compagnia medita: −2 Eco a tutti.':'La compagnia riposa: +40% vita a tutti.','crit','');return}
  if(st.tipo==='missione'){const m=MISSIONI.find(x=>x.id===st.missione);if(!m||!capo)return 'Nessuna missione';const b=SQ.stat(capo,m.stat)+SQ.passiva(capo,'eventi')+(m.stat==='MEN'?SQ.eco(capo.eco)[1]:0),n=d(20),ok=n!==1&&(n===20||n+b>=m.cd);
   flash(S,{k:'dado',d:n,tot:n+b,esito:ok?'RIUSCITO':'FALLITO',ok,chi:capo.nome,az:m.n});
   if(ok){st.risolta=true;completaMissione(S,m,capo)}else{const dn=d(6);ferisci(S,capo,dn);eco(S,capo,1);log(S,`Prova della missione: d20 ${n}+${b}=${n+b} contro ${m.cd}. Fallita: −${dn} vita, +1 Eco. Potete riprovare.`,'fail',capo.nome);if(!attivi(S).length)sconfitta(S)}return}
  return 'Niente da scegliere'}
 case 's5e':{if(!S.combat5e)return 'Nessuno scontro tattico';const r=L5().applica(S,a,ctx);if(r)return r;if(L5().finito(S))chiudi5e(S);return}
 case 'mossa':{if(!S.combat)return 'Nessun combattimento';if(SQ.diTurno(S)!==a.pid)return 'Non è il tuo turno';if(!mio)return 'Non tuo';if(p.stato!=='ok')return 'Sei a terra';return mossa(S,a,p)}
 /* --- comandi del master --- */
 default:if(!M)return 'Solo il master';
 }
 switch(a.type){
 case 'missione':if(S.fase!=='citta')return 'Si sceglie in città';if(a.qid&&!SQ.disponibile(S,MISSIONI.find(m=>m.id===a.qid)||{req:['x']}))return 'Missione non disponibile';S.missione=a.qid||'';if(a.qid)log(S,`La compagnia accetta la missione «${MISSIONI.find(m=>m.id===a.qid).n}».`,'mst','');return;
 case 'scendi':{const s=a.strato|0;if(S.fase!=='citta')return 'Siete già laggiù';if(!STRATI[s]||!SQ.puoScendere(S,s))return 'Strato non ancora raggiungibile';
  nonMorti(S).forEach(p=>{if(p.stato==='recuperato'){p.stato='ok';p.hp=Math.max(p.hp,Math.ceil(SQ.hpMax(p)/2))}});
  if(!attivi(S).length)return 'Nessuno in compagnia';
  S.strato=s;const m=MISSIONI.find(x=>x.id===S.missione&&x.s===s&&x.tipo==='prova');S.mappa=SQ.generaMappa(s,!!m);S.fase='mappa';S.stanza=null;S.giorno++;
  attivi(S).forEach(p=>{const e=Math.max(0,STRATI[s].eco-SQ.bonus(p,'ecoMeno')+SQ.bonus(p,'ecoPiu')-SQ.passiva(p,'ecoScudo'));if(e)eco(S,p,e)});
  log(S,`La compagnia scende: ${STRATI[s].n}.${STRATI[s].eco?' L\'Eco si fa sentire.':''}`,'mst','');
  flash(S,{k:'strato',tit:STRATI[s].n,sub:STRATI[s].t,img:{strato:s}});return}
 case 'oltre':{const n=S.mappa?.nodi[S.mappa.pos];if(S.fase!=='stanza'||n?.tipo!=='fondo'||!S.stanza?.risolta)return 'Prima sconfiggete il guardiano';const s=S.strato+1;if(!STRATI[s])return 'Questo è il fondo';if(!SQ.puoScendere(S,s))return 'Serve l\'oggetto chiave: '+(MISSIONI.find(m=>m.id===STRATI[s].req)?.n||'');
  S.strato=s;const m=MISSIONI.find(x=>x.id===S.missione&&x.s===s&&x.tipo==='prova');S.mappa=SQ.generaMappa(s,!!m);S.fase='mappa';S.stanza=null;
  attivi(S).forEach(p=>{const e=Math.max(0,STRATI[s].eco-SQ.bonus(p,'ecoMeno')+SQ.bonus(p,'ecoPiu')-SQ.passiva(p,'ecoScudo'));if(e)eco(S,p,e)});
  log(S,`Più giù: ${STRATI[s].n}.`,'mst','');flash(S,{k:'strato',tit:STRATI[s].n,sub:STRATI[s].t,img:{strato:s}});return}
 case 'vai':{if(S.fase!=='mappa'&&!(S.fase==='stanza'&&S.stanza?.risolta))return 'Prima risolvete la stanza';const n=S.mappa?.nodi[a.nodo];if(!n||!SQ.raggiungibili(S).includes(n.id))return 'Stanza non raggiungibile';S.accampati=false;entraStanza(S,n);return}
 case 'continua':if(S.fase!=='stanza'||!S.stanza?.risolta)return 'La stanza non è risolta';S.fase='mappa';return;
 case 'risali':if(S.combat||S.combat5e)return 'Non durante il combattimento';if(S.fase==='citta')return 'Siete già in città';
  S.fase='citta';S.mappa=null;S.stanza=null;S.accampati=false;nonMorti(S).forEach(p=>{if(p.stato==='terra')recupero(S,p);else if(p.stato==='recuperato')p.stato='ok'});
  log(S,'La compagnia risale ad Aldrenn con il bottino.','mst','');flash(S,{k:'citta',tit:'Ritorno ad Aldrenn',sub:'Luce del sole, rumore di carrucole, odore di pane.'});return;
 case 'accampa':if(S.combat||S.combat5e||S.fase==='citta')return 'Ci si accampa solo laggiù, fuori dal combattimento';if(S.accampati)return 'Siete già accampati';S.accampati=true;attivi(S).forEach(p=>eco(S,p,1));log(S,'La compagnia si accampa per la notte ('+SQ.testoMente(attivi(S)[0],1)+' a tutti). La prossima sessione riparte da qui.','mst','');return;
 case 'm.salta':if(!S.combat)return 'Nessun combattimento';log(S,'Il master salta il turno di '+(S.pgs[SQ.diTurno(S)]?.nome||'?')+'.','mst','');avanzaTurno(S);return;
 case 'm.hp':{if(!p)return 'Chi?';const cur=SQ.diTurno(S)===p.id;if(a.v<0)ferisci(S,p,-a.v);else cura(p,a.v);log(S,`${a.v<0?'subisce '+(-a.v)+' danni':'recupera '+a.v+' vita'} (${p.hp}/${SQ.hpMax(p)}).`,'mst',p.nome);if(S.combat&&!attivi(S).length)sconfitta(S);else if(S.combat&&cur&&p.stato!=='ok')avanzaTurno(S);return}
 case 'm.eco':{if(!p)return 'Chi?';const cur=SQ.diTurno(S)===p.id;eco(S,p,a.v);if(p.stato!=='morto')log(S,`Eco ${p.eco}/10 · ${SQ.eco(p.eco)[0]}.`,'mst',p.nome);else if(S.combat&&!attivi(S).length)sconfitta(S);else if(S.combat&&cur)avanzaTurno(S);return}
 case 'm.xp':if(!p)return 'Chi?';daiXp(S,p,a.v);log(S,`+${a.v} XP dal master.`,'mst',p.nome);return;
 case 'm.lumite':if(!p)return 'Chi?';lumite(p,a.v);log(S,`${a.v>0?'+':''}${a.v} lumite dal master.`,'mst',p.nome);return;
 case 'm.nemico':{const id=a.id&&MOSTRI[a.id]?a.id:null;if(!id)return 'Mostro?';if(S.combat){const n=creaNemico(S,id);S.combat.nemici.push(n);log(S,`Il master aggiunge: ${n.n}.`,'mst','')}else{if(S.fase==='citta')return 'In città no';iniziaCombattimento(S,[[id]],'master')}return}
 case 'm.ferisci':{const n=S.combat?.nemici.find(x=>x.uid===a.uid);if(!n)return 'Nemico?';n.hp=clamp(n.hp-a.v,0,n.max);log(S,`${a.v>0?'subisce '+a.v+' danni':'recupera '+(-a.v)} (${n.hp}/${n.max}).`,'mst',n.n);if(!vivi(S).length)vittoria(S);return}
 case 'm.ripesca':{const st=S.stanza;if(S.fase==='combattimento'&&S.combat&&S.combat.round===1&&S.combat.idx===0){S.combat=null;const n=S.mappa.nodi[S.mappa.pos];iniziaCombattimento(S,pescaMostri(S,n.tipo==='evento'?'mostro':n.tipo),n.tipo);log(S,'Il master cambia la carta.','mst','');return}
  if(S.fase!=='stanza'||!st||st.risolta||st.tipo!=='evento')return 'Si può ripescare solo un evento non risolto o un combattimento appena iniziato';let ev;do{ev=pick(EVENTI)}while(ev.id===st.evento&&EVENTI.length>1);st.evento=ev.id;flash(S,{k:'carta',tit:ev.n,sub:ev.t,tipo:'evento'});log(S,'Il master cambia la carta: '+ev.n+'.','mst','');return}
 case 'm.capo':{const i=attivi(S).findIndex(x=>x.id===a.pid);if(i<0)return 'Chi?';S.capo=i;log(S,'è il nuovo capo-cordata.','mst',S.pgs[a.pid].nome);return}
 case 'm.log':{const t=String(a.txt||'').trim().slice(0,200);if(!t)return 'Vuoto';log(S,t,'mst','Master');return}
 case 'm.scena':S.scena=String(a.txt||'').slice(0,1000);if(S.scena)log(S,'Il master descrive la scena.','mst','');return;
 case 'm.dado':{const f=[4,6,8,10,12,20,100].includes(a.f)?a.f:20,n=d(f);log(S,`tira un d${f}: ${n}.`,'mst','Master');flash(S,{k:'dado',d:n,tot:n,esito:'d'+f,ok:true,chi:'Master',az:'Tiro libero'});return}
 case 'm.via':if(!p)return 'Chi?';return SQ.applica(S,{type:'lascia',pid:a.pid},{dev:p.owner,master:true});
 default:return 'Azione sconosciuta';
 }})();
 return err||null;
};
/* quello che le scelte in un luogo a stanze hanno lasciato: a tutti, una volta sola */
function incassa(S,f){
 attivi(S).forEach(p=>{if(f.xp)daiXp(S,p,f.xp);if(f.lumite)lumite(p,f.lumite)});
 (f.oggetti||[]).forEach(it=>{const p=attivi(S).slice().sort((a,b)=>(a.zaino||[]).length-(b.zaino||[]).length)[0];if(p&&OGGETTI[it]&&!p.zaino.includes(it)){p.zaino.push(it);log(S,`${p.nome} mette nello zaino: ${OGGETTI[it].n}.`,'mst','')}});
 if(S.c)f.scelte.forEach(o=>{const I=typeof module!=='undefined'?require('./content/indole_v2.js'):root.SQ_INDOLE_V2,n=I&&I.segna(S.c.indole,o.fatta,o.tra);if(n)S.c.indole=n});
 const t=[f.lumite?`${f.lumite>0?'+':''}${f.lumite} lumite`:'',f.xp?`+${f.xp} XP`:''].filter(Boolean).join(', ');if(t)log(S,`Per quello che avete scelto: ${t} a testa.`,'mst','');
}
/* un luogo calmo non è una vittoria: niente bottino, la storia va avanti */
function passaOltre(S,L){S.combat5e=null;S.combat=null;S.fase='mappa';log(S,L.vinto,'mst','')}
/* fine dello scontro tattico: riporta PF, Eco e stati nei PG, poi premi e punizioni come nel vecchio combattimento */
function fine5e(S){
 const st=S.combat5e;if(!st)return;
 const vinto=st.scontro.esito==='vittoria';
 L5().riportaNeiPg(S);Object.values(S.pgs).forEach(p=>{if(is5ePg(p))ecoDaSan(p)});
 if(vinto&&st.scontro.esplora&&S.c&&S.c.segni){const E5=typeof module!=='undefined'?require('./dnd5e/esplora5e.js'):root.SQ_ESPLORA5E;E5.segni(st.scontro).forEach(x=>{if(x==='c07_sanita_persa'&&!S.c.segni[x]){const t=(typeof module!=='undefined'?require('./dnd5e/nomi5e.js'):root.SQ_NOMI5E).vuoto(S);if(t)log(S,'Il primo vuoto. '+t+'.','fail','')}S.c.segni[x]=1});incassa(S,E5.incasso(st.scontro));if(E5.calmo(st.scontro))return passaOltre(S,E5.luogoDi(st.scontro.esplora.luogo))}
 S.combat5e=null;
 /* «resistete»: chi si ritira non lascia bottino, e l'esperienza dipende da quanti ne avete abbattuti */
 const mostri=Object.values(st.scontro.creature).filter(c=>c.lato!=='pg'),vivi=mostri.filter(c=>c.stato==='attivo').length,ritirati=vinto&&(vivi>0||!!st.scontro.esplora);
 const O5=typeof module!=='undefined'?require('./dnd5e/obiettivi5e.js'):root.SQ_OBIETTIVI5E,quotaXp=O5.quotaXp(st.scontro,mostri.length-vivi,mostri.length),presi=ritirati?st.nemici.filter((n,i)=>{const c=st.scontro.creature['m'+(i+1)];return st.scontro.esplora?c&&c.stato!=='attivo':c?.stato!=='attivo'}):st.nemici;
 if(ritirati&&!st.scontro.esplora)log(S,vivi===mostri.length?'È finita senza abbatterne nessuno: si ritirano con tutto quello che portavano.':`È finita: ${vivi===1?'uno si ritira':vivi+' si ritirano'} nel buio.`,'mst','');
 if(vinto){S.combat={nemici:presi.map(n=>({id:n.id,elite:!!n.elite,hp:0,max:1})),fiuto:0,merito:{...(st.scontro.merito||{})},origine:st.origine,xp5e:Math.round(st.xp5e*quotaXp),ordine:[],idx:0,round:1,guardia:{},copre:{},colpiR:{},legame:{}};vittoria(S)}
 else sconfitta(S);
}
/* L'ultimo colpo va visto: con SQ.attesaFine (ms, lo imposta l'interfaccia) lo scontro finito resta in campo un momento,
   così ogni telefono riceve il tiro decisivo prima della schermata di vittoria. Senza interfaccia si chiude subito. */
SQ.attesaFine=0;
function chiudi5e(S,ora=Date.now()){
 const st=S.combat5e;
 if(!SQ.attesaFine)return fine5e(S);
 if(!st.fineT)st.fineT=ora+SQ.attesaFine;
 else if(ora>=st.fineT)fine5e(S);
}
SQ.tick5e=(S,ora)=>{
 if(!S.combat5e)return 'nulla';
 const r=L5().tick(S,ora);
 if(L5().finito(S)){chiudi5e(S,ora);return S.combat5e?'nulla':null}
 return r;
};
SQ._={fine5e,eco,ferisci,cura,daiXp,lumite,iniziaCombattimento,pescaMostri,oggettoCasuale,flash,log,attivi,nonMorti,recupero,sconfitta,d,tira,pick};
SQ._tiroMorte=tiroMorte;SQ._vittoria=vittoria;SQ._sconfitta=sconfitta;
if(typeof module!=='undefined')module.exports=SQ;else root.SQ=SQ;
})(this);
