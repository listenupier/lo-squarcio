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
const SQ=require('../js/rules'),SEG=require('../js/segreti')
const lista=[
 ['tazza',5,'te_bevuto','te_serre',13,2,2,0,true],
 ['rifiuto',5,'patto_rifiutato','ferro_lucchetti',12,3,0,5],
 ['lettura',7,'nomi_letti','inchiostro_nomi',16,0,8,0],
 ['silenzio',7,'nomi_ignorati','cera_muta',19,0,4,4],
 ['stigmi',11,'stigma_mostrato','benda_selvani',22,10,3,0],
 ['soglia',15,'sigillo_noto','chiodo_cancello',32,0,0,10],
 ['astri',17,'stelle_lette','sale_xhorneth',36,5,3,0,true],
 ['attesa',20,'offerta_differita','sigillo_rinvio',38,0,7,7]
]
for(const [id,cap,flag,item,costo,vita,eco,scudo,gruppo] of lista)for(const n of [1,3,5])test(id+' · '+n+' eroi, ricetta della compagnia',()=>{
 let s=campo(n);s.c.cap=cap;const k='prepara_'+id,last='p'+(n-1)
 const az=type=>C.applica(s,{type,pid:'p0',item},{dev:'p0'})
 a.ok(usa(s,id));s.c.segni['c'+String(cap).padStart(2,'0')+'_'+flag]=1
 a.ok(usa(s,k));a.ok(!usa(s,id));a.ok(usa(s,k,last));a.ok(usa(s,id,last))
 a.match(CA.memoria(s)[0],/Ricetta appresa/);a.ok(az('compra'));a.ok(az('vendi'))
 s=SEG.riapri(JSON.parse(JSON.stringify(SEG.perTelefono(s,last))))
 const p=s.pgs.p0,q=s.pgs[last]
 for(const x of Object.values(s.pgs))Object.assign(x,{hp:1,hpMax:20,san:10,sanMax:40})
 a.ok(SQ.anteprimaScorta(s,p,item).utile);a.ok(!az('usa'));a.ok(az('usa'))
 a.equal(p.hp,1+vita);a.equal(p.san,10+eco);a.equal(p.scorza||0,scudo)
 if(n>1){a.equal(q.hp,1+(gruppo?vita:0));a.equal(q.san,10+(gruppo?eco:0))}
 s.c.cap++;q.lumite=costo-1;a.ok(usa(s,k,last));a.equal(q.scaglie,2)
 q.lumite++;a.ok(usa(s,k,last,'altro'));a.ok(!usa(s,k,last));a.ok(usa(s,k,last))
 a.equal(q.lumite,0);a.equal(q.scaglie,1);a.deepEqual(q.zaino,[item])
})
test('Eco nascosta, il tavolo decide senza sprecare la cura',()=>{
 const s=campo(3),p=s.pgs.p0,q=s.pgs.p1,item='rosario_sale'
 for(const x of Object.values(s.pgs))x.san=x.sanMax=40
 p.zaino=[item];const usaOra=()=>C.applica(s,{type:'usa',pid:p.id,item},{dev:p.owner})
 const v=SEG.perTelefono(s,p.owner);a.ok(SQ.anteprimaScorta(v,v.pgs.p0,item).utile)
 a.ok(usaOra());a.deepEqual(p.zaino,[item]);q.san=32;a.ok(!usaOra());a.equal(q.san,36);a.deepEqual(p.zaino,[])
})
