'use strict';
const test=require('node:test'),assert=require('node:assert');
const SR=require('../js/dnd5e/strati5e.js'),CB=require('../js/dnd5e/combat5e.js'),G=require('../js/dnd5e/griglia5e.js'),IA=require('../js/dnd5e/ia-mostri5e.js'),L5=require('../js/scontro5e-live.js');
const mappa=()=>({cols:14,rows:7,strato:3,celle:Array.from({length:7},()=>Array(14).fill(0)),muri:[]});
const cr=(id,lato,x,y,extra)=>({id,nome:id,lato,x,y,hp:40,hpMax:40,hpTemp:0,ca:12,vel:6,livello:5,taglia:'media',stats:{FOR:14,DES:14,COS:14,INT:14,SAG:14,CAR:14},resistenze:[],immunita:[],vulnerabilita:[],condizioni:[],stato:'attivo',reazione:true,schivata:false,morte:{successi:0,fallimenti:0},incantesimi:[],slot:{},
 attacchi:[{id:'arco',nome:'Arco',tipo:'distanza',bonus:5,danno:[1,6,2],tipoDanno:'perforante',portata:1,gittata:[16,64],piano:true},{id:'mazza',nome:'Mazza',tipo:'mischia',bonus:5,danno:[1,6,2],tipoDanno:'contundente',portata:1}],...extra});
const crea=(strato,...c)=>{const s=CB.creaScontro({mappa:{...mappa(),strato},creature:c,rng:()=>.5});SR.imposta(s);s.ordine=c.map(x=>x.id);s.idx=0;s.turno={movimento:6,azione:true,bonus:true,attacchiRimasti:0};return s};

