/* Il Baratro — luoghi da frugare: lo schermo. Buio, lanterna sotto il dito, gruppo che si sposta, la cosa che scende col rumore.
   Sta fuori da #app come il teatro. Regole in js/luogo5e.js, testi in js/content/luoghi_v2.js.
   Riceve una vista e una funzione «manda»: non tocca lo stato della partita. */
(function(root){
'use strict';
const node=typeof module!=='undefined';
/* raggio della luce in centesimi della larghezza del disegno; il disegno è 16:9 */
const LUCE=11.5,FORMATO=16/9;
const distanza=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)/FORMATO);
const illuminato=(p,luce)=>distanza(p,luce)<=LUCE;
/* figura piccola in fondo, grande davanti: dai piedi (y) */
const grandezza=y=>Math.max(.42,Math.min(1.12,(y-44)/40));
/* dove aspetta chi non ha ancora frugato: in fila sul davanti, a sinistra */
const attesa=(i,n)=>({x:9+i*Math.min(8,38/Math.max(1,n)),y:93-(i%2)*4});
const NOTE={candela:392,uncino:294,goccia:523,occhio:220};
const PURO={LUCE,distanza,illuminato,grandezza,attesa};
if(node){module.exports=PURO;return}

const doc=root.document,esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ridotto=()=>root.matchMedia('(prefers-reduced-motion: reduce)').matches;
const suona=(n,v)=>{try{root.SQ_SFX.play(n,v)}catch(e){}},nota=k=>{try{root.SQ_SFX.nota(NOTE[k]||330)}catch(e){}};
/* i quattro segni nella cera, disegnati qui */
const T='fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const SEGNI={
 candela:`<path ${T} d="M38 84h24V48H38zM30 84h40M50 48v-8"/><path fill="currentColor" d="M50 12c9 11 8 22 0 26-8-4-9-13 0-26z"/>`,
 uncino:`<path ${T} d="M56 14v36c0 6 4 9 4 18a18 18 0 0 1-36 0c0-5 2-9 5-12M29 56l-9 3M29 56l3 9"/><circle cx="56" cy="14" r="6" ${T}/>`,
 goccia:`<path ${T} d="M50 14c15 21 24 33 24 47a24 24 0 0 1-48 0c0-14 9-26 24-47z"/><path ${T} d="M38 62c0 8 5 12 11 13"/>`,
 chiave:`<circle cx="34" cy="34" r="17" ${T}/><path ${T} d="M46 46l36 36M70 70l9-9M59 59l8-8"/>`,
 occhio:`<path ${T} d="M10 50c12-19 26-27 40-27s28 8 40 27c-12 19-26 27-40 27S22 69 10 50z"/><circle cx="50" cy="50" r="12" fill="currentColor"/><path ${T} d="M50 12v-4M24 18l-3-5M76 18l3-5"/>`};
const segno=k=>`<svg viewBox="0 0 100 100" aria-hidden="true">${SEGNI[k]||''}</svg>`;

