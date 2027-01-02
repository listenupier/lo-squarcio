/* Il regista automatico: capitoli, scene votate, eventi, PNG, finali. Niente master umano.
   Gira solo sul telefono che ospita la partita; usa il motore di js/rules.js. */
(function(root){
const node=typeof module!=='undefined';
const SQ=node?require('./rules.js'):root.SQ;
const IND=node?require('./content/indole_v2.js'):root.SQ_INDOLE_V2;
const CONS=node?require('./content/conseguenze_v2.js'):root.SQ_CONSEGUENZE_V2;
const CONF=node?require('./content/confidenze_v2.js'):root.SQ_CONFIDENZE_V2;
const G=node?{}:root;
const VIS=node?require('./visioni5e.js'):root.SQ_VISIONI;
const LU=node?require('./luogo5e.js'):root.SQ_LUOGO5E;
const GI=node?require('./giochi5e.js'):root.SQ_GIOCHI5E;
const LUC=node?require('./content/luoghi_v2.js'):root.SQ_LUOGHI_V2;
const {OGGETTI,RAZZE,GILDE}=SQ.D;
const _=SQ._;
const C={};

/* ---------- contenuti ---------- */
C.carica=(src)=>{
 const S1=src.SQ_STORIA1||{capitoli:[],scene:[]},S2=src.SQ_STORIA2||{capitoli:[],scene:[],finali:[]},S3=src.SQ_STORIA3||{capitoli:[],scene:[]};
 C.CAP=[...S1.capitoli,...S2.capitoli,...S3.capitoli].sort((a,b)=>+a.id.slice(1)-+b.id.slice(1));
 C.SCENE={};[...S1.scene,...S2.scene,...S3.scene,...(src.SQ_PERSONALI||[]),...(src.SQ_EVENTI2||[])].forEach(s=>C.SCENE[s.id]=s);
 C.FINALI=[...(S2.finali||[]),...(S3.finali||[])];C.SORTEGGI={...(S1.sorteggi||{}),...(S2.sorteggi||{}),...(S3.sorteggi||{})};C.EVENTI=src.SQ_EVENTI2||[];C.PERSONALI=src.SQ_PERSONALI||[];C.DONI={};(src.SQ_DONI||[]).forEach(s=>{C.SCENE[s.id]=s;C.DONI[s.dono]=s.id});C.ARMI={};(src.SQ_ARMI||[]).forEach(s=>{C.SCENE[s.id]=s;C.ARMI[s.arma]=s.id});C.PNG={};(src.SQ_PNG||[]).forEach(p=>C.PNG[p.id]=p);
 if(C.SCENE.c01_risalita&&C.SCENE.c02_cella){
  C.SCENE.haldrim_uscite={
   id:'haldrim_uscite',titolo:'Le due uscite',vis:'scala',
   testo:'Dietro di voi la porta si chiude. La via alta porta al riparo. Sotto i gradini, un filo di lumite brilla fra le sbarre dello scolo.',
   scelte:[
    {t:'Prendete la via alta. Ognuno avrà 4 Vita temporanea nel prossimo scontro.',ok:{testo:'All’asciutto avete tempo di fasciare le ferite.',viaHaldrim:'alto',vai:'fine_capitolo'}},
    {t:'Scendete alla grata. Se la aprite, avrete una scaglia a testa per il campo.',ok:{testo:'Sotto il ferro luccicano frammenti di lumite. Il meccanismo è ancora in presa.',vai:'haldrim_grata'}}
   ]};
  C.SCENE.haldrim_grata={
   id:'haldrim_grata',titolo:'Il contrappeso',vis:'lama',
   testo:'Tre catene reggono la grata. Per aprirla bisogna tirare quella che si tende per seconda. La catena di rame si tende prima di quella di ferro. Quella d’osso si tende dopo quella di ferro. Avete un solo tentativo.',
   scelte:['rame','ferro','osso'].map((materiale,i)=>({
    t:i===2?'Tirate la catena d’osso':'Tirate la catena di '+materiale,
    ok:{testo:i===1?'La grata sale. Ciascuno raccoglie una scaglia di lumite da lavorare al campo.':'Il contrappeso cede. Le scaglie scivolano nello scolo. Risalite a mani vuote.',
     viaHaldrim:i===1?'scolo':'persa',vai:'fine_capitolo'}
   }))};
 }
 C.STANZE=src.SQ_STANZE||[];C.VAR=src.SQ_VARIANTI||{stanze:[],mostri:[]};C.LUOGHI=src.SQ_LUOGHI||{citta:[],taglio:[]};
 C.SEGNI={};Object.values(C.SCENE).forEach(sc=>(sc.scelte||[]).forEach(o=>{
  ['ok','ko'].forEach(k=>{const e=o[k];if(!e||typeof e!=='object')return;
   if(typeof e.segno==='string')C.SEGNI[e.segno]=1;
   (Array.isArray(e.segni)?e.segni:[]).forEach(s=>C.SEGNI[s]=1);
   if(typeof e.togliSegno==='string')C.SEGNI[e.togliSegno]=1;});}));
 if(LUC)LUC.segni().forEach(s=>C.SEGNI[s]=1);
 const ESV=node?require('./content/esplora_v2.js'):root.SQ_ESPLORA_V2;if(ESV)ESV.segni().forEach(s=>C.SEGNI[s]=1);
 C.SEGNI.c21_ilwen_salvata=1; /* nessuna scena lo dà più (Ilwen muore sempre), ma le partite vecchie ce l'hanno */
 const V=src.SQ_VAULT||null;
 C.VAULT={capitoli:(V&&V.capitoli)||[],scene:{},finali:(V&&V.finali)||[],eventi:(V&&V.eventi)||[],segni:(V&&V.segni)||[],personaggi:(V&&V.personaggi)||[],strati:(V&&V.strati)||[]};
 (V&&V.scene||[]).forEach(sc=>{C.VAULT.scene[sc.id]=sc});
};
if(!node)C.carica(G);

C.nuova=nome=>{const S=SQ.nuovaCampagna(nome);S.v=3;S.c={cap:0,fase:'citta',scena:null,esito:null,voti:{},votoT:0,pronti:{},segni:{},png:{},pngStato:{},visti:[],personali:[],lettore:0,stanze:0,chiave:[],dopo:null,descr:'',turnoT:0,turnoK:'',finale:null,ai:{scena:null,scambi:[],chat:[]}};C.estrai(S);return S};

/* ---------- condizioni ---------- */
const membri=S=>_.attivi(S);
/* Chi è staccato dal tavolo: S.assenti = {id del personaggio: da quando}, lo scrive chi ospita (presenze in ui.js).
   Il personaggio resta nel gruppo, ma nessuno aspetta il suo voto, il suo gettone o il suo turno. */
const PAUSA_PARTENZA=20000,CONGEDO=15000;
const assente=(S,id)=>!!(S.assenti&&S.assenti[id]);C.assente=assente;
const presenti=S=>membri(S).filter(p=>!assente(S,p.id));C.presenti=presenti;
/* per partire si lascia a chi è appena caduto il tempo di rientrare */
const viaDaTanto=(S,id)=>assente(S,id)&&Date.now()-S.assenti[id]>=PAUSA_PARTENZA;
const tuttiPronti=S=>{const m=_.nonMorti(S),q=m.filter(x=>!viaDaTanto(S,x.id));return q.length>0&&q.every(x=>S.c.pronti[x.id])};
C.congedabile=(S,id)=>assente(S,id)&&Date.now()-S.assenti[id]>=CONGEDO&&!S.combat&&!S.combat5e;
/* Chi al tavolo ha l'origine, la classe e la razza chieste (js/content/identita_v2.js). */
const chiApre=(S,r)=>membri(S).find(p=>(!r.bg||p.background===r.bg)&&(!r.classe||p.classe===r.classe||p.classi?.[r.classe]>0)&&(!r.razza||p.razza===r.razza))||null;
/* che gente siete: come il tavolo sceglie di solito (js/content/indole_v2.js) */
C.indole=S=>IND?IND.dominante(S.c.indole):null;
C.requisito=(S,r)=>{
 if(!r)return true;const m=membri(S),c=S.c;
 if(r.gilda&&!m.some(p=>p.gilda===r.gilda))return false;
 if(r.razza&&!m.some(p=>p.razza===r.razza))return false;
 if((r.bg||r.classe)&&!chiApre(S,r))return false;
 if(r.segno&&!c.segni[r.segno])return false;
 if(r.nonSegno&&c.segni[r.nonSegno])return false;
 if(r.indole&&C.indole(S)!==r.indole)return false;
 if(r.estratto&&Object.entries(r.estratto).some(([k,v])=>(c.estr||{})[k]!==v))return false;
 if(r.segni&&r.segni.some(x=>!c.segni[x]))return false;
 if(r.oggetto&&!m.some(p=>p.zaino.includes(r.oggetto)||p.arma===r.oggetto||p.armatura===r.oggetto||Object.values(p.speciali||{}).includes(r.oggetto)))return false;
 if(r.png){const v=c.png[r.png.id]||0;if(r.png.rel>0?v<r.png.rel:v>r.png.rel)return false}
 if(r.segni&&!r.segni.every(x=>c.segni[x]))return false;
 return true;
};
/* una scelta d'identità porta il nome di chi la apre: apre = {id,nome}, ed è lui o lei ad agire */
const conNome=(S,o)=>{const p=o.identita&&chiApre(S,o.req);return p?{...o,t:o.t.replace(/\{eroe\}/g,p.nome),apre:{id:p.id,nome:p.nome}}:o};
C.scelte=(S,sc)=>{if(sc&&S.c.soglia===sc.id&&sc.dentro&&!C.gioco(S))return[{t:sc.dentro.soglia.t,i:0,prova:null,ok:{testo:sc.dentro.soglia.testo,vai:sc.id}}];const l=(sc?.scelte||[]).map((o,i)=>({...o,i})).filter(o=>C.requisito(S,o.req)).map(o=>conNome(S,o));return l.length?l:(sc?.scelte||[]).slice(0,1).map((o,i)=>({...o,i}))};
/* Varietà: a ogni nuova partita si estraggono la versione di ogni capitolo e le varianti dei testi.
   Un capitolo può avere versioni:[{apertura,chiave,boss,chiusura,sinossi,...}]; una scena testi:["…","…"]. */
const hash=(str)=>{let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
C.cap=(S,i)=>{const b=C.CAP[i];if(!b)return b;const v=b.versioni;if(!v||!v.length)return b;const k=(S.c.estr&&S.c.estr['v_'+b.id])|0;return k?{...b,...v[k-1]}:b};
// Un solo ritrovamento comune. La lettura personale si ricava dall'origine.
const lettureCrepa={
 archivista:'Un profilo umano. Lo stesso tratto ricorre sui registri quando si cancella un nome.',
 cacciatore:'La traccia finisce sul soffitto, proprio sopra i piedi di chi vi parlava.',
 chirurgo:'La fessura si stringe e si allarga al ritmo di un polso.',
 esule:'A Iluen si incideva quel segno sulla soglia per chi moriva lontano da casa.',
 sangue:'Da bambino hai sentito dire che i Morrel inchiodavano le ombre sotto le scale.',
 predone:'Dietro il muro suona vuoto. Il vuoto si sposta quando cambi gradino.'
};
C.puoIndagareCrepa=s=>{
 const c=s.c;
 return !!(c?.fase==='scena'&&c.scena==='c01_scale'&&c.esito?.da===c.scena&&c.esito.ok&&c.segni?.c01_uomo_senza_ombra&&!c.crepa);
};
C.indizioCrepa=(s,p)=>{
 const nota=s?.c?.crepa;if(!nota)return null;
 const bg=p?.background,condivise=nota.condivise;
 return {comune:'Sfiorate la crepa. La polvere si stacca dal muro e cade verso l’alto.',
  personale:Object.prototype.hasOwnProperty.call(lettureCrepa,bg)&&!condivise.includes(bg)?lettureCrepa[bg]:null,
  pubbliche:condivise.map(k=>lettureCrepa[k]).filter(Boolean)};
};
C.scena=S=>{const sc0=C.SCENE[S.c.scena];if(!sc0)return sc0;
 const k=sc0.testi&&sc0.testi.length?hash((S.c.seme||0)+':'+sc0.id)%(sc0.testi.length+1):0,sc=k?{...sc0,testo:sc0.testi[k-1]}:sc0;
 if(sc0.dono)return scenaDono(S,sc0);
 if(sc0.arma)return scenaArma(S,sc0);
 /* v2: le scelte passate tornano nel testo (js/content/conseguenze_v2.js) */
 const testo=CONS?CONS.testoScena(sc,r=>C.requisito(S,r)):sc.testo;
 const segue=(sc.seguiti||[]).filter(x=>C.requisito(S,x.req)).map(x=>x.testo),e=sc.sfondo&&eroe(S);
 const richiamo=sc.id==='c24_maschera'&&S.c.crepa&&S.c.segni.c01_uomo_senza_ombra?
  'Sul bordo della maschera la polvere risale. Come sulle scale di Haldrim.':'';
 const tutto=[...(richiamo?[richiamo]:[]),testo,...segue,...(e?[`Decide ${e.nome}.`]:[])].join('\n\n');
 return tutto===sc.testo?sc:{...sc,testo:tutto}};
/* Reperto lasciato da un capo: il tavolo decide chi lo porta, o se lasciarlo dov'è (js/content/reperti_v2.js). */
function scenaDono(S,sc){
 const RP=node?require('./dnd5e/reperti5e.js'):root.SQ_REPERTI5E,o=OGGETTI[sc.dono];if(!RP||!o)return sc;
 return{...sc,testo:sc.testo+`\n\n${o.n}. ${o.t}`,scelte:membri(S).map(p=>({t:`Lo prende ${p.nome}${RP.attivi(p).length>=RP.MAX?' (ne porta già tre)':''}`,prova:null,ok:{testo:sc.prende.replace(/\{eroe\}/g,p.nome),oggetto:sc.dono,a:p.id,vai:'continua'}})).concat({...sc.lascia,prova:null})};
}
/* Arma speciale trovata (js/content/armi_v2.js): prima chi la usa meglio; chi non la sa usare non compare, a meno che non la sappia usare nessuno. */
const SP5=()=>node?require('./dnd5e/armi-speciali5e.js'):root.SQ_SPECIALI5E;
function scenaArma(S,sc){
 const SP=SP5(),o=SP&&SP.def(sc.arma);if(!o)return sc;
 const x=SP.descrivi(sc.arma),m=membri(S),sanno=m.filter(p=>SP.saUsare(p,sc.arma)),chi=(sanno.length?sanno:m).slice().sort((a,b)=>SP.adatto(b,sc.arma)-SP.adatto(a,sc.arma));
 return{...sc,testo:`${sc.testo}\n\n${o.n}. ${[x.base,x.tutti].filter(Boolean).join(' ')}\n\nPer ${x.chi.join(', ')}: ${x.extra}`,
  scelte:chi.map(p=>({t:`La prende ${p.nome}${SP.adatto(p,sc.arma)?' (in mano sua rende di più)':''}`,prova:null,ok:{testo:sc.prende.replace(/\{eroe\}/g,p.nome),oggetto:sc.arma,a:p.id,vai:'continua'}})).concat({...sc.lascia,prova:null})};
}
/* Scena personale: parla del passato di un personaggio, e decide lui. */
const eroe=S=>{const c=S.c,sc=c.scena&&C.SCENE[c.scena];return sc&&sc.sfondo?membri(S).find(p=>p.id===c.eroe)||null:null};C.eroe=eroe;
C.estrai=S=>{const c=S.c;c.seme=c.seme||(Date.now()^Math.floor(SQ.rng()*1e9))>>>0;c.estr=c.estr||{};
 C.CAP.forEach(b=>{if(b.versioni&&b.versioni.length&&c.estr['v_'+b.id]==null)c.estr['v_'+b.id]=hash(c.seme+':'+b.id)%(b.versioni.length+1)});
 for(const [k,lista] of Object.entries(C.SORTEGGI||{}))if(c.estr[k]==null&&lista.length)c.estr[k]=lista[hash(c.seme+':'+k)%lista.length]};
C.lettore=S=>{const q=presenti(S),m=q.length?q:membri(S);return m.length?m[S.c.lettore%m.length]:null};
/* {cacciatore}, {sangue}...: il nome di chi al tavolo ha quell'origine */
C.testo=(S,t)=>String(t||'').replace(/\{(archivista|cacciatore|chirurgo|esule|sangue|predone)\}/g,(_x,bg)=>(chiApre(S,{bg})||Object.values(S.pgs).find(p=>p.background===bg)||{}).nome||'qualcuno di voi').replace(/\{nome\}/g,C.lettore(S)?.nome||'').replace(/\{eroe\}/g,S.pgs[S.c.eroe]?.nome||'');

/* ---------- effetti ---------- */
function applicaEffetti(S,e,p){
 const c=S.c,out=[];if(!e)return '';
 if(e.viaHaldrim&&c.cap===0&&!c.viaHaldrim&&['haldrim_grata','haldrim_uscite'].includes(c.scena)){
  c.viaHaldrim=e.viaHaldrim;
  for(const pg of _.nonMorti(S)){
   if(c.viaHaldrim==='alto')pg.scorza=Math.max(pg.scorza||0,4);
   if(c.viaHaldrim==='scolo')pg.scaglie=(pg.scaglie||0)+1;
  }
 }
 const tgt=e.tutti?membri(S):[p].filter(Boolean);
 tgt.forEach(x=>{if(e.hp){if(e.hp>0)_.cura(x,e.hp);else if(!e.evitato||x.hp>1)_.ferisci(S,x,e.evitato?Math.min(-e.hp,x.hp-1):-e.hp)}if(e.eco)_.eco(S,x,e.eco);if(e.lumite)_.lumite(x,e.lumite);if(e.xp)_.daiXp(S,x,e.xp)});
 if(e.hp)out.push((e.hp>0?'+':'')+e.hp+' vita');if(e.eco)out.push(SQ.testoMente(tgt[0]||membri(S)[0],e.eco));if(e.lumite)out.push((e.lumite>0?'+':'')+e.lumite+' lumite');if(e.xp)out.push('+'+e.xp+' XP');
 if(e.togliStigma){const con=membri(S).filter(x=>(x.stigmi||[]).length);con.forEach(x=>{x.stigmi=[]});if(con.length)out.push('Stigma cancellato')}
 if(e.tutti&&out.length)out[out.length-1]+=' a tutti';
 if(e.oggetto&&p){const it=e.oggetto==='caso'?_.oggettoCasuale(S.strato,0,p.v5e):e.oggetto==='raro'?_.oggettoCasuale(S.strato,1,p.v5e):OGGETTI[e.oggetto]?e.oggetto:null;if(it){if(OGGETTI[it].tipo==='speciale'&&p.v5e)out.push(OGGETTI[it].n+(SP5().trovata(p,it)?' (già in uso)':' (nello zaino)'));else{p.zaino.push(it);out.push(OGGETTI[it].n)}}}
 if(e.segno==='c07_sanita_persa'&&!c.segni[e.segno]){const t=(node?require('./dnd5e/nomi5e.js'):root.SQ_NOMI5E).vuoto(S,p);if(t)out.push(t)}
 if(p&&/^c24_(nome_|varco_|sigillo_pietra|tutti)/.test(e.segno||''))c.decide=p.id; /* il finale guarda la posizione di chi ha deciso */
 if(e.segno)c.segni[e.segno]=1;(e.segni||[]).forEach(s=>c.segni[s]=1);if(e.togliSegno)delete c.segni[e.togliSegno];
 if(e.png?.id){c.png[e.png.id]=(c.png[e.png.id]||0)+(e.png.rel||0)}
 return out.join(', ');
}

/* ---------- canone vivo (per validare le proposte del Master IA) ---------- */
C.canone=()=>{
 const png={};Object.keys(C.PNG||{}).forEach(k=>png[k]=true);
 const oggetti={};Object.keys(OGGETTI||{}).forEach(k=>{if(OGGETTI[k].tipo!=='speciale')oggetti[k]=true}); /* le armi speciali non passano dall'IA */
 const mostri={};Object.keys(SQ.D.MOSTRI||{}).forEach(k=>mostri[k]=SQ.D.MOSTRI[k]);
 const segni={};Object.keys(C.SEGNI||{}).forEach(k=>segni[k]=true);
 return {png,oggetti,mostri,segni};
};

/* Valore di una caratteristica, sia per il motore classico (FOR/AGI/MEN) sia per 5e. */
function statVal(p,s){
 if(!p)return 0;
 if(p.stats&&typeof p.stats[s]==='number')return Math.floor((p.stats[s]-10)/2);
 const map={DES:'AGI',SAG:'MEN',INT:'MEN',COS:'FOR',CAR:'FOR'};
 return SQ.stat(p,map[s]||s||'FOR');
}

/* Applica le conseguenze approvate dal Master IA. Nessun effetto numerico oltre il canone.
   Se il Master chiede un tiro, il dado lo tira il gioco: la potenza degli effetti dipende dall'esito. */
C.applicaIA=(S,ris)=>{
 const c=S.c,out=[];let capo=SQ.capo(S);
 if(!ris)return out;
 /* Limiti per scena: l'IA non deve poter essere «munta» ripetendo azioni o domande */
 const dove=c.scena||(S.combat5e&&(S.combat5e.scontro.esplora||{}).luogo)||null;if(!c.aiLim||c.aiLim.scena!==dove)c.aiLim={scena:dove,premio:false,rel:{}};
 const lim=c.aiLim;
 let riuscito=null;
 if(ris.richiesta_tiro){
  const rt=ris.richiesta_tiro;
  const vivi=membri(S).filter(x=>x.stato==='ok');
  if(vivi.length){
   /* PG 5e: con un'abilità nota conta anche la competenza, come nelle prove di scena */
   const D=vivi.every(x=>x.v5e&&x.stats)?D5():null,ab=D&&Object.keys(D.ABILITA).find(k=>D.ABILITA[k].nome.toLowerCase()===String(rt.abilita||'').toLowerCase());
   const val=x=>ab?bonus5e(D,x,ab):statVal(x,rt.stat)+SQ.passiva(x,'eventi');
   const chi=vivi.slice().sort((a,b)=>val(b)-val(a))[0];
   const b=val(chi);
   const d=_.d(20),tot=d+b;
   riuscito=d!==1&&(d===20||tot>=rt.cd);
   _.flash(S,{k:'dado',d,tot,esito:riuscito?'RIUSCITO':'FALLITO',ok:riuscito,chi:chi.nome,az:rt.abilita||'Prova'});
   _.log(S,`«${rt.abilita||'Prova'}»: ${chi.nome} tira d20 ${d}+${b}=${tot} contro ${rt.cd}: ${riuscito?'riesce':'fallisce'}.`,riuscito?'':'fail',chi.nome);
   out.push(`${rt.abilita||'Prova'}: ${riuscito?'riuscita':'fallita'}`);
   ris.esito_tiro={ok:riuscito,chi:chi.nome,d,tot,cd:rt.cd};
   capo=chi; /* premi e danni vanno a chi ha tirato */
   /* un'idea riuscita aiuta davvero: +2 alla prossima prova di questa scena, una volta per scena */
   if(riuscito&&c.scena&&c.spuntoScena!==c.scena){c.spuntoScena=c.scena;c.spunto=c.scena;ris.esito_tiro.spunto=true;out.push('+2 alla prossima prova di questa scena')}
  }
 }
 const cons=ris.conseguenze||{};
 /* fiducia: al massimo un passo per personaggio per scena (sblocca scelte, non va regalata) */
 (cons.relazioni||[]).forEach(r=>{if(!C.PNG[r.pngId]||!r.delta||lim.rel[r.pngId])return;
  lim.rel[r.pngId]=1;
  c.png[r.pngId]=(c.png[r.pngId]||0)+(r.delta||0);
  out.push(`${C.PNG[r.pngId].nome||r.pngId}: ${r.delta>0?'+':''}${r.delta} fiducia`);});
 /* i segni decidono bivi e finali: li mette solo la storia scritta, mai l'IA */
 (cons.segni||[]).forEach(s=>{if(C.SEGNI[s]&&!c.segni[s])out.push('segno ignorato: '+s)});
 /* oggetti: l'IA può far perdere un oggetto (lo date via), non regalarne */
 (cons.oggetti||[]).forEach(o=>{
  if(!OGGETTI[o.id]||!capo||o.azione!=='perdi')return;
  const i=capo.zaino.indexOf(o.id);
  if(i>=0){capo.zaino.splice(i,1);out.push('−'+OGGETTI[o.id].n)}});
 (cons.stati||[]).forEach(s=>{
  if(!C.PNG[s.pngId])return;c.pngStato[s.pngId]=s.stato;
  out.push(`${C.PNG[s.pngId].nome||s.pngId}: ${s.stato}`)});
 if(ris.effetti){
  let e={...ris.effetti};
  /* premi (cure, lumite) solo dopo un tiro riuscito e una volta per scena; danni mai dopo un successo */
  if(riuscito!==true||lim.premio){if(e.hp>0)e.hp=0;if(e.lumite>0)e.lumite=0}
  if(riuscito===true&&e.hp<0)e.hp=0;
  e.hp=Math.max(-8,Math.min(8,e.hp|0));e.lumite=Math.max(-10,Math.min(10,e.lumite|0));e.eco=Math.max(0,Math.min(2,e.eco|0));
  if(e.hp>0||e.lumite>0)lim.premio=true;
  if(riuscito===false&&capo&&e.eco===0){_.eco(S,capo,1);out.push(SQ.testoMente(capo,-1))}
  const r=applicaEffetti(S,e,capo);if(r)out.push(r);
 }
 return out;
};

/* Scrive una riga nel diario del Master IA, visibile a tutti al tavolo. */
C.aiChat=(S,voce)=>{
 const c=S.c;if(!c.ai)c.ai={scena:null,scambi:[],chat:[]};
 if(!Array.isArray(c.ai.chat))c.ai.chat=[];
 c.ai.chat.push({chi:voce.chi||'Master IA',testo:String(voce.testo||'').slice(0,600),tono:voce.tono||''});
 if(c.ai.chat.length>40)c.ai.chat=c.ai.chat.slice(-40);
};

/* Memoria di scena per il Master IA: cosa e successo, in breve. */
C.aiMemo=S=>{
 const c=S.c;
 if(!c.ai)c.ai={scena:null,scambi:[],chat:[]};
 if(c.ai.scena!==c.scena){c.ai={scena:c.scena,scambi:[],chat:c.ai.chat||[]}}
 return c.ai;
};
C.aiMemoPush=(S,ruolo,testo)=>{
 const m=C.aiMemo(S);if(!testo)return;
 m.scambi.push({ruolo,testo:String(testo).slice(0,240)});
 if(m.scambi.length>16)m.scambi=m.scambi.slice(-16);
};

/* ---------- Il Baratro: il corpus del vault (spazio separato dalla campagna classica) ----------
   I capitoli del vault hanno id c01..c18: non entrano in C.CAP per non mescolare i due racconti.
   Qui vivono le scene canoniche (testo, scelte, DIALOGO, AMBIENTE, REGIA, LOG) su cui l'IA improvvisa. */
const vLink=(s)=>String(s||'').replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]*))?\]\]/g,(_,a,b)=>(b!=null&&b!==''?b:a));
C.vaultCap=id=>(C.VAULT.capitoli||[]).find(c=>c.id===id)||null;
C.vaultScena=id=>C.VAULT.scene[id]||null;
C.vaultApre=id=>{const cap=C.vaultCap(id);if(!cap)return null;
 return{id:cap.id,titolo:cap.titolo||'',strato:cap.strato||'',sinossi:cap.sinossi||'',apertura:cap.apertura||null,
  chiave:cap.chiave||[],boss:cap.boss||null,chiusura:cap.chiusura||null,scene:cap.scene||[],
  segni:cap.segniCreati||[],personaggi:cap.personaggi||[]};};
