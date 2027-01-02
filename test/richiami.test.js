const test=require('node:test'),a=require('node:assert/strict')
globalThis.SQ_DATA=require('../js/data')
const C=require('../js/campagna'),R=require('../js/dnd5e/rules5e')
const CA=require('../js/campo5e'),L=require('../js/scontro5e-live')
const D=require('../js/scontro5e-demo'),{comuni}=require('../js/dnd5e/nemici-v2')
C.carica({SQ_STORIA1:{capitoli:[{id:'c01'},{id:'c02'}],scene:[{id:'indagine',testo:'Una traccia.',scelte:['furtivita','medicina','indagare'].map(abilita=>({t:abilita,prova:{stat:'MEN',abilita,cd:15}}))}]}})
function campo(n=1){
 const s=C.nuova('Richiamo');s.c.cap=1;s.strato=0;s.c.scena='indagine'
 s.membri=Array.from({length:n},(_,i)=>'p'+i)
 for(const id of s.membri)s.pgs[id]=Object.assign(R.creaDaArchetipo('muro',{id,owner:id,nome:id}),{v5e:true,zaino:[],lumite:20,stato:'ok',scaglie:2})
 return s
}
const usa=(s,id,pid='p0',dev=pid)=>C.applica(s,{type:'notte',id,pid,cap:s.c.cap},{dev})
for(const [id,i] of [['falena',0],['rospo',1],['famiglio',2]])test(id+' · compatibilità e singolo legame',()=>{
 const s=campo(),p=s.pgs.p0
 const probabilita=()=>C.scelte(s,C.scena(s)).map(o=>C.probabilita(s,o,p.id))
 const prima=probabilita()
 a.ok(usa(s,id,'p0','altro'))
 a.equal(usa(s,id),null)
 a.deepEqual(probabilita().map((n,j)=>n-prima[j]),prima.map((_,j)=>i===j?10:0))
 s.c.cap++
 for(const altro of ['famiglio','falena','rospo'])a.ok(usa(s,altro))
 a.equal(p.scaglie,1)
})
for(const n of [1,3,5])test('Richiami misti con persona da proteggere · '+n,()=>{
 let s=campo(n)
 for(const [i,pid] of s.membri.entries()){
  const id=['brina','baluardo','evoca'][i%3]
  a.equal(usa(s,id,pid),null)
  a.ok(usa(s,id,pid))
 }
 s=JSON.parse(JSON.stringify(s));s.c.cap++
 a.ok(usa(s,'evoca'))
 L.avvia(s,[[comuni(0)[0].id]],'evento',{seed:6,variante:{tipo:'proteggi',protetto:{nome:'Testimone'}}})
 const c=s.combat5e.scontro.creature
 a.ok(c.protetto)
 a.equal(new Set(Object.values(c).map(t=>t.x+','+t.y)).size,Object.keys(c).length)
 a.equal(c.eco_p0.ruolo,'artigliere')
 a.deepEqual(c.eco_p0.attacchi[0].gittata,[5,10])
 if(n>1)a.equal(c.eco_p1.ca,16)
 for(const id of s.membri){
  a.equal(c['eco_'+id].evocatoda,id)
  a.ok(!s.pgs[id].evoca&&!s.pgs[id].formaEco)
 }
})
test('con un solo posto residuo il protetto ha precedenza e la preparazione resta',()=>{
 const s=campo(),originale=D.celleLibere
 a.equal(usa(s,'brina'),null)
 try{
  let richieste=0
  D.celleLibere=(...args)=>++richieste>3?[]:originale(...args)
  L.avvia(s,[[comuni(0)[0].id]],'evento',{seed:6,variante:{tipo:'proteggi',protetto:{nome:'Testimone'}}})
  a.ok(s.combat5e.scontro.creature.protetto)
  a.equal(s.pgs.p0.formaEco,'brina')
 }finally{D.celleLibere=originale}
})