let el=null,v=null,manda=()=>{},luce={x:12,y:70},giu=false,carta=null,visti=new Set(),premuti=[],chiave='',ultimoN=-1,iniziato=false,giro=0,attende=0;
const $=s=>el.querySelector(s);
function crea(){
 el=doc.createElement('section');el.id='luogo';el.setAttribute('aria-label','Luogo da frugare');
 el.innerHTML=`<div class="lg-quadro"><img class="lg-fondo" alt="" draggable="false"><div class="lg-cosa"><img alt="" draggable="false"></div><div class="lg-gente"></div><div class="lg-buio"></div><div class="lg-calore"></div><div class="lg-punti"></div></div>
 <div class="lg-rosso"></div><div class="lg-rumore" role="status"></div><div class="lg-gruppo"></div><p class="lg-aiuto"></p><button type="button" class="lg-guardia">Fai la guardia<small>una mossa, 2 di rumore in meno</small></button><button type="button" class="lg-via"></button><aside class="lg-carta" aria-live="polite"></aside>`;
 const q=$('.lg-quadro');
 q.addEventListener('pointerdown',e=>{giu=true;sposta(e)});
 q.addEventListener('pointermove',e=>{if(giu||e.pointerType==='mouse')sposta(e)});
 for(const t of ['pointerup','pointercancel','pointerleave'])q.addEventListener(t,()=>{giu=false});
 el.addEventListener('focusin',e=>{const b=e.target.closest('.lg-p');if(b&&b.matches(':focus-visible')){luce={x:+b.dataset.x,y:+b.dataset.y};illumina()}});
 el.addEventListener('click',tocco);
 doc.body.append(el);
}
function sposta(e){root.cancelAnimationFrame(giro);giro=0;const r=$('.lg-quadro').getBoundingClientRect();luce={x:(e.clientX-r.left)/r.width*100,y:(e.clientY-r.top)/r.height*100};illumina()}
function illumina(){
 const q=$('.lg-quadro');q.style.setProperty('--lx',luce.x+'%');q.style.setProperty('--ly',luce.y+'%');
 el.querySelectorAll('.lg-p').forEach(b=>{const si=illuminato({x:+b.dataset.x,y:+b.dataset.y},luce);b.classList.toggle('luce',si);
  if(si&&!visti.has(b.dataset.p)&&!giro){visti.add(b.dataset.p);b.classList.add('visto');suona('tocca',.2)}});
}
/* all'inizio la lanterna fa un giro da sola: si capisce che è quella a comandare */
function giroIniziale(){
 if(ridotto()){luce={x:50,y:60};return illumina()}
 const t0=root.performance.now(),passo=t=>{const k=Math.min(1,(t-t0)/2600),e=k*k*(3-2*k);luce={x:8+e*62,y:72-Math.sin(e*Math.PI)*30-e*14};giro=k<1?root.requestAnimationFrame(passo):0;illumina()};
 giro=root.requestAnimationFrame(passo);
}

