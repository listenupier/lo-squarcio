/* Giochi di squadra, seconda serie (js/squadra5e.js): il labirinto diviso e le candele in silenzio */
const test=require('node:test'),assert=require('node:assert/strict');
require('../scripts/controlla-contenuti.js').carica();
const C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),GI=require('../js/giochi5e.js'),Q=require('../js/squadra5e.js'),CT=require('../js/content/giochi_v2.js');
const ARC=['muro','corda','ombra','scintilla','segnato'];
function tavolo(n,scena,seme=7){const S=C.nuova('Giochi');for(let i=0;i<n;i++){const p=R5.creaDaArchetipo(ARC[i%5],{id:'p'+i,owner:'d'+i,nome:'P'+i});p.v5e=true;p.genere='m';p.gilda='cavatore';p.lumite=0;p.zaino=[];C.applica(S,{type:'unisci',pg:p},{dev:'d'+i})}
 S.c.seme=seme;S.fase='mappa';S.c.fase='scena';S.c.scena=scena;return S}
const fa=(S,i,a)=>C.applica(S,{type:'gioco',pid:typeof i==='number'?'p'+i:i,...a},{dev:typeof i==='number'?'d'+i:S.pgs[i].owner});
const batti=S=>C.applica(S,{type:'gioco',k:'batti'},{dev:'host'});
const orologio=f=>{const v=Date.now;let t=1e12;Date.now=()=>t;try{return f(ms=>{t+=ms})}finally{Date.now=v}};
const mossa=S=>GI.compagno(S,C.gioco(S),C.presenti(S),null,Date.now());

test('labirinto: la strada esiste sempre, i pericoli sono tutti divisi e in gruppo nessuno li vede tutti',()=>{
 const G=CT.GIOCHI.c04_mappa;
 for(let s=1;s<=300;s++){const L=Q.pianta(G,'c04_mappa',s),d=Q.distanze(L,L.via,new Set(L.pericoli));
  assert.equal(L.pericoli.length,G.pericoli);assert.equal(L.soste.length,3);for(const p of [L.uscita,...L.soste])assert.ok(p in d,'seme '+s);
  assert.equal(new Set([L.via,L.uscita,...L.soste,...L.pericoli]).size,5+G.pericoli)}
 for(let n=1;n<=8;n++){const S=tavolo(n,'c04_mappa',n),v=Object.keys(S.pgs).map(id=>C.vistaGioco(S,id)),tutti=v.flatMap(x=>x.pericoli.map(p=>p.p));
  assert.equal(new Set(tutti).size,G.pericoli);assert.equal(tutti.length,G.pericoli,'ognuno visto da uno solo');assert.ok(v.every(x=>x.pericoli.length));
  assert.deepEqual([...new Set(v.flatMap(x=>x.direzioni.map(d=>d.d)))].sort(),[0,1,2,3]);if(n>1)assert.ok(v.every(x=>x.pericoli.length<G.pericoli&&x.direzioni.length<4&&!x.coperti))}
});
test('labirinto: parlandosi si vince da 1 a 8; tre lanterne e si perde',()=>{
 for(let n=1;n<=8;n++){const S=tavolo(n,'c04_mappa',n+20);let g=0;while(C.gioco(S)&&g++<90){const {pid,...a}=mossa(S);assert.ok(!fa(S,pid,a))}
  assert.equal(S.c.giochi.c04_mappa,'bene','in '+n);assert.ok(S.c.segni.c04_strada_a_mente)}
 const S=tavolo(1,'c04_mappa'),L=Q.pianta(CT.GIOCHI.c04_mappa,'c04_mappa',7),san=S.pgs.p0.san;
 /* fino a una casa accanto a una lanterna, poi ci si va contro */
 const d=Q.distanze(L,L.via,new Set(L.pericoli)),vicina=Object.keys(d).map(Number).filter(p=>[0,1,2,3].some(k=>L.pericoli.includes(Q.passo(L,p,k)))).sort((a,b)=>d[a]-d[b])[0];
 const verso=Q.distanze(L,vicina,new Set(L.pericoli));let pos=L.via;while(pos!==vicina){const k=[0,1,2,3].find(k=>{const z=Q.passo(L,pos,k);return z>=0&&verso[z]===verso[pos]-1});assert.ok(!fa(S,0,{k:'passo',v:k,da:pos}));pos=Q.passo(L,pos,k)}
 const k=[0,1,2,3].find(k=>L.pericoli.includes(Q.passo(L,pos,k)));for(let i=0;i<3;i++)fa(S,0,{k:'passo',v:k,da:pos});
 assert.equal(S.c.giochi.c04_mappa,'male');assert.ok(S.pgs.p0.san<san);
});
test('labirinto: non si spinge per gli altri, una mossa ripetuta non vale due volte, da soli riguardare costa',()=>{
 const S=tavolo(2,'c04_mappa'),L=Q.pianta(CT.GIOCHI.c04_mappa,'c04_mappa',7);assert.ok(fa(S,1,{k:'passo',v:0,da:L.via}));for(const v of [-1,4,'0',null,.5])assert.ok(fa(S,0,{k:'passo',v,da:L.via}));assert.ok(fa(S,0,{k:'riguarda'}));
 const T=tavolo(4,'c04_mappa'),{pid,...a}=mossa(T);assert.ok(!fa(T,pid,a));const p=T.c.gioco.pos,n=T.c.gioco.n;fa(T,pid,a);assert.equal(T.c.gioco.pos,p);assert.equal(T.c.gioco.n,n);
 const U=tavolo(1,'c04_mappa');fa(U,0,{k:'riguarda'});assert.equal(U.c.gioco.respiro,2);fa(U,0,{k:'riguarda'});assert.ok(fa(U,0,{k:'riguarda'}));assert.equal(U.c.gioco.respiro,1);assert.ok(!U.c.gioco.fine);
});
test('candele: chi aspetta il momento giusto vince da 1 a 8, e nessuno vede le candele degli altri',()=>orologio(avanti=>{
 for(let n=1;n<=8;n++){const S=tavolo(n,'c13_ingresso',n);for(let i=0;i<n;i++)assert.ok(!fa(S,i,{k:'pronto'}));assert.ok(S.c.gioco.via);
  const v=C.vistaGioco(S,'p0');assert.ok(v.altri.length);assert.ok(v.altri.every(a=>!('mani' in a)&&Object.keys(a).sort().join()==='n,nome'));
  let g=0;while(C.gioco(S)&&g++<6000){avanti(100);const m=mossa(S);if(m){const {pid,...a}=m;fa(S,pid,a)}else batti(S)}
  assert.equal(S.c.giochi.c13_ingresso,'bene','in '+n);assert.equal(S.c.gioco.errori,0)}
}));
test('candele: accendere troppo presto piega quelle più basse; chi preme sempre subito perde',()=>orologio(avanti=>{
 const S=tavolo(3,'c13_ingresso',3);for(let i=0;i<3;i++)fa(S,i,{k:'pronto'});let g=0;
 while(C.gioco(S)&&g++<100){avanti(3500);const alta=Object.entries(S.c.gioco.mani).filter(([,l])=>l.length).sort((a,b)=>b[1][0]-a[1][0])[0];const e=S.c.gioco.errori;fa(S,alta[0],{k:'accendi',v:alta[1][0]});assert.ok(S.c.gioco.errori<=e+1,'uno sbaglio alla volta')}
 assert.equal(S.c.giochi.c13_ingresso,'male');assert.ok(S.c.segni.c13_candele_storte);
}));
test('candele: doppio tocco, candela non propria, chi esce, orologio fermo',()=>orologio(avanti=>{
 const S=tavolo(2,'c13_ingresso',5);assert.ok(fa(S,0,{k:'accendi',v:1}));fa(S,0,{k:'pronto'});assert.ok(!S.c.gioco.via);fa(S,1,{k:'pronto'});avanti(4000);
 const h=S.c.gioco.mani;assert.ok(fa(S,0,{k:'accendi',v:h.p0[1]}),'prima la più bassa');const n=S.c.gioco.n;fa(S,0,{k:'accendi',v:h.p1[0]});assert.equal(S.c.gioco.n,n);
 const v=h.p0[0];fa(S,0,{k:'accendi',v});const dopo=JSON.stringify(S.c.gioco);fa(S,0,{k:'accendi',v});assert.equal(JSON.stringify(S.c.gioco),dopo);
 S.assenti={p1:Date.now()};batti(S);let g=0;while(C.gioco(S)&&g++<20){avanti(4000);const m=S.c.gioco.mani.p0;if(m&&m.length)fa(S,0,{k:'accendi',v:m[0]});else batti(S)}assert.ok(S.c.gioco.fine);
 const T=tavolo(1,'c13_ingresso',5);fa(T,0,{k:'pronto'});avanti(3600000);batti(T);assert.equal(T.c.gioco.accese.length,0);assert.equal(T.c.gioco.errori,0);
}));
test('le candele giuste aprono una strada nella scena dopo',()=>{const S=tavolo(2,'c13_scena');const n=C.scelte(S,C.scena(S)).length;S.c.segni.c13_silenzio_imparato=1;assert.equal(C.scelte(S,C.scena(S)).length,n+1)});

