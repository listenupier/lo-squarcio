const test=require('node:test'),a=require('node:assert/strict')
const K=require('../js/codice5e')
test('scoperte cumulative, nessun effetto sulla partita o sulle letture private',()=>{
 const s={c:{crepa:{condivise:[]},viaHaldrim:'scolo',segni:{c03_aldous_con_voi:1}}}
 const p={famiglio:'nebbia',debitoFondo:12,hp:3,scaglie:4,background:'predone'}
 const prima=JSON.stringify([s,p])
 const v=K.raccogli(['inesistente','crepa','crepa'],s,p)
 a.deepEqual(v.sort(),['aldous','crepa','gatto','grata','patto'])
 a.equal(prima,JSON.stringify([s,p]))
 a.deepEqual(K.raccogli(v,{c:{}},null).sort(),v)
 a.equal(K.pagine(v).length,5)
 a.equal(K.pagine([]).length,0)
})
test('salvataggio vecchio o corrotto, nessuna voce senza evento',()=>{
 a.deepEqual(K.raccogli({},null,null),[])
 a.equal(K.pagine(['constructor','__proto__']).length,0)
 a.deepEqual(K.raccogli(null,{c:{viaHaldrim:'persa'}},{}),[])
})
test('Haldrim: solo una vittoria sul singolo nemico lascia una pagina, mai le difese',()=>{
 const B=require('../js/bestiario5e'),s={c:{}};
 const sc={creature:{uno:{tipoMostro:'veyrn',lato:'nemico',stato:'attivo'}}};
 B.incontra(s,sc);B.prova(sc,sc.creature.uno,'tagliente');
 a.deepEqual(K.raccogli([],s),[]);
 sc.creature.uno.stato='morto';B.chiudi(s,sc);
 const note=K.raccogli([],s);a.deepEqual(note,['traccia_veyrn']);
 const t={c:{}},vuoto=JSON.stringify(t);
 a.deepEqual(K.raccogli(note,t),note);a.equal(JSON.stringify(t),vuoto);
 a.deepEqual(Object.keys(K.pagine(note)[0]),['id','titolo','testo']);
 a.deepEqual(K.raccogli([],{c:{},bestiario:{sodd:{b:'1'}}}),[]);
});
