/* Lo Squarcio — effetti sonori sintetizzati (WebAudio), nessun file audio */
(function(root){
let ctx=null,on=true;try{on=localStorage.getItem('sq_audio')!=='0'}catch(e){}
const ac=()=>{if(!ctx){try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}if(ctx.state==='suspended')ctx.resume();return ctx};
function rumore(dur,f0,f1,vol=.3,t0=0,q=1){const c=ac();if(!c)return;const t=c.currentTime+t0,n=c.createBuffer(1,c.sampleRate*dur,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const s=c.createBufferSource();s.buffer=n;const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
 const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(g).connect(c.destination);s.start(t);s.stop(t+dur)}
function tono(freq,dur,type='sine',vol=.2,t0=0,glide){const c=ac();if(!c)return;const t=c.currentTime+t0,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(glide)o.frequency.exponentialRampToValueAtTime(glide,t+dur);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur)}
const S={
 get on(){return on},set on(v){on=v;if(!v)fermaAmb();try{localStorage.setItem('sq_audio',v?'1':'0')}catch(e){}},
 sblocca(){ac()},
 dado(){if(!on)return;for(let i=0;i<7;i++)rumore(.05,2500-i*200,1500,.25-i*.02,i*.06+Math.random()*.02,4);tono(180,.12,'triangle',.15,.45)},
 carta(){if(!on)return;rumore(.25,600,4000,.2,0,.7);tono(440,.6,'sine',.06,.15,660)},
 colpo(){if(!on)return;tono(120,.25,'sine',.5,0,40);rumore(.12,900,200,.35)},
 eco(){if(!on)return;[110,116.5,164.8].forEach((f,i)=>tono(f,1.6,'sawtooth',.05,i*.05,f*.98));rumore(1.4,300,1200,.08,0,8)},
 vittoria(){if(!on)return;[392,494,587,784].forEach((f,i)=>tono(f,.5,'triangle',.15,i*.11))},
 sconfitta(){if(!on)return;[220,196,174,146].forEach((f,i)=>tono(f,.7,'triangle',.14,i*.18))},
 turno(){if(!on)return;tono(660,.18,'sine',.15);tono(990,.3,'sine',.12,.12)},
 strato(){if(!on)return;tono(55,2.4,'sine',.35,0,41);rumore(2,200,80,.12,0,2)},
 manca(){if(!on)return;rumore(.18,1800,600,.18,0,2)},
 /* drone d'atmosfera: due onde a dente di sega stonate + vento filtrato; una voce per strato */
 ambiente(s){const c=ac();if(!c)return;if(amb&&amb.s===s)return;fermaAmb();if(!on||s==null)return;
  const t=c.currentTime,g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+4);g.connect(c.destination);
  const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=[420,320,260,520,300,180][s]||300;f.Q.value=6;f.connect(g);
  const base=[55,49,46.2,41.2,36.7,32.7][s]||55,osc=[base,base*1.007,base*1.5].map((fr,i)=>{const o=c.createOscillator();o.type=i<2?'sawtooth':'sine';o.frequency.value=fr;o.connect(f);o.start();return o});
  const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.07;lg.gain.value=[120,90,80,160,70,60][s]||90;lfo.connect(lg).connect(f.frequency);lfo.start();
  const n=c.createBuffer(1,c.sampleRate*4,c.sampleRate),dd=n.getChannelData(0);for(let i=0;i<dd.length;i++)dd[i]=Math.random()*2-1;
  const ns=c.createBufferSource();ns.buffer=n;ns.loop=true;const nf=c.createBiquadFilter();nf.type='bandpass';nf.frequency.value=700;nf.Q.value=.8;const ng=c.createGain();ng.gain.value=.25;ns.connect(nf).connect(ng).connect(g);ns.start();
  amb={s,g,nodi:[...osc,lfo,ns]}},
 fermaAmb
};
let amb=null;function fermaAmb(){if(!amb||!ctx)return;const a=amb;amb=null;const t=ctx.currentTime;a.g.gain.cancelScheduledValues(t);a.g.gain.setValueAtTime(a.g.gain.value,t);a.g.gain.linearRampToValueAtTime(0,t+1.5);setTimeout(()=>a.nodi.forEach(n=>{try{n.stop()}catch(e){}}),1700)}
root.SQ_SFX=S;
})(this);
