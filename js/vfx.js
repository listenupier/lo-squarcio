/* Baratro — effetti di combattimento ("juice").
   Un canvas fisso sopra il tavolo disegna fendenti, scintille, sangue, onde d'urto, raggi e cenere.
   La carta colpita reagisce in 3D: blocco d'impatto (hit-stop), contraccolpo in profondità, lampo, tremito.
   Gli eventi arrivano dalle regole in S.vfx (solo presentazione). Nessuna dipendenza. */
(function(root){
const RID=matchMedia('(prefers-reduced-motion: reduce)').matches;
let cv,cx,W=0,H=0,DPR=1,parts=[],strokes=[],rings=[],beams=[],impatti=[],disegni=[],raf=0,visto=null,coda=[],occupato=false;
const rnd=(a,b)=>a+Math.random()*(b-a);
function tela(){
 if(cv&&cv.isConnected)return;
 cv=document.createElement('canvas');cv.id='vfx';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);cx=cv.getContext('2d');
 const fit=()=>{DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px'};
 fit();addEventListener('resize',fit);
}
const SFX=()=>root.SQ_SFX;
const suona=(k,v=1)=>{try{SFX()?.play(k,v)}catch(e){}};
const vibra=ms=>{try{navigator.vibrate?.(ms)}catch(e){}};
const box=el=>{if(!el)return null;const r=el.getBoundingClientRect();if(r.bottom<0||r.top>H||r.width===0)return null;return {x:r.left+r.width/2,y:r.top+r.height*.42,w:r.width,h:r.height,r}};
const escSel=s=>typeof CSS!=='undefined'&&CSS.escape?CSS.escape(String(s)):String(s).replace(/["\\]/g,'\\$&');
const elN=uid=>uid!=null?document.querySelector(`.carta.nem[data-t="${escSel(uid)}"]`):null;
const elP=id=>id!=null?(document.querySelector(`.pedina[data-p="${escSel(id)}"] .anello`)||document.querySelector(`#fascia5e .fg-pg[data-id="${escSel(id)}"]`)):null;
const fonte=()=>{const m=document.querySelector('.mano');const r=m?.getBoundingClientRect();return r&&r.top<H?{x:W/2,y:Math.min(H-40,r.top+30)}:{x:W/2,y:H-70}};

/* ---------- primitive ---------- */
function scintille(x,y,n,col,vel=7,grav=.25,vita=[18,34],dim=[1.2,2.6]){for(let i=0;i<n;i++){const a=rnd(0,Math.PI*2),v=rnd(vel*.3,vel);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rnd(0,2),g:grav,t:0,T:rnd(...vita),s:rnd(...dim),col,tipo:'sc'})}}
function sangue(x,y,n,dir=0){for(let i=0;i<n;i++){const a=dir+rnd(-1.1,1.1),v=rnd(2,9);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rnd(1,4),g:.38,t:0,T:rnd(28,55),s:rnd(1.6,4.2),col:'#8e0d14',tipo:'go'})}}
function cenere(r,n){for(let i=0;i<n;i++)parts.push({x:rnd(r.left,r.right),y:rnd(r.top,r.bottom),vx:rnd(-.6,.6),vy:rnd(-2.2,-.6),g:-.02,t:0,T:rnd(45,90),s:rnd(1,3.2),col:Math.random()<.3?'#a19d97':'#2e2e30',tipo:'ce'})}
function polvere(x,y,n){for(let i=0;i<n;i++){const a=rnd(Math.PI,Math.PI*2),v=rnd(1,4);parts.push({x:x+rnd(-20,20),y:y+rnd(-6,6),vx:Math.cos(a)*v,vy:Math.sin(a)*v*.4,g:-.01,t:0,T:rnd(30,60),s:rnd(8,18),col:'rgba(120,117,114,',tipo:'fu'})}}
function motes(x,y,n,col,su=true){for(let i=0;i<n;i++)parts.push({x:x+rnd(-28,28),y:y+rnd(-10,24),vx:rnd(-.4,.4),vy:su?rnd(-2.4,-.8):rnd(-.5,.5),g:0,t:0,T:rnd(40,75),s:rnd(1.5,3.5),col,tipo:'mo'})}
/* traccia di un fendente: curva di Bézier che si disegna e svanisce */
function fendente(x0,y0,x1,y1,cx1,cy1,larg,col,dur=10,core='#fcf8f2'){strokes.push({x0,y0,x1,y1,cx1,cy1,larg,col,core,t:0,T:dur+14,dur})}
function impatto(x,y,R,col='#faf6f0',n=26){impatti.push({x,y,R,col,n,t:0,T:12,rot:Math.random()*6})}
function anello(x,y,R,col,larg=6,T=22){rings.push({x,y,R,col,larg,t:0,T})}
function raggio(x0,y0,x1,y1,col,larg,T=24){beams.push({x0,y0,x1,y1,col,larg,t:0,T})}
function scuoti(k){if(RID)return;const a=document.getElementById('app');if(!a)return;a.animate([{transform:'translate(0,0)'},{transform:`translate(${k*-6}px,${k*4}px)`},{transform:`translate(${k*5}px,${k*-3}px)`},{transform:`translate(${k*-3}px,${k*2}px)`},{transform:'translate(0,0)'}],{duration:260+k*60,easing:'cubic-bezier(.2,.8,.3,1)'})}
function lampo(col,a=.35,ms=180){const d=document.createElement('div');d.className='vfx-lampo';d.style.background=col;document.body.appendChild(d);d.animate([{opacity:a},{opacity:0}],{duration:ms,easing:'ease-out'}).onfinish=()=>d.remove()}
function scritta(x,y,txt,cls){const d=document.createElement('div');d.className='vfx-num '+(cls||'');d.textContent=txt;d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);
 d.animate([{transform:'translate(-50%,-30%) scale(.4)',opacity:0},{transform:'translate(-50%,-90%) scale(1.25)',opacity:1,offset:.18},{transform:'translate(-50%,-110%) scale(1)',opacity:1,offset:.6},{transform:'translate(-50%,-170%) scale(.95)',opacity:0}],{duration:cls==='crit'?1500:1100,easing:'cubic-bezier(.2,.9,.3,1)'}).onfinish=()=>d.remove()}
