const test=require('node:test'),assert=require('node:assert/strict')
globalThis.SQ_DATA=require('../js/data')
const C=require('../js/campagna'), SP=require('../js/dnd5e/armi-speciali5e')
const AR=require('../js/content/armi_v2'), DO=require('../js/content/reperti_v2')
function partita(seme,n=3){
 C.carica({SQ_STORIA1:{capitoli:[{id:'c01'},{id:'c02'}],scene:[{id:'fine',titolo:'Fine'}]},SQ_ARMI:AR,SQ_DONI:DO})
 const s=C.nuova('Haldrim')
 s.c.seme=seme;s.fase='mappa';s.strato=99
 s.membri=['guerriero','barbaro','ladro','mago','ranger'].slice(0,n)
 s.membri.forEach((classe,i)=>s.pgs[classe]={id:classe,classe,livello:1,razza:['nano','umano','elfo','gnomo','halfling'][i],stato:'ok',v5e:true,nome:classe,owner:classe})
 return s
}
function premio(s,capo=false){
 Object.assign(s.c,{fase:'gioco',scena:null,dopo:'fine',ritorno:{scontro:capo?['gruvar']:['sodd']}})
 s.flash={k:'vittoria'}
 C.applica(s,{type:'tick'},{dev:'host'})
 return C.SCENE[s.c.scena]?.arma
}
test('32 campagne ripetibili con esiti diversi',()=>{
 C.armiAccese=true
 const esiti={}
 for(let i=1;i<=32;i++){
  const s=partita(i),copia=JSON.parse(JSON.stringify(s)),id=premio(s)
  assert.ok(id);assert.equal(premio(copia),id)
  esiti[id]=(esiti[id]||0)+1
 }
 console.log(esiti)
 assert.equal(Object.keys(esiti).length,3)
})
test('limiti, ordine storico, capo e interruttore',()=>{
 C.armiAccese=false
 const pronte=SP.PRONTE
 const trovata=premio(partita(1))
 assert.ok(pronte.includes(trovata))
 try {
  SP.PRONTE=[]
  assert.equal(premio(partita(1)),undefined)
 } finally { SP.PRONTE=pronte }
 C.armiAccese=true
 assert.equal(premio(partita(1),true),undefined)
 assert.equal(premio(partita(undefined)),'ultima_consegna')
 for(let n=1;n<=5;n++){
  const s=partita(20,n),id=premio(s)
  assert.ok(id)
  if(n>=4){const altro=premio(s);assert.ok(altro);assert.notEqual(altro,id)}
  assert.equal(premio(s),undefined)
 }
})
test('la leggendaria precede lo spareggio',()=>{
 C.armiAccese=true
 const s=partita(8)
 s.strato=0
 assert.equal(SP.def(premio(s)).rar,4)
})
