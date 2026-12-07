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
 get on(){return on},set on(v){on=v;try{localStorage.setItem('sq_audio',v?'1':'0')}catch(e){}},
 sblocca(){ac()},
 dado(){if(!on)return;for(let i=0;i<7;i++)rumore(.05,2500-i*200,1500,.25-i*.02,i*.06+Math.random()*.02,4);tono(180,.12,'triangle',.15,.45)},
 carta(){if(!on)return;rumore(.25,600,4000,.2,0,.7);tono(440,.6,'sine',.06,.15,660)},
 colpo(){if(!on)return;tono(120,.25,'sine',.5,0,40);rumore(.12,900,200,.35)},
 eco(){if(!on)return;[110,116.5,164.8].forEach((f,i)=>tono(f,1.6,'sawtooth',.05,i*.05,f*.98));rumore(1.4,300,1200,.08,0,8)},
 vittoria(){if(!on)return;[392,494,587,784].forEach((f,i)=>tono(f,.5,'triangle',.15,i*.11))},
 sconfitta(){if(!on)return;[220,196,174,146].forEach((f,i)=>tono(f,.7,'triangle',.14,i*.18))},
 turno(){if(!on)return;tono(660,.18,'sine',.15);tono(990,.3,'sine',.12,.12)},
 strato(){if(!on)return;tono(55,2.4,'sine',.35,0,41);rumore(2,200,80,.12,0,2)}
};
root.SQ_SFX=S;
})(this);