test('nomi: ricordandosi si vince da 1 a 8, e c\'è sempre almeno un nome buono',()=>orologio(avanti=>{
 for(let n=1;n<=8;n++){const S=tavolo(n,'c15_rito',n);for(let i=0;i<n;i++)assert.ok(!fa(S,i,{k:'pronto'}));let g=0;
  while(C.gioco(S)&&g++<200){avanti(2000);const q=S.c.gioco;assert.equal(q.scelte.length,4);assert.equal(new Set(q.scelte).size,4);assert.ok(q.scelte.some(v=>!q.detti.includes(v)));if(q.detti.length>1)assert.ok(q.scelte.some(v=>q.detti.includes(v)),'qualcuno già detto');
   for(const id of Object.keys(S.pgs))assert.equal(C.vistaGioco(S,id).scelte.length,id===q.chi?4:0,'li vede solo chi recita');
   const m=mossa(S);if(m){const {pid,...a}=m;assert.ok(!fa(S,pid,a))}}
  assert.equal(S.c.giochi.c15_rito,'bene','in '+n);assert.equal(S.c.gioco.respiro,S.c.gioco.max)}
}));
test('nomi: ripetere o tacere costa la voce; turni degli altri, doppi tocchi, uscite e orologio fermo no',()=>orologio(avanti=>{
 const S=tavolo(3,'c15_rito',4);for(let i=0;i<3;i++)fa(S,i,{k:'pronto'});const q=()=>S.c.gioco,buono=()=>q().scelte.find(v=>!q().detti.includes(v));avanti(3000);
 const t=q().turno,chi=q().chi,v=buono();assert.ok(fa(S,chi==='p1'?2:1,{k:'dici',v,da:t}));assert.ok(!fa(S,chi,{k:'dici',v,da:t}));assert.equal(q().detti.length,1);fa(S,chi,{k:'dici',v,da:t});assert.equal(q().detti.length,1);assert.equal(q().respiro,3);assert.notEqual(q().chi,chi);
 avanti(3600000);batti(S);assert.equal(q().respiro,3,'orologio fermo');
 avanti(13000);batti(S);assert.equal(q().respiro,2,'silenzio');
 const via=q().chi;S.assenti={[via]:Date.now()};batti(S);assert.notEqual(q().chi,via);assert.equal(q().respiro,2);
 let g=0;while(C.gioco(S)&&g++<60){avanti(2000);const gia=q().scelte.find(v=>q().detti.includes(v));fa(S,q().chi,{k:'dici',v:gia!==undefined?gia:buono(),da:q().turno})}
 assert.equal(S.c.giochi.c15_rito,'male');assert.ok(S.c.segni.c15_nomi_persi);
}));
test('il nome di Ysolde tenuto dall\'acqua torna nei capitoli 22 e 24',()=>{const CO=require('../js/content/conseguenze_v2.js');
 for(const id of ['c22_archivio','c24_scontro_mente']){const sc=C.scena(tavolo(2,id)),t=s=>CO.testoScena(sc,r=>r.segno===s);assert.notEqual(t('c15_ysolde_tenuta'),t('nessuno'),id)}});

const colpisci=(S,f)=>{for(const [b,pid] of Object.entries(S.c.gioco.parti))if(!(b in S.c.gioco.colpi))f(+b,pid)};
test('ritmo: a tempo si vince da 1 a 8, tutti hanno almeno un battito, e il polso si spegne sempre prima',()=>orologio(avanti=>{
 for(let n=1;n<=8;n++){const S=tavolo(n,'c21_ritmo',n);for(let i=0;i<n;i++)assert.ok(!fa(S,i,{k:'pronto'}));let g=0;
  while(C.gioco(S)&&g++<900){avanti(100);const q=S.c.gioco;assert.equal(new Set(Object.values(q.parti)).size,n);const m=mossa(S);if(m){const {pid,...a}=m;assert.ok(!fa(S,pid,a))}else batti(S)}
  assert.equal(S.c.giochi.c21_ritmo,'bene','in '+n);assert.equal(S.c.gioco.errori,0);assert.ok(g>300&&g<600,'tra 30 e 60 secondi: '+g/10)}
 for(let i=1;i<Q.GIRI.length;i++)assert.ok(Q.GIRI[i].udibili<Q.GIRI[i-1].udibili&&Q.GIRI[i].passo<Q.GIRI[i-1].passo);
}));
test('ritmo: fuori tempo o in silenzio il conto cede; i battiti degli altri, i doppi colpi e l\'orologio fermo non contano',()=>orologio(avanti=>{
 const S=tavolo(3,'c21_ritmo',4);for(let i=0;i<3;i++)fa(S,i,{k:'pronto'});const q=()=>S.c.gioco,da=()=>q().prova;
 const [b,pid]=Object.entries(q().parti)[0],altro=Object.keys(S.pgs).find(p=>p!==pid);assert.ok(fa(S,altro,{k:'colpo',v:+b,scarto:0,da:da()}));
 for(const scarto of [undefined,'0',NaN,Infinity])assert.ok(fa(S,pid,{k:'colpo',v:+b,scarto,da:da()}));
 assert.ok(!fa(S,pid,{k:'colpo',v:+b,scarto:Q.TIENE+1,da:da()}));fa(S,pid,{k:'colpo',v:+b,scarto:0,da:da()});assert.equal(q().colpi[b],0,'il primo colpo vale');
 avanti(3600000);batti(S);assert.equal(q().errori,0,'orologio fermo');assert.deepEqual(q().colpi,{});
 avanti(15000);batti(S);assert.equal(q().errori,3);avanti(15000);batti(S);assert.equal(S.c.giochi.c21_ritmo,'male');assert.ok(S.c.segni.c21_conto_perso);
 const T=tavolo(2,'c21_ritmo',4);for(let i=0;i<2;i++)fa(T,i,{k:'pronto'});T.assenti={p1:Date.now()};colpisci(T,(b,pid)=>{if(pid==='p0')fa(T,pid,{k:'colpo',v:b,scarto:0,da:T.c.gioco.prova})});avanti(15000);batti(T);assert.equal(T.c.gioco.errori,0,'chi esce non fa sbagliare gli altri');
}));
test('il conto tenuto salva il nome di Ilwen senza tirare un dado',()=>{const S=tavolo(2,'c21_ossa'),n=C.scelte(S,C.scena(S)).length;S.c.segni.c21_conto_tenuto=1;const l=C.scelte(S,C.scena(S));assert.equal(l.length,n+1);const o=(l.find(x=>/un numero a testa/.test((x.o||x).t))||{});assert.ok(!(o.o||o).prova);assert.deepEqual((o.o||o).ok.segni,['c21_nome_bruciato','c21_nome_tenuto'])});
test('ritmo, schermo: il dito va al battito più vicino dei miei, e un tocco lontano non conta',()=>{const {colpoVicino}=require('../js/squadra.js'),v={attacco:4,passo:800,battute:[0,1,2,3,4,5,6,7].map(b=>({b,mia:b===1||b===5,colpo:null}))};
 assert.deepEqual(colpoVicino(4040,v,new Set()),{b:1,s:0});assert.deepEqual(colpoVicino(7340,v,new Set()),{b:5,s:100});assert.equal(colpoVicino(1000,v,new Set()),null);assert.equal(colpoVicino(4040,v,new Set([1])),null)});

