'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
globalThis.SQ_DATA=require('../js/data.js');
const BE=require('../js/bestiario5e.js'),NV=require('../js/dnd5e/nemici-v2.js'),L5=require('../js/scontro5e-live.js'),CB=require('../js/dnd5e/combat5e.js'),R5=require('../js/dnd5e/rules5e.js'),CN=require('../js/carta-nemico5e.js');
const campo=(S,id,strato)=>{for(const p of Object.values(S.pgs))p.hp=p.hpMax=300;S.strato=strato;return L5.avvia(S,[[id]],'evento',{attivi:Object.values(S.pgs),seed:5})};
const tavolo=()=>{const S={membri:[],pgs:{},strato:2,registro:[]};['muro','ombra'].forEach((a,i)=>{const p=R5.creaDaArchetipo(a,{id:'p'+i,owner:'d'+i,nome:'P'+i});p.v5e=true;p.stato='ok';p.zaino=[];S.membri.push(p.id);S.pgs[p.id]=p});return S};

test('quasi tutti i nemici comuni hanno un punto debole da scoprire, i capi no',()=>{
 let con=0,tot=0;for(let s=0;s<12;s++)for(const c of NV.comuni(s)){tot++;if((c.vulnerabilita||[]).length)con++;for(const t of c.vulnerabilita||[])assert.ok(!(c.resistenze||[]).includes(t),c.id)}
 assert.ok(con>=30,con+' su '+tot);
});
test('colpire insegna: la carta dice solo quello che si è provato, e resta nella campagna',()=>{
 const S=tavolo(),st=campo(S,'moroth',2),s=st.scontro,m=Object.values(s.creature).find(c=>c.tipoMostro==='moroth');
 const carta=()=>CN.datiCarta({},m,NV.scheda('moroth'),s.noti.moroth);
 assert.deepEqual(carta().difese,[]);assert.ok(carta().daScoprire);assert.equal(carta().ca,m.ca);assert.ok(carta().azioni.length);
 const pg=Object.values(s.creature).find(c=>c.lato==='pg');s.ordine=[pg.id,...s.ordine.filter(x=>x!==pg.id)];s.idx=0;s.turno={movimento:6,azione:true,bonus:true,attacchiRimasti:0};
 pg.x=m.x-1;pg.y=m.y;m.hp=m.hpMax=500;pg.attacchi=[{id:'t',nome:'Torcia',tipo:'mischia',bonus:50,danno:[1,4,1],tipoDanno:'fuoco',portata:1}];
 const r=CB.azione(s,{tipo:'attacca',bersaglio:m.id,attacco:'t'},{rng:()=>.6});assert.ok(r.ok,r.errore);assert.ok(r.eventi.some(e=>e.parola==='punto debole'));
 assert.deepEqual(carta().difese,['Punto debole: fuoco']);assert.ok(carta().daScoprire,'restano le resistenze');
 L5.riportaNeiPg(S);assert.ok(S.bestiario.moroth.d.includes('fuoco'));assert.equal(S.bestiario.moroth.n,1);
 const s2=campo(S,'moroth',2).scontro;assert.ok(s2.noti.moroth.d.includes('fuoco'),'la volta dopo lo sapete già');
});
test('battuti tre dello stesso tipo si sa tutto',()=>{const d=BE.difese(NV.scheda('moroth'),{n:2,b:3,d:[]});assert.equal(d.manca,false);assert.equal(d.note.length,2)});
test('senza bestiario (lezione, prove) la carta mostra le difese come prima',()=>{assert.ok(CN.datiCarta({},null,NV.scheda('moroth')).difese.length>=2)});
test('le pagine del Diario vanno dall\'alto in basso e non inventano niente',()=>{
 const p=BE.pagine({bestiario:{lurr:{n:1,b:0,d:[]},sodd:{n:2,b:4,d:[]},ignoto:{n:1,b:0,d:[]}}},NV);assert.deepEqual(p.map(x=>x.id),['sodd','lurr']);assert.ok(p[1].manca);assert.equal(p[0].manca,false);
});

test('«Che cosa sappiamo» resta anche nei capitoli dopo, senza doppioni',()=>{
 require('../scripts/controlla-contenuti.js').carica();const C=require('../js/campagna.js'),ids=Object.keys(C.SCENE).filter(id=>C.SCENE[id].log?.scoperto);assert.ok(ids.length>3);
 const g=C.saputo({c:{cap:2,saputo:[[0,ids[0]],[1,ids[1]]],percorso:[ids[2],ids[2]]}});
 assert.deepEqual(g.map(x=>x.n),[0,1,2]);assert.equal(g[2].voci.length,1);assert.ok(g.every(x=>x.titolo));
 assert.deepEqual(C.saputo({c:null}),[]);
});
