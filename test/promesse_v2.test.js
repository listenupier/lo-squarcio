/* La pagina «Debiti e promesse» (js/content/promesse_v2.js). */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
globalThis.SQ_DATA=require('../js/data.js');
const C=require('../js/campagna.js'),V2=require('../js/content/campagna_v2.js'),NV=require('../js/dnd5e/nemici-v2.js'),P=require('../js/content/promesse_v2.js'),D=require('../js/dnd5e/data5e.js');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/content/vault_v2_storia.js'),'utf8'),ctx);
const A=V2.adatta(ctx.SQ_VAULT_V2,NV);ctx.SQ_STORIA1={capitoli:A.capitoli,scene:A.scene};ctx.SQ_PERSONALI=require('../js/content/personali_v2.js');C.carica(ctx);
test('ogni voce nasce e si chiude con una scelta che esiste, e mai prima di nascere',()=>{
 for(const x of P.VOCI){assert.ok(C.SEGNI[x.segno],x.segno);for(const f of x.fine){assert.ok(C.SEGNI[f.segno],f.segno);assert.ok(['saldato','rotto'].includes(f.esito));assert.ok(f.segno.slice(1,3)>=x.segno.slice(1,3))}}
 for(const [bg,pre] of P.PASSATO){assert.ok(D.BACKGROUND.some(b=>b.id===bg));assert.ok(C.SEGNI[pre+'_saldo'],pre)}
});
test('all\'inizio la pagina è vuota; una scelta apre la voce, un\'altra la chiude',()=>{
 assert.deepEqual(P.elenco({},[]),[]);
 let g=P.elenco({c03_aldric_debito:1},[]);assert.equal(g.length,1);assert.equal(g[0].titolo,'Dovete');assert.equal(g[0].voci[0].esito,'aperto');assert.equal(g[0].voci[0].cap,3);
 g=P.elenco({c03_aldric_debito:1,c19_debito_rifiutato:1},[]);assert.equal(g[0].voci[0].esito,'rotto');
 g=P.elenco({c03_aldric_debito:1,c19_debito_rifiutato:1,c11_sangue_preso:1},[]);assert.equal(g[0].voci[0].chi,'Un Selvano','le voci aperte stanno prima');
});
test('il passato compare con il nome di chi lo porta',()=>{
 const pgs=[{nome:'Maren',background:'chirurgo'}];assert.deepEqual(P.elenco({pers_arch_detto:1},pgs),[]);
 assert.equal(P.elenco({pers_chir_x:1},pgs)[0].voci[0].chi,'Maren');assert.equal(P.elenco({pers_chir_x:1,pers_chir_saldo:1},pgs)[0].voci[0].esito,'saldato');
});