test('registro: le righe parlano di questo tavolo, tre vere e tre no, e i segni usati esistono',()=>{
 const G=CT.GIOCHI.c24_scontro_mente,tutti=JSON.stringify(Object.values(C.SCENE).map(s=>s.scelte))+JSON.stringify(CT.segni());
 for(const q of G.righe){assert.ok(q.fa!==q.fb&&q.fa.length<=110&&q.fb.length<=110,q.fa);assert.equal(!q.a,!q.b);for(const x of [q.a,q.b].filter(Boolean))assert.ok(tutti.includes('"'+x+'"'),x)}
 const vissute=G.righe.filter(q=>q.a);
 for(let s=1;s<=200;s++){const segni={};vissute.forEach((q,i)=>{const c=(s*7+i*13)%4;if(c===0||c===3)segni[q.a]=1;if(c===1||c===3)segni[q.b]=1});
  const l=Q.scegliRighe(G,segni,s);assert.equal(l.length,6);assert.equal(l.filter(r=>r.vero).length,3);assert.equal(new Set(l.map(r=>r.i)).size,6);
  for(const r of l){const q=G.righe[r.i];if(!q.a){assert.equal(r.f==='fa',r.vero);continue}assert.notEqual(!!segni[q.a],!!segni[q.b]);assert.equal(!!segni[r.f==='fa'?q.a:q.b],r.vero)}}
 assert.equal(Q.scegliRighe(G,{},1).length,6,'anche senza storia');
});
test('registro: vale solo se il tavolo è d\'accordo; tre righe sbagliate e la storia la tiene lui',()=>{
 for(let n=1;n<=8;n++){const S=tavolo(n,'c24_scontro_mente',n);for(let i=0;i<n;i++)assert.ok(!fa(S,i,{k:'pronto'}));let g=0;while(C.gioco(S)&&g++<90){const {pid,...a}=mossa(S);assert.ok(!fa(S,pid,a))}assert.equal(S.c.giochi.c24_scontro_mente,'bene','in '+n);assert.equal(S.c.gioco.errori,0)}
 const S=tavolo(3,'c24_scontro_mente');for(let i=0;i<3;i++)fa(S,i,{k:'pronto'});const q=()=>S.c.gioco;
 fa(S,0,{k:'voto',v:1,da:0});fa(S,1,{k:'voto',v:1,da:0});fa(S,2,{k:'voto',v:0,da:0});assert.equal(q().qui,0,'non d\'accordo');batti(S);assert.equal(q().qui,0);
 const v=C.vistaGioco(S,'p0');assert.ok(!('vero' in v)&&!JSON.stringify(v).includes('"vero":true'),'la risposta non si vede');
 fa(S,2,{k:'voto',v:1,da:0});assert.equal(q().qui,1);fa(S,2,{k:'voto',v:1,da:0});assert.deepEqual(q().voti,{},'la rete ripete: niente');
 for(const v of [2,-1,null,'1'])assert.ok(fa(S,0,{k:'voto',v,da:1}));
 fa(S,0,{k:'voto',v:1,da:1});fa(S,1,{k:'voto',v:1,da:1});S.assenti={p2:Date.now()};batti(S);assert.equal(q().qui,2,'chi esce non blocca');
 const T=tavolo(1,'c24_scontro_mente');fa(T,0,{k:'pronto'});for(let i=0;i<3;i++)fa(T,0,{k:'voto',v:+!T.c.gioco.righe[i].vero,da:i});assert.equal(T.c.giochi.c24_scontro_mente,'male');assert.ok(T.c.segni.c24_memoria_incrinata);
});

test('corde: parlando si vince quasi sempre, tagliando a caso quasi mai, da uno a otto',()=>{
 const T=Q.TIPI.corde,G=CT.GIOCHI.c16_chiusa;
 for(let n=1;n<=8;n++)for(const parlano of [true,false]){let vinte=0;const N=200;
  for(let k=0;k<N;k++){const r=Q.caso(n+':'+k),m=Array.from({length:n},(_,i)=>({id:'p'+i,nome:'P'+i}));let g=T.nuovo(),giri=0;
   while(!g.fine&&giri++<900){const a=T.compagno(G,g,m,null);if(!parlano&&a.k==='posto'){const l=[...Array(7).keys()].filter(p=>Math.abs(p-g.chi[a.pid])<=2),u=l.filter(p=>g.corde[p]>0),z=u.length?u:l;a.v=z[Math.floor(r()*z.length)]}
    const o=T.agisci(G,g,{...a,m,rng:r,ora:0});assert.ok(!o.errore,o.errore);if(o.g)g=o.g}
   if(g.fine==='bene')vinte++}
  if(parlano)assert.ok(vinte/N>=.88,`in ${n}: ${vinte/N}`);else assert.ok(vinte/N<=.45,`a caso in ${n}: ${vinte/N}`)}
});
test('corde: chi vede Tuul non vede i fili, chi è sotto non vede Tuul, e la rete non fa danni',()=>{
 const S=tavolo(3,'c16_chiusa',5);for(let i=0;i<3;i++)assert.ok(!fa(S,i,{k:'pronto'}));const g=()=>S.c.gioco,v=i=>C.vistaGioco(S,'p'+i);
 assert.equal(g().vede,'p0');assert.equal(v(0).guarda.length,2);assert.ok(v(0).corde.every(c=>c.fili===null));for(const i of [1,2]){assert.deepEqual(v(i).guarda,[]);assert.ok(v(i).corde.every(c=>c.fili>=1))}
 assert.ok(fa(S,0,{k:'posto',v:3,da:0}),'la vedetta non taglia');assert.ok(fa(S,1,{k:'ora',da:0}));assert.ok(fa(S,0,{k:'ora',da:0}),'mancano le scelte');
 for(const x of [-1,7,'2',null])assert.ok(fa(S,1,{k:'posto',v:x,da:0}));assert.ok(fa(S,1,{k:'posto',v:g().chi.p1+3,da:0}),'troppo lontano');
 g().va=0;g().lato=1;const prima=g().corde.slice(),a=g().chi.p1,b=g().chi.p2;fa(S,1,{k:'posto',v:Math.max(2,a),da:0});fa(S,2,{k:'posto',v:b,da:0});assert.ok(!fa(S,0,{k:'ora',da:0}));
 assert.equal(g().battuta,1);assert.equal(g().visti,0);assert.equal(prima.reduce((x,y)=>x+y)-g().corde.reduce((x,y)=>x+y),2);assert.equal(g().vede,'p1');
 fa(S,0,{k:'ora',da:0});assert.equal(g().battuta,1,'la rete ripete: niente');
 S.assenti={p1:Date.now()};batti(S);assert.ok(['p0','p2'].includes(g().vede),'se la vedetta esce, un altro prende il posto');
 g().va=g().chi.p0;g().lato=g().va?-1:1;const vede=g().vede,altro=vede==='p0'?'p2':'p0';g().va=g().chi[altro];g().lato=g().va===6?-1:1;fa(S,altro,{k:'posto',v:g().chi[altro],da:1});fa(S,vede,{k:'ora',da:1});assert.equal(g().visti,1);
});
test('corde: tenerle per un filo apre una via senza dado e senza scontro',()=>{const S=tavolo(2,'c16_chiusa'),n=C.scelte(S,C.scena(S)).length;S.c.segni.c16_corde_tagliate=1;const l=C.scelte(S,C.scena(S));assert.equal(l.length,n+1);const o=l.map(x=>x.o||x).find(x=>/Fate cenno/.test(x.t));assert.ok(o&&!o.prova&&!o.ok.scontro);assert.equal(o.ok.segno,'c16_adepti_liberi')});