/* Segni vivi del vault: registro + segni dichiarati dai capitoli. */
C.vaultSegni=()=>{const out={};(C.VAULT.segni||[]).forEach(s=>{if(s&&s.nome)out[s.nome]=1});return out;};

/* Canone di scena per l'IA: scena attiva (testo, DIALOGO, AMBIENTE, REGIA, LOG) piu poche scene del capitolo. */
C.vaultContesto=(idCap,scenaId,lim)=>{
 const lim1=lim||6,cap=C.vaultApre(idCap);if(!cap)return{testo:'',tagliati:[]};
 const blocchi=[],tagliati=[],sc=C.vaultScena(scenaId);
 if(sc){const L=[];
  if(sc.titolo)L.push('SCENA '+sc.id+' — '+sc.titolo);
  if(sc.testo)L.push('Testo canonico: '+sc.testo.slice(0,700));
  if(sc.ambiente&&sc.ambiente.length)L.push('AMBIENTE: '+sc.ambiente.slice(0,3).join(' | '));
  if(sc.regia&&sc.regia.length)L.push('REGIA: '+sc.regia.slice(0,3).join(' | '));
  if(sc.dialogo&&sc.dialogo.length)L.push('DIALOGO (le voci degli attori in scena):\n'+sc.dialogo.slice(0,8).map(d=>(d.nome||'')+(d.tono?' ('+d.tono+')':'')+': «'+d.battuta+'»').join('\n'));
  if(sc.log&&sc.log.scoperto)L.push('LOG — Scoperto: '+sc.log.scoperto+' | Aperto: '+(sc.log.aperto||'—'));
  if(sc.varianti&&sc.varianti.length)L.push('Variante della scena: '+String(sc.varianti[0]).slice(0,300));
  blocchi.push(L.join('\n'));}
 const altre=cap.scene.filter(id=>id!==scenaId).slice(0,lim1);
 for(const id of altre){const s2=C.vaultScena(id);if(!s2)continue;const l=[id+' — '+(s2.titolo||'')];
  if(s2.log&&s2.log.scoperto)l.push('scoperto: '+s2.log.scoperto);
  if(s2.log&&s2.log.segni)l.push('segni: '+s2.log.segni);
  const d=s2.dialogo&&s2.dialogo[0];if(d)l.push((d.nome||'')+': «'+d.battuta+'»');
  blocchi.push(l.join(' — '));}
 if(cap.scene.length>altre.length+1)tagliati.push('capitolo '+cap.id+': '+(cap.scene.length-altre.length-1)+' scene non incluse');
 return{testo:blocchi.join('\n\n'),tagliati};};

