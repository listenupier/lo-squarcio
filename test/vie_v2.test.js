/* Vie d'uscita (js/content/vie_v2.js) e prove di gruppo (js/campagna.js) */
const test=require('node:test'),assert=require('node:assert/strict');
const {carica}=require('../scripts/controlla-contenuti.js');
const {scene}=carica(),A={scene};
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),D=require('../js/dnd5e/data5e.js'),NV=require('../js/dnd5e/nemici-v2.js'),V=require('../js/content/vie_v2.js'),X=require('../js/content/esplora_v2.js');
const di=id=>A.scene.find(s=>s.id===id);
function tavolo(id,n=4){const S=C.nuova('Vie');['muro','corda','ombra','scintilla'].slice(0,n).forEach((a,i)=>{const p=R5.creaDaArchetipo(a,{id:'p'+i,owner:'d'+i,nome:'P'+i});p.v5e=true;p.genere='m';p.gilda='cavatore';p.lumite=100;p.zaino=[];C.applica(S,{type:'unisci',pg:p},{dev:'d'+i})});
 const k=C.CAP.findIndex(c=>c.id===di(id).cap);S.c.cap=k;S.strato=C.CAP[k].strato;S.c.fase='scena';S.c.scena=id;S.c.esito=null;S.fase='mappa';Object.values(S.pgs).forEach(p=>{p.lumite=100});return S}
/* ogni tiro del d20 esce dalla lista */
const conDadi=(lista,f)=>{const v=SQ.rng;let i=0;SQ.rng=()=>(lista[i++%lista.length]-.5)/20;try{return f()}finally{SQ.rng=v}};
const vota=(S,i)=>Object.values(S.pgs).forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:i},{dev:p.owner}));

test('ogni capitolo tranne l\'ultimo ha una sola via, mai davanti a un capo',()=>{
 for(const c of C.CAP){const con=A.scene.filter(s=>s.cap===c.id&&s.scelte.some(o=>o.via));assert.equal(con.length,c.id==='c24'?0:1,c.id);
  for(const s of con){const o=s.scelte.filter(x=>x.via);assert.equal(o.length,1);const e=o[0];
   if((e.ko.scontro&&e.ko.variante||{}).tipo==='esplora'){ // un luogo a stanze non si salta: chi riesce ci entra in vantaggio
    assert.ok(!e.ok.evitato,s.id);assert.deepEqual(e.ok.scontro,e.ko.scontro);assert.equal(e.ok.variante.luogo,e.ko.variante.luogo);
    assert.ok(C.SEGNI[e.ok.segno]&&!e.ko.segno,s.id);assert.ok(X.LUOGHI[e.ok.variante.luogo].sapute.some(q=>q.segno===e.ok.segno&&q.indizi>0),s.id);
    assert.ok(C.prezzo(e));assert.equal(e.ok.vai,e.ko.vai);continue}
   assert.ok(!e.ok.scontro&&e.ko.scontro.length,s.id);assert.ok(e.ko.scontro.every(n=>!['capo','boss'].includes(NV.scheda(n).ruolo)),s.id);
   assert.deepEqual(e.ok.evitato.scontro,e.ko.scontro);assert.ok(D.ABILITA[e.prova.abilita]&&e.prova.gruppo,s.id);assert.ok(C.prezzo(e),s.id+' ha un prezzo');
   assert.ok(e.ok.vai===e.ko.vai&&di(e.ok.vai),s.id);assert.ok(e.t.split(/\s+/).length<=10,e.t);assert.ok(!/[—→]/.test(e.t+e.ok.testo+e.ko.testo))}}
 assert.equal(V.VIE.length,23);
});
test('prova di gruppo: ne basta la metà, e chi riesce non combatte ma paga',()=>{
 const S=tavolo('c01_scale'),i=di('c01_scale').scelte.findIndex(o=>o.via),xp=S.pgs.p0.xp;
 conDadi([20,20,2,2],()=>vota(S,i));
 assert.ok(S.c.esito.ok);assert.deepEqual(S.c.esito.prova.gruppo,{si:2,n:4,serve:2});assert.equal(S.c.esito.scontro,null);
 Object.values(S.pgs).forEach(p=>assert.equal(p.lumite,92));assert.ok(S.pgs.p0.xp>xp,'si impara qualcosa');
 C.applica(S,{type:'avanti',pid:'p0'},{dev:'d0'});assert.ok(!S.combat5e);assert.equal(S.c.scena,'c01_cantine');
});
test('se non basta si combatte, senza pagare',()=>{
 const S=tavolo('c01_scale'),i=di('c01_scale').scelte.findIndex(o=>o.via);
 conDadi([20,2,2,2],()=>vota(S,i));
 assert.ok(!S.c.esito.ok);assert.equal(S.pgs.p0.lumite,100);assert.ok(S.c.esito.scontro.length);
 C.applica(S,{type:'avanti',pid:'p0'},{dev:'d0'});assert.ok(S.combat5e);
});
test('la probabilità mostrata è quella vera, da 1 a 4 eroi',()=>{
 for(const n of [1,2,3,4]){const S=tavolo('c05_tazza',n),o=C.scelte(S,C.scena(S)).find(x=>x.via),p=C.probabilita(S,o,'p0');let ok=0;const N=3000;let seme=7;const v=SQ.rng;SQ.rng=()=>{seme=(seme*16807)%2147483647;return(seme-1)/2147483646};
  try{for(let k=0;k<N;k++){const T=JSON.parse(JSON.stringify(S));vota(T,o.i);ok+=T.c.esito.ok}}finally{SQ.rng=v}
  assert.ok(Math.abs(100*ok/N-p)<4,`${n} eroi: detto ${p}, uscito ${100*ok/N}`)}
});
test('il prezzo in Vita lascia tutti in piedi',()=>{
 const S=tavolo('c23_trono'),i=di('c23_trono').scelte.findIndex(o=>o.via);Object.values(S.pgs).forEach(p=>{p.xp=355000;p.livello=20;p.hp=3});
 conDadi([20],()=>vota(S,i));Object.values(S.pgs).forEach(p=>{assert.equal(p.hp,1);assert.equal(p.stato,'ok')});
});

test('ogni prova ha un segno che la schermata conosce: senza, la scena non si disegna e la partita si ferma',()=>{
 for(const s of A.scene)for(const o of s.scelte||[])if(o.prova)assert.ok(['FOR','AGI','MEN'].includes(o.prova.stat),`${s.id}: ${o.t} (${o.prova.stat})`);
});

test('capitolo 2: fingersi sacchi non salta le stanze, ci si entra con due indizi in più',()=>{
 const i=di('c02_ferri').scelte.findIndex(o=>o.via),indizi=dado=>{const S=tavolo('c02_ferri');conDadi([dado],()=>vota(S,i));C.applica(S,{type:'avanti',pid:'p0'},{dev:'d0'});assert.equal(S.combat5e.scontro.esplora.luogo,'cantina_ferri');return S.combat5e.scontro.esplora.indizi};
 assert.equal(indizi(20)-indizi(2),2);
});
