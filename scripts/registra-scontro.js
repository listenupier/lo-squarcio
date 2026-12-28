#!/usr/bin/env node
/* Registra un mini video MP4 di uno scontro vero: la pedina si muove, colpisce, il dado rotola, il nemico cade.
   Uso: node scripts/registra-scontro.js <cartella del gioco> <uscita.mp4> [secondi=20] [strato=0] [pc|tel] [seme=1]
   QUERY='&eroe=3d' aggiunge parametri all'indirizzo.
   Con SCENA=mosse mette in fila attacco, colpo subito, parata, schivata, critico e cura: gli eventi sono recitati, gesti e numeri sono quelli del gioco.
   Con SCENA=prove: camminata attorno agli ostacoli, scatto, spinta, sparizione, ogni arma che vola e ogni elemento, magie ad area.
   Con SCENA=giro il primo eroe gira attorno a un nemico: si vede come si volta da ogni lato.
   Con SCENA=ascia: due caselle di corsa e un colpo in mischia, per confrontare due versioni della stessa mossa.
   Con SCENA=cade: colpo subito, parata, colpo che manda a terra, poi si rialza.
   ZOOM=6 avvicina la mappa con sei scatti di rotella.
   Con TRATTO='5,10' registra solo quei secondi: più tratti insieme, poi uniti con ffmpeg, fanno prima.
   ARMA='ascia_battaglia,3,brace' mette quell'arma, grado e tempra in mano ai corpi 3D (con QUERY='&eroe=vero').
   EROI='umano,m,guerriero;elfo,f,mago' cambia razza, genere e classe degli eroi in campo; facoltativi: abito 0-2, scudo e arma, es. 'elfo,f,ranger,,,arco_lungo'; da tre a cinque eroi la mappa si allarga (corpi dei personaggi creati, con QUERY='&eroe=vero').
   Con SCENA=armi: uno tira da lontano, l'altro va, colpisce e poi lancia.
   Con LOOK (uno per eroe, come EROI) si dà l'aspetto: LOOK='capelli=corti+crini=rame+pelle=2;stoffa=viola+largo=1'.
   Con SCENA=razze: il primo eroe dà una spallata (goliath), il secondo si fa grande e colpisce (duergar). SCENA=razze2: l'ordine dell'hobgoblin e il goblin che sguscia via. SCENA=razze3: il bugbear tira a sé, la lucertola morde. SCENA=razze4: il tabaxi salta addosso, il kenku ruba una voce.
   Con SCENA=mostro: il nemico arriva, colpisce, incassa e muore.
   MOSTRO=harkul mette quella figura a tutti i nemici (con QUERY='&eroe=vero&mostri=vero').
   Con SCENA=home registra invece la home e la discesa: dopo un secondo e mezzo si tocca il primo volto.
   La cartella è quella fatta da scripts/demo-pages.sh. Serve Playwright con Chromium, e ffmpeg.
   L'orologio della pagina è finto e avanza di un fotogramma per volta: il video è fluido anche se il computer è lento.
   Non dice niente, quindi, sulla fluidità su un telefono vero.
   Mappa piccola, due eroi contro due nemici con metà della Vita, per far vedere una caduta in pochi secondi; tiri, regole e animazioni sono quelli del gioco. */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const {chromium}=require('playwright');
