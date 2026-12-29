const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
globalThis.SQ_DATA=require('../js/data.js');
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),D5=require('../js/dnd5e/data5e.js'),NV=require('../js/dnd5e/nemici-v2.js'),V2=require('../js/content/campagna_v2.js'),B=require('../js/content/bivi_v2.js'),RP=require('../js/dnd5e/reperti5e.js');
const EV=require('../js/content/eventi_v2.js'),PE=require('../js/content/personali_v2.js'),DO=require('../js/content/reperti_v2.js');
const ctx={};vm.createContext(ctx);for(const f of['vault_v2_storia','png','varie'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/content/'+f+'.js'),'utf8'),ctx);
const A=V2.adatta(ctx.SQ_VAULT_V2,NV);Object.assign(ctx,{SQ_STORIA1:{capitoli:A.capitoli,scene:A.scene},SQ_STORIA2:{capitoli:[],scene:[],finali:A.finali},SQ_STORIA3:{capitoli:[],scene:[]},SQ_EVENTI2:EV,SQ_PERSONALI:PE,SQ_DONI:DO});C.carica(ctx);
function tavolo(sfondi=['archivista','predone']){const S=C.nuova('T');sfondi.forEach((b,i)=>{const p=R5.creaDaArchetipo('muro',{id:'p'+i,owner:'d'+i,nome:'P'+i});Object.assign(p,{v5e:true,genere:'m',gilda:'cavatore',lumite:20,zaino:[],background:b});C.applica(S,{type:'unisci',pg:p},{dev:'d'+i});S.pgs['p'+i].background=b});return S}
const vota=(S,pid,v)=>C.applica(S,{type:'voto',pid,v},{dev:S.pgs[pid].owner}),avanti=S=>C.applica(S,{type:'avanti',pid:'p0'},{dev:'d0'});
const inizia=(S,cap)=>{S.c.cap=cap;S.c.fase='citta';S.fase='citta';C.iniziaCapitolo(S)};
const esiti=s=>s.scelte.flatMap(o=>[o.ok,o.ko].filter(Boolean));

test('eventi, scene personali e reperti: struttura, nemici, abilità e oggetti esistono',()=>{
 for(const s of[...EV,...PE]){assert.ok(s.scelte.some(o=>!o.prova),s.id+': sempre una via senza tiro');assert.ok(s.testo.split(/\s+/).length<=95,s.id);
  for(const o of s.scelte){if(o.prova){assert.ok(o.ko,s.id);if(o.prova.abilita)assert.ok(D5.ABILITA[o.prova.abilita],s.id+' '+o.prova.abilita)}}
  for(const e of esiti(s)){assert.equal(e.vai,'continua');(e.scontro||[]).forEach(n=>assert.ok(NV.scheda(n),n));if(e.oggetto&&!['caso','raro'].includes(e.oggetto))assert.ok(SQ_DATA.OGGETTI[e.oggetto],e.oggetto)}}
 for(let s=0;s<11;s++)assert.equal(EV.filter(e=>e.strati.includes(s)).length,3);
 for(const s of EV)for(const e of esiti(s))for(const n of e.scontro||[])assert.equal(NV.scheda(n).strato,s.strati[0],s.id);
 for(const r of Object.keys(RP.REPERTI))assert.ok(RP.REPERTI[r].da?DO.some(d=>d.dono===r):PE.some(p=>esiti(p).some(e=>e.oggetto===r)),r);
});
test('scene personali: tre passi per ogni background, ogni segno torna più avanti, l\'ultimo dà un reperto o chiude i conti',()=>{
 for(const b of D5.BACKGROUND)for(const k of[1,2,3])assert.equal(PE.filter(p=>p.sfondo===b.id&&p.passo===k).length,1);
 const letti=JSON.stringify([PE.map(p=>p.seguiti),B.PESI,EV.map(e=>e.scelte.map(o=>o.req))]);
 for(const s of[...PE,...EV])for(const e of esiti(s))if(e.segno)assert.ok(letti.includes('"'+e.segno+'"'),e.segno);
 for(const p of PE)for(const q of p.seguiti)assert.ok(PE.some(x=>x.passo<p.passo&&x.sfondo===p.sfondo&&esiti(x).some(e=>e.segno===q.req.segno)),p.id+' '+q.req.segno);
});
test('intermezzo: tra il campo e il capitolo succede qualcosa, poi riprende il copione; mai nel primo e negli ultimi due',()=>{
 for(const cap of[0,22,23]){const S=tavolo();inizia(S,cap);assert.equal(S.c.scena||S.c.ritorno.da,A.capitoli[cap].apertura)}
 SQ.rng=()=>.1;const S=tavolo(['guerriero']);inizia(S,4);assert.match(S.c.scena,/^v2_ev02/);const via=C.scena(S).scelte.findIndex(o=>!o.prova&&!o.ok.scontro);
 vota(S,'p0',via);avanti(S);assert.equal(S.c.scena,A.capitoli[4].apertura);
 S.c.cap=5;S.c.fase='citta';const primo=S.c.visti[0];C.iniziaCapitolo(S);assert.notEqual(S.c.scena,primo,'non si ripete');
});
test('evento con scontro: si combatte e poi comincia il capitolo, anche dopo una sconfitta',()=>{
 const S=tavolo();S.c.cap=4;S.c.fase='scena';S.c.scena='v2_ev02_sposa';S.c.ripresa='c05_biblioteca';S.fase='mappa';S.strato=2;S.c.intermezzi={4:1};
 vota(S,'p0',2);vota(S,'p1',2);avanti(S);assert.ok(S.combat5e);
 S.combat5e.scontro.finito=true;S.combat5e.scontro.esito='sconfitta';SQ._.fine5e(S);C.applica(S,{type:'tick'},{dev:'host'});assert.equal(S.c.fase,'citta');
 C.iniziaCapitolo(S);assert.ok(S.combat5e,'si riprova');S.combat5e.scontro.finito=true;S.combat5e.scontro.esito='vittoria';SQ._.fine5e(S);C.applica(S,{type:'tick'},{dev:'host'});
 assert.equal(S.c.scena,'c05_biblioteca');
});
test('scena personale: decide solo il personaggio di cui parla, e il testo ricorda i passi prima',()=>{
 const S=tavolo();S.c.segni.pers_pred_reso=1;S.c.eroe='p1';S.c.fase='scena';S.c.scena='pers_pred_2';S.c.ripresa='c09_valle';S.fase='mappa';
 assert.match(C.scena(S).testo,/Decide P1/);assert.match(C.testo(S,C.scena(S).testo),/coperta/);assert.ok(!/\{eroe\}/.test(C.testo(S,C.scena(S).testo)));
 vota(S,'p0',0);assert.equal(S.c.esito,null);vota(S,'p1',1);assert.ok(S.c.esito&&S.c.segni.pers_pred_verita);assert.equal(S.c.esito.chi,'P1');
});
test('reperto di un capo: una volta sola, lo prende chi decide il tavolo, e una disfatta non lo toglie',()=>{
 const S=tavolo();S.strato=2;S.c.cap=5;S.c.fase='gioco';S.fase='mappa';S.mappa=SQ.generaMappa(2,false);
 const vinci=()=>{S.c.ritorno={cap:5,scontro:['sarvik'],vai:'c06_giorno',volte:0};S.c.dopo='c06_giorno';S.c.fase='gioco';S.c.scena=null;SQ._.flash(S,{k:'vittoria',sub:''});C.applica(S,{type:'tick'},{dev:'host'})};
 vinci();assert.equal(S.c.scena,'dono_r_cesoie');const sc=C.scena(S);assert.equal(sc.scelte.length,3);assert.match(sc.testo,/dado da 6/);
 vota(S,'p0',1);vota(S,'p1',1);assert.ok(S.pgs.p1.zaino.includes('r_cesoie')&&!S.pgs.p0.zaino.includes('r_cesoie'));avanti(S);assert.equal(S.c.scena,'c06_giorno');
 vinci();assert.equal(S.c.scena,'c06_giorno');
 SQ._.recupero(S,S.pgs.p1);assert.ok(S.pgs.p1.zaino.includes('r_cesoie'));
});
test('evento prima del capitolo, scontro vinto e un\'arma trovata: poi il capitolo comincia lo stesso, senza saltare l\'apertura',()=>{
 const S=tavolo();S.strato=2;S.c.cap=5;S.fase='mappa';S.mappa=SQ.generaMappa(2,false);
 const vinci=(dopo)=>{S.c.ritorno={cap:5,scontro:['sarvik'],vai:dopo,volte:0};S.c.dopo=dopo;S.c.fase='gioco';S.c.scena=null;SQ._.flash(S,{k:'vittoria',sub:''});C.applica(S,{type:'tick'},{dev:'host'})};
 S.c.ripresa='c06_giorno';vinci('continua');assert.equal(S.c.scena,'dono_r_cesoie');vota(S,'p0',1);vota(S,'p1',1);avanti(S);
 assert.equal(S.c.scena||S.c.ritorno?.da,'c06_giorno');
});
test('bottino 5e: niente armi e armature vecchie, niente cose che nello scontro non si usano',()=>{
 let k=0;SQ.rng=()=>(k=(k*7+.137)%1);for(let i=0;i<300;i++){const o=SQ_DATA.OGGETTI[SQ._.oggettoCasuale(i%12,i%2,true)];assert.ok(['consumo','reliquia'].includes(o.tipo)&&!o.combat&&!o.aff,o.n)}
});
