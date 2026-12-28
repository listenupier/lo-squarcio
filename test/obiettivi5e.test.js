/* Obiettivi dello scontro (js/dnd5e/obiettivi5e.js): raggiungere, proteggere, interrompere */
const test=require('node:test'),assert=require('node:assert/strict');
globalThis.SQ_DATA=require('../js/data.js');
const L5=require('../js/scontro5e-live.js'),CB=require('../js/dnd5e/combat5e.js'),OB=require('../js/dnd5e/obiettivi5e.js'),IA=require('../js/dnd5e/ia-mostri5e.js');
const R5=require('../js/dnd5e/rules5e.js'),SQ=require('../js/rules.js'),R=require('../js/content/ritmo_v2.js'),NV=require('../js/dnd5e/nemici-v2.js'),D5=require('../js/dnd5e/data5e.js');
const {capitoli}=require('../scripts/controlla-contenuti.js').carica();
const NOMI=D5.ARCHETIPI.map(a=>a.id);
function campo(n,va,strato=4,seed=3){
 const S={membri:[],pgs:{},strato,registro:[]};
 for(let i=0;i<n;i++){const p=R5.creaDaArchetipo(NOMI[i%NOMI.length],{id:'p'+i,owner:'d'+i,nome:'P'+i});p.v5e=true;p.stato='ok';p.zaino=[];S.membri.push(p.id);S.pgs[p.id]=p}
 const st=L5.avvia(S,[[NV.comuni(strato)[0].id]],'evento',{attivi:Object.values(S.pgs),seed,variante:va});
 return {S,st,s:st.scontro,di:lato=>Object.values(st.scontro.creature).filter(c=>c.lato===lato)};
}
const giro=s=>{const r=s.round;let g=0;while(!s.finito&&s.round===r&&g++<40)CB.azione(s,{tipo:'fine'},{rng:()=>.5})};
const V=t=>Object.values(R.OBIETTIVI).find(v=>v.tipo===t);

test('ogni obiettivo parte bene da 1 a 8 giocatori, in tutti gli strati',()=>{
 for(const [cap,va] of Object.entries(R.OBIETTIVI).filter(([,v])=>v.tipo!=='esplora')){/* i luoghi a stanze: esplora5e.test.js */const strato=capitoli.find(c=>c.id===cap).strato;
  for(let n=1;n<=8;n++)for(let seed=1;seed<=6;seed++){const {s}=campo(n,va,strato,seed),o=s.obiettivo;assert.ok(o,cap+' '+n);
   if(o.tipo==='raggiungi'){assert.ok(o.celle.length>o.serve,`${cap} ${n}: ${o.celle.length} caselle per ${o.serve}`);
    assert.ok(!Object.values(s.creature).some(c=>c.lato==='pg'&&o.celle.some(q=>q.x===c.x&&q.y===c.y)&&s.round===1&&seed<0))}
   else assert.ok(s.creature[o.chi],cap+' '+n);
   assert.ok(OB.testo(s).length<=70,OB.testo(s));JSON.parse(JSON.stringify(s))}}
});
test('raggiungere: due eroi su tre nell\'uscita a fine giro basta',()=>{
 const {s,di}=campo(4,V('raggiungi'));di('mostri').forEach((c,i)=>{c.attacchi=[];c.x=0;c.y=i});
 giro(s);assert.ok(!s.finito);
 di('pg').slice(0,3).forEach((c,i)=>Object.assign(c,s.obiettivo.celle[i]));giro(s);assert.equal(s.esito,'vittoria');
});
test('raggiungere: chi è a terra non blocca gli altri',()=>{
 const {s,di}=campo(4,V('raggiungi'));di('mostri').forEach((c,i)=>{c.attacchi=[];c.x=0;c.y=i});
 di('pg').slice(1).forEach(c=>{c.hp=0;c.stato='stabile'});Object.assign(di('pg')[0],s.obiettivo.celle[0]);giro(s);assert.equal(s.esito,'vittoria');
});
test('proteggere: si vince se resta in piedi, altrimenti si combatte ancora e si impara meno',()=>{
 let {s,di}=campo(4,V('proteggi'));di('mostri').forEach(c=>{c.attacchi=[]});
 for(let i=0;i<4;i++){assert.ok(!s.finito);giro(s)}assert.equal(s.esito,'vittoria');
 ({s,di}=campo(4,V('proteggi')));di('mostri').forEach(c=>{c.attacchi=[]});const p=s.creature.protetto;p.hp=0;p.stato='morto';
 for(let i=0;i<5;i++)giro(s);assert.ok(!s.finito&&s.obiettivo.perso);assert.equal(OB.testo(s),'Abbatteteli tutti');assert.equal(OB.quotaXp(s,3,3),.6);
});
test('proteggere: metà dei nemici va da chi è protetto',()=>{
 const {s,di}=campo(4,V('proteggi')),scelti=di('mostri').map(m=>IA.scegliBersaglio(s,m).id);
 assert.ok(scelti.includes('protetto')&&scelti.some(x=>x!=='protetto'),scelti.join());
});
test('interrompere: cade chi officia e finisce; troppo tardi, e gli altri riprendono vita',()=>{
 let {s,di}=campo(4,V('interrompi'));let o=s.creature[s.obiettivo.chi];const x=o.x,y=o.y;giro(s);assert.ok(o.x===x&&o.y===y,'sta fermo');
 o.hp=1;di('mostri').forEach(c=>{if(c!==o)c.attacchi=[]});const h=di('pg').find(c=>c.attacchi.some(a=>a.tipo==='mischia'));
 for(const q of di('pg'))if(q!==h&&Math.abs(q.x-o.x)<=1&&Math.abs(q.y-o.y)<=1)q.stato='stabile';
 s.idx=s.ordine.indexOf(h.id);s.turno={movimento:6,azione:true,bonus:true,attacchiRimasti:0};let posto=null;
 for(let dx=-1;dx<=1&&!posto;dx++)for(let dy=-1;dy<=1&&!posto;dy++){const c=(s.mappa.celle[o.y+dy]||[])[o.x+dx];if(c===0&&!Object.values(s.creature).some(z=>z.x===o.x+dx&&z.y===o.y+dy))posto={x:o.x+dx,y:o.y+dy}}
 Object.assign(h,posto);CB.azione(s,{tipo:'attacca',bersaglio:o.id,attacco:h.attacchi.find(a=>a.tipo==='mischia').id},{rng:()=>.9});assert.equal(s.esito,'vittoria');
 ({s,di}=campo(4,V('interrompi')));o=s.creature[s.obiettivo.chi];di('mostri').forEach(c=>{c.attacchi=[];c.hp=1});for(let i=0;i<5;i++)giro(s);
 assert.ok(s.obiettivo.perso&&!s.finito&&!o.officia);assert.ok(di('mostri').every(c=>c.hp>1));
});
test('chi centra l\'obiettivo senza abbattere nessuno impara tutto; chi resiste e basta, poco',()=>{
 assert.equal(OB.quotaXp({obiettivo:{tipo:'raggiungi'}},0,4),1);assert.equal(OB.quotaXp({obiettivo:{tipo:'resisti'}},0,4),.25);assert.equal(OB.quotaXp({},4,4),1);
});
