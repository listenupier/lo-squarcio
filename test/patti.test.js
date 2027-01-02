const test=require('node:test'),a=require('node:assert/strict')
globalThis.SQ_DATA=require('../js/data')
const C=require('../js/campagna'),CA=require('../js/campo5e'),R=require('../js/dnd5e/rules5e')
C.carica({})
function campo(d=0){
 const s=C.nuova('Patti')
 s.membri=['a','b'];s.c.cap=1;s.c.viaHaldrim='alto'
 for(const id of s.membri)s.pgs[id]=Object.assign(R.creaDaArchetipo('muro',{id,owner:id,nome:id}),{v5e:true,stato:'ok',debitoFondo:d,san:30,sanMax:50,scaglie:1})
 return s
}
const usa=(s,id='patto',dev='a',cap=s.c.cap)=>C.applica(s,{type:'notte',pid:'a',id,cap},{dev})
test('un patto personale ha costo crescente, annunciato, applicato una sola volta',()=>{
 const s=campo(20),p=s.pgs.a
 a.equal(CA.offerta(s,p).costo,14)
 a.ok(usa(s,'patto','b'));a.ok(usa(s,'patto','a',0))
 a.equal(usa(s),null);a.ok(usa(s));a.ok(usa(s,'lama'))
 a.equal(p.debitoFondo,34);a.equal(p.san,27);a.equal(s.pgs.b.san,30)
 const copia=JSON.parse(JSON.stringify(p)),c={id:'a',condizioni:[]}
 CA.entra(copia,c);a.equal(c.hpTemp,8);a.equal(c.sveglio,10)
 const altro={};CA.entra(copia,altro);a.deepEqual(altro,{})
})
test('purificazione costa una scaglia e una notte, debito e Sanità rispettano i limiti',()=>{
 const s=campo(95),p=s.pgs.a
 a.ok(usa(s));a.equal(usa(s,'purifica'),null);a.equal(p.debitoFondo,87);a.equal(p.scaglie,0)
 s.c.cap++;a.ok(usa(s,'purifica'));a.ok(usa(s))
 p.debitoFondo=5;p.san=10;a.ok(usa(s));p.scaglie=1;a.equal(usa(s,'purifica'),null);a.equal(p.debitoFondo,0)
})
test('vecchio salvataggio, nessun patto in combattimento o per PG fuori tavolo',()=>{
 const s=campo(),p=s.pgs.a;delete p.debitoFondo;delete s.c.viaHaldrim
 a.equal(CA.offerta(s,p).costo,12)
 s.combat5e={};a.ok(usa(s));delete s.combat5e
 s.membri=['b'];a.ok(usa(s));a.equal(p.debitoFondo,undefined)
})