/* cammina(S,ids,perde): ogni telefono manda i suoi tratti alla fine di ogni verso, avendo perso «perde» millisecondi per fermarsi */
const strofe=(S,avanti,perde,colto=()=>false)=>{let giri=0;while(C.gioco(S)&&S.c.gioco&&!S.c.gioco.fine&&giri++<8){const g=S.c.gioco,p=g.prova,da=g.da;let t=0;
 for(const [k,q] of Q.tempi(g.piano).entries()){avanti(q.b+2200-t);t=q.b+2200;for(const m of C.presenti(S)){if(S.c.gioco.fine)return;assert.ok(!fa(S,m.id,{k:'tratto',v:k,scarto:Math.max(0,q.b-q.a-perde),posto:colto(m.id,k)?1:0,da:p}))}}
 if(S.c.gioco.fine)return;avanti(da+Q.lunga(g.piano)+1300-Date.now());batti(S)}};
test('stella: con la voce si arriva alla catasta, camminando il minimo sicuro no, da uno a otto',()=>orologio(avanti=>{
 for(let n=1;n<=8;n++){const S=tavolo(n,'c10_piazza',n);for(let i=0;i<n;i++)assert.ok(!fa(S,i,{k:'pronto'}));const vedono=new Set([S.c.gioco.vede]);assert.equal(Object.keys(S.pgs).filter(id=>C.vistaGioco(S,id).vedo).length,1,'uno solo vede');
  strofe(S,avanti,900);assert.equal(S.c.giochi.c10_piazza,'bene','in '+n);assert.ok(S.c.segni.c10_sotto_catasta);assert.ok(vedono.size)}
 const T=tavolo(2,'c10_piazza');for(let i=0;i<2;i++)fa(T,i,{k:'pronto'});strofe(T,avanti,3000);assert.equal(T.c.giochi.c10_piazza,'male','chi va troppo piano resta in mezzo');
 const U=tavolo(3,'c10_piazza');for(let i=0;i<3;i++)fa(U,i,{k:'pronto'});strofe(U,avanti,500,()=>true);assert.equal(U.c.giochi.c10_piazza,'male','visti tre volte');
 for(let s=1;s<300;s++){const r=Q.caso('m'+s),g=Q.TIPI.stella.nuovo(),m=[{id:'a'}];const o=Q.TIPI.stella.agisci({},g,{k:'pronto',pid:'a',m,ora:0,rng:r}).g;assert.equal(o.mazzo.filter(Boolean).length,4);assert.ok(o.piano.every(d=>d>=1000&&d<=5200))}
}));
test('stella: la rete che ripete, i valori storti, chi esce e chi ospita addormentato',()=>orologio(avanti=>{
 const S=tavolo(3,'c10_piazza',3);for(let i=0;i<3;i++)fa(S,i,{k:'pronto'});const g=()=>S.c.gioco,q=g().prova;avanti(9000);
 for(const a of [{v:-1,scarto:0},{v:3,scarto:0},{v:0},{v:0,scarto:NaN},{v:'0',scarto:1}])assert.ok(fa(S,0,{k:'tratto',da:q,...a}));
 fa(S,0,{k:'tratto',v:0,scarto:1e9,posto:0,da:q});assert.equal(g().passi.p0,Math.min(g().piano[0],Q.META),'non si cammina più del canto');const p=g().passi.p0;fa(S,0,{k:'tratto',v:0,scarto:900,posto:0,da:q});assert.equal(g().passi.p0,p);
 fa(S,1,{k:'tratto',v:0,scarto:900,posto:1,da:q});fa(S,2,{k:'tratto',v:0,scarto:900,posto:1,da:q});assert.equal(g().colti,1,'due nello stesso silenzio contano uno');
 fa(S,0,{k:'tratto',v:1,scarto:900,posto:0,da:q+5});assert.ok(!('p0:1' in g().fatti));
 S.assenti={[g().vede]:Date.now()};batti(S);assert.ok(!S.assenti[g().vede]);
 avanti(60000);batti(S);assert.equal(g().strofa,0);assert.equal(g().prova,q+1,'la strofa ricomincia, senza colpa');
}));
test('stella, schermo: ogni istante della strofa è canto, silenzio o attesa',()=>{const {versoA}=require('../js/squadra.js'),t=Q.tempi([1000,4000,4000]);assert.equal(versoA(0,t,2300).fase,'attesa');assert.deepEqual(versoA(3500,t,2300),{k:0,fase:'canto',manca:500});assert.deepEqual(versoA(4100,t,2300),{k:0,fase:'silenzio',da:100});assert.equal(versoA(6300,t,2300).k,1);assert.equal(versoA(99999,t,2300).fase,'fine')});
test('in prima fila si taglia il nodo senza dado e senza scontro',()=>{const S=tavolo(2,'c10_scelta'),n=C.scelte(S,C.scena(S)).length;S.c.segni.c10_sotto_catasta=1;const l=C.scelte(S,C.scena(S));assert.equal(l.length,n+1);const o=l.map(x=>x.o||x).find(x=>/Tagliategli i nodi/.test(x.t));assert.ok(o&&!o.prova&&!o.ok.scontro);assert.equal(o.ok.segno,'c10_condannato_salvo')});

test('indizi: la fila è sempre una sola, nessuna riga è di troppo, e in gruppo nessuno le ha tutte',()=>{
 const G=CT.GIOCHI.c22_archivio;
 for(let s=1;s<=300;s++){const L=Q.filaDi(G,'c22_archivio',s),buone=l=>Q.ORDINI.filter(o=>l.every(q=>q.vale(o)));assert.deepEqual(buone(L.regole),[L.dove]);assert.ok(L.servono>=5&&L.servono<=6);assert.equal(L.indizi.length,8);assert.equal(new Set(L.indizi).size,8);
  for(const q of L.regole)assert.ok(buone(L.regole.filter(x=>x!==q)).length>1,'riga di troppo')}
 for(let n=1;n<=8;n++){const S=tavolo(n,'c22_archivio',n);for(let i=0;i<n;i++)assert.ok(!fa(S,i,{k:'pronto'}));const v=Object.keys(S.pgs).map(id=>C.vistaGioco(S,id)),L=Q.filaDi(G,'c22_archivio',n);
  assert.ok(v.every(x=>x.miei.length));assert.deepEqual(new Set(v.flatMap(x=>x.miei)),new Set(L.indizi.slice(0,Math.max(L.servono,n))));if(n>1)assert.ok(v.every(x=>x.miei.length<L.servono));assert.ok(!JSON.stringify(v).includes('"dove"'));
  let g=0;while(C.gioco(S)&&g++<60){const {pid,...a}=mossa(S);assert.ok(!fa(S,pid,a))}assert.equal(S.c.giochi.c22_archivio,'bene','in '+n);assert.ok(S.c.segni.c22_fila_ricomposta)}
});
test('indizi: si scambia, si incide solo d\'accordo, e chi sposta un nome riapre la discussione',()=>{
 const S=tavolo(3,'c22_archivio',4),g=()=>S.c.gioco;for(let i=0;i<3;i++)fa(S,i,{k:'pronto'});
 for(const a of [{v:6,posto:0},{v:-1,posto:0},{v:0,posto:6},{v:'0',posto:0},{v:0}])assert.ok(fa(S,0,{k:'metti',...a}));assert.ok(fa(S,0,{k:'incidi',da:0}),'fila non piena');
 const L=Q.filaDi(CT.GIOCHI.c22_archivio,'c22_archivio',4);L.dove.forEach((p,v)=>fa(S,v%3,{k:'metti',v,posto:p}));
 const [a,b]=[L.dove[0],L.dove[1]];fa(S,1,{k:'metti',v:0,posto:b});assert.equal(g().fila[a],1,'si scambiano');assert.equal(g().fila[b],0);const giro=g().giro;fa(S,2,{k:'metti',v:0,posto:b});assert.equal(g().giro,giro,'la rete ripete: niente');
 fa(S,0,{k:'incidi',da:giro});fa(S,1,{k:'incidi',da:giro});assert.equal(g().errori,0);fa(S,2,{k:'metti',v:2,posto:a});assert.deepEqual(g().si,{},'spostato un nome, si ridiscute');fa(S,2,{k:'incidi',da:giro});assert.deepEqual(g().si,{},'un sì vecchio non vale');
 fa(S,2,{k:'metti',v:1,posto:a});for(let i=0;i<3;i++)fa(S,i,{k:'incidi',da:g().giro});assert.equal(g().errori,1);assert.equal(g().reggono,4);
 const q=g().giro;fa(S,0,{k:'incidi',da:q});fa(S,1,{k:'incidi',da:q});S.assenti={p2:Date.now()};batti(S);assert.equal(g().errori,2,'chi esce non blocca');
 for(const i of [0,1])fa(S,i,{k:'incidi',da:g().giro});assert.equal(S.c.giochi.c22_archivio,'male');assert.ok(S.c.segni.c22_fila_persa);
});
test('la fila ricomposta porta alla coppa senza dado',()=>{const S=tavolo(2,'c22_archivio'),n=C.scelte(S,C.scena(S)).length;S.c.segni.c22_fila_ricomposta=1;const l=C.scelte(S,C.scena(S));assert.equal(l.length,n+1);const o=l.map(x=>x.o||x).find(x=>/fate silenzio/.test(x.t));assert.ok(o&&!o.prova);assert.equal(o.ok.vai,'c22_coppa')});

