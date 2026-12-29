/* Luoghi da frugare: regole (js/luogo5e.js), testi (js/content/luoghi_v2.js) e collegamento con la campagna */
const test=require('node:test'),assert=require('node:assert/strict');
const {carica}=require('../scripts/controlla-contenuti.js');
carica();
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),D=require('../js/dnd5e/data5e.js'),LU=require('../js/luogo5e.js'),CT=require('../js/content/luoghi_v2.js'),BIVI=require('../js/content/bivi_v2.js');
const ID='c01_cantine',ARC=['muro','corda','ombra','scintilla','segnato'];
function tavolo(n=3,seme=7){const S=C.nuova('Luoghi');for(let i=0;i<n;i++){const p=R5.creaDaArchetipo(ARC[i%5],{id:'p'+i,owner:'d'+i,nome:'P'+i});p.v5e=true;p.genere='m';p.gilda='cavatore';p.lumite=0;p.zaino=[];C.applica(S,{type:'unisci',pg:p},{dev:'d'+i})}
 S.c.seme=seme;S.c.cap=0;S.strato=0;S.fase='mappa';S.c.fase='scena';S.c.scena=ID;return S}
const fa=(S,i,a)=>C.applica(S,{type:'luogo',pid:'p'+i,...a},{dev:'d'+i});
const cerca=(S,i,punto,modo='fretta')=>fa(S,i,{k:'cerca',punto,modo});
const conDado=(d,f)=>{const v=SQ.rng;SQ.rng=()=>(d-.5)/20;try{return f()}finally{SQ.rng=v}};

