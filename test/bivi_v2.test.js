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
/* ---------- svolte dei tre atti (capitoli 8-23) ---------- */
/* risolve la scelta con un esito preciso: tiri di scena tutti alti o tutti bassi */
function scegli(S,id,cap,titolo,riesce=true){
 inScena(S,id,cap);S.strato=A.capitoli[cap].strato;SQ.rng=()=>riesce?.999:.001;
 const i=di(id).scelte.findIndex(o=>o.t===titolo);assert.ok(i>=0,titolo);vota(S,i);assert.ok(S.c.esito,id+': '+titolo);
 C.applica(S,{type:'avanti',pid:'p0'},{dev:'d0'});return S}
const alleati=S=>Object.values(S.combat5e.scontro.creature).filter(c=>c.alleato).map(c=>c.nome);
test('svolte: ogni atto ha almeno un bivio nuovo e ogni segno nuovo torna più avanti',()=>{
 const CONS=require('../js/content/conseguenze_v2.js'),nuove=B.SCENE.filter(s=>+s.cap.slice(1)>5);
 for(const [da,a] of [[6,8],[9,16],[17,24]])assert.ok(nuove.some(s=>+s.cap.slice(1)>=da&&+s.cap.slice(1)<=a));
 const letti=JSON.stringify([CONS.TESTI.concat(require('../js/content/luoghi_v2.js').poi('testi')).map(t=>t.req),B.REGOLE.map(r=>r.se),B.PESI.map(r=>r.se),A.scene.flatMap(s=>s.scelte.map(o=>o.req)),A.finali.map(f=>f.req)]);
 for(const s of nuove)for(const o of s.scelte)for(const e of[o.ok,o.ko])if(e)for(const g of[e.segno,...(e.segni||[])].filter(g=>g&&!JSON.stringify(ctx.SQ_VAULT_V2).includes('"'+g+'"')))assert.ok(letti.includes('"'+g+'"'),g);
});
test('svolte: chi avete salvato torna a combattere capitoli dopo',()=>{
 let S=tavolo();scegli(S,'c14_ceneri',13,'Chiedete al Cenere il suo nome');assert.equal(S.c.scena,'c14_numero');assert.ok(!S.combat5e);
 scegli(S,'c14_numero',13,'Ditegli che un nome si può riprendere');assert.deepEqual(alleati(S),['Il Cenere senza numero']);
 S=tavolo();S.c.segni.c14_cenere_con_voi=1;scegli(S,'c16_rivelazione',15,'Ignoratelo');assert.deepEqual(alleati(S),['Il Cenere senza numero']);
 S=tavolo();scegli(S,'c19_nomi',18,'Inginocchiatevi e cercate con lui');assert.ok(S.c.segni.c19_vael_con_voi);assert.equal(S.c.cap,19);
 scegli(S,'c24_scontro_mente',23,'Tacete e restate in piedi');assert.deepEqual(alleati(S),['Aldric Vael']);
});
test('svolte: restando con Ilwen si tiene il suo nome, a un prezzo',()=>{
 const S=tavolo();scegli(S,'c21_cancello',20,'Restate con Ilwen');assert.equal(S.c.scena,'c21_ossa');assert.ok(!S.c.segni.c21_nome_bruciato);
 scegli(S,'c21_ossa',20,'Mettete il vostro nome al posto del suo');
 assert.ok(S.c.segni.c21_nome_tenuto&&S.c.segni.c21_nome_prestato&&S.c.segni.c21_nome_bruciato&&!S.c.segni.c21_ilwen_salvata);
 assert.ok(C.SEGNI.c21_nome_prestato,'il canone conosce anche i segni doppi');
});
test('svolte: il giuramento di Dolmor, se mantenuto, congeda il dio-rospo',()=>{
 const t='Ripetete il giuramento di Dolmor',c=S=>{inScena(S,'c23_cerchi',22);return C.scelte(S,C.scena(S)).some(o=>o.t===t)};
 const S=tavolo();assert.ok(!c(S));S.c.segni.c08_bruciare_mai=1;assert.ok(c(S));
 S.c.segni.c08_giuramento_rotto=1;assert.ok(!c(S));delete S.c.segni.c08_giuramento_rotto;
 scegli(S,'c23_cerchi',22,t);assert.ok(!S.combat5e);assert.equal(S.c.scena,'c23_dopo');
});
test('boss finali: una sconfitta si ritenta senza perdere capitolo, livello, scelte o strada',()=>{
 for(const [id,cap,titolo,dopo] of [['c23_fase_nomi',22,'Pronunciate i nomi dei morti che portate','c23_dopo'],['c24_scontro_mente',23,'Tacete e restate in piedi','c24_nome']]){
  const S=tavolo();S.c.segni.c08_bruciare_mai=1;S.c.segni.c19_vael_con_voi=1;Object.values(S.pgs).forEach(p=>{p.xp=5000});
  scegli(S,id,cap,titolo);const segni={...S.c.segni},liv=S.pgs.p0.livello,capo=Object.values(S.combat5e.scontro.creature).find(c=>c.lato==='mostro'||c.lato!=='pg').nome;
  for(let giro=1;giro<=3;giro++){
   for(const c of Object.values(S.combat5e.scontro.creature))if(c.lato==='pg'){c.stato='morto';c.hp=0}
   CB.azione(S.combat5e.scontro,{tipo:'fine'},{rng:()=>.5});
   for(let k=0;k<20&&S.combat5e;k++){L5.tick(S);SQ._.fine5e(S);C.applica(S,{type:'tick'},{dev:'host'})}
   assert.equal(S.combat5e,null);assert.equal(S.c.fase,'citta');assert.equal(S.c.cap,cap);
   for(const k in segni)assert.ok(S.c.segni[k],k);assert.equal(S.pgs.p0.livello,liv);
   Object.values(S.pgs).forEach(p=>C.applica(S,{type:'pronto',pid:p.id},{dev:p.owner}));
   assert.ok(S.combat5e,id+' riparte dal boss, giro '+giro);
   assert.equal(Object.values(S.combat5e.scontro.creature).find(c=>c.lato!=='pg').nome,capo);
   if(cap===23)assert.deepEqual(alleati(S),['Aldric Vael']);
  }
  for(const c of Object.values(S.combat5e.scontro.creature))if(c.lato!=='pg'){c.stato='morto';c.hp=0}
  CB.azione(S.combat5e.scontro,{tipo:'fine'},{rng:()=>.5});
  for(let k=0;k<20&&S.combat5e;k++){L5.tick(S);SQ._.fine5e(S);C.applica(S,{type:'tick'},{dev:'host'})}
  assert.equal(S.c.scena,dopo);
 }
});
test('alleati: ogni ritratto esiste ed è registrato, altrimenti sulla mappa resta una lettera',()=>{
 const src=fs.readFileSync(path.join(__dirname,'../js/img.js'),'utf8');
 for(const [k,a] of Object.entries(B.CHI)){assert.ok(a.img,k);assert.ok(fs.existsSync(path.join(__dirname,'../art',a.img+'.webp')),a.img);assert.ok(new RegExp('\\b'+a.img+':1\\b').test(src)||/pg_umano/.test(a.img),a.img)}
});
test('svolte: chiudere le vene indebolisce il boss finale, lasciarle aperte lo rafforza',()=>{
 const vita=segno=>{const S=tavolo();if(segno)S.c.segni[segno]=1;scegli(S,'c24_scontro_mente',23,'Tacete e restate in piedi');return Object.values(S.combat5e.scontro.creature).find(c=>c.lato!=='pg').hpMax};
 const n=vita();assert.ok(vita('c18_vene_chiuse')<n);assert.ok(vita('c18_vene_aperte')>n);
});
test('svolte: il servo di Dhurgaal vi segue fino al trono',()=>{
 const S=tavolo();for(const p of Object.values(S.pgs)){p.hpMax=p.hp=400} // qui conta chi entra in campo, non reggere al livello 1
 scegli(S,'c22_archivio',21,'Scrivete un nome sul registro vuoto');assert.equal(S.c.scena,'c22_coppa');
 scegli(S,'c22_coppa',21,'Riempite la coppa con la vostra acqua');assert.deepEqual(alleati(S),['Il servo dai mille occhi']);
});
test('Nyarlathotep: ogni numero di giocatori ha la sua taratura',()=>{
 const f=n=>NV.perGiocatori(NV.scheda('nyarlathotep'),n),v=[1,2,3,4,5].map(n=>f(n).hp);
 for(let i=1;i<5;i++)assert.ok(v[i]>v[i-1],'più giocatori, più vita: '+v);assert.equal(NV.scheda('nyarlathotep').hp,200);
});

