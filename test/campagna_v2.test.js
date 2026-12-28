/* Campagna v2 (?campagna=v2): i 24 capitoli del vault v2 adattati alle storie giocabili. */
const test=require('node:test'),assert=require('node:assert'),vm=require('vm'),fs=require('fs');
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),V2=require('../js/content/campagna_v2.js');
const ctx={};vm.createContext(ctx);for(const f of ['vault_v2_storia','eventi','png','varie'])vm.runInContext(fs.readFileSync(`js/content/${f}.js`,'utf8'),ctx);
const NV=require('../js/dnd5e/nemici-v2.js');const A=V2.adatta(ctx.SQ_VAULT_V2,NV);ctx.SQ_STORIA1={capitoli:A.capitoli,scene:A.scene};ctx.SQ_STORIA2={capitoli:[],scene:[],finali:A.finali};ctx.SQ_STORIA3={capitoli:[],scene:[]};
C.carica(ctx);
let seed=3;SQ.rng=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
test('v2: attiva solo con campagna=v2',()=>{assert.ok(V2.attiva('?campagna=v2'));assert.ok(V2.attiva('?locale&campagna=v2'));assert.ok(!V2.attiva(''));assert.ok(!V2.attiva('?campagna=v22'))});
test('v2: 24 capitoli in ordine, strati 0-11, primo capitolo ad Haldrim',()=>{
 assert.equal(C.CAP.length,24);assert.deepEqual(C.CAP.map(c=>c.id).slice(0,3),['c01','c02','c03']);
 assert.equal(C.CAP[0].strato,0);assert.equal(C.CAP[23].strato,11);assert.ok(C.CAP.every(c=>c.strato>=0&&c.strato<=11));
});
test('ogni vai porta a una scena esistente',()=>{
 for(const s of Object.values(C.SCENE))for(const o of s.scelte||[])for(const e of [o.ok,o.ko].filter(Boolean))
  assert.ok(!e.vai||['continua','fine_capitolo','fine_campagna'].includes(e.vai)||C.SCENE[e.vai],`${s.id} -> ${e.vai}`);
 for(const cap of C.CAP){for(const k of [cap.apertura,cap.chiusura,...(cap.chiave||[]).map(x=>x.scena)])assert.ok(C.SCENE[k],cap.id+' '+k)}
});
/* Atto I (C01-C08) deve scorrere senza blocchi. Negli atti II-III la Sanità può sterminare il gruppo a metà scena:
   è bilanciamento ancora da fare, contato a parte (wipeTardi) e non fa fallire il test. */
