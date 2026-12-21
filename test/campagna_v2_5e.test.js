/* Campagna v2 completa con PG 5e: verifica il flusso (gli scontri sono vinti d'ufficio, il bilanciamento è in bilanciamento5e). */
const test=require('node:test'),assert=require('node:assert');
test('v2 completa con PG 5e: 24 capitoli, scontri secondo il ritmo, epilogo',()=>{
globalThis.SQ_DATA=require('../js/data.js');
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),V2=require('../js/content/campagna_v2.js'),NV=require('../js/dnd5e/nemici-v2.js');
const vm=require('vm'),fs=require('fs');const ctx={};vm.createContext(ctx);for(const f of ['vault_v2_storia','eventi','png','varie'])vm.runInContext(fs.readFileSync('js/content/'+f+'.js','utf8'),ctx);
const A=V2.adatta(ctx.SQ_VAULT_V2,NV);ctx.SQ_STORIA1={capitoli:A.capitoli,scene:A.scene};ctx.SQ_STORIA2={capitoli:[],scene:[],finali:A.finali};ctx.SQ_STORIA3={capitoli:[],scene:[]};C.carica(ctx);
let seed=7;SQ.rng=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const S=C.nuova('Sim');
['muro','corda','ombra'].forEach((a,i)=>{const p=R5.creaDaArchetipo(a,{id:'p'+i,owner:'d'+i,nome:'P'+i});p.v5e=true;p.genere='m';p.gilda='cavatore';p.lumite=20;p.zaino=p.zaino||[];C.applica(S,{type:'unisci',pg:p},{dev:'d'+i})});
let passi=0,scontri=0,capVisti=new Set(),blocco=null;const nemici=[];
while(S.c.fase!=='epilogo'&&passi<5000){passi++;capVisti.add(S.c.cap);
 if(S.combat5e){scontri++;nemici.push(S.c.cap+1+':'+S.combat5e.nemici.map(n=>n.id).join('+'));const st=S.combat5e;for(const c of Object.values(st.scontro.creature))if(c.lato!=='pg'){c.hp=0;c.stato='morto'}st.scontro.finito=true;st.scontro.esito='vittoria';SQ._.fine5e(S);continue}
 if(S.combat){blocco='combat legacy';break}
 const m=SQ.attivi(S);if(!m.length){blocco='nessuno attivo, fase '+S.c.fase;break}
 const v=C.votazione(S);if(!v){blocco='nessuna votazione: '+S.fase+'/'+S.c.fase+' scena '+S.c.scena+' dopo '+S.c.dopo;break}
 if(v.tipo==='pronti'){m.forEach(p=>{if(!S.c.pronti[p.id])C.applica(S,{type:'pronto',pid:p.id},{dev:p.owner})});continue}
 if(v.tipo==='avanti'){C.applica(S,{type:'avanti',pid:m[0].id},{dev:m[0].owner});continue}
 if(v.tipo==='scena'){const o=C.scelte(S,C.scena(S));const x=o[passi%o.length];m.forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:x.i},{dev:p.owner}));continue}
 if(v.tipo==='strada'){const r=SQ.raggiungibili(S);m.forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:r[0]},{dev:p.owner}));continue}
 if(v.tipo==='riposo'){m.forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:1},{dev:p.owner}));continue}
 blocco='votazione '+v.tipo;break}
assert.equal(blocco,null);assert.equal(S.c.fase,'epilogo');assert.equal(capVisti.size,24);/* fino a cinque scontri si evitano imboccando un bivio (js/content/bivi_v2.js) */assert.ok(scontri>=24+(require('../js/content/ritmo_v2.js').SCONTRI_PER_CAPITOLO>=2?23:0)-5,'scontri: '+scontri);
});
