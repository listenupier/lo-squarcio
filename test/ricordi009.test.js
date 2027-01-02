const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
globalThis.SQ_DATA=require('../js/data.js');
const SQ=require('../js/rules.js'),C=require('../js/campagna.js'),R5=require('../js/dnd5e/rules5e.js'),CB=require('../js/dnd5e/combat5e.js');
const NV=require('../js/dnd5e/nemici-v2.js'),V2=require('../js/content/campagna_v2.js'),B=require('../js/content/bivi_v2.js'),L5=require('../js/scontro5e-live.js');
const ctx={};vm.createContext(ctx);for(const f of['vault_v2_storia','png','varie'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/content/'+f+'.js'),'utf8'),ctx);
const A=V2.adatta(ctx.SQ_VAULT_V2,NV);ctx.SQ_STORIA1={capitoli:A.capitoli,scene:A.scene};ctx.SQ_STORIA2={capitoli:[],scene:[],finali:A.finali};ctx.SQ_STORIA3={capitoli:[],scene:[]};C.carica(ctx);
const di=id=>A.scene.find(s=>s.id===id);
function tavolo(n=2){const S=C.nuova('Bivi');['muro','scintilla','corda','ombra','segnato'].slice(0,n).forEach((a,i)=>{const p=R5.creaDaArchetipo(a,{id:'p'+i,owner:'d'+i,nome:'P'+i});p.v5e=true;p.genere='m';p.gilda='cavatore';p.lumite=20;p.zaino=p.zaino||[];C.applica(S,{type:'unisci',pg:p},{dev:'d'+i})});return S}
const vota=(S,i)=>Object.values(S.pgs).forEach(p=>C.applica(S,{type:'voto',pid:p.id,v:i},{dev:p.owner}));
const inScena=(S,id,cap)=>{S.c.cap=cap;S.c.fase='scena';S.c.scena=id;S.c.esito=null;S.fase='mappa'};
const CA=require('../js/campo5e'),M=require('../js/dnd5e/mercato5e'),D=require('../js/dnd5e/data5e'),SP=require('../js/dnd5e/armi-speciali5e'),CR=require('../js/dnd5e/creatura5e');
const copia=s=>JSON.parse(JSON.stringify(s));
const notte=(S,id,i=0,cap=S.c.cap)=>C.applica(S,{type:'notte',id,cap,pid:'p'+i},{dev:'d'+i});
for(const n of [1,3,5])for(const v of [1,2])test('Haldrim, '+n+' giocatori, ramo '+v+', salvataggio e rientro',()=>{
 let S=tavolo(n);assert.equal(S.membri.length,n);inScena(S,'c01_cassa',0);
 for(let i=0;i<Math.max(n-1,1);i++)C.applica(S,{type:'voto',pid:'p'+i,da:S.c.scena,v},{dev:'d'+i});
 S=copia(S);
 if(n>1){assert(!S.c.esito);S.assenti={['p'+(n-1)]:Date.now()};C.applica(S,{type:'tick'},{dev:'host'});S.assenti={}}
 assert(S.c.esito);const pre=copia(S.c.esito);
 assert.equal(C.applica(S,{type:'avanti',pid:'p0',da:'c01_scale'},{dev:'d0'}),'nulla');assert.deepEqual(S.c.esito,pre);
 const id=v===1?'impronta':'scheggia';S.c.cap=1;S.c.fase='citta';S.c.scena=null;S.c.esito=null;S.fase='citta';
 assert(notte(S,id,0,0));assert(notte(S,v===1?'scheggia':'impronta'));assert(!notte(S,id,n-1));S=copia(S);
 assert(notte(S,id));assert.equal(CA.memoria(S).length,1);S.c.cap++;assert(notte(S,id));
 assert.equal(S.pgs['p'+(n-1)].zaino.at(-1),v===1?'sigillo_cera':'impacco_scolo');
});
for(const [id,segno,cap] of [['ciotola','c09_ferita_curata',9],['respiro','c12_conchiglia_presa',12],['pane','c13_testimone_liberato',13],['voce','c13_testimone_ascoltato',13],['incisione','c18_iscrizione_letta',18],['posto','c21_nome_tenuto',21]]){
 test('Ricordo '+id+' dipende dal segno e dalla sosta',()=>{
 const s=tavolo();s.c.cap=cap;assert(notte(s,id));s.c.segni[segno]=1;s.c.cap--;assert(notte(s,id));s.c.cap++;
 if(id==='posto'){delete s.c.segni[segno];Object.assign(s.c.segni,{c21_ilwen_salvata:1,c21_nome_bruciato:1});assert(notte(s,id));delete s.c.segni.c21_nome_bruciato;/* partita vecchia: era uscita viva */assert(CA.elenco(s,s.pgs.p0).voci.some(x=>x.id===id));delete s.c.segni.c21_ilwen_salvata;Object.assign(s.c.segni,{c21_nome_bruciato:1,c21_nome_tenuto:1})}
 assert(CA.elenco(s,s.pgs.p0).voci.some(x=>x.id===id));assert(!notte(s,id));assert(notte(s,id,1));assert(!notte(s,'guardia',1));
 assert.equal(s.pgs.p0.lumite,20);assert(!CA.SCELTE[id]);assert.equal(CA.memoria(copia(s)).length,1)
 }) }
test('Congedato non decide la scena',()=>{const s=tavolo();s.membri.pop();inScena(s,'c01_cassa',0);assert(C.applica(s,{type:'voto',pid:'p1',v:2},{dev:'d1'}));assert.deepEqual(s.c.voti,{})});
for(const [id,costo,tipo,tipoDanno,debole] of [['farsetto_argano',24,'distanza','perforante','tagliente'],['maglia_fonditore',78,'mischia','contundente','perforante'],['guscio_pozzo',205,'mischia','perforante',null]]){
 test('Mercato e combattimento '+id,()=>{
 for(const campo of [true,false]){
 const p=tavolo().pgs.p0,k='armatura:'+id;p.lumite=Math.round(costo*(campo?1.5:1))-1;assert(M.compra(p,k,{campo}));p.lumite++;assert.equal(M.compra(p,k,{campo}),null);assert.equal(p.lumite,0);
 const c=CR.daPg(copia(p),{x:2,y:2});assert.equal(SP.caInPiu(c,[c],{tipo,tipoDanno}),1);
 if(debole)assert.equal(SP.caInPiu(c,[c],{tipo:'mischia',tipoDanno:debole}),-1);else assert.equal(SP.iniziativa(c),-2)
 }})}
test('Ferite e traumi alla ripartenza di tutti i capitoli',()=>{
 for(let cap=0;cap<24;cap++){const s=tavolo(3);s.c.cap=cap;s.pgs.p0.ferite=['mano','tremito'];s.pgs.p1.stato='recuperato';s.pgs.p1.hp=0;
 C.iniziaCapitolo(s);assert.deepEqual(s.pgs.p0.ferite,[]);assert.equal(s.pgs.p1.stato,'ok');assert(s.pgs.p1.hp>0)}
});
test('Le tre difese hanno un modello su tutti i corpi creati',async()=>{
 const P=require('../js/persona3d'),R=require('../js/ricetta3d');await P.pronto3d();
 for(const [armatura,segno] of [['farsetto_argano','conciato'],['maglia_fonditore','petto'],['guscio_pozzo','piastre_busto']])
 for(const razza of Object.keys(R.RAZZE))for(const genere of 'mf')for(const classe of Object.keys(R.CLASSI)){
 const x={armatura,razza,genere,classe,veste:0};assert(P.veste(x,R.ricetta(x),1).pezzi.some(p=>p.nome===segno),JSON.stringify(x))}
})