/* reazione 3D della carta: hit-stop, contraccolpo in profondità dalla direzione del colpo, lampo bianco */
function contraccolpo(el,forza=1,dir=1,morto=false){if(!el)return;el.style.transformOrigin='50% 90%';
 if(RID){el.animate([{filter:'brightness(2.2)'},{filter:'none'}],{duration:160});return}
 const k=forza;
 el.animate([
  {transform:'perspective(700px)',filter:'none'},
  {transform:`perspective(700px) translateZ(${-8*k}px)`,filter:'brightness(3) saturate(0)',offset:.04},
  {transform:`perspective(700px) translateZ(${-8*k}px)`,filter:'brightness(3) saturate(0)',offset:.16},
  {transform:`perspective(700px) translate3d(${dir*10*k}px,${-4*k}px,${-60*k}px) rotateY(${dir*-22*k}deg) rotateX(${8*k}deg) rotateZ(${dir*4*k}deg)`,filter:'brightness(1.3) sepia(.4) hue-rotate(-30deg) saturate(2)',offset:.34},
  {transform:`perspective(700px) translate3d(${dir*-3*k}px,0,${-10*k}px) rotateY(${dir*6*k}deg)`,filter:'none',offset:.7},
  {transform:'perspective(700px)',filter:'none'}],{duration:520+120*k,easing:'cubic-bezier(.2,.7,.25,1)'});
 if(morto)setTimeout(()=>{const r=el.getBoundingClientRect();cenere(r,90);suona('caduta',.9);
  el.animate([{transform:'perspective(700px)',opacity:1,filter:'none'},{transform:'perspective(700px) rotateX(-12deg) translateZ(20px)',filter:'brightness(1.8) sepia(1) hue-rotate(-20deg)',opacity:1,offset:.25},{transform:'perspective(700px) rotateX(78deg) translateY(30px) translateZ(-120px)',filter:'brightness(.2) sepia(1)',opacity:0}],{duration:1100,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'})},420)}
function ferita(el){if(!el)return;if(RID)return;el.animate([{transform:'scale(1)',filter:'none'},{transform:'scale(.86) rotate(-6deg)',filter:'brightness(2.4) saturate(0)',offset:.12},{transform:'scale(1.06) rotate(3deg)',filter:'sepia(1) hue-rotate(-40deg) saturate(4)',offset:.35},{transform:'scale(1)',filter:'none'}],{duration:620,easing:'cubic-bezier(.2,.8,.3,1)'})}

/* ---------- gli effetti ---------- */
const FX={
 taglio(e,t,s){ /* pugnali: tre tagli rapidi incrociati */
  const n=e.crit?4:3;for(let i=0;i<n;i++)setTimeout(()=>{const a=rnd(-.9,.9),L=t.w*.75;fendente(t.x-Math.cos(a)*L/2,t.y-Math.sin(a)*L/2-20,t.x+Math.cos(a)*L/2,t.y+Math.sin(a)*L/2+20,t.x+rnd(-14,14),t.y+rnd(-14,14),7,'#d8273a',6);scintille(t.x,t.y,10,'#e9e5df',6);suona('colpo_lama',.7)},i*85);
  return {ritardo:n*85,forza:e.crit?1.2:.7,sangue:14}},
 fendente(e,t){ /* lama lunga: un arco ampio */
  fendente(t.x-t.w*.85,t.y-t.h*.45,t.x+t.w*.8,t.y+t.h*.35,t.x+t.w*.35,t.y-t.h*.55,e.crit?22:e.osso?11:15,e.osso?'#a89a80':'#c81e2c',9,e.osso?'#fff6e2':undefined);setTimeout(()=>{scintille(t.x,t.y,24,'#e1ddd7',9);suona('colpo_lama',1)},70);
  return {ritardo:90,forza:e.crit?1.5:1,sangue:22}},
 mazzata(e,t){ /* ascia, bastone: calata dall'alto, onda d'urto, polvere, crepe */
  fendente(t.x+12,t.y-t.h*.9,t.x-4,t.y+t.h*.2,t.x+t.w*.4,t.y-t.h*.5,e.crit?26:19,'#757576',8,'#f6f2ec');
  setTimeout(()=>{anello(t.x,t.y+t.h*.2,t.w*.9,'rgba(239,234,226,',8,24);polvere(t.x,t.y+t.h*.35,14);scintille(t.x,t.y,18,'#d5d1cb',8,.4);crepe(t);suona('colpo_duro',1);vibra(60)},90);
  return {ritardo:110,forza:e.crit?1.8:1.35,sangue:16,scuoti:1.4}},
 freccia(e,t){const f=e.da||fonte();const d=Math.hypot(t.x-f.x,t.y-f.y);const T=Math.max(10,Math.min(18,d/35));
  parts.push({x:f.x,y:f.y,vx:(t.x-f.x)/T,vy:(t.y-f.y)/T,g:0,t:0,T,s:3,col:'#e6e2dc',tipo:'fr',tx:t.x,ty:t.y});suona('mancato',.5);
  setTimeout(()=>{scintille(t.x,t.y,16,'#e7e3dd',7);suona('colpo_lama',.9)},T*16);return {ritardo:T*16+10,forza:e.crit?1.3:.9,sangue:12}},
 pugno(e,t){anello(t.x,t.y,t.w*.45,'rgba(239,234,226,',5,16);scintille(t.x,t.y,10,'#eeeae4',5);suona('colpo_duro',.7);return {ritardo:30,forza:.7,sangue:6}},
 arcano(e,t){ /* lumite: raggio verde-acqua dalla mano al bersaglio */
  const f=e.da||fonte(),[r,m,c]=e.osso?['rgba(236,222,196,','#efe4cc','#fff3da']:['rgba(95,224,191,','#7ff5d6','#9ffff0'];raggio(f.x,f.y,t.x,t.y,r,e.crit?16:11,30);motes(f.x,f.y,18,m,true);suona('magia',1);
  setTimeout(()=>{anello(t.x,t.y,t.w*.75,r,7,26);scintille(t.x,t.y,30,c,8,.05,[24,44]);lampo(e.osso?'#e9dcc0':'#5fe0bf',.18,260)},220);
  return {ritardo:240,forza:e.crit?1.4:1,sangue:0}},
 onda(e,t,s,tutti){ /* area: onda orizzontale che attraversa tutti i nemici */
  const xs=tutti.map(b=>b.x),y=tutti.length?tutti.reduce((a,b)=>a+b.y,0)/tutti.length:t.y;
  fendente(Math.min(...xs,t.x)-120,y+20,Math.max(...xs,t.x)+120,y-10,W/2,y-80,18,'#d0353c',12);suona('colpo_lama',1);setTimeout(()=>tutti.forEach(b=>scintille(b.x,b.y,12,'#e1ddd7',7)),120);
  return {ritardo:140,forza:1.1,sangue:10}},
 mancato(e,t){const lato=Math.random()<.5?-1:1;fendente(t.x+lato*t.w*.9,t.y-t.h*.6,t.x+lato*t.w*.55,t.y+t.h*.6,t.x+lato*t.w*1.1,t.y,6,'rgba(176,171,165,.7)',8,'rgba(255,255,255,.6)');
  suona('mancato',1);setTimeout(()=>scritta(t.x,t.y-t.h*.25,'Mancato','miss'),60);
  const el=elN(e.a);el&&!RID&&el.animate([{transform:'translateX(0)'},{transform:`translateX(${-lato*14}px) rotate(${-lato*4}deg)`,offset:.3},{transform:'translateX(0)'}],{duration:420,easing:'ease-out'});return null},
 artiglio(e,t,s){ /* il mostro ferisce un condannato: tre graffi sul medaglione, lampo rosso */
  for(let i=0;i<3;i++)fendente(t.x-28+i*14,t.y-38,t.x-12+i*14,t.y+38,t.x-6+i*14,t.y,5,'#b01722',6);
  setTimeout(()=>{sangue(t.x,t.y,e.crit?26:14,Math.PI/2);lampo('#7e0f15',e.crit?.45:.28,320);suona(e.crit?'critico':'colpo_duro',.9);vibra(e.crit?[60,40,90]:70);scritta(t.x,t.y-10,'−'+e.dn,e.crit?'crit ferita':'ferita');ferita(elP(e.a));scuoti(e.crit?1.6:1)},60);
  return null},
 parato(e,t){anello(t.x,t.y,46,'rgba(176,171,165,',4,16);scintille(t.x,t.y,8,'#cac6c0',4);suona('scudo',.6);return null},
 /* l'armatura ferma il colpo: lampo di ferro dalla parte di chi attacca, scintille che rimbalzano indietro */
 parata(e,t){const f=e.da||{x:t.x+60,y:t.y},l=Math.hypot(f.x-t.x,f.y-t.y)||1,ux=(f.x-t.x)/l,uy=(f.y-t.y)/l,x=t.x+ux*22,y=t.y+uy*14+18,a=Math.atan2(uy,ux);
  impatto(x,y,24,'#fff3da',0);fendente(x-uy*34,y+ux*34,x+uy*34,y-ux*34,x+ux*26,y+uy*26,9,'#cfc3a8',7,'#fffaf0');
  for(let i=0;i<20;i++){const b=a+rnd(-.9,.9),v=rnd(3,9);parts.push({x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v-rnd(0,3),g:.3,t:0,T:rnd(16,32),s:rnd(1.2,2.6),col:'#f3e3bd',tipo:'sc'})}
  suona('scudo',.8);vibra(20);return null},
 scudo(e,t,s,tutti){(tutti.length?tutti:[t]).forEach((b,i)=>setTimeout(()=>{anello(b.x,b.y,52,'rgba(176,171,165,',5,26);anello(b.x,b.y,34,'rgba(239,234,226,',3,20)},i*70));suona('scudo',1);return null},
 cura(e,t,s,tutti){(tutti.length?tutti:[t]).forEach(b=>{motes(b.x,b.y,22,e.osso?'#efe4cc':'#6fc79a',true);anello(b.x,b.y,40,e.osso?'rgba(236,222,196,':'rgba(58,168,115,',3,30)});suona('cura',1);return null},
 luce(e,t,s,tutti){lampo('#f6f2ec',.3,500);(tutti.length?tutti:[t]).forEach(b=>motes(b.x,b.y,26,'#ffffff',true));suona('campana',.6);return null},
 buio(e,t,s,tutti){(tutti.length?tutti:[t]).forEach(b=>{for(let i=0;i<14;i++)parts.push({x:b.x+rnd(-40,40),y:b.y+rnd(-50,50),vx:rnd(-.5,.5),vy:rnd(-.6,.2),g:0,t:0,T:rnd(50,80),s:rnd(16,30),col:'rgba(4,4,5,',tipo:'fu'})});suona('magia',.7);lampo('#000',.4,500);return null}
};
/* ---------- numero fluttuante (danno, cura) sul canvas: pronto per gli eventi strutturati del combattimento ----------
   Uno "sprite" di testo leggero: compare con un piccolo scatto, sale con ease-out, svanisce. Con "riduci movimento" resta fermo. */
const NUM_MS=900;
function statoNumero(t){const u=Math.max(0,Math.min(1,t)),e=1-Math.pow(1-u,3);
 return {dy:RID?0:(-42*e||0),alpha:u<.15?u/.15:u<.55?1:(1-u)/.45,scala:RID?1:(u<.2?.7+1.5*u:1)}}
/* mappa v4: osso e un solo rosso. I danni ai tuoi sono rossi, quelli che fai color osso, la cura osso con il più */
function stileNumero4(valore,o){
 if(o.tipo==='mancato')return {testo:{parata:'Parato',schivata:'Schivato'}[o.difesa]||'Mancato',col:'#d8ccb4',px:24,corsivo:true,ms:1150};
 if(o.tipo==='cura')return {testo:'+'+Math.abs(valore|0),col:'#fff0cf',px:36,ms:1250};
 const n='−'+Math.abs(valore|0);
 return o.crit?{testo:n,col:o.nemico?'#fff6e6':'#e23a40',px:58,sopra:'Critico',ms:1600}:{testo:n,col:o.nemico?'#f3e8d2':'#e23a40',px:o.nemico?38:46,...(o.chi?{sopra:o.chi}:{}),ms:1500};
}
function stileNumero(valore,o={}){
 if(o.osso&&o.tipo!=='parola')return stileNumero4(valore,o);
 if(o.tipo==='mancato')return {testo:'mancato',col:'#888480',px:18};
 if(o.tipo==='parola')return {testo:String(valore),col:'#E9C77B',px:20};
 const cura=o.tipo==='cura';
 return {testo:(cura?'+':'−')+Math.abs(valore|0),col:cura?'#4EB869':(o.crit?'#EFEAE2':'#EC7A7E'),px:o.crit?34:26};
}
function numeroFluttuante(x,y,valore,o={}){tela();const st=stileNumero(valore,o);parts.push({x,y,vx:0,vy:0,g:0,t:0,s:0,tipo:'nu',osso:Boolean(o.osso),...st,T:Math.round((st.ms||NUM_MS)/16.7)});avvia()}
/* v4: il numero salta fuori, ricade un poco, resta il tempo di leggerlo e se ne va */
function saltoNumero(t){const u=Math.max(0,Math.min(1,t));if(RID)return {dy:-20,alpha:u<.85?1:(1-u)/.15,scala:1};
 const su=u<.16?1-Math.pow(1-u/.16,2):1,ricade=u<.16?0:u<.3?Math.sin((u-.16)/.14*Math.PI):0;
 return {dy:-34*su+7*ricade-(u>.72?(u-.72)*60:0),alpha:u<.05?u/.05:u<.74?1:(1-u)/.26,scala:u<.1?.4+u*10:u<.24?1.4-(u-.1)/.14*.4:1}}
/* Effetti di colpo proiettati direttamente su un punto schermo (es. casella del tabellone 3D nello scontro 5e) */
const MAPPA_STILE_5E={lama:'fendente',arco:'freccia',arcano:'arcano',cura:'cura',scudo:'scudo',mancato:'mancato',parata:'parata'};
function colpoSuPunto(x,y,tipo='lama',opz={}){
 if(RID||!Number.isFinite(x)||!Number.isFinite(y))return false;
 tela();
 const k=MAPPA_STILE_5E[tipo]||'fendente',f=FX[k];
 if(!f)return false;
 const t={x,y,w:72,h:72},e={k,crit:Boolean(opz.crit),dn:opz.dn||0,da:opz.da||null,osso:Boolean(opz.osso)};
 if(k==='mancato'){
  /* solo arco del colpo a vuoto: testo e suono li gestiscono numeroFluttuante e dado3d */
  const lato=Math.random()<.5?-1:1;
  fendente(t.x+lato*t.w*.7,t.y-t.h*.5,t.x+lato*t.w*.4,t.y+t.h*.5,t.x+lato*t.w*.9,t.y,5,'rgba(136,132,128,.65)',7,'rgba(239,234,226,.5)');
  avvia();
  return true;
 }
 const r=f(e,t,e,[t]);
 avvia();
 if(r){
  setTimeout(()=>{
   impatto(t.x,t.y,k==='arcano'?44:(e.crit?54:36),k==='arcano'&&!opz.osso?'#3fe0c8':'#dcd8d2',e.crit?22:10);
   if(r.sangue)sangue(t.x,t.y,Math.round(r.sangue*(e.crit?1.4:.8)),Math.random()<.5?0:Math.PI);
   scuoti((r.scuoti||.6)*(e.crit?1.35:1));
   avvia();
  },r.ritardo||60);
 }
 return true;
}
function crepe(t){for(let i=0;i<5;i++){const a=rnd(0,Math.PI*2),L=rnd(t.w*.25,t.w*.55);let x=t.x,y=t.y+t.h*.15;const pts=[[x,y]];for(let k=0;k<4;k++){x+=Math.cos(a+rnd(-.5,.5))*L/4;y+=Math.sin(a+rnd(-.5,.5))*L/4;pts.push([x,y])}parts.push({x:0,y:0,vx:0,vy:0,g:0,t:0,T:40,s:2,col:'#111113',tipo:'cr',pts})}}

/* ---------- ciclo di disegno ---------- */
function bez(s,u){const a=1-u;return [a*a*s.x0+2*a*u*s.cx1+u*u*s.x1,a*a*s.y0+2*a*u*s.cy1+u*u*s.y1]}
/* Le vite degli effetti sono in fotogrammi da 60 al secondo: se il telefono ne disegna meno (risparmio energetico,
   scheda in secondo piano) si avanza di più passi, così «mancato» e i numeri non restano a terra. */
const FOTOGRAMMA_MS=16.7,PASSO_MAX=30;
const passoFrame=dt=>Number.isFinite(dt)&&dt>FOTOGRAMMA_MS?Math.min(PASSO_MAX,dt/FOTOGRAMMA_MS):1;
let ultimoFrame=0;
function frame(ora){
 const adesso=Number.isFinite(ora)?ora:performance.now(),passo=ultimoFrame?passoFrame(adesso-ultimoFrame):1;ultimoFrame=adesso;
 cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);
 disegnaTutti(passo*FOTOGRAMMA_MS);
 /* fendenti */
 for(const s of strokes){s.t+=passo;const testa=Math.min(1,s.t/s.dur),coda=Math.max(0,(s.t-s.dur*.45)/(s.T-s.dur*.45)),al=1-Math.max(0,(s.t-s.dur)/(s.T-s.dur));
  if(coda>=testa)continue;const N=22;
  for(const [col,lw,blend] of [[s.col,s.larg,'lighter'],[s.core,s.larg*.32,'source-over']]){cx.globalCompositeOperation=blend;cx.shadowColor=blend==='lighter'?s.col:'transparent';cx.shadowBlur=blend==='lighter'?18:0;
   for(let i=0;i<N;i++){const u0=coda+(testa-coda)*i/N,u1=coda+(testa-coda)*(i+1)/N,[x0,y0]=bez(s,u0),[x1,y1]=bez(s,u1),f=Math.sin(Math.PI*(i+.5)/N);
    cx.strokeStyle=col;cx.globalAlpha=Math.max(0,al)*(.35+.65*f);cx.lineWidth=Math.max(.5,lw*f);cx.lineCap='round';cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x1,y1);cx.stroke()}}}
 cx.shadowBlur=0;strokes=strokes.filter(s=>s.t<s.T);
 /* impatto in stile manga: stella di luce e linee d'inchiostro radiali */
 for(const k of impatti){k.t+=passo;const u=k.t/k.T,a=1-u;cx.save();cx.translate(k.x,k.y);
  cx.globalCompositeOperation='source-over';cx.globalAlpha=a*.9;cx.fillStyle='#060608';for(let i=0;i<k.n;i++){const an=k.rot+i*Math.PI*2/k.n+((i*7)%3)*.05,r0=k.R*(.55+.25*((i*13)%5)/5),r1=k.R*(1.9+.6*((i*11)%4)/4);cx.beginPath();cx.moveTo(Math.cos(an-.025)*r0,Math.sin(an-.025)*r0*.8);cx.lineTo(Math.cos(an)*r1,Math.sin(an)*r1*.8);cx.lineTo(Math.cos(an+.025)*r0,Math.sin(an+.025)*r0*.8);cx.fill()}
  if(k.t<5){cx.globalCompositeOperation='lighter';cx.globalAlpha=1-k.t/5;cx.fillStyle=k.col;cx.beginPath();const P=9;for(let i=0;i<P*2;i++){const r=(i%2?k.R*.22:k.R*.95)*(1+k.t*.12),an=k.rot+i*Math.PI/P;i?cx.lineTo(Math.cos(an)*r,Math.sin(an)*r):cx.moveTo(Math.cos(an)*r,Math.sin(an)*r)}cx.closePath();cx.fill()}
  cx.restore()}
 impatti=impatti.filter(k=>k.t<k.T);
 /* raggi */
 cx.globalCompositeOperation='lighter';
 for(const b of beams){b.t+=passo;const u=b.t/b.T,a=u<.2?u/.2:1-(u-.2)/.8,ex=b.x0+(b.x1-b.x0)*Math.min(1,u*3),ey=b.y0+(b.y1-b.y0)*Math.min(1,u*3);
  for(const [w,al] of [[b.larg*2.6,.18],[b.larg,.5],[b.larg*.3,1]]){cx.strokeStyle=al===1?'rgba(235,255,250,'+a+')':b.col+(a*al)+')';cx.lineWidth=w*(1+.15*Math.sin(b.t*1.7));cx.lineCap='round';cx.beginPath();cx.moveTo(b.x0,b.y0);
   const segs=10;for(let i=1;i<=segs;i++){const k=i/segs;cx.lineTo(b.x0+(ex-b.x0)*k+(i<segs?rnd(-3,3):0),b.y0+(ey-b.y0)*k+(i<segs?rnd(-3,3):0))}cx.stroke()}}
 beams=beams.filter(b=>b.t<b.T);
 /* anelli d'urto */
 for(const r of rings){r.t+=passo;const u=r.t/r.T,e=1-Math.pow(1-u,3);cx.strokeStyle=r.col+(1-u)+')';cx.lineWidth=r.larg*(1-u)+.5;cx.beginPath();cx.ellipse(r.x,r.y,r.R*e,r.R*e*.55,0,0,Math.PI*2);cx.stroke()}
 rings=rings.filter(r=>r.t<r.T);
 /* particelle */
 for(const p of parts){p.t+=passo;p.vx*=.97;p.vy=p.vy*.97+p.g;p.x+=p.vx;p.y+=p.vy;const u=Math.min(1,p.t/p.T),a=1-u; /* fotogramma in ritardo: senza limite il raggio va sotto zero e gli effetti si fermano */
  if(p.tipo==='sc'||p.tipo==='mo'){cx.globalCompositeOperation='lighter';cx.globalAlpha=a;cx.strokeStyle=p.col;cx.lineWidth=p.s;cx.lineCap='round';cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*2.2,p.y-p.vy*2.2);cx.stroke()}
  else if(p.tipo==='br'){cx.globalCompositeOperation='source-over';cx.globalAlpha=a;cx.fillStyle=p.col;cx.beginPath();cx.arc(p.x,p.y,p.s*(.4+.6*a),0,Math.PI*2);cx.fill()}
  else if(p.tipo==='sg'){cx.save();cx.globalCompositeOperation='source-over';cx.globalAlpha=Math.min(1,a*2);cx.fillStyle=p.col;cx.translate(p.x,p.y);cx.rotate(p.rot+p.t*.2);cx.beginPath();cx.moveTo(p.s,0);cx.lineTo(-p.s*.5,-p.s*.35);cx.lineTo(-p.s*.6,p.s*.3);cx.closePath();cx.fill();cx.restore()}
  else if(p.tipo==='go'){cx.globalCompositeOperation='source-over';cx.globalAlpha=Math.min(1,a*1.6);cx.fillStyle=p.col;cx.beginPath();cx.ellipse(p.x,p.y,p.s,p.s*(1+Math.min(1.6,Math.abs(p.vy)*.25)),Math.atan2(p.vy,p.vx)-Math.PI/2,0,Math.PI*2);cx.fill()}
  else if(p.tipo==='ce'){cx.globalCompositeOperation=p.col==='#a19d97'?'lighter':'source-over';cx.globalAlpha=a;cx.fillStyle=p.col;cx.fillRect(p.x,p.y,p.s,p.s)}
  else if(p.tipo==='fu'){cx.globalCompositeOperation='source-over';const g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.s*(1+u));g.addColorStop(0,p.col+(.35*a)+')');g.addColorStop(1,p.col+'0)');cx.globalAlpha=1;cx.fillStyle=g;cx.beginPath();cx.arc(p.x,p.y,p.s*(1+u),0,Math.PI*2);cx.fill()}
  else if(p.tipo==='fr'){if(p.t>=p.T){p.t=p.T;continue}cx.globalCompositeOperation='lighter';cx.globalAlpha=1;cx.strokeStyle='rgba(239,234,226,.9)';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*3,p.y-p.vy*3);cx.stroke();cx.strokeStyle='rgba(220,215,208,.35)';cx.lineWidth=7;cx.stroke()}
  else if(p.tipo==='nu'){const st=(p.osso?saltoNumero:statoNumero)(p.t/p.T);cx.save();cx.globalCompositeOperation='source-over';cx.globalAlpha=st.alpha;cx.translate(p.x,p.y+st.dy);cx.scale(st.scala,st.scala);
   cx.font=p.osso?(p.corsivo?`italic 600 ${p.px}px "Playfair Display"`:`700 ${p.px}px "Noto Serif"`)+',Georgia,serif':`800 ${p.px}px "Cinzel",Georgia,serif`;cx.textAlign='center';cx.textBaseline='middle';cx.lineWidth=p.osso?7:4;cx.lineJoin='round';cx.strokeStyle='#070709';cx.strokeText(p.testo,0,0);cx.fillStyle=p.col;cx.fillText(p.testo,0,0);
   if(p.sopra){cx.font=`italic 700 ${Math.round(p.px*.38)}px "Playfair Display",Georgia,serif`;cx.strokeText(p.sopra,0,-p.px*.68);cx.fillStyle='#e23a40';cx.fillText(p.sopra,0,-p.px*.68)}cx.restore()}
  else if(p.tipo==='cr'){cx.globalCompositeOperation='source-over';cx.globalAlpha=Math.min(1,a*2);cx.strokeStyle=p.col;cx.lineWidth=2;cx.beginPath();p.pts.forEach(([x,y],i)=>i?cx.lineTo(x,y):cx.moveTo(x,y));cx.stroke()}}
 parts=parts.filter(p=>p.t<p.T);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';
 if(parts.length||strokes.length||rings.length||beams.length||impatti.length||disegni.length)raf=requestAnimationFrame(frame);else{raf=0;ultimoFrame=0;cx.clearRect(0,0,W,H)}
}
/* disegni con il loro tempo in millisecondi (js/colpi4.js): {dopo, ms, disegna(tela, t, dt)}. Ognuno parte da una tela pulita di trasformazioni */
function disegnaTutti(ms){for(const d of disegni){d.t+=ms;const t=d.t-(d.dopo||0);if(t<0||t>=d.ms)continue;cx.save();cx.globalAlpha=1;cx.globalCompositeOperation='source-over';try{d.disegna(cx,t,ms)}catch(e){d.t=Infinity;console.error('colpo',e)}cx.restore()}
 disegni=disegni.filter(d=>d.t-(d.dopo||0)<d.ms)}
