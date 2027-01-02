const test=require('node:test'),a=require('node:assert/strict')
globalThis.SQ_DATA=require('../js/data')
const C=require('../js/campagna'),R=require('../js/dnd5e/rules5e'),CA=require('../js/campo5e'),ME=require('../js/medaglioni5e')
const SEG=require('../js/segreti'),{ABILITA}=require('../js/dnd5e/data5e')
C.carica({SQ_STORIA1:{capitoli:[{id:'c01'},{id:'c02'}],scene:[{id:'x',testo:'.',scelte:[{t:'ok'}]}]}})
function campo(n=1){
 const s=C.nuova('Medaglioni');s.c.cap=1;s.strato=0;s.c.scena='x'
 s.membri=Array.from({length:n},(_,i)=>'p'+i)
 for(const id of s.membri)s.pgs[id]=Object.assign(R.creaDaArchetipo('muro',{id,owner:id,nome:id}),{v5e:true,zaino:[],lumite:60,stato:'ok'})
 return s
}
const az=(s,x,pid='p0',dev=pid)=>C.applica(s,{pid,cap:s.c.cap,...x},{dev})
for(const [k,m] of Object.entries(ME.TUTTI))test(m.n+': si paga una volta, resta, si rilegge dopo il salvataggio',()=>{
 let s=campo(3);const id='medaglia_'+k,voce=()=>CA.elenco(s,s.pgs.p0).voci.find(v=>v.id===id)
 a.equal(voce(),undefined);a.ok(az(s,{type:'notte',id}))
 s.pgs.p0.materie={[m.da]:1};a.equal(voce().gruppo,'Medaglioni')
 s.pgs.p0.lumite=m.costo-1;a.ok(az(s,{type:'notte',id}));a.deepEqual(s.pgs.p0.materie,{[m.da]:1})
 s.pgs.p0.lumite=m.costo;a.ok(az(s,{type:'notte',id},'p0','altro'));a.ok(!az(s,{type:'notte',id}));a.ok(az(s,{type:'notte',id}))
 s=SEG.riapri(JSON.parse(JSON.stringify(SEG.perTelefono(s,'p0'))));const p=s.pgs.p0
 a.equal(p.lumite,0);a.deepEqual(p.materie,{});a.deepEqual(p.medaglie,[k]);a.equal(p.medaglia,k)
 s.c.cap++;p.materie={[m.da]:1};p.lumite=99;a.equal(voce(),undefined);a.ok(az(s,{type:'notte',id}))
 for(const ab of m.prove||[]){a.ok(ABILITA[ab],ab);a.equal(CA.fiuto(p,ab),2)}
})
test('La scelta fatta nella storia dimezza il prezzo',()=>{
 const s=campo(),p=s.pgs.p0;p.materie={ribattino:1};p.lumite=9;s.c.segni={c03_aldous_con_voi:1}
 a.match(CA.elenco(s,p).voci.find(v=>v.id==='medaglia_gabbia').desc,/Aldous vi dà una mano: metà prezzo/)
 a.ok(!az(s,{type:'notte',id:'medaglia_gabbia'}));a.equal(p.lumite,0)
})
test('Uno al collo per volta: cambio, tolgo, mai in uno scontro, mai quello di un altro',()=>{
 const s=campo(2),p=s.pgs.p0;p.medaglie=['reti','dolmor'];p.medaglia='reti'
 a.equal(CA.fiuto(p,'atletica'),2);a.ok(az(s,{type:'medaglia',id:'dolmor'},'p0','p1'));a.ok(az(s,{type:'medaglia',id:'stella'}));a.ok(az(s,{type:'medaglia',id:'__proto__'}))
 a.ok(!az(s,{type:'medaglia',id:'dolmor'}));a.equal(CA.fiuto(p,'atletica'),0)
 const c={sveglio:0};ME.entra(p,c);a.equal(c.sveglio,2)
 s.combat5e={};a.ok(az(s,{type:'medaglia',id:'reti'}));delete s.combat5e
 a.ok(!az(s,{type:'medaglia',id:null}));a.equal(p.medaglia,undefined);a.deepEqual(p.medaglie,['reti','dolmor'])
})
test('La protezione vale a ogni scontro, non si somma e non consuma niente',()=>{
 const p={medaglie:['gabbia'],medaglia:'gabbia',scorza:2,notte:{tipo:'guardia'}}
 let c={id:'x'};CA.entra(p,c);a.equal(c.hpTemp,3);a.equal(c.sveglio,10)
 c={id:'x'};CA.entra(p,c);a.equal(c.hpTemp,3);a.equal(c.sveglio,undefined)
 c={id:'x',hpTemp:8};CA.entra(p,c);a.equal(c.hpTemp,8)
})
test('Medaglione di cantina: metà lumite in più, anche con la carta della vena doppia',()=>{
 const s=campo(),p=s.pgs.p0;p.medaglie=['cantina'];p.medaglia='cantina';p.san=p.sanMax=50;p.lumite=0
 a.ok(!az(s,{type:'notte',id:'fuori'}));a.equal(p.lumite,Math.round(CA.bottino(0)*1.5))
})
test('Un salvataggio vecchio o rovinato non rompe niente',()=>{
 for(const p of [{},{medaglia:'gabbia'},{medaglie:'gabbia',medaglia:'gabbia'},{medaglie:['boh'],medaglia:'boh'}]){const c={};ME.entra(p,c);a.deepEqual(c,{});a.equal(ME.prova(p,'atletica'),0);a.equal(ME.raccolta(p),1)}
})
test('Ogni sconto nasce da un segno che la storia lascia davvero, ogni voce del campo ha il suo riquadro',()=>{
 const fs=require('fs'),testi=fs.readdirSync('js/content').filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync('js/content/'+f,'utf8')).join('')
 for(const m of Object.values(ME.TUTTI))a.ok(testi.includes(m.segno),m.segno)
 const s=campo(),p=s.pgs.p0;p.scaglie=3;p.materie={ribattino:1,garza:1};s.c.cap=12;s.c.segni={c05_te_bevuto:1}
 for(const v of CA.elenco(s,p).voci)a.ok(CA.GRUPPI.includes(v.gruppo),v.id)
})