const [,,cartella,uscita,secondi='20',strato='0',schermo='pc',seme='1']=process.argv;
if(!cartella||!uscita){console.error('Uso: node scripts/registra-scontro.js <cartella> <uscita.mp4> [secondi] [strato] [pc|tel] [seme]');process.exit(1)}
const HOME=process.env.SCENA==='home',GIRO=process.env.SCENA==='giro',PROVE=process.env.SCENA==='prove',MOSSE=GIRO||PROVE||process.env.SCENA==='ascia'||process.env.SCENA==='cade'||process.env.SCENA==='mosse'||process.env.SCENA==='mostro'||/^razze/.test(process.env.SCENA||'')||process.env.SCENA==='armi';
const FPS=30,DT=1000/FPS,TEL=schermo==='tel',W=TEL?844:1280,H=TEL?390:720;
const TIPI={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2',json:'application/json',mp3:'audio/mpeg',ogg:'audio/ogg'};
const radice=path.resolve(cartella);
const server=http.createServer((q,a)=>{
  let f=path.join(radice,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';
  fs.readFile(f,(e,b)=>{if(e){a.writeHead(404);return a.end()}
    if(f.endsWith('board3d.js'))b=b+';('+spiaTabellone+')();';
    if(f.endsWith('scontro5e-demo.js'))b=b+';('+spiaScontro+')();';
    if(f.endsWith('/ui.js'))b=String(b).replace('\nfunction render(){','\nwindow.__render=()=>render();\nfunction render(){');
    a.writeHead(200,{'content-type':TIPI[f.split('.').pop()]||'application/octet-stream'});a.end(b)});
});
/* il tabellone fa sapere quali caselle sono utili e quali pedine ci sono */
function spiaTabellone(){const B=window.SQ_BOARD3D,i=B.init;B.init=(el,o)=>{const c=i(el,o);const R=window.__reg={o,muovi:[],attacca:[],pedine:[]};
  const e=c.evidenziaCelle;c.evidenziaCelle=(m,a,s)=>{R.muovi=m||[];R.attacca=a||[];R.scelta=s&&s.selezione;return e.call(c,m,a,s)};
  const p=c.aggiornaPedine;c.aggiornaPedine=t=>{const V=window.__eroi;const N=window.__mostro;if(N)t=t.map(x=>x.tipo==='mostro'&&x.aspetto?{...x,aspetto:{...x.aspetto,nemico:N}}:x);if(V){let k=0;t=t.map(x=>x.tipo==='mostro'||!x.aspetto?x:{...x,aspetto:{...x.aspetto,...V[k++%V.length]}})}R.pedine=t;return p.call(c,t)};return c}}
function spiaScontro(){const D=window.SQ_SCONTRO5E_DEMO,a=D.avvia,N=(window.__eroi||[]).length;D.avvia=o=>window.__demo=a(N>2?{...o,giocatori:N,nMostri:3,vitaMostri:.5}:{...o,archetipi:['muro','ombra'],giocatori:2,nMostri:2,cols:7,rows:6,vitaMostri:.5})}
/* orologio finto: niente avanza finché non lo dice __passo(ms) */
function orologio(seme){
  let T=1000,n=1,s=seme*7919;const base=1766400000000,timer=new Map();let raf=[];
  Math.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
  performance.now=()=>T;Date.now=()=>base+Math.round(T);
  window.requestAnimationFrame=f=>{raf.push([++n,f]);return n};window.cancelAnimationFrame=i=>{raf=raf.filter(x=>x[0]!==i)};
  window.setTimeout=(f,ms=0,...a)=>{timer.set(++n,{t:T+Math.max(0,+ms||0),f,a});return n};
  window.setInterval=(f,ms=0,...a)=>{timer.set(++n,{t:T+Math.max(1,+ms||0),f,a,ogni:Math.max(1,+ms||0)});return n};
  window.clearTimeout=window.clearInterval=i=>{timer.delete(i)};
  /* i fotogrammi che non si registrano avanzano senza disegnare: con TRATTO ogni pezzo parte subito */
  for(const P of [window.WebGLRenderingContext,window.WebGL2RenderingContext])if(P)for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const f=P.prototype[k];if(f)P.prototype[k]=function(...a){const C=window.__conta=window.__conta||{};C.disegni=(C.disegni||0)+1;C.triangoli=(C.triangoli||0)+a[k==='drawElements'?1:2]/3;if(!window.__salta)return f.apply(this,a)}}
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
/* SCENA=mosse: ogni voce è [secondo, didascalia, eventi]. pg = Il Muro, amico = L'Ombra, n = nemico accanto */
function recita(voce){
  const R=window.__reg,c=Object.values(window.__demo.scontro.creature),id={pg:c.find(x=>x.lato==='pg'&&/Muro/.test(x.nome)).id,amico:c.find(x=>x.lato==='pg'&&!/Muro/.test(x.nome)).id,n:c.filter(x=>x.lato!=='pg')[0].id,n2:c.filter(x=>x.lato!=='pg')[1].id};
  if(!window.__pronta){window.__pronta=1;const posti={pg:[4,4],n:[5,4],amico:[1,4],n2:[2,4]};for(const k in posti){const q=window.__demo.scontro.creature[id[k]];[q.x,q.y]=posti[k];q.hp=q.hpMax=20}
    const d=document.createElement('div');d.id='didascalia';d.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:99;font:italic 600 26px "Playfair Display",serif;color:#efe4cc;text-shadow:0 2px 8px #000,0 0 3px #000';document.body.appendChild(d);
    const st=document.createElement('style');st.textContent='.sv4-tit{visibility:hidden}';document.head.appendChild(st);window.__demo.eventi=[]}
  if(voce[3]&&!Array.isArray(voce[3])){for(const k in voce[3]){const q=window.__demo.scontro.creature[id[k]];[q.x,q.y]=voce[3][k];q.hp=q.hpMax}}
  else if(voce[3]){const q=window.__demo.scontro.creature;[q[id.n].x,q[id.n].y]=[4,4];[q[id.pg].x,q[id.pg].y]=voce[3]}
  if(voce[4])for(const k in voce[4])window.__demo.scontro.creature[id[k]].hp=voce[4][k];
  if(voce[5])for(const k in voce[5])window.__demo.scontro.creature[id[k]].condizioni=[{id:voce[5][k]}];
  document.getElementById('didascalia').textContent=voce[1];
  const E=window.__demo.eventi;for(const e of voce[2]||[])E.push({id:(E.length?E[E.length-1].id:0)+1,inflitti:0,crit:false,...e,a:id[e.a],...(typeof e.da==='string'?{da:id[e.da]}:{}),...(e.su?{su:id[e.su]}:{})});
  window.__render();
}
const VOCI=process.env.SCENA==='ascia'?[[0,'',[],{pg:[1,4],amico:[0,1],n:[4,4],n2:[6,0]}],[.8,'',[{tipo:'passo',a:'pg',da:[1,4],via:[[2,4],[3,4]],modo:'piedi'}],{pg:[3,4]}],[2.4,'',[{tipo:'colpo',da:'pg',a:'n',inflitti:9,colpito:true,stileVfx:'lama',colpo4:{come:'mischia',segno:'taglio',dist:1}}]],[6,'',[]]]:GIRO?[[0,'',[]],...[[3,4],[3,5],[4,5],[5,5],[5,4],[5,3],[4,3],[3,3]].map((c,i)=>[.1+i*.8,'',[],c])]:[[0,'',[]],[.8,'Attacco',[{tipo:'colpo',da:'pg',a:'n',inflitti:7,colpito:true,stileVfx:'lama'}]],[3.2,'Colpo subito',[{tipo:'colpo',da:'n',a:'pg',inflitti:4,colpito:true,stileVfx:'lama'}]],
  [5.6,'Parata',[{tipo:'mancato',colpito:false,da:'n',a:'pg',difesa:'parata',stileVfx:'lama'}]],[8,'Colpo a vuoto',[{tipo:'mancato',colpito:false,da:'n2',a:'amico',difesa:'vuoto',stileVfx:'lama'}]],
  [10.4,'Schivata',[{tipo:'gesto',a:'amico',gesto:'schivata'}]],[12,'Schivata',[{tipo:'mancato',colpito:false,da:'n2',a:'amico',difesa:'schivata',stileVfx:'lama'}]],
  [14.4,'Colpo critico',[{tipo:'colpo',da:'pg',a:'n',inflitti:15,crit:true,colpito:true,stileVfx:'lama'}]],[17,'Cura',[{tipo:'cura',a:'pg',inflitti:6,colpito:true,stileVfx:'cura'}]],[19.2,'',[]]];
/* ogni riga: secondo, didascalia, eventi, posti. Il passo porta la strada vera, come la manda il motore */
const colpo=(da,a,colpo4,altro={})=>({tipo:'colpo',da,a,inflitti:6,colpito:true,stileVfx:'lama',colpo4,...altro}),vola=(cosa,elem,dist=4)=>({come:'volo',cosa,dist,...(elem?{elem}:{})});
const passo=(a,da,via,modo='piedi')=>({tipo:'passo',a,da,via,modo});
const VOCI_PROVE=[[0,'',[],{pg:[1,2],amico:[0,3],n:[5,4],n2:[6,1]}],
  [.6,'Camminata',[passo('pg',[1,2],[[1,3],[2,4],[3,4],[4,4]])],{pg:[4,4]}],
  [3,'Mazzata',[colpo('pg','n',{come:'mischia',segno:'botta',dist:1})]],[4.6,'Taglio',[colpo('n','pg',{come:'mischia',segno:'taglio',dist:1})]],[6.2,'Stoccata',[colpo('pg','n',{come:'mischia',segno:'punta',dist:1})]],[7.8,'Morso',[colpo('n','pg',{come:'mischia',segno:'morso',dist:1})]],
  [9.4,'Spinta',[{tipo:'gesto',a:'pg',su:'n',manovra:'spintone'},passo('n',[5,4],[[6,4]],'spinta')],{n:[6,4]}],
  [11,'Freccia',[colpo('amico','n',vola('freccia',null,6))]],[12.6,'Giavellotto',[colpo('amico','n',vola('asta',null,6))]],[14.4,'Pugnale tirato',[colpo('amico','n',vola('lama',null,6))]],[16,'Giavellotto a vuoto',[{...colpo('amico','n',vola('asta',null,6)),tipo:'mancato',colpito:false,difesa:'vuoto'}]],
  [17.8,'Dardo di fuoco',[colpo('amico','n',vola('globo','fuoco',6))]],[19.6,'Raggio di gelo',[colpo('amico','n',vola('raggio','freddo',6))]],[21.2,'Necrotico',[colpo('amico','n',vola('globo','necrotico',6))]],[22.8,'Fiamma sacra',[colpo('amico','n',vola('dallalto','radioso',6))]],
  [24.4,'Palla di fuoco',[{tipo:'gesto',a:'amico',magia:'palla_fuoco',su:'amico',zona:{area:'sfera',cella:[5,3]}},{...colpo('amico','n',{come:'addosso',elem:'fuoco',dist:6})},{...colpo('amico','n2',{come:'addosso',elem:'fuoco',dist:6})}]],
  [26.8,'Passo velato',[passo('amico',[0,3],[[2,5]],'lampo')],{amico:[2,5]}],[28.4,'Scatto',[{tipo:'gesto',a:'amico',gesto:'scatto'},passo('amico',[2,5],[[1,4],[1,3],[1,2],[1,1],[1,0]])],{amico:[1,0]}],[30.4,'',[]]];
if(process.env.SCENA==='cade'){const t={come:'mischia',segno:'taglio',dist:1};VOCI.splice(0,VOCI.length,[0,'',[],{pg:[3,4],amico:[0,1],n:[4,4],n2:[6,0]}],[.4,'Colpo subito',[colpo('n','pg',t)]],[2.2,'Parata',[{tipo:'mancato',colpito:false,da:'n',a:'pg',difesa:'parata',stileVfx:'lama'}]],[3.8,'A terra',[colpo('n','pg',t)],null,{pg:0}],[6.4,'Si rialza',[],null,{pg:12}],[9.6,'',[]])}
if(process.env.SCENA==='armi')VOCI.splice(0,VOCI.length,[0,'',[],{pg:[3,4],amico:[1,2],n:[5,4],n2:[6,0]}],[.4,'',[colpo('amico','n',vola('freccia',null,5))]],[2.4,'',[passo('pg',[3,4],[[4,4]])],{pg:[4,4]}],[3.4,'',[colpo('pg','n',{come:'mischia',segno:'punta',dist:1})]],[5.4,'',[colpo('pg','n2',vola('asta',null,4))]],[7.2,'',[]]);
if(process.env.SCENA==='mostro'){const t={come:'mischia',segno:'taglio',dist:1};VOCI.splice(0,VOCI.length,[0,'',[],{pg:[3,4],amico:[0,1],n:[6,3],n2:[1,0]}],[.3,'',[passo('n',[6,3],[[5,3],[4,4]])],{n:[4,4]}],[2.1,'',[colpo('n','pg',t)]],[4,'',[colpo('pg','n',t)]],[5.8,'',[colpo('pg','n',t)],null,{n:0}],[8.4,'',[]])}
if(process.env.SCENA==='razze'){const t={come:'mischia',segno:'taglio',dist:1};VOCI.splice(0,VOCI.length,[0,'',[],{pg:[1,1],amico:[3,4],n:[2,1],n2:[4,4]}],[.5,'Goliath: Spallata',[{tipo:'gesto',a:'pg',su:'n',manovra:'spintone'},passo('n',[2,1],[[3,1]],'spinta')],{n:[3,1]},null,{n:'prono'}],[3,'Duergar: Farsi grande',[{tipo:'gesto',a:'amico',potere:'farsi_grande',su:'amico'}],null,null,{amico:'cresciuto'}],[5.4,'Duergar: Farsi grande',[colpo('amico','n2',t,{inflitti:11})]],[8,'',[]])}
if(process.env.SCENA==='razze4'){const t={come:'mischia',segno:'taglio',dist:1};VOCI.splice(0,VOCI.length,[0,'',[],{pg:[6,3],amico:[4,5],n:[2,4],n2:[0,1]}],[.6,'Tabaxi: Agguato',[{tipo:'gesto',a:'pg',potere:'agguato',su:'pg'},passo('pg',[6,3],[[3,4]],'passo')],{pg:[3,4]}],[2.4,'Tabaxi: Agguato',[colpo('pg','n',t,{inflitti:12})]],[4.4,'Kenku: Voce rubata',[{tipo:'gesto',a:'amico',potere:'voce_rubata',su:'n'}]],[7,'',[]])}
if(process.env.SCENA==='razze3'){const t={come:'mischia',segno:'taglio',dist:1};VOCI.splice(0,VOCI.length,[0,'',[],{pg:[1,4],amico:[3,5],n:[4,4],n2:[5,1]}],[.6,'Bugbear: Tirare a sé',[{tipo:'gesto',a:'pg',potere:'tirare_a_se',su:'n'},passo('n',[4,4],[[3,4],[2,4]],'spinta')],{n:[2,4]}],[2.6,'Bugbear attacca',[colpo('pg','n',t,{inflitti:12})]],[4.6,'Lucertola: Morso',[{tipo:'gesto',a:'amico',potere:'morso',su:'n'},colpo('amico','n',t,{inflitti:6})]],[7,'',[]])}
if(process.env.SCENA==='razze2'){const t={come:'mischia',segno:'taglio',dist:1};VOCI.splice(0,VOCI.length,[0,'',[],{pg:[1,3],amico:[2,2],n:[3,2],n2:[4,4]}],[.6,'Hobgoblin: Ordine secco',[{tipo:'gesto',a:'pg',potere:'ordine_secco',su:'n'}]],[1.7,'Hobgoblin: Ordine secco',[colpo('amico','n',t,{inflitti:11})]],[4.2,'Goblin: Sgusciare',[{tipo:'gesto',a:'amico',potere:'sgusciare',su:'amico'},passo('amico',[2,2],[[1,1],[1,2]],'passo')],{amico:[1,2]}],[7,'',[]])}
if(PROVE)VOCI.splice(0,VOCI.length,...VOCI_PROVE);
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']});
  const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:+process.env.DENSITA||(TEL?2:1),isMobile:TEL,hasTouch:TEL,reducedMotion:'no-preference'});
  const p=await c.newPage();const errori=[];p.on('pageerror',e=>errori.push(e.message));p.on('console',m=>m.type()==='error'&&errori.push(m.text()));
  await p.addInitScript(orologio,+seme);