function aggiungi(d){if(RID)return false;tela();disegni.push({...d,t:0});avvia();return true}
/* pezzi pronti per i colpi: la direzione è un angolo, così sangue e scintille vanno dalla parte opposta a chi colpisce */
const pezzi={impatto,anello,polvere,scuoti,sangue,
 brace:(x,y,col,k=1,v=1)=>{const a=rnd(0,Math.PI*2),f=rnd(0,v);parts.push({x,y,vx:Math.cos(a)*f,vy:Math.sin(a)*f-rnd(.1,.9),g:-.015,t:0,T:rnd(16,38),s:rnd(.7,1.7)*k,col,tipo:'br'})},
 fumo:(x,y,col,s=12,su=.6)=>parts.push({x,y,vx:rnd(-.3,.3),vy:rnd(-su,-su*.3),g:-.008,t:0,T:rnd(24,46),s,col,tipo:'fu'}),
 spruzzo:(x,y,n,dir,apre,col,vel)=>{for(let i=0;i<n;i++){const a=dir+rnd(-apre,apre),v=rnd(vel*.35,vel);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-rnd(0,2),g:.28,t:0,T:rnd(14,30),s:rnd(1.1,2.5),col,tipo:'sc'})}},
 scheggia:(x,y,dir,v,col,s)=>parts.push({x,y,vx:Math.cos(dir)*v,vy:Math.sin(dir)*v-1.5,g:.3,t:0,T:rnd(24,42),s,col,rot:rnd(0,6),tipo:'sg'})};