/* Identita del personaggio: scheda del gioco, nota del vault, carta mostro, e la sua voce in scena. */
C.vaultPersona=(nome,scena)=>{
 const n=String(nome||'').trim();if(!n)return null;
 const k=n.toLowerCase();
 let png=null;
 for(const id in C.PNG){if(String(C.PNG[id].nome||'').toLowerCase()===k){png=C.PNG[id];png.id=id;break}}
 const vp=(C.VAULT.personaggi||[]).find(p=>String(p.nome||'').toLowerCase()===k||String(p.id||'').toLowerCase()===k);
 let mostro=null;
 for(const id in (SQ.D.MOSTRI||{})){const m=SQ.D.MOSTRI[id];
  if(id===k||String(m.n||'').toLowerCase()===k||String(m.n||'').toLowerCase().startsWith(k)){mostro={id,n:m.n,t:m.t};break}}
 const righe=(scena&&scena.dialogo||[]).filter(d=>String(d.nome||'').toLowerCase()===k);
 return{id:png?png.id:null,nome:n,ruolo:png?.ruolo||vp?.ruolo||mostro?.n||'',
  chi:vLink(png?.chi||vp?.chi||''),vuole:vLink(png?.vuole||vp?.vuole||''),
  voce:vLink(png?.voce||vp?.voce||(mostro?mostro.t:'')),limite:vLink(png?.limite||vp?.limite||''),
  aspetto:vLink(png?.aspetto||vp?.aspetto||''),fazione:vp?.fazione||'',
  segreto:vLink(png?.segreto||vp?.segreto||''),
  battute:[].concat(png?.battute||[],vp?.battute||[]),
  righeDialogo:righe.slice(0,4).map(d=>({tono:d.tono||'',battuta:d.battuta||''})),
  predatore:!!png?.predatore};};

