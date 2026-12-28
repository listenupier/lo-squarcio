/* L'epilogo raccoglie solo cose successe e non smentisce il finale. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
globalThis.SQ_DATA=require('../js/data.js');
const C=require('../js/campagna.js'),V2=require('../js/content/campagna_v2.js'),NV=require('../js/dnd5e/nemici-v2.js'),E=require('../js/content/epilogo_v2.js'),F=require('../js/content/finali_v2.js'),P=require('../js/content/personali_v2.js');
const gruppo=(segni,altro={},n=3)=>{const pgs={};for(let i=0;i<n;i++)pgs['p'+i]={id:'p'+i,nome:'Eroe'+i,stato:'ok',san:40,sanMax:60,background:['archivista','esule','sangue','predone','cacciatore','chirurgo'][i%6],...(altro.pg||{})};return{nome:'Prova',membri:Object.keys(pgs),pgs,bestiario:{},giorno:3,c:{segni,giochi:{},personali:[],eroi:{},...(altro.c||{})}}};
test('ogni segno letto dall\'epilogo esiste davvero nella storia',()=>{
 const ctx={};vm.createContext(ctx);for(const f of['vault_v2_storia','eventi','png','varie'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/content/'+f+'.js'),'utf8'),ctx);
 const testo=JSON.stringify(V2.adatta(ctx.SQ_VAULT_V2,NV).scene)+fs.readFileSync(path.join(__dirname,'../js/content/giochi_v2.js'),'utf8')+JSON.stringify(P);
 for(const f of E.FILI)for(const x of f.v)for(const s of x.se)assert.ok(testo.includes(s),s);
 for(const [bg,q] of Object.entries(E.PASSATI)){assert.ok(P.some(p=>p.sfondo===bg&&p.id==='pers_'+q[0]+'_3'),bg);assert.ok(testo.includes('pers_'+q[0]+'_saldo'),bg)}
});
test('un filo dà una riga sola, e chi il finale perde non compare',()=>{
 const S=gruppo({c21_corda_divisa:1,c19_vael_con_voi:1,c10_uomo_lasciato:1,c10_condannato_salvo:1,c15_ysolde_tenuta:1});
 for(const f of F.FINALI){const e=E.epilogo(S,f),t=e.fili.join(' '),d=f.testo+f.perdita;for(const [n,r] of[['Ilwen','Ilwen'],['Aldous','Aldous'],['Aldric','Vael']])if(d.includes(n))assert.ok(!t.includes(r),f.id+' '+n);assert.equal(e.fili.filter(x=>x.includes('rogo')).length,1)}
 assert.ok(!E.epilogo(gruppo({c21_corda_divisa:1,c24_nome_ilwen:1}),null).fili.length);
});
test('otto eroi, otto righe diverse; con il nome dato via nessuno è raccontato',()=>{
 const e=E.epilogo(gruppo({},{},8),null).eroi.map(x=>x.testo.replace(/Eroe\d/g,''));assert.equal(new Set(e).size,8);assert.ok(e.every(t=>t&&!t.includes('{n}')));
 const s=E.epilogo(gruppo({c24_tutti_nomi:1}),null);assert.ok(s.senzaNome);assert.ok(s.eroi.every(x=>!x.testo));
});
test('il passato chiuso o il reperto tenuto si ritrovano nella riga dell\'eroe giusto',()=>{
 const c={personali:['pers_arch_3'],eroi:{archivista:'p0'}};assert.match(E.epilogo(gruppo({pers_arch_saldo:1},{c}),null).eroi[0].testo,/Velmar/);assert.match(E.epilogo(gruppo({},{c}),null).eroi[0].testo,/Indice/);
});
test('il racconto da mandare ha titolo, compagnia e nomi, senza codici',()=>{
 const t=E.racconto(gruppo({c03_nave_salva:1}),F.FINALI[0],F.FINALI[0].titolo,F.FINALI[0].testo);assert.match(t,/Il registro bruciato \(finale 1 di 31\)/);assert.match(t,/Eroe2/);assert.ok(!/undefined|\{n\}|c03_/.test(t));
});
