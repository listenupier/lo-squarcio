const test=require('node:test'),assert=require('node:assert/strict');
const PV=require('../js/dnd5e/privilegi5e.js'),CB=require('../js/dnd5e/combat5e.js'),CR=require('../js/dnd5e/creatura5e.js'),R5=require('../js/dnd5e/rules5e.js'),D5=require('../js/dnd5e/data5e.js'),MG=require('../js/dnd5e/magia5e.js'),DEMO=require('../js/scontro5e-demo.js'),DN=require('../js/dnd5e/danno5e.js');
const G=require('../js/dnd5e/griglia5e.js');
const campo=()=>({cols:12,rows:8,celle:Array.from({length:8},()=>Array(12).fill(0))});
function pg(classe,livello,extra={}){const base={guerriero:{FOR:16},ladro:{DES:16},barbaro:{FOR:16}}[classe]||{};const stats={FOR:14,DES:14,COS:14,INT:14,SAG:14,CAR:14,...base};const p=R5.creaPg({id:'p',nome:'Eroe',razza:'umano',classe,stats,armi:[classe==='ladro'?'stocco':classe==='mago'?'bastone':'mazza'],competenze:[],incantesimi:MG.iniziali(classe),...extra});p.livello=livello;p.hpMax=R5.hpMax(p);p.hp=p.hpMax;return p}
function scena(classe,livello,extra){const m=campo();const c=CR.daPg(pg(classe,livello,extra),{x:0,y:0});const libere=[];for(let y=0;y<m.rows;y++)for(let x=0;x<m.cols;x++)if(G.libera(m,x,y))libere.push({x,y});
 let a,b;for(const p of libere){b=libere.find(q=>G.distanza(p,q)===1);if(b){a=p;break}}Object.assign(c,a);
 const n=CR.daMostro({id:'n',nome:'Nemico',ca:10,hp:200,maxHp:200,stats:{},cr:1,attacchi:[{nome:'Morso',bonus:4,danno:[1,6,2],tipo:'perforante'}]},b,'m1');n.stats.DES=1;
 const s=CB.creaScontro({mappa:m,creature:[c,n],rng:()=>.5});s.idx=s.ordine.indexOf('p');s.turno={movimento:6,azione:true,bonus:true,attacchiRimasti:0};return {s,c,n}}
const usa=(s,id,b,rng=()=>.5)=>CB.azione(s,{tipo:'potere',id,bersaglio:b},{rng});

test('ogni classe giocabile ha almeno un potere al primo livello (chierico: le magie) e ogni potere si può usare',()=>{
 for(const k of Object.keys(D5.CLASSI)){
  assert.ok(PV.di(k,k==='chierico'?2:1).length,k);
  for(const p of PV.di(k,5)){const {s,c}=scena(k,5);c.hp=Math.floor(c.hpMax/2);if(p.id==='impeto')s.turno.azione=false;if(p.id==='recupero_arcano')c.slot[1]=0;
   const r=usa(s,p.id,p.bersaglio?(p.bersaglio==='alleato'?'p':'m1'):undefined);assert.ok(r.ok,`${k}/${p.id}: ${r.errore}`);assert.ok(r.eventi.some(e=>e.testo),p.id)}
 }
});
test('le cariche finiscono e l\'azione bonus è una sola',()=>{
 const {s,c}=scena('guerriero',1);c.hp=3;assert.ok(usa(s,'recupera_fiato').ok);assert.ok(c.hp>3);
 assert.equal(usa(s,'recupera_fiato').errore,'potere_finito');
 const b=scena('ladro',2);assert.ok(usa(b.s,'mira_ferma').ok);assert.equal(usa(b.s,'sfuggi').errore,'nessuna_azione_bonus');assert.equal(b.s.turno.movimento,0);
});
test('Attacco furtivo: da solo serve la mira, e vale una volta per turno',()=>{
 const {s,c,n}=scena('ladro',3);const st=c.attacchi[0],o={creature:[c,n],mappa:s.mappa,rng:()=>.6};
 assert.equal(DN.tiraAttacco(c,n,st,o).note.length,0);
 usa(s,'mira_ferma');const h0=n.hp;const r=CB.azione(s,{tipo:'attacca',bersaglio:'m1',attacco:st.id},{rng:()=>.6});assert.match(r.eventi.map(e=>e.testo).join(' '),/Attacco furtivo \+/);assert.ok(h0-n.hp>8);
 assert.equal(c.furtivoUsato,true);assert.ok(!c.condizioni.some(x=>x.id==='mira'));
});
test('Ira dimezza i danni fisici, non quelli magici',()=>{
 const {s,c}=scena('barbaro',1);usa(s,'ira');assert.equal(DN.applicaDanno(c,10,'tagliente').inflitti,5);assert.equal(DN.applicaDanno(c,4,'fuoco').inflitti,4);
});
test('il guerriero di livello 3 fa critico con 19',()=>{
 const a=scena('guerriero',3),b=scena('guerriero',2);const r=x=>DN.tiraAttacco(x.c,x.n,x.c.attacchi[0],{creature:[],rng:()=>.92}).crit;assert.equal(r(a),true);assert.equal(r(b),false);
});
test('chi lancia magie tocca il nemico lontano e parte il trucchetto; toccare altrove non annulla il turno',()=>{
 const {s,c,n}=scena('mago',1);const lontana=[];for(let y=0;y<s.mappa.rows;y++)for(let x=0;x<s.mappa.cols;x++)if(G.libera(s.mappa,x,y)&&G.distanza(c,{x,y})>=3&&G.distanza(c,{x,y})<=6&&G.copertura(s.mappa,[],c,{x,y}).livello===0)lontana.push({x,y});Object.assign(n,lontana[0]);
 const demo={scontro:s,selezione:null,modo:null,log:[],eventi:[]};
 DEMO.tocca(demo,{x:n.x,y:n.y},{rng:()=>.7});assert.match(demo.messaggio,/Dardo di Fuoco contro Nemico: \d+% di colpire/);
 const h=n.hp;DEMO.tocca(demo,{x:n.x,y:n.y},{rng:()=>.7});assert.ok(n.hp<h);assert.equal(s.turno.azione,false);
});
test('magie: si imparano salendo di livello, solo della propria classe e del livello giusto',()=>{
 const p=pg('mago',5);const L=MG.imparabili('mago',5,p.incantesimi).map(x=>x.id);assert.ok(L.includes('palla_fuoco'));assert.ok(!L.includes('disintegrazione'));assert.ok(!L.includes('cura_ferite'));assert.ok(!L.includes('individuazione_magico'));
 assert.equal(MG.guadagnate('mago',5),4);assert.equal(MG.guadagnate('paladino',5),2);assert.equal(MG.guadagnate('guerriero',9),0);
 for(const k of Object.keys(D5.CLASSI))if(D5.CLASSI[k].incantatore)assert.ok(MG.iniziali(k).length>=2,k);
});
test('una carica più alta rende la magia più forte',()=>{
 const {s,c,n}=scena('warlock',9,{incantesimi:['armatura_agathys']});assert.ok(CB.azione(s,{tipo:'incantesimo',id:'armatura_agathys',bersaglio:'p'},{rng:()=>.5}).ok);assert.ok(c.hpTemp>=20,String(c.hpTemp));
});
