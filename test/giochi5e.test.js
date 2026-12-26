/* Giochi di squadra: regole (js/giochi5e.js), testi (js/content/giochi_v2.js) e collegamento con la campagna */
const test=require('node:test'),assert=require('node:assert/strict');
require('../scripts/controlla-contenuti.js').carica();
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),GI=require('../js/giochi5e.js'),CT=require('../js/content/giochi_v2.js');
const ARC=['muro','corda','ombra','scintilla','segnato'];
function tavolo(n,scena,seme=7){const S=C.nuova('Giochi');for(let i=0;i<n;i++){const p=R5.creaDaArchetipo(ARC[i%5],{id:'p'+i,owner:'d'+i,nome:'P'+i});p.v5e=true;p.genere='m';p.gilda='cavatore';p.lumite=0;p.zaino=[];C.applica(S,{type:'unisci',pg:p},{dev:'d'+i})}
 S.c.seme=seme;S.fase='mappa';S.c.fase='scena';S.c.scena=scena;return S}
const fa=(S,i,a)=>C.applica(S,{type:'gioco',pid:'p'+i,...a},{dev:'d'+i});
const batti=S=>C.applica(S,{type:'gioco',k:'batti'},{dev:'host'});
/* orologio finto */
const orologio=f=>{const v=Date.now;let t=1e12;Date.now=()=>t;try{return f(ms=>{t+=ms})}finally{Date.now=v}};

test('ogni gioco sta in una scena vera, con testi puliti',()=>{
 for(const [id,G] of Object.entries(CT.GIOCHI)){assert.equal(C.SCENE[id].gioco,id);for(const e of ['bene','male']){assert.ok(G.fine[e].testo);assert.ok(C.SEGNI[G.fine[e].segno])}
  const t=JSON.stringify(G);assert.ok(!/[—→]/.test(t));assert.ok(!/\b(Orlo|Taglio|Squarcio)\b/.test(t));
  for(const p of [...(G.poi.testi||[]),...(G.poi.scelte||[])])assert.ok(C.SCENE[p.scena],p.scena)}
 assert.equal(new Set(CT.GIOCHI.c03_porto.comandi.map(c=>c.id)).size,16);
});
test('ferri: gli indizi portano sempre a un ordine solo, sono tutti veri e pochi',()=>{
 const viste=new Set();
 for(let s=1;s<=300;s++){const E=GI.enigma('c02_cella',s),posti=E.ordine.slice().sort();viste.add(E.ordine.join());
  const giusti=GI.permuta(posti).filter(o=>E.indizi.slice(0,E.minimi).every(c=>GI.VERO[c.t](o,c.a,c.b)));
  assert.deepEqual(giusti,[E.ordine]);assert.ok(E.indizi.every(c=>GI.VERO[c.t](E.ordine,c.a,c.b)));assert.ok(E.minimi>=2&&E.minimi<=7,'minimi '+E.minimi);assert.ok(E.indizi.length>=8,'uno a testa anche in otto')}
 assert.ok(viste.size>90);
});
test('ferri: da due in su nessuno può risolvere da solo; ognuno ha almeno un indizio e insieme li hanno tutti',()=>{
 for(let n=1;n<=8;n++)for(let s=1;s<=30;s++){const S=tavolo(n,'c02_cella',s),E=GI.enigma('c02_cella',s),v=Object.keys(S.pgs).map(id=>C.vistaGioco(S,id));
  assert.ok(v.every(x=>x.indizi.length>=1));assert.ok(v.reduce((t,x)=>t+x.indizi.length,0)>=E.minimi);
  if(n>1)for(const x of v){assert.ok(x.posti.every(p=>!p.segno||!p.metallo));const suoi=x.vedo==='segni'?/serratura d/i:/Candela|Uncino|Goccia|Occhio|Chiave/;assert.ok(x.indizi.every(t=>suoi.test(t)),'l\'indizio parla di quello che vede un altro')}
  else assert.ok(v[0].posti.every(p=>p.segno&&p.metallo))}
});
test('ferri: ordine giusto libera, tre errori forzano; poi tornano le scelte della scena',()=>{
 let S=tavolo(3,'c02_cella'),o=GI.enigma('c02_cella',7).ordine;const xp=S.pgs.p1.xp;assert.equal(C.gioco(S),'c02_cella');
 assert.ok(fa(S,0,{k:'apri',posto:'toString'}));assert.ok(fa(S,0,{k:'apri'}));
 o.forEach((p,i)=>assert.ok(!fa(S,i%3,{k:'apri',posto:p})));
 assert.equal(S.c.giochi.c02_cella,'bene');assert.ok(S.c.segni.c02_sedia_aperta);assert.ok(S.pgs.p1.xp>xp);assert.equal(C.gioco(S),null);assert.equal(C.vistaGioco(S,'p0').finale.titolo,'I ferri sono aperti');
 for(let i=0;i<3;i++)assert.ok(!C.applica(S,{type:'voto',pid:'p'+i,v:C.scelte(S,C.scena(S))[0].i},{dev:'d'+i}));assert.ok(S.c.esito);assert.equal(C.vistaGioco(S,'p0'),null);
 S=tavolo(2,'c02_cella');const san=S.pgs.p0.san;for(let i=0;i<3;i++)assert.ok(!fa(S,0,{k:'apri',posto:o[4]}));
 assert.equal(S.c.giochi.c02_cella,'male');assert.ok(S.pgs.p0.san<san);assert.ok(S.c.segni.c02_sedia_forzata);
});
test('si può saltare a maggioranza, e un voto normale non resta mai bloccato',()=>{
 const S=tavolo(3,'c02_cella');fa(S,0,{k:'salta'});assert.ok(C.gioco(S));fa(S,1,{k:'salta'});assert.equal(C.gioco(S),null);assert.equal(C.vistaGioco(S,'p0'),null);
 const T=tavolo(1,'c03_porto');assert.ok(!C.applica(T,{type:'voto',pid:'p0',v:C.scelte(T,C.scena(T))[0].i},{dev:'d0'}));assert.ok(T.c.esito);
});
const gira=(S,n,perde)=>orologio(avanti=>{for(let i=0;i<n;i++)assert.ok(!fa(S,i,{k:'pronto'}));assert.ok(S.c.gioco.via);avanti(GI.VIA+100);let g=0;
 while(C.gioco(S)&&g++<400){if(perde){avanti(16000);batti(S);continue}
  const G=S.c.gioco,[p,o]=Object.entries(G.ordini)[g%n];if(n>1)assert.notEqual(G.leve[o.c].pid,p,'l\'ordine è per la leva di un altro');assert.notEqual(G.leve[o.c].v,o.v);
  const chi=G.leve[o.c].pid;assert.ok(!C.applica(S,{type:'gioco',pid:chi,k:'leva',leva:o.c,v:o.v},{dev:S.pgs[chi].owner}));avanti(300)}});
