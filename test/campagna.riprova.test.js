const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
globalThis.SQ_DATA=require('../js/data.js');
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),V2=require('../js/content/campagna_v2.js'),NV=require('../js/dnd5e/nemici-v2.js'),E5=require('../js/dnd5e/esplora5e.js');
const ctx={};vm.createContext(ctx);for(const f of ['vault_v2_storia','png','varie'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/content/'+f+'.js'),'utf8'),ctx);
const A=V2.adatta(ctx.SQ_VAULT_V2,NV);ctx.SQ_STORIA1={capitoli:A.capitoli,scene:A.scene};ctx.SQ_STORIA2={capitoli:[],scene:[],finali:A.finali};ctx.SQ_STORIA3={capitoli:[],scene:[]};C.carica(ctx);

const calmo=S=>!!S.combat5e&&E5.calmo(S.combat5e.scontro);
function finoAlPrimoScontro(){
 const S=C.nuova('Prova');const p=R5.creaDaArchetipo('muro',{id:'p0',owner:'d',nome:'Borin'});Object.assign(p,{v5e:true,genere:'m',gilda:'cavatore',lumite:20,zaino:[]});
 const app=a=>C.applica(S,{pid:'p0',...a},{dev:'d'});app({type:'unisci',pg:p});app({type:'pronto'});
 for(let i=0;i<60&&(!S.combat5e||calmo(S));i++){if(calmo(S))chiudi(S,app,'vittoria');else if(S.c.esito)app({type:'avanti'});else app({type:'voto',v:C.scelte(S,C.scena(S))[0].i})}
 assert.ok(S.combat5e);return {S,app};
}
const chiudi=(S,app,esito)=>{const s=S.combat5e.scontro;s.finito=true;s.esito=esito;C.applica(S,{type:'tick'},{dev:'host'})};

test('dopo una sconfitta si torna allo stesso scontro e poi la storia prosegue',()=>{
 const {S,app}=finoAlPrimoScontro();const dopo=S.c.dopo,nem=S.combat5e.nemici.map(n=>n.id);
 chiudi(S,app,'sconfitta');assert.equal(S.c.fase,'citta');assert.ok(S.c.ritorno);
 app({type:'pronto'});assert.ok(S.combat5e,'si riparte dallo scontro');assert.deepEqual([S.combat5e.nemici[0].id,S.combat5e.nemici.length],[nem[0],nem.length]);assert.equal(S.combat5e.scontro.esplora.luogo,'c01_haldrim');assert.equal(S.c.dopo,dopo);
 chiudi(S,app,'vittoria');assert.equal(S.c.ritorno.da,dopo,'la scena dopo si apre nel suo luogo');assert.equal(S.combat5e.scontro.esplora.luogo,'c01_ritorno');
});

test('dalla seconda sconfitta di fila i nemici sono più deboli',()=>{
 const {S,app}=finoAlPrimoScontro();const vita=()=>[...Object.values(S.combat5e.scontro.creature),...(S.combat5e.scontro.esplora?.agguato||[]),...(S.combat5e.scontro.esplora?.arrivi||[]),...Object.values(S.combat5e.scontro.esplora?.nascosti||{}).flat()].filter(c=>c.lato!=='pg').reduce((a,c)=>a+c.hpMax,0);const v0=vita();
 for(let i=0;i<2;i++){chiudi(S,app,'sconfitta');app({type:'pronto'})}
 assert.ok(vita()<v0,vita()+' < '+v0);
});

test('Modalità Onore: la disfatta nello scontro tattico chiude la campagna, il copione non riprende',()=>{
 const {S,app}=finoAlPrimoScontro();assert.ok(app({type:'onore'}),'non si cambia a scontro aperto');S.onore=true;
 chiudi(S,app,'sconfitta');assert.equal(S.c.fase,'epilogo');
 for(let i=0;i<3;i++)C.applica(S,{type:'tick'},{dev:'host'});app({type:'pronto'});
 assert.equal(S.c.fase,'epilogo');assert.equal(S.c.scena,null);assert.equal(S.combat5e??null,null);
});
