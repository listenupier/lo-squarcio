const test=require('node:test'),a=require('node:assert/strict')
globalThis.SQ_DATA=require('../js/data')
const CB=require('../js/dnd5e/combat5e'),CR=require('../js/dnd5e/creatura5e')
const M=require('../js/dnd5e/magia5e'),D=require('../js/dnd5e/data5e'),R=require('../js/dnd5e/rules5e')
const IA=require('../js/dnd5e/ia-mostri5e')
const nomi=['segugio_cenere','vedetta_sale','guscio_ferro','bende_luce','patto_ferita','coro_argano','sale_occhi','presa_radici','scheggia_fonda','debito_ossa','manto_quiete','fiato_forgia']
const rng=()=>.01
function prova(id){
 const c=CR.daPg(R.creaDaArchetipo('scintilla',{id:'io',livello:12}),{x:1,y:1})
 Object.assign(c,{incantesimi:nomi,hp:20,hpMax:60,san:15,slot:{1:3,2:3,3:3,4:3,5:3,6:3}})
 const nem=CR.daMostro({id:'m',nome:'Prova',ca:9,hp:500,stats:{FOR:10,DES:10,COS:10,INT:10,SAG:10,CAR:10},attacchi:[{nome:'Tocco',bonus:1,danno:[1,4,0]}]},{x:3,y:1},'m')
 const s=CB.creaScontro({mappa:{cols:12,rows:8,celle:Array.from({length:8},()=>Array(12).fill(0))},creature:[c,nem],rng})
 s.idx=s.ordine.indexOf('io');s.round=5;s.turno={movimento:6,azione:true,bonus:true,attacchiRimasti:1}
 const usa=(extra={})=>CB.azione(s,{tipo:'incantesimo',id,x:2,y:1,bersaglio:'m',...extra},{rng:id==='scheggia_fonda'?()=>.7:rng})
 return {c,nem,s,usa}
}
for(const id of nomi)test('Grimorio · '+id,()=>{
 const sp=D.INCANTESIMI[id]
 a.ok(sp&&M.lanciabile(sp))
 for(const k of sp.classi)a.ok(M.imparabili(k,20).some(x=>x.id===id),k)
 const {s,c,nem,usa}=prova(id)
 const r=usa({bersaglio:['cura','buff'].includes(sp.tipo)?'io':'m'})
 a.ok(r.ok,JSON.stringify(r))
 a.equal(c.slot[sp.livello],2)
 a.equal(c[sp.paga?.vita?'hp':'san'],sp.paga?.vita?20-sp.paga.vita:15-(sp.paga?.eco||0))
 if(sp.tipo==='evocazione'){
  const e=Object.values(s.creature).find(o=>o.evocatoda==='io')
  a.ok(e&&e.alleato&&e.lato==='pg')
  a.equal(e.fineEco,7)
  a.equal(s.ordine[s.idx+1],e.id)
  c.slot[sp.livello]=3;s.turno.azione=true
  a.equal(usa({x:2,y:2}).ok,false)
  a.equal(c.slot[sp.livello],3)
  a.equal(M.elenco(s,c).find(x=>x.id===id).ok,false)
 }else if(sp.cura)a.ok(c.hp>20)
 else if(sp.pfTemp)a.equal(c.hpTemp,sp.pfTemp)
 else if(sp.condizione)a.ok(nem.condizioni.some(q=>q.id===sp.condizione))
 else a.ok(nem.hp<500)
})
test('Evocazione · nessun costo se occupata, oltre portata, su un muro o con Eco già attiva',()=>{
 const {s,c,usa}=prova('segugio_cenere')
 s.mappa.celle[2][2]=1
 for(const [x,y] of [[1,1],[3,1],[10,1],[2,2]]){
  a.equal(usa({x,y}).ok,false)
  a.equal(c.slot[1],3);a.equal(s.turno.azione,true)
 }
 s.creature.eco={id:'eco',evocatoda:'io',stato:'attivo'}
 a.equal(usa().ok,false);a.equal(c.slot[1],3)
})
for(const insieme of [true,false])test('Richiamo tardivo · persistenza, turno automatico e termine al terzo giro · '+insieme,()=>{
 const {s,usa}=prova('vedetta_sale')
 s.insieme=insieme
 a.ok(usa().ok)
 const partita=JSON.parse(JSON.stringify(s)),eco=Object.values(partita.creature).find(c=>c.evocatoda)
 let n=0
 for(let i=0;i<30&&partita.round<8;i++){
  const t=CB.attivo(partita)
  if(t.alleato){n++;IA.giocaTurno(partita,{rng})}
  else CB.azione(partita,{tipo:'fine'},{rng})
 }
 a.equal(n,3)
 a.equal(eco.stato,'morto')
 a.equal(partita.round,8)
})
test('i prezzi in Vita ed Eco non consumano l’ultimo punto',()=>{
 for(const id of ['debito_ossa','patto_ferita']){
  const {c,usa}=prova(id),sp=D.INCANTESIMI[id]
  c.hp=sp.paga.vita||20;c.san=sp.paga.eco||20
  a.equal(usa({bersaglio:sp.cura?'io':'m'}).ok,false)
  a.equal(c.slot[sp.livello],3)
 }
})

test('il tabellone propone solo celle disponibili e attende la conferma',()=>{
 const demo=require('../js/scontro5e-demo')
 const d=demo.avvia({strato:1,seed:7,rng:()=>.5}),p=CB.attivo(d.scontro)
 p.incantesimi=['segugio_cenere'];p.slot={1:1}
 a.match(demo.bottone(d,'inc:segugio_cenere').messaggio,/casella libera/)
 const v=demo.vista(d)
 a.equal(v.celleAttacco.length,0);a.ok(v.celleMovimento.length)
 const cella=v.celleMovimento[0]
 for(const q of v.celleMovimento)a.equal(M.bloccoRichiamo(d.scontro,p,D.INCANTESIMI.segugio_cenere,q),'')
 a.match(demo.tocca(d,cella).messaggio,/tre giri/)
 a.equal(p.slot[1],1)
 demo.tocca(d,cella)
 a.equal(p.slot[1],0)
 const eco=Object.values(d.scontro.creature).find(o=>o.evocatoda===p.id)
 a.deepEqual([eco.x,eco.y],[cella.x,cella.y])
})