/* Chi e in scena: i PNG delle scene classiche, i nomi del DIALOGO nelle scene del vault. */
C.personaggiInScena=S=>{
 const sc=C.scena(S);if(!sc)return[];
 const out=[],aggiungi=n=>{const x=String(n||'').trim();if(!x)return;
  if(out.some(o=>o.nome.toLowerCase()===x.toLowerCase()))return;
  let id=C.PNG[x]?x:null;
  if(!id)for(const k in C.PNG){if(String(C.PNG[k].nome||'').toLowerCase()===x.toLowerCase()){id=k;break}}
  out.push({nome:id?C.PNG[id].nome:x,id})};
 if(sc.png)aggiungi(typeof sc.png==='string'?sc.png:(sc.png.nome||C.PNG[sc.png.id]?.nome||sc.png.id));
 (sc.scelte||[]).forEach(o=>['ok','ko'].forEach(k2=>{const e=o[k2];if(e&&e.png&&e.png.id)aggiungi(C.PNG[e.png.id]?.nome||e.png.id)}));
 (sc.dialogo||[]).forEach(d=>aggiungi(d.nome));
 return out.slice(0,6);};

/* Capitolo canonico attivo (condiviso dall'host): il tavolo sceglie su quale capitolo improvvisa. */
C.aiVault=S=>{const c=S&&S.c;if(!c)return null;if(!c.ai)c.ai={scena:null,scambi:[],chat:[]};
 return c.ai.vault||null;};
C.aiVaultSet=(S,cap,scena)=>{const c=S&&S.c;if(!c)return null;if(!c.ai)c.ai={scena:null,scambi:[],chat:[]};
 c.ai.vault={cap:cap||null,scena:scena||null};return c.ai.vault;};


/* Canone di scena per l'IA: capitolo del vault se attivo, altrimenti la scena classica (titolo, testo, chi c'e). */
C.aiScenaCanone=S=>{
 const v=C.aiVault(S);
 if(v&&v.cap)return C.vaultContesto(v.cap,v.scena);
 const sc=C.scena(S);if(!sc)return{testo:'',tagliati:[]};
 const L=[];
 if(sc.titolo)L.push('SCENA '+sc.id+' — '+sc.titolo);
 if(sc.testo)L.push('Testo canonico: '+C.testo(S,sc.testo).slice(0,700));
 const chi=C.personaggiInScena(S).map(p=>p.nome);
 if(chi.length)L.push('In scena: '+chi.join(', '));
 return{testo:L.join('\n'),tagliati:[]};};
/* Persona del personaggio con cui si parla, nella scena attiva (vault o classica). */
C.aiPersona=(nome,S)=>{
 const v=C.aiVault(S);
 const sc=v&&v.cap?C.vaultScena(v.scena):C.scena(S);
 return C.vaultPersona(nome,sc);};

/* ---------- flusso ---------- */
function vaiA(S,dest){
 const c=S.c;c.esito=null;c.voti={};c.votoT=0;
 if((!dest||dest==='continua')&&c.inCoda&&C.SCENE[c.inCoda]){dest=c.inCoda;c.inCoda=null}
 else if((!dest||dest==='continua')&&c.ripresa){dest=c.ripresa;c.ripresa=null} /* finita la parentesi (evento, scena personale, reperto) si riprende il copione */
 if(!dest||dest==='continua'){
  const ev=c.inStanza;c.inStanza=null;c.scena=null;c.fase='gioco';
  if(ev&&S.stanza){S.stanza.risolta=true;S.fase='stanza'}
  return dopoStanza(S);
 }
 if(dest==='fine_capitolo')return fineCapitolo(S);
 if(dest==='fine_campagna'&&C.CAP[c.cap+1])return fineCapitolo(S);
 if(dest==='fine_campagna'){c.fase='epilogo';c.scena=null;_.log(S,'Fine della campagna.','morte','');return}
 if(!C.SCENE[dest]){_.log(S,'(scena mancante: '+dest+')','mst','');return vaiA(S,'continua')}
 /* prima il gioco di squadra della scena, poi il suo luogo: la soglia dice che si è lì per questo (chi ha salvato prima non ce l'ha) */
 if(c.soglia!==dest&&giocoPrima(S,dest))c.soglia=dest;else{delete c.soglia;if(entraNelLuogo(S,dest))return}
 if(C.SCENE[dest].log?.scoperto){c.saputo=c.saputo||[];if(!c.saputo.some(x=>x[1]===dest))c.saputo.push([c.cap,dest])} // per il Diario: resta dopo la fine del capitolo
 c.scena=dest;c.fase='scena';c.lettore++;c.percorso=(c.percorso||[]).concat(dest).slice(-40);
 const sc=C.SCENE[dest];_.flash(S,{k:'scena',tit:sc.titolo,vis:sc.vis});
}
/* Le scene con «dentro» non si mostrano: aprono il loro luogo a stanze (js/content/esplora_v2.js, STORIA). Chi è già in una scena salvata la finisce com'era. */
const giocoPrima=(S,dest)=>{const sc=C.SCENE[dest],m=membri(S);return !!(sc.dentro&&sc.dentro.soglia&&sc.gioco&&GI&&GI.def(sc.gioco)&&!(S.c.giochi||{})[sc.gioco]&&m.length&&m.every(p=>p.v5e&&p.stats))};
function entraNelLuogo(S,dest){
 const c=S.c,d=C.SCENE[dest].dentro,m=membri(S);if(!d||!m.length||!m.every(p=>p.v5e&&p.stats))return false;
 c.saputo=c.saputo||[];for(const id of d.copre)if(C.SCENE[id]?.log?.scoperto&&!c.saputo.some(x=>x[1]===id))c.saputo.push([c.cap,id]);
 c.percorso=(c.percorso||[]).concat(d.copre).slice(-40);
 c.ritorno={cap:c.cap,scontro:d.scontro.slice(),variante:{tipo:'esplora',luogo:d.luogo,nemiciInMeno:0,richiami:[...(CONS?CONS.richiami(dest,r=>C.requisito(S,r)):[]),...(C.SCENE[dest].seguiti||[]).filter(x=>C.requisito(S,x.req)).map(x=>x.testo)].slice(0,3).map(t=>C.testo(S,t)),testo:C.testo(S,C.SCENE[dest].testo)},vai:d.vai,volte:0,da:dest,alleato:null};
 avviaScontro(S);return true;
}
/* dentro un luogo a stanze dove nessuno cerca il gruppo si ha il tempo di parlare e di guardare le cose, come tra una scena e l'altra */
const inCalma=S=>{const s=S.combat5e&&S.combat5e.scontro,ES=node?require('./dnd5e/esplora5e.js'):root.SQ_ESPLORA5E;return !!(s&&s.esplora&&!s.finito&&ES.calmo(s))};
C.inCalma=inCalma;
/* i sussurri sono scritti per scena: un luogo a stanze li porta tutti, delle scene che racconta */
const copreQui=S=>{const s=S.combat5e&&S.combat5e.scontro,id=s&&s.esplora&&s.esplora.luogo,sc=id&&Object.values(C.SCENE).find(x=>x.dentro&&x.dentro.luogo===id);return sc?sc.dentro.copre:[]};
C.sussurriQui=(S,p)=>CONF&&p?copreQui(S).flatMap(k=>CONF.sussurri(S,k,p)):[];
/* chi si ha accanto in un luogo a stanze, con le battute che ha in tutte le scene di lì */
C.personaQui=(S,nome)=>C.vaultPersona(nome,{dialogo:copreQui(S).flatMap(k=>(C.SCENE[k]||{}).dialogo||[])})||{nome};
/* per le prove (?demo=scena&id=...): apre subito il luogo di una scena */
C.apriLuogo=(S,id)=>{S.c.cap=Math.max(0,C.CAP.findIndex(x=>x.id===C.SCENE[id].cap));return entraNelLuogo(S,id)};
/* Scontro nato da una scena. c.ritorno lo ricorda: dopo una sconfitta si riprova questo, non tutto il capitolo.
   Dalla seconda sconfitta di fila il gruppo sa cosa aspettarsi: un nemico in meno e un po' meno vita (mai un muro). */
function avviaScontro(S){
 const c=S.c,r=c.ritorno,n=r.volte||0;
 c.dopo=r.vai;c.esito=null;c.scena=null;c.fase='gioco';S.fase='mappa';
 const va=n>=2?{...(r.variante||{}),nemiciInMeno:((r.variante||{}).nemiciInMeno||0)+1,vita:Math.max(.5,1-.15*(n-1)),testo:[(r.variante||{}).testo,'Ormai sapete come si muovono.'].filter(Boolean).join(' ')}:r.variante||undefined;
 _.iniziaCombattimento(S,r.scontro.map(id=>[id]),'evento',alleatoIn(S,r,va));variante(S);
}
/* Chi avete aiutato combatte con voi (js/content/bivi_v2.js). Si ricalcola a ogni tentativo. */
function alleatoIn(S,r,va){
 const B=node?require('./content/bivi_v2.js'):root.SQ_BIVI_V2,m=membri(S);if(!B||!m.length||!m.every(p=>p.v5e))return va;
 const w=B.pesoPer(r.da,q=>C.requisito(S,q));if(w)va={...(va||{}),vita:((va||{}).vita||1)*w.vita,testo:[(va||{}).testo,w.testo].filter(Boolean).join(' ')};
 const a=B.alleatoPer(r.da,q=>C.requisito(S,q),m.reduce((t,p)=>t+(p.livello||1),0)/m.length,r.alleato);
 return a?{...(va||{}),alleato:a}:va;
}
const eCapo=S=>{const RP=node?require('./dnd5e/reperti5e.js'):root.SQ_REPERTI5E;return !!(RP&&RP.diCapo((S.c.ritorno||{}).scontro))};
/* Il capo appena caduto lascia il suo reperto, una volta sola. */
function donoDi(S){
 const RP=node?require('./dnd5e/reperti5e.js'):root.SQ_REPERTI5E,c=S.c,id=RP&&RP.diCapo((c.ritorno||{}).scontro);
 if(!id||!C.DONI[id]||(c.doni||{})[id]||!membri(S).length||!membri(S).every(p=>p.v5e))return null;
 c.doni={...(c.doni||{}),[id]:1};return C.DONI[id];
}
/* Armi speciali: dopo uno scontro vinto se ne trova al massimo una a capitolo (due con quattro o più al tavolo).
   La leggendaria dello strato ha la precedenza; poi quelle di classe, le armature leggendarie già passate, quelle di razza.
   Dopo un capo c'è già il suo reperto: niente armi. */
/* Spente finché non hanno i disegni (Pietro, 23 dicembre). Per provarle: ?armi=1 nell'indirizzo di chi ospita.
   Per accenderle per tutti: true qui sotto. Chi ne ha già trovata una la tiene. */