if(process.env.MOSTRO)await p.addInitScript(v=>{window.__mostro=v},process.env.MOSTRO);
  if(process.env.EROI)await p.addInitScript(([v,L])=>{const look=(L||'').split(';').map(x=>x&&Object.fromEntries(x.split('+').map(y=>{const [k,q]=y.split('=');return [k,q==='false'?false:isNaN(q)?q:+q]})));window.__eroi=v.split(';').map((x,i)=>{const [razza,genere,classe,veste,mano,arma]=x.split(',');return {razza,genere,classe,veste:veste?+veste:undefined,...(veste?{armatura:''}:{}),...(look[i]?{look:window.SQ_ASPETTO5E?.pulisci(look[i],razza)||look[i]}:{}),...(mano==='scudo'?{scudo:true}:{}),...(arma?{arma:{id:arma,grado:1,tempra:'nuda'},armi:[{id:arma,grado:1,tempra:'nuda'}],scudo:mano==='scudo'}:{})}})},[process.env.EROI,process.env.LOOK]);
  await p.goto(`http://127.0.0.1:${server.address().port}/?locale${HOME?'':`&demo=scontro5e&strato=${strato}&seed=7&giocatori=3${process.env.QUERY||''}`}&ui=${process.env.UI||'aaa'}`,{waitUntil:'load'});
  if(process.env.ARMA)await p.evaluate(v=>{const [id,grado,tempra]=v.split(','),K=window.SQ_CORPO3D;K.armaDi=()=>({id,grado:+grado||0,tempra:tempra||'nuda'})},process.env.ARMA); // mette in mano ai corpi 3D un'arma scelta
  const dorme=ms=>new Promise(r=>setTimeout(r,ms)),passo=()=>p.evaluate(dt=>window.__passo(dt),DT);
  for(let i=0;i<60;i++){await p.evaluate(s=>{window.__salta=s},i%12!==11);await passo();await dorme(60)} // immagini e modelli si caricano nel tempo vero
  await p.evaluate(()=>document.querySelector('#ov.on')?.click());for(let i=0;i<15;i++)await passo();
  if(MOSSE){await p.evaluate(recita,VOCI[0]);await p.evaluate(()=>{window.__salta=true});for(let i=0;i<120;i++)await passo()} await p.evaluate(()=>{window.__salta=false}); // il primo attacco vero finisce fuori campo
  if(/^(ascia|cade|mostro|armi)$/.test(process.env.SCENA))await p.evaluate(()=>{const e=[...document.querySelectorAll('*')].reverse().find(x=>/^\s*Puoi fare/.test(x.textContent)&&x.className);const st=document.createElement('style');st.textContent=e?'.'+String(e.className).trim().split(/\s+/)[0]+'{visibility:hidden!important}':'';document.head.appendChild(st)}); // il suggerimento coprirebbe la scena
  if(process.env.ZOOM)await p.evaluate(z=>{for(const c of document.querySelectorAll('canvas'))for(let i=0;i<z;i++)c.dispatchEvent(new WheelEvent('wheel',{deltaY:-100,bubbles:true,cancelable:true,clientX:640,clientY:330}))},+process.env.ZOOM); // la rotella, come un giocatore che si avvicina
  if(process.env.FOTO){ /* con SCENA=mosse: solo questi istanti, in secondi */ for(let i=0,k=process.env.FOTO.split(',').map(s=>Math.round(+s*FPS));i<=Math.max(...k);i++){await p.evaluate(s=>{window.__salta=s},!k.includes(i)&&!k.includes(i+1));const v=VOCI.find(v=>Math.round(v[0]*FPS)===i);if(v)await p.evaluate(recita,v);if(k.includes(i))await p.evaluate(()=>{window.__conta={}});await passo();if(k.includes(i)){console.log(i/FPS,JSON.stringify(await p.evaluate(()=>window.__conta)));await p.screenshot({path:uscita+'-'+(i/FPS).toFixed(2)+'.png'})}}console.log([...new Set(errori)]);process.exit()}
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'scontro-')),tot=Math.round(+secondi*FPS),[DA,FINO]=(process.env.TRATTO||`0,${secondi}`).split(',').map(x=>Math.round(+x*FPS));let attesa=20;
  const saltaA=(PROVE||MOSSE)?DA-FPS*2:0; // nelle scene recitate, fino a due secondi prima del pezzo si avanza a passi lunghi
  for(let i=0;i<tot;i++){
    if(i<saltaA&&i%6){const v=VOCI.find(v=>Math.round(v[0]*FPS)===i);if(v)await p.evaluate(recita,v);continue}
    if(i<saltaA){const v=VOCI.find(v=>Math.round(v[0]*FPS)===i);if(v)await p.evaluate(recita,v);await p.evaluate(dt=>window.__passo(dt),DT*6);continue}
    if(i===Math.max(0,saltaA)||i===DA)await p.evaluate(s=>{window.__salta=s},i<DA);
    if(HOME){if(i===Math.round(1.5*FPS))await require('./crea-personaggio.js')(p)}
    else if(MOSSE){const v=VOCI.find(v=>Math.round(v[0]*FPS)===i);if(v)await p.evaluate(recita,v)}
    else if(--attesa<=0){const m=await p.evaluate(mossa);if(m)console.log((i/FPS).toFixed(1)+'s',m);attesa=m==='sceglie'?18:m==='muovi'?30:m==='attacca'?24:m?20:4}
    if(await p.evaluate(()=>{const e=document.querySelector('#tiro5e .tiro-avanti'),v=Boolean(e&&!e.disabled&&e.offsetParent),n=v&&!window.__letto;window.__letto=v;return n}))attesa=36; // il tempo di leggere il risultato
    await passo();if(i>=DA&&i<FINO)await p.screenshot({path:path.join(tmp,String(i-DA).padStart(5,'0')+'.jpg'),type:'jpeg',quality:88});if(i>=FINO)break;
  }
  await b.close();server.close();fs.mkdirSync(path.dirname(path.resolve(uscita)),{recursive:true});
  execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',path.join(tmp,'%05d.jpg'),'-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-c:v','libx264','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',path.resolve(uscita)]);
  fs.rmSync(tmp,{recursive:true,force:true});console.log(uscita,(fs.statSync(uscita).size/1e6).toFixed(1)+' MB','errori:',[...new Set(errori)].join(' | ')||'nessuno');
})().catch(e=>{console.error(e);process.exit(1)});