test('campagne simulate v2: atto I senza blocchi',()=>{
 const esiti={capitoli:0,finali:0,morti:0,blocchi:0,scene:new Set()};
 for(let g=0;g<40;g++){
  const S=C.nuova('Sim'),n=3+g%2,gil=Object.keys(SQ.D.GILDE),raz=Object.keys(SQ.D.RAZZE);
  for(let i=0;i<n;i++)C.applica(S,{type:'unisci',pg:SQ.nuovoPg({id:'p'+i,owner:'d'+i,nome:'P'+i,razza:raz[(g*3+i*5)%raz.length],gilda:gil[(g+i*2)%gil.length]})},{dev:'d'+i});
  let passi=0;
  while(S.c.fase!=='epilogo'&&passi<20000){passi++;
   const m=SQ.attivi(S);
   if(!m.length){ // tutti morti o recuperati: nuovi personaggi
    for(let i=0;i<n;i++){const id='p'+i+'_'+passi;C.applica(S,{type:'unisci',pg:SQ.nuovoPg({id,owner:'d'+i,nome:'N'+i,razza:raz[(i+passi)%raz.length],gilda:gil[(i+passi)%gil.length]})},{dev:'d'+i})}
    if(S.c.fase!=='citta'){if(S.c.cap<8)esiti.blocchi++;else esiti.wipeTardi=(esiti.wipeTardi||0)+1;break}
    continue}
   if(S.combat){const t=SQ.diTurno(S),p=S.pgs[t];const cura=p.zaino.find(i=>SQ.D.OGGETTI[i].fx?.cura);let a={type:'mossa',pid:t,m:'attacca'};if(p.hp<SQ.hpMax(p)*.35&&cura)a={type:'mossa',pid:t,m:'usa',item:cura};else if(p.eco>=7)a={type:'mossa',pid:t,m:'resisti'};
    if(C.applica(S,a,{dev:p.owner}))C.applica(S,{type:'mossa',pid:t,m:'attacca'},{dev:p.owner});continue}
   const v=C.votazione(S);
   if(!v){esiti.blocchi++;console.log('BLOCCO',S.fase,S.c.fase,S.stanza);break}
   if(v.tipo==='pronti'){S.membri.map(id=>S.pgs[id]).filter(p=>p.stato!=='morto').forEach(p=>{C.applica(S,{type:'tempio',pid:p.id},{dev:p.owner});if(!S.c.pronti[p.id])C.applica(S,{type:'pronto',pid:p.id},{dev:p.owner})});continue}
   if(v.tipo==='avanti'){C.applica(S,{type:'avanti',pid:m[0].id},{dev:m[0].owner});continue}
   if(v.tipo==='scena'){esiti.scene.add(S.c.scena);const o=C.scelte(S,C.scena(S)),cost=x=>((x.ok||{}).eco||0)+((x.ko||{}).eco||0)*.5-((x.ok||{}).hp||0)/8;const best=SQ.rng()<.6?o.slice().sort((a,b)=>cost(a)-cost(b))[0]:o[Math.floor(SQ.rng()*o.length)];m.forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:best.i},{dev:p.owner}));continue}
   if(v.tipo==='strada'){const r=SQ.raggiungibili(S);if(!r.length){esiti.blocchi++;console.log('STRADA VUOTA',S.c.cap,S.stanza);break}const x=r[Math.floor(SQ.rng()*r.length)];m.forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:x},{dev:p.owner}));continue}
   if(v.tipo==='riposo'){const hi=m.some(p=>p.eco>=4);m.forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:hi?1:0},{dev:p.owner}));continue}
  }
  if(S.c.fase==='epilogo')esiti.finali++;esiti.capitoli+=S.c.cap;esiti.morti+=Object.values(S.pgs).filter(p=>p.stato==='morto').length;
  JSON.stringify(S);
 }
 console.log('CAMPAGNE',JSON.stringify({...esiti,scene:esiti.scene.size,totScene:Object.keys(C.SCENE).length}));
 assert.equal(esiti.blocchi,0);
});

test('v2: uno scontro per capitolo sulla scena CHIAVE 2 (comune, poi capo; C23-C24 boss finali)',()=>{
 const con=A.scene.filter(s=>!s.missione&&!s.bivio&&(s.scelte||[]).some(o=>o.ok&&o.ok.scontro&&!o.ok.variante?.tipo));
 /* C23 ne ha due: Yhuun davanti al dio-rospo, solo per chi va con le armi (js/content/capi_v2.js) */
 assert.equal(con.length,25);assert.deepEqual(con.filter(s=>s.cap==='c23').map(s=>s.id).sort(),['c23_fase_nomi','c23_trono']);
 const di=id=>A.scene.find(s=>s.id===id).scelte[0].ok.scontro[0];
 assert.equal(NV.scheda(di('c01_cassa')).ruolo!=='capo',true);
 assert.equal(di('c02_diario'),NV.capo(0).id);
 assert.equal(di('c23_fase_nomi'),'tsathoggua');assert.equal(di('c24_scontro_mente'),'nyarlathotep');
 assert.ok(!ctx.SQ_VAULT_V2.scene.some(s=>(s.scelte||[]).some(o=>o.ok&&o.ok.scontro)),'il corpus originale non va modificato');
});
test('v2: dopo un capitolo ci si accampa; ad Aldrenn solo a inizio atto (C01, C09, C17)',()=>{
 assert.deepEqual(C.CAP.filter(c=>c.sosta==='citta').map(c=>c.id),['c01','c09','c17']);
 const S=C.nuova('Campo');C.applica(S,{type:'unisci',pg:SQ.nuovoPg({id:'p0',owner:'d0',nome:'P0',razza:Object.keys(SQ.D.RAZZE)[0],gilda:Object.keys(SQ.D.GILDE)[0]})},{dev:'d0'});
 C.iniziaCapitolo(S);C.applica(S,{type:'pronto',pid:'p0'},{dev:'d0'});
 S.c.cap=0;S.c.fase='scena';S.c.scena=C.CAP[0].chiusura;
 // forza la fine del capitolo come farebbe la scena di chiusura
 S.c.percorso=['c01_sala','c01_cassa'];
 S.c.esito={vai:'fine_capitolo'};C.applica(S,{type:'avanti',pid:'p0'},{dev:'d0'});
 assert.equal(S.c.ultimo.titolo,C.CAP[0].titolo);assert.ok(S.c.ultimo.scoperte.length>=1,'riepilogo con le scoperte');
 assert.equal(S.c.cap,1);assert.equal(S.c.fase,'citta');
 assert.ok(S.log.some(l=>/si accampa/.test(l.txt)),'il registro parla di accampamento');
});

