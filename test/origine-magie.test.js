const test=require('node:test'),a=require('node:assert/strict')
globalThis.SQ_DATA=require('../js/data')
const SQ=require('../js/rules'),R=require('../js/dnd5e/rules5e'),D=require('../js/dnd5e/data5e')
const M=require('../js/dnd5e/magia5e'),CR=require('../js/dnd5e/creatura5e')
const CL=require('../js/dnd5e/classi5e'),CB=require('../js/dnd5e/combat5e')
const I=D.INCANTESIMI
function scheda(){
 const p=R.creaDaArchetipo('scintilla',{id:'io',nome:'Irma',owner:'d',livello:6})
 return Object.assign(p,{classe:'mago',classi:{mago:3,chierico:3},livello:6,v5e:true,genere:'f',gilda:'cavatore',lumite:20,zaino:[],
 stats:{FOR:10,DES:12,COS:12,INT:17,SAG:13,CAR:10},incantesimi:M.iniziali('mago')})
}
function entra(p=scheda()){
 const s=SQ.nuovaCampagna('Origine')
 a.equal(SQ.applica(s,{type:'unisci',pg:p},{dev:'d'}),null)
 return s
}
const impara=(s,classe,inc='blocca_persone',dev='d')=>SQ.applica(s,{type:'impara',pid:'io',inc,classe},{dev})
test('personaggio precedente, magia esclusiva e magia condivisa',()=>{
 const p=scheda()
 a.equal(M.statInc(p,I.cura_ferite),'SAG')
 a.equal(M.statInc(p,I.dardo_fuoco),'INT')
 a.equal(M.statInc(p,I.blocca_persone),'INT')
 a.equal(M.cdIncantesimi(p,I.fiamma_sacra),8+R.pb(6)+1)
 a.equal(M.bonusAttacco(p,I.dardo_fuoco),R.pb(6)+3)
 a.equal(M.statInc(p),'INT')
})
test('solo la classe abilitata dal livello può insegnare una magia condivisa',()=>{
 const p=scheda()
 p.classi={mago:1,chierico:5}
 a.deepEqual(M.fonti(p,I.blocca_persone),['chierico'])
 a.equal(M.statInc(p,I.blocca_persone),'SAG')
})
test('scelta del ramo validata, un solo costo e stessa fonte dopo rientro e scontro',()=>{
 const s=entra(),p=s.pgs.io
 const n=SQ.magiePendenti(p)
 for(const id of ['ladro','__proto__','stregone',{},''])a.ok(impara(s,id))
 a.ok(impara(s,'chierico','blocca_persone','altro'))
 a.equal(SQ.magiePendenti(p),n)
 a.equal(impara(s,'chierico'),null)
 a.ok(impara(s,'mago'))
 a.equal(SQ.magiePendenti(p),n-1)
 const q=entra(JSON.parse(JSON.stringify(p))).pgs.io
 const c=CR.daPg(q,{x:1,y:1})
 for(const x of [p,q,c]){
  a.equal(x.fontiMagie.blocca_persone,'chierico')
  a.equal(M.statInc(x,I.blocca_persone),'SAG')
 }
 a.equal(M.anteprima({creature:{io:c}},c,'blocca_persone',c).cd,8+R.pb(c.livello)+R.mod(c.stats.SAG))
 a.equal(CL.cambia(q,{prima:'mago',seconda:null,n:0}),'')
 a.equal(q.fontiMagie?.blocca_persone,undefined)
 a.equal(M.statInc(q,I.blocca_persone),'INT')
})
test('client precedente e fonti incompatibili o sconosciute',()=>{
 const s=entra({...scheda(),fontiMagie:{dardo_fuoco:'chierico',inesistente:'mago',cura_ferite:'chierico'}})
 a.deepEqual(s.pgs.io.fontiMagie||{},{})
 a.equal(impara(s,undefined),null)
 a.equal(s.pgs.io.fontiMagie.blocca_persone,'mago')
})
test('in combattimento la cura del chierico usa Saggezza e consuma uno slot',()=>{
 const p=scheda()
 p.incantesimi.push('cura_ferite')
 const c=CR.daPg(p,{x:1,y:1})
 const mappa=require('../js/mapgen').generaStanza({strato:0,seed:3,cols:10,rows:8})
 const nemico=CR.daMostro({id:'m',nome:'m',hp:20,ca:10,stats:{DES:10},attacchi:[]},{x:4,y:5},'m')
 const s=CB.creaScontro({mappa,creature:[c,nemico],rng:()=>.5})
 s.idx=s.ordine.indexOf('io')
 s.turno={movimento:6,azione:true,bonus:true,attacchiRimasti:1}
 c.hp=1;c.hpMax=50
 const prima=c.slot[1]
 CB.azione(s,{tipo:'incantesimo',id:'cura_ferite',bersaglio:'io'},{rng:()=>.01})
 a.equal(c.hp,4)
 a.equal(c.slot[1],prima-1)
})
test('coppie di classi e magie apprendibili, fonti coerenti e nessun duplicato',()=>{
 let n=0
 for(const x of Object.keys(D.CLASSI))for(const y of Object.keys(D.CLASSI)){
  if(x===y)continue
  const p={...scheda(),classe:x,classi:{[x]:3,[y]:3},incantesimi:[]}
  const disponibili=M.imparabiliDi(p)
  a.equal(new Set(disponibili.map(sp=>sp.id)).size,disponibili.length)
  for(const sp of disponibili){
   const f=M.fonti(p,sp)
   a.ok(f.length>0)
   for(const k of f){
    a.ok(sp.classi.includes(k))
    a.equal(M.statInc({...p,fontiMagie:{[sp.id]:k}},sp),D.CLASSI[k].statInc)
   }
  }
  n++
 }
 a.equal(n,156)
})
