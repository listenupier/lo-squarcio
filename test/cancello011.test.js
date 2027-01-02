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
const FE=require('../js/dnd5e/ferite5e'),RV=require('../js/content/ritmo_v2')
for(const n of [1,3,5]){
 for(const id of ['cenere','ritmo'])test(id+' • esito finale del Cancello, '+n,()=>{
 let s=campo(n);s.c.cap=21
 const p=s.pgs.p0;Object.assign(p,{debitoFondo:26,san:32})
 a.ok(usa(s,id));s.c.segni.c21_ilwen_salvata=true
 if(id==='cenere')s.c.segni.c21_nome_bruciato=true
 a.ok(usa(s,id==='ritmo'?'cenere':'ritmo'));a.ok(usa(s,id,'p0','estraneo'))
 a.ok(!usa(s,id));a.ok(usa(s,id));a.equal(p.debitoFondo,id==='ritmo'?6:40)
 a.equal(p.san,id==='ritmo'?32:29)
 if(id==='cenere')for(const q of Object.values(s.pgs))a.equal(q.scorza,5)
 s=SEG.riapri(JSON.parse(JSON.stringify(SEG.perTelefono(s,'p'+(n-1)))))
 s.c.cap++;delete s.pgs.p0.scorza;a.ok(usa(s,id));a.equal(s.pgs.p0.ritoCancello,id)
 })
 for(const [k,item,costo,cap,tipo] of [['stecca','stecca_argano',12,3,'corpo'],['nodo','nodo_quiete',16,6,'mente']])test(k+' • dal campo alla stanza, '+n,()=>{
 let s=campo(n);s.c.cap=cap-1;const p=s.pgs.p0
 a.ok(usa(s,k));s.c.cap++;p.lumite=costo-1;a.ok(usa(s,k));p.lumite++
 a.ok(!usa(s,k));a.ok(usa(s,k));a.equal(p.lumite,0);a.equal(p.scaglie,1)
 const az=()=>C.applica(s,{type:'usa',pid:'p0',item},{dev:'p0'})
 a.ok(SQ.anteprimaScorta(s,p,item).utile);a.ok(!az());p.zaino.push(item)
 a.ok(az());a.deepEqual(p.zaino,[item]);a.equal(p.presidio,tipo)
 s=SEG.riapri(JSON.parse(JSON.stringify(SEG.perTelefono(s,'p'+(n-1)))))
 const copia=structuredClone(s);L.avvia(copia,[['sodd']],'evento',{seed:7});a.equal(copia.pgs.p0.presidio,tipo)
 L.avvia(s,[['sodd']],'evento',{seed:7,variante:RV.OBIETTIVI.c02})
 const st=s.combat5e.scontro,c=st.creature.p0,ev=[],H={emetti:(s,e,x)=>e.push(x)}
 a.equal(s.pgs.p0.presidio,undefined);a.equal(c.presidio,tipo)
 c.san=c.sanMax=100
 const prova=()=>tipo==='corpo'?FE.danno(st,c,{inflitti:1},true,ev,()=>0,H):FE.orrore(st,c,1,'la parete',ev,()=>0,H)
 prova();a.equal(c.presidio,undefined);a.equal((c.ferite||[]).length,0)
 if(tipo==='mente')a.ok(c.san<100)
 prova();a.equal(c.ferite.length,1);a.equal(ev.filter(x=>x.tipo==='presidio').length,1)
 c.presidio='corpo';c.stato='privo_di_sensi';FE.danno(st,c,{inflitti:10},true,ev,()=>0,H)
 a.ok(c.ferite.includes('grave'));a.equal(c.presidio,'corpo')
 })
}