const avvia=()=>{tela();if(!raf)raf=requestAnimationFrame(frame)};

/* ---------- regia: un evento alla volta, dopo che il dado si è chiuso ---------- */
function gioca(e){
 tela();
 const pg=['artiglio','parato','scudo','cura','luce'].includes(e.k);
 const bersagli=[].concat(e.a).filter(x=>x!=null);
 const tutti=bersagli.map(b=>box(pg?elP(b):elN(b))).filter(Boolean);
 const t=tutti[0]||(pg?{x:W/2,y:110,w:90,h:90}:box(document.querySelector('.carta.nem:not(.morto)')));
 if(!t)return 0;
 const f=FX[e.k];if(!f)return 0;
 const r=f(e,t,e,tutti);avvia();
 if(r){ /* il colpo arriva: hit-stop, contraccolpo 3D, sangue, numero */
  setTimeout(()=>{const el=elN(bersagli[0]);const dir=Math.random()<.5?-1:1;
   contraccolpo(el,r.forza,dir,e.morto);impatto(t.x,t.y,Math.min(t.w,140)*(r.forza>1.1||e.crit?.62:.42),e.k==='arcano'?'#b8fff0':'#faf6f0',r.forza>1.1||e.crit?30:0);if(r.sangue)sangue(t.x,t.y,r.sangue*(e.crit?1.8:1),dir>0?0:Math.PI);
   scuoti((r.scuoti||.8)*(e.crit?1.5:1));if(e.crit){lampo('#fff',.2,160);scritta(t.x,Math.max(70,t.y-t.h*.3),'CRITICO','crit')}
   if(e.dn)scritta(t.x,t.y+(e.crit?t.h*.12:-t.h*.1),'−'+e.dn,e.crit?'crit dn':'dn');vibra(e.crit?[40,30,80]:35);avvia()},r.ritardo);
  return r.ritardo+(e.crit?720:520)+(e.morto?700:0)}
 return e.k==='artiglio'?620:420;
}
function prossimo(){
 if(occupato)return;const ov=document.getElementById('ov');
 if(ov&&ov.classList.contains('on')){setTimeout(prossimo,160);return}
 const e=coda.shift();if(!e)return;occupato=true;
 const dur=gioca(e);setTimeout(()=>{occupato=false;prossimo()},Math.max(120,dur*(coda.length>3?.5:1)));
}

