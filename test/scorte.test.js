const test = require('node:test');
const R5 = require("../js/dnd5e/rules5e.js");
const assert = require("node:assert/strict");
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js'), C = require('../js/campagna.js');

const eroe = (arc = 'muro', extra = {}) => Object.assign(R5.creaDaArchetipo(arc, { id: 'p0', owner: 'd0', nome: 'Borin' }), { v5e: true, owner: 'd0', genere: 'm', gilda: 'cavatore', lumite: 500, zaino: [] }, extra);
const campo=require('../js/campo5e.js');
function tavolo(n){
 C.carica({SQ_STORIA1:{capitoli:[{id:'c01',strato:0,titolo:'Prova',apertura:'s1',stanze:0,chiave:[]}],scene:[{id:'s1',titolo:'Prova',testo:'x',scelte:[{t:'Via',ok:{testo:'ok'}}]}]}});
 const S=C.nuova('Scorte');
 for(let i=0;i<n;i++){
  const id='p'+i,owner='d'+i;
  assert.ok(!C.applica(S,{type:'unisci',pg:eroe('muro',{id,owner,nome:'Eroe '+i})},{dev:owner}));
  Object.assign(S.pgs[id],{lumite:150,zaino:[],hp:2,hpMax:12,san:31,sanMax:40,stato:'ok'});
 }
 return S;
}
const fai=(S,type,item,dev='d0')=>C.applica(S,{type,item,pid:'p0'},{dev});
for(const n of [1,3,5])test('Scorte in campagna con gruppo da '+n+', salvataggio e uso',()=>{
 let S=tavolo(n);
 assert.match(fai(S,'compra','rosario_sale'),/fama/);
 assert.match(fai(S,'compra','impacco_scolo','altro'),/Non tuo/);
 S.fama=10;
 for(const id of ['impacco_scolo','sigillo_cera','razione_minatori','rosario_sale']){
  assert.ok(!fai(S,'compra',id),id);
  S=JSON.parse(JSON.stringify(S));
  assert.match(fai(S,'usa',id,'altro'),/Non tuo/);
  assert.ok(!fai(S,'usa',id),id);
  assert.ok(fai(S,'usa',id));
 }
 const p=S.pgs.p0;
 assert.equal(p.lumite,30);assert.deepEqual(p.zaino,[]);
 assert.equal(p.hp,10);
 for(const x of Object.values(S.pgs)){assert.equal(x.san,35);if(x!==p)assert.equal(x.hp,5)}
 const c={};campo.entra(p,c);assert.equal(c.hpTemp,6);
 const d={};campo.entra(p,d);assert.equal(d.hpTemp,undefined);
});
test('Niente sprechi, protezione migliore preservata, feriti esclusi se fuori',()=>{
 const S=tavolo(3),p=S.pgs.p0;
 p.zaino=['sigillo_cera','razione_minatori'];p.scorza=8;p.hp=p.hpMax;
 S.pgs.p1.stato='morto';S.pgs.p2.stato='terra';
 for(const id of p.zaino)assert.match(fai(S,'usa',id),/beneficio/);
 assert.equal(p.zaino.length,2);assert.equal(p.scorza,8);
 S.pgs.p1.stato='ok';S.pgs.p1.hp=11;
 assert.ok(!fai(S,'usa','razione_minatori'));assert.equal(S.pgs.p1.hp,12);assert.equal(S.pgs.p2.hp,2);
});
