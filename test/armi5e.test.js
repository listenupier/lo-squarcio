const test=require('node:test'),assert=require('node:assert/strict');
globalThis.SQ_DATA=require('../js/data.js');
const D5=require('../js/dnd5e/data5e.js'),SP=require('../js/dnd5e/armi-speciali5e.js'),CB=require('../js/dnd5e/combat5e.js'),CR=require('../js/dnd5e/creatura5e.js'),DN=require('../js/dnd5e/danno5e.js'),NV=require('../js/dnd5e/nemici-v2.js'),R5=require('../js/dnd5e/rules5e.js'),CO=require('../js/dnd5e/condizioni5e.js'),MC=require('../js/dnd5e/mercato5e.js'),MG=require('../js/dnd5e/magia5e.js'),DEMO=require('../js/scontro5e-demo.js');
const STATS={FOR:14,DES:14,COS:14,INT:14,SAG:14,CAR:14};
const mappa=()=>({cols:16,rows:8,celle:Array.from({length:8},()=>Array(16).fill(0))});
const pg=(armi,extra={})=>R5.creaPg({id:'a',nome:'Ada',razza:'umano',classe:'guerriero',livello:1,stats:{...STATS},competenze:[],armi:[].concat(armi),incantesimi:[],...extra});
const eroe=(armi,x=2,y=2,extra={},su={})=>Object.assign(CR.daPg(pg(armi,extra),{x,y}),{hp:60,hpMax:60},su);
const nemico=(x,y,uid='m1',extra={})=>Object.assign(CR.daMostro(NV.scheda('sodd'),{x,y},uid),{tratto:null,hp:300,hpMax:300,ca:1,ruolo:'truppa',taglia:'media',resistenze:[],vulnerabilita:[]},extra);
const scontro=(...c)=>{let i=0;return CB.creaScontro({mappa:mappa(),creature:c,rng:()=>i++===0?.99:.01})};
const colpo=(s,b='m1',rng=()=>.6,altro={})=>{const c=CB.attivo(s);s.turno.azione=true;s.turno.attacchiRimasti=0;const r=CB.azione(s,{tipo:'attacca',attacco:c.attacchi[0].id,bersaglio:b,...altro},{rng});assert.ok(r.ok,r.errore);return r};
const perso=(s,id='m1')=>s.creature[id].hpMax-s.creature[id].hp;
const ha=(s,k,id='m1')=>CO.ha(s.creature[id],k);
const uno=(arma,{x=3,b={},e={},su={},rng}={})=>{const s=scontro(eroe(arma,2,2,e,su),nemico(x,2,'m1',b));colpo(s,'m1',rng);return s};