C.armiAccese=typeof location!=='undefined'&&(/[?&]armi=1(&|$)/.test(location.search||'')||!!globalThis.SQ_ASSET4?.armiComplete); // si accendono da sole quando l'importatore ha montato tutti i disegni
/* Pietro, 28 dicembre: armi strane e potenti che si vedano. Quelle che hanno il loro modello 3D (SP.PRONTE) si trovano sempre;
   dal terzo capitolo il mercante vende quelle che il tavolo non ha ancora incontrato. Le altre restano spente. */
C.specialiInVendita=S=>S.c&&S.c.cap>=2&&SP5()?SP5().PRONTE.filter(id=>!((S.c.armi||{}).viste||{})[id]&&!membri(S).some(p=>SP5().possiede(p,id))):[];
function ritrovamento(S){
 const c=S.c,SP=SP5(),m=membri(S);if(!SP||!m.length||!m.every(p=>p.v5e)||c.cap>=C.CAP.length-1||!Object.keys(C.ARMI||{}).length)return null;
 const t=c.armi=c.armi||{viste:{},cap:{}};if((t.cap[c.cap]||0)>=(m.length>=4?2:1))return null;
 const tutte=(C.armiAccese?Object.keys(SP.SPECIALI):SP.PRONTE).filter(id=>C.ARMI[id]&&!t.viste[id]&&!m.some(p=>SP.possiede(p,id))),d=id=>SP.def(id),qualcuno=f=>m.some(f);
 const mancano=tutte.filter(id=>d(id).rar<4&&qualcuno(p=>SP.adatto(p,id)));
 /* prima chi ha ricevuto meno: ogni arma di classe o di razza ha il suo destinatario */
 const quante=p=>Object.keys(t.viste).filter(id=>d(id)&&d(id).rar<4&&SP.adatto(p,id)).length;
 const meno=id=>Math.min(...m.filter(p=>SP.adatto(p,id)).map(quante));
 const di=r=>{
  const candidati=mancano.filter(id=>d(id).rar===r);
  if(!candidati.length)return;
  const minimo=Math.min(...candidati.map(meno));
  const pari=candidati.filter(id=>meno(id)===minimo);
  if(pari.length===1||!Number.isSafeInteger(c.seme))return pari[0];
  const chiave=[c.seme,'bottino',c.cap,t.cap[c.cap]||0,r].join(':');
  return pari.sort()[hash(chiave)%pari.length];
 };
 const id=tutte.find(k=>d(k).posto==='arma'&&d(k).strato===S.strato)||di(2)
  ||tutte.find(k=>d(k).rar===4&&d(k).posto!=='arma'&&d(k).strato<=S.strato&&qualcuno(p=>SP.adatto(p,k)))||di(3)
  ||tutte.find(k=>d(k).rar===4&&d(k).posto!=='arma'&&d(k).strato<=S.strato&&qualcuno(p=>SP.saUsare(p,k)))
  /* da sole, senza le altre: dal secondo capitolo, una ogni due, a chi la sa usare */
  ||(!C.armiAccese&&c.cap>=1&&!(t.cap[c.cap-1]||0)?tutte.find(k=>qualcuno(p=>SP.saUsare(p,k))):null);
 if(!id)return null;
 t.viste[id]=1;t.cap[c.cap]=(t.cap[c.cap]||0)+1;return C.ARMI[id];
}
C.iniziaCapitolo=S=>{
 const c=S.c,cap=C.cap(S,c.cap);if(!cap)return 'La campagna è finita';
 _.nonMorti(S).forEach(p=>{if(p.ferite)p.ferite=[]; /* ferite e traumi guariscono al campo */if(p.stato==='recuperato'||p.stato==='terra'){p.stato='ok';p.hp=Math.max(p.hp,Math.ceil(SQ.hpMax(p)/2))}if(p.v5e&&p.stats&&p.stato==='ok')p.hp=SQ.hpMax(p); /* l'accampamento cura: si riparte con tutti i PF */SQ.slotRipristina(p,1);if(p.v5e&&p.stats){p.san=Math.min(p.sanMax||50,(p.san==null?p.sanMax||50:p.san)+Math.round((p.sanMax||50)*0.2));SQ.sanSync&&SQ.sanSync(p)}});
 const m=membri(S);if(!m.length)return 'Nessuno al tavolo';
 if(CONF){if(c.cap>0)m.forEach(p=>{CONF.pesa(p);SQ.sanSync&&SQ.sanSync(p)});CONF.assegna(m,(k=>()=>(k=(k*16807)%2147483647)/2147483647)([...String(c.seme)+c.cap].reduce((t,x)=>(t*31+x.charCodeAt(0))%2147483646,7)+1))}
 S.strato=cap.strato;S.mappa=SQ.generaMappa(cap.strato,false);S.fase='mappa';S.stanza=null;S.giorno++;
 c.stratiVisti=c.stratiVisti||[];const primo=!c.stratiVisti.includes(cap.strato);if(primo)c.stratiVisti.push(cap.strato);
 if(primo)m.forEach(p=>{const e=Math.max(0,SQ.D.STRATI[cap.strato].eco-SQ.bonus(p,'ecoMeno')+SQ.bonus(p,'ecoPiu')-SQ.passiva(p,'ecoScudo'));if(e)_.eco(S,p,e)});
 if(c.ritorno&&c.ritorno.cap===c.cap&&!S.onore){c.ritorno.volte++;c.pronti={};_.log(S,'Tornate dove siete caduti.','mst','');return avviaScontro(S)}
 c.ritorno=null;
 c.stanze=0;c.chiave=[];c.pronti={};c.percorso=[];
 _.log(S,`Capitolo ${c.cap+1}: ${cap.titolo}.`,'mst','');
 if(VIS)VIS.notte(S,m,SQ.rng).forEach(p=>{SQ.sanSync&&SQ.sanSync(p);_.log(S,`${p.nome} non ha dormito. Vede cose che gli altri non vedono.`,'mst','')});
 _.flash(S,{k:'capitolo',tit:`Capitolo ${c.cap+1}`,sub:cap.titolo,strato:cap.strato});
 const im=intermezzo(S);if(im)c.ripresa=cap.apertura;else c.ripresa=null;
 vaiA(S,im||cap.apertura);
};
/* Campagna v2: tra il campo e l'inizio di un capitolo succede qualcosa di diverso a ogni partita.
   Prima le scene personali (il passato di chi è al tavolo, in tre passi: uno per atto), poi gli eventi dello strato.
   Il primo capitolo e gli ultimi due restano com'erano: il primo insegna, gli ultimi non si interrompono. */