test('ogni luogo ha i tre indizi, segni, posti nel disegno e abilità vere',()=>{
 for(const [id,L] of Object.entries(CT.LUOGHI)){
  assert.ok(C.SCENE[id]&&C.SCENE[id].luogo===id);assert.equal(Object.keys(L.segni).length,4);
  assert.deepEqual(L.punti.map(p=>p.da.indizio).filter(Boolean).sort(),['falso','primo','ultimo']);
  assert.equal(new Set(L.punti.map(p=>p.id)).size,L.punti.length);assert.equal(L.punti.filter(p=>p.segreto).length,1);
  assert.ok(L.punti.length>=7,'in otto c\'è da fare per tutti');
  for(const p of [...L.punti,L.cassa]){for(const v of [p.x,p.y,p.piede.x,p.piede.y])assert.ok(v>=4&&v<=96);if(p.calma){assert.ok(D.ABILITA[p.calma.abilita]);assert.ok(p.calma.cd>=8&&p.calma.cd<=15)}}
  const tutto=JSON.stringify(L);assert.ok(!/[—→]/.test(tutto));assert.ok(!/\b(Orlo|Taglio|Squarcio)\b/.test(tutto));
 }
});
test('gli indizi bastano: primo, ultimo e falso danno una sola soluzione, e l\'ordine cambia da partita a partita',()=>{
 const viste=new Set();
 for(let s=1;s<=400;s++){const o=LU.ordine(ID,s);assert.equal(new Set([...o.buoni,o.falso]).size,4);viste.add(o.buoni.join())}
 assert.equal(viste.size,24);
 const S=tavolo(3,11),o=LU.ordine(ID,11),L=LU.def(ID),t=id=>LU.testoTrovato(ID,11,L.punti.find(p=>p.id===id));
 assert.ok(t('ganci').includes(L.segni[o.buoni[0]]));assert.ok(t('pilastro').includes(L.segni[o.buoni[2]]));assert.ok(t('nicchia').toLowerCase().includes(L.segni[o.falso].toLowerCase()));
 assert.ok(S);
});
test('con calma non fa rumore se riesce; se fallisce si perde la mossa e si può riprovare; in fretta riesce sempre',()=>{
 const S=tavolo(3);
 assert.equal(conDado(20,()=>cerca(S,0,'ganci','calma')),null);assert.equal(S.c.luogo.rumore,0);assert.ok(S.c.luogo.trovati.ganci);
 assert.equal(conDado(1,()=>cerca(S,1,'muro','calma')),null);assert.equal(S.c.luogo.rumore,1);assert.ok(!S.c.luogo.trovati.muro);
 cerca(S,1,'muro');assert.equal(S.c.luogo.rumore,3);assert.ok(S.c.luogo.trovati.muro);assert.equal(S.pgs.p1.zaino.length,1);
 assert.match(cerca(S,1,'scolo'),/mosse/);assert.match(cerca(S,0,'ganci'),/Già/);
});
test('quello che trova uno lo legge solo lui, finché non lo mostra',()=>{
 const S=tavolo(3);cerca(S,0,'ganci');
 const di=i=>C.vistaLuogo(S,['p'+i]).punti.find(p=>p.id==='ganci');
 assert.ok(di(0).dice);assert.equal(di(1).dice,'');assert.equal(di(1).di,'P0');
 assert.match(fa(S,1,{k:'dillo',punto:'ganci'}),/trovato/);fa(S,0,{k:'dillo',punto:'ganci'});assert.ok(di(1).dice);
});
test('il punto nascosto lo vede uno solo',()=>{
 const S=tavolo(4),chi=[0,1,2,3].filter(i=>C.vistaLuogo(S,['p'+i]).punti.some(p=>p.segreto));assert.equal(chi.length,1);
 assert.match(cerca(S,(chi[0]+1)%4,'arcata'),/Non vedi/);assert.equal(cerca(S,chi[0],'arcata'),null);assert.ok(S.pgs['p'+chi[0]].lumite>=30);
});
test('la cassa: ordine giusto la apre, sbagliato fa rumore e costa Eco; la guardia abbassa il rumore',()=>{
 const S=tavolo(3),o=LU.ordine(ID,7).buoni,san=S.pgs.p0.san;
 fa(S,0,{k:'sigilli',ordine:o.slice().reverse()});assert.equal(S.c.luogo.rumore,2);assert.ok(S.pgs.p0.san<san);
 fa(S,1,{k:'guardia'});assert.equal(S.c.luogo.rumore,0);
 fa(S,2,{k:'sigilli',ordine:o});assert.ok(S.c.luogo.aperta);
 for(let i=0;i<3;i++)C.applica(S,{type:'voto',pid:'p'+i,v:0},{dev:'d'+i});
 assert.ok(S.c.segni.c01_sigilli);assert.equal(S.c.esito.vai,'c01_cassa');
 C.applica(S,{type:'avanti',pid:'p0'},{dev:'d0'});assert.equal(S.c.scena,'c01_cassa');
 const via=C.scelte(S,C.scena(S)).find(x=>x.t.startsWith('Fatela tacere'));assert.ok(via);
 const xp=S.pgs.p0.xp;for(let i=0;i<3;i++)C.applica(S,{type:'voto',pid:'p'+i,v:via.i},{dev:'d'+i});
 assert.equal(S.c.esito.scontro,null);assert.ok(Object.values(S.pgs).some(p=>p.xp>xp));C.applica(S,{type:'avanti',pid:'p0'},{dev:'d0'});assert.equal(S.combat5e.scontro.esplora.luogo,'c01_ritorno','la risalita adesso è un luogo a stanze, senza mostri');
});
test('troppo rumore: il luogo finisce, si va avanti lo stesso e lo scontro dopo è più duro',()=>{
 const S=tavolo(1);for(const p of ['ganci','pilastro','muro'])cerca(S,0,p);
 assert.ok(S.c.esito&&!S.c.esito.ok);assert.ok(S.c.segni.c01_svegliato);assert.equal(C.luogo(S),null);
 assert.ok(BIVI.pesoPer('c01_cassa',r=>C.requisito(S,r)).vita>1);
 C.applica(S,{type:'avanti',pid:'p0'},{dev:'d0'});assert.equal(S.c.scena,'c01_cassa');assert.ok(!C.scelte(S,C.scena(S)).some(x=>x.t.startsWith('Fatela tacere')));
});
test('chi vota e basta attraversa la scena; con eroi non 5e resta quella di prima',()=>{
 const S=tavolo(2);for(let i=0;i<2;i++)C.applica(S,{type:'voto',pid:'p'+i,v:1},{dev:'d'+i});assert.equal(S.c.esito.vai,'c01_cassa');assert.equal(S.c.esito.prova,null);
 const V=tavolo(2);V.pgs.p1.v5e=false;assert.equal(C.luogo(V),null);
});
test('da uno a otto eroi: mosse per tutti, e lo stato passa da JSON',()=>{
 for(let n=1;n<=8;n++){const tot=n*LU.mani(n);assert.ok(tot>=5&&tot<=8,n+' '+tot);const S=JSON.parse(JSON.stringify(tavolo(n)));assert.equal(C.vistaLuogo(S,['p0']).eroi.length,n);assert.equal(cerca(S,0,'ganci'),null)}
});
test('non si agisce per gli altri né con dati storti',()=>{
 const S=tavolo(2);assert.ok(C.applica(S,{type:'luogo',pid:'p0',k:'cerca',punto:'ganci'},{dev:'d1'}));
 for(const a of [{k:'boh'},{k:'cerca',punto:'__proto__'},{k:'sigilli',ordine:['candela','candela','occhio']},{k:'sigilli',ordine:['toString','goccia','occhio']},{k:'sigilli'},{k:'guardia'}])assert.equal(typeof fa(S,0,a),'string');
});
test('fino a quattro eroi la prima mossa di tutti in fretta non chiude il luogo',()=>{
 const LU=require('../js/luogo5e.js');for(const n of [1,2,3,4])assert.ok(n*2<LU.rumoreMax(n),n+' eroi');
});
