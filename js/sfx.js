/* Suoni: file fatti con earshot o con scripts/suoni/genera.py (js/suoni.js → sfx/), con ripiego sintetizzato se un file manca.
   Su iPhone l'audio web tace con l'interruttore silenzioso: chiediamo la sessione "playback" (iOS 17+). */
(function(root){
const MAP=root.SQ_SUONI||{};
let ctx=null,master=null,on=true,buf={},carica={},bed=null;
try{on=localStorage.getItem('sq_audio')!=='0'}catch(e){}
/* due volumi separati, 0-100, ricordati su questo telefono: effetti (dadi, colpi, carte) e ambiente (il fondo di ogni luogo) */
const LIV={effetti:100,ambiente:100};
try{Object.assign(LIV,JSON.parse(localStorage.getItem('sq_volumi')||'{}'))}catch(e){}
for(const k of['effetti','ambiente'])LIV[k]=Math.max(0,Math.min(100,Number.isFinite(+LIV[k])?+LIV[k]:100));
let bus={},fondo=null;
/* al tavolo suona un altro telefono: qui restano solo i suoni di chi tocca e l'avviso del proprio turno */
let zitto=false;
const MIEI=new Set(['tocca','gettone','carta_posa','carta_scivola','pagina','errore','pronto','visione']);
/* dopo questi il fondo si abbassa per un attimo: secondi */
const VUOTO={critico:.8,a_terra:1.6};let coperti=0;
function avvia(){
 if(ctx&&ctx.state==='closed')ctx=null;
 if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.55;master.connect(ctx.destination);
  for(const k in LIV){bus[k]=ctx.createGain();bus[k].gain.value=LIV[k]/100;bus[k].connect(master)}
  fondo=ctx.createGain();fondo.gain.value=1;fondo.connect(bus.ambiente)}catch(e){return null}
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{const b=ctx.createBuffer(1,1,22050),s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);s.start(0)}catch(e){}
  precarica()}
 if(ctx.state!=='running')riprendi();
 return ctx;
}
/* Telefono bloccato o app in secondo piano: il fondo si ferma. Al ritorno riparte da solo; se il telefono non vuole
   (iPhone dopo una chiamata lascia l'audio «interrupted»), al tocco dopo si butta via il motore audio e se ne fa uno nuovo. */
let bloccato=false;
function riprendi(){const c=ctx;if(!c||!c.resume)return;let p;try{p=c.resume()}catch(e){}
 Promise.resolve(p).catch(()=>{}).then(()=>{if(ctx===c)bloccato=c.state!=='running'});
 setTimeout(()=>{if(ctx===c&&c.state!=='running'&&!nascosto())bloccato=true},700)}
const nascosto=()=>typeof document!=='undefined'&&document.visibilityState==='hidden';
function rifai(){const k=bed&&bed.key,c=ctx;bed=null;ctx=null;bloccato=false;carica={};try{c.close()}catch(e){}
 if(avvia()&&k)ambiente(k)}
