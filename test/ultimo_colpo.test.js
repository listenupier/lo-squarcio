'use strict';
const test=require('node:test'),assert=require('node:assert');
globalThis.SQ_DATA=require('../js/data.js');
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),V2=require('../js/content/campagna_v2.js'),NV=require('../js/dnd5e/nemici-v2.js');
const vm=require('vm'),fs=require('fs');const ctx={};vm.createContext(ctx);for(const f of ['vault_v2_storia','eventi','png','varie'])vm.runInContext(fs.readFileSync('js/content/'+f+'.js','utf8'),ctx);
const A=V2.adatta(ctx.SQ_VAULT_V2,NV);ctx.SQ_STORIA1={capitoli:A.capitoli,scene:A.scene};ctx.SQ_STORIA2={capitoli:[],scene:[],finali:A.finali};ctx.SQ_STORIA3={capitoli:[],scene:[]};C.carica(ctx);
test('ultimo colpo: con l\'interfaccia lo scontro finito resta visibile un momento, poi si chiude da solo',()=>{
 const S=C.nuova('Fine');const p=R5.creaDaArchetipo('muro',{id:'p0',owner:'d0',nome:'P0'});p.v5e=true;p.genere='m';p.gilda='cavatore';p.lumite=20;p.zaino=[];C.applica(S,{type:'unisci',pg:p},{dev:'d0'});
 S.fase='mappa';SQ._.iniziaCombattimento(S,[['veyrn']],'evento');const s=S.combat5e.scontro;s.finito=true;s.esito='vittoria';
 SQ.attesaFine=900;const t=Date.now();
 try{assert.equal(SQ.tick5e(S,t),'nulla');assert.ok(S.combat5e,'ancora in campo');assert.equal(SQ.tick5e(S,t+500),'nulla');assert.equal(SQ.tick5e(S,t+901),null);assert.ok(!S.combat5e,'chiuso');}
 finally{SQ.attesaFine=0}
});
test('la vittoria resta scritta anche se subito dopo si apre una scena',()=>{
 const S=C.nuova('Fine2');const p=R5.creaDaArchetipo('muro',{id:'p0',owner:'d0',nome:'P0'});p.v5e=true;p.genere='m';p.gilda='cavatore';p.lumite=20;p.zaino=[];C.applica(S,{type:'unisci',pg:p},{dev:'d0'});
 S.fase='mappa';S.c.fase='gioco';S.c.dopo=Object.keys(C.SCENE)[1];SQ._.iniziaCombattimento(S,[['veyrn']],'evento');const s=S.combat5e.scontro;s.finito=true;s.esito='vittoria';
 C.applica(S,{type:'tick'},{dev:'host'});
 assert.equal(S.c.fase,'scena');assert.match(S.flash.vinto||'',/XP/);
});
