const test=require('node:test'),assert=require('node:assert/strict');
const V=require('../js/content/vault_v2_storia.js').SQ_VAULT_V2,{adatta}=require('../js/content/campagna_v2.js');
const NV=require('../js/dnd5e/nemici-v2.js'),K=require('../js/content/conseguenze_v2.js'),F=require('../js/content/finali_v2.js');
const D5=require('../js/dnd5e/data5e.js');
const camp=adatta(V,NV),scena=Object.fromEntries(camp.scene.map(s=>[s.id,s]));
const segniDi=sc=>sc.scelte.flatMap(o=>[o.ok,o.ko]).filter(Boolean).flatMap(e=>[e.segno,...(e.segni||[])]).filter(Boolean);
/* c21_ilwen_salvata: dal 2 gennaio 2027 Ilwen muore sempre; resta solo nelle partite già salvate */
const creabili=new Set(['c21_ilwen_salvata',...camp.scene.flatMap(segniDi),...require('../js/content/esplora_v2.js').segni()]);

test('ogni conseguenza punta a una scena vera e a segni che il gioco crea davvero',()=>{
 for(const t of K.TESTI){assert.ok(scena[t.scena],t.scena);
  for(const s of [t.req.segno,t.req.nonSegno].filter(Boolean))assert.ok(creabili.has(s),t.scena+' legge '+s)}
 for(const id of [...K.CITTA,...Object.keys(K.SCELTE)])assert.ok(scena[id],id);
});

test('le scelte aggiunte portano dove portano le altre e conservano lo scontro',()=>{
 for(const [id,m] of Object.entries(K.SCELTE)){const s=scena[id].scelte,n=(m.aggiunte||[]).length,base=s.slice(0,s.length-n),dest=new Set(base.flatMap(o=>[o.ok,o.ko].filter(Boolean).map(e=>e.vai||o.vai)));
  for(const o of s.slice(s.length-n))for(const e of [o.ok,o.ko].filter(Boolean)){assert.ok(dest.has(e.vai),id);assert.equal(!!e.scontro,!!base[0].ok.scontro,id)}}
});

test('i testi cambiano secondo le scelte passate',()=>{
 const ok=segni=>r=>(!r.segno||segni.includes(r.segno))&&(!r.nonSegno||!segni.includes(r.nonSegno));
 const base=K.testoScena(scena.c21_dopo,ok([]));
 assert.equal(base,scena.c21_dopo.testo);
 assert.match(K.testoScena(scena.c21_dopo,ok(['c21_ilwen_salvata'])),/Ilwen si siede in terra, viva/);
 assert.equal(K.testoScena(scena.c21_dopo,ok(['c21_ilwen_salvata','c21_nome_bruciato'])),base);
 assert.ok(K.testoScena(scena.c01_risalita,ok(['c01_cassa_aperta'])).startsWith(scena.c01_risalita.testo));
});

test('tutti i 31 finali si raggiungono con segni e background che esistono nel gioco',()=>{
 const usati=['c24_sigillo_condiviso','c23_nomi_detti','c21_ilwen_salvata','c16_maelis_tradita','c19_debito_pagato','c24_inganno'];
 const custoditi={c03_lumite_intatta:1,c07_nomi_letti:1,c09_nome_tenuto:1,c13_testimone_liberato:1,c18_nome_pronunciato:1};
 const nome=segniDi(scena.c24_nome);
 for(const s of [...usati,...nome])assert.ok(creabili.has(s),s);
 const visti=new Set();
 for(const bg of D5.BACKGROUND)for(const n of new Set(nome))for(let m=0;m<64;m++)for(const st of [0,2])for(const san of [10,60]){
  const segni={[n]:1,...custoditi};usati.forEach((u,i)=>{if(m>>i&1)segni[u]=1});
  visti.add(F.selezionaFinale({c:{segni},membri:['a'],pgs:{a:{stato:'ok',background:bg.id,san,stigmi:Array(st).fill('x')}}}).n)}
 const mancano=F.FINALI.map(f=>f.n).filter(n=>!visti.has(n));
 assert.deepEqual(mancano,[]);
});

test('il Sangue Morrel riceve il proprio finale',()=>{
 assert.equal(F.selezionaFinale({c:{segni:{c24_nome_proprio:1}},membri:['a'],pgs:{a:{stato:'ok',background:'sangue',san:60}}}).id,'f05_chiudi_morrel');
});
