const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
globalThis.SQ_DATA=require('../js/data.js');
const VECCHI=Object.keys(globalThis.SQ_DATA.OGGETTI),D=globalThis.SQ_DATA,SP=require('../js/dnd5e/armi-speciali5e.js'),CB=require('../js/dnd5e/combat5e.js'),CR=require('../js/dnd5e/creatura5e.js'),DN=require('../js/dnd5e/danno5e.js'),NV=require('../js/dnd5e/nemici-v2.js'),R5=require('../js/dnd5e/rules5e.js'),D5=require('../js/dnd5e/data5e.js'),MG=require('../js/dnd5e/magia5e.js'),SA=require('../js/dnd5e/sanita5e.js');
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),V2=require('../js/content/campagna_v2.js'),AR=require('../js/content/armi_v2.js'),DO=require('../js/content/reperti_v2.js'),L5=require('../js/scontro5e-live.js');
const STATS={FOR:14,DES:14,COS:14,INT:14,SAG:14,CAR:14};
const mappa=()=>({cols:12,rows:8,celle:Array.from({length:8},()=>Array(12).fill(0))});
const pg=(classe,razza,ids=[],extra={})=>{const p=R5.creaPg({id:'a',nome:'Ada',razza,classe,livello:1,stats:{...STATS},competenze:[],armi:['pugnale'],incantesimi:MG.iniziali(classe),...extra});p.zaino=[...ids];for(const id of ids)assert.equal(SP.impugna(p,id),null,id);return p};
const eroe=(p,x=2,y=2,extra={})=>Object.assign(CR.daPg(p,{x,y}),{hp:60,hpMax:60},extra);
const nemico=(x,y,uid='m1',extra={},id='sodd')=>Object.assign(CR.daMostro(NV.scheda(id),{x,y},uid),{tratto:null,hp:300,hpMax:300,ca:1},extra);
const scontro=(...c)=>{let i=0;return CB.creaScontro({mappa:mappa(),creature:c,rng:()=>i++===0?.99:.01})};
const colpo=(s,b='m1',rng=()=>.6)=>{const c=CB.attivo(s);s.turno.azione=true;s.turno.attacchiRimasti=0;const r=CB.azione(s,{tipo:'attacca',attacco:c.attacchi[0].id,bersaglio:b},{rng});assert.ok(r.ok,r.motivo);return r};
const perso=(s,id='m1')=>s.creature[id].hpMax-s.creature[id].hp;
const giusto=id=>{const s=SP.def(id);return[(s.per.classe||['guerriero'])[0],(s.per.razza||['umano'])[0]]};