/* ---------- disegno ---------- */
const io=()=>v.eroi.find(p=>p.id===v.io);
const appunti=()=>v.punti.filter(p=>p.trovato&&p.indizio);
function disegna(){
 $('.lg-punti').innerHTML=[...v.punti.map(p=>({...p,c:p.trovato?'fatto':''})),{id:'cassa',...v.cassa,c:'cassa'+(v.aperta?' fatto':'')}].map(p=>`<button type="button" class="lg-p ${p.c}${p.segreto?' segreto':''}${visti.has(p.id)?' visto':''}${p.y>72?' basso':''}" data-p="${esc(p.id)}" data-x="${p.x}" data-y="${p.y}" style="left:${p.x}%;top:${p.y}%" aria-label="${esc(p.nome)}${p.trovato?', già frugato':''}"><i></i><span>${esc(p.nome)}</span></button>`).join('');
 $('.lg-rumore').innerHTML=`<b>${esc(v.minaccia.nome)}</b><span class="lg-tacche" aria-label="Rumore ${v.rumore} su ${v.max}">${Array.from({length:v.max},(_,i)=>`<i class="${i<v.rumore?'on':''}"></i>`).join('')}</span><em>${esc(v.aperta?'Aspetta il canto. Non vi cerca più.':v.minaccia.stato)}</em>`;
 $('.lg-gruppo').innerHTML=v.eroi.map(p=>`<span class="${p.id===v.io?'io':''}"><b>${esc(p.nome)}</b><i>${p.restano?'●'.repeat(p.restano):'fermo'}</i></span>`).join('');
 const m=io(),finite=v.eroi.every(p=>!p.restano);
 $('.lg-aiuto').textContent=!m?'Stai guardando.':v.aperta?(m.restano?'La cassa è aperta. Puoi ancora frugare, il rumore non conta più.':'La cassa è aperta.'):finite?'Nessuno ha più mosse. Provate la cassa, o andate.':m.restano?(visti.size>2&&carta===null&&m.restano<5?`Hai ${m.restano} ${m.restano===1?'mossa':'mosse'}.`:v.aiuto):'Hai finito le mosse. Racconta agli altri che cosa hai visto.';
 const b=$('.lg-via');b.hidden=!m;b.textContent=v.votato?`Aspetti gli altri · ${v.voti}/${v.eroi.length}`:v.voti?`Andiamo · ${v.voti}/${v.eroi.length}`:'Andiamo';b.disabled=!!v.votato;b.classList.toggle('pronto',v.aperta||finite);
 $('.lg-guardia').hidden=!m||!m.restano||m.guardia||!v.rumore||v.aperta;
 const q=v.rumore/v.max;el.style.setProperty('--q',v.aperta?.12:q);el.dataset.allarme=v.aperta?0:Math.min(3,Math.ceil(q*3));
 illumina();
}
/* il gruppo cammina fino a dove ha frugato */
function gente(){
 const g=$('.lg-gente'),n=v.eroi.length;
 v.eroi.forEach((p,i)=>{let f=g.querySelector(`[data-k="${root.CSS.escape(p.id)}"]`);const d=v.figure[p.id]||{};
  if(!f){f=doc.createElement('div');f.className='lg-fig';f.dataset.k=p.id;f.innerHTML=`<img alt="" draggable="false" src="${esc(d.fronte)}">`;const L=quadro(),q=L?root.SQ_PASSI.posti(L.pav,L.gruppo,n,.65)[i]:null,a=q?{x:q[0],y:q[1]}:attesa(i,n);posa(f,a,d.alto);g.append(f)}});
}
/* il pavimento del disegno (js/content/quadri_v2.js): grandezza giusta a ogni passo e strada che aggira gli ingombri */
const quadro=()=>{const n=(String(v&&v.fondo).match(/([^/]+)\.webp/)||[])[1],q=root.SQ_QUADRI&&root.SQ_QUADRI.QUADRI[n];if(!q)return null;return quadro.n===n?quadro.L:(quadro.n=n,quadro.L={...q,pav:root.SQ_PASSI.pavimento(q)})};
const altezza=(alto,y)=>{const L=quadro();return L?L.pav.alta(y)*(alto||1.24)/1.24:(alto||1.24)*26*grandezza(y)};
function posa(f,a,alto,cammino){
 const da=[parseFloat(f.style.left),parseFloat(f.style.top)],L=quadro(),stato=p=>({left:p[0]+'%',top:p[1]+'%',height:altezza(alto,p[1])+'cqh'});
 const via=L&&cammino&&!isNaN(da[0])?L.pav.percorso(da,[a.x,a.y]):null,lunga=via?L.pav.lunga(via):0;
 Object.assign(f.style,stato([a.x,a.y]));f.style.zIndex=Math.round(a.y);
 const gira=(dx,dz)=>{f.classList.toggle('verso-sinistra',dx<-.1);dorso(f,dz>Math.abs(dx)*.55)};
 if(!via||lunga<.1||ridotto()||!f.animate)return 0;
 const ms=Math.max(500,Math.min(2600,lunga/1.9*1000)),n=24,passi=Array.from({length:n+1},(_,i)=>L.pav.aMetri(via,lunga*i/n));
 f.animate(passi.map(q=>({...stato(q.p),zIndex:Math.round(q.p[1])})),{duration:ms,easing:'linear'});
 passi.forEach((q,i)=>i<n&&root.setTimeout(()=>gira(q.dx,q.dz),ms*i/n));
 return ms;
}
const dorso=(f,si)=>{const d=v&&v.figure[f.dataset.k],im=f.querySelector('img');if(!d)return;const src=si&&d.retro?d.retro:d.fronte;if(im.getAttribute('src')!==src)im.src=src};
function cammina(u){
 const f=$(`.lg-fig[data-k="${root.CSS.escape(u.pid)}"]`),p=u.k==='sigilli'?v.cassa:v.punti.find(q=>q.id===u.punto);
 if(!f)return;let a=p&&p.piede;
 if(!a&&u.punto){/* un punto che questo telefono non vede: l'eroe sparisce dietro il pilastro di destra */a={x:88,y:82}}
 if(a){const accanto=[...el.querySelectorAll('.lg-fig')].filter(o=>o!==f&&Math.abs(parseFloat(o.style.left)-a.x)<4&&Math.abs(parseFloat(o.style.top)-a.y)<5).length;
  f.classList.add('passo');const ms=posa(f,{x:a.x-accanto*4.5,y:a.y+accanto},(v.figure[u.pid]||{}).alto,true)||1000;root.setTimeout(()=>{f.classList.remove('passo');dorso(f,p&&p.y<a.y-8)},ms)}
}
function accaduto(u){
 const mio=u.pid===v.io,tira=mio&&u.tiro;if(!tira)cammina(u);
 const dopo=()=>{ // il dado si guarda fino in fondo
  if(!v||v.ultimo.n!==u.n)return void(attende=0);
  if(mio&&(doc.querySelector('#ov.on')||doc.querySelector('.es4-velo')))return void(attende=root.setTimeout(dopo,120));
  attende=0;if(tira)cammina(u); // chi ha tirato si vede andare quando il dado si è posato
  if(u.rumore>0){suona(v.rumore>=v.max*.6?'ringhio':'caduta',.7);scossa('trema')}
  if(u.k==='sigilli'){premuti=[];if(u.ok){suona('vittoria',.6);scossa('aperta')}else{suona('eco',.8);scossa('errore')}}
  else if(u.k==='cerca'&&u.ok)suona(v.punti.find(p=>p.id===u.punto)?.indizio?'pagina':'oggetto',.7);
  if(mio)carta=u.k==='sigilli'?{k:'cassa'}:u.k==='guardia'?null:{k:'punto',id:u.punto,appena:true};
  disegna();scriviCarta();
 };
 /* il velo del dado si apre subito dopo questo ridisegno */
 attende=root.setTimeout(dopo,mio&&u.tiro?90:0);
}
function scossa(c){el.classList.remove(c);void el.offsetWidth;el.classList.add(c);root.setTimeout(()=>el.classList.remove(c),1100)}