const EVENTO_SU_100=85,PERSONALE_SU_100=55;
function intermezzo(S){
 const c=S.c,cap=C.cap(S,c.cap);if(!cap.sosta||c.cap<1||c.cap>=C.CAP.length-2)return null;
 c.intermezzi=c.intermezzi||{};if(c.intermezzi[c.cap])return null;c.intermezzi[c.cap]=1;
 const n=c.cap+1,qui=presenti(S),m=qui.length?qui:membri(S),pers=C.PERSONALI.filter(p=>p.sfondo&&n>=p.dal&&n<=p.al&&!c.personali.includes(p.id)&&m.some(x=>x.background===p.sfondo));
 if(pers.length){
  const p=_.pick(pers);
  if(pers.length>=p.al-n+1||_.d(100)<=PERSONALE_SU_100){c.personali.push(p.id);c.eroi=c.eroi||{};
   c.eroe=(m.find(x=>x.id===c.eroi[p.sfondo])||m.find(x=>x.background===p.sfondo)).id;c.eroi[p.sfondo]=c.eroe;return p.id}
 }
 const ok=C.EVENTI.filter(x=>(x.strati||[]).includes(cap.strato)&&!c.visti.includes(x.id)&&C.requisito(S,x.req));
 if(!ok.length||_.d(100)>EVENTO_SU_100)return null;
 const ev=_.pick(ok);c.visti.push(ev.id);return ev.id;
}
function fineCapitolo(S){
 const c=S.c,cap=C.cap(S,c.cap);
 if(c.cap===0&&C.SCENE.haldrim_uscite&&!c.viaHaldrim&&membri(S).length&&membri(S).every(p=>p.v5e)){
  return vaiA(S,'haldrim_uscite');
 }
 /* riepilogo del capitolo appena chiuso: la schermata tra i capitoli mostra questo, non il prossimo (niente anticipazioni) */
 c.ultimo={n:c.cap+1,titolo:cap?.titolo||'',scoperte:[...new Set((c.percorso||[]).map(id=>C.SCENE[id]?.log?.scoperto).filter(Boolean))].slice(0,8),
  caduti:Object.values(S.pgs||{}).filter(p=>S.membri.includes(p.id)&&p.stato==='morto').map(p=>p.nome)};
 if(cap?.missione&&!S.fatte[cap.missione]){S.fatte[cap.missione]={chi:'la compagnia',t:Date.now()};const m=SQ.D.MISSIONI.find(x=>x.id===cap.missione);const cp=SQ.capo(S);if(m&&cp)cp.zaino.push(m.ogg)}
 S.stratoMax=Math.max(S.stratoMax,cap?cap.strato:0);S.fama+=2;
 _.nonMorti(S).forEach(p=>{if(p.stato==='terra')_.recupero(S,p);else if(p.stato==='recuperato')p.stato='ok'});
 c.cap++;c.fase='citta';c.scena=null;S.fase='citta';S.mappa=null;S.stanza=null;S.combat=null;S.combat5e=null;
 const dopo=C.cap(S,c.cap);
 if(dopo&&dopo.sosta==='campo'){ /* campagna v2: non si risale, ci si accampa nello strato */
  const nomeS=(SQ.D.STRATI[cap?.strato]||{}).n||'';c.descr='';
  _.log(S,`Fine del capitolo: ${cap?.titolo||''}. La compagnia si accampa${nomeS?(/^Il /.test(nomeS)?' nel '+nomeS.slice(3):' a '+nomeS):''}.`,'crit','');
  _.flash(S,{k:'citta',tit:'Accampamento',sub:nomeS?'Un fuoco al bordo '+(/^Il /.test(nomeS)?'del '+nomeS.slice(3):'di '+nomeS)+'. Si riparte da qui.':'Si riparte da qui.'});return}
 const v=C.LUOGHI.citta;c.descr=v.length?_.pick(v):'';
 _.log(S,`Fine del capitolo: ${cap?.titolo||''}. La compagnia torna ad Aldrenn.`,'crit','');
 _.flash(S,{k:'citta',tit:'Ritorno ad Aldrenn',sub:c.descr});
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
 if(S.combat5e){if(n.tipo==='fondo'&&cap.boss&&S.combat5e.nemici[0]?.id!==cap.boss){S.combat5e=null;_.iniziaCombattimento(S,[[cap.boss]],'fondo')}}
 else if(S.combat){if(n.tipo==='fondo'&&cap.boss&&S.combat.nemici[0]?.id!==cap.boss){S.combat=null;_.iniziaCombattimento(S,[[cap.boss]],'fondo')}variante(S)}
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
/* Prova di scena con PG 5e: la prova legacy (FOR/AGI/MEN) diventa un'abilità 5e (bridge); la tenta chi nel gruppo
   ha il bonus più alto (caratteristica + competenza); malus Eco sulle prove mentali come nel vecchio sistema.
   Se nel gruppo c'è un PG non 5e (partite vecchie) resta il calcolo vecchio: null. */
const B5=()=>node?require('./dnd5e/bridge.js'):root.SQ_BRIDGE5E;
const R5=()=>node?require('./dnd5e/rules5e.js'):root.SQ_RULES5E;
const D5=()=>node?require('./dnd5e/data5e.js'):root.SQ_DND5E;
const MC5=()=>node?require('./dnd5e/mercato5e.js'):root.SQ_MERCATO5E;
const MENTALI=['INT','SAG','CAR'];
const statProva=(D,abilita,stat5e)=>abilita?D.ABILITA[abilita].stat:stat5e;
/* Una follia indefinita pesa sulle prove mentali (−2): è l'Eco 5e, non l'Eco, a contare. */
const MALUS_FOLLIA=-2;
const extra5e=(p,k)=>(MENTALI.includes(k)&&(p.follieIndefinite||[]).length?MALUS_FOLLIA:0)+SQ.passiva(p,'eventi');
/* chi conosce Individuazione del Magico sente la magia attorno a sé (magia5e.js, SEMPRE) */
const fiutoMagico=(p,ab)=>['arcano','indagare','religione'].includes(ab)&&(p.incantesimi||[]).includes('individuazione_magico')?2:0;
const fiutoFamiglio=(p,ab)=>p.famiglio||p.medaglia?((node?require('./campo5e.js'):root.SQ_CAMPO5E)?.fiuto?.(p,ab)||0):0;
/* il segreto che si tace aiuta in un'abilità (content/confidenze_v2.js) */
const extraAbilita=(p,ab)=>fiutoMagico(p,ab)+fiutoFamiglio(p,ab)+(CONF?CONF.bonus(p,ab):0);
function bonus5e(D,p,abilita,stat5e){
 const k=statProva(D,abilita,stat5e),mod=Math.floor(((p.stats[k]||10)-10)/2);
 const pb=abilita&&Array.isArray(p.competenze)&&p.competenze.includes(abilita)?2+Math.floor(((p.livello||1)-1)/4):0;
 return mod+pb+extra5e(p,k)+extraAbilita(p,abilita);
}
const SPUNTO=2;C.spunto=S=>S.c&&S.c.spunto&&S.c.spunto===S.c.scena?SPUNTO:0;
function prova5e(o,sc,pool,spunto=0){
 const B=B5(),R=R5(),D=D5();
 if(!B||!R||!D||!pool.length||!pool.every(p=>p&&p.v5e&&p.stats))return null;
 const m=B.mappaProvaLegacy(o.prova,[o.t,sc&&sc.testo].filter(Boolean).join(' '));
 const abilita=m.abilita&&D.ABILITA[m.abilita]?m.abilita:null;
 if(o.prova.gruppo){
  /* prova di gruppo: tirano tutti, ne basta la metà. Si mostra il tiro che ha deciso, quello di chi sta a metà della fila */
  const tiri=pool.map(p=>{const opz={bonus:extra5e(p,statProva(D,abilita,m.stat5e))+extraAbilita(p,abilita)+spunto,rng:SQ.rng},r=abilita?R.provaAbilita(p,abilita,o.prova.cd,opz):R.tiroSalvezza(p,m.stat5e,o.prova.cd,opz);
   return {chi:p,d:r.tiro,tot:r.tot,ok:r.tiro!==1&&(r.tiro===20||r.tot>=o.prova.cd)}}).sort((a,b)=>(b.ok-a.ok)||(b.tot-a.tot));
  const serve=Math.ceil(tiri.length/2),t=tiri[serve-1];
  return {...t,abilita:abilita||m.stat5e,gruppo:{si:tiri.filter(x=>x.ok).length,n:tiri.length,serve}};
 }
 const chi=pool.slice().sort((a,b)=>bonus5e(D,b,abilita,m.stat5e)-bonus5e(D,a,abilita,m.stat5e))[0];
 const opz={bonus:extra5e(chi,statProva(D,abilita,m.stat5e))+extraAbilita(chi,abilita)+spunto,rng:SQ.rng};
 const r=abilita?R.provaAbilita(chi,abilita,o.prova.cd,opz):R.tiroSalvezza(chi,m.stat5e,o.prova.cd,opz);
 const ok=r.tiro!==1&&(r.tiro===20||r.tot>=o.prova.cd);
 return {chi,d:r.tiro,tot:r.tot,ok,abilita:abilita||m.stat5e};
}
/* Quanto è probabile riuscire (0-100): chi ha il bonus più alto tira un d20. 1 fallisce sempre, 20 riesce sempre.
   Tira solo chi vota quella scelta: si contano i voti già dati e il personaggio di chi guarda (pid). */
C.probabilita=(S,o,pid)=>{
 const D=D5(),B=B5(),e0=eroe(S),tutti=e0?[e0]:membri(S),chi=tutti.filter(p=>S.c.voti[p.id]===o.i||p.id===pid),pool=o&&o.prova&&o.prova.gruppo?membri(S):chi.length?chi:tutti;if(!o||!o.prova||!D||!B||!pool.length||!pool.every(p=>p&&p.v5e&&p.stats))return null;
 const sc=C.scena(S),m=B.mappaProvaLegacy(o.prova,[o.t,sc&&sc.testo].filter(Boolean).join(' ')),ab=m.abilita&&D.ABILITA[m.abilita]?m.abilita:null;
 const una=b=>Math.max(5,Math.min(95,(21-o.prova.cd+b)*5));
 if(o.prova.gruppo){ /* quanti ce la fanno, uno alla volta */
  let q=[1];for(const p of pool){const s=una(bonus5e(D,p,ab,m.stat5e)+C.spunto(S))/100,n=Array(q.length+1).fill(0);q.forEach((x,i)=>{n[i]+=x*(1-s);n[i+1]+=x*s});q=n}
  return Math.round(100*q.slice(Math.ceil(pool.length/2)).reduce((a,x)=>a+x,0));
 }
 const b=Math.max(...pool.map(p=>bonus5e(D,p,ab,m.stat5e)))+C.spunto(S);
 return una(b);
};
/* il prezzo di una via d'uscita, come lo legge il giocatore prima di scegliere */
/* Diario, «Che cosa sappiamo»: le scoperte delle scene giocate, per capitolo. Le partite salvate prima hanno solo il percorso del capitolo in corso */
C.saputo=s=>{const c=s&&s.c;if(!c)return [];const viste=c.saputo||[],l=viste.concat((c.percorso||[]).filter(id=>!viste.some(x=>x[1]===id)).map(id=>[c.cap,id])),out=[];
 for(const [n,id] of l){const v=C.SCENE[id]?.log?.scoperto;if(!v)continue;let g=out.find(x=>x.n===n);if(!g)out.push(g={n,titolo:C.CAP[n]?.titolo||'',voci:[]});if(!g.voci.includes(v))g.voci.push(v)}
 return out.sort((a,b)=>a.n-b.n)};
C.prezzo=o=>{const e=o&&o.via&&o.ok;return e?e.lumite?`costa ${-e.lumite} lumite a testa`:e.hp?`costa ${-e.hp} Vita a testa`:e.eco?`costa ${3*e.eco} Eco a testa`:'':''};
/* ---------- luoghi da frugare (js/luogo5e.js) ----------
   La scena ha «luogo»: finché non c'è un esito ognuno agisce dal suo telefono, senza voto; il voto serve solo per andarsene. */
C.luogo=S=>{const c=S&&S.c,sc=c&&c.fase==='scena'&&!c.esito&&c.scena&&C.SCENE[c.scena],m=sc&&sc.luogo&&LU?membri(S):null;return m&&m.length&&m.every(p=>p.v5e&&p.stats)&&LU.def(sc.luogo)?sc.luogo:null};
/* il punto nascosto lo vede chi ha la Percezione più alta */
const chiVede=S=>membri(S).slice().sort((a,b)=>bonus5e(D5(),b,'percezione')-bonus5e(D5(),a,'percezione'))[0]?.id;
C.vistaLuogo=(S,miei)=>{const id=C.luogo(S);return id?{...LU.vista(S,id,membri(S),miei,chiVede(S)),titolo:C.SCENE[id].titolo,testo:C.testo(S,C.scena(S).testo)}:null};
C.probabilitaLuogo=(p,q)=>Math.max(5,Math.min(95,(21-q.cd+bonus5e(D5(),p,q.abilita))*5));
function azioneLuogo(S,p,a){
 const c=S.c,id=C.luogo(S);if(!id)return 'Qui non c\'è niente da frugare';
 const r=LU.agisci(S,id,{pid:p.id,m:membri(S),k:a.k,punto:a.punto,modo:a.modo,ordine:a.ordine,vede:chiVede(S),
  tira:(ab,cd)=>{const x=R5().provaAbilita(p,ab,cd,{bonus:extra5e(p,statProva(D5(),ab))+extraAbilita(p,ab),rng:SQ.rng});return{d:x.tiro,tot:x.tot,ok:x.tiro!==1&&(x.tiro===20||x.tot>=cd)}}});
 if(r.errore)return r.errore;
 c.luogo=r.l;const u=r.l.ultimo,L=LU.def(id);
 if(r.effetto){const res=applicaEffetti(S,r.effetto,p);if(a.k==='cerca'){c.luogo.trovati[a.punto].res=res;u.res=res}}
 if(r.tiro){u.tiro={...r.tiro,abilita:r.punto.calma.abilita,cd:r.punto.calma.cd};_.flash(S,{k:'dado',d:r.tiro.d,tot:r.tiro.tot,esito:r.tiro.ok?'RIUSCITO':'FALLITO',ok:r.tiro.ok,chi:p.nome,az:r.punto.calma.t,per:p.owner})}
 /* nel Diario va che cosa si è fatto, non che cosa si è letto: quello lo dice chi l'ha trovato */
 if(a.k==='cerca')_.log(S,`${r.punto.nome}: ${u.ok?'trova qualcosa':'non trova niente'}${u.rumore?', e fa rumore':''}.`,u.ok?'':'fail',p.nome);
 else if(a.k==='dillo'){const q=L.punti.find(x=>x.id===a.punto);_.log(S,LU.testoTrovato(id,c.seme,q),'mst',p.nome)}
 else if(a.k==='sigilli')_.log(S,(u.ok?L.cassa.giusto:L.cassa.sbagliato).replace('{eroe}',p.nome),u.ok?'crit':'fail',p.nome);
 else if(a.k==='guardia')_.log(S,'fa la guardia: tutti fermi, e il rumore cala.','',p.nome);
 if(c.luogo.scoperti||!membri(S).length)chiudiLuogo(S);
}
function chiudiLuogo(S){
 const c=S.c,id=C.luogo(S);if(!id){if(!membri(S).length){_.sconfitta(S);c.fase='citta';c.scena=null;c.esito=null}return}
 const L=LU.def(id),e=LU.esito(LU.stato(S,id)),f=L.fine[e],{testo,...eff}=f,vai=(C.SCENE[id].scelte[0].ok||{}).vai||'continua';
 const res=applicaEffetti(S,{...eff,tutti:1},C.lettore(S));
 c.voti={};c.votoT=0;c.luogo=null;
 c.esito={scelta:e==='scoperti'?'Vi hanno sentiti':L.scelta,ok:e!=='scoperti',testo:C.testo(S,testo),res,chi:C.lettore(S)?.nome,prova:null,vai,mostro:null,scontro:null,da:c.scena,alleato:null,variante:null};
 _.log(S,`${c.esito.testo} ${res?'('+res+')':''}`,e==='scoperti'?'fail':'','');
 if(!membri(S).length){_.sconfitta(S);c.fase='citta';c.scena=null;c.esito=null}
}
/* ---------- giochi di squadra (js/giochi5e.js) ----------
   La scena ha «gioco»: si gioca una volta sola, prima delle scelte. c.giochi = {scena: com'è andata}. */
const scenaGioco=S=>{const c=S&&S.c,sc=GI&&c&&c.fase==='scena'&&!c.esito&&c.scena&&C.SCENE[c.scena],m=sc&&sc.gioco?membri(S):null;return m&&m.length&&m.every(p=>p.v5e&&p.stats)&&GI.def(sc.gioco)?sc.gioco:null};
C.gioco=S=>{const id=scenaGioco(S);return id&&!(S.c.giochi||{})[id]&&!Object.keys(S.c.voti||{}).length?id:null};
/* anche a gioco finito, finché si è in quella scena: ognuno legge com'è andata e poi tocca «Avanti» */
C.vistaGioco=(S,pid)=>{const id=C.gioco(S)||(S&&S.c&&S.c.gioco?.fine&&S.c.gioco.fine!=='saltato'&&scenaGioco(S)===S.c.gioco.id?S.c.gioco.id:null);return id?GI.vista(S,id,presenti(S),pid):null};
function azioneGioco(S,p,a){
 const c=S.c,id=C.gioco(S);if(!id)return a.k==='batti'?'nulla':'Qui non c\'è niente da fare';
 const r=GI.agisci(S,id,{pid:p&&p.id,k:a.k,m:presenti(S),ora:Date.now(),rng:SQ.rng,posto:a.posto,leva:a.leva,v:a.v,da:a.da,scarto:a.scarto});
 if(r.errore)return r.errore;if(r.nulla)return 'nulla'; // niente è cambiato: chi ospita non rimanda la partita a tutti
 c.gioco=r.g;const G=GI.def(id);
 if(r.effetto&&p){applicaEffetti(S,r.effetto,p);_.log(S,G.sbaglio,'fail',p.nome)}
 if(!r.g.fine)return;
 c.giochi=c.giochi||{};c.giochi[id]=r.g.fine;const f=G.fine[r.g.fine];if(!f)return;
 const{titolo,testo,...eff}=f;c.gioco.res=applicaEffetti(S,{...eff,tutti:1},C.lettore(S));_.log(S,`${testo} ${c.gioco.res?'('+c.gioco.res+')':''}`,r.g.fine==='bene'?'crit':'fail','');
 if(!membri(S).length){_.sconfitta(S);c.fase='citta';c.scena=null}
}
function risolviScena(S){
 if(C.luogo(S))return chiudiLuogo(S);
 const c=S.c,sc=C.scena(S),opts=C.scelte(S,sc);if(!sc||!opts.length)return;
 const conta={},ero=eroe(S);for(const pid in c.voti){const v=c.voti[pid];conta[v]=(conta[v]||0)+(ero&&pid===ero.id?100:1)}
 let best=opts[0].i,max=-1;const lv=c.voti[C.lettore(S)?.id];
 opts.forEach(o=>{const n=conta[o.i]||0;if(n>max||(n===max&&o.i===lv)){best=o.i;max=n}});
 const o=opts.find(x=>x.i===best),voters=membri(S).filter(p=>c.voti[p.id]===best),pool=ero?[ero]:voters.length?voters:membri(S);
 if(IND&&/^c\d\d_/.test(sc.id)){const n=IND.segna(c.indole,o.t,opts.map(x=>x.t));if(n)c.indole=n}
 let ok=true,chi=ero||C.lettore(S),d=0,tot=0;
 let ab5=null,gruppo=null;
 if(o.prova){
  const p5=prova5e(o,sc,o.prova.gruppo?membri(S):pool,C.spunto(S));c.spunto=null;
  if(p5){gruppo=p5.gruppo||null;chi=p5.chi;d=p5.d;tot=p5.tot;ok=p5.ok;ab5=p5.abilita}
  else{const st=o.prova.stat;chi=pool.slice().sort((a,b)=>SQ.stat(b,st)-SQ.stat(a,st))[0];const b=SQ.stat(chi,st)+SQ.passiva(chi,'eventi')+(st==='MEN'?SQ.eco(chi.eco)[1]:0);d=_.d(20);tot=d+b;ok=d!==1&&(d===20||tot>=o.prova.cd)}
  _.flash(S,{k:'dado',d,tot,esito:ok?'RIUSCITO':'FALLITO',ok,chi:gruppo?`${gruppo.si} su ${gruppo.n} ce la fanno`:chi.nome,az:o.t})}
 let eff=(ok?o.ok:o.ko)||o.ok||{};
 if(eff.evitato){const L5=node?require('./scontro5e-live.js'):root.SQ_LIVE5E;eff={...eff,xp:(eff.xp||0)+L5.stimaXp(S,eff.evitato.scontro,eff.evitato.variante)}}
 if(eff.a&&S.pgs[eff.a])chi=S.pgs[eff.a];if(o.apre)chi=S.pgs[o.apre.id];const res=applicaEffetti(S,eff,chi);
 c.esito={scelta:o.t,ok,testo:C.testo(S,o.apre?eff.testo.replace(/\{eroe\}/g,o.apre.nome):eff.testo),res,chi:chi?.nome,prova:o.prova?{d,tot,cd:o.prova.cd,stat:o.prova.stat,abilita:ab5,...(gruppo?{gruppo}:{})}:null,vai:eff.vai||'continua',mostro:eff.mostro||null,scontro:Array.isArray(eff.scontro)?eff.scontro.slice():null,da:c.scena,alleato:eff.alleato||null,variante:eff.variante?{...eff.variante}:null};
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
  if(S.combat||S.combat5e)return null;
  if(S.fase==='stanza'&&S.stanza&&!S.stanza.risolta&&S.stanza.tipo==='riposo')return {tipo:'riposo'};
  if(S.fase==='mappa'||(S.fase==='stanza'&&S.stanza?.risolta))return {tipo:'strada'};
 }
 return null;
};
function tuttiVotato(S){const m=presenti(S),e=S.c.fase==='scena'?eroe(S):null;if(e&&!assente(S,e.id))return e.id in S.c.voti;return m.length&&m.every(p=>p.id in S.c.voti)}
function risolvi(S){
 const v=C.votazione(S);if(!v)return;
 if(v.tipo==='scena')return risolviScena(S);
 if(v.tipo==='strada')return risolviStrada(S);
 if(v.tipo==='riposo')return risolviRiposo(S);
}