test('elenco: 13 di classe, 9 di razza, 12 leggendarie una per strato, 4 armature; una scena ciascuna; niente in vendita',()=>{
 const S=Object.entries(SP.SPECIALI);assert.equal(S.length,38);
 for(const [id] of S)assert.ok(!VECCHI.includes(id),'nome interno già usato dai vecchi salvataggi: '+id);
 const cl=S.filter(([,s])=>s.rar===2).flatMap(([,s])=>s.per.classe),rz=S.filter(([,s])=>s.rar===3).flatMap(([,s])=>s.per.razza);
 assert.deepEqual(cl.sort(),Object.keys(D5.CLASSI).sort());assert.deepEqual(rz.sort(),Object.keys(D5.RAZZE).sort());
 const leg=S.filter(([,s])=>s.rar===4&&s.posto==='arma');assert.deepEqual(leg.map(([,s])=>s.strato).sort((a,b)=>a-b),[...Array(12).keys()]);
 assert.equal(S.filter(([,s])=>s.rar===4&&s.posto!=='arma').length,4);
 for(const k of Object.keys(D5.CLASSI))assert.ok(leg.some(([,s])=>s.per.classe.includes(k)),'nessuna leggendaria per '+k);
 assert.deepEqual(AR.map(a=>a.arma).sort(),S.map(([id])=>id).sort());
 for(const [id,s] of S){assert.ok(s.t.length<=160&&s.ta.length<=170,id);assert.ok(D.OGGETTI[id].cimelio&&!D.OGGETTI[id].prezzo,id)}
 for(const a of AR){assert.ok(a.testo.split(/\s+/).length<=60,a.id);assert.ok(a.prende.includes('{eroe}'));assert.ok(!/Orlo|Taglio|oscur|antic|sinistr/.test(a.testo+a.prende),a.id)}
});
test('impugna e riponi: una per posto, l\'arma normale resta, la CA segue; chi non sa usarla no',()=>{
 const p=pg('guerriero','nano',['ultima_consegna'],{armatura:'cotta_maglia'}),ca=p.ca;p.zaino.push('peso_debito','piastre_concilio','registro_bruciato');
 assert.deepEqual(p.armi,['pugnale']);assert.equal(CR.daPg(p,{x:0,y:0}).attacchi[0].id,'ultima_consegna');
 assert.equal(SP.impugna(p,'peso_debito'),null);assert.ok(p.zaino.includes('ultima_consegna'));
 assert.equal(SP.impugna(p,'piastre_concilio'),null);assert.equal(p.ca,19);assert.equal(SP.riponi(p,'piastre_concilio'),null);assert.equal(p.ca,ca);
 const m=pg('mago','umano');m.zaino=['piastre_concilio','cento_anelli'];assert.match(SP.impugna(m,'piastre_concilio'),/classe/);assert.match(SP.impugna(m,'cento_anelli'),/classe/);
 assert.ok(SP.saUsare({classe:'mago',razza:'nano'},'peso_debito'),'la razza giusta la sa sempre usare');
});
test('la persona giusta colpisce con la caratteristica migliore',()=>{
 const st={...STATS,FOR:8,INT:18},a=pg('mago','nano',['peso_debito'],{stats:st}).stats.INT;assert.equal(a,18);
 assert.equal(CR.daPg(pg('mago','nano',['peso_debito'],{stats:st}),{x:0,y:0}).attacchi[0].danno[2],4);
});
test('ogni arma, in mano a chi è adatto, colpisce senza errori; lo stato dello scontro si salva e si riprende',()=>{
 for(const id of Object.keys(SP.SPECIALI)){
  const [cl,rz]=giusto(id),amico=Object.assign(eroe(pg('ranger','umano'),2,3),{id:'b',nome:'Bo'});
  let s=scontro(eroe(pg(cl,rz,[id])),nemico(3,2),nemico(3,3,'m2'),amico);
  colpo(s);s=JSON.parse(JSON.stringify(s));colpo(s,'m1',()=>.97);for(let i=0;i<8;i++)CB.azione(s,{tipo:'fine'},{rng:()=>.7});
  assert.ok(perso(s)>0,id);
 }
});
test('danni in più solo quando dice il testo',()=>{
 const con=(cl,rz,id,ex={},b={},f)=>{const s=scontro(eroe(pg(cl,rz,[id]),2,2,ex),nemico(3,2,'m1',b));if(f)f(s);colpo(s);return[s,perso(s)]};
 let [s,p1]=con('guerriero','umano','ultima_consegna');colpo(s);assert.ok(perso(s)-p1<p1,'il secondo colpo del turno non ha il dado');
 assert.ok(con('barbaro','orco','argano',{hp:20})[1]>con('barbaro','orco','argano')[1]);
 assert.ok(con('ladro','umano','debito_breve')[1]>con('ladro','umano','debito_breve',{},{hpMax:301})[1]-1);
 assert.ok(con('barbaro','umano','potatrice',{},{hp:100})[1]-200>con('barbaro','umano','potatrice')[1]);
 assert.ok(con('chierico','umano','stadera',{},{hp:300})[1]>con('chierico','umano','stadera',{hp:400,hpMax:400})[1]);
 const base=con('guerriero','umano','ultima_consegna')[0];assert.equal(base.creature.a.attacchi[0].portata,1);assert.ok(CB.azione(base,{tipo:'forma'}).ok);assert.equal(base.creature.a.attacchi[0].portata,3);
});
test('getta a terra, avvelena, spaventa, scopre il fianco, rimbalza, brucia',()=>{
 const c=(cl,rz,id,rng)=>{const s=scontro(eroe(pg(cl,rz,[id])),nemico(3,2),nemico(3,3,'m2'));colpo(s,'m1',rng);return s},ha=(s,k)=>s.creature.m1.condizioni.some(x=>x.id===k);
 assert.ok(ha(c('barbaro','nano','peso_debito'),'prono'));assert.ok(ha(c('barbaro','umano','lisca'),'avvelenato'));assert.ok(ha(c('bardo','umano','corda_muta',()=>.99),'spaventato'));assert.ok(ha(c('bardo','umano','corda_muta'),'aiuto'));
 assert.ok(ha(c('paladino','umano','campana_sommersa'),'spaventato'));assert.ok(perso(c('mago','gnomo','ingranaggio_quieto'),'m2')>0);assert.equal(perso(c('mago','umano','nome_intero'),'m2'),0);
 assert.equal(CR.daPg(pg('guerriero','tiefling',['cenere_casa']),{x:0,y:0}).attacchi[0].tipoDanno,'fuoco');
});
test('un attacco sbagliato si ritira: una volta a scontro (umano) o a turno (La Postilla)',()=>{
 const s=scontro(eroe(pg('guerriero','umano',['lama_senza_nome']),2,2,{ispirazioneUsata:true}),nemico(3,2,'m1',{ca:15}));let n=0;const r=colpo(s,'m1',()=>n++===0?.05:.9);
 assert.ok(r.eventi.some(e=>e.parola==='si ritira'));assert.ok(!colpo(s,'m1',()=>.05).eventi.some(e=>e.parola==='si ritira'));
});
test('vantaggio al primo attacco, tiro pulito, scudo dei compagni',()=>{
 const v=(p,b,cre)=>DN.fontiVantaggio(p,b,p.attacchi[0],{creature:cre});
 const a=eroe(pg('ranger','elfo',['ramo_esilio'])),m=nemico(6,2);assert.ok(v(a,m,[a,m]).vantaggio);SP.dopoTiro(a,m,a.attacchi[0]);assert.ok(!v(a,m,[a,m]).vantaggio);
 const b=eroe(pg('ranger','umano',['lunga_attesa'])),q=nemico(3,2,'m2');assert.ok(!v(b,m,[b,m,q]).svantaggio);
 const pal=eroe(pg('paladino','umano',['giuramento_brond'])),al=Object.assign(eroe(pg('mago','umano'),2,3),{id:'b'});assert.equal(SP.caInPiu(al,[pal,al]),1);assert.equal(SP.caInPiu(pal,[pal,al]),0);pal.forma=1;assert.equal(SP.caInPiu(pal,[pal,al]),1);
 const t=eroe(pg('mago','umano',['manto_cancellati']));assert.ok(DN.fontiVantaggio(q,t,q.attacchi[0],{creature:[t,q]}).svantaggio);
});
test('protezioni: Il Primo Gettato, Piastre, Prima Scaglia, Corona di Campane',()=>{
 const forte={attacchi:[{id:'x',nome:'x',tipo:'mischia',bonus:50,danno:[0,1,40],tipoDanno:'tagliente',portata:1,gittata:null}]};
 const prova=(cl,rz,id,hp)=>{const s=scontro(nemico(3,2,'m1',forte),eroe(pg(cl,rz,[id]),2,2,{hp}));colpo(s,'a');return s};
 let s=prova('barbaro','umano','primo_gettato',20);assert.equal(s.creature.a.hp,1);assert.equal(s.creature.a.stato,'attivo');colpo(s,'a');assert.notEqual(s.creature.a.stato,'attivo');
 assert.equal(prova('guerriero','umano','piastre_concilio',60).creature.a.hp,40);
 s=prova('guerriero','dragonide','prima_scaglia',60);assert.ok(perso(s)>0);
 const c=eroe(pg('mago','umano',['elmo_campane']),1,1,{san:50});SA.applicaPerdita(c,9,{rng:()=>.5});assert.equal(c.san,44);
});
test('magie: Difficoltà, danni, cure, carica gratis una volta',()=>{
 const di=(cl,id)=>eroe(pg(cl,'umano',id?[id]:[]));
 assert.equal(MG.cdIncantesimi(di('mago','registro_bruciato')),MG.cdIncantesimi(di('mago'))+1);assert.equal(MG.bonusAttacco(di('warlock','mano_tesa')),MG.bonusAttacco(di('warlock'))+1);
 const s=scontro(Object.assign(di('mago','registro_bruciato'),{incantesimi:['dardo_incantato'],slot:{1:2}}),nemico(5,2)),lancia=()=>{s.turno.azione=true;const r=CB.azione(s,{tipo:'incantesimo',id:'dardo_incantato',bersaglio:'m1'},{rng:()=>.5});assert.ok(r.ok,r.motivo)};
 lancia();assert.equal(s.creature.a.slot[1],2);const p1=perso(s);lancia();assert.equal(s.creature.a.slot[1],1);assert.ok(p1>0);
 const z=scontro(Object.assign(di('mago'),{incantesimi:['dardo_incantato'],slot:{1:2}}),nemico(5,2));CB.azione(z,{tipo:'incantesimo',id:'dardo_incantato',bersaglio:'m1'},{rng:()=>.5});assert.ok(p1>perso(z));
});
test('attacco furtivo anche con pugnale e stocco speciali',()=>{
 const s=scontro(eroe(pg('ladro','umano',['ammutolita'])),nemico(3,2));assert.match(colpo(s).eventi.map(e=>e.testo||'').join(' '),/furtivo/i);
});
test('le armi speciali rendono i nemici più tenaci, ma sotto la media dei reperti; il personaggio le conserva quando cambia telefono',()=>{
 const p=pg('guerriero','umano',['ultima_consegna']);assert.ok(L5.presagio([p]).vita>1);assert.ok(L5.presagio([p,p,p]).vita<1.2);
 C.carica(ctx());const S=C.nuova('T');Object.assign(p,{v5e:true,owner:'d0',genere:'m',gilda:'cavatore',zaino:['ultima_consegna','lisca']});
 C.applica(S,{type:'unisci',pg:{...p,speciali:{...p.speciali,elmo:'lisca',boh:'x'}}},{dev:'d0'});assert.deepEqual(S.pgs.a.speciali,{arma:'ultima_consegna'});assert.deepEqual(S.pgs.a.zaino,['lisca']);
 assert.ok(!C.applica(S,{type:'impugna',pid:'a',item:'lisca'},{dev:'d0'}));assert.equal(S.pgs.a.speciali.arma,'lisca');assert.equal(C.applica(S,{type:'riponi',pid:'a',item:'lisca'},{dev:'altro'}),'Non tuo');
 S.sede={fucina:1};S.pgs.a.lumite=500;S.fase='citta';assert.ok(!C.applica(S,{type:'potenzia',pid:'a',slot:'speciale:lisca'},{dev:'d0'}));assert.equal(S.pgs.a.potenz.lisca,1);
 assert.ok(!C.canone().oggetti.lisca,'l\'IA non le tocca');
});
let K;function ctx(){if(K)return K;K={};vm.createContext(K);for(const f of['vault_v2_storia','png','varie'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/content/'+f+'.js'),'utf8'),K);
 const A=V2.adatta(K.SQ_VAULT_V2,NV);return Object.assign(K,{SQ_STORIA1:{capitoli:A.capitoli,scene:A.scene},SQ_STORIA2:{capitoli:[],scene:[],finali:A.finali},SQ_STORIA3:{capitoli:[],scene:[]},SQ_DONI:DO,SQ_ARMI:AR})}
const giocaCampagna=gruppo=>{
  C.carica(ctx());let seed=11;SQ.rng=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
  const S=C.nuova('Sim');gruppo.forEach(([cl,rz],i)=>{const p=R5.creaPg({id:'p'+i,nome:'P'+i,razza:rz,classe:cl,stats:{...STATS},competenze:[],armi:['pugnale']});Object.assign(p,{v5e:true,owner:'d'+i,genere:'m',gilda:'cavatore',lumite:20,zaino:[]});C.applica(S,{type:'unisci',pg:p},{dev:'d'+i})});
  const trovate=[];let passi=0;
  while(S.c.fase!=='epilogo'&&passi++<6000){
   Object.values(S.pgs).forEach(p=>{p.hp=p.hpMax;p.stato='ok'}); // qui contano i ritrovamenti: gli eroi senza giocatore non devono fermare la storia
   if(S.combat5e){const st=S.combat5e;for(const c of Object.values(st.scontro.creature))if(c.lato!=='pg'){c.hp=0;c.stato='morto'}st.scontro.finito=true;st.scontro.esito='vittoria';SQ._.fine5e(S);C.applica(S,{type:'tick'},{dev:'host'});continue}
   const m=SQ.attivi(S),v=C.votazione(S);assert.ok(v&&m.length);
   if(v.tipo==='pronti'){m.forEach(p=>{if(!S.c.pronti[p.id])C.applica(S,{type:'pronto',pid:p.id},{dev:p.owner})});continue}
   if(v.tipo==='avanti'){C.applica(S,{type:'avanti',pid:m[0].id},{dev:m[0].owner});continue}
   if(v.tipo==='scena'){const sc=C.scena(S),o=C.scelte(S,sc);let x=o[passi%o.length];if(sc.arma){trovate.push(sc.arma);x=o[0];assert.ok(SP.saUsare(S.pgs[x.ok.a],sc.arma)||!m.some(p=>SP.saUsare(p,sc.arma)),sc.arma);assert.ok(sc.testo.includes(SP.def(sc.arma).n))}
    m.forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:x.i},{dev:p.owner}));continue}
   const r=v.tipo==='strada'?SQ.raggiungibili(S)[0]:1;m.forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:r},{dev:p.owner}));
  }
  assert.equal(S.c.fase,'epilogo');return {S,trovate};
};
test('di norma si trovano solo le armi che hanno il loro modello, tutte, e solo in mano a chi le sa usare',()=>{
 assert.equal(C.armiAccese,false);
 for(const [cl,rz,mia] of [['guerriero','nano','ultima_consegna'],['ladro','elfo','debito_breve'],['druido','umano','innesto']]){const t=giocaCampagna([[cl,rz]]).trovate,sa=SP.PRONTE.filter(id=>SP.saUsare({classe:cl,razza:rz},id));
  assert.equal(t[0],mia,'la propria per prima');assert.equal(new Set(t).size,t.length);assert.ok(t.every(id=>sa.includes(id)));assert.ok(t.length>=Math.min(sa.length,11),cl+' '+t.length)}
});
test('campagna intera: tutte le leggendarie, un\'arma di classe e una di razza a testa, mai due volte la stessa; le scene si chiudono',()=>{
 C.armiAccese=true;
 for(const gruppo of [[['mago','gnomo']],[['guerriero','nano'],['ladro','halfling'],['chierico','elfo']],[['barbaro','orco'],['druido','elfo'],['stregone','tiefling'],['paladino','umano'],['bardo','mezzelfo']]]){
  const {S,trovate}=giocaCampagna(gruppo);
  assert.equal(new Set(trovate).size,trovate.length);
  const leg=trovate.filter(id=>SP.def(id).rar===4&&SP.def(id).posto==='arma').length;assert.ok(leg>=10,'leggendarie '+leg);
  const di=r=>trovate.filter(id=>SP.def(id).rar===r).length;assert.equal(di(2),gruppo.length,'di classe');assert.ok(di(3)>=gruppo.length-1,'di razza '+di(3));
  for(const p of Object.values(S.pgs))assert.ok(SP.portate(p).length>=1,p.classe);
 }
});

