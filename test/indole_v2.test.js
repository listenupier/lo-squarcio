/* Che gente siete: il modo di scegliere del tavolo e chi se ne accorge (js/content/indole_v2.js). */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
globalThis.SQ_DATA=require('../js/data.js');
const NV=require('../js/dnd5e/nemici-v2.js'),V2=require('../js/content/campagna_v2.js');
const C=require('../js/campagna.js'),I=require('../js/content/indole_v2.js'),R5=require('../js/dnd5e/rules5e.js');
const ctx={};vm.createContext(ctx);for(const f of['vault_v2_storia','png','varie'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/content/'+f+'.js'),'utf8'),ctx);
const A=V2.adatta(ctx.SQ_VAULT_V2,NV);ctx.SQ_STORIA1={capitoli:A.capitoli,scene:A.scene};ctx.SQ_STORIA2={capitoli:[],scene:[],finali:A.finali};ctx.SQ_STORIA3={capitoli:[],scene:[]};C.carica(ctx);
const K=Object.keys(I.MODI),cap=x=>+x.slice(1,3);
function tavolo(scena,indole){const S=C.nuova('I');for(let i=0;i<2;i++){const p=R5.creaDaArchetipo(['muro','corda'][i],{id:'p'+i,owner:'d'+i,nome:['Ada','Bruno'][i]});Object.assign(p,{v5e:true,genere:'m',gilda:'cavatore',lumite:0,zaino:[]});C.applica(S,{type:'unisci',pg:p},{dev:'d'+i})}
 S.fase='mappa';S.c.fase='scena';S.c.scena=scena;S.c.cap=C.CAP.findIndex(c=>c.id===C.SCENE[scena].cap);S.strato=C.CAP[S.c.cap].strato;if(indole)S.c.indole={chiede:0,agisce:0,tace:0,cura:0,[indole]:4};return S}
const vota=(S,i)=>{for(let k=0;k<2;k++)C.applica(S,{type:'voto',pid:'p'+k,v:i},{dev:'d'+k})};
test('quasi ogni scelta della campagna ha un modo, e nessun modo è raro',()=>{
 const l=Object.values(C.SCENE).filter(s=>/^c\d/.test(s.id)).flatMap(s=>s.scelte).filter(o=>!o.identita).map(o=>I.modoDi(o.t));
 assert.ok(l.filter(x=>!x).length<l.length*.1,l.filter(x=>!x).length+' senza modo');for(const k of K)assert.ok(l.filter(x=>x===k).length>30,k);
});
test('chi sceglie sempre allo stesso modo viene riconosciuto; chi sceglie a caso di rado',()=>{
 const scene=Object.values(C.SCENE).filter(s=>/^c\d/.test(s.id)&&cap(s.id)<=5).map(s=>s.scelte.filter(o=>!o.req).map(o=>o.t));
 for(const k of K){let c=null;for(const l of scene)c=I.segna(c,l.find(t=>I.modoDi(t)===k)||l[0],l);assert.equal(I.dominante(c),k)}
 // cinquecento tavoli che scelgono a caso per tutta la campagna: quasi tutti restano senza etichetta
 let seme=7;const caso=()=>(seme=(seme*48271)%2147483647)/2147483647,tutte=Object.values(C.SCENE).filter(s=>/^c\d/.test(s.id)).map(s=>s.scelte.filter(o=>!o.req).map(o=>o.t));
 let presi=0;for(let g=0;g<500;g++){let c=null;for(const l of tutte)c=I.segna(c,l[caso()*l.length|0],l);if(I.dominante(c))presi++}assert.ok(presi<150,presi+' su 500');
 assert.equal(I.dominante(null),null);assert.equal(I.dominante({}),null);
 assert.equal(I.segna(null,'Chiedete perché',['Chiedete perché','Chiedete chi']),null,'strade tutte uguali non dicono niente');
});
test('la scelta votata conta una volta sola e resta nella partita salvata',()=>{
 const S=tavolo('c01_scale');vota(S,2);assert.ok(S.c.esito);const n=JSON.stringify(S.c.indole);assert.ok(S.c.indole.tace>0);vota(S,2);assert.equal(JSON.stringify(S.c.indole),n);assert.equal(C.indole(JSON.parse(JSON.stringify(S))),null);
});
test('chi vi parla lo sa: una frase sola, quella giusta',()=>{
 for(const x of I.FRASI)for(const k of K){const t=C.scena(tavolo(x.scena,k)).testo;assert.ok(t.includes(x[k]),x.scena+' '+k);for(const j of K)if(j!==k)assert.ok(!t.includes(x[j]))}
});
test('la strada in più c\'è solo per chi è fatto così: senza dado, e i capi restano',()=>{
 for(const x of I.SCELTE){const con=tavolo(x.scena,x.indole),n=C.scelte(tavolo(x.scena),C.SCENE[x.scena]).length,l=C.scelte(con,C.scena(con)),o=l.find(o=>o.t===x.t);
  assert.equal(l.length,n+1);assert.ok(o&&!o.prova);assert.equal(!!o.ok.scontro,!!x.vita);if(x.vita)assert.ok(o.ok.variante.vita<1);else assert.ok(o.ok.evitato);
  vota(con,o.i);assert.ok(con.c.esito&&con.c.esito.vai,x.scena)}
});
test('i ricordi: ogni scelta esiste, torna più avanti, e solo a chi l\'ha fatta',()=>{
 assert.equal(new Set(I.RICORDI.map(x=>x.segno)).size,I.RICORDI.length);
 for(const x of I.RICORDI){const o=C.SCENE[x.da].scelte[x.i];assert.ok([o.ok.segno,...(o.ok.segni||[])].includes(x.segno),x.segno);if(o.ko)assert.ok(!(o.ko.segni||[]).includes(x.segno),'chi sbaglia non ricorda quello che non ha scoperto');assert.ok(cap(x.da)<=cap(x.scena)&&x.da!==x.scena);
  const S=tavolo(x.scena);assert.ok(!C.scena(S).testo.includes(x.testo));S.c.segni[x.segno]=1;assert.ok(C.scena(S).testo.includes(x.testo))}
});