function visibile(){if(!ctx||!on)return;if(nascosto()){try{ctx.suspend()}catch(e){}}else riprendi()}
if(typeof document!=='undefined'&&document.addEventListener){document.addEventListener('visibilitychange',visibile);root.addEventListener?.('pageshow',visibile);root.addEventListener?.('focus',visibile)}
const file=n=>{const v=MAP[n];return Array.isArray(v)?v[Math.floor(Math.random()*v.length)]:v};
function prendi(url){
 if(buf[url])return Promise.resolve(buf[url]);
 if(!carica[url])carica[url]=fetch(url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,ko)=>ctx.decodeAudioData(a,ok,ko))).then(b=>buf[url]=b).catch(()=>null);
 return carica[url];
}
function precarica(){Object.entries(MAP).forEach(([k,v])=>{if(k.startsWith('_')||(MAP._beds||[]).includes(k)||k.startsWith('amb'))return;(Array.isArray(v)?v:[v]).forEach(u=>prendi(u))})}
function suona(b,vol=1,quando=0,rate=1){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g).connect(bus.effetti);s.start(ctx.currentTime+quando);return s}
/* ripieghi sintetizzati */
function rumore(dur,f0,f1,vol=.3,t0=0,q=1){const t=ctx.currentTime+t0,n=ctx.createBuffer(1,ctx.sampleRate*dur,ctx.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const s=ctx.createBufferSource();s.buffer=n;const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
 const g=ctx.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(g).connect(bus.effetti);s.start(t);s.stop(t+dur)}
function tono(fr,dur,type='sine',vol=.2,t0=0,glide){const t=ctx.currentTime+t0,o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(fr,t);if(glide)o.frequency.exponentialRampToValueAtTime(glide,t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(bus.effetti);o.start(t);o.stop(t+dur)}
const SINT={
 carta_gira:()=>rumore(.22,700,4200,.22,0,.7),carta_scivola:()=>rumore(.3,500,1800,.15,0,.6),carta_posa:()=>rumore(.08,900,300,.3,0,1.2),gettone:()=>{tono(900,.08,'triangle',.18);rumore(.05,3000,1500,.12)},
 tocca:()=>rumore(.04,2500,1500,.15,0,2),pronto:()=>{rumore(.06,600,200,.4,0,3);rumore(.06,600,200,.4,.16,3)},errore:()=>rumore(.12,400,120,.35,0,3),pagina:()=>rumore(.4,900,3500,.15,0,.5),
 dado_lancio:()=>{for(let i=0;i<7;i++)rumore(.05,2500-i*200,1500,.25-i*.02,i*.07+Math.random()*.02,4)},dado_ferma:()=>tono(240,.12,'triangle',.18),
 colpo_lama:()=>{rumore(.12,3000,600,.35,0,1.5);tono(140,.18,'sine',.3,0,50)},colpo_duro:()=>{tono(110,.25,'sine',.5,0,40);rumore(.12,900,200,.35)},mancato:()=>rumore(.18,1800,600,.18,0,2),scudo:()=>{tono(880,.4,'square',.06);tono(1320,.3,'square',.04)},
 ringhio:()=>tono(70,.8,'sawtooth',.12,0,55),caduta:()=>{tono(60,.4,'sine',.5,0,30);rumore(.3,400,100,.3)},urlo:()=>tono(220,.25,'sawtooth',.08,0,160),cura:()=>rumore(.5,1200,800,.1,0,3),magia:()=>[110,164,220].forEach((f,i)=>tono(f,1,'sine',.08,i*.05)),fuga:()=>{for(let i=0;i<5;i++)rumore(.05,900,400,.3,i*.13,3)},
 lumite:()=>[1568,2093,2637].forEach((f,i)=>tono(f,.25,'sine',.06,i*.06)),oggetto:()=>rumore(.25,600,1500,.15,0,1),livello:()=>[196,247,294].forEach((f,i)=>tono(f,.6,'triangle',.12,i*.12)),
 vittoria:()=>[147,196,233].forEach((f,i)=>tono(f,.9,'sawtooth',.06,i*.14)),sconfitta:()=>[147,131,110,98].forEach((f,i)=>tono(f,.8,'triangle',.12,i*.2)),morte:()=>tono(98,3,'sine',.25,0,92),
 eco:()=>{[110,116.5,164.8].forEach((f,i)=>tono(f,1.6,'sawtooth',.04,i*.05,f*.98));rumore(1.4,300,1200,.06,0,8)},corda:()=>rumore(.6,300,500,.12,0,12),campana:()=>[220,440,659].forEach(f=>tono(f,2.4,'sine',.06))
};
function play(n,vol=1,quando=0){
 if(!on||!LIV.effetti||(zitto&&!MIEI.has(n)))return;if(!avvia())return;
 /* il critico è un colpo secco e poi niente: gli altri suoni del colpo tacciono */
 if(n==='critico')coperti=Date.now()+500;else if(Date.now()<coperti&&/^(colpo_|urlo)/.test(n))return;
 if(VUOTO[n])abbassa(VUOTO[n]);
 const u=file(n);
 if(u&&buf[u])return suona(buf[u],vol,quando,.96+Math.random()*.08);
 if(u)prendi(u);
 setTimeout(()=>SINT[n]?.(),quando*1000);
}
function abbassa(sec){const g=fondo&&fondo.gain;if(!g)return;const t=ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(.15,t+.06);g.setValueAtTime(.15,t+sec);g.linearRampToValueAtTime(1,t+sec+1.2)}
/* Strati profondi (6-11), se il file non arriva: bordone sintetico. Più si scende, più è basso, stonato e vuoto. */
function drone(n,mio){
 const k=(n-6)/5,g=ctx.createGain(),f=ctx.createBiquadFilter(),os=[];
 f.type='lowpass';f.frequency.value=520-380*k;f.Q.value=2+6*k;g.gain.value=0;
 [[55-22*k,0],[55.7-22*k,-9-14*k],[82.4-30*k,7+10*k]].forEach(([fr,det],i)=>{const o=ctx.createOscillator();o.type=i?'sawtooth':'sine';o.frequency.value=fr;o.detune.value=det;const og=ctx.createGain();og.gain.value=i?.05:.16;o.connect(og).connect(f);o.start();os.push(o)});
 const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=.07+.05*k;lg.gain.value=90;l.connect(lg).connect(f.frequency);l.start();os.push(l);
 const len=ctx.sampleRate*4,nb=ctx.createBuffer(1,len,ctx.sampleRate),d=nb.getChannelData(0);let y=0;for(let i=0;i<len;i++){y=y*.985+(Math.random()-.5)*.06;d[i]=y}
 const ns=ctx.createBufferSource();ns.buffer=nb;ns.loop=true;const nf=ctx.createBiquadFilter();nf.type='bandpass';nf.frequency.value=200+700*(1-k);nf.Q.value=.8;const ng=ctx.createGain();ng.gain.value=.5;ns.connect(nf).connect(ng).connect(g);ns.start();
 f.connect(g);g.connect(fondo);g.gain.linearRampToValueAtTime(.3-.1*k,ctx.currentTime+4);
 mio.g=g;mio.s={stop(){os.forEach(o=>{try{o.stop()}catch(e){}});try{ns.stop()}catch(e){}}};
}
/* un fondo decodificato pesa 5-14 MB in memoria: si tengono quello che suona e i due degli scontri */
function sgombra(u){for(const k of MAP._beds||[]){const v=MAP[k];if(v!==u&&!k.startsWith('scontro')){delete buf[v];delete carica[v]}}}
/* letti d'ambiente in loop, con dissolvenza */
function ambiente(key){
 if(!on||!key||zitto||!LIV.ambiente){ferma();return}if(bed&&bed.key===key)return;if(!ctx)return;avvia();
 const u=file(key);ferma();const mio={key};
 const dn=/^amb_(\d+)$/.exec(key);
 if(!u&&dn&&+dn[1]>=6){bed=mio;drone(+dn[1],mio);return}
 if(!u)return;bed=mio;
 prendi(u).then(b=>{if(bed!==mio)return;if(!b){delete carica[u];if(dn&&+dn[1]>=6)drone(+dn[1],mio);return}sgombra(u);const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g).connect(fondo);
  /* i cicli nuovi hanno 0,1 s in più per parte: si ripete il pezzo in mezzo e l'attacco non si sente */
  const giro=MAP._giri?.[key];if(giro){s.loopStart=.1;s.loopEnd=.1+giro}s.start();g.gain.linearRampToValueAtTime(.35,ctx.currentTime+3);mio.s=s;mio.g=g});
}
function ferma(){if(!bed||!ctx)return;const b=bed;bed=null;if(b.g){const t=ctx.currentTime;b.g.gain.cancelScheduledValues(t);b.g.gain.setValueAtTime(b.g.gain.value,t);b.g.gain.linearRampToValueAtTime(0,t+1.5);setTimeout(()=>{try{b.s.stop()}catch(e){}},1700)}}
root.SQ_SFX={
 get on(){return on},set on(v){on=v;if(!v)ferma();else avvia();try{localStorage.setItem('sq_audio',v?'1':'0')}catch(e){}},
 sblocca:()=>{if(!on)return;if(ctx&&bloccato)rifai();else avvia()},
 volume:k=>LIV[k],
 volumi(k,v){if(!(k in LIV))return;LIV[k]=Math.max(0,Math.min(100,Math.round(+v)||0));if(bus[k]&&ctx)bus[k].gain.setTargetAtTime?bus[k].gain.setTargetAtTime(LIV[k]/100,ctx.currentTime,.03):bus[k].gain.value=LIV[k]/100;try{localStorage.setItem('sq_volumi',JSON.stringify(LIV))}catch(e){}},
 get zitto(){return zitto},set zitto(v){zitto=!!v;if(zitto)ferma()},play,ambiente,ferma,
 /* una nota pulita: i segni della cassa (js/luogo.js) */
 nota(f){if(on&&LIV.effetti&&avvia()){tono(f,1.5,'sine',.16);tono(f*2.01,1,'sine',.035)}},
 dado:()=>{play('dado_lancio');play('dado_ferma',1,.9)},carta:()=>play('carta_gira'),colpo:()=>play('colpo_lama'),manca:()=>play('mancato'),vittoria:()=>play('vittoria'),sconfitta:()=>play('sconfitta'),eco:()=>play('eco'),turno:()=>play('pronto',.7),strato:()=>{play('pagina');play('corda',.8,.3)}
};
})(this);