/* ---------- animazioni del resto del gioco (dove hanno senso) ---------- */
const anim=(el,k,o)=>{if(!el||RID)return null;try{return el.animate(k,o)}catch(e){return null}};
/* sovrapposizioni: scena, capitolo, bottino, vittoria, sconfitta */
function ov(f,el){
 tela();const box=el.querySelector('.box');if(!box)return;const r=box.getBoundingClientRect(),c={x:r.left+r.width/2,y:r.top+r.height/2};
 if(f.k==='scena'||f.k==='carta'){ /* la carta viene girata sul tavolo: dal dorso alla faccia, in 3D */
  const cd=box.querySelector('.carta');
  anim(box,[{transform:'perspective(900px) translate3d(0,40vh,-200px) rotateX(55deg) rotateY(180deg)',opacity:0},{transform:'perspective(900px) translate3d(0,0,60px) rotateX(-6deg) rotateY(90deg)',opacity:1,offset:.45},{transform:'perspective(900px) translate3d(0,-6px,20px) rotateY(-8deg)',offset:.75},{transform:'perspective(900px) none'}],{duration:760,easing:'cubic-bezier(.2,.8,.25,1)'});
  setTimeout(()=>{polvere(c.x,r.bottom-10,10);if(cd)luccica(cd)},520);
  if(f.img?.mostro)setTimeout(()=>{scuoti(1.1);lampo('#5a0a0e',.25,400);for(let i=0;i<24;i++)parts.push({x:c.x+rnd(-r.width/2,r.width/2),y:r.bottom,vx:rnd(-.3,.3),vy:rnd(-1.6,-.4),g:0,t:0,T:rnd(50,90),s:rnd(14,28),col:'rgba(5,5,6,',tipo:'fu'});avvia()},620);
  else if(f.img?.oggetto)setTimeout(()=>{motes(c.x,c.y,30,'#ddd9d3');anello(c.x,c.y,r.width*.6,'rgba(239,234,226,',4,30);avvia()},560);
 }
 else if(f.k==='capitolo'){ /* titolo che affiora dall'inchiostro, una pennellata lo sottolinea */
  const t=box.querySelector('.titolo'),m=box.querySelectorAll('.mn,.mut');
  if(t){/* ogni parola resta intera: le lettere si muovono una per una, ma si va a capo solo negli spazi */
   t.innerHTML=t.textContent.trim().split(/\s+/).map(w=>`<span style="display:inline-block;white-space:nowrap">${[...w].map(ch=>`<i style="display:inline-block;font-style:inherit">${ch.replace(/[<&]/g,'')}</i>`).join('')}</span>`).join(' ');
   t.querySelectorAll('i').forEach((sp,i)=>anim(sp,[{opacity:0,filter:'blur(10px)',transform:'translateY(14px) scale(1.3)'},{opacity:1,filter:'blur(0)',transform:'none'}],{duration:700,delay:250+i*55,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))}
  m.forEach((x,i)=>anim(x,[{opacity:0,letterSpacing:'.3em'},{opacity:1,letterSpacing:'0'}],{duration:900,delay:i?900:0,fill:'backwards',easing:'ease-out'}));
  setTimeout(()=>{fendente(c.x-r.width*.45,c.y+28,c.x+r.width*.45,c.y+24,c.x,c.y+40,8,'rgba(126,15,21,.9)',22,'rgba(195,38,46,.9)');for(let i=0;i<40;i++)parts.push({x:rnd(0,W),y:rnd(-20,H*.3),vx:rnd(-.3,.3),vy:rnd(.4,1.4),g:0,t:0,T:rnd(80,140),s:rnd(1,2.6),col:'#2e2e30',tipo:'ce'});avvia()},400);
 }
 else if(f.k==='vittoria'||f.k==='missione'){
  anim(box,[{transform:'scale(.6)',opacity:0,filter:'blur(6px)'},{transform:'scale(1.06)',opacity:1,filter:'none',offset:.6},{transform:'scale(1)'}],{duration:700,easing:'cubic-bezier(.2,.9,.3,1)'});
  setTimeout(()=>{anello(c.x,c.y,r.width*.8,'rgba(239,234,226,',6,34);impatto(c.x,c.y,90,'#f5f1eb',0);for(let i=0;i<70;i++){const a=rnd(0,Math.PI*2),v=rnd(2,7);parts.push({x:c.x,y:c.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,g:.12,t:0,T:rnd(50,90),s:rnd(1.5,3),col:Math.random()<.5?'#ddd9d3':'#f7f3ed',tipo:'sc'})}avvia()},300);
 }
 else if(f.k==='sconfitta'||f.k==='morte'){
  document.body.animate&&!RID&&document.getElementById('app')?.animate([{filter:'none'},{filter:'grayscale(1) brightness(.5)',offset:.3},{filter:'grayscale(.6) brightness(.8)'}],{duration:2600,easing:'ease-out'});
  anim(box,[{opacity:0,transform:'translateY(-30px)'},{opacity:1,transform:'none'}],{duration:1200,easing:'cubic-bezier(.3,.7,.2,1)'});
  for(let i=0;i<90;i++)parts.push({x:rnd(0,W),y:rnd(-H*.4,0),vx:rnd(-.4,.4),vy:rnd(.6,1.8),g:.004,t:0,T:rnd(140,220),s:rnd(1,3),col:Math.random()<.15?'#a19d97':'#3d3d3e',tipo:'ce'});lampo('#2a0306',.5,1400);avvia();
 }
}
function luccica(el){const r=el.getBoundingClientRect();const d=document.createElement('div');d.className='vfx-lucc';Object.assign(d.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});document.body.appendChild(d);
 const a=anim(d,[{backgroundPosition:'-150% 0'},{backgroundPosition:'250% 0'}],{duration:900,easing:'ease-in-out'});if(a)a.onfinish=()=>d.remove();else d.remove()}