const chiudi='<button type="button" class="lg-x" data-l="chiudi" aria-label="Chiudi">×</button>';
function righeAppunti(){const l=appunti();return `<div class="lg-app"><h4>Che cosa sapete</h4>${l.length?l.map(p=>p.dice?`<p>${esc(p.dice)}${p.mio&&!p.detto&&v.eroi.length>1?`<button type="button" data-l="dillo:${esc(p.id)}">Mostralo a tutti</button>`:''}</p>`:`<p class="altri">${esc(p.di)} ha trovato qualcosa: ${esc(p.nome.toLowerCase())}. Fattelo dire.</p>`).join(''):'<p class="altri">Ancora niente. Frugate in giro: qualcuno ha lasciato tracce.</p>'}</div>`}
function scriviCarta(){
 const c=$('.lg-carta');if(!carta){c.className='lg-carta'+(/sinistra/.test(c.className)?' sinistra':'');delete el.dataset.carta;return}
 const m=io();let h='',lato='';
 if(carta.k==='inizio'){h=`<h2>${esc(v.titolo)}</h2><p>${esc(v.testo)}</p><p class="lg-regola">${v.eroi.length>1?`Ognuno fruga dal suo telefono, senza votare. Quello che trovi lo leggi solo tu: dillo a voce.`:'Hai cinque mosse. Usale bene.'} Se fate troppo rumore, vi sente.</p><button type="button" class="lg-b sang" data-l="comincia">Alza la lanterna</button>`;lato=' centro'}
 else if(carta.k==='via'){h=chiudi+`<h3>${v.aperta?'La cassa è vostra':'Andate via così?'}</h3><p>${v.aperta?'La cassa è aperta: potete prenderla e andare.':'La cassa è ancora chiusa. La cera si può rompere a mani nude: 3 di Sanità a testa, e quello sopra le travi vi sente arrivare.'}</p><button type="button" class="lg-b sang" data-l="vota">${v.aperta?'Prendiamola':'Rompiamo la cera'}</button><button type="button" class="lg-b" data-l="chiudi">Restiamo ancora</button>`}
 else if(carta.k==='cassa'){
  const u=v.ultimo&&v.ultimo.k==='sigilli'?v.ultimo:null,nome=u&&v.eroi.find(p=>p.id===u.pid)?.nome||'',sbaglio=u&&!u.ok&&carta.esito!==0&&!v.aperta,sanno=appunti().length>0;
  h=chiudi+`<h3>${esc(v.cassa.nome)}</h3>${sbaglio||v.aperta||!sanno?`<p>${esc(v.aperta?v.cassa.giusto:sbaglio?v.cassa.sbagliato.replace('{eroe}',nome):v.cassa.testo)}</p>`:righeAppunti()}`;
  if(v.aperta)h+=`<div class="lg-cera ok">${(v.fila||[]).map(k=>`<span>${segno(k)}</span>`).join('')}</div><button type="button" class="lg-b" data-l="chiudi">Bene</button>`;
  else h+=`<div class="lg-cera">${Object.entries(v.segni).map(([k,n])=>{const i=premuti.indexOf(k);return `<button type="button" data-l="segno:${k}" class="${i>=0?'on':''}" aria-pressed="${i>=0}" aria-label="${esc(n)}${i>=0?', premuto per '+(i+1)+'º':''}">${segno(k)}<b>${i>=0?i+1:''}</b><em>${esc(n.replace(/^l[a']\s?/i,''))}</em></button>`}).join('')}</div>
   <button type="button" class="lg-b sang" data-l="affonda" ${premuti.length<3||!m?'disabled':''}>${premuti.length<3?`Scegline ${3-premuti.length===1?'ancora uno':3-premuti.length}`:'Affonda i segni'}</button><p class="lg-costo">Se sbagli: 2 di rumore e 3 di Sanità. Provare non costa mosse.</p>`+(sbaglio||!sanno?righeAppunti():'');
 }else{
  const p=v.punti.find(q=>q.id===carta.id),u=v.ultimo;if(!p){carta=null;return scriviCarta()}
  h=chiudi+`${p.segreto?'<small class="lg-solo">Solo tu lo vedi</small>':''}<h3>${esc(p.nome)}</h3>`;
  if(p.trovato)h+=p.dice?`<p class="lg-trovato">${esc(p.dice)}</p>${carta.appena&&u?.res?`<p class="lg-res">${esc(u.res)}</p>`:''}${p.mio&&!p.detto&&v.eroi.length>1?`<p class="lg-costo">Lo leggi solo tu. Dillo a voce, oppure:</p><button type="button" class="lg-b" data-l="dillo:${esc(p.id)}">Mostralo a tutti</button>`:''}<button type="button" class="lg-b" data-l="chiudi">Continua a cercare</button>`:`<p>${esc(p.di)} ha già frugato qui, e ha trovato qualcosa. Fattelo dire.</p>`;
  else{const fallito=carta.appena&&u&&u.punto===p.id&&!u.ok;
   h+=`<p>${fallito?'Niente da fare, e qualcosa ha cigolato. Ma c\'è ancora.':esc(p.testo)}</p>`;
   if(!m)h+='';else if(!m.restano)h+='<p class="lg-costo">Hai finito le mosse. Dillo a qualcuno che ne ha ancora.</p>';
   else h+=`<button type="button" class="lg-b sang" data-l="calma:${esc(p.id)}"><b>${esc(p.calma.t)}</b><span>${esc(p.calma.nome)} ${p.calma.cd}+ · ${p.calma.prob}%. Se fallisci, 1 di rumore</span></button><button type="button" class="lg-b" data-l="fretta:${esc(p.id)}"><b>${esc(p.fretta.t)}</b><span>Riesce sempre, 2 di rumore</span></button><p class="lg-costo">Costa una mossa. Te ne ${m.restano===1?'resta 1':'restano '+m.restano}.</p>`}
  lato=p.x>54?' sinistra':'';
 }
 if(carta.k==='cassa')lato=v.cassa.x>54?' sinistra':'';
 c.innerHTML=h;c.className='lg-carta on'+lato;el.dataset.carta=lato.trim()||'destra';
}
function tocco(e){
 if(!v)return; // il luogo si è appena chiuso
 const p=e.target.closest('.lg-p');
 if(p){if(!iniziato)return;luce={x:+p.dataset.x,y:+p.dataset.y};visti.add(p.dataset.p);illumina();suona('carta_gira',.4);carta=p.dataset.p==='cassa'?{k:'cassa'}:{k:'punto',id:p.dataset.p};return scriviCarta()}
 if(e.target.closest('.lg-guardia')){suona('scudo',.5);return manda({k:'guardia'})}
 if(e.target.closest('.lg-via')){carta={k:'via'};return scriviCarta()}
 const b=e.target.closest('[data-l]');
 if(!b){if(iniziato&&carta&&!e.target.closest('.lg-carta')){carta=null;scriviCarta()}return}
 if(b.disabled)return;const [k,x]=b.dataset.l.split(':');
 if(k==='chiudi'){carta=null;disegna();return scriviCarta()}
 if(k==='comincia'){iniziato=true;carta=null;suona('gettone',.5);scriviCarta();el.classList.add('via');return giroIniziale()}
 if(k==='segno'){const i=premuti.indexOf(x);if(i>=0)premuti.splice(i);else if(premuti.length<3){premuti.push(x);nota(x)}carta={k:'cassa',esito:0};return scriviCarta()}
 if(k==='affonda')return manda({k:'sigilli',ordine:premuti.slice()});
 if(k==='dillo')return manda({k:'dillo',punto:x});
 if(k==='vota'){carta=null;scriviCarta();return manda({voto:true})}
 if(k==='calma'||k==='fretta'){b.disabled=true;return manda({k:'cerca',punto:x,modo:k})}
}

/* nuova = null: nessun luogo sullo schermo */
function aggiorna(nuova,f){
 if(!nuova){if(el&&!el.hidden){el.hidden=true;root.cancelAnimationFrame(giro);giro=0;root.clearTimeout(attende);attende=0}doc.body.classList.remove('con-luogo');v=null;return}
 if(!el)crea();manda=f;v=nuova;el.hidden=false;doc.body.classList.add('con-luogo');
 const k=v.id+'|'+v.partita;
 if(k!==chiave){chiave=k;visti=new Set();premuti=[];ultimoN=v.ultimo?v.ultimo.n:0;luce={x:12,y:70};iniziato=!!(v.ultimo&&v.punti.some(p=>p.mio));carta=iniziato?null:{k:'inizio'};
  el.classList.toggle('via',iniziato);$('.lg-fondo').src=v.fondo;$('.lg-cosa img').src=v.minaccia.fig;el.style.setProperty('--mx',v.minaccia.x+'%');$('.lg-gente').innerHTML=''}
 gente();
 if(v.ultimo&&v.ultimo.n!==ultimoN){ultimoN=v.ultimo.n;return accaduto(v.ultimo)}
 if(!attende){disegna();scriviCarta()}
}
root.SQ_LUOGO={...PURO,aggiorna,segno};
})(typeof window!=='undefined'?window:globalThis);