test('specchi: la luce esce sempre su un ripiano, la strada esiste, e chi va dritto sveglia qualcuno',()=>{
 const G=CT.GIOCHI.c07_archivio;
 for(let s=1;s<=60;s++){const L=Q.archivio(G,'c07_archivio',s),l=Q.stradaLuce(L,L.versi,[]);assert.ok(l.length>=6&&l.length<=11);let c=L.versi;const presi=new Set();
  for(const i of l){c^=1<<i;assert.ok(!L.dormono.includes(L.esce[c]));if(L.mete.includes(L.esce[c]))presi.add(L.esce[c])}assert.equal(presi.size,2);
  assert.equal(new Set(L.nomi).size,24,'nomi tutti diversi, e la crepa senza');for(let c=0;c<256;c++)assert.ok(L.nomi[L.esce[c]],'mai fuori dalla crepa')}
 for(let n=1;n<=8;n++){const S=tavolo(n,'c07_archivio',n);for(let i=0;i<n;i++)assert.ok(!fa(S,i,{k:'pronto'}));const v=Object.keys(S.pgs).map(id=>C.vistaGioco(S,id));
  assert.deepEqual(v.flatMap(x=>x.schegge.filter(c=>c.mia).map(c=>c.v)).sort(),[0,1,2,3,4,5,6,7]);assert.equal(new Set(v.flatMap(x=>x.ripiani.filter(r=>r.dorme).map(r=>r.p))).size,5);if(n>1)assert.ok(v.every(x=>x.ripiani.filter(r=>r.dorme).length<5));
  let g=0;while(C.gioco(S)&&g++<40){const {pid,...a}=mossa(S);assert.ok(!fa(S,pid,a))}assert.equal(S.c.giochi.c07_archivio,'bene','in '+n);assert.equal(S.c.gioco.svegli,0)}
});
test('specchi: ognuno le sue schegge, chi si sveglia resta segnato, la rete non volta due volte',()=>{
 const S=tavolo(2,'c07_archivio',3),g=()=>S.c.gioco;for(let i=0;i<2;i++)fa(S,i,{k:'pronto'});const L=Q.archivio(CT.GIOCHI.c07_archivio,'c07_archivio',3);
 assert.ok(fa(S,0,{k:'volta',v:1,da:0}));for(const v of [-1,8,'0',null])assert.ok(fa(S,0,{k:'volta',v,da:0}));
 const era=g().versi,j=[0,2,4,6].find(i=>!L.dormono.includes(L.esce[era^1<<i]));if(j!==undefined){fa(S,0,{k:'volta',v:j,da:0});assert.equal(g().versi,era^1<<j);fa(S,0,{k:'volta',v:j,da:0});assert.equal(g().versi,era^1<<j,'ripetuta: niente')}
 for(let k=0;k<3;k++){const [c,i]=[...Array(256).keys()].flatMap(c=>[...Array(8).keys()].map(i=>[c,i])).find(([c,i])=>L.dormono.includes(L.esce[c^1<<i])&&!L.dormono.includes(L.esce[c]));g().versi=c;fa(S,i%2,{k:'volta',v:i,da:g().giro});assert.equal(g().versi,c,'la scheggia torna com\'era');assert.equal(g().svegli,k+1);if(!g().fine)assert.ok(C.vistaGioco(S,'p0').ripiani.find(r=>r.p===L.esce[c^1<<i]).dorme)}
 assert.equal(S.c.giochi.c07_archivio,'male');
});
test('con la luce tra i due nomi si passa senza dado e senza scontro',()=>{const S=tavolo(2,'c07_archivio'),n=C.scelte(S,C.scena(S)).length;S.c.segni.c07_maestra_letta=1;const l=C.scelte(S,C.scena(S));assert.equal(l.length,n+1);const o=l.map(x=>x.o||x).find(x=>/passate al buio/.test(x.t));assert.ok(o&&!o.prova&&!o.ok.scontro)});

test('conchiglie: le due metà stanno sempre in mano a persone diverse, le voci sono tutte diverse, si finisce da uno a otto',()=>{
 for(let s=1;s<=200;s++){const l=Q.vociDi('c12_voci',s,8);assert.equal(new Set(l.map(x=>x.join())).size,8);assert.ok(l.every(m=>m.length===5&&m.every(v=>v in Q.NOTE)))}
 for(let n=1;n<=8;n++){const S=tavolo(n,'c12_voci',n);for(let i=0;i<n;i++)assert.ok(!fa(S,i,{k:'pronto'}));const v=Object.keys(S.pgs).map(id=>C.vistaGioco(S,id));
  assert.ok(v.every(x=>x.mie.length>=2));assert.equal(v.flatMap(x=>x.mie).length,Math.max(5,n)*2);if(n>1)assert.ok(v.every(x=>new Set(x.mie.map(c=>c.voce.join())).size===x.mie.length),'mai due uguali in mano');
  let g=0;while(C.gioco(S)&&g++<60){const {pid,...a}=mossa(S);assert.ok(!fa(S,pid,a))}assert.equal(S.c.giochi.c12_voci,'bene','in '+n);assert.equal(S.c.gioco.errori,0)}
});
test('conchiglie: si posa una a testa, si può riprendere, la rete non sbaglia per voi',()=>{
 const S=tavolo(3,'c12_voci',2),g=()=>S.c.gioco;for(let i=0;i<3;i++)fa(S,i,{k:'pronto'});
 for(const v of [-1,10,'0',null])assert.ok(fa(S,0,{k:'posa',v,da:0}));assert.ok(fa(S,0,{k:'posa',v:1,da:0}),'non è sua');
 fa(S,0,{k:'posa',v:0,da:0});assert.equal(g().altare.s,0);fa(S,0,{k:'posa',v:0,da:0});assert.equal(g().giro,1);fa(S,0,{k:'posa',v:3,da:1});assert.equal(g().altare.s,3,'cambia la sua');fa(S,1,{k:'riprendi',da:2});assert.ok(g().altare);fa(S,0,{k:'riprendi',da:2});assert.equal(g().altare,null);
 fa(S,0,{k:'posa',v:0,da:3});fa(S,2,{k:'posa',v:2,da:3});assert.equal(g().errori,0,'pensata prima: niente');fa(S,2,{k:'posa',v:2,da:4});assert.equal(g().errori,1);assert.equal(g().altare,null);
 fa(S,0,{k:'posa',v:0,da:5});fa(S,1,{k:'posa',v:1,da:6});assert.deepEqual(g().zitte,[0,1]);
 for(let k=0;k<2;k++){fa(S,0,{k:'posa',v:3,da:g().giro});fa(S,1,{k:'posa',v:4,da:g().giro})}assert.equal(S.c.giochi.c12_voci,'male');
});
test('riunite le voci si ascolta il respiro senza dado e senza scontro',()=>{const S=tavolo(2,'c12_voci'),n=C.scelte(S,C.scena(S)).length;S.c.segni.c12_voci_riunite=1;const l=C.scelte(S,C.scena(S));assert.equal(l.length,n+1);const o=l.map(x=>x.o||x).find(x=>/senza rispondere/.test(x.t));assert.ok(o&&!o.prova&&!o.ok.scontro)});

