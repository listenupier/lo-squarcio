/* Il Baratro — giochi di squadra, terza serie: lo schermo. Addosso (il tè di Maelis), trama (la tela di Hypnos), volto (la campana di Ymrath), stigma (gli anziani di Selvane).
   Si aggiunge ai tipi di js/squadra.js, con la stessa forma: disegna(campo,v,h), accaduto(u,v,h) e in più tocco(b,v,h). Regole in js/squadra5e-terza.js. */
(function(root){
'use strict';
const doc=root.document,GUARDA=6500; // da soli: quanto dura l'occhiata
const metti=(e,t)=>{if(e._h!==t){e._h=t;e.innerHTML=t}};
const tacche=(e,max,persi,nome)=>{metti(e,Array.from({length:max},(_,i)=>`<i class="${i<max-persi?'on':''}"></i>`).join(''));e.setAttribute('aria-label',`${nome}: ${max-persi}`)};
const sbagliato=h=>{h.suona('eco',.7);h.trema(160);h.scossa('male')};
/* da soli si guarda per qualche secondo, poi si copre: una volta per ogni chiave, finché non si passa ad altro */
let occhiata={k:'',fino:0};
function scoperto(k,v,h){if(!v.via)return true;const ora=root.performance.now();if(occhiata.k!==k){occhiata={k,fino:ora+GUARDA};root.setTimeout(()=>h.ridisegna(),GUARDA+40)}return ora<occhiata.fino}

/* ---------- addosso ---------- */
let chiaveA='';
function addosso(box,v,h){
 const {esc}=h,p=v.parole;if(chiaveA!==v.partita||!box.firstChild){chiaveA=v.partita;box.innerHTML='<div class="sq-alto"><b></b><span></span></div><p class="t3-esito" role="status"></p><blockquote class="t3-chiede"></blockquote><div class="t3-sotto"></div>'}
 if(!v.via)return;const $=s=>box.querySelector(s);
 $('.sq-alto b').textContent=`${p.domanda} ${v.qui+1} di ${v.tot}`;tacche($('.sq-alto span'),v.max,v.errori,p.pazienza);
 $('.t3-esito').textContent=v.esito?(v.esito.ok?p.creduto:p.scoperto):'';
 metti($('.t3-chiede'),`${v.coperti?'':`<small>${v.tocca?esc(p.tocca):`${esc(p.chiede)} <b>${esc(v.chi)}</b>`}</small>`}${esc(v.chiede)}`);
 const vedo=v.coperti&&!v.fine&&scoperto(v.partita+v.giro,v,h);
 if(vedo)metti($('.t3-sotto'),`<div class="t3-teiera"><h4>${esc(p.vediUno)}</h4>${v.segni.map(s=>`<p>${esc(s)}</p>`).join('')}<i style="animation-duration:${GUARDA}ms"></i></div>`);
 else if(v.tocca)metti($('.t3-sotto'),`${v.coperti?'':`<div class="t3-dicono">${v.grida&&v.grida.length?v.grida.map(g=>`<span><b>${esc(g.nome)}</b> «${esc(g.testo)}»</span>`).join(''):esc(p.ascolta)}</div>`}<div class="t3-risposte">${v.risposte.map(r=>`<button type="button" data-sq="rispondi" data-v="${r.v}">${esc(r.t)}</button>`).join('')}</div>`);
 else metti($('.t3-sotto'),`<div class="t3-segni"><h4>${esc(p.vedi)}</h4>${v.segni.map(s=>`<p>${esc(s)}</p>`).join('')}<small>${esc(p.dillo)}</small></div>`);
}
function addossoAccaduto(u,v,h){if(u.risposta===undefined)return;if(u.ok){h.suona('gettone',.5);h.nota(392)}else sbagliato(h)}

/* ---------- trama ---------- */
let chiaveM='',tengo=null,sceltoM=null,fresco=new Map(),vM=null,hM=null,boxM=null;
const luogoM=(e,campo)=>{const r=campo.getBoundingClientRect();return[Math.max(30,Math.min(970,Math.round((e.clientX-r.left)/r.width*1000))),Math.max(50,Math.min(950,Math.round((e.clientY-r.top)/r.height*1000)))]};
function posaM(n,p){const v=vM,q=v.nodi[n];fresco.set(n,{p,da:q.da});hM.manda({k:'sposta',v:n,posto:p[1]*1001+p[0],da:q.da});disegnaM()}
function disegnaM(){
 const v=vM,campo=boxM.querySelector('.t3-tela');if(!campo)return;
 const P=v.nodi.map(n=>{const f=fresco.get(n.v);if(f&&f.da!==n.da){fresco.delete(n.v)}const g=fresco.get(n.v);return tengo&&tengo.v===n.v?tengo.p:g?g.p:[n.x,n.y]});
 const fili=campo.querySelectorAll('.t3-fili line');v.fili.forEach((f,i)=>{for(const l of [fili[i*2],fili[i*2+1]]){l.setAttribute('x1',P[f.a][0]);l.setAttribute('y1',P[f.a][1]);l.setAttribute('x2',P[f.b][0]);l.setAttribute('y2',P[f.b][1])}fili[i*2+1].setAttribute('class',f.storto?'storto':'')});
 campo.querySelectorAll('.t3-nodo').forEach((b,i)=>{const n=v.nodi[i];b.style.left=P[i][0]/10+'%';b.style.top=P[i][1]/10+'%';b.className='t3-nodo'+(n.mio?' mio':'')+(sceltoM===n.v?' scelto':'')+(tengo&&tengo.v===n.v?' preso':'');b.setAttribute('aria-pressed',sceltoM===n.v);b.setAttribute('aria-label',`Nodo ${i+1}${n.mio?'':', '+n.di}`);const t=n.mio?'':n.di;if(b.lastChild.textContent!==t)b.lastChild.textContent=t});
}
function trama(box,v,h){
 vM=v;hM=h;boxM=box;const {esc}=h,p=v.parole;
 if(chiaveM!==v.partita||!box.querySelector('.t3-tela')||box.querySelectorAll('.t3-nodo').length!==v.nodi.length){chiaveM=v.partita;tengo=null;sceltoM=null;fresco=new Map();
  box.innerHTML=`<div class="sq-alto"><b></b></div><p class="t3-acqua" role="status"></p><div class="t3-tela"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><g class="t3-fili">${v.fili.map(()=>'<line class="ombra"/><line/>').join('')}</g></svg>${v.nodi.map(n=>`<button type="button" class="t3-nodo" data-n="${n.v}"><i></i><em></em></button>`).join('')}</div>`;
  const campo=box.querySelector('.t3-tela'),attiva=()=>vM&&vM.via&&!vM.fine;
  /* trascinare, oppure toccare il nodo e poi il posto */
  campo.addEventListener('pointerdown',e=>{if(!attiva())return;const b=e.target.closest('.t3-nodo'),n=b?+b.dataset.n:null;
   if(n!==null&&vM.nodi[n].mio){e.preventDefault();try{campo.setPointerCapture(e.pointerId)}catch(x){}tengo={v:n,p:[parseFloat(b.style.left)*10,parseFloat(b.style.top)*10],x:e.clientX,y:e.clientY,mosso:false,era:sceltoM===n};sceltoM=n;hM.suona('tocca',.3);return disegnaM()}
   if(sceltoM!==null){const q=sceltoM;sceltoM=null;posaM(q,luogoM(e,campo))}});
  campo.addEventListener('pointermove',e=>{if(!tengo)return;if(!tengo.mosso&&Math.hypot(e.clientX-tengo.x,e.clientY-tengo.y)<8)return;tengo.mosso=true;tengo.p=luogoM(e,campo);disegnaM()});
  const lascia=e=>{if(!tengo)return;const t=tengo;tengo=null;if(t.mosso&&e.type==='pointerup'&&attiva()){sceltoM=null;posaM(t.v,t.p)}else{if(t.era||t.mosso)sceltoM=null;disegnaM()}};
  for(const t of ['pointerup','pointercancel'])campo.addEventListener(t,lascia);
  /* da tastiera: Invio prende il nodo, le frecce lo portano, Invio lo lascia */
  campo.addEventListener('keydown',e=>{const b=e.target.closest('.t3-nodo'),d={ArrowLeft:[-40,0],ArrowRight:[40,0],ArrowUp:[0,-50],ArrowDown:[0,50]}[e.key];if(!b||!attiva()||!vM.nodi[+b.dataset.n].mio)return;const n=+b.dataset.n;
   if(e.key==='Enter'||e.key===' '){e.preventDefault();if(tengo&&tengo.v===n){const t=tengo;tengo=null;sceltoM=null;posaM(n,t.p)}else{tengo={v:n,p:[parseFloat(b.style.left)*10,parseFloat(b.style.top)*10],x:0,y:0,mosso:true};sceltoM=n;disegnaM()}}
   else if(d&&tengo&&tengo.v===n){e.preventDefault();tengo.p=[Math.max(30,Math.min(970,tengo.p[0]+d[0])),Math.max(50,Math.min(950,tengo.p[1]+d[1]))];disegnaM()}})}
 box.querySelector('.sq-alto b').textContent=`${p.incroci}: ${v.incroci}`;
 metti(box.querySelector('.t3-acqua'),`${esc(p.acqua)} <b class="${v.restano<=5?'poco':''}">${v.restano}</b> ${esc(v.restano===1?p.mossa:p.mosse)}`);
 if(tengo&&(v.fine||!v.nodi[tengo.v].mio))tengo=null;disegnaM();
}
function tramaAccaduto(u,v,h){if(u.nodo===undefined)return;if(v.fine==='male')return sbagliato(h);h.suona('corda',.35);if(u.meglio)h.nota(523-Math.min(12,u.restano)*18)}

/* ---------- stigma ---------- */
let chiaveG='',guardoG=null,giroG=-1;
const RIGHE=[[0,3],[3,7],[7,10]];
function mano(q){ // il dorso di una mano, le squame sopra
 let s='';RIGHE.forEach(([a,b],r)=>{for(let i=a;i<b;i++){const n=b-a,x=100+(i-a-(n-1)/2)*33,y=92+r*29,d=`M${x-15} ${y-9}Q${x} ${y-19} ${x+15} ${y-9}Q${x+15} ${y+9} ${x} ${y+18}Q${x-15} ${y+9} ${x-15} ${y-9}Z`;
  s+=`<path d="${d}" fill="#b98d6c" fill-opacity=".35" stroke="#2a1710" stroke-width="2"/>`+(q[i]?`<path d="${q[i]===2?d:`M${x-15} ${y-1}L${x+15} ${y-1}Q${x+12} ${y+11} ${x} ${y+18}Q${x-12} ${y+11} ${x-15} ${y-1}Z`}" fill="url(#t3-squama)"/><path d="M${x-9} ${y+(q[i]===2?-8:3)}Q${x} ${y+(q[i]===2?-14:0)} ${x+9} ${y+(q[i]===2?-8:3)}" fill="none" stroke="#9fc4c0" stroke-width="1.6" opacity=".7"/>`:'')}});
 return`<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M46 200C50 176 34 156 34 128C34 112 22 100 14 84C8 72 22 64 31 74L46 92C44 64 40 40 44 20C46 8 62 8 65 20L70 58C71 38 72 20 76 8C80 -3 96 -2 98 9L102 56C105 36 108 22 114 11C120 1 134 5 134 17L132 62C137 48 142 38 150 30C159 22 171 30 167 42C160 66 166 92 166 122C166 152 152 172 154 200Z" fill="url(#t3-pelle)" stroke="#1b0f0a" stroke-width="2.5"/><path d="M66 62Q70 76 66 88M100 60Q102 72 100 84M132 66Q132 78 128 88" fill="none" stroke="#5b3626" stroke-width="2.4" opacity=".55"/>${s}</svg>`;
}
const leggi=q=>RIGHE.map(([a,b])=>q.slice(a,b).map(s=>['vuota','a metà','scura'][s]).join(', ')).join('; ');
function stigma(box,v,h){
 const {esc}=h,p=v.parole,solo=v.eroi.length<2;if(chiaveG!==v.partita||!box.firstChild){chiaveG=v.partita;guardoG=null;giroG=-1;
  box.innerHTML='<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="t3-pelle" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9b08c"/><stop offset=".5" stop-color="#a97a5a"/><stop offset="1" stop-color="#56362a"/></linearGradient><linearGradient id="t3-squama" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#31534f"/><stop offset=".5" stop-color="#12201f"/><stop offset="1" stop-color="#050909"/></linearGradient></defs></svg><div class="sq-alto"><b></b><span></span></div><p class="t3-esito" role="status"></p><div class="t3-mani"></div><div class="t3-gridano"></div><div class="t3-indica"><h4></h4><div></div></div>'}
 if(!v.via)return;const $=s=>box.querySelector(s);if(giroG!==v.giro){giroG=v.giro;guardoG=null}
 $('.sq-alto b').textContent=`${p.trovati} ${v.giusti} ${p.di} ${v.giri}`;tacche($('.sq-alto span'),v.max,v.errori,p.pietre);
 const e=v.esito;$('.t3-esito').textContent=e?(e.ok?p.giusta:`${p.sbagliata} ${v.mani[e.diversa]?v.mani[e.diversa].nome:''}.`):'';
 const mie=v.mani.filter(m=>m.mia),mostro=solo?mie.filter(m=>m.v===guardoG):mie;
 metti($('.t3-mani'),mostro.length?mostro.map(m=>`<figure role="img" aria-label="${esc(m.nome)}. ${leggi(m.squame)}">${mano(m.squame)}${mie.length>1?`<figcaption>${esc(solo?m.nome:m.nome.split(' ').pop())}</figcaption>`:''}</figure>`).join(''):`<p>${esc(p.scopri)}</p>`);
 metti($('.t3-gridano'),(v.grida||[]).map(g=>`<p><b>${esc(g.nome)}</b> ${esc(g.testo)}.</p>`).join(''));
 metti($('.t3-indica h4'),solo?'':`${esc(p.indica)} <small>${esc(p.insieme)}</small>`);
 metti($('.t3-indica div'),v.mani.map(m=>`<button type="button" data-sq="${solo?'guarda':'indica'}" data-v="${m.v}" class="${m.voti.length?'votata':''}" aria-pressed="${solo?guardoG===m.v:v.voto===m.v}" ${v.fine?'disabled':''}>${esc(m.nome)}<small>${solo?'':'●'.repeat(m.voti.length)}</small></button>`).join('')+(solo?`<button type="button" class="t3-questa" data-sq="indica" data-v="${guardoG===null?'':guardoG}" ${guardoG===null||v.fine?'disabled':''}>${esc(p.indicaSolo)}</button>`:''));
}
function stigmaAccaduto(u,v,h){if(u.indica!==undefined)return h.suona('gettone',.35);if(u.scelta===undefined)return;if(u.ok){h.suona('segreto',.5);h.nota(392)}else sbagliato(h)}

/* ---------- volto ---------- */
/* il carbone: quattro modi per tratto, in un riquadro 200×240. Le parole che li descrivono stanno in js/content/giochi_v2.js (dicono) */
const V={
 viso:['M100 34C66 34 56 66 58 108C60 156 78 200 100 200C122 200 140 156 142 108C144 66 134 34 100 34Z','M100 42C58 42 42 76 42 114C42 160 66 188 100 188C134 188 158 160 158 114C158 76 142 42 100 42Z','M100 38C64 38 52 62 52 104C52 134 54 158 62 176C74 194 126 194 138 176C146 158 148 134 148 104C148 62 136 38 100 38Z','M100 38C60 38 48 70 52 106C56 142 82 186 100 204C118 186 144 142 148 106C152 70 140 38 100 38Z'],
 capelli:[[...Array(15)].map((_,i)=>{const a=Math.PI*(1.04+.92*i/14)*-1,x=100+58*Math.cos(a),y=98-66*Math.sin(-a)*-1;return`M${x-9} ${y}a10 10 0 1 1 18 4a7 7 0 1 1 -10 -8`}).join(''),
  'M100 32C98 48 72 56 56 84C46 112 48 160 38 206M100 32C102 48 128 56 144 84C154 112 152 160 162 206M96 34C80 38 56 56 48 88C40 120 42 164 28 200M104 34C120 38 144 56 152 88C160 120 158 164 172 200M92 44C76 56 62 70 56 96M108 44C124 56 138 70 144 96',
  'M52 92C56 58 76 44 100 42C124 44 144 58 148 92M60 78C70 58 84 50 98 44M140 78C130 58 116 50 102 44M100 42C78 40 74 14 100 10C126 14 122 40 100 42ZM86 30C94 20 108 20 116 28M90 36C98 30 106 30 112 34',
  'M50 98C46 60 66 34 100 32C134 34 154 60 150 98M58 76L60 88M68 70L69 88M78 66L79 88M88 64L88 88M98 63L98 88M108 64L108 88M118 66L117 88M128 70L127 88M138 74L137 88M56 88L144 88M50 98C52 118 50 134 48 144M150 98C148 118 150 134 152 144'],
 ciglia:['M66 100L92 100M67 103L92 103M66 97L90 97M108 100L134 100M108 103L133 103M110 97L134 97','M66 102Q78 90 92 99M108 99Q122 90 134 102','M66 107Q78 98 91 95M109 95Q122 98 134 107','M66 100Q82 94 100 102Q118 94 134 100M68 103Q84 98 100 105Q116 98 132 103M94 100L106 100'],
 occhi:['M67 117a12 11 0 1 0 24 0a12 11 0 1 0 -24 0ZM109 117a12 11 0 1 0 24 0a12 11 0 1 0 -24 0ZM76 117a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M118 117a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M77 116h6M119 116h6','M66 117Q79 112 92 117Q79 120 66 117ZM108 117Q121 112 134 117Q121 120 108 117Z','M66 116L92 116Q80 129 66 116ZM108 116L134 116Q120 129 108 116ZM68 111Q79 107 90 111M110 111Q121 107 132 111M75 118h8M117 118h8M70 128Q79 133 88 128M112 128Q121 133 130 128','M66 116Q79 126 92 116M70 120L67 125M78 122L77 128M87 120L90 125M108 117Q121 106 134 117Q121 127 108 117ZM117 117a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M118 116h6'],
 naso:['M98 104C96 124 94 138 92 146Q99 153 108 147','M95 112C92 128 84 138 82 146Q88 154 96 148Q100 153 104 148Q112 154 118 146Q116 138 108 130','M96 128Q90 138 92 141Q99 146 107 140M95 142l1 0M103 142l1 0M104 126Q108 132 107 140','M98 102L104 118L92 132Q88 146 94 149Q102 152 110 145M104 118L108 122'],
 bocca:['M74 162Q100 190 126 162M74 162Q100 168 126 162M70 158Q72 162 76 163M130 158Q128 162 124 163','M80 168L120 168M86 169.500L114 169.500','M88 167Q95 160 100 164Q105 160 112 167Q100 180 88 167ZM88 167Q100 170 112 167M94 174h12','M80 172Q102 174 124 158M84 174Q102 177 120 164M126 154Q129 158 126 162'],
 segno:['M130 134a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M131 134h4M132 132v4','M120 134L138 160M122 142l8 -5M127 149l8 -5M131 156l8 -5','M70 134h1M77 131h1M74 140h1M83 137h1M66 141h1M80 144h1M122 137h1M118 144h1M129 131h1M126 143h1M134 138h1M131 146h1M97 130h1M104 133h1','M92 182L110 190M95 187l3 -7M101 190l3 -7M106 192l3 -7'],
 collo:['M78 196L76 214C60 218 40 226 30 240M122 196L124 214C140 218 160 226 170 240M76 204L70 226L100 234L130 226L124 204M100 234L100 240M94 238h1','M80 194L78 212M120 194L122 212M78 210C60 214 36 224 26 240M122 210C140 214 164 224 174 240M74 212L128 240M126 212L72 240M66 216L112 240M134 216L88 240','M80 194L79 212C64 218 42 226 32 240M120 194L121 212C136 218 158 226 168 240M78 212Q90 232 98 230M122 212Q110 232 102 230M92 234a8 8 0 1 0 16 0a8 8 0 1 0 -16 0M97 234h6','M80 194L79 208M120 194L121 208M72 210Q100 224 128 210Q132 218 126 222Q100 234 74 222Q68 218 72 210ZM98 226L84 240M102 226L118 240M94 224a6 5 0 1 0 12 0a6 5 0 1 0 -12 0M70 222C56 226 40 232 32 240M130 222C144 226 160 232 168 240']
};
const tratto=(t,n,c='')=>`<path class="${t} ${c}" d="${V[t][n]}"/>`;
const foglio=(d,nome)=>`<svg viewBox="16 0 168 240" ${nome?`role="img" aria-label="${nome}"`:'aria-hidden="true"'}>${d}</svg>`;
let chiaveV='';
function volto(box,v,h){
 const {esc}=h,p=v.parole,solo=v.eroi.length<2;if(chiaveV!==v.partita||!box.firstChild){chiaveV=v.partita;box.innerHTML='<svg width="0" height="0" style="position:absolute"><filter id="t3-carbone" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="a"/><feDisplacementMap in="SourceGraphic" in2="a" scale="5" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="1" seed="9"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.2 2.5"/><feComposite in="b" operator="in"/></filter></svg><div class="sq-alto"><b></b><span></span></div><div class="t3-bronzo"></div><div class="t3-lato"></div>'}
 if(!v.via)return;const $=s=>box.querySelector(s);
 $('.sq-alto b').textContent=`${p.tratto} ${v.qui+1} di ${v.tot}`;tacche($('.sq-alto span'),v.max,v.errori,p.macchie);
 const base=v.messi.map(m=>tratto(m.t,m.v,m.macchia?'macchia':'')).join(''),vedo=solo&&!v.fine&&scoperto(v.partita,v,h);
 metti($('.t3-bronzo'),foglio(vedo?v.intero.map((n,i)=>tratto(Object.keys(V)[i],n)).join(''):base));
 $('.t3-bronzo').classList.toggle('svanisce',vedo);
 if(v.fine)return metti($('.t3-lato'),'');
 if(vedo)return metti($('.t3-lato'),`<p class="t3-guarda">${esc(p.guarda)}</p><i class="t3-tempo" style="animation-duration:${GUARDA}ms"></i>`);
 /* nei riquadri il tratto da scegliere sta sul viso già disegnato, più leggero */
 const quadro=n=>foglio(v.messi.filter(m=>m.t==='viso'||m.t==='capelli').map(m=>tratto(m.t,m.v,'tenue')).join('')+tratto(v.tratto,n));
 if(v.tocca)metti($('.t3-lato'),`<h4>${esc(solo?p.solo:p.tocca)} <b>${esc(v.nomeTratto)}</b></h4>${v.grida&&v.grida.length?`<p class="t3-dice"><b>${esc(v.grida[0].nome)}</b> «${esc(v.grida[0].testo)}»</p>`:''}<div class="t3-scelte">${v.scelte.map((n,i)=>`<button type="button" data-sq="traccia" data-v="${n}" aria-label="${esc(v.nomeTratto)}, disegno ${i+1}">${quadro(n)}</button>`).join('')}</div>`);
 else metti($('.t3-lato'),`<h4>${esc(p.vedi)} <b>${esc(v.chi)}</b></h4><div class="t3-giusto">${quadro(v.vedo)}<span>${esc(v.nomeTratto)}</span></div>`);
}
function voltoAccaduto(u,v,h){if(!u.tratto)return;if(u.ok){h.suona('carta_posa',.5);h.nota(294+v.qui*24)}else sbagliato(h)}

/* ---------- i tocchi ---------- */
const una=(b,h,a)=>{for(const x of b.parentNode.querySelectorAll('button'))x.disabled=true;root.setTimeout(()=>h.ridisegna(),50);root.setTimeout(()=>{for(const x of b.parentNode?b.parentNode.querySelectorAll('button'):[])x.disabled=false},900);h.trema(12);h.manda(a)}; // se le regole dicono di no, i bottoni tornano
const tocchi={
 addosso:(b,v,h)=>una(b,h,{k:'rispondi',v:+b.dataset.v,da:v.giro}),
 volto:(b,v,h)=>una(b,h,{k:'traccia',v:+b.dataset.v,da:v.giro}),
 stigma:(b,v,h)=>{h.trema(12);if(b.dataset.sq==='guarda'){guardoG=+b.dataset.v;h.suona('tocca',.3);return h.ridisegna()}h.manda({k:'indica',v:+b.dataset.v,da:v.giro})},
 trama:()=>{}
};
Object.assign(root.SQ_SQUADRA.tipi,{addosso:{disegna:addosso,accaduto:addossoAccaduto,tocco:tocchi.addosso},trama:{disegna:trama,accaduto:tramaAccaduto,tocco:tocchi.trama},stigma:{disegna:stigma,accaduto:stigmaAccaduto,tocco:tocchi.stigma},volto:{disegna:volto,accaduto:voltoAccaduto,tocco:tocchi.volto}});
})(window);
