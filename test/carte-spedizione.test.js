'use strict'
const test=require('node:test'),a=require('node:assert/strict'),E=require('../js/dnd5e/spedizione')
const banco=(l,v)=>['guerriero',v,'mago'].reduce(E.scegli,E.parti(l))
const lotta=(s,k)=>['lume','rifiuta'].reduce(E.scegli,E.incidi(s,k))
const vie={haldrim:['ganci','scolo'],vessarak:['funi','molo'],corvenne:['scala','filari']}
test('Una sola carta al posto della ricetta, recupero e Codice neutrale',()=>{
 const ids=new Set()
 for(const [l,vs] of Object.entries(vie))for(const v of vs){
  const s=banco(l,v)
  a.equal(E.mazzo(s).length,3)
  for(const {id,nome} of E.mazzo(s)){
   ids.add(id)
   const t=E.incidi(s,id)
   a.equal(t.lumite,0);a.equal(t.fase,'alleato');a.equal(s.lumite,1)
   a.throws(()=>E.incidi(t,id));a.throws(()=>E.scegli(t,'forgia'))
   a.ok(t.codice.includes(nome))
   a.deepEqual(E.riprendi(JSON.parse(JSON.stringify({run:t,note:[]}))).run,t)
   a.deepEqual(E.riprendi({run:s,note:[nome]}).run,s)
   let r=lotta(s,id)
   while(r.fase==='lotta')r=E.scegli(r,'colpo')
   a.ok(r.turno<=6);a.equal(E.punti(r)>0,r.fase==='vittoria')
  }
 }
 a.equal(ids.size,13)
 const s=banco('haldrim','ganci')
 for(const id of ['__proto__','sale','assente']){a.throws(()=>E.incidi(s,id));a.equal(E.riprendi({run:{...s,carta:id},note:[]}),null)}
 a.equal(E.riprendi({run:{...E.incidi(s,'doppio'),carta:'sale'},note:[]}),null)
})
test('Il doppio vale solo alla vittoria e il prezzo si paga una volta',()=>{
 const s=banco('haldrim','scolo')
 let t=lotta(s,'doppio')
 a.equal(t.vita,s.vita-4);a.equal(t.max,s.max-4);a.equal(E.punti(t),0)
 while(t.fase==='lotta')t=E.scegli(t,t.cariche?'magia':'colpo')
 a.equal(t.fase,'vittoria');a.equal(E.punti(t),2*E.punti({...t,carta:undefined}))
 a.equal(E.punti({...t,fase:'sconfitta'}),0)
})

test('Effetti delle dodici carte locali e anticipazioni dei danni',()=>{
 const g=k=>lotta(banco('haldrim','ganci'),k),h=k=>lotta(banco('haldrim','scolo'),k)
 const f=k=>lotta(banco('vessarak','funi'),k),m=k=>lotta(banco('vessarak','molo'),k)
 const v=k=>lotta(banco('corvenne','scala'),k),l=k=>lotta(banco('corvenne','filari'),k)
 function turno(s,id,danno,costo){
  const t=E.scegli(s,id)
  a.equal(s.nemico-t.nemico,danno,s.carta);a.equal(s.vita-t.vita,costo,s.carta)
  a.deepEqual(E.riprendi({run:t,note:[]}).run,t)
  return t
 }
 turno(turno(g('uncino'),'colpo',10,2),'colpo',6,3)
 turno(g('contrappeso'),'colpo',8,3)
 a.equal(h('ruggine').nemico,15);turno(h('ruggine'),'colpo',6,5)
 a.equal(h('fango').vita,18);turno({...h('fango'),vita:8},'colpo',9,4)
 turno(f('campana'),'colpo',10,3);turno(turno(f('rete'),'colpo',6,3),'colpo',6,3)
 turno(turno(m('sale'),'colpo',6,3),'zeppa',10,0)
 a.equal(m('dogana').cariche,3);turno(m('dogana'),'magia',11,3)
 turno(turno(v('vimini'),'colpo',6,6),'colpo',11,1)
 turno({...v('nido'),vita:8},'colpo',6,0)
 turno({...l('linfa'),vita:13},'passo',3,-4)
 turno(turno(l('forbici'),'passo',3,0),'magia',19,3)
})
test('1296 preparazioni per 4 strategie con carta arrivano a un esito, senza premi dal Codice',()=>{
 let n=0
 for(const [luogo,vs] of Object.entries(vie))for(const via of vs)for(const prima of Object.keys(E.classi))for(const seconda of Object.keys(E.classi)){
  if(prima===seconda)continue
  const b=[prima,via,seconda].reduce(E.scegli,E.parti(luogo))
  for(const {id} of E.mazzo(b))for(const alleato of ['lume','recluta','ombra'])for(const prezzo of ['patto','rifiuta'])for(const strategia of ['colpo','magia','speciale','cura']){
   let s=[alleato,prezzo].reduce(E.scegli,E.incidi(b,id))
   let azioni=0
   while(s.fase==='lotta'){
    const op=E.opzioni(s).map(o=>o.id)
    const priorita={colpo:[],magia:['magia'],speciale:['passo','zeppa','magia'],cura:['cure','magia']}[strategia]
    s=E.scegli(s,priorita.find(x=>op.includes(x))||'colpo')
    a.ok(++azioni<=7)
   }
   a.ok(['vittoria','sconfitta'].includes(s.fase))
   a.deepEqual(E.riprendi({run:s,note:Object.values(E.classi).map(x=>x[0])}).run,s)
   n++
  }
 }
 a.equal(n,5184)
})