test('lettere: il nome si può sempre comporre, le lettere sono divise e chi legge è uno solo, da uno a otto',()=>{
 const G=CT.GIOCHI.c18_iscrizione;for(const q of G.nomi){assert.ok(/^[A-Z][a-z]{4,7}$/.test(q.nome));assert.ok(!q.chi.includes(q.nome)&&q.chi.length<=80)}
 for(let s=1;s<=100;s++)for(let n=1;n<=8;n++)for(const q of Q.lettereDi(G,'c18_iscrizione',s,n)){assert.ok(q.tasca.length>=Math.max(n,q.lettere.length+2));const l=q.tasca.slice();for(const c of q.lettere){assert.ok(l.includes(c));l.splice(l.indexOf(c),1)}for(const c of l)assert.ok(!q.lettere.includes(c),'quelle di troppo non sono nel nome')}
 for(let n=1;n<=8;n++){const S=tavolo(n,'c18_iscrizione',n);for(let i=0;i<n;i++)assert.ok(!fa(S,i,{k:'pronto'}));const v=Object.keys(S.pgs).map(id=>C.vistaGioco(S,id));assert.ok(v.every(x=>x.mie.length));assert.equal(v.filter(x=>x.chi).length,1);
  let g=0;while(C.gioco(S)&&g++<60){const {pid,...a}=mossa(S);assert.ok(!fa(S,pid,a))}assert.equal(S.c.giochi.c18_iscrizione,'bene','in '+n);assert.equal(S.c.gioco.errori,0)}
});
test('lettere: chi sbaglia sciupa l\'osso ma il nome va avanti; doppi tocchi e lettere altrui non contano; chi esce lascia le sue',()=>{
 const S=tavolo(3,'c18_iscrizione',6),g=()=>S.c.gioco,G=CT.GIOCHI.c18_iscrizione;for(let i=0;i<3;i++)fa(S,i,{k:'pronto'});const q=()=>Q.lettereDi(G,'c18_iscrizione',6,3)[g().qui],falsa=()=>q().tasca.findIndex((c,j)=>c!==q().lettere[g().messe]&&!g().usate.includes(j));
 for(const v of [-1,99,'0',null])assert.ok(fa(S,0,{k:'lettera',v,da:0}));const f=falsa();assert.ok(fa(S,(f+1)%3,{k:'lettera',v:f,da:0}),'non è sua');
 fa(S,f%3,{k:'lettera',v:f,da:0});assert.equal(g().errori,1);assert.equal(g().messe,1);assert.ok(!g().usate.includes(f),'la sbagliata torna in tasca');fa(S,f%3,{k:'lettera',v:f,da:0});assert.equal(g().errori,1);
 S.assenti={p2:Date.now()};const v=['p0','p1'].map(id=>C.vistaGioco(S,id));assert.equal(v.flatMap(x=>x.mie).length,q().tasca.length-1,'le lettere di chi esce passano agli altri');S.assenti={};
 while(!g().fine){const f=falsa();fa(S,f%3,{k:'lettera',v:f,da:g().giro})}assert.equal(S.c.giochi.c18_iscrizione,'male');assert.equal(g().errori,4);
});
test('riscritti i nomi si scende senza dado e senza scontro',()=>{const S=tavolo(2,'c18_iscrizione'),n=C.scelte(S,C.scena(S)).length;S.c.segni.c18_nomi_riscritti=1;const l=C.scelte(S,C.scena(S));assert.equal(l.length,n+1);const o=l.map(x=>x.o||x).find(x=>/uno per rampa/.test(x.t));assert.ok(o&&!o.prova&&!o.ok.scontro)});

