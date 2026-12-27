/* Volumi separati, un telefono solo che suona, ripresa dopo il blocco (js/sfx.js). */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const testo=fs.readFileSync(path.join(__dirname,'../js/sfx.js'),'utf8');
const giro=()=>new Promise(r=>setImmediate(r));
function finto({ostinato}={}){
 const nati=[],asc={},mem={};
 const par=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){}});
 class AC{constructor(){this.state='running';this.currentTime=0;this.sampleRate=100;this.destination={};this.suonati=[];nati.push(this)}
  nodo(){const c=this,n={gain:par(),frequency:par(),detune:par(),Q:par(),playbackRate:par(),connect(x){n.verso=x;return x},start(){c.suonati.push(n)},stop(){}};return n}
  createGain(){return this.nodo()}createBufferSource(){return this.nodo()}createOscillator(){return this.nodo()}createBiquadFilter(){return this.nodo()}
  createBuffer(a,l){return{getChannelData:()=>new Float32Array(l)}}decodeAudioData(a,ok){ok({})}
  resume(){if(!ostinato||nati.length>1)this.state='running';return Promise.resolve()}suspend(){this.state='suspended'}close(){this.state='closed'}}
 const document={visibilityState:'visible',addEventListener:(k,f)=>{asc[k]=f}};
 const g={AudioContext:AC,document,navigator:{},localStorage:{getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v)}},SQ_SUONI:{amb_1:'a.mp3',dado_lancio:'d.mp3',tocca:'t.mp3'},
  fetch:()=>Promise.resolve({ok:true,arrayBuffer:()=>({})}),setTimeout:(f)=>0,clearTimeout(){},setImmediate,Promise,Math,console,addEventListener(){}};
 g.window=g;vm.createContext(g);vm.runInContext(testo,g);return{g,S:g.SQ_SFX,nati,asc,mem,document};
}
const pronto=async f=>{f.S.sblocca();for(let k=0;k<8;k++)await giro();f.nati[0].suonati.length=0};
test('effetti e ambiente hanno due volumi, ricordati sul telefono',async()=>{
 const f=finto();await pronto(f);f.S.volumi('ambiente',30);assert.equal(f.S.volume('ambiente'),30);assert.equal(f.S.volume('effetti'),100);assert.equal(JSON.parse(f.mem.sq_volumi).ambiente,30);
 f.S.ambiente('amb_1');await giro();await giro();assert.equal(f.nati[0].suonati.length,1);
 f.S.volumi('effetti',0);f.S.play('dado_lancio');assert.equal(f.nati[0].suonati.length,1,'a zero non suona');f.S.volumi('effetti',250);assert.equal(f.S.volume('effetti'),100);
});
test('se suona un altro telefono, qui restano solo i propri tocchi',async()=>{
 const f=finto();await pronto(f);f.S.zitto=true;f.S.play('dado_lancio');f.S.ambiente('amb_1');await giro();await giro();assert.equal(f.nati[0].suonati.length,0);
 f.S.play('tocca');assert.equal(f.nati[0].suonati.length,1);f.S.zitto=false;f.S.play('dado_lancio');assert.equal(f.nati[0].suonati.length,2);
});
test('telefono bloccato: il fondo si ferma e riparte quando si torna',async()=>{
 const f=finto();await pronto(f);f.document.visibilityState='hidden';f.asc.visibilitychange();assert.equal(f.nati[0].state,'suspended');
 f.document.visibilityState='visible';f.asc.visibilitychange();assert.equal(f.nati[0].state,'running');assert.equal(f.nati.length,1);
});
test('se l\'audio resta bloccato, al tocco dopo si riparte con un motore nuovo e lo stesso fondo',async()=>{
 const f=finto({ostinato:true});await pronto(f);f.S.ambiente('amb_1');await giro();await giro();f.nati[0].state='interrupted';f.asc.visibilitychange();await giro();await giro();
 f.S.sblocca();for(let k=0;k<8;k++)await giro();assert.equal(f.nati.length,2);assert.equal(f.nati[0].state,'closed');assert.ok(f.nati[1].suonati.some(n=>n.loop),'il fondo riparte');
});
test('il tavolo ricorda quale telefono suona, e chiunque può rimettere tutti',()=>{
 globalThis.SQ_DATA=require('../js/data.js');const C=require('../js/campagna.js');C.carica({});const S=C.nuova('Suoni');
 C.applica(S,{type:'altoparlante',on:true},{dev:'d1'});assert.equal(S.altoparlante,'d1');C.applica(S,{type:'altoparlante',on:false},{dev:'d2'});assert.equal(S.altoparlante,null);
});

