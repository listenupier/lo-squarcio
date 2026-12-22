const test=require('node:test'),assert=require('node:assert/strict');
const D=require('../js/data.js'),RP=require('../js/dnd5e/reperti5e.js'),CB=require('../js/dnd5e/combat5e.js'),CR=require('../js/dnd5e/creatura5e.js'),DN=require('../js/dnd5e/danno5e.js'),NV=require('../js/dnd5e/nemici-v2.js'),R5=require('../js/dnd5e/rules5e.js'),SA=require('../js/dnd5e/sanita5e.js');
const mappa=()=>({cols:12,rows:8,celle:Array.from({length:8},()=>Array(12).fill(0))});
const eroe=(id,x,y,zaino=[],extra={})=>{const p=R5.creaDaArchetipo('muro',{id,nome:id});p.zaino=zaino;return Object.assign(CR.daPg(p,{x,y}),{hp:60,hpMax:60},extra)};
const nemico=(id,x,y,uid='m1',extra={})=>Object.assign(CR.daMostro(NV.scheda(id),{x,y},uid),{tratto:null,hp:200,hpMax:200,ca:1},extra);
const scontro=c=>{let i=0;return CB.creaScontro({mappa:mappa(),creature:c,rng:()=>i++===0?.99:.01})};
const colpisci=(s,a,b,rng)=>CB.azione(s,{tipo:'attacco',attacco:s.creature[a].attacchi[0].id,bersaglio:b},{rng});
const attacca=(s,b,rng=()=>.6)=>{const c=CB.attivo(s);const r=CB.azione(s,{tipo:'attacca',attacco:c.attacchi[0].id,bersaglio:b},{rng});assert.ok(r.ok,JSON.stringify(r.motivo||r));return r};

test('reperti: ogni capo di strato e Tsathoggua ne lascia uno, con un testo breve; nessuno si compra',()=>{
 for(let s=0;s<11;s++)assert.ok(RP.diCapo([NV.capo(s).id]),'strato '+s);
 assert.equal(RP.diCapo(['tsathoggua']),'r_nome');assert.equal(RP.diCapo(['sodd']),null);
 for(const [id,r] of Object.entries(RP.REPERTI)){assert.ok(r.t.length<=110,id);assert.ok(!D.OGGETTI[id].prezzo&&D.OGGETTI[id].cimelio)}
});
test('reperti: ne valgono tre, i primi dello zaino; «indossa» li scambia',()=>{
 const p={zaino:['tonico','r_elmo','r_anello','r_sigillo','r_corona','r_elmo']};
 assert.deepEqual(RP.attivi(p),['r_elmo','r_anello','r_sigillo']);assert.equal(RP.indossa(p,'r_corona'),null);
 assert.deepEqual(RP.attivi(p),['r_corona','r_elmo','r_anello']);assert.ok(RP.indossa(p,'r_corona'));assert.ok(RP.indossa(p,'tonico'));
});
test('reperti: Elmo e Branchia cambiano la scheda di scontro',()=>{
 const a=eroe('a',1,1),b=eroe('b',1,1,['r_elmo','r_branchia']);
 assert.equal(b.ca,a.ca+2);assert.equal(b.vel,a.vel-1);assert.ok(b.resistenze.includes('freddo'));
});
test('reperti: Catena, Lampada e Abaco',()=>{
 let s=scontro([eroe('a',2,2,['r_catena']),nemico('sodd',3,2)]);attacca(s,'m1');assert.ok(s.creature.m1.condizioni.some(c=>c.id==='prono'));
 s=scontro([eroe('a',2,2,['r_lampada']),nemico('sodd',3,2,'m1',{hp:1}),nemico('sodd',2,3,'m2',{hp:1}),nemico('sodd',8,3,'m3')]);
 attacca(s,'m1');assert.equal(s.turno.azione,true);attacca(s,'m2');assert.ok(!s.turno.azione,'una volta a scontro');
 s=scontro([eroe('a',2,2,['r_abaco']),nemico('sodd',3,2,'m1',{ca:15})]);let n=0;const r=attacca(s,'m1',()=>n++===0?.05:.9);
 assert.ok(r.eventi.some(e=>e.parola==='si ritira'));assert.ok(s.creature.m1.hp<200);
});
test('reperti: Corona, Sigillo e Anello proteggono chi li porta',()=>{
 const m=nemico('sodd',3,2,'m1',{attacchi:[{id:'x',nome:'x',tipo:'mischia',bonus:50,danno:[0,1,40],tipoDanno:'tagliente',portata:1,gittata:null}]});
 const prova=(z,hp)=>{const s=scontro([m,eroe('a',2,2,z,{hp})].map(c=>({...c,condizioni:[]})));attacca(s,'a');return s};
 let s=prova(['r_corona'],20);assert.equal(s.creature.a.hp,1);assert.equal(s.creature.a.stato,'attivo');
 s=prova(['r_sigillo'],60);assert.equal(s.creature.a.hp,40);
 s=prova(['r_anello'],60);assert.ok(s.creature.m1.hp<200);
});
test('reperti: danni in più e critico più facile; Sonno dimezza la Sanità persa',()=>{
 const tiro=(z,extra,rng)=>{const a=eroe('a',2,2,z),b=nemico('gruvar',3,2,'m1',extra);return DN.tiraAttacco(a,b,a.attacchi[0],{creature:[a,b],rng:rng||(()=>.6)})};
 assert.ok(tiro(['r_nome']).danni>tiro([]).danni);assert.ok(tiro(['r_cesoie'],{hp:50}).danni>tiro([],{hp:50}).danni);assert.equal(tiro(['r_cesoie']).danni,tiro([]).danni);
 assert.ok(tiro(['r_battaglio'],{},()=>.93).crit);assert.ok(!tiro([],{},()=>.93).crit);
 const c=eroe('a',1,1,['r_sonno'],{san:50});SA.applicaPerdita(c,9,{rng:()=>.5});assert.equal(c.san,46);
});
test('presagio: più reperti ha il gruppo, più i nemici reggono e picchiano; senza, non cambia niente',()=>{
 const L5=require('../js/scontro5e-live.js'),g=z=>[1,2,3].map(()=>({zaino:z}));
 assert.deepEqual(L5.presagio(g([])),{vita:1,danno:1});
 const uno=L5.presagio(g(['r_elmo'])),tre=L5.presagio(g(['r_elmo','r_anello','r_nome','r_corona']));
 assert.ok(uno.vita>1&&tre.vita>uno.vita&&tre.danno>uno.danno&&tre.danno<1.7);
});