test('manovra: da 1 a 8 si vince gridandosi gli ordini, e chi non fa niente perde la nave',()=>{
 for(let n=1;n<=8;n++){let S=tavolo(n,'c03_porto',n);const lum=S.pgs.p0.lumite;gira(S,n);assert.equal(S.c.giochi.c03_porto,'bene','in '+n);assert.equal(S.pgs.p0.lumite,lum+15);
  S=tavolo(n,'c03_porto',n);gira(S,n,true);assert.equal(S.c.giochi.c03_porto,'male','in '+n);assert.ok(S.c.segni.c03_nave_persa)}
});
test('manovra: le leve degli altri non si toccano, chi esce lascia le sue, l\'orologio fermo non fa danni',()=>orologio(avanti=>{
 const S=tavolo(3,'c03_porto');assert.ok(fa(S,0,{k:'leva',leva:'argano',v:1}));for(let i=0;i<3;i++)fa(S,i,{k:'pronto'});avanti(4000);
 const di=Object.entries(S.c.gioco.leve).find(([,l])=>l.pid!=='p0');assert.ok(fa(S,0,{k:'leva',leva:di[0],v:1}));
 const mia=Object.entries(S.c.gioco.leve).find(([,l])=>l.pid==='p0')[0];for(const v of [-1,99,'1',null,.5])assert.ok(fa(S,0,{k:'leva',leva:mia,v}));assert.ok(fa(S,0,{k:'leva',leva:'constructor',v:0}));
 assert.equal(batti(S),'nulla');
 S.assenti={p2:Date.now()};batti(S);assert.ok(Object.values(S.c.gioco.leve).every(l=>l.pid!=='p2'));assert.ok(!S.c.gioco.ordini.p2);
 const presa=S.c.gioco.presa;avanti(3600000);batti(S);assert.equal(S.c.gioco.presa,presa);assert.ok(!S.c.gioco.fine);
}));
test('la nave salvata cancella il conto di Aldric',()=>{
 const S=tavolo(2,'c03_notte');const n=C.scelte(S,C.scena(S)).length;S.c.segni.c03_nave_salva=1;assert.equal(C.scelte(S,C.scena(S)).length,n+1);
});
test('schermo: il tempo parte da quando si vede l\'ordine; la nave sale con gli ordini e scivola quando si perdono',()=>{
 const G=require('../js/giochi.js'),o={dura:10000,attesa:3000};assert.equal(G.resta(o,0,2000),1);assert.equal(G.resta(o,0,8000),.5);assert.equal(G.resta(o,0,99999),0);
 const p=(fatti,presa,fine)=>G.posaNave({fatti,meta:10,presa,presaMax:6,fine});assert.ok(p(5,6).y<p(0,6).y);assert.ok(p(5,3).y>p(5,6).y);assert.ok(p(5,3).r>0);assert.ok(p(5,0,'male').y>100);
});