test('Dolmor: nella nebbia non si colpisce oltre quattro caselle, se nessun compagno sta accanto al bersaglio',()=>{
 const a=cr('a','pg',0,3),b=cr('b','pg',0,5),m=cr('m1','mostri',8,3),s=crea(3,a,b,m);
 const no=CB.azione(s,{tipo:'attacca',bersaglio:'m1',attacco:'arco'},{rng:()=>.5});
 assert.equal(no.errore,'copertura_totale');assert.ok(s.turno.azione,'il tentativo non costa niente');
 b.x=7;b.y=4;SR.aggiorna(s);
 assert.ok(CB.azione(s,{tipo:'attacca',bersaglio:'m1',attacco:'arco'},{rng:()=>.5}).ok,'il compagno accanto fa segno con la corda');
});
test('la nebbia vale anche per i nemici, e da vicino si vede',()=>{
 const a=cr('a','pg',0,3),m=cr('m1','mostri',8,3),s=crea(3,a,m);
 assert.equal(G.copertura(s.mappa,[],m,a).livello,3);m.x=4;SR.aggiorna(s);assert.ok(G.copertura(s.mappa,[],m,a).livello<3);
});
test('negli altri strati la nebbia non c\'è',()=>{
 const a=cr('a','pg',0,3),m=cr('m1','mostri',8,3),s=crea(5,a,m);assert.ok(G.copertura(s.mappa,[],a,m).livello<3);assert.equal(SR.testo(s),'');
});
test('Noruun: i nemici vanno su chi ha fatto rumore, anche se un altro è più ferito',()=>{
 const a=cr('a','pg',5,3),b=cr('b','pg',5,5,{hp:5}),m=cr('m1','mostri',6,4),s=crea(6,a,b,m);
 assert.equal(IA.scegliBersaglio(s,m).id,'b');
 assert.ok(CB.azione(s,{tipo:'chiama'}).ok);assert.equal(s.turno.bonus,false);assert.ok(s.turno.azione);
 assert.equal(IA.scegliBersaglio(s,m).id,'a');assert.match(SR.testo(s),/a\b/);
 s.round+=2;assert.equal(IA.scegliBersaglio(s,m).id,'b','il rumore si dimentica');
});
test('Noruun: magie e armi pesanti fanno rumore, archi e lame leggere no',()=>{
 const a=cr('a','pg',5,3),m=cr('m1','mostri',6,3,{hp:400,hpMax:400}),s=crea(6,a,m);
 CB.azione(s,{tipo:'attacca',bersaglio:'m1',attacco:'arco'},{rng:()=>.5});assert.equal(SR.sentito(s),null);
 s.turno.azione=true;CB.azione(s,{tipo:'attacca',bersaglio:'m1',attacco:'mazza'},{rng:()=>.5});assert.equal(SR.sentito(s).id,'a');
});
test('fuori da Noruun non ci si può far sentire',()=>{
 const a=cr('a','pg',5,3),m=cr('m1','mostri',6,3),s=crea(5,a,m);assert.equal(CB.azione(s,{tipo:'chiama'}).ok,false);
});
test('lo stato resta solo JSON e la regola si legge sulla carta di apertura',()=>{
 const a=cr('a','pg',0,3),m=cr('m1','mostri',8,3),s=crea(3,a,m);assert.deepEqual(JSON.parse(JSON.stringify(s)),s);
 assert.match(SR.carta({mappa:{strato:3}}).testo,/quattro caselle/i);assert.match(SR.carta({mappa:{strato:6}}).testo,/rumore/i);assert.equal(SR.carta({mappa:{strato:0}}),null);
});
const fineGiro=s=>{s.idx=s.ordine.length-1;const c=CB.attivo(s);s.turno={movimento:0,azione:false,bonus:false,attacchiRimasti:0};assert.ok(CB.azione(s,{tipo:'fine',attore:c.id},{rng:()=>.5}).ok)};
test('Thessalor: a fine dei giri pari la corrente sposta di due caselle chi non ha un appiglio accanto',()=>{
 const a=cr('a','pg',3,1),b=cr('b','pg',3,5),m=cr('m1','mostri',8,5),capo=cr('m2','mostri',8,1,{ruolo:'capo'}),s=crea(7,a,b,m,capo);
 s.mappa.celle[4][3]=1;const d=SR.verso(s);
 fineGiro(s);assert.equal(a.x,3,'il primo giro la corrente è ferma');assert.match(SR.testo(s),/fine giro/);
 fineGiro(s);assert.equal(a.x,3+2*d);assert.equal(b.x,3,'accanto a un ostacolo ci si tiene');assert.equal(m.x,8+2*d);assert.equal(capo.x,8,'i capi reggono');
});
test('la corrente si ferma contro chi c\'è già e contro il bordo, e non sovrappone nessuno',()=>{
 const a=cr('a','pg',0,1),b=cr('b','pg',1,1),c=cr('c','pg',12,3),e=cr('e','pg',13,3),m=cr('m1','mostri',7,5),s=crea(7,a,b,c,e,m);
 s.round=2;fineGiro(s);const k=Object.values(s.creature).map(q=>q.x+','+q.y);assert.equal(new Set(k).size,k.length);for(const q of Object.values(s.creature))assert.ok(q.x>=0&&q.x<14);
});
test('Xhorneth: si colpisce da lontano solo chi è vicino alla lanterna, che si passa di mano',()=>{
 const a=cr('a','pg',5,3),b=cr('b','pg',4,3),m=cr('m1','mostri',8,3),n=cr('m2','mostri',11,3),s=crea(8,a,b,m,n);
 assert.equal(SR.lanterna(s).id,'a');
 assert.ok(G.copertura(s.mappa,[],b,m).livello<3,'illuminato');assert.equal(G.copertura(s.mappa,[],b,n).livello,3,'al buio');
 assert.ok(G.copertura(s.mappa,[],n,b).livello<3,'loro al buio ci vedono');
 assert.ok(CB.azione(s,{tipo:'lanterna',bersaglio:'b'}).ok);assert.equal(SR.lanterna(s).id,'b');assert.equal(s.turno.bonus,false);
 b.stato='privo_di_sensi';SR.aggiorna(s);assert.equal(SR.lanterna(s).id,'a','se chi la tiene cade, passa al più vicino');
});
test('Xhorneth: i nemici cercano chi tiene la lanterna',()=>{
 const a=cr('a','pg',5,3),b=cr('b','pg',5,5,{hp:5}),m=cr('m1','mostri',6,4),s=crea(8,a,b,m);assert.equal(IA.scegliBersaglio(s,m).id,'b','nel primo giro no');s.round=2;assert.equal(IA.scegliBersaglio(s,m).id,'a');
});
