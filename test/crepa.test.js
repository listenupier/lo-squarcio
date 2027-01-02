const test=require('node:test'),a=require('node:assert/strict')
globalThis.SQ_DATA=require('../js/data')
const C=require('../js/campagna')
const V=require('../js/content/vault_v2_storia').SQ_VAULT_V2
const storia=require('../js/content/campagna_v2').adatta(V,require('../js/dnd5e/nemici-v2'))
C.carica({SQ_STORIA1:storia})
function tavolo(n=1){
 const s=C.nuova('Haldrim')
 s.fase='mappa'
 Object.assign(s.c,{scena:'c01_scale',fase:'scena',segni:{c01_uomo_senza_ombra:1},esito:{ok:true,da:'c01_scale',vai:'c01_cantine'}})
 s.membri=Array.from({length:n},(_,i)=>'p'+i)
 for(const id of s.membri)s.pgs[id]={nome:id,id,owner:id,stato:'ok',background:'archivista',v5e:true}
 return s
}
const agisci=(s,type,pid='p0',dev=pid)=>C.applica(s,{type,pid},{dev})
test('la crepa è facoltativa, non cambia la ricompensa o la destinazione',()=>{
 const s=tavolo()
 a.equal(agisci(s,'indagaCrepa'),null)
 a.ok(agisci(s,'indagaCrepa'))
 const t=JSON.parse(JSON.stringify(s))
 a.ok(C.indizioCrepa(t,t.pgs.p0).personale)
 a.equal(agisci(t,'avanti'),null)
 a.equal(t.c.scena,'c01_cantine')
 a.ok(agisci(t,'indagaCrepa'))
 t.c.scena='c24_maschera'
 a.match(C.scena(t).testo,/polvere.*risale/s)
 a.match(C.scena(t).testo,/uomo senza ombra/)
 const v=tavolo();v.c.scena='c24_maschera'
 a.match(C.scena(v).testo,/uomo senza ombra/)
 a.doesNotMatch(C.scena(v).testo,/polvere.*risale/s)
})
test('sei origini, cinque partecipanti, doppioni, nessuna condivisione forzata',()=>{
 const s=tavolo(5)
 a.ok(agisci(s,'indagaCrepa','p1','p0'))
 a.ok(agisci(s,'condividiCrepa'))
 a.equal(agisci(s,'indagaCrepa','p2'),null)
 const note=require('../js/dnd5e/data5e').BACKGROUND.map(b=>C.indizioCrepa(s,{background:b.id}).personale)
 a.equal(new Set(note.filter(Boolean)).size,6)
 a.equal(C.indizioCrepa(s,null).pubbliche.length,0)
 a.ok(agisci(s,'condividiCrepa','p2','p1'))
 a.equal(agisci(s,'condividiCrepa','p2'),null)
 a.ok(agisci(s,'condividiCrepa','p3'))
 a.equal(C.indizioCrepa(s,null).pubbliche.length,1)
})
test('fallimento, scena diversa e lettore esterno non autorizzano la scoperta',()=>{
 for(const patch of [{segni:{}},{esito:null},{fase:'citta'},{scena:'c01_cassa'}]){
  const s=tavolo();Object.assign(s.c,patch)
  a.ok(agisci(s,'indagaCrepa'));a.ok(!s.c.crepa)
 }
})
