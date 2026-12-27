/* Baratro — d20 3D leggero su canvas 2D (icosaedro con prospettiva, nessuna dipendenza).
   Il dado atterra con la faccia del risultato rivolta verso chi guarda. */
(function(root){
const P=(1+Math.sqrt(5))/2;
const V=[[-1,P,0],[1,P,0],[-1,-P,0],[1,-P,0],[0,-1,P],[0,1,P],[0,-1,-P],[0,1,-P],[P,0,-1],[P,0,1],[-P,0,-1],[-P,0,1]].map(v=>{const l=Math.hypot(...v);return v.map(x=>x/l)});
const F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cen=f=>norm(f.map(i=>V[i]).reduce((s,v)=>[s[0]+v[0],s[1]+v[1],s[2]+v[2]],[0,0,0]));
const qMul=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
const qAx=(ax,ang)=>{const s=Math.sin(ang/2),a=norm(ax);return [Math.cos(ang/2),a[0]*s,a[1]*s,a[2]*s]};
const qRot=(q,v)=>{const [w,x,y,z]=q,u=[x,y,z],c=cross(u,v),c2=cross(u,c);return [v[0]+2*(w*c[0]+c2[0]),v[1]+2*(w*c[1]+c2[1]),v[2]+2*(w*c[2]+c2[2])]};
/* rotazione minima che porta a su b */
const qFromTo=(a,b)=>{const d=dot(a,b);if(d>.9999)return [1,0,0,0];if(d<-.9999)return qAx([1,0,0],Math.PI);const c=cross(a,b),q=[1+d,c[0],c[1],c[2]],l=Math.hypot(...q);return q.map(x=>x/l)};
/* faccia n-1 (ordine fisso) → faccia che mostrerà il numero */
const faccia=n=>(Math.max(1,Math.min(20,n|0))-1);
const ease=t=>1-Math.pow(1-t,3);
const ridotto=()=>Boolean(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);
/* arresto: un piccolo salto con schiacciamento, poi fermo */
const ASSESTA_MS=220;
const assesto=()=>[{transform:'none'},{transform:'translateY(-7px) scale(1.03,.97)',offset:.35},{transform:'translateY(0px) scale(.98,1.02)',offset:.7},{transform:'none'}];
const D3={
 ASSESTA_MS,assesto,ridotto,
 html:n=>`<canvas class="d3" width="260" height="260" data-n="${n|0}" aria-label="d20: ${n|0}" role="img"></canvas>`,
 anima(cv,ms=1500){
  if(!cv||!cv.getContext)return;const n=+cv.dataset.n||1,ctx=cv.getContext('2d'),W=cv.width,R=W*.36;
  const fi=faccia(n),front=qFromTo(cen(F[fi]),[0,0,1]);
  const ax=norm([Math.random()-.5,Math.random()-.5,Math.random()-.5+.2]),turns=2.5+Math.random();
  const t0=performance.now();
  const draw=q=>{
   ctx.clearRect(0,0,W,W);
   const pts=V.map(v=>{const r=qRot(q,v),z=r[2]+3.2;return {x:W/2+r[0]*R*3.2/z,y:W/2-r[1]*R*3.2/z,z:r[2]}});
   const fs=F.map((f,i)=>{const c=qRot(q,cen(f)),a=f.map(k=>pts[k]);return {i,f,c,a,z:c[2]}}).sort((a,b)=>a.z-b.z);
   for(const s of fs){
    if(s.z<-.15)continue;
    ctx.beginPath();s.a.forEach((p,j)=>j?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();
    const lum=Math.max(0,Math.min(1,.35+.5*(s.c[2])+.2*s.c[1]));
    ctx.fillStyle=`rgb(${Math.round(70+150*lum)},${Math.round(62+140*lum)},${Math.round(52+120*lum)})`;ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='#111113';ctx.lineJoin='round';ctx.stroke();
    if(s.z>.35){const cx=(s.a[0].x+s.a[1].x+s.a[2].x)/3,cy=(s.a[0].y+s.a[1].y+s.a[2].y)/3;
     ctx.save();ctx.translate(cx,cy);ctx.scale(s.z,1);ctx.fillStyle='#2a0d10';ctx.font=`800 ${Math.round(W*.14)}px "Grenze Gotisch",serif`;ctx.textAlign='center';ctx.textBaseline='middle';const num=s.i===fi?n:(()=>{const m=(s.i*7+3)%20+1;return m===n?21-n:m})();ctx.fillText(String(num),0,0);if(num===6||num===9)ctx.fillRect(-W*.045,W*.062,W*.09,W*.016);ctx.restore()}
   }
  };
  if(ridotto()){draw(front);return} /* niente rotazione: la faccia del risultato, subito */
  const step=now=>{
   const t=Math.min(1,(now-t0)/ms),e=ease(t);
   const q=qMul(qAx(ax,(1-e)*turns*Math.PI*2),front);
   draw(q);
   if(t<1&&cv.isConnected)requestAnimationFrame(step);
   else if(t>=1&&cv.animate)cv.animate(assesto(),{duration:ASSESTA_MS,easing:'cubic-bezier(.2,.8,.3,1)'});
  };
  requestAnimationFrame(step);
 }
};
/* Dado fisico (three.js + cannon-es, libreria MIT 3d-dice/dice-box-threejs, in lib/).
   Estetica classica di Claude (dado bianco nitido con ombre reali) resa affidabile:
   inizializzazione singola con dimensioni viewport esplicite, lanci serializzati, clearDice prima di ogni tiro,
   nessuna ricreazione di canvas WebGL su errori/timeout di un singolo roll. */
let box=null,prova=null,lancioCoda=Promise.resolve();
/* ogni nascondi() scade i lanci chiesti prima: uno rimasto indietro non parte a schermo ormai cambiato e non fa aspettare quello dopo */
let giroLancio=0,scadi=null;
const carica=()=>new Promise((ok,ko)=>{if(root['dice-box-threejs'])return ok();const sc=document.createElement('script');sc.src='lib/dice-box-threejs.umd.js?v=2';sc.onload=ok;sc.onerror=ko;document.head.appendChild(sc)});
const inizializzaFisico=()=>{
 if(prova)return prova;
 prova=(async()=>{
  try{
   await carica();
   const M=root['dice-box-threejs'],DB=M.default||M.DiceBox||M;
   let h=document.getElementById('dadi3d');
   if(!h){h=document.createElement('div');h.id='dadi3d';document.body.appendChild(h)}
   h.style.width='100vw';h.style.height='100vh';
   const b=new DB('#dadi3d',{theme_colorset:'white',theme_material:'plastic',shadows:true,sounds:false,theme_surface:'green-felt',light_intensity:.85,strength:1.2});
   await b.initialize();
   box=b;
   return true;
  }catch(e){
   const h=document.getElementById('dadi3d');if(h)h.innerHTML='';
   box=null;prova=null;return false;
  }
 })();
 return prova;
};
/* nello scontro v4 il dado rotola sopra la mappa, non sopra i comandi: il riquadro del dado segue la mappa */
const zonaDadi=h=>{
 const m=document.querySelector&&document.querySelector('.sv4 .sv4-mappa');
 const r=m&&m.getBoundingClientRect?m.getBoundingClientRect():null;
 const z=r&&r.width>120&&r.height>120?{l:r.left,t:r.top,w:Math.round(r.width),h:Math.round(r.height)}:{l:0,t:0,w:root.innerWidth,h:root.innerHeight};
 Object.assign(h.style,{position:'fixed',left:z.l+'px',top:z.t+'px',width:z.w+'px',height:z.h+'px'});
 if(box&&box.setDimensions&&(h.dataset.w!=String(z.w)||h.dataset.h!=String(z.h))){try{box.setDimensions({x:z.w,y:z.h});h.dataset.w=z.w;h.dataset.h=z.h}catch(x){}}
};
/* il dado fermo si gira verso chi guarda: numero uscito dritto, un po' più grande. Prima restava storto e di lato, e non si capiva quale fosse */
const STORTO=-7.5*Math.PI/180; /* la libreria scrive i numeri del d20 inclinati di 7,5 gradi */
const POSA_MS=260,POSA_SCALA=1.35;
const mettiInPosa=()=>{
 try{
  const m=box&&box.diceList&&box.diceList[0];if(!m||!m.geometry||!box.camera||!box.renderer)return;
  const g=m.geometry,P=g.getAttribute('position').array,U=g.getAttribute('uv').array,N=g.getAttribute('normal').array;
  const q0=[m.quaternion.w,m.quaternion.x,m.quaternion.y,m.quaternion.z];
  let su=null;for(const gr of g.groups){if(gr.materialIndex===0)continue;const n=qRot(q0,[N[gr.start*3],N[gr.start*3+1],N[gr.start*3+2]]);if(!su||n[2]>su.n[2])su={n,i:gr.start,mat:gr.materialIndex}}
  if(!su)return;
  /* verso del numero: dove cresce la v della texture sulla faccia */
  const p=k=>[0,1,2].map(j=>P[(su.i+k)*3+j]),uv=k=>[U[(su.i+k)*2],U[(su.i+k)*2+1]];
  const [a,b,c]=[p(0),p(1),p(2)],[ua,ub,uc]=[uv(0),uv(1),uv(2)];
  const e1=b.map((x,j)=>x-a[j]),e2=c.map((x,j)=>x-a[j]),d1=[ub[0]-ua[0],ub[1]-ua[1]],d2=[uc[0]-ua[0],uc[1]-ua[1]],det=d1[0]*d2[1]-d2[0]*d1[1];
  if(!det)return;
  const cam=norm([box.camera.position.x-m.position.x,box.camera.position.y-m.position.y,box.camera.position.z-m.position.z]);
  const q1=qMul(qFromTo(su.n,cam),q0),alto=norm(qRot(q1,e1.map((x,j)=>(e2[j]*d1[0]-x*d2[0])/det)));
  const vert=norm([0,1,0].map((x,j)=>x-cam[j]*cam[1]));
  const ang=Math.atan2(dot(cross(alto,vert),cam),dot(alto,vert))+STORTO,q2=qMul(qAx(cam,ang),q1);
  const segno=q0.reduce((t,x,j)=>t+x*q2[j],0)<0?-1:1,t0=performance.now(),z0=m.position.z,x0=m.position.x,y0=m.position.y;
  /* le altre facce si spengono: resta un numero solo da leggere */
  const spente=(Array.isArray(m.material)?m.material:[]).filter((x,i)=>i!==su.mat&&x&&x.color).map(x=>({c:x.color,da:[x.color.r,x.color.g,x.color.b]}));
  const passo=()=>{
   if(!box||box.diceList[0]!==m)return;
   const t=Math.min(1,(performance.now()-t0)/POSA_MS),e=ease(t),q=q0.map((x,j)=>x+(q2[j]*segno-x)*e),l=Math.hypot(...q);
   m.quaternion.set(q[1]/l,q[2]/l,q[3]/l,q[0]/l);const k=1+(POSA_SCALA-1)*e;m.scale.set(k,k,k);m.position.z=z0*k;const w=1-.12*e;m.position.x=x0*w;m.position.y=y0*w; /* un poco verso il centro: ingrandito non esce dal riquadro */
   for(const f of spente){const l=1-.62*e;f.c.setRGB(f.da[0]*l,f.da[1]*l,f.da[2]*l)}
   box.renderer.render(box.scene,box.camera);
   if(t<1)requestAnimationFrame(passo);
  };
  passo();
 }catch(x){console.error('posa del dado',x)}
};
D3.fisico=n=>{
 if(ridotto()||!root.WebGLRenderingContext)return Promise.resolve(false);
 const val=Math.max(1,Math.min(20,n|0)),giro=giroLancio;
 const esegui=async()=>{
  if(giro!==giroLancio)return false;
  const okInit=await inizializzaFisico();
  if(!okInit||!box||giro!==giroLancio)return false;
  let timerId=null;
  try{
   const h=document.getElementById('dadi3d');
   if(h){h.classList.add('on');zonaDadi(h)}
   try{box.clearDice&&box.clearDice()}catch(x){}
   const timeout=new Promise((_,r)=>{timerId=setTimeout(()=>r('timeout'),4500)});
   const scaduto=new Promise(ok=>{scadi=()=>ok('scaduto')});
   const come=await Promise.race([box.roll('1d20@'+val),timeout,scaduto]);
   clearTimeout(timerId);scadi=null;
   if(come==='scaduto')return false;
   mettiInPosa();
   return true;
  }catch(e){
   clearTimeout(timerId);scadi=null;
   try{box.clearDice&&box.clearDice()}catch(x){}
   return false;
  }
 };
 lancioCoda=lancioCoda.then(esegui,esegui);
 return lancioCoda;
};
/* Scuotimento telefono (devicemotion), indipendente dall'orientamento.
   Affidabilità:
   - serve un gesto avanti-indietro (due picchi sopra soglia ravvicinati): un colpo isolato (tavolo, tasca) non lancia;
   - si ignorano i primi istanti dopo l'inizio dell'ascolto (il movimento del tocco appena fatto);
   - si aspetta la scossa solo se il sensore manda davvero dati (PC, permesso perso, pagina in pausa: si lancia subito);
   - attivare l'opzione verifica che arrivino dati, altrimenti risponde «non disponibile»;
   - su iOS il permesso va rinnovato con un tocco dopo ogni ricaricamento: lo si chiede al primo tocco sulla pagina. */
const SOGLIA_SCOSSA=12,SCOSSA_COOLDOWN_MS=900,SCOSSA_FINESTRA_MS=800,SCOSSA_PICCHI_MIN_MS=50,SCOSSA_ARMA_MS=250,SENSORE_VIVO_MS=1500,PROVA_SENSORE_MS=1200;
const adesso=()=>Date.now();
const haDati=a=>Boolean(a&&(a.x!=null||a.y!=null||a.z!=null));
const datiEvento=ev=>Boolean(ev&&(haDati(ev.acceleration)||haDati(ev.accelerationIncludingGravity)));
/* sentinella: ricorda quando il sensore ha mandato dati l'ultima volta */
let ultimoDato=0,sentinellaOn=false;
const sentinella=ev=>{if(datiEvento(ev))ultimoDato=adesso()};
const puoAscoltare=()=>typeof root.addEventListener==='function'&&Boolean(root.DeviceMotionEvent);
function avviaSentinella(){if(sentinellaOn||!puoAscoltare())return;sentinellaOn=true;root.addEventListener('devicemotion',sentinella)}
function fermaSentinella(){if(!sentinellaOn)return;sentinellaOn=false;if(typeof root.removeEventListener==='function')root.removeEventListener('devicemotion',sentinella)}
const sensoreVivo=()=>ultimoDato>0&&adesso()-ultimoDato<=SENSORE_VIVO_MS;
/* modulo dell'accelerazione da movimento: acceleration (senza gravità) se c'è, altrimenti
   il maggiore tra variazione fra due campioni e |modulo - 9.81| su accelerationIncludingGravity */
const misuratore=()=>{
 let prev=null;
 return ev=>{
  if(!ev)return null;
  const lin=ev.acceleration;
  if(haDati(lin))return Math.hypot(lin.x||0,lin.y||0,lin.z||0);
  const g=ev.accelerationIncludingGravity;
  if(!haDati(g))return null;
  const x=g.x||0,y=g.y||0,z=g.z||0;
  const delta=prev?Math.hypot(x-prev[0],y-prev[1],z-prev[2]):0;
  prev=[x,y,z];
  return Math.max(delta,Math.abs(Math.hypot(x,y,z)-9.81));
 };
};
const vibra=ms=>{try{const n=root.navigator;if(n&&typeof n.vibrate==='function')n.vibrate(ms)}catch(e){}};
function ascoltaScossa(onScossa){
 if(ridotto()||typeof onScossa!=='function'||!puoAscoltare())return ()=>{};
 const misura=misuratore(),inizio=adesso();
 let ultimo=0,sopra=false,picchi=[];
 const handler=ev=>{
  const mag=misura(ev);
  if(mag==null)return;
  sentinella(ev);
  const now=adesso(),alto=mag>=SOGLIA_SCOSSA;
  if(now-inizio<SCOSSA_ARMA_MS){sopra=alto;return}
  if(alto&&!sopra){
   picchi=picchi.filter(t=>now-t<=SCOSSA_FINESTRA_MS);
   const ult=picchi[picchi.length-1];
   if(ult==null||now-ult>=SCOSSA_PICCHI_MIN_MS)picchi.push(now);
  }
  sopra=alto;
  if(picchi.length>=2&&now-ultimo>=SCOSSA_COOLDOWN_MS){ultimo=now;picchi=[];vibra(30);onScossa(mag)}
 };
 root.addEventListener('devicemotion',handler);
 return ()=>{if(typeof root.removeEventListener==='function')root.removeEventListener('devicemotion',handler)};
}
/* attende fino a PROVA_SENSORE_MS un evento con dati */
const provaSensore=()=>{
 avviaSentinella();
 if(sensoreVivo())return Promise.resolve(true);
 return new Promise(ok=>{
  let fatto=false,t=null;
  const fine=v=>{if(fatto)return;fatto=true;clearTimeout(t);if(typeof root.removeEventListener==='function')root.removeEventListener('devicemotion',h);ok(v)};
  const h=ev=>{if(datiEvento(ev))fine(true)};
  root.addEventListener('devicemotion',h);
  t=setTimeout(()=>fine(false),PROVA_SENSORE_MS);
 });
};
/* da chiamare dentro un tocco (iOS lo pretende): permesso + verifica che il sensore mandi dati */
function chiediPermessoScossa(){
 try{
  const DME=root.DeviceMotionEvent;
  if(!DME||!puoAscoltare())return Promise.resolve(false);
  const perm=typeof DME.requestPermission==='function'?DME.requestPermission().then(r=>r==='granted',()=>false):Promise.resolve(true);
  return perm.then(ok=>ok?provaSensore():false).catch(()=>false);
 }catch(e){return Promise.resolve(false)}
}
/* Opzione utente persistente (default disattivata finché non l'abilita). */
const SCOSSA_KEY='sq_scossa_dadi';
let scossaMem=false;
function scossaAttiva(){
 try{
  if(root.localStorage){const v=root.localStorage.getItem(SCOSSA_KEY);if(v==='1')return true;if(v==='0')return false}
 }catch(e){}
 return scossaMem;
}
function impostaScossa(on){
 scossaMem=Boolean(on);
 try{if(root.localStorage)root.localStorage.setItem(SCOSSA_KEY,scossaMem?'1':'0')}catch(e){}
 if(scossaMem)avviaSentinella();else fermaSentinella();
 return scossaMem;
}
/* il tiro aspetta la scossa solo se l'opzione è attiva E il sensore sta davvero mandando dati */
const deveAspettareScossa=()=>scossaAttiva()&&!ridotto()&&sensoreVivo();
/* iOS: dopo un ricaricamento il permesso del sensore va richiesto di nuovo dentro un tocco */
function rinnovaPermessoAlTocco(){
 const DME=root.DeviceMotionEvent,doc=root.document;
 if(!DME||typeof DME.requestPermission!=='function'||!doc||typeof doc.addEventListener!=='function')return;
 const h=()=>{
  if(typeof doc.removeEventListener==='function')doc.removeEventListener('click',h,true);
  if(!scossaAttiva()||sensoreVivo())return;
  try{DME.requestPermission().then(()=>{},()=>{})}catch(e){}
 };
 doc.addEventListener('click',h,{capture:true});
}
if(scossaAttiva()){avviaSentinella();rinnovaPermessoAlTocco()}
D3.SOGLIA_SCOSSA=SOGLIA_SCOSSA;D3.ascoltaScossa=ascoltaScossa;D3.chiediPermessoScossa=chiediPermessoScossa;D3.scossaAttiva=scossaAttiva;D3.impostaScossa=impostaScossa;D3.deveAspettareScossa=deveAspettareScossa;
D3.nascondi=()=>{giroLancio++;if(scadi){scadi();scadi=null}const h=document.getElementById('dadi3d');if(h){h.classList.remove('on');try{box&&box.clearDice()}catch(e){}}};
/* ---- Overlay del tiro nello scontro 5e: per ogni attacco/tiro un d20 che ruota ~900ms, poi il numero grande,
   la riga «valore + mod = totale contro CA/CD» e l'esito. Parte pura (modello) + parte DOM (mostraTiri). ---- */
const TIRO_MS={rotazione:900,totale:1800,uscita:200};
const ATTACCO=['colpo','mancato'];
const ESITI={critico:['Critico!','crit'],'fallimento critico':['Fallimento critico','fumble'],colpito:['Colpito','ok'],mancato:['Mancato','ko'],riuscito:['Riuscito','ok'],fallito:['Fallito','ko']};
/* d20 naturale: dado assente, 20 o 'd20' */
const naturale=t=>(t.dado==null||t.dado===20||t.dado==='d20')?t.valore:null;
const testoEsito=e=>{
 const t=e.tiro||{},nat=naturale(t),ts=e.tipo==='salvezza';
 let k=typeof t.esito==='string'?t.esito.toLowerCase():'';
 if(k==='successo')k=ts?'':'colpito';else if(k==='fallimento')k=ts?'':'mancato';
 if(ts&&!ESITI[k])return e.colpito===false?{testo:'Resiste',cls:'ok'}:{testo:'Fallisce',cls:'ko'};
 if(ESITI[k])return {testo:ESITI[k][0],cls:ESITI[k][1]};
 if(nat===1)return {testo:'Fallimento critico',cls:'fumble'};
 if(e.crit===true||nat===20)return {testo:'Critico!',cls:'crit'};
 return e.colpito===false?{testo:'Mancato',cls:'ko'}:{testo:'Colpito',cls:'ok'};
};
/* in italiano semplice, senza sigle: «Tiro 14 + bonus 5 = 19. Per colpire servivano 15 (la Classe Armatura del bersaglio).» */
const rigaTiro=(t,attacco,salvezza)=>{
 if(!t||t.valore==null)return '';
 const mod=+t.mod||0,tot=t.totale!=null?t.totale:t.valore+mod;
 let r=`Tiro ${t.valore} ${mod<0?'− malus':'+ bonus'} ${Math.abs(mod)} = ${tot}.`;
 if(t.contro!=null){
  const scopo=attacco?'colpire':salvezza?'resistere':'riuscire',cosa=attacco?'la Classe Armatura del bersaglio':'la Difficoltà';
  r+=` Per ${scopo} ${+t.contro===1?'serviva':'servivano'} ${t.contro} (${cosa}).`;
 }
 return r;
};
const dadiTiro=t=>{
 if(!t||t.valore==null)return [];
 if(Array.isArray(t.dadi)&&t.dadi.length===2){const i=t.dadi.indexOf(t.valore),j=i<0?1:1-i;return [{n:t.valore,spento:false},{n:t.dadi[j],spento:true}]}
 return [{n:t.valore,spento:false}];
};
const modelloTiro=(e,nome,lato)=>{
 const t=e.tiro||null,attacco=ATTACCO.includes(e.tipo),inf=+e.inflitti||0;
 const dd=Array.isArray(e.dadiDanno)?e.dadiDanno:[],tipo=e.tipoDanno?` · ${e.tipoDanno}`:'';
 const danno=e.colpito!==false&&inf>0?(dd.length?`${dd.join(' + ')} → `:'')+`${inf} ${inf===1?'danno':'danni'}${tipo}`:'';
 const v=t&&t.vantaggio;
 const nDa=typeof nome==='function'&&e.da!=null?nome(e.da):'';
 const nA=typeof nome==='function'&&e.a!=null?nome(e.a):'';
 const chi=nDa&&nA&&nDa!==nA?`${nDa} → ${nA}`:(nDa||nA||'');
 /* detto a parole: «Harkul attacca Borin», «Borin perde 3 Vita». Senza, un colpo nemico sembrava proprio */
 const nemico=Boolean(attacco&&typeof lato==='function'&&e.da!=null&&lato(e.da)!=='pg');
 const frase=attacco&&nDa&&nA&&nDa!==nA?`${nDa} attacca ${nA}`:chi;
 const subisce=attacco&&nA&&e.colpito!==false?(inf>0?`${nA} perde ${inf} Vita`:`${nA} non perde Vita`):'';
 return {
  chi,frase,subisce,nemico,
  dadi:dadiTiro(t),
  numero:t&&t.valore!=null?t.valore:(danno?inf:null),
  sotto:t&&t.valore!=null?'':(danno?'danni':''),
  riga:rigaTiro(t,attacco,e.tipo==='salvezza'),
  rigaGl:attacco?'ca':'cd',
  modo:v?(String(v).toLowerCase().startsWith('sv')?'Svantaggio':'Vantaggio'):(t&&Array.isArray(t.dadi)&&t.dadi.length===2&&t.dadi[0]!==t.dadi[1]?(t.valore===Math.max(...t.dadi)?'Vantaggio':'Svantaggio'):''),
  esito:testoEsito(e),
  danno:t&&t.valore!=null?danno:'',
  conti:t&&t.valore!=null?{nat:t.valore,mod:+t.mod||0,tot:t.totale!=null?t.totale:t.valore+(+t.mod||0),contro:t.contro!=null?t.contro:null}:null
 };
};
/* tutti gli attacchi, i tiri e i colpi con danni: nessuno scartato */
const tiriDaMostrare=ev=>Array.isArray(ev)?ev.filter(e=>e&&(e.tiro||ATTACCO.includes(e.tipo))):[];
/* con più di 3 tiri in attesa ognuno dura 1,2s invece di 1,8s */
const TIRO_RAPIDO_MS={rotazione:600,totale:1200,uscita:150};
const CODA_LUNGA=3;
/* tavolo affollato (da 5 giocatori): i tiri che non sono tuoi passano in meno di un secondo, il tuo resta com'è */
const TIRO_FOLLA_MS={rotazione:400,totale:900,uscita:120};
const durataTiro=(inAttesa,folla)=>folla?TIRO_FOLLA_MS:inAttesa>CODA_LUNGA?TIRO_RAPIDO_MS:TIRO_MS;
Object.assign(D3,{TIRO_MS,TIRO_FOLLA_MS,TIRO_RAPIDO_MS,durataTiro,testoEsito,rigaTiro,modelloTiro,tiriDaMostrare});

/* parte DOM: una coda senza perdite, un tiro alla volta, in un contenitore proprio fisso nel body (fuori da #app, che si ridisegna).
   Non blocca il tavolo: solo la carta del tiro prende il tocco, e il tocco passa al tiro dopo.
   Guardia: se una carta resta appesa oltre la sua durata (timer persi, pagina in pausa) la coda riparte comunque. */
const escT=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const GUARDIA_MS=600;
let coda=[],tiroT=[],tiroOpz={},attivo=null,stopScossa=null,batchTot=0,batchIdx=0;
const contenitore=()=>{let h=document.getElementById('tiro5e');if(!h){h=document.createElement('div');h.id='tiro5e';document.body.appendChild(h)}return h};
const fermaTimer=()=>{tiroT.forEach(clearTimeout);tiroT=[]};
const fermaScossa=()=>{if(stopScossa){try{stopScossa()}catch(x){}stopScossa=null}};
const togliCarta=zitto=>{if(attivo&&attivo.racconta){clearTimeout(attivo.colpoT);if(zitto)attivo.zitto=true;attivo.racconta();/* «Avanti» toglie anche il numero grande: il colpo si vede subito */const E=root.SQ_ESITO_V4;if(E&&E.togli)E.togli()}fermaTimer();fermaScossa();if(attivo&&attivo.el&&attivo.el.parentNode)attivo.el.parentNode.removeChild(attivo.el);attivo=null;D3.nascondi()};
const chiudiTiro=zitto=>{togliCarta(zitto===true);clearTimeout(attesaCarta);attesaCarta=null;coda=[];batchTot=0;batchIdx=0};
const saltaTiro=()=>{togliCarta();if(!coda.length){batchTot=0;batchIdx=0}prossimoTiro()};
const GL=()=>root.SQ_GLOSSARIO5E;
const glQ=k=>{const G=GL();return G?G.q(k):''};
const ESITO_GL={crit:'critico',fumble:'fumble'};
const cartaHtml=(m,usaFisico,attesaScossa,cnt)=>(m.chi||cnt?`<div class="tiro-chi${m.nemico?' nemico':''}"><span>${escT(m.frase||m.chi)}${m.modo?` · <i>${m.modo}</i>${glQ(m.modo.toLowerCase())}`:''}</span>${cnt?`<span class="tiro-cnt">${cnt}</span>`:''}</div>`:'')+
  (attesaScossa?`<div class="tiro-scossa-msg" role="alert"><i class="tiro-scossa-ico" aria-hidden="true"></i>Scuoti il telefono per lanciare</div>`:'')+
  `<div class="tiro-dadi">${m.dadi.map(d=>`<div class="tiro-d${d.spento?' spento':''}">${D3.html(d.n)}<span class="tiro-d-lbl">d20</span><b class="tiro-n">${d.n}</b></div>`).join('')}`+
  (!m.dadi.length&&m.numero!=null?`<div class="tiro-d senza"><b class="tiro-n">${m.numero}</b></div>`:'')+`</div>`+
  (m.sotto?`<div class="tiro-sotto">${m.sotto}</div>`:'')+
  (m.riga?`<div class="tiro-riga">${escT(m.riga)}${glQ(m.rigaGl)}</div>`:'')+
  `<div class="tiro-es ${m.esito.cls}">${escT(m.esito.testo)}${ESITO_GL[m.esito.cls]?glQ(ESITO_GL[m.esito.cls]):''}</div>`+
  (m.subisce||m.danno?`<div class="tiro-danno">${escT(m.subisce||m.danno)}</div>`:'')+
  (usaFisico?`<button type="button" class="tiro-avanti bt sang">${attesaScossa?'Lancia ora':'Avanti'}</button>`:'');
const svelaEsito=(c,m,orig,o)=>{
 if(attivo&&attivo.el===c)attivo.fermoDa=Date.now();
 if(c.classList&&c.classList.remove)c.classList.remove('attesa-scossa','lanciando');
 c.classList.add('fermo');
 const btn=c.querySelector&&c.querySelector('.tiro-avanti');
 if(btn){btn.textContent='Avanti';btn.disabled=false}
 /* ui aaa: il numero uscito si stacca, si somma al bonus, poi l'esito in pennellata (js/esito-v4.js).
    Il colpo sulla mappa (gesto, sangue, numero) parte quando l'esito si scosta: insieme, il velo li copriva e non si vedeva chi perdeva Vita.
    Nei tiri che scorrono in fretta il velo non c'è: basta la riga in basso, e il colpo si vede subito. */
 const mio=attivo&&attivo.el===c?attivo:null;let detto=false,velato=false;
 const racconta=()=>{if(detto)return;detto=true;if(mio&&mio.zitto)return;if(velato)D3.nascondi(); /* il dado letto si toglie da sopra le figure */if(mio)mio.colpoDa=Date.now();if(o.suono)try{o.suono(m.esito.cls==='ko'||m.esito.cls==='fumble'?'mancato':'colpo_lama',.6,orig)}catch(x){}if(o.onAtterra)try{o.onAtterra(m,orig)}catch(x){console.error('colpo sulla mappa',x)}};
 let velo=false;
 if(root.SQ_ESITO_V4&&!(mio&&mio.svelto))try{velo=root.SQ_ESITO_V4.mostra(root.SQ_ESITO_V4.daModello(m),{ms:VELO_MS,fine:racconta})}catch(x){console.error('esito v4',x)}
 if(velo&&mio){velato=true;mio.racconta=racconta;mio.colpoT=setTimeout(racconta,VELO_MS)}else racconta();
};
const avvia2D=(c,m,orig,o,T,rot)=>{
 if(c.querySelectorAll)c.querySelectorAll('canvas.d3').forEach(cv=>D3.anima(cv,rot||1));
 /* col numero grande la carta resta il tempo del velo e del colpo */
 const doc=document.documentElement,tot=T.totale+(root.SQ_ESITO_V4&&doc&&doc.dataset&&doc.dataset.ui==='aaa'&&!ridotto()&&attivo&&!attivo.svelto?D3.AUTO_AVANTI_MS-(T.totale-rot):0);
 if(attivo)attivo.durata=Date.now()-attivo.inizio+tot;
 tiroT.push(setTimeout(()=>svelaEsito(c,m,orig,o),rot));
 tiroT.push(setTimeout(()=>c.classList.add('via'),tot-T.uscita));
 tiroT.push(setTimeout(saltaTiro,tot));
};
/* carta dell'incontro o titolo di scena aperti (#ov): i dadi aspettano, altrimenti il primo attacco nemico copre la carta */
let attesaCarta=null;
const cartaAperta=()=>{const o=document.getElementById&&document.getElementById('ov');return Boolean(o&&o.classList&&o.classList.contains&&o.classList.contains('on'))};
const prossimoTiro=()=>{
 if(attesaCarta)return;
 if(coda.length&&cartaAperta()){attesaCarta=setTimeout(()=>{attesaCarta=null;if(!attivo)prossimoTiro()},150);return}
 const voce=coda.shift();if(!voce){batchTot=0;batchIdx=0;return}
 batchIdx++;
 const cnt=batchTot>1?`${batchIdx} / ${batchTot}`:'';
 const {m,orig,opz}=voce,o=opz||tiroOpz;
 /* tiro di un mostro: niente scossa né Avanti, il dado parte da solo e dopo AUTO_AVANTI_MS passa al successivo */
 let auto=false;try{auto=Boolean(o.automatico&&o.automatico(orig))}catch(x){}
 const folla=auto&&Boolean(o.folla);
 const T=durataTiro(coda.length+(coda.length>=2?2:1),folla),rid=ridotto(),conDado=m.dadi.length>0,rot=conDado&&!rid?T.rotazione:0;
 /* se dietro c'è già la fila, i tiri dei mostri passano con il dado rapido: nessuno aspetta mezzo minuto */
 const svelto=auto&&(folla||coda.length>=2);
 const usaFisico=conDado&&!rid&&!folla&&!(auto&&coda.length>=2)&&Boolean(m.dadi[0]&&root.WebGLRenderingContext);
 const aspettaScossa=usaFisico&&!auto&&deveAspettareScossa();
 const c=document.createElement('div');
 c.className='tiro-carta'+(rid?' rid':'')+(usaFisico?' solo3d':'')+(aspettaScossa?' attesa-scossa':'');
 if(usaFisico&&c.classList)c.classList.add('solo3d');
 if(aspettaScossa&&c.classList)c.classList.add('attesa-scossa');
 c.setAttribute('role','status');c.setAttribute('aria-live','polite');
 c.innerHTML=cartaHtml(m,usaFisico,aspettaScossa,cnt);
 contenitore().appendChild(c);
 attivo={el:c,m,orig,o,auto,inizio:Date.now(),durata:T.totale,attesaUtente:usaFisico,lanciato:false,fermo:false,fermoDa:0,colpoDa:0,svelto};D3.tiriMostrati++;
 if(usaFisico){
  /* un solo dado fisico 3D per tiro: se Scuoti è attivo aspetta lo scuotimento (o "Lancia ora"), poi atterra e resta visibile MIO_AVANTI_MS; «Avanti» lo chiude prima.
     Non deve mai aspettare un tocco: chi gioca senza premerlo si ritrovava tutti i tiri dopo fermi in fila, e i caduti in piedi */
  const lancia=()=>{
   if(!attivo||attivo.el!==c||attivo.lanciato)return;
   attivo.lanciato=true;
   fermaScossa();
   c.classList.remove('attesa-scossa');
   c.classList.add('lanciando');
   const msg=c.querySelector&&c.querySelector('.tiro-scossa-msg');
   if(msg&&msg.parentNode)msg.parentNode.removeChild(msg);
   const btn=c.querySelector&&c.querySelector('.tiro-avanti');
   if(btn){btn.textContent='Lancio...';btn.disabled=true}
   if(o.suono)try{o.suono('dado_lancio',.7)}catch(x){}
   D3.fisico(m.dadi[0].n).then(ok=>{
    if(!attivo||attivo.el!==c)return;
    attivo.fermo=true;
    if(ok){svelaEsito(c,m,orig,o);attivo.attesaUtente=false;attivo.durata=Date.now()-attivo.inizio+(auto?D3.AUTO_AVANTI_MS:D3.MIO_AVANTI_MS);tiroT.push(setTimeout(()=>{if(attivo&&attivo.el===c)saltaTiro()},auto?D3.AUTO_AVANTI_MS:D3.MIO_AVANTI_MS))}
    else{attivo.attesaUtente=false;c.classList.remove('solo3d','lanciando');avvia2D(c,m,orig,o,T,rot)}
   });
  };
  c.addEventListener('click',()=>{
   if(!attivo||attivo.el!==c)return;
   if(!attivo.lanciato)lancia();
   else if(attivo.fermo||c.classList.contains('fermo'))saltaTiro();
  });
  if(aspettaScossa){
   stopScossa=ascoltaScossa(lancia);
  }else{
   lancia();
  }
 }else{
  if(conDado&&o.suono)try{o.suono('dado_lancio',.7)}catch(x){}
  c.addEventListener('click',saltaTiro);
  avvia2D(c,m,orig,o,T,rot);
 }
};
D3.tiriMostrati=0;
const VELO_MS=1500; /* quanto resta il numero grande nello scontro, prima che si veda il colpo */
D3.VELO_MS=VELO_MS;
D3.AUTO_AVANTI_MS=2200; /* quanto resta visibile il dado di un mostro prima del tiro dopo: numero, poi colpo sulla mappa */
D3.MIO_AVANTI_MS=2600; /* il tuo: il tempo di leggere numero ed esito */
const CADE_MS=700; /* dopo l'atterraggio il colpito resta ancora un attimo: si vede il gesto, poi cade */
const smaltisci=tieniAttivo=>{
 const resto=(!tieniAttivo&&attivo&&!attivo.fermoDa?[{m:attivo.m,orig:attivo.orig,opz:attivo.o}]:[]).concat(coda);
 if(tieniAttivo){coda=[];batchTot=batchIdx}else chiudiTiro();
 for(const v of resto)if(v.opz&&v.opz.onAtterra)try{v.opz.onAtterra(v.m,v.orig)}catch(x){}
};
/* tiri non ancora raccontati: quelli in fila e quello in aria (o appena fermo) */
D3.sospesi=()=>(attivo&&(!attivo.colpoDa||Date.now()-attivo.colpoDa<CADE_MS)?[attivo.orig]:[]).concat(coda.map(v=>v.orig));
/* Pedine da disegnare finché i dadi rotolano: chi è già caduto resta in piedi solo se il SUO tiro è sospeso
   e solo se nessuno ha preso la sua casella. Mai due figure nella stessa casella. La Vita resta quella di prima, con la stessa regola. */
D3.pedineInCampo=(vive,prima,sospeso)=>{
 const ids=new Set(vive.map(p=>p.id)),prese=new Set(vive.map(p=>p.x+','+p.y)),hp=new Map(prima.map(p=>[p.id,p.hp])),caduti=[];
 for(const p of prima.slice().reverse()){
  const k=p.x+','+p.y;
  if(p.tipo!=='mostro'||ids.has(p.id)||!sospeso(p.id)||prese.has(k))continue;
  prese.add(k);caduti.unshift({...p,turno:false,cade:true});
 }
 return vive.map(p=>hp.has(p.id)&&sospeso(p.id)?{...p,hp:hp.get(p.id)}:p).concat(caduti);
};
D3.mostraTiri=(eventi,opz={})=>{
 if(typeof document==='undefined')return 0;
 const nuovi=tiriDaMostrare(eventi).map(orig=>({m:modelloTiro(orig,opz.nome,opz.lato),orig,opz}));
 if(!nuovi.length)return 0;
 tiroOpz=opz;
 /* il giocatore ha già fatto la mossa dopo: il suo tiro fermo si chiude, quelli ancora in fila mostrano subito i loro numeri. Così la fila non cresce mai oltre l'ultima mossa */
 const suo=v=>{try{return Boolean(v.opz.automatico)&&!v.opz.automatico(v.orig)}catch(x){return false}};
 if(attivo&&attivo.fermoDa&&!attivo.auto&&!coda.length)togliCarta();
 else if((attivo||coda.length)&&nuovi.some(suo))smaltisci(attivo&&!attivo.auto&&!attivo.fermoDa);
 if(!attivo&&!coda.length){batchTot=nuovi.length;batchIdx=0}
 else{batchTot+=nuovi.length}
 coda=coda.concat(nuovi);
 const appeso=attivo&&(!attivo.el.parentNode||(!attivo.attesaUtente&&Date.now()-attivo.inizio>attivo.durata+GUARDIA_MS));
 if(appeso)togliCarta();
 if(!attivo)prossimoTiro();
 return nuovi.length;
};
D3.inCoda=()=>coda.length+(attivo?1:0);
D3.chiudiTiro=()=>chiudiTiro(true);
/* a scontro finito contano solo gli ultimi tiri: il resto della fila si salta */
D3.soloUltimi=n=>{if(coda.length>n){coda=coda.slice(-n);batchTot=batchIdx+coda.length}};
root.SQ_DADO3D=D3;
})(this);