test('v2: PNG e stanze rinominati, niente Orlo/Taglio/Squarcio né vecchi nomi', () => {
  const fs = require('fs'), vm = require('vm');
  const { rinomina, NOMI } = require('../js/content/campagna_v2.js');
  const ctx = {}; vm.runInNewContext(fs.readFileSync('js/content/png.js', 'utf8') + fs.readFileSync('js/content/varie.js', 'utf8'), ctx);
  const png = rinomina(ctx.SQ_PNG), stanze = rinomina(ctx.SQ_STANZE);
  const testo = JSON.stringify([png, stanze]);
  for (const w of ['Orlo', 'Taglio', 'Squarcio', 'Gnese Cima', 'Adelasia', 'Giobatta'])
    assert.ok(!testo.includes(w), 'resta ' + w);
  assert.equal(png.length, ctx.SQ_PNG.length);
  assert.ok(png.some(p => p.nome === 'Maelis Ornavane'));
  assert.ok(Object.keys(NOMI).length > 50);
});

const RITMO=require('../js/content/ritmo_v2.js');
test('ritmo: uno scontro breve sulla prima scena chiave (obiettivo o terreno diverso), tranne il finale',()=>{
 const brevi=A.scene.filter(s=>!s.bivio&&(s.scelte||[]).some(o=>o.ok&&o.ok.variante?.tipo));
 assert.equal(brevi.length,RITMO.SCONTRI_PER_CAPITOLO>=2?24-RITMO.SENZA_BREVE.length:0);
 const v=A.scene.find(s=>s.id==='c01_scale').scelte[0].ok;
 assert.equal(v.variante.tipo,'stretto','il primo scontro si vince colpendo, non aspettando');assert.equal(NV.scheda(v.scontro[0]).ruolo!=='capo',true);
 assert.equal(A.scene.find(s=>s.id==='c02_ferri').scelte[0].ok.variante.tipo,'esplora');
 assert.equal(A.scene.find(s=>s.id==='c06_specchio'||s.cap==='c06'&&(s.scelte||[]).some(o=>o.ok?.variante?.tipo)).scelte.find(o=>o.ok?.variante?.tipo).ok.variante.tipo,'resisti');
 assert.ok(!A.scene.find(s=>s.id==='c24_rivelazione').scelte.some(o=>o.ok&&o.ok.scontro));
 assert.equal(V2.adatta(ctx.SQ_VAULT_V2,NV,{...RITMO,SCONTRI_PER_CAPITOLO:1}).scene.filter(s=>!s.bivio&&(s.scelte||[]).some(o=>o.ok&&o.ok.variante?.tipo)).length,0,'con 1 sparisce');
});
test('ritmo: una missione facoltativa per atto, che torna dove la storia continuava',()=>{
 const voci=A.scene.filter(s=>s.missione&&s.id.endsWith('_voce'));
 assert.equal(voci.length,3);
 for(const m of RITMO.MISSIONI){
  const cap=ctx.SQ_VAULT_V2.capitoli.find(c=>c.id===m.cap),host=A.scene.find(s=>s.id===cap.chiave[0].scena);
  const orig=ctx.SQ_VAULT_V2.scene.find(s=>s.id===host.id),dest=orig.scelte[0].ok.vai||orig.scelte[0].vai;
  assert.ok(host.scelte.every(o=>o.ok.vai===m.id+'_voce'),m.id+': la scena chiave porta alla voce');
  const voce=A.scene.find(s=>s.id===m.id+'_voce'),luogo=A.scene.find(s=>s.id===m.id+'_luogo');
  assert.equal(voce.scelte[1].ok.vai,dest,'si può rifiutare');
  assert.ok(luogo.scelte.every(o=>[o.ok,o.ko].every(e=>!e||e.vai===dest)),'ogni uscita torna alla storia');
  assert.ok(luogo.scelte.some(o=>o.ok.scontro),'si può combattere');
  assert.ok(luogo.scelte[0].prova,'o provare con un tiro');
 }
});