/* terza serie (js/squadra5e-terza.js) */
const T3=require('../js/squadra5e-terza.js');
const viste=S=>Object.keys(S.pgs).map(id=>C.vistaGioco(S,id));
const avvia=(n,scena,seme)=>{const S=tavolo(n,scena,seme);for(let i=0;i<n;i++)assert.ok(!fa(S,i,{k:'pronto'}));assert.ok(S.c.gioco.via);return S};
const fino=(S,max=80)=>{let g=0;while(C.gioco(S)&&g++<max){const {pid,...a}=mossa(S);assert.ok(!fa(S,pid,a))}return S.c.giochi};
test('addosso: tre risposte su quattro sono smentite, chi risponde non vede i suoi segni, gli altri sì',()=>{
 const G=CT.GIOCHI.c05_biblioteca;for(const d of G.domande){assert.equal(d.risposte.length,4);assert.equal(new Set(d.risposte.map(r=>r.no)).size,4);assert.ok(d.risposte.every(r=>r.t.length<=42&&r.no.length<=48),d.chiede)}
 for(let n=1;n<=8;n++){const S=avvia(n,'c05_biblioteca',n),v=viste(S),q=v.filter(x=>x.tocca);assert.equal(q.length,1);assert.equal(q[0].risposte.length,4);
  if(n>1){assert.equal(q[0].segni.length,0,'non sa che cosa ha addosso');const altri=v.filter(x=>!x.tocca);assert.ok(altri.every(x=>x.segni.length&&!x.risposte.length));assert.equal(new Set(altri.flatMap(x=>x.segni)).size,3)}
  assert.equal(fino(S).c05_biblioteca,'bene','in '+n);assert.equal(S.c.gioco.qui,Math.max(4,Math.min(6,n)));if(n<=6&&n>=4)assert.equal(S.c.gioco.qui,n,'una a testa')}
});
test('addosso: risponde solo chi è interrogato, una volta sola; due bugie smentite e Maelis chiude',()=>{
 const S=avvia(3,'c05_biblioteca',4),G=CT.GIOCHI.c05_biblioteca,falsa=()=>(T3.domandeDi(G,'c05_biblioteca',4)[S.c.gioco.qui].buona+1)%4;
 for(const v of [-1,4,'0',null])assert.ok(fa(S,0,{k:'rispondi',v,da:0}));assert.ok(fa(S,1,{k:'rispondi',v:0,da:0}));
 fa(S,0,{k:'rispondi',v:falsa(),da:0});assert.equal(S.c.gioco.errori,1);fa(S,0,{k:'rispondi',v:0,da:0});assert.equal(S.c.gioco.giro,1,'la rete ripete: niente');fa(S,1,{k:'rispondi',v:falsa(),da:1});assert.equal(S.c.giochi.c05_biblioteca,'male');
});
test('trama: si parte aggrovigliati, una soluzione esiste sempre, i nodi sono divisi; si vince da uno a otto',()=>{
 for(let n=1;n<=8;n++)for(let s=1;s<=40;s++){const k=T3.nodiN(n),L=T3.tramaDi('c06_tela',s,k);assert.equal(T3.incroci(L.sciolta,L.fili).length,0);assert.ok(T3.incroci(L.via,L.fili).length>=k);for(let v=0;v<k;v++)assert.ok(L.fili.filter(f=>f.includes(v)).length>=2);assert.ok(L.sciolta.flat().every(q=>q>=50&&q<=950))}
 for(let n=1;n<=8;n++){const S=avvia(n,'c06_tela',n),v=viste(S);assert.ok(v.every(x=>x.nodi.some(q=>q.mio)));assert.equal(v.flatMap(x=>x.nodi.filter(q=>q.mio)).length,T3.nodiN(n));assert.equal(fino(S).c06_tela,'bene','in '+n);assert.ok(S.c.gioco.restano>=T3.nodiN(n),'avanzano mosse per chi sbaglia')}
});
test('trama: ognuno i suoi nodi, la rete non sposta due volte, finite le mosse l\'acqua si alza',()=>{
 const S=avvia(2,'c06_tela',3),g=()=>S.c.gioco;assert.ok(fa(S,1,{k:'sposta',v:0,posto:500500,da:0}));for(const p of [-1,1.5,null,1001*1001])assert.ok(fa(S,0,{k:'sposta',v:0,posto:p,da:0}));
 fa(S,0,{k:'sposta',v:0,posto:200*1001+300,da:0});assert.deepEqual(g().pos[0],[300,200]);const r=g().restano;fa(S,0,{k:'sposta',v:0,posto:400*1001+300,da:0});assert.equal(g().restano,r);fa(S,0,{k:'sposta',v:0,posto:0,da:1});assert.deepEqual(g().pos[0],[30,50],'non si esce dall\'acqua');
 let k=0;while(!g().fine&&k++<60)fa(S,0,{k:'sposta',v:0,posto:(k%2?300:301)*1001+30,da:g().passi[0]});assert.equal(S.c.giochi.c06_tela,'male');
});
test('stigma: una mano sola è diversa, ognuno vede solo le sue, serve l\'accordo di tutti',()=>{
 for(let s=1;s<=200;s++)for(const k of [5,6,8]){const L=T3.maniDi('x',s,s%4,s%3,k),c=L.mani.map(q=>q.join());assert.equal(c.filter(q=>q===c[L.diversa]).length,1);assert.equal(new Set(c).size,2);assert.equal(L.mani[0].length,10)}
 for(let n=1;n<=8;n++){const S=avvia(n,'c11_cacciata',n),v=viste(S);assert.ok(v.every(x=>x.mani.every(m=>!!m.squame===m.mia)&&x.mani.some(m=>m.mia)));if(n>1)assert.ok(v[0].mani.length>=5);assert.equal(fino(S).c11_cacciata,'bene','in '+n);assert.equal(S.c.gioco.errori,0)}
 const S=avvia(3,'c11_cacciata',5),g=()=>S.c.gioco,falsa=()=>(T3.maniDi('c11_cacciata',5,g().giro,g().giusti,g().mani).diversa+1)%6;let f=falsa();fa(S,0,{k:'indica',v:f,da:0});fa(S,1,{k:'indica',v:f,da:0});assert.equal(g().giro,0,'manca uno');fa(S,2,{k:'indica',v:f,da:0});assert.equal(g().errori,1);assert.deepEqual(g().voti,{});
 fa(S,0,{k:'indica',v:0,da:0});assert.deepEqual(g().voti,{},'pensata per il giro prima');f=falsa();for(let i=0;i<3;i++)fa(S,i,{k:'indica',v:f,da:1});assert.equal(S.c.giochi.c11_cacciata,'male');
});
test('volto: chi disegna non sa qual è, gli altri sì; il carbone gira e i tratti hanno tutti la loro descrizione',()=>{
 const G=CT.GIOCHI.c09_guarigione;for(const t of T3.TRATTI_V){assert.ok(G.tratti[t]);assert.equal(new Set(G.dicono[t]).size,4)}
 for(let n=1;n<=8;n++){const S=avvia(n,'c09_guarigione',n),v=viste(S);assert.equal(v.filter(x=>x.tocca).length,1);if(n>1){assert.equal(v.find(x=>x.tocca).vedo,null);assert.equal(v.find(x=>x.tocca).intero,null);assert.ok(v.filter(x=>!x.tocca).every(x=>x.vedo!==null&&!x.scelte.length))}
  assert.equal(fino(S).c09_guarigione,'bene','in '+n);assert.equal(S.c.gioco.messi.length,8)}
 const S=avvia(2,'c09_guarigione',9),g=()=>S.c.gioco,L=T3.voltoDi('c09_guarigione',9);assert.ok(fa(S,1,{k:'traccia',v:0,da:0}));fa(S,0,{k:'traccia',v:(L[0].giusto+1)%4,da:0});assert.deepEqual(g().messi[0],{v:L[0].giusto,macchia:true});fa(S,0,{k:'traccia',v:0,da:0});assert.equal(g().giro,1);fa(S,1,{k:'traccia',v:(L[1].giusto+1)%4,da:1});assert.equal(S.c.giochi.c09_guarigione,'male');
});
test('chi riesce nei giochi nuovi trova una scelta in più, senza dado e senza scontro',()=>{
 for(const [scena,segno,t] of [['c05_tazza','c05_maelis_convinta',/chiavi/],['c06_tela','c06_tela_sciolta',/vostro filo/],['c09_guarigione','c09_volto_disegnato',/nel bronzo/],['c11_cacciata','c11_mano_trovata',/intorno/]]){const S=tavolo(2,scena),n=C.scelte(S,C.scena(S)).length;S.c.segni[segno]=1;const l=C.scelte(S,C.scena(S));assert.equal(l.length,n+1,scena);const o=l.map(x=>x.o||x).find(x=>t.test(x.t));assert.ok(o&&!o.prova&&!o.ok.scontro,scena)}
});