/* ---------- unico ingresso: azioni dei giocatori + ticchettio dell'host ---------- */
const TEMPO_VOTO=45000,TEMPO_TURNO=90000;C.TEMPO_VOTO=TEMPO_VOTO;
C.applica=(S,a,ctx)=>{
 if(!S.c)return SQ.applica(S,a,ctx);
 const c=S.c,p=a.pid?S.pgs[a.pid]:null,mio=p&&p.owner===ctx.dev;
 const r=(()=>{switch(a.type){
 /* nella stessa stanza bastano i suoni di un telefono: on = questo, altrimenti di nuovo tutti */
 case 'indagaCrepa':
 case 'condividiCrepa':{
  if(!ctx.dev||!mio||!membri(S).includes(p))return 'Personaggio non disponibile';
  if(a.type==='indagaCrepa'){
   if(!C.puoIndagareCrepa(S))return 'La crepa non è accessibile';
   c.crepa={condivise:[]};
   _.log(S,'Le scale di Haldrim • Un nuovo indizio nel diario.','mst','');
  }else{
   if(!C.indizioCrepa(S,p)?.personale)return 'Nessuna nuova osservazione';
   c.crepa.condivise.push(p.background);
   _.log(S,'Condivide una lettura della crepa nel diario.','',p.nome);
  }
  return;
 }
 case 'altoparlante':{if(!ctx.dev)return 'Telefono sconosciuto';S.altoparlante=a.on?ctx.dev:null;return}
 /* da = la scena in cui si è toccata la scelta: in tanti, un tocco arrivato tardi non deve valere per la scena dopo */
 case 'voto':{if(!mio||p.stato!=='ok'||!S.membri.includes(p.id))return 'Non puoi votare';if(a.da&&(a.da!==c.scena||c.esito))return 'Gli altri hanno già scelto';const v=C.votazione(S);if(!v||!['scena','strada','riposo'].includes(v.tipo))return 'Niente da votare';
  if(v.tipo==='scena'&&!C.scelte(S,C.scena(S)).some(o=>o.i===a.v))return 'Scelta non valida';
  if(v.tipo==='strada'&&!SQ.raggiungibili(S).includes(a.v))return 'Strada non valida';
  if(v.tipo==='riposo'&&![0,1].includes(a.v))return 'Scelta non valida';
  c.voti[p.id]=a.v;if(!c.votoT)c.votoT=Date.now();if(tuttiVotato(S))return risolvi(S);return}
 case 'gioco':{if(a.k==='batti')return azioneGioco(S,null,a);if(!mio||p.stato!=='ok')return 'Non puoi farlo adesso';return azioneGioco(S,p,a)}
 case 'luogo':{if(!mio||p.stato!=='ok')return 'Non puoi farlo adesso';return azioneLuogo(S,p,a)}
 /* storia: un eroe cammina fino a un punto del luogo (js/teatro.js). Vale solo finché si resta in quella scena */
 case 'passo':{if(!mio||['morto','caduto'].includes(p.stato))return 'Non puoi farlo adesso';if(c.fase!=='scena'||!c.scena||S.combat||S.combat5e)return 'Non siete in una scena';
  const q=[a.x,a.y].map(n=>typeof n==='number'&&isFinite(n)?Math.round(Math.max(-20,Math.min(140,n))*10)/10:null);if(q.includes(null))return 'Punto non valido';
  if(!c.passi||c.passi.scena!==c.scena)c.passi={scena:c.scena,p:{}};c.passi.p[p.id]=q;return}
 /* due persone premono «avanti» insieme: la seconda trova già fatto, e non è un errore */
 case 'avanti':{if(!mio||!S.membri.includes(p.id))return 'Non tuo';if(a.da!=null&&a.da!==c.scena)return 'nulla';if(c.fase!=='scena'||!c.esito)return 'nulla';const e=c.esito;
  if(Array.isArray(e.scontro)&&e.scontro.length){c.ritorno={cap:c.cap,scontro:e.scontro.map(String),variante:e.variante||null,vai:e.vai,volte:0,da:e.da||null,alleato:e.alleato||null};return avviaScontro(S)}
  if(e.mostro){c.dopo=e.vai;c.esito=null;c.scena=null;c.fase='gioco';const pool=Object.keys(SQ.D.MOSTRI).filter(k=>SQ.D.MOSTRI[k].s===S.strato&&!SQ.D.MOSTRI[k].elite);_.iniziaCombattimento(S,[[SQ.D.MOSTRI[e.mostro]?e.mostro:_.pick(pool)]],'evento');variante(S);return}
  return vaiA(S,e.vai)}
 case 'compra5e':{if(!mio)return 'Non tuo';if(c.fase!=='citta'||S.combat5e)return 'Si compra in città o al campo';if(!p.v5e)return 'Solo per i personaggi 5e';
  const campo=C.cap(S,c.cap)?.sosta==='campo',opz={campo,speciali:C.specialiInVendita(S)},v=MC5().catalogo(p,opz).find(x=>x.k===a.k),e=MC5().compra(p,a.k,opz);if(e)return e;
  if(v.tipo==='speciale'){S.c.armi=S.c.armi||{viste:{},cap:{}};S.c.armi.viste[v.id]=1}_.log(S,`compra ${v?v.nome:'equipaggiamento'}.`,'',p.nome);return}
 case 'impugna5e':{if(!mio)return 'Non tuo';if(S.combat5e)return 'Nello scontro si cambia arma dai comandi';const e=MC5().tieni(p,a.id);return e||undefined}
 case 'vendi5e':{if(!mio)return 'Non tuo';if(c.fase!=='citta'||S.combat5e)return 'Si vende in città o al campo';const e=MC5().vendi(p,a.k);if(e)return e;
  _.log(S,`vende ${D5().ARMI[a.k.slice(5)].nome}: ${MC5().valore(a.k)} lumite.`,'',p.nome);return}
 case 'notte':{
  if(!mio)return 'Non tuo';
  const CA=node?require('./campo5e.js'):root.SQ_CAMPO5E;
  if((a.cap!=null||CA.richiedeCapitolo(a.id))&&a.cap!==c.cap)return 'Sosta conclusa';
  const r=CA.scegli(S,p,a.id);if(r.errore)return r.errore;if(SQ.sanSync)membri(S).forEach(SQ.sanSync);_.log(S,r.testo,'',p.nome);return}
 case 'medaglia':{if(!mio)return 'Non tuo';if(S.combat||S.combat5e)return 'Non durante uno scontro';const ME=node?require('./medaglioni5e.js'):root.SQ_MEDAGLIONI5E,e=ME.indossa(p,a.id??null);if(e)return e;_.log(S,a.id?`si mette al collo «${ME.TUTTI[a.id].n}».`:'si toglie il medaglione.','',p.nome);return}
 case 'racconta':{if(!mio||!CONF)return 'Non tuo';if(S.combat||S.combat5e&&!inCalma(S))return 'Non durante uno scontro';const e=CONF.racconta(S,p);if(e)return e;{const q=S.combat5e&&S.combat5e.scontro.creature[p.id];if(q&&Number.isFinite(q.san))q.san=Math.min(q.sanMax||100,q.san+CONF.SOLLIEVO)}SQ.sanSync&&SQ.sanSync(p);if(c.fase==='scena'&&!c.esito)c.spunto=c.scena;
  _.log(S,'racconta: «'+c.confidati[c.confidati.length-1].testo+'»','mst',p.nome);return}
 case 'identifica':case 'sciogli':{const RP=node?require('./dnd5e/reperti5e.js'):root.SQ_REPERTI5E,x=RP.DUBBI[a.item];if(!mio)return 'Non tuo';if(S.combat||S.combat5e&&!inCalma(S))return 'Non durante uno scontro';if(!x||!p.zaino.includes(a.item))return 'Non ce l\'hai';
  const noto=RP.capito(p,a.item);p.capiti=p.capiti||{};
  if(a.type==='sciogli'){const q=RP.costoTogliere(S.strato);if(noto!==1)return noto?'Il difetto non c\'è più':'Prima bisogna capire che cos\'ha';if((p.lumite||0)<q)return 'Non hai abbastanza lumite';p.lumite-=q;p.capiti[a.item]=2;_.log(S,`toglie il difetto da ${x.n}.`,'',p.nome);return}
  if(noto)return 'Lo conosci già';p.tentati=p.tentati||{};if(p.tentati[a.item]===c.cap)return 'Ci avete già provato in questo capitolo';
  const m=membri(S),vede=m.find(y=>(y.incantesimi||[]).includes('individuazione_magico')),chi=vede||m.filter(y=>y.v5e&&y.stats).sort((y,z)=>bonus5e(D5(),z,'arcano')-bonus5e(D5(),y,'arcano'))[0]||p;
  p.tentati[a.item]=c.cap;const d=_.d(20),tot=d+bonus5e(D5(),chi,'arcano'),cd=RP.cdCapire(S.strato);
  if(vede||tot>=cd){p.capiti[a.item]=1;_.log(S,`${vede?'sente la magia':`Arcano ${tot} su ${cd}: capisce`} di ${x.n}. ${x.male}`,'crit',chi.nome)}
  else _.log(S,`gira tra le mani ${x.n} e non capisce che cosa non torna (Arcano ${tot} su ${cd}). Si riprova nel prossimo capitolo.`,'',chi.nome);return}
 case 'pronto':{if(!mio||p.stato==='morto')return 'Non tuo';if(c.fase!=='citta')return 'Siete già laggiù';c.pronti[p.id]=!c.pronti[p.id];if(tuttiPronti(S))return C.iniziaCapitolo(S);return}
 /* chi non torna stasera resta al campo: il suo personaggio non si perde e riprende il posto quando rientra */
 case 'congeda':{if(!membri(S).some(x=>x.owner===ctx.dev&&x.id!==a.pid))return 'Prima siediti al tavolo';if(!p||!S.membri.includes(p.id)||!C.congedabile(S,p.id))return 'Si può lasciare al campo solo chi non è collegato';
  S.membri=S.membri.filter(x=>x!==p.id);p.riposa=c.cap+1;delete c.pronti[p.id];delete c.voti[p.id];_.log(S,'resta al campo: riprende il posto quando torna.','',p.nome);if(c.fase==='citta'&&tuttiPronti(S)&&Object.keys(c.pronti).length)return C.iniziaCapitolo(S);return}
 case 'sollecita':{if(!membri(S).some(x=>x.owner===ctx.dev))return 'Prima siediti al tavolo';if(!p)return 'Chi?';if(S.sollecito&&Date.now()-S.sollecito.t<8000)return 'Aspetta un momento prima di richiamare';S.sollecito={a:p.id,da:membri(S).find(x=>x.owner===ctx.dev).nome,t:Date.now()};return}
 case 'tick':{if(ctx.dev!=='host')return 'No';
  if(S.assenti&&c.fase==='citta'&&Object.values(c.pronti||{}).some(Boolean)&&tuttiPronti(S))return C.iniziaCapitolo(S);
  if(S.assenti&&c.votoT&&tuttiVotato(S))return risolvi(S);
  if(c.votoT&&Date.now()-c.votoT>TEMPO_VOTO)return risolvi(S);
  if(S.combat5e){const r=SQ.tick5e(S,Date.now());if(r!=='nulla')return r}
  if(S.combat){const k=SQ.diTurno(S)+':'+S.combat.round+':'+S.combat.idx;if(c.turnoK!==k){c.turnoK=k;c.turnoT=Date.now();return}if(Date.now()-c.turnoT>TEMPO_TURNO){c.turnoK='';return SQ.applica(S,{type:'mossa',pid:SQ.diTurno(S),m:'difendi'},{dev:'cpu',master:true})}}
  return 'nulla'}
 case 'mossa':case 's5e':case 'usa':case 'indossa':case 'impugna':case 'riponi':case 'equip':case 'compra':case 'vendi':case 'tempio':case 'cicatrice':case 'unisci':case 'riprendi':case 'punto5e':case 'nodo':case 'dono':case 'nodi_via':case 'tempra':case 'strada':case 'crescita':case 'classi':case 'impara':case 'lascia':case 'punto':case 'versa':case 'costruisci':case 'potenzia':case 'resuscita':case 'onore':return SQ.applica(S,a,ctx);
 default:return 'Azione non disponibile';
 }})();
 // dopo un combattimento nato da una scena si riprende il copione; dopo una sconfitta si riprova lo scontro (c.ritorno)
 const prima=[c.fase,c.scena,c.cap,c.dopo].join('|');
 if(!S.combat&&!S.combat5e){
  if(c.onoreCaduta){c.fase='epilogo';c.scena=null;c.esito=null;c.dopo=null;c.ritorno=null;c.voti={}} // Onore: la disfatta chiude, il copione non riprende
  else if(S.fase==='citta'&&c.fase!=='citta'&&c.fase!=='epilogo'){c.fase='citta';c.scena=null;c.esito=null;c.dopo=null;c.voti={}}
  else if(c.dopo){const d=c.dopo,vinto=S.flash?.k==='vittoria'?S.flash:null,stanze=(c.ritorno?.variante||{}).tipo==='esplora',capo=vinto&&donoDi(S),arma=vinto&&(!eCapo(S)||stanze&&capo)?ritrovamento(S):null,dono=capo||arma;c.dopo=null;c.ritorno=null;if(dono&&(d!=='continua'||!c.ripresa))c.ripresa=d; /* un evento prima del capitolo ha già lì l'apertura: non si perde */
   if(capo&&arma)c.inCoda=arma; /* un luogo a stanze racconta anche lo scontro di prima del capo: l'arma che si trovava lì viene subito dopo il reperto */
   vaiA(S,dono||d);
   if(vinto&&S.flash&&S.flash!==vinto)S.flash.vinto=vinto.sub} // il titolo della scena dopo non cancella la vittoria
  else if(c.fase==='gioco'&&S.stanza?.risolta)dopoStanza(S);
 }
 /* 'nulla' vuol dire che gli altri telefoni non hanno niente da sapere: non vale se qui sopra il copione è andato avanti */
 return r==='nulla'&&prima!==[c.fase,c.scena,c.cap,c.dopo].join('|')?null:r||null;
};
C._bonusProva=(p,ab)=>bonus5e(D5(),p,ab,null);
C.finaliDisponibili=S=>C.FINALI.filter(f=>C.requisito(S,f.req));
if(node)module.exports=C;else root.SQ_C=C;
})(this);
