'use strict'
const test=require('node:test'),a=require('node:assert/strict')
const E=require('../js/dnd5e/spedizione')
function passo(s,id){
 const prima=JSON.stringify(s)
 const t=E.scegli(s,id)
 a.equal(JSON.stringify(s),prima)
 a.deepEqual(E.riprendi(JSON.parse(JSON.stringify({run:t,note:['test']}))).run,t)
 return t
}
function lotta(luogo,via){
 return ['guerriero',via,'ladro','forgia','lume','rifiuta'].reduce(passo,E.parti(luogo))
}
test('il salvataggio storico resta valido, le note non concedono vantaggi',()=>{
 const s=E.nuova()
 a.deepEqual(E.parti('haldrim'),s)
 a.deepEqual(E.riprendi({run:s,note:['Dovren']}).run,s)
 a.equal(E.riprendi({run:{...s,luogo:'__proto__'},note:[]}),null)
 a.throws(()=>E.parti('ignoto'))
})
test('Dovren, blocco al secondo turno una volta sola',()=>{
 let s=lotta('vessarak','molo')
 a.throws(()=>E.scegli(s,'zeppa'))
 s=passo(s,'colpo')
 const t=passo(s,'zeppa')
 a.equal(t.vita,s.vita)
 a.equal(t.turno,2)
 a.equal(t.nemico,s.nemico-5)
 a.throws(()=>E.scegli({...t,turno:3},'zeppa'))
})
test('Sarvik, un passo fra le lame su due turni diversi',()=>{
 const s={...lotta('corvenne','filari'),classi:['guerriero','mago']}
 const t=passo(s,'passo')
 a.equal(t.vita,s.vita)
 a.equal(t.turno,1)
 a.throws(()=>E.scegli(t,'passo'))
 const u=passo(t,'colpo')
 a.equal(t.nemico-u.nemico,t.forza+1+5)
 a.equal(u.slancio,0)
})
for(const luogo of ['haldrim','vessarak','corvenne']){
 test(luogo+' · verifica tutte le preparazioni, percorsi e finali',()=>{
  let n=0,vittorie=0
  const vie=new Set()
  function visita(s){
   if(s.fase==='lotta'){
    n++
    while(s.fase==='lotta')s=passo(s,'colpo')
    a.ok(['vittoria','sconfitta'].includes(s.fase)&&s.turno<=6)
    if(s.fase==='vittoria'){vie.add(s.via);vittorie++}
    return
   }
   for(const o of E.opzioni(s))visita(passo(s,o.id))
  }
  visita(E.parti(luogo))
  a.equal(n,576);a.equal(vie.size,2);a.ok(vittorie<n)
  console.log(luogo,vittorie,'su',n,'solo colpi')
 })
}

test('il Ladro conserva il bonus fino al primo attacco anche dopo lo scarto',()=>{
 const s=lotta('corvenne','filari')
 const t=passo(s,'passo')
 const u=passo(t,'colpo')
 a.equal(t.nemico-u.nemico,t.forza+1+5+5)
 a.equal(u.attaccato,true)
})
