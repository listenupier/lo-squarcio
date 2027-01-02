'use strict';
/* Le correzioni di canone (2 gennaio 2027): i testi si correggono davvero, e le scelte tornano dove devono. */
const test=require('node:test'),a=require('node:assert/strict');
globalThis.SQ_DATA=require('../js/data.js');
const V=require('../js/content/vault_v2_storia.js').SQ_VAULT_V2,K=require('../js/content/canone_v2.js'),{adatta}=require('../js/content/campagna_v2.js');
const camp=adatta(V,require('../js/dnd5e/nemici-v2.js')),sc=Object.fromEntries(camp.scene.map(s=>[s.id,s])),base=Object.fromEntries(V.scene.map(s=>[s.id,s]));
const C=require('../js/campagna.js'),F=require('../js/content/finali_v2.js'),N=require('../js/dnd5e/nomi5e.js'),R5=require('../js/dnd5e/rules5e.js'),SQ=require('../js/rules.js');
C.carica({SQ_STORIA1:{capitoli:camp.capitoli,scene:camp.scene}});
const esiti=s=>s.scelte.flatMap(o=>[o.ok,o.ko].filter(Boolean)),segni=e=>[].concat(e.segno||[],e.segni||[]);

test('ogni correzione trova il suo testo, una volta sola',()=>{
 for(const [id,da] of K.TESTI)a.equal(base[id].testo.split(da).length,2,id+': '+da.slice(0,40));
 for(const [id,i,k] of K.ESITI)a.ok(base[id].scelte[i][k],id+' '+i+k);
 for(const id of [...Object.keys(K.LOG),...Object.keys(K.TITOLI)])a.ok(base[id],id);
});
test('capitolo 21: Ilwen non esce viva da nessuna strada',()=>{
 for(const s of camp.scene)for(const e of esiti(s))a.ok(!segni(e).includes('c21_ilwen_salvata'),s.id);
 for(const id of ['c21_cancello','c21_ossa'])for(const e of esiti(sc[id])){if(e.vai==='c21_ossa')continue;a.ok(segni(e).includes('c21_nome_bruciato'),id+': '+e.testo.slice(0,50))}
});
test('prima del 16 nessuno nomina Venn come autore del Lutto, e del corpo si parla al 18',()=>{
 for(const s of camp.scene){const n=+s.id.slice(1,3);if(!/^c\d\d_/.test(s.id))continue;
  if(['c08_pagina','c08_corpo','c13_testimone'].includes(s.id))a.ok(!/Caldrith|Venn/.test(JSON.stringify([s.testo,s.scelte])),s.id);
  if(n===8||n===15)a.ok(!/È un corpo|è un corpo|Il corpo sotto la roccia/.test(s.testo+s.titolo),s.id)}
 const st=JSON.stringify(require('../js/content/esplora_v2.js').LUOGHI||{});a.ok(!/scritto la lista: Caldrith/.test(st));
});
function tavolo(segniIn={}){const S=C.nuova('Canone');S.membri=['p0','p1'];S.membri.forEach((id,i)=>S.pgs[id]=Object.assign(R5.creaDaArchetipo('muro',{id,owner:id,nome:id}),{v5e:true,zaino:[],stato:'ok'}));Object.assign(S.c.segni,segniIn);return S}
test('il primo vuoto costa 3 Eco massimo solo a chi ha bruciato un nome, e una volta sola',()=>{
 let S=tavolo(),m=S.pgs.p0.sanMax;a.equal(N.vuoto(S,S.pgs.p0),'');a.equal(S.pgs.p0.sanMax,m);
 for(const g of ['c03_lumite_bruciata','c04_nome_dato']){S=tavolo({[g]:1});a.match(N.vuoto(S,S.pgs.p1),/−3 Eco massimo/);a.equal(S.pgs.p0.sanMax,m);const x=S.pgs.p1.sanMax;a.equal(N.vuoto(S,S.pgs.p1),'');a.equal(S.pgs.p1.sanMax,x)}
});
test('il vuoto pieno si legge solo se il nome è stato bruciato',()=>{
 const S=tavolo();S.c.cap=6;const CO=require('../js/content/conseguenze_v2.js'),ok=r=>C.requisito(S,r);
 a.match(CO.testoScena(sc.c07_sanita,ok),/Nessuno di voi ha bruciato un nome/);S.c.segni.c04_nome_dato=1;a.match(CO.testoScena(sc.c07_sanita,ok),/A Vessarak un nome lo avete bruciato/);
 a.match(CO.testoScena(sc.c09_guarigione,ok),/Ci siete tutti/);S.c.segni.c09_ferita_curata=1;a.equal(CO.testoScena(sc.c09_guarigione,ok),sc.c09_guarigione.testo);
});
test('registro dei nomi: cancellati e custoditi non si contraddicono',()=>{
 const S=tavolo({c04_nome_dato:1,c21_nome_bruciato:1,c08_bruciare_mai:1,c08_giuramento_rotto:1});let r=N.elenco(S);
 a.deepEqual(r.cancellati.map(x=>x.cap),[4,21]);a.equal(r.custoditi.length,0);
 S.c.segni.c21_nome_tenuto=1;r=N.elenco(S);a.deepEqual(r.cancellati.map(x=>x.cap),[4]);a.equal(r.custoditi[0].chi,'Ilwen Marr');
 a.deepEqual(N.elenco({}),{cancellati:[],custoditi:[]});
 const noti=new Set(Object.values(C.SCENE).flatMap(s=>esiti(s).flatMap(segni)).concat(require('../js/content/esplora_v2.js').segni()));
 for(const x of [...N.CANCELLATI,...N.CUSTODITI])a.ok(noti.has(x[0]),x[0]);
});
const fine=(g,extra={})=>F.selezionaFinale({membri:['a','b'],pgs:{a:{id:'a',stato:'ok',san:60,background:'archivista'},b:{id:'b',stato:'ok',san:60,background:'predone'}},c:{segni:g,...extra}}).n;
test('finali: chi dà il nome decide la posizione, il prigioniero venduto pesa, il nascosto vuole cinque nomi custoditi',()=>{
 a.notEqual(fine({c24_nome_proprio:1}),fine({c24_nome_proprio:1},{decide:'b'}));
 a.equal(fine({c24_nome_aldous:1}),24);a.equal(fine({c24_nome_aldous:1,c05_prigioniero_ceduto:1}),23);
 const vera={c24_nome_ysmera:1,c24_sigillo_condiviso:1,c23_nomi_detti:1},cinque={c03_lumite_intatta:1,c07_nomi_letti:1,c09_nome_tenuto:1,c13_testimone_liberato:1,c18_nome_pronunciato:1};
 a.equal(fine(vera),22);a.equal(fine({...vera,...cinque}),27);a.equal(fine({...vera,...cinque,c05_prigioniero_ceduto:1}),22);
 const {c07_nomi_letti,...quattro}=cinque;a.equal(fine({...vera,...quattro}),22);a.equal(fine({...vera,...quattro,c08_bruciare_mai:1,c08_giuramento_rotto:1}),22);
});
test('il sangue dei Morrel mostra lo Stigma prima degli altri',()=>{
 for(const [bg,n] of [['sangue',1],['predone',0]]){const S=tavolo(),p=S.pgs.p0;p.background=bg;p.sanMax=100;p.san=64;p.stigmi=[];SQ._.eco(S,p,1);a.equal(p.stigmi.length,n,bg)}
});
test('Ysmera: dopo la maschera caduta si passa sempre dal suo foglio, e ogni strada continua',()=>{
 for(const e of esiti(sc.c16_fine_atto).slice(0,3))a.equal(e.vai,'c16_foglio');
 for(const e of esiti(sc.c16_foglio)){a.equal(e.vai,'fine_capitolo');a.match(segni(e)[0],/c16_ysmera_(tenuta|davanti)/)}
});
