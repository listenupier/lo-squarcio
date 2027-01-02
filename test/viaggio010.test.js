'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const ES = require('../js/dnd5e/esplora5e.js');
const { LUOGHI, STORIA } = require('../js/content/esplora_v2.js');
const CB = require('../js/dnd5e/combat5e.js');
const L5 = require('../js/scontro5e-live.js');
const DEMO = require('../js/scontro5e-demo.js');
const R5 = require('../js/dnd5e/rules5e.js');

const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js'), C = require('../js/campagna.js'), V2 = require('../js/content/campagna_v2.js'), NV = require('../js/dnd5e/nemici-v2.js');
const ctx = {}; vm.createContext(ctx); for (const f of ['vault_v2_storia', 'png', 'varie']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/content/' + f + '.js'), 'utf8'), ctx);
const A = V2.adatta(ctx.SQ_VAULT_V2, NV); Object.assign(ctx, { SQ_STORIA1: { capitoli: A.capitoli, scene: A.scene }, SQ_STORIA2: { capitoli: [], scene: [], finali: A.finali }, SQ_STORIA3: { capitoli: [], scene: [] } });
function campagna(n = 2) { C.carica(ctx); const S = C.nuova('T'); for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, owner: 'd' + i, nome: 'P' + i }); Object.assign(p, { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 20, zaino: [] }); C.applica(S, { type: 'unisci', pg: p }, { dev: 'd' + i }); } for (let i = 0; i < n; i++) C.applica(S, { type: 'pronto', pid: 'p' + i }, { dev: 'd' + i }); return S; }
const TIPI = ['muro', 'ombra', 'corda', 'scintilla', 'segnato', 'muro', 'ombra', 'corda'];
const SEG=require('../js/segreti'),CA=require('../js/campo5e');
function trasferisci(S,dev){
 const copia=SEG.riapri(JSON.parse(JSON.stringify(SEG.perTelefono(S,dev))));
 copia.ospite=dev;copia.assenti={};return copia;
}
function viaggio(n,via,seed){
 let z=seed,prev=SQ.rng,old=Math.random,azione=CB.azione,cera=0,casse=0,luoghi=[];
 SQ.rng=Math.random=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296);
 CB.azione=(s,a,...args)=>{
  if(a.tipo==='esamina'&&a.id==='cassa')a={...a,via};
  const r=azione(s,a,...args);
  if(r.ok&&a.tipo==='esamina'){if(a.id==='cera')cera++;if(a.id==='cassa')casse++}
  return r;
 };
 try{
 let S=campagna(n);
 for(let t=0;t<40&&S.c.cap===0;t++){
  if(S.combat5e){
   const st=S.combat5e,s=st.scontro,rng=L5.rngDi(st);
   luoghi.push(s.esplora?.luogo);
   for(let j=0;j<800&&!s.finito;j++){
    const d={scontro:s,log:st.log,eventi:st.eventi,selezione:null,modo:null};
    DEMO.giocaAssente(d,rng);
    if(!s.finito&&CB.attivo(s).lato!=='pg')DEMO.giocaMostri(d,rng);
   }
   assert(s.finito);SQ._.fine5e(S);C.applica(S,{type:'tick'},{dev:'host'});
   S=trasferisci(S,'d'+(n-1));
   if(s.esito!=='vittoria'){
    assert(!S.c.segni.c01_cassa_aperta&&!S.c.segni.c01_cassa_sigillata);
    return ['KO',cera,casse];
   }
  }else{
   const da=S.c.scena;
   if(C.votazione(S)?.tipo==='avanti')C.applica(S,{type:'avanti',pid:'p0',da},{dev:'d0'});
   else {
    const v=C.scelte(S,C.scena(S))[0].i;
    for(const pid of S.membri)C.applica(S,{type:'voto',pid,v,da},{dev:S.pgs[pid].owner});
   }
  }
 }
 assert.equal(S.c.cap,1);assert(cera>0);assert.equal(casse,1);
 assert.deepEqual(luoghi,['c01_aldrenn','c01_haldrim','c01_ritorno']);
 const agir=(id,i)=>C.applica(S,{type:'notte',id,cap:1,pid:'p'+i},{dev:'d'+i});
 const ids=['scheggia','impronta'];assert(agir(ids[1-via],0));assert(!agir(ids[via],n-1));
 S=trasferisci(S,'d0');assert(agir(ids[via],0));assert.equal(CA.memoria(S).length,1);
 assert.equal(S.pgs['p'+(n-1)].zaino.at(-1),via?'sigillo_cera':'impacco_scolo');
 return ['OK',cera,casse,S.pgs.p0.lumite];
 }finally{SQ.rng=prev;Math.random=old;CB.azione=azione}
}
for(const n of [1,3,5])for(const via of [0,1])test('Cassa fino alla sosta '+n+' via '+via,()=>{
 let vinte=0;for(let k=1;k<=5;k++){const esito=viaggio(n,via,k);console.log(n,via,k,esito);if(esito[0]==='OK')vinte++}assert(vinte>=3)
})