/* ---------- i 21 suoni del 24 dicembre ---------- */
const mappa=()=>{const g={};vm.createContext(g);vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/suoni.js'),'utf8'),g);return g.SQ_SUONI};
test('ogni suono in elenco ha il suo file, e i 21 nuovi ci sono',()=>{
 const M=mappa();for(const [k,v] of Object.entries(M)){if(k.startsWith('_'))continue;for(const f of [].concat(v))assert.ok(fs.existsSync(path.join(__dirname,'..',f)),f)}
 for(const k of ['scontro','scontro_capo','amb_6','amb_7','amb_8','amb_9','amb_10','amb_11','annuncio','critico','a_terra','ts_morte','punto_debole','obiettivo','visione','segreto','nebbia','rumore','corrente','lanterna','scala'])assert.ok(M[k],k);
});
test('i cicli nuovi si ripetono dentro il margine, non da capo a fondo',async()=>{
 const f=finto();f.g.SQ_SUONI.amb_9='n.mp3';f.g.SQ_SUONI._giri={amb_9:28};await pronto(f);f.S.ambiente('amb_9');await giro();await giro();
 const s=f.nati[0].suonati[0];assert.equal(s.loop,true);assert.equal(s.loopStart,.1);assert.equal(s.loopEnd,28.1);
});
test('strato profondo senza file: resta il bordone fatto dal telefono',async()=>{
 const f=finto();f.g.SQ_SUONI.amb_9='n.mp3';await pronto(f);f.g.fetch=()=>Promise.resolve({ok:false});f.S.ambiente('amb_9');for(let k=0;k<6;k++)await giro();
 assert.ok(f.nati[0].suonati.length>3);
});
test('il critico copre gli altri suoni del colpo; la visione si sente anche se suona un altro telefono',async()=>{
 const f=finto();Object.assign(f.g.SQ_SUONI,{critico:'c.mp3',colpo_lama:'l.mp3',visione:'v.mp3'});await pronto(f);
 f.S.play('critico');f.S.play('colpo_lama');assert.equal(f.nati[0].suonati.length,1);f.S.play('dado_lancio');assert.equal(f.nati[0].suonati.length,2);
 f.S.zitto=true;f.S.play('critico');f.S.play('visione');assert.equal(f.nati[0].suonati.length,3);
});
test('gli eventi dello scontro diventano suoni, dopo il dado che li ha causati',()=>{
 const DM=require('../js/scontro5e-demo.js'),d={log:[],scontro:{regola:'nebbia',creature:{a:{lato:'pg'},m:{lato:'mostro'}}}};
 const senti=e=>{const da=d.eventi?.length||0;DM.aggiungiLog(d,[].concat(e));return d.eventi.slice(da).filter(x=>x.tipo==='suono')};
 assert.equal(senti({tipo:'tratto',id:'m',parola:'si prepara'})[0].suono,'annuncio');
 assert.equal(senti({tipo:'cade',id:'m'}).length,0);assert.equal(senti({tipo:'nascondi',id:'a',riuscito:false}).length,0);
 assert.equal(senti({tipo:'nascondi',id:'a',riuscito:true})[0].suono,'nebbia');assert.equal(senti({tipo:'ts_morte',id:'a'})[0].suono,'ts_morte');
 assert.equal(senti({tipo:'corrente'})[0].suono,'corrente');assert.equal(senti({tipo:'tratto',id:'a',parola:'ti sentono'})[0].suono,'rumore');assert.equal(senti({tipo:'tratto',id:'a',parola:'lanterna'})[0].suono,'lanterna');
 assert.equal(senti({tipo:'fine',esito:'vittoria'}).length,0);assert.equal(senti({tipo:'fine',esito:'vittoria',obiettivo:true})[0].suono,'obiettivo');
 const x=senti([{tipo:'attacco',da:'m',a:'a',colpito:true,inflitti:9,tiro:{d:20}},{tipo:'cade',id:'a'}])[0];assert.equal(x.suono,'a_terra');assert.equal(d.eventi.find(e=>e.id===x.dopo).tipo,'colpo');
});

/* ---------- musica (27 dic) ---------- */
const conMusica=async()=>{const f=finto(),attese=[];f.g.setTimeout=(fn,ms)=>{attese.push({fn,ms});return attese.length};f.g.clearTimeout=i=>{if(attese[i-1])attese[i-1].fn=()=>{}};
 Object.assign(f.g.SQ_SUONI,{mus_alto:'a1.mp3',mus_mezzo:'m.mp3',mus_fine:'f.mp3'});await pronto(f);attese.length=0;
 return{...f,attese,passa:async()=>{const v=attese.splice(0);v.forEach(x=>x.fn());for(let k=0;k<6;k++)await giro();return v.map(x=>x.ms)}}};
test('un brano suona una volta sola, poi c\'è silenzio per almeno due minuti',async()=>{
 const f=await conMusica(),c=f.nati[0];f.S.musica('mus_alto');f.S.musica('mus_alto');await f.passa();assert.equal(c.suonati.length,1,'due schermate uguali non fanno due brani');assert.ok(!c.suonati[0].loop);
 f.S.musica('mus_alto');await f.passa();assert.equal(c.suonati.length,1);
 c.suonati[0].onended();assert.ok(f.attese[0].ms>=120000);await f.passa();assert.equal(c.suonati.length,2);
});
test('nello scontro la musica tace e dopo non riparte subito; il finale non si ripete',async()=>{
 const f=await conMusica(),c=f.nati[0];f.S.musica('mus_alto');await f.passa();f.S.musica('');await f.passa();f.S.musica('mus_alto');assert.ok(f.attese.at(-1).ms>100000);
 f.S.musica('mus_fine');f.attese.splice(0,f.attese.length-1);await f.passa();const n=c.suonati.length;c.suonati.at(-1).onended();assert.equal(f.attese.length,0);assert.equal(n,2);
});
test('finché nessuno tocca il volume la musica viene da un telefono solo, chi ospita',async()=>{
 const f=await conMusica();f.S.musicaBase=0;f.S.musica('mus_alto');await f.passa();assert.equal(f.nati[0].suonati.length,0);assert.equal(f.S.volume('musica'),0);
 f.S.volumi('musica',40);f.S.musicaBase=70;assert.equal(f.S.volume('musica'),40);f.S.musicaBase=0;f.S.musica('mus_alto');await f.passa();assert.equal(f.nati[0].suonati.length,1);
 f.S.zitto=true;f.S.musica('mus_mezzo');await f.passa();assert.equal(f.nati[0].suonati.length,1);
});
