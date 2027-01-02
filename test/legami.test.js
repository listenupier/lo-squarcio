const test=require('node:test'),a=require('node:assert/strict')
globalThis.SQ_DATA=require('../js/data')
const C=require('../js/campagna'),R=require('../js/dnd5e/rules5e')
const CA=require('../js/campo5e'),L=require('../js/scontro5e-live')
const CB=require('../js/dnd5e/combat5e'),IA=require('../js/dnd5e/ia-mostri5e')
const B=require('../js/content/bivi_v2'),{comuni}=require('../js/dnd5e/nemici-v2')
C.carica({SQ_STORIA1:{capitoli:[{id:'c01'},{id:'c02'}],scene:[{id:'indagine',testo:'Una traccia.',scelte:[{t:'Esamina',prova:{stat:'MEN',cd:15}}]}]}})
function campo(n=1){
 const s=C.nuova('Richiamo');s.c.cap=1;s.strato=0
 s.membri=Array.from({length:n},(_,i)=>'p'+i)
 for(const id of s.membri)s.pgs[id]=Object.assign(R.creaDaArchetipo('muro',{id,owner:id,nome:id}),{v5e:true,zaino:[],lumite:20,stato:'ok',scaglie:1})
 return s
}
const chiama=(s,id,pid='p0')=>C.applica(s,{type:'notte',id,pid,cap:s.c.cap},{dev:pid})
function avvia(s){
 const alleato=B.alleatoPer('c03_lumite',r=>r.segno==='c03_aldous_con_voi',1)
 L.avvia(s,[[comuni(0)[0].id]],'evento',{seed:6,variante:{alleato}})
 return s.combat5e.scontro
}
test('il famiglio persiste e migliora la probabilità della sola indagine',()=>{
 const s=campo(),p=s.pgs.p0;s.c.scena='indagine'
 const o=C.scelte(s,C.scena(s))[0],prima=C.probabilita(s,o,p.id)
 a.equal(chiama(s,'famiglio'),null)
 a.equal(C.probabilita(JSON.parse(JSON.stringify(s)),o,p.id),prima+10)
 a.equal(p.scaglie,0)
 s.c.cap++;p.scaglie=1;a.ok(chiama(s,'famiglio'));a.equal(p.scaglie,1)
})
for(const n of [1,3,5])test('Aldous ed evocazioni insieme, '+n+' eroi',()=>{
 const s=campo(n)
 for(const id of s.membri)a.equal(chiama(s,'evoca',id),null)
 const st=avvia(s),lista=Object.values(st.creature)
 a.ok(lista.find(x=>x.nome==='Aldous Marr'))
 a.equal(lista.filter(x=>x.evocatoda).length,n)
 a.equal(new Set(lista.map(c=>[c.x,c.y].join())).size,lista.length)
 a.ok(!s.pgs.p0.evoca)
 const copia=JSON.parse(JSON.stringify(st))
 for(const c of Object.values(copia.creature)){c.hp=c.hpMax=999;c.ca=50}
 for(let i=0;i<80&&copia.round<4&&!copia.finito;i++){
  const c=CB.attivo(copia)
  if(c.alleato||c.lato!=='pg')IA.giocaTurno(copia,{rng:()=>.4})
  else CB.azione(copia,{tipo:'fine'},{rng:()=>.4})
 }
 a.equal(copia.round,4)
 a.ok(!Object.values(copia.creature).some(c=>c.evocatoda&&c.stato==='attivo'))
 a.ok(!Object.values(avvia(s).creature).some(c=>c.evocatoda))
})
test('un evocatore a terra perde il legame al cambio di turno',()=>{
 const s=campo(3);chiama(s,'evoca')
 const st=avvia(s),c=Object.values(st.creature).find(x=>x.evocatoda)
 a.ok(c)
 const altro=s.membri.find(id=>id!==CB.attivo(st).id)
 c.evocatoda=altro;st.creature[altro].stato='privo_di_sensi'
 CB.azione(st,{tipo:'fine'},{rng:()=>.4})
 a.equal(c.stato,'morto')
})
