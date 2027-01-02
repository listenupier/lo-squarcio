const test=require('node:test'),a=require('node:assert/strict')
globalThis.SQ_DATA=require('../js/data')
const C=require('../js/campagna'),R=require('../js/dnd5e/rules5e'),CA=require('../js/campo5e')
const V=require('../js/content/vault_v2_storia').SQ_VAULT_V2
const storia=require('../js/content/campagna_v2').adatta(V,require('../js/dnd5e/nemici-v2'))
C.carica({SQ_STORIA1:storia})
function avvia(n=1){
 const s=C.nuova('Haldrim')
 s.fase='mappa'
 Object.assign(s.c,{scena:'c01_risalita',fase:'scena',esito:{ok:true,da:'c01_risalita',vai:'fine_capitolo'}})
 s.membri=Array.from({length:n},(_,i)=>'p'+i)
 for(const id of s.membri)s.pgs[id]=Object.assign(R.creaDaArchetipo('muro',{id,owner:id,nome:id}),{v5e:true,zaino:[],lumite:20,stato:'ok',san:15,sanMax:50})
 avanti(s)
 return s
}
const usa=(s,type,pid='p0',extra={})=>C.applica(s,{type,pid,...extra},{dev:pid})
const avanti=s=>usa(s,'avanti')
function vota(s,v){
 const da=s.c.scena
 for(const pid of s.membri) a.ok(!usa(s,'voto',pid,{v,da}))
 a.ok(s.c.esito)
 a.ok(usa(s,'voto','p0',{v,da}))
 return avanti(s)
}
for(const n of [1,3,5])test('Haldrim, '+n+' giocatori: enigma e via sicura',()=>{
 const alto=avvia(n)
 a.equal(alto.c.scena,'haldrim_uscite')
 vota(alto,0)
 a.equal(alto.c.cap,1);a.equal(alto.pgs.p0.scorza,4)
 for(const scelta of [0,1,2]){
  let s=avvia(n)
  vota(s,1)
  a.equal(s.c.scena,'haldrim_grata')
  s=JSON.parse(JSON.stringify(s))
  a.ok(usa(s,'voto','p0',{v:0,da:'haldrim_uscite'}))
  vota(s,scelta)
  a.equal(s.c.fase,'citta');a.equal(s.c.cap,1)
  for(const p of Object.values(s.pgs))a.equal(p.scaglie||0,scelta===1?1:0)
 }
})
for(const id of ['forgia','runa','alchimia','cucina'])test('una scaglia, una notte: '+id,()=>{
 const s=avvia(3);vota(s,1);vota(s,1)
 const p=s.pgs.p0,act={type:'notte',pid:p.id,id,cap:1}
 a.ok(C.applica(s,act,{dev:'p1'}))
 a.ok(C.applica(s,{...act,cap:0},{dev:'p0'}))
 a.equal(p.scaglie,1)
 a.ok(!C.applica(s,act,{dev:'p0'}))
 a.equal(p.scaglie,0)
 a.ok(C.applica(s,act,{dev:'p0'}))
 const c={id:p.id,condizioni:[]}
 CA.entra(p,c)
 if(id==='runa')a.equal(c.sveglio,10)
 if(id==='forgia')a.equal(c.hpTemp,2)
 if(id==='alchimia')a.equal(p.san,25)
 if(id==='cucina')a.equal(s.pgs.p1.scorza,4)
 a.ok(!p.notte&&!p.scorza)
 s.c.cap++
 a.ok(CA.scegli(s,p,id).errore)
})
test('le notti successive danno accesso alle ricette anche dopo un errore alla grata',()=>{
 const s=avvia(),p=s.pgs.p0
 vota(s,1);vota(s,0)
 a.equal(p.scaglie||0,0)
 a.ok(!usa(s,'notte','p0',{id:'fuori',cap:1}))
 a.equal(p.scaglie,1)
 a.ok(usa(s,'notte','p0',{id:'fuori',cap:1}))
 a.equal(p.scaglie,1)
 s.c.cap++
 a.ok(CA.elenco(s,p).voci.some(v=>v.id==='runa'))
 a.ok(!usa(s,'notte','p0',{id:'runa',cap:2}))
 a.equal(p.scaglie,0)
})
test('infuso di corteccia, cura di gruppo con limiti e nessuna resurrezione',()=>{
 const s=avvia(3)
 vota(s,1);vota(s,1)
 const [p,q,r]=Object.values(s.pgs)
 p.hp=p.hpMax-1;q.hp=1;r.hp=0
 a.ok(!usa(s,'notte','p0',{id:'infuso',cap:1}))
 a.equal(p.hp,p.hpMax);a.equal(q.hp,5);a.equal(r.hp,0)
 a.equal(p.san,17);a.equal(p.scaglie,0)
})
test('carta della vena doppia, una ricerca dopo ricarica, nessun cumulo',()=>{
 let s=avvia()
 vota(s,1);vota(s,1)
 a.ok(!usa(s,'notte','p0',{id:'vena',cap:1}))
 s=JSON.parse(JSON.stringify(s))
 const p=s.pgs.p0,base=CA.bottino(s.strato)
 s.c.cap++;p.scaglie=1
 a.ok(CA.scegli(s,p,'vena').errore)
 p.san=10
 a.ok(CA.scegli(s,p,'fuori').errore)
 p.san=30
 a.ok(CA.elenco(s,p).voci.find(x=>x.id==='fuori').desc.includes(String(2*base)))
 a.ok(!CA.scegli(s,p,'fuori').errore)
 a.equal(p.lumite,20+base*2)
 s.c.cap++
 a.ok(!CA.scegli(s,p,'fuori').errore)
 a.equal(p.lumite,20+base*3)
})

test('senza capitolo nessuna nuova preparazione consuma la notte o le scaglie',()=>{
 const s=avvia()
 vota(s,1);vota(s,1)
 const p=s.pgs.p0
 for(const id of ['forgia','runa','alchimia','cucina','infuso','vena','famiglio','evoca','patto','purifica']){
  a.equal(usa(s,'notte','p0',{id}),'Sosta conclusa',id)
  a.equal(p.scaglie,1)
  a.equal(CA.elenco(s,p).fatta,null)
 }
 a.ok(!usa(s,'notte','p0',{id:'lama'}))
})