/* ---- armi che cambiano forma, armature con pregio e difetto ---- */
const muta=s=>{s.turno.azione=true;const r=CB.azione(s,{tipo:'forma'});assert.ok(r.ok,r.errore);return r};
test('cambiare forma è gratis, una volta per turno, e resta nello scontro salvato',()=>{
 let s=scontro(eroe(pg('guerriero','umano',['ultima_consegna'])),nemico(3,2));muta(s);assert.ok(s.turno.azione);assert.ok(!CB.azione(s,{tipo:'forma'}).ok);
 s=JSON.parse(JSON.stringify(s));assert.equal(SP.forma(s.creature.a).ora.n,'Distesa');
 const n=scontro(eroe(pg('guerriero','umano')),nemico(3,2));assert.ok(!CB.azione(n,{tipo:'forma'}).ok,'un pugnale non cambia forma');
});
test('Ultima Consegna: raccolta copre, distesa scopre, arriva a 3 caselle e trascina',()=>{
 const s=scontro(eroe(pg('guerriero','umano',['ultima_consegna'])),nemico(5,2)),a=s.creature.a,cre=Object.values(s.creature);
 assert.equal(SP.caInPiu(a,cre),1);muta(s);assert.equal(SP.caInPiu(a,cre),-1);
 colpo(s);assert.equal(s.creature.m1.x,3);
 const g=scontro(eroe(pg('guerriero','umano',['ultima_consegna'])),nemico(5,2,'m1',{ruolo:'boss'}));muta(g);colpo(g);assert.equal(g.creature.m1.x,5,'un capo non si trascina');
});
test('Ceppo Spezzato sciolto: nemico ed eroe restano fermi, il nemico attacca male gli altri; i capi spezzano la catena',()=>{
 const s=scontro(eroe(pg('chierico','umano',['mazza_di_ceppi'])),nemico(3,2),Object.assign(eroe(pg('mago','umano'),3,3),{id:'b'}));muta(s);colpo(s);
 require('../js/dnd5e/condizioni5e.js').togli(s.creature.m1,'fiaccato'); // lo intontisce già ogni mazza
 const m=s.creature.m1,cre=Object.values(s.creature),v=b=>DN.fontiVantaggio(m,b,m.attacchi[0],{creature:cre}).svantaggio;
 assert.equal(s.turno.movimento,0);assert.ok(SP.passiInMeno(m)>=99);assert.ok(v(s.creature.b));assert.ok(!v(s.creature.a));
 const g=scontro(eroe(pg('chierico','umano',['mazza_di_ceppi'])),nemico(3,2,'m1',{ruolo:'boss'}));muta(g);colpo(g);assert.ok(!g.creature.m1.condizioni.some(x=>x.id==='incatenato'));assert.ok(g.turno.movimento>0);
});
test('Argano: in carica conta i colpi dati e presi, sganciato li libera in uno solo e scaglia via; un capo non si sposta',()=>{
 const fai=(b={})=>{const s=scontro(eroe(pg('barbaro','umano',['argano'])),nemico(3,2,'m1',b));colpo(s);colpo(s);colpo(s);colpo(s);return s};
 const s=fai(),a=s.creature.a;assert.equal(SP.giri(a),3,'mai più di tre');assert.equal(SP.caInPiu(a,[a]),-1);assert.match(SP.forma(a).mossa,/3 di 3/);
 const prima=perso(s);colpo(s);const uno=perso(s)-prima;muta(s);assert.equal(SP.caInPiu(a,[a]),0);const q=perso(s);colpo(s);assert.ok(perso(s)-q>uno);assert.equal(SP.giri(a),0);assert.ok(s.creature.m1.x>3||s.creature.m1.condizioni.some(x=>x.id==='prono'));
 const g=fai({ruolo:'boss'});muta(g);colpo(g);assert.equal(g.creature.m1.x,3);
 const p=scontro(nemico(3,2),eroe(pg('barbaro','umano',['argano'])));colpo(p,'a');assert.equal(SP.giri(p.creature.a),1);
});
test('Lunga Attesa: chi aspetta non cammina, e ferma il primo nemico che fa un passo; il secondo e i capi passano',()=>{
 const fai=(b)=>{const s=scontro(eroe(pg('ranger','umano',['lunga_attesa']),1,2),nemico(7,2,'m1',b),nemico(7,4,'m2'));muta(s);assert.equal(CB.passiDisponibili(s,s.creature.a),0);assert.ok(!CB.azione(s,{tipo:'muovi',a:{x:1,y:3}}).ok);CB.azione(s,{tipo:'fine'},{rng:()=>.7});return s};
 const s=fai(),k=()=>CB.attivo(s).id,va=()=>{const m=s.creature[k()];s.turno.movimento=6;return CB.azione(s,{tipo:'muovi',a:{x:m.x-3,y:m.y}},{rng:()=>.7})};
 const uno=k();assert.ok(va().ok);assert.equal(s.creature[uno].x,6);assert.ok(s.creature[uno].hp<s.creature[uno].hpMax);CB.azione(s,{tipo:'fine'},{rng:()=>.7});const due=k();assert.notEqual(due,'a');va();assert.equal(s.creature[due].x,4);assert.equal(s.creature[due].hp,s.creature[due].hpMax);
 const g=fai({ruolo:'boss'}),m=g.creature.m1;while(CB.attivo(g).id!=='m1')CB.azione(g,{tipo:'fine'},{rng:()=>.7});g.creature.a.reazione=true;g.turno.movimento=6;CB.azione(g,{tipo:'muovi',a:{x:4,y:2}},{rng:()=>.7});assert.equal(m.x,4);assert.ok(m.hp<m.hpMax);
});
test('Voce di Ilvane: fasciata cura il compagno, slegata intontisce i nemici vicini e non cura',()=>{
 const fai=()=>scontro(eroe(pg('chierico','umano',['voce_ilvane'])),nemico(3,2),nemico(3,3,'m2'),nemico(7,7,'m3'),Object.assign(eroe(pg('mago','umano'),2,3),{id:'b',nome:'Bo',hp:5})),int=(s,id)=>s.creature[id].condizioni.some(x=>x.id==='fiaccato');
 const c=fai();colpo(c);assert.ok(c.creature.b.hp>5);assert.ok(!int(c,'m2'));
 const s=fai();muta(s);colpo(s);assert.equal(s.creature.b.hp,5);assert.ok(int(s,'m1')&&int(s,'m2')&&!int(s,'m3'));
});
const amico=(x,y,id='b',cl='ranger')=>Object.assign(eroe(pg(cl,'umano'),x,y),{id,nome:'Bo'}),magia=(s,b='m1')=>{s.turno.azione=true;const c=CB.attivo(s),id=c.classe==='warlock'?'deflagrazione_occulta':'dardo_fuoco',r=CB.azione(s,{tipo:'incantesimo',id,bersaglio:b},{rng:()=>.8});assert.ok(r.ok,r.errore);return r};
test('Lingua di Bronzo: parlante raduna i nemici attorno a chi è ferito dal Sussurro; i capi no',()=>{
 const s=scontro(eroe(pg('ecomante','umano',['lingua_bronzo']),1,2),nemico(5,2),nemico(8,2,'m2'),nemico(5,5,'m3',{ruolo:'capo'}),nemico(11,2,'m4'));muta(s);
 const r=CB.azione(s,{tipo:'attacca',attacco:'sussurro',bersaglio:'m1'},{rng:()=>.8});assert.ok(r.ok,r.errore);assert.equal(s.creature.m2.x,6);const i=r.eventi.findIndex(e=>e.tipo==='sbalzo');assert.deepEqual(r.eventi[i],{tipo:'sbalzo',a:'m2',chi:'m1',da:[8,2],via:[[7,2],[6,2]]},'la mappa lo vede muoversi');assert.ok(r.eventi.findIndex(e=>e.tipo==='attacco')<i,'dopo il dado');assert.equal(s.creature.m3.y,5);assert.equal(s.creature.m4.x,11);
});
test('Mano Tesa: il nemico legato perde quanto perde chi lo ha legato, una volta per giro',()=>{
 const forte={attacchi:[{id:'x',nome:'x',tipo:'mischia',bonus:50,danno:[0,1,12],tipoDanno:'tagliente',portata:1,gittata:null}]};
 const p=eroe(pg('warlock','umano',['mano_tesa']));p.forma=1;p.usiSpeciali={u:{},t:{},legato:'m2'};const s=scontro(nemico(3,2,'m1',forte),p,nemico(8,6,'m2',{resistenze:[],immunita:[],vulnerabilita:[]}));colpo(s,'a');assert.equal(perso(s,'m2'),12);colpo(s,'a');assert.equal(perso(s,'m2'),12);
 const l=scontro(eroe(pg('warlock','umano',['mano_tesa'])),nemico(5,2));muta(l);magia(l);assert.equal(l.creature.a.usiSpeciali.legato,'m1');
});
test('Innesto: con le radici non si cammina, i vicini guariscono e i nemici rallentano',()=>{
 const p=eroe(pg('druido','umano',['innesto']),2,2,{hp:50}),s=scontro(p,amico(3,3),nemico(4,2),nemico(9,6,'m2'));s.creature.b.hp=20;p.forma=1;assert.equal(CB.passiDisponibili(s,p),0);SP.inizioTurno(s,p,[],{emetti(){}});
 assert.ok(p.hp>50&&s.creature.b.hp>20);assert.equal(SP.passiInMeno(s.creature.m1),2);assert.equal(SP.passiInMeno(s.creature.m2),0);
});
test('Passo Fasciato: fasciato non prende colpi allontanandosi; sciolto, dopo tre passi, sbalza i nemici accanto',()=>{
 const via=f=>{const p=eroe(pg('monaco','umano',['passo_fasciato']));p.forma=f;const s=scontro(p,nemico(3,2));CB.azione(s,{tipo:'muovi',a:{x:2,y:5}},{rng:()=>.9});return p.hp};assert.equal(via(0),60);assert.ok(via(1)<60);
 const p=eroe(pg('monaco','umano',['passo_fasciato'])),s=scontro(p,nemico(3,2),nemico(3,3,'m2'));p.forma=1;colpo(s);assert.equal(s.creature.m1.x,3,'senza corsa niente');s.creature.a.usiSpeciali={u:{},t:{}};s.creature.a.passi=3;colpo(s);assert.equal(s.creature.m1.x,4);assert.equal(s.creature.m2.x,4);
});
test('Corda Muta: smorzata nasconde a chi è ferito, tesa dà forza a due compagni',()=>{
 const s=scontro(eroe(pg('bardo','umano',['corda_muta'])),nemico(3,2),nemico(3,3,'m2'),amico(2,3),amico(1,2,'c'),amico(1,1,'d')),a=s.creature.a,sv=id=>DN.fontiVantaggio(s.creature[id],a,s.creature[id].attacchi[0],{creature:Object.values(s.creature)}).svantaggio;
 colpo(s);assert.ok(sv('m1'));assert.ok(!sv('m2'));muta(s);assert.ok(!sv('m1'));s.creature.a.usiSpeciali.t={};colpo(s);assert.equal(['b','c','d'].filter(i=>s.creature[i].condizioni.some(x=>x.id==='benedetto')).length,2);
});
test('Debito Breve: chi è ferito resta segnato; riscuotendo si ricompare accanto a lui, con vantaggio una volta sola',()=>{
 const s=scontro(eroe(pg('ladro','umano',['debito_breve'])),nemico(3,2)),a=s.creature.a,m=s.creature.m1,v=()=>DN.fontiVantaggio(a,m,a.attacchi[0],{creature:Object.values(s.creature)}).vantaggio;
 colpo(s);a.x=9;a.y=6;assert.ok(!v());const r=muta(s);assert.ok(Math.max(Math.abs(a.x-m.x),Math.abs(a.y-m.y))===1);assert.ok(r.eventi.some(e=>e.tipo==='teletrasporto'));assert.ok(v());colpo(s);assert.ok(!v());
 const n=scontro(eroe(pg('ladro','umano',['debito_breve'])),nemico(6,2));muta(n);assert.equal(n.creature.a.x,2,'senza debito non si va da nessuna parte');
});
test('Giuramento di Brond: a scudo prende metà del colpo diretto al compagno accanto, una volta per giro',()=>{
 const forte={attacchi:[{id:'x',nome:'x',tipo:'mischia',bonus:50,danno:[0,1,20],tipoDanno:'tagliente',portata:1,gittata:null}]};
 const fai=apri=>{const p=eroe(pg('paladino','umano',['giuramento_brond']),4,2),s=scontro(nemico(3,2,'m1',forte),p,Object.assign(eroe(pg('mago','umano'),3,3),{id:'b',nome:'Bo'}));p.forma=apri;colpo(s,'b');return s};
 const c=fai(0),s=fai(1);assert.equal(perso(c,'b'),20);assert.equal(perso(s,'b'),10);assert.equal(perso(s,'a'),10);colpo(s,'b');assert.equal(perso(s,'b'),30);
});
test('Registro Bruciato: aperto incendia chi sta accanto al bersaglio, compagni compresi, mai chi lancia',()=>{
 const fai=apri=>{const s=scontro(eroe(pg('mago','umano',['registro_bruciato']),2,2),nemico(3,2),nemico(4,2,'m2'),nemico(7,2,'m3'),Object.assign(eroe(pg('ranger','umano'),3,3),{id:'b',nome:'Bo'}));if(apri)muta(s);const r=CB.azione(s,{tipo:'incantesimo',id:'dardo_fuoco',bersaglio:'m1'},{rng:()=>.8});assert.ok(r.ok,r.errore);return s};
 const c=fai(0),s=fai(1);assert.ok(perso(c)>0&&!perso(c,'m2'));assert.equal(perso(s,'m2'),3);assert.equal(perso(s,'b'),3);assert.equal(perso(s,'m3'),0);assert.equal(perso(s,'a'),0);
});
test('Vena Aperta: aperta fa più Sangue e beve Vita una volta per turno, mai l\'ultima',()=>{
 const da=(hp,apri)=>{const s=scontro(eroe(pg('mago','umano',['vena_aperta']),2,2,{hp}),nemico(3,2));if(apri)muta(s);colpo(s);return s};
 const c=da(60),o=da(60,1);assert.equal(c.creature.a.hp,60);assert.equal(o.creature.a.hp,57);assert.ok(perso(o)>perso(c));
 colpo(o);assert.equal(o.creature.a.hp,57);const u=da(3,1);assert.equal(u.creature.a.hp,3);assert.equal(perso(u),perso(da(3)));
});
test('armature: piastre reggono il primo colpo ma pesano; il cuoio borchiato corre ma teme l\'accerchiamento',()=>{
 const c=(cl,arm)=>eroe(pg(cl,'umano',[],{armatura:arm})),nudo=c('guerriero','cotta_maglia'),p=c('guerriero','armatura_piastre'),l=c('ladro','cuoio_borchiato');
 assert.equal(p.vel,nudo.vel-1);assert.equal(SP.iniziativa(p),-2);assert.equal(l.vel,c('ladro','armatura_cuoio').vel+1);
 const forte={attacchi:[{id:'x',nome:'x',tipo:'mischia',bonus:50,danno:[0,1,40],tipoDanno:'tagliente',portata:1,gittata:null}]},s=scontro(nemico(3,2,'m1',forte),p);colpo(s,'a');assert.equal(p.hp,40);colpo(s,'a');assert.equal(p.hp,0);
 assert.equal(SP.caInPiu(l,[l,nemico(3,2)]),0);assert.equal(SP.caInPiu(l,[l,nemico(3,2),nemico(1,2,'m2')]),-1);
 const q=pg('guerriero','umano',['piastre_concilio'],{armatura:'armatura_piastre'});assert.equal(eroe(q).vel,nudo.vel,'sotto un\'armatura con un nome quella comune non conta');
});
test('il mercante vende le armi che cambiano forma dal terzo capitolo, una sola volta per tavolo',()=>{
 C.carica(ctx());const S=C.nuova('T'),p=pg('guerriero','umano');Object.assign(p,{v5e:true,owner:'d0',genere:'m',gilda:'cavatore',zaino:[],lumite:999});C.applica(S,{type:'unisci',pg:p},{dev:'d0'});
 S.c.fase='citta';S.fase='citta';const compra=()=>C.applica(S,{type:'compra5e',pid:'a',k:'speciale:ultima_consegna'},{dev:'d0'});S.pgs.a.lumite=999;
 S.c.cap=1;assert.ok(compra());S.c.cap=2;assert.ok(!compra());assert.equal(S.pgs.a.speciali.arma,'ultima_consegna');assert.ok(S.pgs.a.lumite<999);assert.ok(compra());assert.ok(!C.specialiInVendita(S).includes('ultima_consegna'));
});
test('ogni armatura ha un pregio e un difetto che contano: contro quali colpi, con quanti nemici accanto, con chi',()=>{
 for(const a of Object.values(D5.ARMATURE))if(a.tipo!=='scudo')assert.ok(a.tratto&&a.tratto.pregio&&a.tratto.difetto&&a.tratto.fx.length,a.id);
 const ca=(arm,colpo,...altri)=>{const s=scontro(eroe(pg('guerriero','umano',[],{armatura:arm}),5,5),...altri);const io=Object.values(s.creature).find(c=>c.lato==='pg'&&c.id!=='b');return SP.caInPiu(io,Object.values(s.creature),{tipo:'mischia',tipoDanno:'contundente',...colpo})};
 const uno=nemico(6,5),due=nemico(4,5,'m2'),amico=Object.assign(eroe(pg('ranger','umano'),5,6),{id:'b',nome:'Bo'}),t=(x)=>({tipoDanno:x});
 assert.equal(ca('giubba_scolo',{},uno),1);assert.equal(ca('giubba_scolo',t('perforante'),uno),-1);
 assert.equal(ca('brigantina',t('tagliente'),uno),1);assert.equal(ca('brigantina',{},uno),0);
 assert.equal(ca('giaco_maglia',t('tagliente'),uno),1);assert.equal(ca('giaco_maglia',t('perforante'),uno),-1);assert.equal(ca('giaco_maglia',{},uno),0);
 assert.equal(ca('corazza_scaglie',t('perforante'),uno),1);assert.equal(ca('corazza_strisce',{},uno),1);assert.equal(ca('armatura_cuoio',{tipo:'distanza'},uno),-1);
 assert.equal(ca('corazza_piastre',{},uno),1);assert.equal(ca('corazza_piastre',{},uno,due),-1);
 assert.equal(ca('mezza_piastra',{},uno),0);assert.equal(ca('mezza_piastra',{},uno,amico),1);
});