test('35 armi, ognuna con un tratto suo: due armi non fanno la stessa cosa allo stesso modo',()=>{
 const A=Object.values(D5.ARMI);assert.equal(A.length,35);const visti={},nomi=new Set();
 for(const a of A){assert.ok(a.tratto&&a.tratto.n&&a.tratto.t&&a.tratto.fx.length,a.id);assert.ok(a.tratto.t.length<=150,a.id+' '+a.tratto.t.length);
  assert.ok(!nomi.has(a.tratto.n)||a.tratto.n==='Incalza',a.tratto.n);nomi.add(a.tratto.n);
  const k=JSON.stringify(a.tratto.fx)+a.tipo+(a.proprieta.includes('portata')?'lunga':'');assert.ok(!visti[k],a.id+' è uguale a '+visti[k]);visti[k]=a.id}
});
test('ogni arma colpisce, e lo scontro si salva e si riprende',()=>{
 for(const id of Object.keys(D5.ARMI)){let s=scontro(eroe(id),nemico(3,2),nemico(3,3,'m2'));colpo(s);s=JSON.parse(JSON.stringify(s));const q=s.creature.a;q.x=s.creature.m1.x-1;q.y=s.creature.m1.y;colpo(s);for(let i=0;i<8;i++)CB.azione(s,{tipo:'fine'},{rng:()=>.7});assert.ok(perso(s)>0,id)}
});
test('il tratto vale solo per l\'arma che colpisce',()=>{
 const s=scontro(eroe(['spada_corta','mazza']),nemico(3,2));colpo(s);assert.ok(ha(s,'incalzato'));assert.ok(!ha(s,'fiaccato'));
});
test('intontisce, incalza, sanguina, rallenta, inchioda, ammacca, apre',()=>{
 assert.ok(ha(uno('mazza'),'fiaccato'));assert.ok(ha(uno('fionda',{x:5}),'fiaccato'));
 const f=uno('mazza');assert.ok(DN.fontiVantaggio(f.creature.m1,f.creature.a,f.creature.m1.attacchi[0],Object.values(f.creature)).svantaggio);
 assert.ok(ha(uno('spada_corta'),'incalzato'));
 const s=uno('falcetto'),p=perso(s);CB.azione(s,{tipo:'fine'},{rng:()=>.01});assert.equal(perso(s)-p,2);assert.ok(!ha(s,'sanguina'));
 assert.equal(SP.passiInMeno(uno('giavellotto',{x:5}).creature.m1),2);assert.equal(SP.passiInMeno(uno('tridente').creature.m1),99);assert.equal(SP.passiInMeno(uno('tridente',{b:{ruolo:'capo'}}).creature.m1),0);
 const t=uno('tridente');CB.azione(t,{tipo:'fine'},{rng:()=>.01});if(CB.attivo(t).id==='m1')assert.equal(t.turno.movimento,0);
 const m=uno('martello_guerra',{b:{ca:14}});assert.equal(m.creature.m1.ca,13);colpo(m);assert.equal(m.creature.m1.ca,13,'una volta per turno');
 assert.ok(ha(uno('ascia_lancio'),'aiuto'));
});
test('dadi in più solo quando dice il testo',()=>{
 const d=(a,o)=>perso(uno(a,o)),piu=(a,si,no)=>assert.ok(d(a,si)>d(a,no),a);
 piu('ascia_battaglia',{b:{hp:100}},{b:{hp:290}});
 assert.ok(perso(uno('ascia_battaglia',{b:{hp:100}}))-200>perso(uno('ascia_battaglia')));
 assert.ok(d('picca',{b:{ruolo:'capo'}})>d('picca'));assert.ok(d('arco_lungo',{x:8})>d('arco_lungo',{x:4}));
 assert.ok(d('lancia',{su:{passi:3}})>=d('lancia'));
 const l=scontro(eroe('lancia'),nemico(7,2));CB.azione(l,{tipo:'muovi',a:{x:6,y:2}});assert.ok(l.creature.a.passi>=3);colpo(l);assert.ok(perso(l)>d('lancia'));
 const b=scontro(eroe('balestra_leggera'),nemico(9,2));colpo(b);const c=scontro(eroe('balestra_leggera'),nemico(9,2));CB.azione(c,{tipo:'muovi',a:{x:3,y:2}});colpo(c);assert.ok(perso(b)>perso(c));
 const g=uno('guanti_ferrati'),p1=perso(g);colpo(g);assert.ok(perso(g)-p1<p1);
 assert.ok(d('falcetto')>0);
});
test('contro le armature: stocco e arco composito colpiscono meglio da 15 in su',()=>{
 for(const id of ['stocco','arco_composito']){const c=eroe(id);assert.equal(SP.fora(c,{ca:15},c.attacchi[0]),2);assert.equal(SP.fora(c,{ca:14},c.attacchi[0]),0)}
 const a=eroe('arco_composito',2,2,{stats:{...STATS,FOR:18,DES:8}});assert.equal(a.attacchi[0].danno[2],4,'usa la Forza');
});
test('sposta: l\'alabarda allontana, la frusta trascina, la balestra pesante ricaccia; i capi restano fermi',()=>{
 assert.equal(uno('alabarda').creature.m1.x,4);assert.equal(uno('balestra_pesante',{x:6}).creature.m1.x,7);assert.equal(uno('frusta',{x:4}).creature.m1.x,3);
 assert.equal(uno('alabarda',{b:{ruolo:'capo'}}).creature.m1.x,3);
 const s=scontro(eroe('alabarda',2,2,{livello:5}),nemico(3,2));colpo(s);assert.equal(s.creature.m1.x,3,'resta a tiro finché hai altri colpi');CB.azione(s,{tipo:'attacca',attacco:'alabarda',bersaglio:'m1'},{rng:()=>.6});assert.equal(s.creature.m1.x,4);
});
test('spadone di striscio, mazzafrusto che si ritira, maglio e randello a terra, bipenne sul vicino',()=>{
 assert.equal(perso(uno('spadone',{b:{ca:30},rng:()=>.3})),2);assert.equal(perso(uno('spada_lunga',{b:{ca:30},rng:()=>.3})),0);
 const seq=[.2,.8,.5,.5,.5];let i=0;assert.ok(perso(uno('mazzafrusto',{b:{ca:14},rng:()=>seq[i++]??.5}))>0);
 assert.ok(ha(uno('randello'),'prono'));assert.ok(ha(uno('maglio',{rng:()=>.35,b:{stats:{FOR:1,DES:1,COS:1,INT:1,SAG:1,CAR:1}}}),'prono'));
 const s=scontro(eroe('ascia_bipenne'),nemico(3,2),nemico(3,3,'m2'));colpo(s);assert.ok(perso(s,'m2')>0);
});
test('falce da guerra: chi abbatte agisce ancora, una volta a scontro, e solo con lei',()=>{
 const f=(armi)=>{const s=scontro(eroe(armi),nemico(3,2,'m1',{hp:1}),nemico(2,3,'m2',{hp:1}),nemico(1,1,'m3'));colpo(s);return s};
 const s=f('falce_guerra');assert.equal(s.turno.azione,true);colpo(s,'m2');assert.equal(s.turno.azione,false);
 assert.equal(f(['spada_lunga','falce_guerra']).turno.azione,false);
});
test('scimitarra: la seconda arma fa danni pieni; due spade corte no',()=>{
 const due=(b)=>{const s=scontro(eroe(['pugnale',b]),nemico(3,2));colpo(s);const p=perso(s),r=CB.azione(s,{tipo:'attacca',attacco:b,bersaglio:'m1',bonus:true},{rng:()=>.6});assert.ok(r.ok);return perso(s)-p};
 assert.equal(due('scimitarra')-due('spada_corta'),2);
});
test('difese: spada lunga dopo il colpo, bastone da vicino, scudo giù con le armi a due mani',()=>{
 const s=uno('spada_lunga'),L=Object.values(s.creature);assert.equal(SP.caInPiu(s.creature.a,L),1);
 const b=eroe('bastone');assert.equal(SP.caInPiu(b,[b],{tipo:'mischia'}),1);assert.equal(SP.caInPiu(b,[b],{tipo:'distanza'}),0);
 const c=eroe(['spada_lunga','bastone']);assert.equal(SP.caInPiu(c,[c],{tipo:'mischia'}),0,'solo se è in mano');
 const z=uno('spadone',{e:{scudo:true}});assert.equal(SP.caInPiu(z.creature.a,[z.creature.a]),-2);for(let i=0;i<2;i++)CB.azione(z,{tipo:'fine'},{rng:()=>.01});assert.equal(SP.caInPiu(z.creature.a,[z.creature.a]),0);
 assert.equal(SP.caInPiu(uno('spada_corta',{e:{scudo:true}}).creature.a,[]),0);
});
test('scettro: magie più forti solo mentre lo si tiene in mano',()=>{
 const x=(armi)=>{const c=eroe(armi,2,2,{classe:'mago',incantesimi:MG.iniziali('mago')});return SP.danniExtra(c,nemico(5,2),{magia:true,tipo:'distanza'},{rng:()=>.5,creature:[]}).danni};
 assert.equal(x(['scettro','pugnale'])-x(['pugnale','scettro']),2);
});
test('si combatte con l\'arma in mano, si cambia gratis, e un\'arma da lancio vola',()=>{
 const s=scontro(eroe(['ascia_battaglia','spadone','arco_lungo']),nemico(3,2)),demo={scontro:s,log:[],eventi:[],modo:null,selezione:null};
 const v=DEMO.vista(demo);assert.deepEqual(v.armi.map(a=>[a.id,a.mano]),[['ascia_battaglia',true],['spadone',false],['arco_lungo',false]]);
 DEMO.bottone(demo,'arm:spadone',{rng:()=>.5});assert.equal(s.creature.a.attacchi[0].id,'spadone');assert.equal(s.turno.azione,true);
 DEMO.tocca(demo,{x:3,y:2},{rng:()=>.6});assert.equal(demo.selezione.anteprima.attacco,'spadone');
 DEMO.bottone(demo,'arm:arco_lungo',{rng:()=>.5});DEMO.tocca(demo,{x:3,y:2},{rng:()=>.6});assert.equal(demo.selezione.anteprima.attacco,'arco_lungo'===demo.selezione.anteprima.attacco?'mai':'spadone','da vicino l\'arco cede il posto');
 const l=scontro(eroe('ascia_lancio'),nemico(6,2)),d2={scontro:l,log:[],eventi:[],modo:null,selezione:null};l.turno.movimento=0;
 assert.ok(CB.azione(l,{tipo:'attacca',attacco:'ascia_lancio',bersaglio:'m1'},{rng:()=>.6}).ok);assert.ok(perso(l)>0);
 const k=scontro(eroe('ascia_lancio'),nemico(6,2)),d3={...d2,scontro:k,selezione:null};k.turno.movimento=0;DEMO.tocca(d3,{x:6,y:2},{rng:()=>.6});assert.equal(d3.selezione.tipo,'attacca');
 assert.ok(!CB.azione(scontro(eroe('spada_lunga'),nemico(6,2)),{tipo:'attacca',attacco:'spada_lunga',bersaglio:'m1'}).ok);
});
test('mercato: l\'arma comprata va in mano se è più forte; «tieni in mano» e prezzo proprio',()=>{
 const p=pg(['ascia_battaglia','arco_corto']);p.lumite=500;
 assert.equal(MC.compra(p,'arma:spadone'),null);assert.equal(p.armi[0],'spadone');assert.equal(p.lumite,465);
 assert.equal(MC.compra(p,'arma:maglio'),null);assert.equal(p.armi[0],'spadone');assert.equal(p.lumite,410);
 assert.equal(MC.tieni(p,'ascia_battaglia'),null);assert.equal(p.armi[0],'ascia_battaglia');assert.equal(p.armi.length,4);assert.match(MC.tieni(p,'picca'),/Non/);
});

test('falce, mannaia e sciabola applicano i tratti dichiarati',()=>{
 assert.equal(SP.passiInMeno(uno('falce_corta').creature.m1),1)
 assert.ok(perso(uno('mannaia',{b:{taglia:'grande'}}))>perso(uno('mannaia')))
 const fermo=uno('sciabola')
 const mosso=scontro(eroe('sciabola'),nemico(3,2))
 mosso.creature.a.passi=1
 colpo(mosso)
 assert.ok(perso(fermo)>perso(mosso))
})
