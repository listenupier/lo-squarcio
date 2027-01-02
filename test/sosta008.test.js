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
const BE=require('../js/bestiario5e'),NV=require('../js/dnd5e/nemici-v2')
const CO=require('../js/dnd5e/condizioni5e'),CB=require('../js/dnd5e/combat5e')
for(const n of [1,2,3,4,5])test('Scorte personali · tavolo da '+n,()=>{
 for(const [id,item,costo,cap] of [['fascia','impacco_scolo',3,1],['cera','sigillo_cera',8,2],['razione','razione_minatori',10,2],['grani','rosario_sale',15,4]]){
  let s=campo(n)
  s.c.cap=cap;s.fase='citta'
  for(const p of Object.values(s.pgs))Object.assign(p,{hp:1,san:15,sanMax:50})
  const p=s.pgs.p0
  if(cap>1){s.c.cap--;a.ok(usa(s,id));s.c.cap++}
  p.lumite=costo-1;a.ok(usa(s,id));a.equal(p.scaglie,2);p.lumite=20
  s.membri.shift();a.ok(usa(s,id));a.ok(usa(s,'fuori'));s.membri.unshift('p0')
  p.owner='nuovo';a.ok(usa(s,id));a.equal(usa(s,id,'p0','nuovo'),null)
  a.ok(usa(s,id,'p0','nuovo'));a.equal(p.lumite,20-costo);a.equal(p.scaglie,1)
  a.deepEqual(p.zaino,[item])
  s=JSON.parse(JSON.stringify(s));s.c.cap++
  a.ok(C.applica(s,{type:'notte',id,pid:'p0',cap},{dev:'nuovo'}))
  const consuma=()=>C.applica(s,{type:'usa',pid:'p0',item},{dev:'nuovo'})
  a.ok(!consuma());a.ok(consuma())
  const x=s.pgs.p0
  a.equal(x.hp,id==='fascia'?6:id==='razione'?4:1)
  if(id==='cera')a.equal(x.scorza,6)
  for(const q of Object.values(s.pgs)){
   a.equal(q.san,id==='grani'?19:15)
   if(q!==x){a.equal(q.hp,id==='razione'?4:1);a.equal(q.lumite,20);a.equal(q.scaglie,2)}
  }
 }
})
test('Fame · il prezzo resta personale, la cura non resuscita, il vantaggio si esaurisce',()=>{
 const s=campo(3),p=s.pgs.p0
 for(const x of Object.values(s.pgs))Object.assign(x,{hp:1,san:20,sanMax:50})
 s.pgs.p2.hp=0
 a.equal(usa(s,'morso'),null);a.ok(usa(s,'morso'))
 a.deepEqual(Object.values(s.pgs).map(x=>[x.hp,x.san]),[[6,18],[6,20],[0,20]])
 const c={id:p.id,condizioni:[]};CA.entra(p,c);a.ok(CO.ha(c,'mira'))
 a.equal(p.notte,undefined);a.equal(p.debitoFondo,12)
 s.c.cap++;a.equal(usa(s,'purifica'),null);a.equal(p.debitoFondo,4);a.equal(p.san,18)
})
test('Bestiario · chiusura ripetuta anche dopo ripresa',()=>{
 const s={},sc={creature:{m:{lato:'nemico',tipoMostro:'moroth',stato:'morto'}}}
 BE.incontra(s,sc);BE.prova(sc,sc.creature.m,'fuoco')
 BE.chiudi(s,sc);BE.chiudi(s,JSON.parse(JSON.stringify(sc)))
 const [v]=BE.pagine(s,NV)
 a.equal(v.battuti,1);a.deepEqual(v.provati,['fuoco']);a.ok(v.manca)
})
for(const n of [1,2,3,4,5])test('Richiami, morte e nuovo luogo · '+n,()=>{
 const s=campo(n)
 for(const [i,pid] of s.membri.entries())a.equal(usa(s,i%2?'baluardo':'brina',pid),null)
 const avvia=()=>L.avvia(s,[[comuni(0)[0].id]],'evento',{seed:6}).scontro
 const st=avvia()
 for(const pid of s.membri){a.ok(st.creature['eco_'+pid]);st.creature[pid].stato='morto'}
 CB.azione(st,{tipo:'fine'},{rng:()=>.4})
 for(const pid of s.membri)a.equal(st.creature['eco_'+pid].stato,'morto')
 s.combat5e=null;a.ok(!Object.values(avvia().creature).some(c=>c.evocatoda))
})