test('le scelte piccole pesano: ogni riga di PESI nasce da una scelta vera, prima dello scontro, e lo scontro esiste',()=>{
 const pos=id=>A.scene.findIndex(s=>s.id===id),segni=new Set([...A.scene,...require('../js/content/personali_v2.js'),...require('../js/content/reperti_v2.js')].flatMap(s=>[...(s.scelte||[]),s.lascia||{}].flatMap(o=>[o.ok,o.ko].filter(Boolean).flatMap(e=>[e.segno,...(e.segni||[])]))));
 for(const p of B.PESI){assert.ok(segni.has(p.se.segno),p.se.segno);assert.ok(p.testo&&p.testo.length<=130,p.testo);
  for(const id of p.scene){assert.ok(pos(id)>=0,id);assert.ok(di(id).scelte.some(o=>[o.ok,o.ko].some(e=>e&&e.scontro)),id+' ha uno scontro');assert.ok(!/^c\d/.test(p.se.segno)||p.se.segno.slice(1,3)<=id.slice(1,3),id)}}
});
test('le scelte piccole pesano: più cause si sommano, entro i limiti, con al massimo due frasi',()=>{
 const ok=g=>q=>g.includes(q.segno);
 assert.equal(B.pesoPer('c17_notte',ok([])),null);
 assert.equal(B.pesoPer('c17_notte',ok(['c17_turni'])).vita,.85);
 assert.ok(B.pesoPer('c24_scontro_mente',()=>true).vita>=.65);
 const S=tavolo();scegli(S,'c17_accampamento',16,'Fate i turni di guardia');assert.ok(S.c.segni.c17_turni);
 const T=tavolo();T.c.segni.c17_turni=1;scegli(T,'c17_notte',16,'Chiudete gli occhi e coprite le orecchie');
 assert.ok(T.combat5e.log.some(x=>/di guardia ha dato/.test(x)));
});
test('quasi tutti i segni tornano: le scelte senza seguito sono l\'eccezione',()=>{
 const CONS=require('../js/content/conseguenze_v2.js');
 const letti=JSON.stringify([CONS.TESTI.concat(require('../js/content/luoghi_v2.js').poi('testi')).map(t=>t.req),B.REGOLE,B.PESI,A.scene.flatMap(s=>s.scelte.concat(s.seguiti||[]).map(o=>o.req)),A.finali]);
 const tutti=[...new Set(A.scene.filter(s=>/^c(0[6-9]|1|2[0-3])/.test(s.id)).flatMap(s=>s.scelte.flatMap(o=>[o.ok,o.ko].filter(Boolean).flatMap(e=>[e.segno,...(e.segni||[])]))).filter(Boolean))];
 const persi=tutti.filter(g=>!letti.includes('"'+g+'"'));
 assert.ok(persi.length<=12,persi.join(' '));
});
test('nessuna scena piatta: tra le scelte di una scena almeno due portano a cose diverse, subito o dopo',()=>{
 const CONS=require('../js/content/conseguenze_v2.js');
 const letti=JSON.stringify([CONS.TESTI.concat(require('../js/content/luoghi_v2.js').poi('testi')).map(t=>t.req),B.REGOLE,B.PESI,A.scene.flatMap(s=>s.scelte.concat(s.seguiti||[]).map(o=>o.req)),A.finali]);
 const k=e=>JSON.stringify([e.vai,e.scontro,e.variante,e.hp||0,e.lumite||0,[e.segno,...(e.segni||[])].filter(g=>letti.includes('"'+g+'"'))]);
 const piatte=A.scene.filter(s=>/^c\d/.test(s.id)&&new Set(s.scelte.flatMap(o=>[o.ok,o.ko].filter(Boolean).map(k))).size<2).map(s=>s.id);
 assert.equal(piatte.filter(x=>!['c24_scontro_mente','c24_nome','c24_fine'].includes(x)).join(),'');
 /* un richiamo sta sempre in una scena successiva a quella della scelta */
 const cap=x=>+x.slice(1,3);for(const t of CONS.TESTI)if(t.req&&/^c\d/.test(t.req.segno||''))assert.ok(cap(t.req.segno)<=cap(t.scena),t.scena+' '+t.req.segno);
});

test('camminare nella scena: solo il proprio eroe, si ricorda dov\'è, si dimentica cambiando scena',()=>{
 const S=tavolo(),passo=(a,dev)=>C.applica(S,{type:'passo',...a},{dev});inScena(S,'c02_cella',2);
 assert.ok(!passo({pid:'p0',x:40.26,y:88},'d0'));assert.deepEqual(S.c.passi,{scena:'c02_cella',p:{p0:[40.3,88]}});
 assert.ok(passo({pid:'p0',x:50,y:90},'d1'),'l\'eroe di un altro non si muove');assert.ok(passo({pid:'p1',x:'a',y:90},'d1'));assert.ok(passo({pid:'p1',x:NaN,y:90},'d1'));
 passo({pid:'p1',x:9e9,y:90},'d1');assert.deepEqual(S.c.passi.p.p1,[140,90]);
 S.c.scena='c02_uscita';passo({pid:'p1',x:60,y:90},'d1');assert.deepEqual(S.c.passi,{scena:'c02_uscita',p:{p1:[60,90]}});
 S.c.fase='citta';assert.ok(passo({pid:'p0',x:50,y:90},'d0'));
});
