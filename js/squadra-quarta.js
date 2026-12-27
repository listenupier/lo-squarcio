/* Il Baratro — giochi di squadra, quarta serie: lo schermo. Richiamo (la nebbia di Mirak), schiera (i Ceneri), bilico (la lastra di Xhorneth), tasselli (la crepa), tazze (il banco di Venn), cerchi (il dio-rospo).
   Si aggiunge ai tipi di js/squadra.js: disegna(campo,v,h), accaduto(u,v,h), tocco(b,v,h). Regole in js/squadra5e-quarta.js. */
(function(root){
'use strict';
const doc=root.document,ora=()=>root.performance.now();
const metti=(e,t)=>{if(e._h!==t){e._h=t;e.innerHTML=t}};
const tacche=(e,max,persi,nome)=>{metti(e,Array.from({length:max},(_,i)=>`<i class="${i<max-persi?'on':''}"></i>`).join(''));e.setAttribute('aria-label',`${nome}: ${max-persi}`)};
const sbagliato=h=>{h.suona('eco',.7);h.trema(160);h.scossa('male')};
const elenco=l=>l.length>1?l.slice(0,-1).join(', ')+' e '+l[l.length-1]:l[0]||'';
/* un orologio solo per i giochi che si muovono da sé: si ferma quando il gioco non è più a schermo */
let giraT=0,passoT=null;
const anima=(box,tipo,f)=>{passoT={box,tipo,f};if(giraT)return;const g=()=>{giraT=0;const p=passoT;if(!p||!p.box.isConnected||!doc.querySelector(`#squadra:not([hidden])[data-tipo=${p.tipo}]`)){passoT=null;return}p.f();giraT=root.requestAnimationFrame(g)};giraT=root.requestAnimationFrame(g)};
/* l'inizio di un giro si conta da quando questo telefono lo ha visto */
let inizio={k:'',t:0};
const daQuando=k=>{if(inizio.k!==k)inizio={k,t:ora()};return ora()-inizio.t};

/* ---------- richiamo ---------- */
let chiaveR='',faseR='',vR=null;
function richiamo(box,v,h){
 const {esc}=h,p=v.parole,solo=v.eroi.length<2;vR=v;if(chiaveR!==v.partita||!box.firstChild){chiaveR=v.partita;faseR='';
  box.innerHTML='<div class="q4-nebbia"><i></i><i></i><i></i></div><div class="sq-alto"><b></b><span></span></div><p class="q4-esito" role="status"></p><div class="q4-voce"></div><i class="q4-tempo"><b></b></i><div class="q4-due"></div><p class="q4-mio"></p>'}
 if(!v.via)return;const $=s=>box.querySelector(s),t=daQuando(v.partita+':'+v.giro);
 $('.sq-alto b').textContent=`${p.giro} ${Math.min(v.giro+1,v.giri)} di ${v.giri}`;tacche($('.sq-alto span'),v.max,v.errori,p.nebbia);
 const persi=(v.esito||[]).filter(e=>!e.ok).map(e=>e.mio?'te':e.nome);
 $('.q4-esito').textContent=v.esito?(persi.length?`${p.male} ${elenco(persi)}.`:p.bene):'';
 const chiama=v.voce&&t>=v.attesa&&!v.fine,fase=[v.giro,chiama,v.deciso,v.mancano,v.fine].join();
 if(fase!==faseR){const suona=chiama&&!faseR.startsWith(v.giro+',true');faseR=fase;
  if(suona){h.suona('corno',.3);h.nota(147);h.trema(30)}
  metti($('.q4-voce'),v.fine?'':chiama?`<small>${esc(p.sente)} <b>${esc(v.voce.nome)}</b> ${esc(p.dice)}</small><strong>${esc(v.voce.parola)}</strong>`:solo?`<small>${esc(p.prima)}</small><ul>${v.prima.map(q=>`<li><b>${esc(q.nome)}</b>${esc(q.parola)}</li>`).join('')}</ul>`:`<em>${esc(p.attesa)}</em>`);
  metti($('.q4-due'),chiama&&v.deciso===null?`<button type="button" data-sq="rispondi" data-v="1">${esc(p.rispondi)}</button><button type="button" data-sq="rispondi" data-v="0">${esc(p.taci)}</button>`:chiama?`<p>${esc(v.deciso?p.risposto:p.taciuto)}. ${v.mancano?esc(p.aspetti)+'.':''}</p>`:'');
  metti($('.q4-mio'),solo||v.fine?'':v.fatte.length?v.fatte.map(f=>`${esc(p.tu)} <b>${esc(f.nome)}</b> ${esc(p.con)} <b>«${esc(f.parola)}»</b>`).join('<br>'):esc(p.nessuno));
  if(solo&&v.grida&&v.grida.length)metti($('.q4-mio'),'')}
 if(!solo&&chiama&&v.grida&&v.grida.length&&v.deciso===null)metti($('.q4-esito'),`<b>${esc(v.grida[0].nome)}</b> «${esc(v.grida[0].testo)}»`);
 anima(box,'richiamo',()=>{const v=vR,t=daQuando(v.partita+':'+v.giro),b=box.querySelector('.q4-tempo');if(!b)return;b.hidden=t<v.attesa||v.deciso!==null||!!v.fine;b.firstChild.style.transform=`scaleX(${Math.max(0,1-(t-v.attesa)/v.dura).toFixed(3)})`;if(t>=v.attesa&&!faseR.startsWith(v.giro+',true')&&!v.fine)h.ridisegna()});
}
function richiamoAccaduto(u,v,h){if(u.deciso)return h.suona('gettone',.3);if(u.giro===undefined)return;if(u.male&&u.male.length)sbagliato(h);else{h.suona('segreto',.4);h.nota(330)}}

/* ---------- schiera ---------- */
let chiaveS='',vS=null;
/* di spalle: in piedi con il mantello, seduto con le ginocchia al petto */
const PIEDI='M50 6C39 6 34 16 36 27C37 33 40 37 42 40C28 44 22 54 20 72L12 168C24 176 38 178 42 178L43 196H57L58 178C62 178 76 176 88 168L80 72C78 54 72 44 58 40C60 37 63 33 64 27C66 16 61 6 50 6Z',SEDUTO='M46 86C36 86 31 95 33 105C34 110 36 113 38 116C24 121 16 134 13 152L8 190C22 198 78 198 94 190C96 172 88 158 78 152C76 134 70 121 56 116C59 113 60 110 61 105C62 95 57 86 46 86Z';
const figura=(i,su)=>`<svg viewBox="0 0 100 200" aria-hidden="true"><path d="${su?PIEDI:SEDUTO}" fill="url(#q4-panno${i%4})" stroke="#0c0a09" stroke-width="2"/><path d="${su?'M50 44C47 90 46 130 47 176M36 60C31 96 28 132 27 170M64 60C69 96 72 132 73 170':'M46 122C42 146 40 168 42 194M30 130C24 150 22 170 22 192M62 130C70 150 72 172 72 193'}" fill="none" stroke="#000" stroke-width="2.4" opacity=".4"/><path d="${su?'M36 27C34 16 39 6 50 6C56 6 60 9 62 14':'M33 105C31 95 36 86 46 86C51 86 55 88 58 92'}" fill="none" stroke="#e8d3a6" stroke-width="2" opacity=".7"/></svg>`;
/* il corpo vero di chi gioca, di spalle; Ilwen e Aldous hanno le figure generiche */
const retroDi=(v,q,i)=>{const f=v.figure&&(q.pid?v.figure[q.pid]:{alto:1.24,retro:`art/scontro/generici/umano-${i%2?'donna':'uomo'}-leggero-retro.webp`});return f?`<img src="${f.retro}" alt="" draggable="false" style="height:${Math.round(Math.min(1,f.alto/1.34)*100)}%">`:figura(i,q.su)};
function schiera(box,v,h){
 const {esc}=h,p=v.parole;vS=v;if(chiaveS!==v.partita||!box.firstChild){chiaveS=v.partita;
  box.innerHTML=`<svg width="0" height="0" style="position:absolute"><defs>${[['#6d6358','#2b2622'],['#5c5f66','#23252a'],['#6f5747','#2b201a'],['#5d6456','#23271f']].map(([a,b],i)=>`<linearGradient id="q4-panno${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="#0d0b0a"/></linearGradient>`).join('')}</defs></svg><i class="q4-lanterna"></i><div class="sq-alto"><b></b></div><div class="q4-varco"><span></span><i><b></b></i></div><div class="q4-fila"></div>`}
 if(!v.via)return;const $=s=>box.querySelector(s);daQuando(v.partita+':'+v.giro);
 $('.sq-alto b').textContent=`${p.servono} ${v.su}, ${p.di} ${v.serve}`;$('.sq-alto b').classList.toggle('poco',v.su<v.serve);
 $('.q4-varco span').textContent=p.varco;
 const fila=$('.q4-fila');fila.style.setProperty('--k',v.fila.length);
 while(fila.children.length<v.fila.length)fila.append(Object.assign(doc.createElement('div'),{innerHTML:'<div class="q4-corpo"></div><b></b><i class="q4-fiato"><u></u></i><button type="button" data-sq="alza"></button>'}));
 v.fila.forEach((q,i)=>{const e=fila.children[i],b=e.children[3];e.className=(q.su?'su':'giu')+(q.mio?' mio':'')+(q.fissato?' fissato':'');metti(e.children[0],retroDi(v,q,i));e.children[1].textContent=q.nome;e.children[2].setAttribute('aria-label','Fiato '+Math.round(q.f)+' su 100');
  if(q.mio){b.hidden=false;b.dataset.sq=q.su?'siedi':'alza';b.dataset.v=q.v;b.textContent=q.su?p.siedi:p.alza}else b.hidden=true;
  let s=e.querySelector('small');if(q.fissato){if(!s){s=doc.createElement('small');e.append(s)}s.textContent=p.fissato}else if(s)s.remove()});
 let g=$('.q4-grida');if(v.grida&&v.grida.length){if(!g){g=doc.createElement('p');g.className='q4-grida';box.append(g)}metti(g,`<b>${esc(v.grida[0].nome)}</b> «${esc(v.grida[0].testo)}»`)}else if(g)g.remove();
 anima(box,'schiera',()=>{const v=vS,s=Math.max(0,daQuando(v.partita+':'+v.giro)-v.attesa)/1000*(v.fine?0:1),w=Math.max(0,Math.min(100,v.varco+v.passo*s)),b=box.querySelector('.q4-varco');if(!b)return;
  b.querySelector('b').style.transform=`scaleX(${(w/100).toFixed(3)})`;b.classList.toggle('apre',v.passo>0);
  const l=box.querySelector('.q4-lanterna');l.style.setProperty('--w',(w/100).toFixed(3));l.style.setProperty('--r',Math.max(0,Math.min(1,(v.resta-s*1000)/v.durata)).toFixed(3));
  v.fila.forEach((q,i)=>{const e=box.querySelector('.q4-fila').children[i];if(!e)return;const f=Math.max(0,Math.min(100,q.f+q.passo*s)),u=e.children[2];u.firstChild.style.transform=`scaleX(${(f/100).toFixed(3)})`;u.classList.toggle('poco',f<30);if(q.mio){const no=!!v.fine||q.giu&&!q.su&&f<v.riprende,b=e.children[3];if(b.disabled!==no){b.disabled=no;b.textContent=no&&q.giu?p.giu:q.su?p.siedi:p.alza}}})});
}
function schieraAccaduto(u,v,h){if(u.cade!==undefined||u.varco)return sbagliato(h);if(u.posto!==undefined)h.suona(u.su?'carta_posa':'gettone',.35);else if(u.occhi!==undefined)h.suona('tocca',.3)}

/* ---------- bilico ---------- */
let chiaveB='',sceltoB=null,vB=null;
const catena='<svg viewBox="0 0 40 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+[0,1,2,3,4,5,6].map(i=>`<ellipse cx="20" cy="${10+i*20}" rx="${i%2?3:8}" ry="13" fill="none" stroke="#0a0a0b" stroke-width="7"/><ellipse cx="20" cy="${10+i*20}" rx="${i%2?3:8}" ry="13" fill="none" stroke="#8d8579" stroke-width="3.5"/>`).join('')+'</svg>';
function bilico(box,v,h){
 const {esc}=h,p=v.parole,solo=v.eroi.length<2;vB=v;
 if(chiaveB!==v.partita||!box.firstChild){chiaveB=v.partita;sceltoB=null;box.innerHTML=`<div class="sq-alto"><b></b><span></span></div><p class="q4-esito" role="status"></p><div class="q4-lastra"><i class="q4-catena">${catena}</i><div class="q4-posti"></div></div><div class="q4-pesi"></div><div class="q4-via"></div>`}
 if(!v.via)return;const $=s=>box.querySelector(s);if(sceltoB!==null&&(v.fine||!v.pesi[sceltoB].mio))sceltoB=null;
 $('.sq-alto b').textContent=p.catena;tacche($('.sq-alto span'),v.max,v.errori,p.catena);
 $('.q4-esito').textContent=v.esito&&v.esito.lato?`${v.esito.molto?p.molto:p.poco} ${v.esito.lato<0?p.lato1:p.lato2}.`:sceltoB===null?p.scegli+'.':'';
 $('.q4-lastra').style.setProperty('--a',v.esito?v.esito.lato*(v.esito.molto?5:2)+'deg':'0deg');
 const peso=(q,su)=>`<b>${esc(q.nome)}</b>${q.kg?`<em>${q.kg}</em>`:q.di?`<small>${esc(q.di)}</small>`:''}`;
 metti($('.q4-posti'),v.posti.map((d,i)=>{const q=v.pesi.find(q=>q.p===i),puo=!v.fine&&(q?q.mio:sceltoB!==null);
  return`<button type="button" data-sq="${q&&(sceltoB===null||sceltoB===q.v)?'prendi':'metti'}" data-p="${i}" ${q?`data-v="${q.v}"`:''} class="${q?'pieno':''}${q&&q.mio?' mio':''}${q&&sceltoB===q.v?' scelto':''}${!q&&sceltoB!==null?' libero':''}" ${puo?'':'disabled'} aria-label="Posto ${Math.abs(d)} ${d<0?p.lato1:p.lato2}${q?': '+esc(q.nome)+(q.kg?', peso '+q.kg:''):''}">${q?`<span class="q4-peso">${peso(q)}</span>`:''}<i>${Math.abs(d)}</i></button>`}).join(''));
 const giu=v.pesi.filter(q=>q.p===null);
 metti($('.q4-pesi'),giu.map(q=>q.mio?`<button type="button" class="q4-peso mio${sceltoB===q.v?' scelto':''}" data-sq="prendi" data-v="${q.v}" aria-pressed="${sceltoB===q.v}">${peso(q)}</button>`:`<span class="q4-peso">${peso(q)}</span>`).join('')+(sceltoB!==null&&v.pesi[sceltoB].p!==null?`<button type="button" class="q4-togli" data-sq="togli">${esc(p.togli)}</button>`:'')+(!giu.length&&v.grida&&v.grida.length&&sceltoB===null?`<p class="q4-dicono">${v.grida.map(g=>`<b>${esc(g.nome)}</b> «${esc(g.testo)}»`).join(' ')}</p>`:''));
 metti($('.q4-via'),v.pieno&&!v.fine?`<button type="button" class="gi-b" data-sq="passa" ${v.si?'disabled':''}>${esc(v.si?`${p.aspetta}: ${elenco(v.mancano)}`:solo?p.passaSolo:p.passa)}</button>`:'');
}
function bilicoAccaduto(u,v,h){if(u.passata===false)return sbagliato(h);if(u.passata){h.suona('segreto',.5);return h.nota(330)}if(u.metti!==undefined)h.suona('carta_posa',.45);else if(u.si)h.suona('gettone',.4)}
function bilicoTocco(b,v,h){const k=b.dataset.sq,n=b.dataset.v===undefined?null:+b.dataset.v;h.trema(12);
 if(k==='prendi'){sceltoB=sceltoB===n?null:n;h.suona('tocca',.3);return h.ridisegna()}
 if(k==='passa'){b.disabled=true;return h.manda({k,da:v.giro})}
 if(sceltoB===null)return;const s=sceltoB;sceltoB=null;h.manda({k:'metti',v:s,posto:k==='togli'?-1:+b.dataset.p});h.ridisegna()}

/* ---------- tasselli ---------- */
let chiaveT='',sceltaT=null,giriT={},vT=null,hT=null,boxT=null,tengoT=null,pensoT=null;
const gira=(f,q)=>{let l=f;for(let i=0;i<q;i++)l=l.map(([x,y])=>[-y,x]);const a=Math.min(...l.map(c=>c[0])),b=Math.min(...l.map(c=>c[1]));return l.map(([x,y])=>[x-a,y-b])};
/* una pietra: le sue celle unite in un contorno solo, con qualche lettera consumata sopra */
const sasso=(l,v,lato=30)=>{const W=Math.max(...l.map(c=>c[0]))+1,H=Math.max(...l.map(c=>c[1]))+1,sta=(x,y)=>l.some(c=>c[0]===x&&c[1]===y),T=['ORSK','VETH','UMMAR','ISHEL','DORRAN','NIBU','SARRE','TOLM'][v%8];
 return`<svg viewBox="-1 -1 ${W*30+2} ${H*30+2}" style="width:${W*lato}px;height:${H*lato}px" aria-hidden="true"><g fill="url(#q4-pietra${v%3})">${l.map(([x,y])=>`<path d="M${x*30-.6} ${y*30-.6}h31.200v31.200h-31.200z"/>`).join('')}</g><g stroke="#17120d" stroke-width="2.600" stroke-linecap="round">${l.map(([x,y])=>(sta(x,y-1)?'':`<path d="M${x*30} ${y*30}h30" stroke="#f3e6c8" stroke-width="2"/>`)+(sta(x-1,y)?'':`<path d="M${x*30} ${y*30}v30" stroke="#cdbb95" stroke-width="2"/>`)+(sta(x,y+1)?'':`<path d="M${x*30} ${y*30+30}h30"/>`)+(sta(x+1,y)?'':`<path d="M${x*30+30} ${y*30}v30"/>`)).join('')}</g><g font-family="Playfair Display,Georgia,serif" font-size="15" text-anchor="middle" fill="#2b2118" opacity=".5">${l.map(([x,y],i)=>i%2?'':`<text x="${x*30+15}" y="${y*30+20}">${T[i%T.length]}</text>`).join('')}</g></svg>`};
const pieneT=()=>new Set(vT.pietre.flatMap(q=>q.copre));
/* dove può entrare: tutti i posti buoni per questa pietra girata così, dal più vicino al dito (in celle) */
function entraT(n,x,y,largo){
 const v=vT,l=gira(v.pietre[n].forma,giriT[n]||0),piene=pieneT(),W=Math.max(...l.map(c=>c[0]))+1,H=Math.max(...l.map(c=>c[1]))+1,r=[];
 for(let Y=0;Y+H<=v.rows;Y++)for(let X=0;X+W<=v.cols;X++){const c=l.map(([a,b])=>(Y+b)*v.cols+X+a);if(!c.every(p=>v.celle.includes(p)&&!piene.has(p)))continue;const d=Math.hypot(X+W/2-x,Y+H/2-y);if(largo===undefined||d<=largo||c.includes(Math.floor(y)*v.cols+Math.floor(x)))r.push({posto:Y*v.cols+X,c,d})}
 return r.sort((a,b)=>a.d-b.d)}
function posaT(n,q){hT.manda({k:'posa',v:n,posto:q.posto,leva:giriT[n]||0,da:vT.giro});pensoT=null}
const inCelle=e=>{const c=boxT.querySelector('.q4-crepa'),r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*vT.cols,(e.clientY-r.top)/r.height*vT.rows]};
const noT=()=>{const c=boxT.querySelector('.q4-crepa');hT.suona('errore',.3);hT.trema(40);c.classList.remove('no');void c.offsetWidth;c.classList.add('no')};
function ombraT(){const e=boxT&&boxT.querySelector('.q4-ombra');if(!e)return;const v=vT;metti(e,pensoT?pensoT.c.map(p=>`<i style="left:${p%v.cols/v.cols*100}%;top:${Math.floor(p/v.cols)/v.rows*100}%;width:${100/v.cols}%;height:${100/v.rows}%"></i>`).join(''):'')}
function tasselli(box,v,h){
 const {esc}=h,p=v.parole;vT=v;hT=h;boxT=box;
 if(chiaveT!==v.partita||!box.querySelector('.q4-crepa')){chiaveT=v.partita;sceltaT=null;giriT={};tengoT=null;pensoT=null;
  box.innerHTML=`<svg width="0" height="0" style="position:absolute"><defs>${[['#cdbd9b','#8b7a5e','#54452f'],['#b9b3a4','#7b7568','#45413a'],['#c4a98a','#86694e','#4b3626']].map((c,i)=>`<linearGradient id="q4-pietra${i}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="110" y2="110">${c.map((c,j)=>`<stop offset="${j/2}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')}</defs></svg><div class="sq-alto"><b></b><span></span></div><div class="q4-crepa" tabindex="0" role="application" aria-label="La crepa. Con le frecce si sceglie il posto, Invio posa la pietra" style="--c:${v.cols};--r:${v.rows}"><div class="q4-buio"></div><div class="q4-messe"></div><div class="q4-ombra"></div></div><p class="q4-nota"></p><div class="q4-mucchio"></div><div class="q4-tengo"></div>`;
  const campo=box.querySelector('.q4-crepa'),mucchio=box.querySelector('.q4-mucchio'),attiva=()=>vT&&vT.via&&!vT.fine;
  campo.addEventListener('pointerdown',e=>{if(!attiva())return;const [x,y]=inCelle(e);if(sceltaT!==null&&!vT.pietre[sceltaT].messa){const l=entraT(sceltaT,x,y,.9);if(l.length){const n=sceltaT;return posaT(n,l[0])}}
   const q=vT.pietre.find(q=>q.mia&&q.copre.includes(Math.floor(y)*vT.cols+Math.floor(x)));if(q){sceltaT=sceltaT===q.v?null:q.v;hT.suona('tocca',.3);return hT.ridisegna()}
   if(sceltaT!==null)noT()});
  campo.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!attiva()||sceltaT===null||vT.pietre[sceltaT].messa||!d&&e.key!=='Enter')return;e.preventDefault();
   if(!d)return pensoT?posaT(sceltaT,pensoT):undefined;const l=entraT(sceltaT,0,0).sort((a,b)=>a.posto-b.posto);if(!l.length)return noT();const i=pensoT?l.findIndex(q=>q.posto===pensoT.posto):-1;pensoT=l[(i+d+l.length)%l.length];ombraT()});
  /* trascinare la pietra dal mucchio: segue il dito e mostra dove entrerebbe */
  mucchio.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-pietra]');if(!b||!attiva())return;tengoT={v:+b.dataset.pietra,x:e.clientX,y:e.clientY,mosso:false,id:e.pointerId};try{mucchio.setPointerCapture(e.pointerId)}catch(x){}});
  mucchio.addEventListener('pointermove',e=>{const t=tengoT;if(!t)return;if(!t.mosso){if(Math.hypot(e.clientX-t.x,e.clientY-t.y)<9)return;t.mosso=true;sceltaT=t.v;const r=campo.getBoundingClientRect(),d=box.querySelector('.q4-tengo');d.innerHTML=sasso(gira(vT.pietre[t.v].forma,giriT[t.v]||0),t.v,r.width/vT.cols)}
   const r=box.getBoundingClientRect(),d=box.querySelector('.q4-tengo');d.style.left=e.clientX-r.left+'px';d.style.top=e.clientY-r.top-34+'px';const [x,y]=inCelle({clientX:e.clientX,clientY:e.clientY-34});pensoT=entraT(t.v,x,y,1.3)[0]||null;ombraT()});
  const lascia=e=>{const t=tengoT;tengoT=null;if(!t)return;box.querySelector('.q4-tengo').innerHTML='';
   if(!t.mosso){if(e.type==='pointerup'){sceltaT=sceltaT===t.v?null:t.v;pensoT=null;hT.suona('tocca',.3);hT.ridisegna()}return}
   if(e.type==='pointerup'&&pensoT&&attiva())posaT(t.v,pensoT);else if(e.type==='pointerup')noT();pensoT=null;ombraT();hT.ridisegna()};
  for(const t of ['pointerup','pointercancel'])mucchio.addEventListener(t,lascia);
  mucchio.addEventListener('keydown',e=>{const b=e.target.closest('[data-pietra]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sceltaT=+b.dataset.pietra;pensoT=null;hT.ridisegna();campo.focus()}})}
 const $=s=>box.querySelector(s);$('.sq-alto b').textContent=`${p.posate} ${v.pietre.filter(q=>q.messa).length} ${p.di} ${v.pietre.length}`;tacche($('.sq-alto span'),v.max,v.errori,p.bordo);
 if(sceltaT!==null&&!v.pietre[sceltaT].mia)sceltaT=null;if(sceltaT!==null&&v.pietre[sceltaT].messa&&sceltaT!==box._messa){if(box._era!==true)sceltaT=null}box._era=sceltaT!==null&&!!v.pietre[sceltaT].messa;
 $('.q4-crepa').style.setProperty('--s',(v.cols-1-Math.max(...v.celle.map(p=>p%v.cols)))/2/v.cols*100+'%');
 const X=p=>`left:${p%v.cols/v.cols*100}%;top:${Math.floor(p/v.cols)/v.rows*100}%`,cel=$('.q4-crepa').getBoundingClientRect().width/v.cols||44;
 metti($('.q4-buio'),v.celle.map(p=>`<i style="${X(p)}"></i>`).join(''));
 metti($('.q4-messe'),v.pietre.filter(q=>q.messa).map(q=>`<div class="${q.mia?'mia':''}${sceltaT===q.v?' scelta':''}" style="${X(q.messa.p)}">${sasso(gira(q.forma,q.messa.q),q.v,cel)}</div>`).join(''));
 const mie=v.pietre.filter(q=>q.mia&&!q.messa),altre=v.pietre.filter(q=>!q.mia&&!q.messa),scelta=sceltaT!==null?v.pietre[sceltaT]:null,alta=root.innerHeight>560,m=Math.min(alta?34:22,(alta?900:430)/Math.max(1,mie.length*4+altre.length*2.5));
 $('.q4-nota').textContent=v.fine?'':!mie.length&&!scelta?p.finite:p.scegli;
 metti($('.q4-mucchio'),mie.map(q=>`<button type="button" class="mia${sceltaT===q.v?' scelta':''}" data-pietra="${q.v}" aria-pressed="${sceltaT===q.v}" aria-label="Pietra di ${q.forma.length} pezzi">${sasso(gira(q.forma,giriT[q.v]||0),q.v,m)}</button>`).join('')+altre.map(q=>`<span>${sasso(q.forma,q.v,m*.6)}<small>${esc(q.di)}</small></span>`).join('')+(scelta&&!v.fine?`<button type="button" class="q4-gira" data-sq="${scelta.messa?'leva':'gira'}" data-v="${scelta.v}">${esc(scelta.messa?p.togli:p.gira)}</button>`:''));
 ombraT();
}
function tasselliAccaduto(u,v,h){if(u.leva!==undefined)return v.fine?sbagliato(h):h.suona('errore',.4);if(u.posa===undefined)return;h.suona('carta_posa',.6);h.nota(196+v.pietre.filter(q=>q.messa).length*28);if(u.pid===v.io)sceltaT=null}
function tasselliTocco(b,v,h){const n=+b.dataset.v;h.trema(12);if(b.dataset.sq==='gira'){giriT[n]=((giriT[n]||0)+1)%4;pensoT=null;h.suona('tocca',.35);return h.ridisegna()}b.disabled=true;sceltaT=null;h.manda({k:'leva',v:n,da:v.giro})}

/* ---------- tazze ---------- */
let chiaveZ='',vZ=null,faseZ='',ordineZ=[],passatiZ=0;
const tazza='<svg viewBox="0 0 120 130" aria-hidden="true"><path d="M34 12H86L108 112C108 124 12 124 12 112Z" fill="url(#q4-smalto)" stroke="#140c09" stroke-width="2.5"/><ellipse cx="60" cy="12" rx="26" ry="6" fill="#6d2a26" stroke="#140c09" stroke-width="2"/><path d="M15 98C40 108 80 108 105 98" fill="none" stroke="#d9a94f" stroke-width="4"/><path d="M42 22L31 92" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".28"/></svg>',moneta='<svg viewBox="0 0 60 34" aria-hidden="true"><ellipse cx="30" cy="20" rx="27" ry="12" fill="#25626a"/><ellipse cx="30" cy="15" rx="27" ry="12" fill="#9ff2ee" stroke="#0e3438" stroke-width="2"/><ellipse cx="30" cy="15" rx="16" ry="6.500" fill="none" stroke="#2b7f86" stroke-width="2"/></svg>';
function tazze(box,v,h){
 const {esc}=h,p=v.parole;vZ=v;
 if(chiaveZ!==v.partita||!box.firstChild){chiaveZ=v.partita;faseZ='';box.innerHTML='<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="q4-smalto" x1="0" x2="1"><stop offset="0" stop-color="#7d2f2a"/><stop offset=".35" stop-color="#c4574b"/><stop offset=".7" stop-color="#842f2a"/><stop offset="1" stop-color="#3a1210"/></linearGradient></defs></svg><div class="sq-alto"><b></b><span></span></div><p class="q4-dice" role="status"></p><div class="q4-banco"><div class="q4-tazze"></div><div class="q4-maniche"><i></i><i></i></div></div><p class="q4-chi"></p>'}
 if(!v.via)return;const $=s=>box.querySelector(s);
 $('.sq-alto b').textContent=`${p.mano} ${v.giuste} ${p.di} ${v.mani}`;tacche($('.sq-alto span'),v.max,v.errori,p.pazienza);
 const k=v.partita+':'+v.giro,zona=$('.q4-tazze');
 if(zona._k!==k){zona._k=k;faseZ='';passatiZ=0;ordineZ=Array.from({length:v.tazze},(_,i)=>i);zona.style.setProperty('--n',v.tazze);
  zona.innerHTML=ordineZ.map(i=>`<button type="button" data-sq="alza" data-v="${i}" disabled>${i===v.parte?`<i class="q4-moneta">${moneta}</i>`:''}<span>${tazza}</span></button>`).join('')+ordineZ.map(i=>`<b style="left:${(i+.5)/v.tazze*100}%">${i+1}</b>`).join('')}
 const pone=()=>ordineZ.forEach((id,posto)=>{const b=zona.children[id];b.style.left=(posto+.5)/v.tazze*100+'%';b.dataset.v=posto;b.setAttribute('aria-label',`Tazza ${posto+1}`)});pone();
 const passo=()=>{const v=vZ,t=daQuando(v.partita+':'+v.giro),j=Math.floor((t-v.prima)/v.passo),fine=j>=v.scambi.length,fase=v.fine?'fine':t<v.prima?'prima':fine?'scegli':'s'+j,dice=box.querySelector('.q4-dice'),man=box.querySelector('.q4-maniche');if(!dice)return;
  /* gli scambi visti muovono le tazze; quelli coperti restano sotto le maniche */
  while(passatiZ<=Math.min(j,v.scambi.length-1)){const s=v.scambi[passatiZ];if(s){const [a,b]=s;[ordineZ[a],ordineZ[b]]=[ordineZ[b],ordineZ[a]];const x=zona.children[ordineZ[a]],y=zona.children[ordineZ[b]];x.classList.remove('dietro','avanti');y.classList.remove('dietro','avanti');void x.offsetWidth;x.classList.add('avanti');y.classList.add('dietro');zona.style.setProperty('--t',Math.min(900,v.passo*.8)+'ms');pone();h.suona('carta_posa',.35)}passatiZ++}
  if(fase===faseZ)return;faseZ=fase;const s=v.scambi[j],solo=v.eroi.length<2;
  box.classList.toggle('mostra',fase==='prima'&&!v.esito);man.classList.toggle('copre',!v.fine&&!!(fase[0]==='s'&&fase!=='scegli'&&!s));
  if(fase==='prima'){metti(dice,`${v.esito?`<em>${esc(v.esito.ok?p.giusta:p.vuota)}</em> `:''}${esc(p.guarda)}`);root.setTimeout(()=>{if(faseZ==='prima')box.classList.add('mostra')},30);root.setTimeout(()=>{if(box.isConnected)box.classList.remove('mostra')},Math.max(0,v.prima-900-t))}
  else if(fase==='fine')dice.textContent='';
  else if(fase==='scegli')metti(dice,v.tocca?`<strong>${esc(p.tocca)}</strong>`:`<b>${esc(v.chi)}</b> ${esc(p.altri)}`);
  else{const g=!s&&(v.grida||[]).find(g=>g.j===j);metti(dice,solo?'':s?`<strong>${s[0]+1} ${esc(p.con)} ${s[1]+1}</strong> ${esc(p.segui)}`:g?`<b>${esc(g.nome)}</b> «${esc(g.testo)}»`:esc(p.segui0));if(s&&!solo)h.trema(25)}
  zona.querySelectorAll('button').forEach(b=>{b.disabled=!(fase==='scegli'&&v.tocca)});box.classList.toggle('scegli',fase==='scegli'&&v.tocca)};
 passo();anima(box,'tazze',passo);
}
function tazzeAccaduto(u,v,h){if(u.alza===undefined)return;if(u.ok){h.suona('gettone',.6);h.nota(392+v.giuste*50)}else sbagliato(h)}

/* ---------- cerchi ---------- */
let chiaveC='',sceltiC={c:null,m:0},giroC=-1;
const conta=m=>{let k=0;for(;m;m&=m-1)k++;return k};
function cerchi(box,v,h){
 const {esc}=h,p=v.parole;if(chiaveC!==v.partita||!box.firstChild){chiaveC=v.partita;sceltiC={c:null,m:0};giroC=-1;box.innerHTML='<div class="sq-alto"><b></b><span></span></div><p class="q4-esito" role="status"></p><div class="q4-cerchi"></div><div class="q4-via"></div>'}
 if(!v.via)return;const $=s=>box.querySelector(s);if(giroC!==v.giro){giroC=v.giro;sceltiC={c:null,m:0}}
 $('.sq-alto b').textContent=p.sonno;tacche($('.sq-alto span'),v.max,v.errori,p.sonno);
 const l=v.lui,parla=l?`${p.lui} ${l.q}, ${p.dal} ${p.cerchio[l.c]}.`:v.errori?p.persa:p.inizia;
 metti($('.q4-esito'),v.fine?'':`${esc(parla)} <strong>${v.tocca?esc(p.tocca):`<b>${esc(v.chi)}</b> ${esc(p.altri)}`}</strong>${v.consiglio?`<small>${esc(v.consiglio)}</small>`:''}`);
 let da=0;metti($('.q4-cerchi'),v.pieni.map((k,c)=>{const d0=da;da+=k;return`<div class="${l&&l.c===c?'suo':''}" role="group" aria-label="${esc(p.cerchio[c])}, ${v.cerchi[c]} nomi"><i class="q4-giro"></i>${Array.from({length:k},(_,i)=>{const a=-Math.PI/2+i*2*Math.PI/k,sta=v.restano[c]>>i&1,su=sceltiC.c===c&&sceltiC.m>>i&1,st=`left:${(50+34*Math.cos(a)*(k<2?0:1)).toFixed(1)}%;top:${(50+37*Math.sin(a)*(k<2?0:1)).toFixed(1)}%`,nome=esc(v.nomi[(d0+i)%v.nomi.length]);
   return sta?`<button type="button" data-sq="scegli" data-c="${c}" data-v="${i}" class="${su?'scelto':''}" style="${st}" aria-pressed="${!!su}" ${v.tocca&&!v.fine?'':'disabled'}>${nome}</button>`:`<s class="${l&&l.c===c&&l.m>>i&1?'ora':''}" style="${st}">${nome}</s>`}).join('')}</div>`}).join(''));
 const q=conta(sceltiC.m);metti($('.q4-via'),v.tocca&&!v.fine&&q?`<button type="button" class="gi-b" data-sq="prendi">${esc(p.prendi)} ${q} ${esc(q===1?p.nome:p.nomi)}</button>`:v.tocca?'':(v.grida||[]).slice(0,1).map(g=>`<p><b>${esc(g.nome)}</b> «${esc(g.testo)}»</p>`).join(''));
 if(v.tocca&&!q&&v.grida&&v.grida.length)metti($('.q4-via'),`<p><b>${esc(v.grida[0].nome)}</b> «${esc(v.grida[0].testo)}»</p>`);
}
function cerchiAccaduto(u,v,h){if(!u.tolti)return;if(u.persa)return sbagliato(h);h.suona('segreto',.4);h.nota(262);if(u.lui)root.setTimeout(()=>{h.suona('eco',.35);h.nota(98)},500)}
function cerchiTocco(b,v,h){h.trema(12);if(b.dataset.sq==='scegli'){const c=+b.dataset.c,i=+b.dataset.v;sceltiC=sceltiC.c===c?{c,m:sceltiC.m^1<<i}:{c,m:1<<i};h.suona('tocca',.3);return h.ridisegna()}
 if(!sceltiC.m)return;b.disabled=true;h.manda({k:'prendi',v:sceltiC.c,posto:sceltiC.m,da:v.giro})}

const una=k=>(b,v,h)=>{for(const x of b.parentNode.querySelectorAll('button'))x.disabled=true;root.setTimeout(()=>{for(const x of b.parentNode?b.parentNode.querySelectorAll('button'):[])x.disabled=false},900);h.trema(12);h.manda({k,v:+b.dataset.v,da:v.giro})};
Object.assign(root.SQ_SQUADRA.tipi,{richiamo:{disegna:richiamo,accaduto:richiamoAccaduto,tocco:una('rispondi')},schiera:{disegna:schiera,accaduto:schieraAccaduto,tocco:(b,v,h)=>{h.trema(12);h.manda({k:b.dataset.sq,v:+b.dataset.v})}},bilico:{disegna:bilico,accaduto:bilicoAccaduto,tocco:bilicoTocco},tasselli:{disegna:tasselli,accaduto:tasselliAccaduto,tocco:tasselliTocco},tazze:{disegna:tazze,accaduto:tazzeAccaduto,tocco:una('alza')},cerchi:{disegna:cerchi,accaduto:cerchiAccaduto,tocco:cerchiTocco}});
})(window);
