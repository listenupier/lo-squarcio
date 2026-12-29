const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
globalThis.SQ_DATA=require('../js/data.js');
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),D5=require('../js/dnd5e/data5e.js'),V2=require('../js/content/campagna_v2.js'),NV=require('../js/dnd5e/nemici-v2.js'),AIGM=require('../js/ai-gm.js');
const ctx={};vm.createContext(ctx);for(const f of ['vault_v2_storia','png','varie'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/content/'+f+'.js'),'utf8'),ctx);
const A=V2.adatta(ctx.SQ_VAULT_V2,NV);ctx.SQ_STORIA1={capitoli:A.capitoli,scene:A.scene};ctx.SQ_STORIA2={capitoli:[],scene:[],finali:A.finali};ctx.SQ_STORIA3={capitoli:[],scene:[]};C.carica(ctx);
const scena={titolo:'La sala',testo:'Una sala.',scelte:[{t:'Accettate'},{t:'Uscite'}]};
function tavolo(){const S=C.nuova('P');const p=R5.creaDaArchetipo('muro',{id:'p0',owner:'d',nome:'B'});Object.assign(p,{v5e:true,genere:'m',gilda:'cavatore',lumite:20,zaino:[]});const app=a=>C.applica(S,{pid:'p0',...a},{dev:'d'});app({type:'unisci',pg:p});app({type:'pronto'});S.combat5e=null;S.c.dopo=null;S.c.ritorno=null;S.c.fase='scena';S.c.scena='c01_sala';return {S,app}}

test('il Regista offline capisce il verbo e chiede la prova giusta, senza ripetere la scena',()=>{
 for(const [t,ab] of [['Cerco impronte vicino alla corda','Sopravvivenza'],['Ascolto alla porta','Percezione'],['Forzo la porta','Atletica'],['Minaccio il mercante','Intimidire'],['Esamino il foglio','Indagare']]){
  const r=AIGM.fallbackAzione({azioneGiocatore:t,scenaAncora:scena});
  assert.equal(r.richiesta_tiro.abilita,ab,t);assert.ok(!r.narrazione.includes('Una sala'));assert.ok(r.esiti.ok&&r.esiti.ko);assert.deepEqual(r.scelte_rapide,['Accettate','Uscite']);
 }
 assert.equal(AIGM.fallbackAzione({azioneGiocatore:'Ballo',scenaAncora:scena}).richiesta_tiro,null);
});
test('ogni prova del Regista usa un\'abilità che esiste',()=>{
 const nomi=Object.values(D5.ABILITA).map(a=>a.nome);
 for(const t of ['seguo','ascolto','scassino','nascondo','spacco','salto','minaccio','mento','convinco','curo','prego','rune','cerco'])assert.ok(nomi.includes(AIGM.fallbackAzione({azioneGiocatore:t,scenaAncora:scena}).richiesta_tiro?.abilita),t);
});
test('il personaggio offline non ripete sempre la stessa battuta',()=>{
 const personaggio={nome:'Caldrith',battute:['Uno.','Due.','Il denaro parla.']};
 assert.equal(AIGM.fallbackDialogo({personaggio,testoGiocatore:'Quanto denaro offri?'}).battuta,'Il denaro parla.');
 assert.equal(AIGM.fallbackDialogo({personaggio,testoGiocatore:'?',memo:{scambi:[{testo:'Uno.'},{testo:'Il denaro parla.'}]}}).battuta,'Due.');
});
test('un\'idea riuscita vale +2 alla prossima prova della scena, una volta sola',()=>{
 const {S}=tavolo(),rng=SQ.rng;SQ.rng=()=>.99;const tiro=()=>({canale:'azione',richiesta_tiro:{abilita:'Atletica',stat:'FOR',cd:10}});
 assert.equal(C.spunto(S),0);const r=tiro();C.applicaIA(S,r);assert.equal(r.esito_tiro.ok,true);assert.equal(C.spunto(S),2);
 S.c.spunto=null;C.applicaIA(S,tiro());assert.equal(C.spunto(S),0);SQ.rng=rng;
});
test('la probabilità mostrata è quella vera del dado',()=>{
 const {S}=tavolo();let o;for(const sc of Object.values(C.SCENE)){o=(sc.scelte||[]).findIndex(x=>x.prova);if(o>=0){S.c.scena=sc.id;S.c.fase='scena';o={...sc.scelte[o],i:o};break}}
 const q=C.probabilita(S,o,'p0');assert.ok(q>=5&&q<=95);
 let ok=0;const N=4000;for(let i=0;i<N;i++){const T=structuredClone(S);T.c.voti={p0:o.i};T.c.votoT=1;C.applica(T,{type:'tick'},{dev:'host'});if(T.c.esito.ok)ok++}
 assert.ok(Math.abs(ok/N*100-q)<4,`${ok/N*100} contro ${q}`);
});

test('il Regista legge il verbo detto per primo e non pezzi di parola',()=>{
 const ab=t=>{const r=AIGM.fallbackAzione({azioneGiocatore:t,scenaAncora:scena}).richiesta_tiro;return r&&r.abilita};
 const attese={'Osservo le mani di Caldrith Venn: nasconde qualcosa?':'Intuizione','Lo guardo in faccia, mente?':'Intuizione','Cerco di capire se è sincera':'Intuizione',
  'Mi nascondo dietro la colonna':'Furtività','Ascolto in silenzio':'Percezione','Guardo le mani del cadavere':'Medicina','Cerco un posto dove nascondermi':'Furtività',
  'Leggo le rune':'Arcano','Un momento, aspetto':null,'Sforzo gli occhi e osservo la porta':'Indagare','Osservo la stanza attentamente':'Indagare','Parlo col mercante e gli chiedo se mente':'Persuasione'};
 for(const t in attese)assert.equal(ab(t),attese[t],t);
});
