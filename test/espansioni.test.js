const test=require('node:test'), a=require('node:assert/strict')
const D=require('../js/dnd5e/data5e'), M=require('../js/dnd5e/mercato5e')
test('nuove merci acquistabili e magia di soccorso',()=>{
 const p={classe:'guerriero',lumite:500,armi:[]}
 a.equal(M.compra(p,'arma:falce_corta'),null)
 a.equal(M.compra(p,'armatura:giubba_scolo'),null)
 a.equal(p.armatura,'giubba_scolo')
 a.equal(D.INCANTESIMI.filo_vitale.tipo,'cura')
})
test('spedizione ripristinabile, scelte illegali respinte e Codice senza bonus',()=>{
 const {nuova,scegli,opzioni}=require('../js/dnd5e/spedizione')
 let s=nuova()
 for(const k of ['guerriero','scolo','mago','runa','lume','patto']){
   const prima=JSON.stringify(s)
   const t=scegli(s,k)
   a.equal(JSON.stringify(s),prima)
   s=JSON.parse(JSON.stringify(t))
 }
 a.throws(()=>scegli(s,'runa'))
 while(s.fase==='lotta') s=scegli(s,'colpo')
 a.equal(s.fase,'vittoria')
 a.equal(opzioni(s).length,0)
 a.deepEqual(nuova(s.codice),nuova())
})
test('limiti delle difese e nessun cambio alle precedenti',()=>{
 const ca=require('../js/dnd5e/rules5e').calcolaCA
 for(const [armatura,valore] of Object.entries({giubba_scolo:13,brigantina:16,armatura_cuoio:15,giaco_maglia:15}))
  a.equal(ca({classe:'guerriero',armatura,stats:{DES:18}}),valore)
})
test('ogni combinazione ha una conclusione entro sei turni',()=>{
 const {nuova,scegli,opzioni}=require('../js/dnd5e/spedizione')
 let n=0
 function prova(s){
  if(s.fase==='lotta'){
   while(s.fase==='lotta')s=scegli(s,'colpo')
   a.ok(['vittoria','sconfitta'].includes(s.fase))
   a.equal(s.lumite,0)
   a.ok(s.turno<=6)
   n++
  }else for(const o of opzioni(s))prova(scegli(s,o.id))
 }
 prova(nuova())
 a.equal(n,576)
})

test('spedizione: ripresa in ogni fase e rifiuto di salvataggi incompleti o futuri',()=>{
 const E=require('../js/dnd5e/spedizione')
 let s=E.nuova()
 for(;;){
  const d=E.riprendi(JSON.parse(JSON.stringify({run:s,note:['prima','prima']})))
  a.deepEqual(d.run,s)
  a.deepEqual([...d.note],['prima'])
  const op=E.opzioni(s)
  if(!op.length)break
  s=E.scegli(s,op[0].id)
 }
 for(const v of [{versione:2},{classi:null},{codice:{}},{turno:7},{fase:'ignota'}])
  a.equal(E.riprendi({run:{...s,...v},note:[]}),null)
 a.equal(E.riprendi(null),null)
})
