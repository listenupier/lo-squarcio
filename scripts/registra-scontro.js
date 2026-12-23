#!/usr/bin/env node
/* Registra un mini video MP4 di uno scontro vero: la pedina si muove, colpisce, il dado rotola, il nemico cade.
   Uso: node scripts/registra-scontro.js <cartella del gioco> <uscita.mp4> [secondi=20] [strato=0] [pc|tel] [seme=1]
   QUERY='&eroe=3d' aggiunge parametri all'indirizzo.
   Con SCENA=home registra invece la home e la discesa: dopo un secondo e mezzo si tocca il primo volto.
   La cartella è quella fatta da scripts/demo-pages.sh. Serve Playwright con Chromium, e ffmpeg.
   L'orologio della pagina è finto e avanza di un fotogramma per volta: il video è fluido anche se il computer è lento.
   Non dice niente, quindi, sulla fluidità su un telefono vero.
   Mappa piccola, due eroi contro due nemici con metà della Vita, per far vedere una caduta in pochi secondi; tiri, regole e animazioni sono quelli del gioco. */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const {chromium}=require('playwright');
const [,,cartella,uscita,secondi='20',strato='0',schermo='pc',seme='1']=process.argv;
if(!cartella||!uscita){console.error('Uso: node scripts/registra-scontro.js <cartella> <uscita.mp4> [secondi] [strato] [pc|tel] [seme]');process.exit(1)}
const HOME=process.env.SCENA==='home';
const FPS=30,DT=1000/FPS,TEL=schermo==='tel',W=TEL?844:1280,H=TEL?390:720;
const TIPI={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2',json:'application/json',mp3:'audio/mpeg',ogg:'audio/ogg'};
const radice=path.resolve(cartella);
const server=http.createServer((q,a)=>{
  let f=path.join(radice,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
  fs.readFile(f,(e,b)=>{if(e){a.writeHead(404);return a.end()}
    if(f.endsWith('board3d.js'))b=b+';('+spiaTabellone+')();';
    if(f.endsWith('scontro5e-demo.js'))b=b+';('+spiaScontro+')();';
    a.writeHead(200,{'content-type':TIPI[f.split('.').pop()]||'application/octet-stream'});a.end(b)});
});
/* il tabellone fa sapere quali caselle sono utili e quali pedine ci sono */
function spiaTabellone(){const B=window.SQ_BOARD3D,i=B.init;B.init=(el,o)=>{const c=i(el,o);const R=window.__reg={o,muovi:[],attacca:[],pedine:[]};
  const e=c.evidenziaCelle;c.evidenziaCelle=(m,a,s)=>{R.muovi=m||[];R.attacca=a||[];R.scelta=s&&s.selezione;return e.call(c,m,a,s)};
  const p=c.aggiornaPedine;c.aggiornaPedine=t=>{R.pedine=t;return p.call(c,t)};return c}}
function spiaScontro(){const D=window.SQ_SCONTRO5E_DEMO,a=D.avvia;D.avvia=o=>a({...o,archetipi:['muro','ombra'],giocatori:2,nMostri:2,cols:7,rows:6,vitaMostri:.5})}
/* orologio finto: niente avanza finché non lo dice __passo(ms) */
function orologio(seme){
  let T=1000,n=1,s=seme*7919;const base=1766400000000,timer=new Map();let raf=[];
  Math.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
  performance.now=()=>T;Date.now=()=>base+Math.round(T);
  window.requestAnimationFrame=f=>{raf.push([++n,f]);return n};window.cancelAnimationFrame=i=>{raf=raf.filter(x=>x[0]!==i)};
  window.setTimeout=(f,ms=0,...a)=>{timer.set(++n,{t:T+Math.max(0,+ms||0),f,a});return n};
  window.setInterval=(f,ms=0,...a)=>{timer.set(++n,{t:T+Math.max(1,+ms||0),f,a,ogni:Math.max(1,+ms||0)});return n};
  window.clearTimeout=window.clearInterval=i=>{timer.delete(i)};
  window.__passo=dt=>{T+=dt;
    for(const [i,x] of [...timer].sort((a,b)=>a[1].t-b[1].t))if(x.t<=T&&timer.has(i)){if(x.ogni)x.t=T+x.ogni;else timer.delete(i);if(typeof x.f==='function')try{x.f(...x.a)}catch(e){console.error(e)}}
    const l=raf;raf=[];for(const x of l)try{x[1](T)}catch(e){console.error(e)}
    for(const a of document.getAnimations()){if(a.__t==null){a.__t=+a.currentTime||0;a.pause()}else a.__t+=dt;
      const fine=a.effect?a.effect.getComputedTiming().endTime:0;if(a.__t>=fine)a.finish();else a.currentTime=a.__t}};
}
/* una mossa alla volta, come un giocatore: tocca, guarda, conferma */
function mossa(){
  const R=window.__reg,vis=e=>e&&e.offsetParent!==null&&!e.disabled,q=s=>document.querySelector(s);
  const dado=q('#tiro5e .tiro-avanti');if(vis(dado)){dado.click();return 'dado'}
  const tiro=q('#tiro5e');if(tiro&&tiro.childElementCount)return '';
  const carta=q('#ov.on');if(carta){(carta.querySelector('.ov-avanti')||carta).click();return 'carta'}
  const io=R.pedine.find(t=>t.turno),fine=q('[data-u="s5e:fine"]');if(!io||!vis(fine))return '';
  const nem=R.pedine.filter(t=>t.tipo==='mostro'&&t.hp>0),d=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));if(!nem.length)return 'vinto';
  const M=window.__mosse=window.__mosse||{},k=io.id+(q('.sv4-giro,.arena-giro')||{}).textContent;if(M.k!==k){M.k=k;M.passi=0;M.colpi=0}
  if(R.attacca.length&&M.colpi<2){const vita=c=>(nem.find(n=>n.x===c.x&&n.y===c.y)||{hp:999}).hp;const c=R.attacca.slice().sort((a,b)=>vita(a)-vita(b))[0];M.colpi++;R.o.onCellClick(c);return 'attacca'}
  if(R.scelta&&R.scelta.tipo==='muovi'){R.o.onCellClick({x:R.scelta.x,y:R.scelta.y});M.passi++;return 'muovi'}
  if(!M.passi&&R.muovi.length){const v=c=>Math.min(...nem.map(n=>d(n,c)));const c=R.muovi.slice().sort((a,b)=>v(a)-v(b))[0];if(v(c)<v(io)){R.o.onCellClick(c);return 'sceglie'}}
  fine.click();return 'fine turno';
}
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});
  const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:TEL?2:1,isMobile:TEL,hasTouch:TEL,reducedMotion:'no-preference'});
  const p=await c.newPage();const errori=[];p.on('pageerror',e=>errori.push(e.message));p.on('console',m=>m.type()==='error'&&errori.push(m.text()));
  await p.addInitScript(orologio,+seme);
  await p.goto(`http://127.0.0.1:${server.address().port}/?locale${HOME?'':`&demo=scontro5e&strato=${strato}&seed=7&giocatori=3${process.env.QUERY||''}`}&ui=${process.env.UI||'aaa'}`,{waitUntil:'load'});
  const dorme=ms=>new Promise(r=>setTimeout(r,ms)),passo=()=>p.evaluate(dt=>window.__passo(dt),DT);
  for(let i=0;i<60;i++){await passo();await dorme(60)} // immagini e modelli si caricano nel tempo vero
  await p.evaluate(()=>document.querySelector('#ov.on')?.click());for(let i=0;i<15;i++)await passo();
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'scontro-')),tot=Math.round(+secondi*FPS);let attesa=20;
  for(let i=0;i<tot;i++){
    if(HOME){if(i===Math.round(1.5*FPS))await p.evaluate(()=>document.querySelector('[data-u^="rapida:"]').click())}
    else if(--attesa<=0){const m=await p.evaluate(mossa);if(m)console.log((i/FPS).toFixed(1)+'s',m);attesa=m==='sceglie'?18:m==='muovi'?30:m==='attacca'?24:m?20:4}
    if(await p.evaluate(()=>{const e=document.querySelector('#tiro5e .tiro-avanti'),v=Boolean(e&&!e.disabled&&e.offsetParent),n=v&&!window.__letto;window.__letto=v;return n}))attesa=36; // il tempo di leggere il risultato
    await passo();await p.screenshot({path:path.join(tmp,String(i).padStart(5,'0')+'.jpg'),type:'jpeg',quality:88});
  }
  await b.close();server.close();fs.mkdirSync(path.dirname(path.resolve(uscita)),{recursive:true});
  execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',path.join(tmp,'%05d.jpg'),'-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-c:v','libx264','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',path.resolve(uscita)]);
  fs.rmSync(tmp,{recursive:true,force:true});console.log(uscita,(fs.statSync(uscita).size/1e6).toFixed(1)+' MB','errori:',[...new Set(errori)].join(' | ')||'nessuno');
})().catch(e=>{console.error(e);process.exit(1)});
