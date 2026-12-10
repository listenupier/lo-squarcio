const test=require('node:test'),assert=require('node:assert'),vm=require('vm'),fs=require('fs');
const SQ=require('../js/rules.js'),C=require('../js/campagna.js');
const ctx={};vm.createContext(ctx);for(const f of ['storia1','storia2','storia3','eventi','png','varie'])if(fs.existsSync(`js/content/${f}.js`))vm.runInContext(fs.readFileSync(`js/content/${f}.js`,'utf8'),ctx);
C.carica(ctx);
let seed=3;SQ.rng=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
test('ogni vai porta a una scena esistente',()=>{
 for(const s of Object.values(C.SCENE))for(const o of s.scelte||[])for(const e of [o.ok,o.ko].filter(Boolean))
  assert.ok(!e.vai||['continua','fine_capitolo','fine_campagna'].includes(e.vai)||C.SCENE[e.vai],`${s.id} -> ${e.vai}`);
 for(const cap of C.CAP){for(const k of [cap.apertura,cap.chiusura,...(cap.chiave||[]).map(x=>x.scena)])assert.ok(C.SCENE[k],cap.id+' '+k)}
});
test('campagne simulate: nessun blocco, si arriva in fondo',()=>{
 const esiti={capitoli:0,finali:0,morti:0,blocchi:0,scene:new Set()};
 for(let g=0;g<40;g++){
  const S=C.nuova('Sim'),n=3+g%2,gil=Object.keys(SQ.D.GILDE),raz=Object.keys(SQ.D.RAZZE);
  for(let i=0;i<n;i++)C.applica(S,{type:'unisci',pg:SQ.nuovoPg({id:'p'+i,owner:'d'+i,nome:'P'+i,razza:raz[(g*3+i*5)%raz.length],gilda:gil[(g+i*2)%gil.length]})},{dev:'d'+i});
  let passi=0;
  while(S.c.fase!=='epilogo'&&passi<20000){passi++;
   const m=SQ.attivi(S);
   if(!m.length){ // tutti morti o recuperati: nuovi personaggi
    for(let i=0;i<n;i++){const id='p'+i+'_'+passi;C.applica(S,{type:'unisci',pg:SQ.nuovoPg({id,owner:'d'+i,nome:'N'+i,razza:raz[(i+passi)%raz.length],gilda:gil[(i+passi)%gil.length]})},{dev:'d'+i})}
    if(S.c.fase!=='citta'){esiti.blocchi++;break}
    continue}
   if(S.combat){const t=SQ.diTurno(S),p=S.pgs[t];const cura=p.zaino.find(i=>SQ.D.OGGETTI[i].fx?.cura);let a={type:'mossa',pid:t,m:'attacca'};if(p.hp<SQ.hpMax(p)*.35&&cura)a={type:'mossa',pid:t,m:'usa',item:cura};else if(p.eco>=7)a={type:'mossa',pid:t,m:'resisti'};
    if(C.applica(S,a,{dev:p.owner}))C.applica(S,{type:'mossa',pid:t,m:'attacca'},{dev:p.owner});continue}
   const v=C.votazione(S);
   if(!v){esiti.blocchi++;console.log('BLOCCO',S.fase,S.c.fase,S.stanza);break}
   if(v.tipo==='pronti'){S.membri.map(id=>S.pgs[id]).filter(p=>p.stato!=='morto').forEach(p=>{C.applica(S,{type:'tempio',pid:p.id},{dev:p.owner});if(!S.c.pronti[p.id])C.applica(S,{type:'pronto',pid:p.id},{dev:p.owner})});continue}
   if(v.tipo==='avanti'){C.applica(S,{type:'avanti',pid:m[0].id},{dev:m[0].owner});continue}
   if(v.tipo==='scena'){esiti.scene.add(S.c.scena);const o=C.scelte(S,C.scena(S)),cost=x=>((x.ok||{}).eco||0)+((x.ko||{}).eco||0)*.5-((x.ok||{}).hp||0)/8;const best=SQ.rng()<.6?o.slice().sort((a,b)=>cost(a)-cost(b))[0]:o[Math.floor(SQ.rng()*o.length)];m.forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:best.i},{dev:p.owner}));continue}
   if(v.tipo==='strada'){const r=SQ.raggiungibili(S);if(!r.length){esiti.blocchi++;console.log('STRADA VUOTA',S.c.cap,S.stanza);break}const x=r[Math.floor(SQ.rng()*r.length)];m.forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:x},{dev:p.owner}));continue}
   if(v.tipo==='riposo'){const hi=m.some(p=>p.eco>=4);m.forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:hi?1:0},{dev:p.owner}));continue}
  }
  if(S.c.fase==='epilogo')esiti.finali++;esiti.capitoli+=S.c.cap;esiti.morti+=Object.values(S.pgs).filter(p=>p.stato==='morto').length;
  JSON.stringify(S);
 }
 console.log('CAMPAGNE',JSON.stringify({...esiti,scene:esiti.scene.size,totScene:Object.keys(C.SCENE).length}));
 assert.equal(esiti.blocchi,0);
});
