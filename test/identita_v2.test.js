/* Scelte aperte da origine, classe e razza (js/content/identita_v2.js). */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
globalThis.SQ_DATA=require('../js/data.js');
const D=require('../js/dnd5e/data5e.js'),C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),NV=require('../js/dnd5e/nemici-v2.js');
const V2=require('../js/content/campagna_v2.js'),I=require('../js/content/identita_v2.js');
const ctx={};vm.createContext(ctx);for(const f of['vault_v2_storia','png','varie'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/content/'+f+'.js'),'utf8'),ctx);
const A=V2.adatta(ctx.SQ_VAULT_V2,NV);ctx.SQ_STORIA1={capitoli:A.capitoli,scene:A.scene};ctx.SQ_STORIA2={capitoli:[],scene:[],finali:A.finali};ctx.SQ_STORIA3={capitoli:[],scene:[]};C.carica(ctx);
const di=id=>A.scene.find(s=>s.id===id);
function tavolo(req){const S=C.nuova('Identità');['muro','scintilla'].forEach((a,i)=>{const p=R5.creaDaArchetipo(a,{id:'p'+i,owner:'d'+i,nome:['Uno','Due'][i]});p.v5e=true;p.genere='m';p.gilda='cavatore';p.lumite=20;p.zaino=p.zaino||[];p.classe='nessuna';p.razza='nessuna';p.background=null;C.applica(S,{type:'unisci',pg:p},{dev:'d'+i})});
 S.pgs.p1.classe='nessuna';S.pgs.p0.classe='nessuna';S.pgs.p0.razza=S.pgs.p1.razza='nessuna';if(req){if(req.bg)S.pgs.p1.background=req.bg;if(req.classe)S.pgs.p1.classe=req.classe;if(req.razza)S.pgs.p1.razza=req.razza}return S}
const inScena=(S,id)=>{const cap=A.capitoli.findIndex(c=>c.id===di(id).cap);S.c.cap=cap;S.strato=A.capitoli[cap].strato;S.c.fase='scena';S.c.scena=id;S.c.esito=null;S.fase='mappa'};
const parole=t=>t.split(/\s+/).length;

test('ogni origine ha almeno sei scelte sue, ogni classe e ogni razza almeno una',()=>{
 for(const b of D.BACKGROUND)assert.ok(I.IDENTITA.filter(x=>x.req.bg===b.id).length>=6,b.id);
 for(const k in D.CLASSI)assert.ok(I.IDENTITA.some(x=>x.req.classe===k),k);
 for(const k in D.RAZZE)assert.ok(I.IDENTITA.some(x=>x.req.razza===k),k);
 for(const x of I.IDENTITA){if(x.req.bg)assert.ok(D.BACKGROUND.some(b=>b.id===x.req.bg));if(x.req.classe)assert.ok(D.CLASSI[x.req.classe]);if(x.req.razza)assert.ok(D.RAZZE[x.req.razza])}
});
test('ogni capitolo ne ha almeno una, e mai due nella stessa scena',()=>{
 const scene=I.IDENTITA.map(x=>x.scena);assert.equal(new Set(scene).size,scene.length);
 for(const c of A.capitoli)assert.ok(I.IDENTITA.some(x=>di(x.scena).cap===c.id),c.id);
});
test('tutte le scene: ogni uscita di una scelta d\'identità esiste e segue la strada dichiarata',()=>{
 const ids=new Set(A.scene.map(s=>s.id));let viste=0;
 for(const s of A.scene)for(const o of s.scelte.filter(o=>o.identita)){viste++;const x=I.IDENTITA.find(x=>x.scena===s.id),b=s.scelte[x.come].ok;
  assert.ok(ids.has(o.ok.vai)||/^fine_/.test(o.ok.vai),s.id+' → '+o.ok.vai);assert.equal(o.vai,o.ok.vai);assert.equal(o.prova,null);
  assert.equal(!!o.ok.scontro,!!b.scontro&&!x.pace,s.id);
  if(b.segno&&!x.ok.vai&&x.ok.segno===undefined)assert.ok([o.ok.segno,...(o.ok.segni||[])].includes(b.segno),s.id)}
 assert.equal(viste,I.IDENTITA.length);
});
test('i testi rispettano il tono e dicono il nome di chi agisce',()=>{
 const V=/\b(Orlo|Taglio|Squarcio|oscur[oaie]|terribil\w+|misterios\w+|antic[oah]\w*|epic[oa]|inquietant\w+|sinistr[oa] presenza)\b/i;
 for(const x of I.IDENTITA){const t=[x.t,x.ok.testo,x.poi&&x.poi[1]].filter(Boolean).join(' ');
  assert.ok(!V.test(t),x.scena);assert.ok(!/[—→]/.test(t),x.scena);assert.ok(/\{eroe\}/.test(x.t),x.scena);assert.ok(parole(x.t)<=9,x.t);assert.ok(parole(x.ok.testo)<=60,x.scena+' '+parole(x.ok.testo))}
});
test('la scelta compare solo se al tavolo c\'è quella persona, e agisce lei',()=>{
 for(const x of I.IDENTITA){
  let S=tavolo();inScena(S,x.scena);assert.ok(!C.scelte(S,C.scena(S)).some(o=>o.identita),x.scena+' senza');
  S=tavolo(x.req);inScena(S,x.scena);const o=C.scelte(S,C.scena(S)).find(o=>o.identita);assert.ok(o,x.scena);
  assert.ok(o.t.includes('Due')&&!o.t.includes('{'),o.t);assert.equal(o.apre.id,'p1');
  for(const p of['p0','p1'])C.applica(S,{type:'voto',pid:p,v:o.i},{dev:S.pgs[p].owner});
  assert.ok(S.c.esito,x.scena);assert.equal(S.c.esito.chi,'Due');assert.ok(!/[{}]/.test(S.c.esito.testo+S.c.esito.scelta),x.scena);
  if(x.ok.segno)assert.ok(S.c.segni[x.ok.segno])}
});
test('se quella persona è a terra la porta resta chiusa',()=>{
 const S=tavolo({bg:'chirurgo'});inScena(S,'c02_cella');S.pgs.p1.stato='morto';assert.ok(!C.scelte(S,C.scena(S)).some(o=>o.identita));
});
test('le frasi che tornano compaiono solo dopo quella scelta, con il nome giusto',()=>{
 for(const x of I.IDENTITA.filter(x=>x.poi)){const S=tavolo(x.req);inScena(S,x.poi[0]);const prima=C.testo(S,C.scena(S).testo);
  const g=[x.ok.segno,...(x.ok.segni||[])].find(s=>/^id_/.test(s||''));S.c.segni[g]=1;const dopo=C.testo(S,C.scena(S).testo);
  assert.ok(dopo.length>prima.length,x.poi[0]);assert.ok(!/[{}]/.test(dopo));assert.ok(+di(x.poi[0]).cap.slice(1)>=+di(x.scena).cap.slice(1));if(/\{/.test(x.poi[1]))assert.ok(dopo.includes('Due'))}
 for(const b of D.BACKGROUND)assert.ok(b.id==='x'||I.IDENTITA.some(x=>x.req.bg===b.id&&x.poi),b.id);
});
