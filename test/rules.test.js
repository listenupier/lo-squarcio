const test=require('node:test');const assert=require('node:assert');
const SQ=require('../js/rules.js');const D=SQ.D;
let seed=1;SQ.rng=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const M={dev:'host',master:true},A={dev:'a'},B={dev:'b'};
function party(){const S=SQ.nuovaCampagna('Test');
 const a=SQ.nuovoPg({id:'pa',owner:'a',nome:'Iseo',razza:'gravano',gilda:'lanterna'}),b=SQ.nuovoPg({id:'pb',owner:'b',nome:'Mira',razza:'falenide',gilda:'corda'});
 assert.equal(SQ.applica(S,{type:'unisci',pg:a},A),null);assert.equal(SQ.applica(S,{type:'unisci',pg:b},B),null);return S}

test('dati coerenti',()=>{
 for(const g of Object.values(D.GILDE))g.kit.forEach(i=>assert.ok(D.OGGETTI[i],i));
 for(const m of D.MISSIONI){assert.ok(D.OGGETTI[m.ogg],m.ogg);if(m.mostro)assert.ok(D.MOSTRI[m.mostro])}
 for(let s=0;s<6;s++)assert.equal(Object.values(D.MOSTRI).filter(m=>m.s===s&&m.elite).length,1,'un guardiano per strato '+s);
});
test('mappa connessa con ingresso e fondo',()=>{
 for(let k=0;k<200;k++){const m=SQ.generaMappa(k%6,k%2===0);const N=m.nodi;
  assert.equal(N[0].tipo,'ingresso');assert.equal(N[N.length-1].tipo,'fondo');
  const seen=new Set([0]),q=[0];while(q.length){const n=N[q.shift()];n.link.forEach(l=>{if(!seen.has(l)){seen.add(l);q.push(l)}})}
  assert.equal(seen.size,N.length);if(k%2===0)assert.ok(N.some(n=>n.tipo==='missione'));
  assert.ok(N.length>=8&&N.length<=14)}
});
test('azione fuori turno rifiutata',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);
 const S2=JSON.parse(JSON.stringify(S));
 // forza un combattimento
 assert.equal(SQ.applica(S,{type:'m.nemico',id:'ratto'},M),null);
 const t=SQ.diTurno(S),altro=t==='pa'?'pb':'pa',dev=altro==='pa'?A:B;
 assert.equal(SQ.applica(S,{type:'mossa',pid:altro,m:'attacca'},dev),'Non è il tuo turno');
 assert.equal(SQ.applica(S,{type:'mossa',pid:t,m:'attacca'},t==='pa'?B:A),'Non tuo');
});
test('vittoria dà XP e lumite',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);SQ.applica(S,{type:'m.nemico',id:'ratto'},M);
 const xp0=S.pgs.pa.xp,l0=S.pgs.pa.lumite;
 const uid=S.combat.nemici[0].uid;assert.equal(SQ.applica(S,{type:'m.ferisci',uid,v:99},M),null);
 assert.equal(S.combat,null);assert.ok(S.pgs.pa.xp>xp0);assert.ok(S.pgs.pa.lumite>l0);
});
test('compagnia sconfitta: città, zaino perso, cicatrice',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);SQ.applica(S,{type:'m.nemico',id:'cordaio'},M);
 SQ.applica(S,{type:'m.hp',pid:'pa',v:-999},M);SQ.applica(S,{type:'m.hp',pid:'pb',v:-999},M);
 assert.equal(S.fase,'citta');assert.equal(S.pgs.pa.zaino.length,0);assert.equal(S.pgs.pa.cicatrice,1);assert.equal(S.pgs.pa.stato,'recuperato');
 assert.equal(SQ.applica(S,{type:'tempio',pid:'pa'},A),null);assert.equal(S.pgs.pa.stato,'ok');assert.equal(S.pgs.pa.eco,1);
});
test('Eco 10 = morte vera e carta Smarrito',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);
 SQ.applica(S,{type:'m.eco',pid:'pb',v:10},M);
 assert.equal(S.pgs.pb.stato,'morto');assert.ok(!S.membri.includes('pb'));assert.equal(S.smarriti.length,1);
 assert.equal(SQ.applica(S,{type:'unisci',pg:S.pgs.pb},B),'Personaggio non valido');
});
test('negozio scala la lumite e rispetta la fama',()=>{
 const S=party();S.pgs.pa.lumite=100;
 assert.equal(SQ.applica(S,{type:'compra',pid:'pa',item:'tonico'},A),null);assert.equal(S.pgs.pa.lumite,82);
 assert.equal(SQ.applica(S,{type:'compra',pid:'pa',item:'piastre'},A),'Serve più fama');
});
test('discesa allo strato 1 richiede guardiano e moschettone',()=>{
 const S=party();assert.ok(SQ.applica(S,{type:'scendi',strato:1},M));
 S.stratoMax=0;assert.ok(SQ.applica(S,{type:'scendi',strato:1},M));
 S.fatte.q1={chi:'x'};assert.equal(SQ.applica(S,{type:'scendi',strato:1},M),null);
});
test('accampamento: lo stato resta sulla mappa',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);const pos=S.mappa.pos;
 assert.equal(SQ.applica(S,{type:'accampa'},M),null);const S2=JSON.parse(JSON.stringify(S));
 assert.equal(S2.fase,'mappa');assert.equal(S2.mappa.pos,pos);assert.equal(S2.accampati,true);
});
test('giocatore che lascia durante il suo turno non blocca',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);SQ.applica(S,{type:'m.nemico',id:'ratto'},M);
 const t=SQ.diTurno(S);SQ.applica(S,{type:'lascia',pid:t},t==='pa'?A:B);
 assert.ok(S.combat===null||SQ.diTurno(S)!==t);
});
/* partite simulate: niente eccezioni, niente blocchi; stampa il bilanciamento */
test('500 partite simulate',()=>{
 const stat={vinte:0,perse:0,morti:0,stratoMax:[0,0,0,0,0,0,0],fondo:0};
 for(let g=0;g<500;g++){
  const S=SQ.nuovaCampagna('Sim');const n=2+g%3,gil=Object.keys(D.GILDE),raz=Object.keys(D.RAZZE);
  for(let i=0;i<n;i++)SQ.applica(S,{type:'unisci',pg:SQ.nuovoPg({id:'p'+i,owner:'d'+i,nome:'P'+i,razza:raz[(g+i)%4],gilda:gil[(g+i*2)%5]})},{dev:'d'+i});
  for(let run=0;run<8;run++){
   if(S.fase!=='citta')SQ.applica(S,{type:'risali'},M);
   S.membri.forEach(id=>{const p=S.pgs[id];SQ.applica(S,{type:'tempio',pid:id},{dev:p.owner});['tonico','bende'].forEach(it=>{if(p.lumite>60)SQ.applica(S,{type:'compra',pid:id,item:it},{dev:p.owner})});
    ['ascia','balestra','falce','scaglie','lama_lumite','verga','piastre'].forEach(it=>{if(p.lumite>D.OGGETTI[it].prezzo+30){if(SQ.applica(S,{type:'compra',pid:id,item:it},{dev:p.owner})===null)SQ.applica(S,{type:'equip',pid:id,item:it},{dev:p.owner})}})});
   const m=D.MISSIONI.find(x=>SQ.disponibile(S,x));if(m)SQ.applica(S,{type:'missione',qid:m.id},M);
   let s=0;for(let k=5;k>=0;k--)if(SQ.puoScendere(S,k)){s=k;break}
   if(SQ.applica(S,{type:'scendi',strato:s},M))break;
   for(let step=0;step<400&&S.fase!=='citta';step++){
    if(S.fase==='combattimento'){const t=SQ.diTurno(S),p=S.pgs[t];
     const cura=p.zaino.find(i=>D.OGGETTI[i].fx?.cura);const ab=SQ.abilita(p);
     let a={type:'mossa',pid:t,m:'attacca'};
     if(p.hp<SQ.hpMax(p)*0.35&&cura)a={type:'mossa',pid:t,m:'usa',item:cura};
     else if(p.eco<5&&ab.length&&SQ.rng()<0.4)a={type:'mossa',pid:t,m:'abil',ab:Math.floor(SQ.rng()*ab.length)};
     if(SQ.applica(S,a,{dev:p.owner}))SQ.applica(S,{type:'mossa',pid:t,m:'attacca'},{dev:p.owner})===null||SQ.applica(S,{type:'m.salta'},M);continue}
    if(S.fase==='stanza'&&!S.stanza?.risolta){if(SQ.applica(S,{type:'scelta',idx:Math.floor(SQ.rng()*2)},M)&&S.stanza?.tipo==='missione')SQ.applica(S,{type:'continua'},M);continue}
    const n=S.mappa?.nodi[S.mappa.pos];
    if(n?.tipo==='fondo'&&S.stanza?.risolta){stat.fondo++;if(SQ.applica(S,{type:'oltre'},M))SQ.applica(S,{type:'risali'},M);continue}
    const r=SQ.raggiungibili(S);if(!r.length){SQ.applica(S,{type:'risali'},M);continue}
    const low=SQ.attivi(S).some(p=>p.hp<SQ.hpMax(p)*0.3||p.eco>=8);if(low&&SQ.rng()<0.5){SQ.applica(S,{type:'risali'},M);continue}
    assert.equal(SQ.applica(S,{type:'vai',nodo:r[Math.floor(SQ.rng()*r.length)]},M),null);
   }
   assert.ok(['citta','mappa','stanza'].includes(S.fase),'bloccato in '+S.fase);
   if(!S.membri.length)break;
  }
  stat.stratoMax[S.stratoMax+1]++;stat.morti+=Object.values(S.pgs).filter(p=>p.stato==='morto').length;if(S.fatte.q7)stat.vinte++;
  JSON.stringify(S);
 }
 console.log('BILANCIAMENTO',JSON.stringify(stat));
});
test('morte per Eco del giocatore di turno: il turno passa',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);SQ.applica(S,{type:'m.nemico',id:'ratto'},M);
 const t=SQ.diTurno(S);SQ.applica(S,{type:'m.eco',pid:t,v:10},M);
 assert.ok(S.combat===null||(SQ.diTurno(S)&&SQ.diTurno(S)!==t));
});
test('giocatore di turno a terra: il turno passa',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);SQ.applica(S,{type:'m.nemico',id:'ratto'},M);
 const t=SQ.diTurno(S);SQ.applica(S,{type:'m.hp',pid:t,v:-999},M);
 assert.ok(S.combat===null||SQ.diTurno(S)!==t);
});
test('sconfitta non punisce due volte chi era già recuperato',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);S.pgs.pa.stato='recuperato';S.pgs.pa.cicatrice=1;
 SQ.applica(S,{type:'m.nemico',id:'cordaio'},M);SQ.applica(S,{type:'m.hp',pid:'pb',v:-999},M);
 assert.equal(S.pgs.pa.cicatrice,1);
});
test('SRD: vantaggio prende il migliore di due d20, svantaggio il peggiore',()=>{
 const seq=[3,17];let i=0;const old=SQ.rng;
 SQ.rng=()=>(seq[i++%2]-1)/20+0.0001;
 assert.equal(SQ.d20(1),17);i=0;assert.equal(SQ.d20(-1),3);i=0;assert.equal(SQ.d20(0),3);
 SQ.rng=old;
});
test('SRD: contro un nemico stordito si attacca con vantaggio',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);SQ.applica(S,{type:'m.nemico',id:'cordaio'},M);
 const t=S.combat.nemici[0];assert.equal(SQ.vantaggio({},t),0);t.stordito=true;assert.equal(SQ.vantaggio({},t),1);
 assert.equal(SQ.vantaggio({vantaggio:true},t),2>1?1:1);
});
test('ogni attacco produce un evento visivo numerato',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);SQ.applica(S,{type:'m.nemico',id:'cordaio'},M);
 const prima=S.vfxN||0;const chi=SQ.diTurno(S);const p=S.pgs[chi];
 if(p){SQ.applica(S,{type:'mossa',pid:chi,m:'attacca',target:S.combat.nemici[0].uid},{dev:p.owner});
  assert.ok((S.vfxN||0)>prima);assert.ok(['mancato','pugno','taglio','fendente','mazzata','freccia'].includes(S.vfx.find(e=>e.n===prima+1).k))}
});
test('punti statistica: uno a livello, costo crescente, massimo +3',()=>{
 const S=party(),p=S.pgs.pa;p.xp=900;assert.equal(SQ.punti(p),9);const prima=SQ.stat(p,'FOR');
 for(let i=0;i<3;i++)assert.equal(SQ.applica(S,{type:'punto',pid:'pa',stat:'FOR'},A),null);
 assert.equal(SQ.stat(p,'FOR'),prima+3);assert.equal(SQ.punti(p),3);assert.match(SQ.applica(S,{type:'punto',pid:'pa',stat:'FOR'},A),/massimo/);
 assert.match(SQ.applica(S,{type:'punto',pid:'pb',stat:'FOR'},A),/Non tuo/);
});
test('tratti di razza e affinità degli oggetti',()=>{
 const S=party(),p=S.pgs.pa;p.razza='tacenti';assert.equal(SQ.minimo(p,'critDa',20),19);
 p.gilda='cavatore';p.arma='picco_ribasso';assert.equal(SQ.bonus(p,'danno'),2);p.gilda='cordaio';assert.equal(SQ.bonus(p,'danno'),0);
});
test('fucina: serve la sede, poi potenzia l\'arma',()=>{
 const S=party(),p=S.pgs.pa;p.arma='spada_lunga';p.lumite=500;S.fase='citta';
 assert.match(SQ.applica(S,{type:'potenzia',pid:'pa',slot:'arma'},A),/fucina/);
 S.cassa=200;assert.equal(SQ.applica(S,{type:'costruisci',pid:'pa',edificio:'fucina'},A),null);assert.equal(S.sede.fucina,1);
 assert.equal(SQ.applica(S,{type:'potenzia',pid:'pa',slot:'arma'},A),null);assert.equal(p.arma,'spada_lunga+1');assert.equal(D.OGGETTI[p.arma].tiro,1);
 assert.match(SQ.applica(S,{type:'potenzia',pid:'pa',slot:'arma'},A),/livello 2/);
});
test('a terra: tiri contro la morte fino a caduto, poi il tempio lo riporta indietro',()=>{
 const S=party(),p=S.pgs.pa;SQ.applica(S,{type:'scendi',strato:0},M);SQ.applica(S,{type:'m.nemico',id:'cordaio'},M);
 p.stato='terra';p.hp=0;const old=SQ.rng;SQ.rng=()=>0.01;for(let i=0;i<3&&p.stato==='terra';i++)SQ._tiroMorte(S,p);SQ.rng=old;
 assert.equal(p.stato,'caduto');S.combat=null;S.fase='citta';S.cassa=0;
 assert.match(SQ.applica(S,{type:'resuscita',pid:'pa'},B),/cassa/);S.cassa=500;assert.equal(SQ.applica(S,{type:'resuscita',pid:'pa'},B),null);assert.equal(p.stato,'ok');assert.ok(p.cicatrice>=1);
});
test('vittoria: parte alla cassa comune, il resto diviso per merito',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);SQ.applica(S,{type:'m.nemico',id:'cordaio'},M);
 S.combat.merito={pa:30,pb:0};S.combat.nemici.forEach(n=>n.hp=0);const la=S.pgs.pa.lumite,lb=S.pgs.pb.lumite;SQ._vittoria(S);
 assert.ok(S.cassa>0);assert.ok(S.pgs.pa.lumite-la>S.pgs.pb.lumite-lb);
});
test('coprire un compagno e colpo coordinato',()=>{
 const S=party();SQ.applica(S,{type:'scendi',strato:0},M);SQ.applica(S,{type:'m.nemico',id:'cordaio'},M);
 const chi=SQ.diTurno(S),altro=chi==='pa'?'pb':'pa';const dev=chi==='pa'?A:B;
 assert.equal(SQ.applica(S,{type:'mossa',pid:chi,m:'copri',ally:altro},dev),null);assert.ok(SQ.legame(S,chi,altro)>=0);
});
test('chi è mancato recupera esperienza quando torna',()=>{
 const S=party();S.pgs.pa.xp=600;const c=SQ.nuovoPg({id:'pc',owner:'c',nome:'Ultimo',razza:'calatini',gilda:'cerusico'});
 SQ.applica(S,{type:'unisci',pg:c},{dev:'c'});assert.ok(S.pgs.pc.xp>=200);
});
test('modalità Onore: la disfatta chiude la campagna',()=>{
 const S=party();S.c={cap:0,fase:'citta',segni:{}};
 SQ.applica(S,{type:'onore'},{dev:'host'});assert.ok(S.onore);
 SQ._sconfitta(S);assert.equal(S.c.fase,'epilogo');assert.ok(S.c.onoreCaduta);
});
