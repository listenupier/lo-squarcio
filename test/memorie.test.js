const test=require('node:test'),a=require('node:assert/strict')
const K=require('../js/codice5e')
const V=require('../js/content/vault_v2_storia').SQ_VAULT_V2
const storia=require('../js/content/campagna_v2').adatta(V,require('../js/dnd5e/nemici-v2'))
const scene=['c01_cassa','c03_lumite','c06_sonno','c07_archivio','c10_scelta','c11_stigma','c13_scena','c15_sacerdoti','c17_notte','c19_vael','c22_archivio','c23_fase_nomi']
let tutte=[]
for(const id of scene)test('Codice · '+id+' · due esiti reali, una pagina segreta',()=>{
 const scena=storia.scene.find(s=>s.id===id)
 const segni=[...new Set(scena.scelte.flatMap(x=>[x.ok,x.ko]).filter(Boolean).flatMap(x=>[x.segno,...x.segni||[]]).filter(Boolean))]
 const raccogli=(v,k)=>{
  const s={c:{segni:{[k]:1}}},p={hp:1,scaglie:3}
  const prima=JSON.stringify([s,p])
  const dopo=K.raccogli(v,s,p)
  a.equal(JSON.stringify([s,p]),prima)
  return dopo
 }
 const esiti=segni.filter(k=>raccogli([],k).length)
 a.equal(esiti.length,2)
 const [x,y]=esiti
 const prima=raccogli([],x)
 a.equal(K.pagine(prima).length,1)
 a.deepEqual(raccogli(prima,x),prima)
 const dopo=raccogli(JSON.parse(JSON.stringify(prima)),y)
 const pag=K.pagine(dopo)
 a.equal(pag.length,3)
 a.match(pag[2].titolo,/Pagina segreta/)
 a.deepEqual(K.pagine(raccogli(raccogli([],y),x)),pag)
 a.deepEqual(K.pagine([pag[2].id]),[])
 tutte.push(...dopo)
})
test('Codice · 36 voci uniche e sette precedenti',()=>{
 a.equal(new Set(K.pagine(tutte).map(v=>v.id)).size,36)
 a.ok(K.totale>=43)
})
test('Ripresa 006 con bestiario, pagina segreta e doppio passaggio JSON',()=>{
 const s={c:{segni:{[tutte[0]]:1}},bestiario:{gruvar:{b:1}}}
 const prima=K.raccogli([],s)
 const nuova={c:{segni:{[tutte[1]]:1}}}
 const dopo=K.raccogli(JSON.parse(JSON.stringify(prima)),nuova)
 a.equal(K.pagine(dopo).length,4)
 a.ok(dopo.includes('traccia_gruvar'))
 a.deepEqual(K.raccogli(JSON.parse(JSON.stringify(dopo)),nuova),dopo)
 a.equal(nuova.bestiario,undefined)
})