/* dopo ogni disegno della UI: mano distribuita, stanze girate, risorse guadagnate */
let manoPrima='',stanzePrima=null,strPrima=null,ris={};
function dopoRender(S,p){
 /* la mano: le carte vengono distribuite dal mazzo quando cambia il gruppo di carte */
 const carte=[...document.querySelectorAll('.mano .carta')],chiave=carte.map(c=>c.dataset.k).join('|');
 if(chiave&&chiave!==manoPrima){const nuovo=!manoPrima||!manoPrima.split('|').some(k=>chiave.includes(k));
  if(nuovo)carte.forEach((c,i)=>{if(i>8)return;anim(c,[{transform:`translate3d(${120+i*10}px,120px,0) rotate(${18+i*3}deg)`,opacity:0},{transform:'translate3d(0,-10px,0) rotate(-2deg)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:520,delay:i*70,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'});if(i<5)setTimeout(()=>suona('carta_scivola',.35),i*70)})}
 manoPrima=chiave;
 /* tabellone: le stanze appena scoperte si girano */
 const st=[...document.querySelectorAll('.mappa .stanza')];
 if(st.length){const vis=new Set(st.filter(g=>g.dataset.vis==='1').map(g=>g.dataset.n));
  if(stanzePrima&&S&&S.strato===strPrima)st.forEach(g=>{if(g.dataset.vis==='1'&&!stanzePrima.has(g.dataset.n)){const fr=g.querySelector('.fr');fr&&anim(fr,[{transform:'scaleX(1)'},{transform:'scaleX(0)',offset:.45},{transform:'scaleX(1.15) scaleY(1.08)',offset:.75},{transform:'scale(1)'}],{duration:620,easing:'cubic-bezier(.3,.7,.3,1)'});suona('carta_gira',.6)}});
  stanzePrima=vis;strPrima=S?.strato}else stanzePrima=null;
 /* risorse del mio condannato: lumite, Eco, livello */
 if(p&&S){const id=p.id,o=ris[id],lv=root.SQ?.lvl?.(p);const now={lum:p.lumite||0,eco:p.eco||0,lv,xp:p.xp||0,san:p.v5e&&Number.isFinite(p.san)?p.san:null};
  if(o){const med=box(elP(id))||{x:W*.2,y:100,w:60,h:60};
   /* il testo sta di fianco al medaglione, non sopra il viso */
   const nx=med.x+med.w/2+70<W-60?med.x+med.w/2+70:med.x-med.w/2-70;
   if(now.lum>o.lum){scritta(nx,med.y+16,'+'+(now.lum-o.lum)+' lumite','lum');motes(med.x,med.y,16,'#7ff5d6');avvia();suona('lumite',.6)}
   const menteGiu=now.san!=null?o.san!=null&&now.san<o.san:now.eco>o.eco;
   if(menteGiu){scritta(nx,med.y+44,now.san!=null?'−'+(o.san-now.san)+' Sanità':'+'+(now.eco-o.eco)+' Eco','eco');for(let i=0;i<14;i++){const a=i/14*Math.PI*2;parts.push({x:med.x+Math.cos(a)*40,y:med.y+Math.sin(a)*40,vx:-Math.sin(a)*2,vy:Math.cos(a)*2,g:0,t:0,T:rnd(40,60),s:2,col:'#b48cff',tipo:'mo'})}avvia();suona('eco',.7)}
   if(lv&&o.lv&&lv>o.lv){impatto(med.x,med.y,70,'#f5f1eb',0);anello(med.x,med.y,90,'rgba(239,234,226,',6,36);motes(med.x,med.y,40,'#ddd9d3');scritta(W/2,H*.4,'Livello '+lv,'crit liv');avvia();suona('livello',1)}}
  ris[id]=now}
}

document.body&&document.body.classList.add("vfx-on");root.SQ_VFX={aggiungi,pezzi,ov,dopoRender,
 processa(S){
  if(!S||!S.vfx)return;const ult=S.vfxN||0;
  if(visto==null){visto=ult;return} /* all'apertura non riproduce il passato */
  if(ult<visto){visto=ult;return}
  const nuovi=S.vfx.filter(e=>e.n>visto);visto=ult;if(!nuovi.length)return;
  coda.push(...nuovi);setTimeout(prossimo,30);
 },
 gioca,colpoSuPunto,numeroFluttuante,statoNumero,stileNumero,passoFrame,NUM_MS,attivo:()=>occupato||coda.length>0
};
})(this);
