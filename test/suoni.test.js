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
  fetch:()=>Promise.resolve({ok:true,arrayBuffer:()=>({})}),setTimeout:(f)=>0,setImmediate,Promise,Math,console,addEventListener(){}};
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
