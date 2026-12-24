'use strict';
const test=require('node:test'),assert=require('node:assert');
const P=require('../js/content/prove_v2.js'),B=require('../js/dnd5e/bridge.js'),D=require('../js/dnd5e/data5e.js'),V2=require('../js/content/campagna_v2.js'),NV=require('../js/dnd5e/nemici-v2.js');
const vm=require('vm'),fs=require('fs');const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/../js/content/vault_v2_storia.js','utf8'),ctx);
const A=V2.adatta(ctx.SQ_VAULT_V2,NV);
test('ogni prova della campagna dice quale abilità chiede, e il ponte la rispetta',()=>{
 let n=0;for(const s of A.scene)for(const o of s.scelte||[])if(o.prova){n++;
  assert.ok(D.ABILITA[o.prova.abilita],s.id+' '+o.t);
  const m=B.mappaProvaLegacy(o.prova,o.t+' '+s.testo);assert.equal(m.abilita,o.prova.abilita);assert.equal(m.stat5e,D.ABILITA[o.prova.abilita].stat)}
 assert.ok(n>100,'prove: '+n);
});
test('le abilità hanno senso con il titolo della scelta',()=>{
 for(const [t,st,a] of [['Provate a parlare con la guardia','AGI','persuasione'],['Attraversate la cantina senza un rumore','AGI','furtivita'],['Leggete il registro dell\'interrogatorio','MEN','indagare'],['Chiedete come si chiama','MEN','persuasione'],['Attaccatelo','FOR','atletica']])assert.equal(P.abilitaDi(t,st),a,t);
});
test('le eccezioni combaciano con scelte che esistono davvero',()=>{
 const T=new Set(A.scene.flatMap(s=>(s.scelte||[]).map(o=>o.t)));for(const t in P.ECCEZIONI)assert.ok(T.has(t),t);
});
test('le prove usano tutte le abilità: Persuasione sotto un quinto, nessuna meno di cinque volte, una prova di gruppo a capitolo',()=>{
 const {scene,capitoli}=require('../scripts/controlla-contenuti.js').carica(),conto={};let tot=0;const gruppo=new Set();
 for(const s of Object.values(scene))for(const o of s.scelte||[])if(o.prova){tot++;assert.ok(D.ABILITA[o.prova.abilita],s.id+' '+o.t);conto[o.prova.abilita]=(conto[o.prova.abilita]||0)+1;if(o.prova.gruppo)gruppo.add(s.cap)}
 assert.ok(conto.persuasione<tot/5,'persuasione '+conto.persuasione+' su '+tot);
 for(const a in D.ABILITA)assert.ok((conto[a]||0)>=5,a+' '+(conto[a]||0));
 for(const c of capitoli)assert.ok([...gruppo].some(g=>g===c.id||g===c.n||g===c.num),JSON.stringify(c.id||c.n));
});
test('le riscritture combaciano con scelte che esistono davvero',()=>{
 const T=new Set(A.scene.flatMap(s=>(s.scelte||[]).map(o=>o.t)));for(const [t,[nuovo]] of Object.entries(P.RISCRITTE)){assert.ok(T.has(nuovo),nuovo);if(nuovo!==t)assert.ok(!T.has(t),t)}
});
