const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
globalThis.SQ_DATA=require('../js/data.js');
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),CB=require('../js/dnd5e/combat5e.js');
const NV=require('../js/dnd5e/nemici-v2.js'),V2=require('../js/content/campagna_v2.js'),B=require('../js/content/bivi_v2.js'),L5=require('../js/scontro5e-live.js');
const ctx={};vm.createContext(ctx);for(const f of['vault_v2_storia','png','varie'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/content/'+f+'.js'),'utf8'),ctx);
const A=V2.adatta(ctx.SQ_VAULT_V2,NV);ctx.SQ_STORIA1={capitoli:A.capitoli,scene:A.scene};ctx.SQ_STORIA2={capitoli:[],scene:[],finali:A.finali};ctx.SQ_STORIA3={capitoli:[],scene:[]};C.carica(ctx);
const di=id=>A.scene.find(s=>s.id===id);
function tavolo(n=2){const S=C.nuova('Bivi');['muro','scintilla','corda'].slice(0,n).forEach((a,i)=>{const p=R5.creaDaArchetipo(a,{id:'p'+i,owner:'d'+i,nome:'P'+i});p.v5e=true;p.genere='m';p.gilda='cavatore';p.lumite=20;p.zaino=p.zaino||[];C.applica(S,{type:'unisci',pg:p},{dev:'d'+i})});return S}
const vota=(S,i)=>Object.values(S.pgs).forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:i},{dev:p.owner}));
const inScena=(S,id,cap)=>{S.c.cap=cap;S.c.fase='scena';S.c.scena=id;S.c.esito=null;S.fase='mappa'};

test('bivi: ogni uscita porta a una scena che esiste e ogni modifica trova la sua scelta',()=>{
 const ids=new Set(A.scene.map(s=>s.id));
 for(const s of B.SCENE)for(const o of di(s.id).scelte)for(const e of[o.ok,o.ko])if(e){assert.ok(e.vai==='fine_capitolo'||ids.has(e.vai),s.id+' → '+e.vai);(e.scontro||[]).forEach(n=>assert.ok(NV.scheda(n),n))}
 for(const m of B.MODIFICHE)m.esiti.forEach(k=>assert.ok(di(m.scena).scelte[m.scelta][k],m.scena));
 for(const s of B.SCENE)assert.ok(A.scene.some(x=>x.scelte.some(o=>[o.ok,o.ko].some(e=>e&&e.vai===s.id))),s.id+' è raggiungibile');
 assert.ok(B.SCENE.every(s=>s.scelte.some(o=>!o.prova)),'c\'è sempre una via senza tiro');
});
test('bivi: richiudere la cassa evita lo scontro, aprirla no',()=>{
 for(const [i,scontro,dove] of [[1,false,'c01_travi'],[2,true,null]]){
  const S=tavolo();inScena(S,'c01_cassa',0);vota(S,i);assert.ok(S.c.esito);C.applica(S,{type:'avanti',pid:'p0'},{dev:'d0'});
  assert.equal(!!S.combat5e,scontro);if(dove)assert.equal(S.c.scena,dove)}
});
test('alleato: chi avete aiutato combatte con voi e agisce da solo',()=>{
 const S=tavolo();SQ.rng=()=>.6;S.c.segni.c03_aldous_con_voi=1;S.strato=1;inScena(S,'c03_lumite',2);vota(S,1);C.applica(S,{type:'avanti',pid:'p0'},{dev:'d0'});
 const s=S.combat5e.scontro,al=Object.values(s.creature).find(c=>c.alleato);
 assert.ok(al&&al.lato==='pg'&&al.nome==='Aldous Marr');
 for(let k=0;k<60&&!s.finito&&s.round<4;k++){const a=CB.attivo(s);assert.ok(!a.alleato,'il gioco muove l\'alleato, non resta ad aspettare');C.applica(S,{type:'s5e',k:'bottone',tipo:'fine',pid:a.id},{dev:S.pgs[a.id].owner})}
 assert.ok(S.combat5e.log.some(t=>/Aldous/.test(t)));
});
test('alleato: senza il segno non c\'è, e da solo non salva la compagnia',()=>{
 const S=tavolo();S.strato=1;inScena(S,'c03_lumite',2);vota(S,1);C.applica(S,{type:'avanti',pid:'p0'},{dev:'d0'});
 assert.ok(!Object.values(S.combat5e.scontro.creature).some(c=>c.alleato));
 const S2=tavolo();S2.c.segni.c03_aldous_con_voi=1;S2.strato=1;inScena(S2,'c03_lumite',2);vota(S2,1);C.applica(S2,{type:'avanti',pid:'p0'},{dev:'d0'});
 const s=S2.combat5e.scontro;for(const c of Object.values(s.creature))if(c.lato==='pg'&&!c.alleato){c.stato='morto';c.hp=0}
 CB.azione(s,{tipo:'fine'},{rng:()=>.5});assert.equal(s.esito,'sconfitta');
});
