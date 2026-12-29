/* Segreti personali (js/content/confidenze_v2.js) e oggetti con un difetto nascosto (js/dnd5e/reperti5e.js) */
const test=require('node:test'),assert=require('node:assert/strict');
const {scene}=require('../scripts/controlla-contenuti.js').carica();
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),D=require('../js/dnd5e/data5e.js'),K=require('../js/content/confidenze_v2.js'),SG=require('../js/segreti.js'),RP=require('../js/dnd5e/reperti5e.js'),CR=require('../js/dnd5e/creatura5e.js');
const di=id=>Object.values(scene).find(s=>s.id===id);
function tavolo(n=4){const S=C.nuova('Segreti');['muro','corda','ombra','scintilla','muro','corda','ombra','scintilla'].slice(0,n).forEach((a,i)=>{const p=R5.creaDaArchetipo(a,{id:'p'+i,owner:'d'+i,nome:'P'+i});p.v5e=true;p.lumite=500;p.zaino=[];C.applica(S,{type:'unisci',pg:p},{dev:'d'+i})});return S}
/* il primo capitolo si apre in un luogo a stanze: qui si guarda la storia fuori da quello */
const via=S=>{for(const p of Object.values(S.pgs))C.applica(S,{type:'pronto',pid:p.id},{dev:p.owner});if(S.combat5e){S.combat5e=null;S.c.dopo=null;S.c.ritorno=null;S.c.fase='scena';S.c.scena='c01_sala'}return S};

test('ogni sussurro parla di una scelta che esiste, in una scena che esiste',()=>{
 assert.equal(K.VOCI.length,8);
 for(const x of K.VOCI){assert.ok(D.ABILITA[x.abilita],x.id);assert.equal(x.sa.length,3);assert.ok(x.detto.includes('{nome}'));
  for(const [id,inizio] of x.sa){const s=di(id);assert.ok(s,id);assert.ok(s.scelte.some(o=>o.t.startsWith(inizio)),id+': '+inizio+' | '+s.scelte.map(o=>o.t).join(' / '))}}
});
test('dal primo capitolo ognuno ha un segreto diverso, anche in otto',()=>{
 const S=via(tavolo(8));assert.equal(S.c.fase,'scena');assert.equal(new Set(Object.values(S.pgs).map(p=>p.segreto.id)).size,8);
});
test('il segreto non arriva agli altri telefoni, nemmeno nell\'epilogo; chi prende il tavolo lo ritrova',()=>{
 const S=via(tavolo()),vero=JSON.parse(JSON.stringify(S)),x=SG.perTelefono(S,'d1');
 assert.ok(x.pgs.p1.segreto);assert.equal(x.pgs.p0.segreto,undefined);
 for(const p of [S.pgs.p0,S.pgs.p2,S.pgs.p3])assert.ok(!JSON.stringify({...x,sigillo:0}).includes('"id":"'+p.segreto.id+'"'));
 assert.deepEqual(SG.riapri(JSON.parse(JSON.stringify(x))),vero);
 S.c.fase='epilogo';const y=SG.perTelefono(S,'d1');assert.equal(y.pgs.p0.segreto,undefined);assert.equal(y.pgs.p0.san,S.pgs.p0.san);
});
test('chi tace legge il suo sussurro e nessun altro; raccontato, lo leggono tutti',()=>{
 const S=via(tavolo()),[a,b]=[S.pgs.p0,S.pgs.p1];a.segreto={id:'paga'};b.segreto={id:'corda'};S.c.scena='c01_sala';S.c.esito=null;
 assert.equal(K.sussurri(S,'c01_sala',a).length,1);assert.equal(K.sussurri(S,'c01_sala',b).length,0);
 assert.equal(K.bonus(a,'indagare'),2);assert.equal(K.bonus(a,'storia'),0);
 a.san=20;assert.equal(C.applica(S,{type:'racconta',pid:'p0'},{dev:'d1'}),'Non tuo');
 assert.equal(C.applica(S,{type:'racconta',pid:'p0'},{dev:'d0'}),null);
 assert.equal(a.san,25);assert.equal(C.spunto(S),2);assert.equal(K.bonus(a,'indagare'),0);
 assert.deepEqual(K.sussurri(S,'c01_sala',b).map(x=>[x.mio,x.chi]),[[false,'P0']]);
 assert.ok(C.applica(S,{type:'racconta',pid:'p0'},{dev:'d0'}));
});
test('tacere pesa: un punto di Eco a ogni capitolo, mai fino a zero',()=>{
 const p={segreto:{id:'paga'},san:10};K.pesa(p);assert.equal(p.san,9);p.san=1;K.pesa(p);assert.equal(p.san,1);p.segreto.detto=1;p.san=9;K.pesa(p);assert.equal(p.san,9);
});

test('sei oggetti con un difetto, tutti raggiungibili nella storia',()=>{
 const ids=Object.keys(RP.DUBBI);assert.equal(ids.length,6);
 for(const id of ids){assert.ok(SQ.D.OGGETTI[id].cimelio);const s=Object.values(scene).filter(x=>x.scelte.some(o=>o.ok&&o.ok.oggetto===id));assert.equal(s.length,1,id);assert.ok(!RP.leggi({zaino:[id]},id).includes(RP.DUBBI[id].male))}
});
test('il difetto vale anche se non lo sai, e sparisce quando lo fai togliere',()=>{
 const p=R5.creaDaArchetipo('muro',{id:'p0',owner:'d0',nome:'P0'});p.v5e=true;p.zaino=[];
 const base=CR.daPg(p,{x:0,y:0});p.zaino=['x_guanto'];const c=CR.daPg(p,{x:0,y:0});
 assert.equal(c.ca,base.ca-1);p.capiti={x_guanto:2};assert.equal(CR.daPg(p,{x:0,y:0}).ca,base.ca);
});
test('identificare: una prova di Arcano a capitolo, sempre riuscita con Individuazione del Magico',()=>{
 const S=via(tavolo()),p=S.pgs.p0,v=SQ.rng;p.zaino=['x_guanto'];
 try{SQ.rng=()=>0;assert.equal(C.applica(S,{type:'identifica',pid:'p0',item:'x_guanto'},{dev:'d0'}),null);assert.ok(!(p.capiti||{}).x_guanto);
  assert.match(C.applica(S,{type:'identifica',pid:'p0',item:'x_guanto'},{dev:'d0'}),/capitolo/);
  p.tentati={};S.pgs.p1.incantesimi=['individuazione_magico'];assert.equal(C.applica(S,{type:'identifica',pid:'p0',item:'x_guanto'},{dev:'d0'}),null);assert.equal(p.capiti.x_guanto,1);
  assert.ok(RP.leggi(p,'x_guanto').includes(RP.DUBBI.x_guanto.male));
  const l=p.lumite;assert.equal(C.applica(S,{type:'sciogli',pid:'p0',item:'x_guanto'},{dev:'d0'}),null);assert.equal(p.capiti.x_guanto,2);assert.ok(p.lumite<l);
 }finally{SQ.rng=v}
});
test('segreto e oggetti capiti restano quando ci si risiede',()=>{
 const S=via(tavolo()),p=JSON.parse(JSON.stringify(S.pgs.p0));p.capiti={x_guanto:1,boh:9};const T=C.nuova('Altra');C.applica(T,{type:'unisci',pg:p},{dev:'d0'});
 assert.equal(T.pgs.p0.segreto.id,p.segreto.id);assert.deepEqual(T.pgs.p0.capiti,{x_guanto:1});
});