/* quarta serie (js/squadra5e-quarta.js) */
const T4=require('../js/squadra5e-quarta.js');
/* gioca con un orologio finto: chi ospita batte ogni quarto di secondo, i compagni agiscono a ogni battito */
const conTempo=(S,scena,avanza,secondi=400,gioca=()=>mossa(S))=>{for(let t=0;t<secondi*4&&C.gioco(S);t++){batti(S);if(!C.gioco(S))break;const m=gioca(t);if(m){const {pid,...a}=m;fa(S,pid,a)}avanza(250)}return S.c.giochi?.[scena]};
test('richiamo: a ogni giro c\'è chi va creduto e chi no, e la risposta la sa sempre chi ha chiamato; si vince da uno a otto',()=>{
 const G=CT.GIOCHI.c08_corpo;assert.equal(new Set(G.richiami).size,G.richiami.length);
 for(let n=2;n<=8;n++)for(let s=1;s<=60;s++){const q=T4.chiamateDi(G,'c08_corpo',s,s%3,Array(n).fill('x'));assert.ok(q.per.some(c=>c.vero)&&q.per.some(c=>!c.vero));q.per.forEach((c,i)=>{assert.notEqual(c.da,i);const f=q.fatte.find(f=>f.da===c.da&&f.a===i);assert.equal(!!f&&f.parola===c.parola,c.vero,'chi ha chiamato lo sa')})}
 for(let s=1;s<=100;s++){const q=T4.chiamateDi(G,'c08_corpo',s,s%5,['x']),c=q.per[0];assert.equal(q.prima.find(p=>p.nome===c.nome).parola===c.parola,c.vero)}
 orologio(avanza=>{for(let n=1;n<=8;n++){const S=avvia(n,'c08_corpo',n);const v=viste(S);assert.ok(v.every(x=>x.voce&&x.voce.vero===undefined));assert.equal(conTempo(S,'c08_corpo',avanza),'bene','in '+n);assert.equal(S.c.gioco.errori,0)}
  /* chi non risponde ha taciuto; chi risponde sempre perde */
  const S=avvia(4,'c08_corpo',3);assert.equal(conTempo(S,'c08_corpo',avanza,200,()=>{const p=C.presenti(S).find(p=>!(p.id in S.c.gioco.risposte));return p&&{pid:p.id,k:'rispondi',v:1,da:S.c.gioco.giro}}),'male');
  const Z=avvia(3,'c08_corpo',3);assert.ok(conTempo(Z,'c08_corpo',avanza,200,()=>null),'il tempo chiude da sé')})
});
test('schiera: dandosi il cambio la fila tiene, da uno a otto; tutti in piedi o tutti seduti no',()=>{
 orologio(avanza=>{for(let n=1;n<=8;n++)for(let s=1;s<=6;s++){const S=avvia(n,'c14_ceneri',s);let t=0;assert.equal(conTempo(S,'c14_ceneri',avanza,90,()=>t++%4?null:mossa(S)),'bene',n+' seme '+s)}
  for(let n=2;n<=8;n++){const S=avvia(n,'c14_ceneri',2),k=T4.persone(n);assert.equal(conTempo(S,'c14_ceneri',avanza,90,t=>({pid:'p'+t%k%n,k:'alza',v:t%k})),'male','tutti in piedi, '+n);
   const Z=avvia(n,'c14_ceneri',2);assert.equal(conTempo(Z,'c14_ceneri',avanza,90,t=>({pid:'p'+t%k%n,k:'siedi',v:t%k})),'male')}
  const S=avvia(3,'c14_ceneri',4);avanza(3000);const f=S.c.gioco.fissa,v=viste(S);v.forEach((x,i)=>assert.equal(x.fila[f].fissato,i!==f,'chi è fissato non lo sa'));assert.ok(fa(S,0,{k:'siedi',v:1}));for(const q of [-1,9,'0',null])assert.ok(fa(S,0,{k:'alza',v:q}));
  /* chi ospita si addormenta un minuto: nessuno cade per questo */
  avanza(60000);batti(S);assert.ok(C.gioco(S));assert.ok(S.c.gioco.fila.every(p=>p.f>60))})
});
test('bilico: una soluzione esatta c\'è sempre, ognuno sa solo i suoi pesi, tre prove',()=>{
 for(let k=5;k<=8;k++)for(let s=1;s<=60;s++){const L=T4.bilicoDi('c17_pianura',s,k);assert.equal(T4.pende(L.posti,L.pesi),0);assert.equal(new Set(L.posti).size,k)}
 for(let n=1;n<=8;n++){const S=avvia(n,'c17_pianura',n),v=viste(S);assert.ok(v.every(x=>x.pesi.every(p=>(p.kg!==null)===p.mio)&&x.pesi.some(p=>p.mio)));assert.equal(fino(S).c17_pianura,'bene','in '+n);assert.equal(S.c.gioco.errori,0)}
 const S=avvia(2,'c17_pianura',5),g=()=>S.c.gioco;assert.ok(fa(S,0,{k:'metti',v:1,posto:0}));for(const p of [-2,10,'1'])assert.ok(fa(S,0,{k:'metti',v:0,posto:p}));assert.ok(fa(S,0,{k:'passa',da:0}),'non sono saliti tutti');
 fa(S,0,{k:'metti',v:0,posto:0});assert.ok(fa(S,1,{k:'metti',v:1,posto:0}),'occupato da un altro');fa(S,0,{k:'metti',v:2,posto:0});assert.deepEqual(g().dove.slice(0,3),[null,null,0],'la propria roba si scambia');
 for(let v=0;v<5;v++)fa(S,v%2,{k:'metti',v,posto:v});for(let i=0;i<3;i++){fa(S,0,{k:'passa',da:i});assert.equal(g().giro,i);fa(S,1,{k:'passa',da:i})}assert.equal(S.c.giochi.c17_pianura,'male','tutti da una parte');
});
test('tasselli: le pietre riempiono la crepa esatta, non si sovrappongono, togliere costa',()=>{
 for(let k=5;k<=8;k++)for(let s=1;s<=60;s++){const L=T4.crepaDi('c19_incrinatura',s,k),l=L.pietre.flatMap((p,v)=>T4.copre(L,v,p.giusta.p,p.giusta.q));assert.deepEqual(l.sort((a,b)=>a-b),L.celle);assert.ok(L.pietre.every(p=>p.forma.length>=3&&p.forma.length<=5))}
 for(let n=1;n<=8;n++){const S=avvia(n,'c19_incrinatura',n);assert.ok(viste(S).every(x=>x.pietre.some(p=>p.mia)));assert.equal(fino(S).c19_incrinatura,'bene','in '+n)}
 const S=avvia(3,'c19_incrinatura',4),g=()=>S.c.gioco,L=T4.crepaDi('c19_incrinatura',4,5),m=v=>({k:'posa',v,posto:L.pietre[v].giusta.p,leva:L.pietre[v].giusta.q,da:g().giro});
 assert.ok(fa(S,1,m(0)));assert.ok(!fa(S,0,m(0)));const primo=m(0);fa(S,0,{...primo,da:0});assert.equal(g().giro,1);assert.ok(fa(S,0,{...m(3),posto:primo.posto}),'non ci sta');
 for(let i=0;i<5;i++){fa(S,0,{k:'leva',v:0,da:g().giro});if(g().fine)break;fa(S,0,m(0))}assert.equal(S.c.giochi.c19_incrinatura,'male');
});
test('tazze: insieme si vede ogni scambio, da soli nessuno; si alza solo a mani ferme e solo chi tocca',()=>{
 orologio(avanza=>{for(let n=1;n<=8;n++){const S=avvia(n,'c20_offerta',n),v=viste(S);assert.ok(v.every(x=>x.scambi.some(Boolean)));if(n>1)assert.ok(v.every(x=>x.scambi.some(q=>!q)));v[0].scambi.forEach((_,j)=>assert.equal(v.filter(x=>x.scambi[j]).length,1));
  assert.ok(v.every(x=>x.dove===undefined));assert.equal(conTempo(S,'c20_offerta',avanza),'bene','in '+n);assert.equal(S.c.gioco.errori,0)}
  const S=avvia(2,'c20_offerta',3);assert.ok(fa(S,0,{k:'alza',v:0,da:0}),'troppo presto');avanza(40000);assert.ok(fa(S,1,{k:'alza',v:0,da:0}));const L=T4.giocoTazze('c20_offerta',3,0,0,2);fa(S,0,{k:'alza',v:(L.dove+1)%3,da:0});assert.equal(S.c.gioco.errori,1);fa(S,0,{k:'alza',v:0,da:0});assert.equal(S.c.gioco.giro,1)})
});
test('cerchi: giocando bene si vince sempre, a caso quasi mai; una mossa sola per volta',()=>{
 for(const l of T4.PARTITE)assert.notEqual(T4.xor(l),0,'chi comincia può vincere');
 let vinte=0;for(let s=1;s<=60;s++){const n=1+s%8,S=avvia(n,'c23_trono',s);assert.equal(fino(S).c23_trono,'bene');assert.equal(S.c.gioco.errori,0);
  const Z=avvia(n,'c23_trono',s),r=Q.caso('caso'+s);let k=0;while(C.gioco(Z)&&k++<60){const g=Z.c.gioco,c=g.cerchi.map((q,i)=>[q,i]).filter(q=>q[0]),[q,i]=c[Math.floor(r()*c.length)];fa(Z,g.mossa%n,{k:'prendi',v:i,posto:T4.bit(g.restano[i],1+Math.floor(r()*q)),da:g.giro})}if(Z.c.giochi.c23_trono==='bene')vinte++}
 assert.ok(vinte<42,'a caso vince '+vinte+' su 60');
 const S=avvia(2,'c23_trono',5);assert.ok(fa(S,1,{k:'prendi',v:0,posto:1,da:0}));for(const p of [0,2,64,-1,'1',null])assert.ok(fa(S,0,{k:'prendi',v:0,posto:p,da:0}));fa(S,0,{k:'prendi',v:2,posto:1,da:0});const c=S.c.gioco.cerchi.slice();fa(S,0,{k:'prendi',v:2,posto:1,da:0});assert.deepEqual(S.c.gioco.cerchi,c);
});
test('chi riesce nei giochi dell\'ultima serie trova una scelta in più, senza dado e senza scontro',()=>{
 for(const [scena,segno,t] of [['c08_corpo','c08_voci_distinte',/corno passa/],['c14_ceneri','c14_fila_tenuta',/fermi/],['c17_pianura','c17_lastra_passata',/lastra/],['c19_incrinatura','c19_crepa_chiusa',/lettere/],['c20_offerta','c20_righe_piccole',/riga più piccola/],['c23_trono','c23_gioco_vinto',/nome vinto/]]){const S=tavolo(2,scena),n=C.scelte(S,C.scena(S)).length;S.c.segni[segno]=1;const l=C.scelte(S,C.scena(S));assert.equal(l.length,n+1,scena);const o=l.map(x=>x.o||x).find(x=>t.test(x.t));assert.ok(o&&!o.prova&&!o.ok.scontro,scena)}
});
test('ogni capitolo dal primo all\'ultimo ha almeno una cosa da fare insieme che non è voto, dado o scontro',()=>{
 const con=new Set([...Object.keys(CT.GIOCHI),...Object.keys(require('../js/content/luoghi_v2.js').LUOGHI)].map(k=>k.slice(0,3)));for(const c of C.CAP)assert.ok(con.has(c.id.slice(0,3)),c.id);
 const tipi=Object.values(CT.GIOCHI).map(g=>g.tipo);assert.equal(new Set(tipi).size,tipi.length,'nessun tipo ripetuto');
});
