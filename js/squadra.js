/* Il Baratro — giochi di squadra, seconda serie: lo schermo. Labirinto (la mappa di Ysmera), candele (Noruun) nomi (il rito di Thessalor) , ritmo (la soglia di Dhurgaal) registro (il capo finale), corde (gli adepti di Tuul), stella (la folla di Ymrath), indizi (il fregio di Dhurgaal), specchi (l'archivio di Dolmor), conchiglie (il tempio di Selvane) e lettere (il Cancello d'Ossa).
   Li chiama js/giochi.js, che tiene la cornice comune: carta d'inizio e di fine, «Salta», scosse, suoni.
   Ogni tipo: disegna(campo,v,h) e accaduto(u,v,h). h = {esc,manda,suona,nota,trema,scossa,nome}. Regole in js/squadra5e.js. */
(function(root){
'use strict';
const VEDI=7000; // da soli: quanto restano accese le lanterne
/* candele: ognuna sta sulla mensola al posto della sua altezza; se due sono vicine si fanno largo senza cambiare ordine */
function posti(l,largo,min){
 const o=l.map((c,i)=>({i,x:c.v/100*largo})).sort((a,b)=>a.x-b.x);
 for(let k=1;k<o.length;k++)o[k].x=Math.max(o[k].x,o[k-1].x+min);
 if(o.length&&o[o.length-1].x>largo){o[o.length-1].x=largo;for(let k=o.length-2;k>=0;k--)o[k].x=Math.min(o[k].x,o[k+1].x-min)}
 const r=[];for(const c of o)r[c.i]=c.x;return r;
}
/* ritmo: quale dei miei battiti voleva colpire questo dito, e di quanto è fuori tempo. t = millisecondi dal primo battito d'attacco */
const RITARDO=40; // il suono esce sempre un poco dopo
function colpoVicino(t,v,fatti){
 const l=v.battute.filter(b=>b.mia&&b.colpo===null&&!fatti.has(b.b)).map(b=>({b:b.b,s:Math.round(t-RITARDO-(v.attacco+b.b)*v.passo)})).sort((a,b)=>Math.abs(a.s)-Math.abs(b.s))[0];
 return l&&Math.abs(l.s)<v.passo*.95?l:null;
}
/* dove siamo nella strofa: canto, silenzio o attesa, e in quale verso */
function versoA(t,tempi,silenzio){for(let k=0;k<tempi.length;k++){if(t<tempi[k].a)return{k,fase:'attesa',da:t-tempi[k].a};if(t<tempi[k].b)return{k,fase:'canto',manca:tempi[k].b-t};if(t<tempi[k].b+silenzio)return{k,fase:'silenzio',da:t-tempi[k].b}}return{k:tempi.length,fase:'fine'}}
const alta=v=>16+v*.84; // percento dello spazio sopra la mensola
if(typeof module!=='undefined'){module.exports={versoA,colpoVicino,posti,alta,VEDI};return}

const doc=root.document,maiuscola=t=>t.charAt(0).toUpperCase()+t.slice(1);
/* ---------- labirinto ---------- */
let fino=0,spegne=null,chiaveL='';
const FRECCE=['M12 4l7 9h-4.4v7H9.4v-7H5z','M12 20l-7-9h4.4V4h5.2v7H19z','M4 12l9-7v4.4h7v5.2h-7V19z','M20 12l-9 7v-4.4H4V9.4h7V5z'],POSTO=['1/2','3/2','2/1','2/3'];
const lanterna='<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 3v6M12 13h16l-3-4H15zM13 14l-2 24h18l-2-24zM10 39h20v4H10z" fill="#2a120a" stroke="#1a0b06" stroke-width="1.5"/><path d="M16 16h8l1.4 20H14.6z" fill="#e2542a"/><path d="M20 20c4 6 3.500 9 0 13-3.500-4-4-7 0-13z" fill="#ffd79a"/></svg>';
function labirinto(box,v,h){
 const {esc}=h,W=v.cols,H=v.rows,cx=p=>(p%W+.5)/W*100,cy=p=>(Math.floor(p/W)+.5)/H*100;
 if(chiaveL!==v.partita||!box.firstChild){chiaveL=v.partita;fino=0;
  let strade='';for(let p=0;p<W*H;p++)for(const [dx,dy] of [[1,0],[0,1]]){const x=p%W+dx,y=Math.floor(p/W)+dy;if(x>=W||y>=H)continue;const a=[(p%W+.5)*100,(Math.floor(p/W)+.5)*100],b=[(x+.5)*100,(y+.5)*100],s=((p*37+dx*13)%9-4)*2.2;
   strade+=`<path d="M${a} Q${(a[0]+b[0])/2+dy*s} ${(a[1]+b[1])/2+dx*s} ${b}"/>`}
  let punti='';for(let p=0;p<W*H;p++){const r=5+(p*29%5);punti+=`<circle cx="${(p%W+.5)*100}" cy="${(Math.floor(p/W)+.5)*100}" r="${r}"/>`;for(let k=0;k<5;k++)punti+=`<circle cx="${(p%W+.5)*100+((p*53+k*71)%74-37)}" cy="${(Math.floor(p/W)+.5)*100+((p*31+k*47)%70-35)}" r="${1.2+(k*p)%3*.5}" opacity=".5"/>`}
  box.innerHTML=`<div class="sq-foglio"><div class="sq-pianta" style="--w:${W};--h:${H}"><svg class="sq-inchiostro" viewBox="0 0 ${W*100} ${H*100}" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#3a2415" stroke-width="2.4" stroke-dasharray="3 9" stroke-linecap="round" opacity=".62">${strade}</g><path class="sq-traccia" fill="none"/><g fill="#2c190d">${punti}</g></svg>
   ${[...'ABCDEFGHIJ'].slice(0,W).map((l,i)=>`<b class="sq-col" style="left:${(i+.5)/W*100}%">${l}</b>`).join('')}${Array.from({length:H},(_,i)=>`<b class="sq-riga" style="top:${(i+.5)/H*100}%">${i+1}</b>`).join('')}<div class="sq-cose"></div><i class="sq-segno"></i></div></div>
   <aside class="sq-lato"><div class="sq-vita"></div><div class="sq-croce"></div><div class="sq-parla"></div></aside>`}
 const via=v.traccia.concat(v.pos).map(p=>[(p%W+.5)*100,(Math.floor(p/W)+.5)*100]);
 box.querySelector('.sq-traccia').setAttribute('d',via.length>1?'M'+via.join('L'):'');
 /* da soli le lanterne si vedono un momento, dall'inizio o dopo «Riguarda» */
 const ora=root.performance.now();if(v.coperti&&h.iniziato&&(!fino||v.sguardi>(box._sg||0))){box._sg=v.sguardi;fino=ora+VEDI;root.clearTimeout(spegne);spegne=root.setTimeout(()=>h.ridisegna(),VEDI+60)}
 if(!v.sguardi)box._sg=0;
 const accese=!v.coperti||ora<fino,tutte=v.soste.every(s=>s.presa),visti=new Set(v.visti.map(p=>p.p));
 box.querySelector('.sq-cose').innerHTML=v.soste.map(s=>`<span class="sq-sosta${s.presa?' presa':''}" style="left:${cx(s.p)}%;top:${cy(s.p)}%"><i></i><em>${esc(s.nome)}</em></span>`).join('')
  +`<span class="sq-porta${tutte?' aperta':''}" style="left:${cx(v.uscita)}%;top:${cy(v.uscita)}%"><svg viewBox="0 0 40 48" aria-hidden="true"><path d="M5 46V20a15 15 0 0 1 30 0v26z" fill="#1d0f08"/><path d="M10 46V21a10 10 0 0 1 20 0v25z" fill="${tutte?'#f0b65a':'#4a2c18'}"/></svg><em>${esc(v.parole.uscita)}</em></span>`
  +(accese?v.pericoli:v.visti).concat(accese?v.visti.filter(p=>!v.pericoli.some(q=>q.p===p.p)):[]).map(p=>`<span class="sq-lanterna${visti.has(p.p)?' vista':''}" style="left:${cx(p.p)}%;top:${cy(p.p)}%" role="img" aria-label="${esc(p.casa)}: ${esc(v.parole.pericolo)}">${lanterna}</span>`).join('');
 const s=box.querySelector('.sq-segno');s.style.left=cx(v.pos)+'%';s.style.top=cy(v.pos)+'%';
 box.querySelector('.sq-vita').innerHTML=`<span>${esc(v.parole.respiro)}</span><div aria-label="${v.respiro} su ${v.respiroMax}">${Array.from({length:v.respiroMax},(_,i)=>`<i class="${i<v.respiro?'on':''}"></i>`).join('')}</div>`;
 const fermo=v.coperti&&accese;
 box.querySelector('.sq-croce').innerHTML=v.direzioni.map(d=>`<button type="button" data-sq="passo" data-v="${d.d}" style="grid-area:${POSTO[d.d]}" ${d.puo&&!v.fine&&!fermo?'':'disabled'} aria-label="${esc(d.nome)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${FRECCE[d.d]}"/></svg></button>`).join('')+`<small>${esc(v.eroi.length>1?v.parole.spingi:'')}</small>`;
 box.querySelector('.sq-parla').innerHTML=tutte?`<p class="sq-forte">${esc(v.parole.vince)}.</p>`:v.coperti?(accese?`<p class="sq-forte">Tienile a mente.</p>`:`<button type="button" class="sq-filo" data-sq="riguarda" ${v.respiro<2?'disabled':''}>${esc(v.parole.riguarda)}</button>`):(v.grida||[]).slice(0,2).map(g=>`<p><b>${esc(g.nome)}</b> «${esc(g.testo)}»</p>`).join('');
}
function labirintoAccaduto(u,v,h){
 if('male' in u){h.suona('eco',.7);h.trema(160);h.scossa('male')}
 else if(u.k==='passo'){h.suona(u.sosta!==null&&u.sosta!==undefined?'segreto':'carta_posa',.5);if(u.sosta!==null&&u.sosta!==undefined)h.nota(392+v.soste.filter(s=>s.presa).length*98)}
}

/* ---------- candele ---------- */
const cera=(v,accesa,storta)=>{const h=Math.round(alta(v)*2),y=208-h,g='c'+v+(accesa?'a':'s'); // 200 unità sopra la mensola
 const orlo=`M4 ${y+7}C5 ${y+1} 9 ${y+3} 13 ${y}C17 ${y-3} 22 ${y+4} 25 ${y+1}C28 ${y-1} 30 ${y+3} 30 ${y+8}`;
 return `<svg viewBox="-14 -12 62 226" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="${y}" x2="0" y2="208" gradientUnits="userSpaceOnUse">${accesa?'<stop offset="0" stop-color="#fffbe6"/><stop offset=".12" stop-color="#ffe3a0"/><stop offset=".38" stop-color="#e79a45"/><stop offset="1" stop-color="#6d3418"/>':storta?'<stop offset="0" stop-color="#5d5247"/><stop offset="1" stop-color="#29231e"/>':'<stop offset="0" stop-color="#d8cbb0"/><stop offset=".5" stop-color="#a3947b"/><stop offset="1" stop-color="#564b3d"/>'}</linearGradient><linearGradient id="${g}l"><stop offset="0" stop-opacity=".5"/><stop offset=".3" stop-opacity="0"/><stop offset=".6" stop-opacity="0"/><stop offset="1" stop-opacity=".6"/></linearGradient></defs>
 <g ${storta?`transform="rotate(${v%2?13:-13} 17 208)"`:''}><path d="${orlo}V206H4Z" fill="url(#${g})"/><path d="${orlo}V206H4Z" fill="url(#${g}l)"/>
 <path d="M6 ${y+6}q-1 ${Math.min(26,h*.4)} 1.500 ${Math.min(34,h*.5)}q3 2 3-3q-1-${Math.min(16,h*.3)} 1-${Math.min(24,h*.4)}zM24 ${y+5}q0 ${Math.min(14,h*.25)} 1.500 ${Math.min(20,h*.35)}q2.500 1 2-3l-.5-${Math.min(15,h*.25)}z" fill="${accesa?'#fff0c0':storta?'#6b6054':'#e6dbc3'}" opacity=".55"/></g></svg>`};
let chiaveC='',giroC=-1,tenda=0;
function candele(box,v,h){
 const {esc}=h;if(chiaveC!==v.partita||!box.firstChild){chiaveC=v.partita;giroC=-1;box.innerHTML=`<div class="sq-nicchia"></div><div class="sq-mensola"><div class="sq-fila"></div></div><div class="sq-alto"><b></b><span></span></div><div class="sq-altri"></div><div class="sq-mano"></div>`}
 if(!v.via)return;
 if(giroC!==v.giroN){if(giroC>=0){box.classList.add('nuovo');root.clearTimeout(tenda);tenda=root.setTimeout(()=>box.classList.remove('nuovo'),2400)}giroC=v.giroN;box.querySelector('.sq-fila').innerHTML=''}
 box.querySelector('.sq-alto b').textContent=`Giro ${v.giro} di ${v.giri}`;
 box.querySelector('.sq-alto span').innerHTML=Array.from({length:v.max},(_,i)=>`<i class="${i<v.max-v.errori?'on':''}"></i>`).join('');box.querySelector('.sq-alto span').setAttribute('aria-label',`Errori ${v.errori} su ${v.max}`);
 const tutte=[...v.accese.map(a=>({...a,tipo:a.storta?'storta':'accesa'})),...v.mie.map((n,i)=>({v:n,mia:true,tipo:i?'attesa':'prossima'}))],fila=box.querySelector('.sq-fila'),largo=fila.clientWidth||700,x=posti(tutte,largo,Math.min(38,largo/Math.max(1,tutte.length)));
 const tieni=new Set();tutte.forEach((c,i)=>{let e=fila.querySelector(`[data-c="${c.v}"]`);if(!e){e=doc.createElement('div');e.dataset.c=c.v;fila.append(e)}tieni.add(String(c.v));
  if(e.dataset.t!==c.tipo){e.dataset.t=c.tipo;e.className='sq-candela '+c.tipo+(c.mia?' mia':'');e.innerHTML=cera(c.v,c.tipo==='accesa',c.tipo==='storta')+`<b>${c.v}</b>`+(c.nome&&!c.mia?`<em>${esc(c.nome)}</em>`:'')}
  e.style.left=x[i]+'px'});
 /* nomi di candele vicine: uno sì e uno più in basso, così non si toccano */
 let xp=-99,giu=false;for(const [c,q] of tutte.map((c,i)=>[c,x[i]]).filter(([c])=>c.nome&&!c.mia).sort((a,b)=>a[1]-b[1])){giu=q-xp<64&&!giu;xp=q;fila.querySelector(`[data-c="${c.v}"]`).classList.toggle('giu',giu)}
 for(const e of [...fila.children])if(!tieni.has(e.dataset.c))e.remove();
 box.style.setProperty('--luce',Math.min(1,v.accese.filter(a=>!a.storta).length/6));
 box.querySelector('.sq-altri').innerHTML=v.altri.map(a=>`<span><em>${esc(a.nome)}</em>${Array.from({length:a.n},()=>'<i></i>').join('')||'<small>finite</small>'}</span>`).join('');
 const m=v.mie[0],t=m?`<button type="button" class="gi-b" data-sq="accendi" data-v="${m}" ${v.fine?'disabled':''}>${esc(v.parole.tocca)} ${m}</button>`:`<p>${esc(v.parole.finite)}</p>`,mano=box.querySelector('.sq-mano');if(mano.dataset.h!==t){mano.dataset.h=t;mano.innerHTML=t}
}
function candeleAccaduto(u,v,h){
 if(u.k==='accendi'||u.k==='batti'&&u.v){if(u.storte){h.suona('eco',.7);h.trema(160);h.scossa('male')}else{h.suona('lanterna',.55);h.nota(220*Math.pow(2,u.v/60))}}
 if(u.giroNuovo)h.suona('campana',.4);
}

/* ---------- nomi ---------- */
let chiaveN='',turnoN=-1,vistoN=0,dettoN=0,conta=null;
/* le luci dei nomi tenuti: una fila che scende verso il fondo */
function luce(i,n){const q=n<2?0:i/(n-1);return{x:14+72*q,y:20+46*Math.sin(q*Math.PI*.5),s:1-.5*q}}
function nomi(box,v,h){
 const {esc}=h;if(chiaveN!==v.partita||!box.firstChild){chiaveN=v.partita;turnoN=-1;dettoN=v.detto?v.detto.n:0;
  box.innerHTML='<div class="sq-acqua"><i class="sq-riflesso"></i><div class="sq-luci"></div><div class="sq-onde"></div></div><div class="sq-eco" aria-live="polite"></div><div class="sq-alto"><b></b><span></span></div><div class="sq-turno"></div><div class="sq-nomi"></div>'}
 if(!v.via)return;
 box.style.setProperty('--sale',v.respiroMax-v.respiro);
 box.querySelector('.sq-alto b').textContent=`${v.fatti} di ${v.meta}`;
 const s=box.querySelector('.sq-alto span');s.innerHTML=Array.from({length:v.respiroMax},(_,i)=>`<i class="${i<v.respiro?'on':''}"></i>`).join('');s.setAttribute('aria-label',`${v.parole.voce}: ${v.respiro} su ${v.respiroMax}`);
 const luci=box.querySelector('.sq-luci');if(luci.children.length!==v.fatti){luci.innerHTML=Array.from({length:v.fatti},(_,i)=>{const l=luce(i,v.meta);return`<i style="left:${l.x}%;top:${l.y}%;--s:${l.s.toFixed(2)}"${i===v.fatti-1?' class="nuova"':''}></i>`}).join('')}
 /* il nome appena detto sta a galla un momento, poi affonda: ricordarselo è affare vostro */
 if(v.detto&&v.detto.n!==dettoN){dettoN=v.detto.n;const e=box.querySelector('.sq-eco');e.innerHTML=`<p class="${v.detto.male?'male':''}"><strong>${esc(v.detto.nome)}</strong>${v.detto.male?`<em>${esc(v.parole.male)}</em>`:v.eroi.length>1?`<em>${esc(h.nome(v.detto.pid))}</em>`:''}</p>`;const o=box.querySelector('.sq-onde');o.innerHTML='<i></i><i></i><i></i>'}
 if(turnoN!==v.turno){turnoN=v.turno;vistoN=root.performance.now();
  box.querySelector('.sq-turno').innerHTML=(v.mio?`<p>${esc(v.parole.tuo)}</p>`:`<p><b>${esc(h.nome(v.chi))}</b> ${esc(v.parole.altrui)}</p>`)+'<span class="sq-fiato"><i></i></span>'+(v.dopo&&!v.mio?`<small>${esc(v.parole.dopo)} ${v.dopo===v.io?'tu':esc(h.nome(v.dopo))}</small>`:'');
  box.querySelector('.sq-nomi').innerHTML=v.scelte.map(c=>`<button type="button" data-sq="dici" data-v="${c.v}">${esc(c.nome)}</button>`).join('');
  box.classList.toggle('mio',v.mio);if(v.mio)h.trema(40)}
 box.querySelector('.sq-parla-n')?.remove();if(v.grida&&v.grida.length&&v.mio){const g=v.grida[0];box.querySelector('.sq-nomi').insertAdjacentHTML('afterend',`<p class="sq-parla-n"><b>${esc(g.nome)}</b> «${esc(g.testo)}»</p>`)}
 if(!conta)conta=root.setInterval(()=>{const i=box.isConnected&&box.querySelector('.sq-fiato i');if(!i){root.clearInterval(conta);conta=null;return}const q=Math.max(0,1-(root.performance.now()-vistoN)/v.dura);i.style.transform=`scaleX(${q.toFixed(3)})`;i.parentNode.classList.toggle('presto',q<.3)},100);
}
function nomiAccaduto(u,v,h){
 if('male' in u||u.muto){h.suona('eco',.7);h.trema(160);h.scossa('male')}
 else if(u.v!==undefined){h.suona('tocca',.5);h.nota(196*Math.pow(2,v.fatti/12))}
}

/* ---------- ritmo ---------- */
let chiaveR='',provaR=-1,inizioR=0,giraR=0,battutoR=-1,fattiR=new Set(),vR=null,hR=null;
/* una costola dell'arco: più alta al centro, piegata verso il mezzo */
const costola=i=>{const q=(i-3.5)/3.5,h=150-58*q*q,k=-q*30,y=200-h;return`<svg viewBox="0 0 80 206" aria-hidden="true"><path d="M31 204C${27-k*.5} ${200-h*.45} ${28+k*.4} ${y+26} ${36+k} ${y+5}C${40+k} ${y-3} ${49+k} ${y} ${47+k} ${y+9}C${43+k*.5} ${y+34} ${43-k*.35} ${200-h*.42} 49 204Z" fill="url(#sq-osso)" stroke="#120d09" stroke-width="2"/><path class="crepa" d="M${30-k*.1} ${200-h*.5}l9 5-4 6 10 5-3 6" fill="none" stroke="#1a0503" stroke-width="3.500"/></svg>`};
function ritmo(box,v,h){
 const {esc}=h;vR=v;hR=h;
 if(chiaveR!==v.partita||!box.firstChild){chiaveR=v.partita;provaR=-1;
  box.innerHTML=`<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="sq-osso" x1="0" x2="1"><stop offset="0" stop-color="#6e604c"/><stop offset=".32" stop-color="#dccdae"/><stop offset=".62" stop-color="#a4937a"/><stop offset="1" stop-color="#41372b"/></linearGradient></defs></svg><div class="sq-brace"></div><div class="sq-arco">${Array.from({length:8},(_,i)=>`<div class="sq-osso">${costola(i)}<b>${i+1}</b><em></em></div>`).join('')}</div><div class="sq-alto"><b></b><span></span></div><div class="sq-conta" aria-live="off"><strong></strong><small></small></div><button type="button" class="sq-batti" data-sq="colpo">${esc(v.parole.batti)}</button>`;
  /* si conta il momento in cui il dito tocca, non quello in cui si alza */
  box.querySelector('.sq-batti').addEventListener('pointerdown',e=>{e.preventDefault();colpisci()})}
 if(!v.via)return;
 box.querySelector('.sq-alto b').textContent=`Giro ${v.giro} di ${v.giri}`;
 const s=box.querySelector('.sq-alto span');s.innerHTML=Array.from({length:v.max},(_,i)=>`<i class="${i<v.max-v.errori?'on':''}"></i>`).join('');s.setAttribute('aria-label',`${v.parole.crepe}: ${v.max-v.errori} su ${v.max}`);
 if(provaR!==v.prova){provaR=v.prova;inizioR=root.performance.now()+v.prima;battutoR=-1;fattiR=new Set();const c=box.querySelector('.sq-conta');c.children[0].textContent='';c.children[1].textContent=v.parole.ascolta}
 [...box.querySelectorAll('.sq-osso')].forEach((o,i)=>{const b=v.battute[i];o.classList.toggle('mia',b.mia);o.classList.toggle('vuota',!b.chi);if(!fattiR.has(i)||b.colpo===0){o.classList.toggle('bene',b.colpo===1);o.classList.toggle('male',b.colpo===0)}const e=o.querySelector('em'),t=b.mia?(v.eroi.length>1?'tu':''):b.chi;if(e.textContent!==t)e.textContent=t});
 if(!giraR&&!v.fine)giraR=root.requestAnimationFrame(giroR);
}
/* il polso: finché si sente batte lo schermo, poi restano solo le ossa di chi colpisce */
function giroR(){
 giraR=0;const v=vR,box=doc.querySelector('#squadra .gi-campo');if(!v||!v.via||v.fine||v.tipo!=='ritmo'||!box||!box.querySelector('.sq-arco')||doc.querySelector('#squadra[hidden]'))return;
 const k=Math.floor((root.performance.now()-inizioR)/v.passo);
 if(k>battutoR&&k>=0){battutoR=k;const c=box.querySelector('.sq-conta'),b=k-v.attacco;
  if(b<0||b<v.udibili){const f=box.querySelector('.sq-brace');f.classList.remove('polso');void f.offsetWidth;f.classList.add('polso');hR.suona('tocca',.6);hR.nota(b<0?98:123);hR.trema(18)}
  if(b<0){c.children[0].textContent=k+1;c.children[1].textContent=v.parole.ascolta}
  else if(b<v.battute.length){c.children[0].textContent=b<v.udibili?b+1:'';c.children[1].textContent=v.parole.conta}
  else c.children[0].textContent=c.children[1].textContent='';
  if(b>=0&&b<v.udibili){const o=box.querySelectorAll('.sq-osso')[b];o.classList.remove('ora');void o.offsetWidth;o.classList.add('ora')}}
 giraR=root.requestAnimationFrame(giroR);
}
function colpisci(){
 const v=vR;if(!v||!v.via||v.fine)return;const x=colpoVicino(root.performance.now()-inizioR,v,fattiR);if(!x)return;fattiR.add(x.b);
 const ok=Math.abs(x.s)<=v.tiene,o=doc.querySelectorAll('#squadra .sq-osso')[x.b];o.classList.add(ok?'bene':'male');hR.trema(ok?25:120);if(ok)hR.nota(196+x.b*24);else hR.suona('errore',.5);
 const c=doc.querySelector('#squadra .sq-conta small');if(c)c.textContent=ok?'':x.s<0?'Presto':'Tardi';
 hR.manda({k:'colpo',v:x.b,scarto:x.s,da:v.prova});
}
function ritmoAccaduto(u,v,h){if(u.persi){h.suona('eco',.7);h.trema(160);h.scossa('male')}else if(u.giro!==undefined)h.suona('campana',.35);else if(u.ok&&u.pid!==v.io)h.nota(196+u.b*24)}

/* ---------- registro ---------- */
let chiaveG='',rigaG=-1;
function registro(box,v,h){
 const {esc}=h;if(chiaveG!==v.partita||!box.firstChild){chiaveG=v.partita;rigaG=-1;
  box.innerHTML='<div class="sq-libro"><div class="sq-prima"></div><p class="sq-frase"></p></div><div class="sq-alto"><b></b><span></span></div><div class="sq-voti" role="status"></div><div class="sq-risposte"></div>'}
 if(!v.via)return;const $=s=>box.querySelector(s);
 $('.sq-alto b').textContent=`Riga ${Math.min(v.qui+1,v.righe)} di ${v.righe}`;
 const s=$('.sq-alto span');s.innerHTML=Array.from({length:v.max},(_,i)=>`<i class="${i<v.max-v.errori?'on':''}"></i>`).join('');s.setAttribute('aria-label',`${v.parole.memoria}: ${v.max-v.errori} su ${v.max}`);
 if(rigaG!==v.qui){rigaG=v.qui;const l=v.letta;
  $('.sq-prima').innerHTML=l?`<p class="${l.vero?'vera':'falsa'}"><span>${esc(l.testo)}</span></p><small class="${l.giusto?'':'male'}">${esc(l.vero?v.parole.eraVera:v.parole.eraFalsa)}</small>`:'';
  const p=$('.sq-frase');p.textContent=v.riga;p.classList.remove('scrive');void p.offsetWidth;p.classList.add('scrive');
  $('.sq-risposte').innerHTML=v.fine?'':`<button type="button" data-sq="voto" data-v="1">${esc(v.parole.vero)}</button><button type="button" data-sq="voto" data-v="0">${esc(v.parole.falso)}</button>`}
 box.querySelectorAll('.sq-risposte button').forEach(b=>b.setAttribute('aria-pressed',v.mio===+b.dataset.v));
 const detti=v.voti.filter(p=>p.v!==null),diversi=new Set(detti.map(p=>p.v)).size>1;
 $('.sq-voti').innerHTML=v.voti.length<2?'':v.voti.map(p=>`<span class="${p.v===null?'':p.v?'si':'no'}"><b>${esc(p.id===v.io?'Tu':p.nome)}</b>${p.v===null?'':p.v?'vera':'cambiata'}</span>`).join('')+(diversi?`<em>${esc(v.parole.discordi)}</em>`:'');
}
function registroAccaduto(u,v,h){if(u.letta===undefined)return;h.suona('pagina',.6);if(u.giusto)h.nota(247+v.qui*22);else{h.suona('eco',.7);h.trema(160);h.scossa('male')}}
/* ---------- corde ---------- */
let chiaveK='',battutaK=-1;
const COLX=p=>(p+.5)/7*100;
const adepto=i=>{const k=(i*37%7-3)*1.3;return`<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M${50+k} 8C${34+k} 8 ${30+k} 24 ${31+k} 37C18 45 12 62 9 100H91C88 62 82 45 ${69+k} 37C${70+k} 24 ${66+k} 8 ${50+k} 8Z" fill="url(#sq-veste)"/><path d="M${50+k} 17C${41+k} 17 ${39+k} 28 ${41+k} 36C${44+k} 44 ${56+k} 44 ${59+k} 36C${61+k} 28 ${59+k} 17 ${50+k} 17Z" fill="#0b0a0b"/><ellipse cx="${50+k}" cy="37" rx="${2+i%2}" ry="${2+i%3}" fill="#3d2119" stroke="#7d6a58" stroke-width="1.2"/><path d="M30 60C36 72 42 77 50 78C58 77 64 72 70 60" stroke="#17120f" stroke-width="3" fill="none"/><path d="M42 74h16v9H42z" fill="#a68a5e"/><path d="M42 77h16M42 80h16" stroke="#4d3a20" stroke-width="1.2"/></svg>`};
const tuul='<svg viewBox="0 0 120 200" aria-hidden="true"><path d="M58 4C42 5 38 22 41 38C22 50 18 92 12 200H104C99 92 95 50 76 38C79 20 74 3 58 4Z" fill="#050405"/><path d="M58 4C42 5 38 22 41 38C22 50 18 92 12 200" fill="none" stroke="#b9854e" stroke-width="2" opacity=".75"/><path d="M80 62C94 58 103 48 108 34" stroke="#050405" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M107 40L117 4" stroke="#c9a877" stroke-width="3" stroke-linecap="round"/></svg>';
/* una corda dal pelo dell'acqua all'anello: tanti fili quanti ne restano */
const corda=f=>`<svg viewBox="0 0 60 120" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:f},(_,i)=>{const x=30+(i-(f-1)/2)*9;return`<path d="M30 0C${x-7} 26 ${x+9} 52 ${x} 74S30 104 30 112" fill="none" stroke="#1d130a" stroke-width="8"/><path d="M30 0C${x-7} 26 ${x+9} 52 ${x} 74S30 104 30 112" fill="none" stroke="#c9a872" stroke-width="5"/><path d="M30 0C${x-7} 26 ${x+9} 52 ${x} 74S30 104 30 112" fill="none" stroke="#6f5330" stroke-width="5" stroke-dasharray="2 5"/>`}).join('')}</svg>`;
function corde(box,v,h){
 const {esc}=h;if(chiaveK!==v.partita||!box.firstChild){chiaveK=v.partita;battutaK=-1;
  box.innerHTML=`<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="sq-veste" x1="0" x2="1"><stop offset="0" stop-color="#5d4c40"/><stop offset=".4" stop-color="#3a302b"/><stop offset="1" stop-color="#151213"/></linearGradient></defs></svg>
   <div class="sq-sopra">${Array.from({length:7},(_,i)=>`<div class="sq-adepto" style="left:${COLX(i)}%;height:${[82,74,86,78,72,84,76][i]}%">${adepto(i)}</div>`).join('')}<div class="sq-sguardo"></div><div class="sq-tuul">${tuul}</div></div>
   <div class="sq-sotto"></div><div class="sq-alto"><b></b><span></span></div><div class="sq-esito" role="status"></div><div class="sq-via"></div>`}
 if(!v.via)return;const $=s=>box.querySelector(s),solo=v.vedo&&v.nuoto;
 box.classList.toggle('fuori',v.vedo);box.classList.toggle('giu',v.nuoto&&!solo);
 $('.sq-alto b').textContent=`Giro ${Math.min(v.battuta+1,v.battute)} di ${v.battute}`;
 const s=$('.sq-alto span');s.innerHTML=Array.from({length:v.max},(_,i)=>`<i class="${i<v.max-v.visti?'on':''}"></i>`).join('');s.setAttribute('aria-label',`${v.parole.visti}: ${v.max-v.visti}`);
 const nuova=battutaK!==v.battuta;battutaK=v.battuta;
 $('.sq-tuul').style.left=COLX(v.sta)+'%';
 const g=$('.sq-sguardo');g.hidden=!v.guarda.length;if(v.guarda.length){const a=Math.min(...v.guarda);g.style.left=a/7*100+'%';g.style.width=v.guarda.length/7*100+'%';const t=`<em>${esc(v.parole.guarda)}</em>`;if(g.innerHTML!==t)g.innerHTML=t;if(nuova){g.classList.remove('nuovo');void g.offsetWidth;g.classList.add('nuovo')}}
 const sotto=v.corde.map(c=>{const chi=v.chi.filter(q=>q.p===c.p),mio=v.mio===c.p;
  const dentro=`${c.fili===null?(c.libera?'':'<i class="sq-buio"></i>'):corda(c.fili)}<i class="sq-anello"></i><b>${c.p+1}</b>${c.libera?`<small>${esc(v.parole.libera)}</small>`:''}<span class="sq-chi">${chi.map(q=>`<em class="${q.pronto?'pronto':''}">${esc(q.id===v.io?(v.eroi.length>1?'Tu':''):q.nome)}</em>`).join('')}</span>`;
  const dice=`Posto ${c.p+1}${c.libera?', '+v.parole.libera:c.fili?`, fili ${c.fili}`:''}`;
  return v.nuoto?`<button type="button" class="sq-posto${mio?' mio':''}${v.mio===null&&v.sono===c.p?' sono':''}" data-sq="posto" data-v="${c.p}" aria-pressed="${mio}" aria-label="${esc(dice)}" ${c.puo?'':'disabled'}>${dentro}</button>`:`<div class="sq-posto" aria-label="${esc(dice)}">${dentro}</div>`}).join('');
 const z=$('.sq-sotto');if(z._h!==sotto){z._h=sotto;z.innerHTML=sotto}
 if(nuova){const l=v.letta,e=$('.sq-esito');if(!l)e.innerHTML='';else{const n=l.scoperti.map(id=>id===v.io?'te':h.nome(id));e.innerHTML=`<p class="${n.length?'male':''}">${n.length?`${esc(v.parole.visto)} ${esc(n.length>1?n.slice(0,-1).join(', ')+' e '+n[n.length-1]:n[0])}.`:esc(v.parole.nessuno)}</p>`}}
 const mancano=v.chi.filter(q=>!q.pronto).map(q=>q.nome);
 const via=v.vedo?`<p>${esc(solo?v.parole.solo:v.tutti?v.parole.vedetta:mancano.length<v.chi.length?`${v.parole.mancano}: ${mancano.join(', ')}`:v.parole.vedetta)}</p><button type="button" class="gi-b" data-sq="ora" ${v.tutti&&!v.fine?'':'disabled'}>${esc(v.parole.ora)}</button>`
  :`<p>${v.mio===null?esc(v.parole.scegli):`${esc(v.parole.aspetta)} <b>${esc(h.nome(v.vede))}</b>`}</p>${(v.grida||[]).slice(0,1).map(q=>`<p class="sq-voce"><b>${esc(q.nome)}</b> «${esc(q.testo)}»</p>`).join('')}`;
 const w=$('.sq-via');if(w._h!==via){w._h=via;w.innerHTML=via}
}
function cordeAccaduto(u,v,h){
 if(u.va===undefined)return;
 if(u.visti){h.suona('eco',.7);h.trema(160);h.scossa('male')}else{h.suona('tocca',.6);if(u.tagli)h.nota(175+v.battuta*14)}
}
/* ---------- stella ---------- */
let chiaveF='',provaF=-1,inizioF=0,giraF=0,primaF=0,premutoF=false,camminoF=0,trattoF=-1,mandatiF=new Set(),fermatiF=false,notaF=0,vF=null,hF=null;
const testa=(x,y,s,i)=>`<g class="sq-testa" style="--r:${(i*37%11)/10}s" transform="translate(${x} ${y}) scale(${s})"><path d="M0-46C-17-46-22-30-20-15C-46-6-56 22-60 90L-64 220H64L60 90C56 22 46-6 20-15C22-30 17-46 0-46Z"/><path class="sq-orlo" d="M-20-15C-22-30-17-46 0-46C17-46 22-30 20-15"/><g class="sq-occhi"><path d="M-13-38C-15-22-9-12 0-11C9-12 15-22 13-38C8-43-8-43-13-38Z" fill="#120d0a"/><ellipse cx="-5.500" cy="-27" rx="2.600" ry="1.700" fill="#ffdca0"/><ellipse cx="5.500" cy="-27" rx="2.600" ry="1.700" fill="#ffdca0"/></g></g>`;
const fila=(n,y,s,salto)=>Array.from({length:n},(_,i)=>testa((i+.5+(salto?.5:0)-(salto?.25:0))*1000/n+(i*53%17-8),y+(i*31%13-6),s*(1+(i*7%5-2)*.035),i+n)).join('');
const catasta='<svg viewBox="0 0 300 260" aria-hidden="true"><defs><linearGradient id="sq-legna" x1="0" x2="1"><stop offset="0" stop-color="#2b1a10"/><stop offset=".6" stop-color="#7a4a24"/><stop offset="1" stop-color="#c98440"/></linearGradient></defs><path d="M146 14h10v200h-10z" fill="#3a2517"/><path d="M140 74C126 80 122 104 134 122L144 116C138 104 138 94 144 88ZM162 74C176 80 180 104 168 122L158 116C164 104 164 94 158 88Z" fill="#6e5644"/><path d="M151 70C139 70 134 76 136 90L141 124C139 136 139 150 141 172H150L151 134L153 172H161C163 150 163 136 161 124L166 90C168 76 163 70 151 70Z" fill="#9a7c62"/><path d="M141 122H161L164 150L156 146L151 153L145 146L139 151Z" fill="#4a3626"/><path d="M151 70C139 70 134 76 136 90L141 124C139 136 139 150 141 172H146C145 140 146 96 151 70Z" fill="#2a1c14" opacity=".55"/><path d="M147 46C140 47 137 55 140 63C142 70 149 74 154 70C160 65 161 55 157 50C154 46 151 45 147 46Z" fill="#8d705a"/><path d="M146 44C137 46 135 56 139 65C141 58 146 54 158 55C159 47 153 42 146 44Z" fill="#1d1410"/><path d="M135 92q16 7 32 0M138 110q13 6 26 0" stroke="#d8bd8c" stroke-width="3" fill="none"/><g fill="none" stroke="url(#sq-legna)" stroke-width="13" stroke-linecap="round"><path d="M42 246L176 158M82 250L206 166M258 246L122 158M218 250L98 170M20 252H280M56 236H244M80 218H222M100 200H202M116 182H186"/></g></svg>';
const prete='<svg viewBox="0 0 110 200" aria-hidden="true"><path d="M52 14C36 14 32 30 35 46C18 58 14 100 9 200H92C88 100 84 58 68 46C71 30 67 14 52 14Z" fill="#1a1413"/><path d="M68 46C71 30 67 14 52 14M92 200C88 100 84 58 68 46" fill="none" stroke="#ff9c48" stroke-width="3"/><g class="sq-torcia"><path d="M70 74L92 40" stroke="#1a1413" stroke-width="12" stroke-linecap="round"/><path d="M90 62L97 18" stroke="#6b4a2c" stroke-width="5" stroke-linecap="round"/><path d="M97-14C108 0 109 14 97 22C85 14 87 2 97-14Z" fill="#ffb056"/><path d="M97 0C102 7 102 14 97 19C92 14 92 8 97 0Z" fill="#fff0c4"/></g></svg>';
function stella(box,v,h){
 const {esc}=h;vF=v;hF=h;
 if(chiaveF!==v.partita||!box.firstChild){chiaveF=v.partita;provaF=-1;
  box.innerHTML=`<div class="sq-piazza"><div class="sq-meta"><i class="sq-bagliore"></i>${catasta}<div class="sq-prete">${prete}</div></div><svg class="sq-folla" viewBox="0 0 1000 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#2c211b">${fila(13,112,.72,0)}</g><g fill="#1c1512">${fila(9,186,1.12,1)}</g><g fill="#0c0908">${fila(6,286,1.7,0)}</g></svg></div>
   <div class="sq-alto"><b></b><span></span></div><div class="sq-cammini"></div><div class="sq-stato" role="status"></div><button type="button" class="sq-passi" data-sq="passi"></button>`;
  const b=box.querySelector('.sq-passi'),su=()=>{premutoF=false;b.classList.remove('giu')};
  b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}premutoF=true;b.classList.add('giu')});
  for(const e of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(e,su);b.addEventListener('contextmenu',e=>e.preventDefault())}
 if(!v.via){premutoF=false;return}const $=s=>box.querySelector(s);
 $('.sq-alto b').textContent=`${v.parole.strofa} ${v.strofa} di ${v.strofe}`;
 const s=$('.sq-alto span');s.innerHTML=Array.from({length:v.max},(_,i)=>`<i class="${i<v.max-v.colti?'on':''}"></i>`).join('');s.setAttribute('aria-label',`${v.parole.sguardi}: ${v.max-v.colti}`);
 if(provaF!==v.prova){provaF=v.prova;inizioF=root.performance.now();trattoF=-1;camminoF=0;mandatiF=new Set();fermatiF=false}
 $('.sq-cammini').innerHTML=v.eroi.length<2?'':v.passi.map(p=>`<span class="${p.q>=1?'arrivato':''}"><b>${esc(p.id===v.io?'Tu':p.nome)}</b><i><u style="transform:scaleX(${Math.min(1,p.q).toFixed(3)})"></u></i></span>`).join('');
 box.classList.toggle('vedo',v.vedo);
 if(!giraF&&!v.fine){primaF=root.performance.now();giraF=root.requestAnimationFrame(giroF)}
}
function giroF(){
 giraF=0;const v=vF,h=hF,box=doc.querySelector('#squadra .gi-campo');if(!v||!v.via||v.fine||v.tipo!=='stella'||!box||!box.querySelector('.sq-piazza')||doc.querySelector('#squadra[hidden]')){premutoF=false;return}
 const ora=root.performance.now(),dt=Math.min(100,ora-primaF),t=ora-inizioF,q=versoA(t,v.tempi,v.silenzio),solo=v.eroi.length<2,arrivato=v.mio>=v.meta,$=s=>box.querySelector(s);primaF=ora;
 if(q.k!==trattoF){trattoF=q.k;camminoF=0;fermatiF=false}
 const muove=premutoF&&q.fase==='canto'&&!arrivato;if(muove)camminoF+=dt;
 if(q.fase==='silenzio'&&!mandatiF.has(q.k)){
  if(premutoF&&!arrivato&&q.da>v.lento&&q.da<v.silenzio-200){mandatiF.add(q.k);fermatiF=true;h.trema(140);h.manda({k:'tratto',v:q.k,scarto:Math.round(camminoF),posto:1,da:v.prova})}
  else if(q.da>=v.silenzio-200){mandatiF.add(q.k);h.manda({k:'tratto',v:q.k,scarto:Math.round(camminoF),posto:0,da:v.prova})}}
 const fatto=v.fatti[q.k]!==null&&v.fatti[q.k]!==undefined||mandatiF.has(q.k)&&q.fase==='silenzio'&&fermatiF,passi=Math.min(1,(v.mio+(fatto?0:camminoF))/v.meta);
 box.style.setProperty('--vicino',passi.toFixed(4));box.classList.toggle('canta',q.fase==='canto');box.classList.toggle('tace',q.fase==='silenzio');box.classList.toggle('muove',muove);
 const fiato=v.vedo&&q.fase==='canto'&&q.manca<=v.avviso;if(fiato&&!box.classList.contains('fiato'))h.trema(60);box.classList.toggle('fiato',fiato);
 const stato=fiato?`<strong>${h.esc(solo?v.parole.fiatoSolo:v.parole.fiato)}</strong>`:q.fase==='silenzio'?`<strong class="${fermatiF?'male':''}">${h.esc(fermatiF?v.parole.visto:v.parole.silenzio)}</strong>`:q.fase==='canto'?`<em>${h.esc(v.parole.canto)}</em>`:`<em>${h.esc(v.vedo?v.parole.vedi:`${h.nome(v.vede)} ${v.parole.vede}`)}</em>`;
 const e=$('.sq-stato');if(e._h!==stato){e._h=stato;e.innerHTML=stato}
 const b=$('.sq-passi'),scritta=arrivato?v.parole.arrivato:v.parole.cammina;if(b.textContent!==scritta){b.textContent=scritta;b.disabled=arrivato}
 if(q.fase==='canto'&&ora-notaF>560){notaF=ora;h.nota([110,131,98,123][Math.floor(t/560)%4])}
 giraF=root.requestAnimationFrame(giroF);
}
function stellaAccaduto(u,v,h){if(u.colto){h.suona('eco',.7);h.scossa('male');if(u.pid!==v.io)h.trema(90)}else if(u.strofa!==undefined)h.suona('campana',.4)}
/* ---------- indizi ---------- */
let chiaveD='',sceltoD=null;
/* le cose scolpite in mano alle figure: tre tratti di scalpello, luce da sinistra in alto */
const COSE={
 coppa:'M38 92h24c0 13-5 18-9 20v8h7v5H40v-5h7v-8c-4-2-9-7-9-20z',
 chiave:'M50 86a9 9 0 1 0 .1 0zM50 91a4 4 0 1 1-.1 0zM47 103h6v22h9v-5h-4v-4h4v-4h-9',
 lanterna:'M47 84h6v5h7l3 6v24l-3 6H40l-3-6V95l3-6h7zM43 97v20h14V97z',
 pane:'M34 112c0-14 8-20 16-20s16 6 16 20c0 7-32 7-32 0zM42 99l5 10M50 97l4 11M58 99l3 8',
 fune:'M50 86c-11 0-18 4-18 9s7 9 18 9 18-4 18-9-7-9-18-9zM50 91c-7 0-11 2-11 4s4 4 11 4 11-2 11-4-4-4-11-4zM32 100c2 5 9 8 18 8s16-3 18-8v6c-2 5-9 8-18 8s-16-3-18-8zM32 110c2 5 9 8 18 8s16-3 18-8v6c-1 3-4 5-8 6l7 5-4 4-9-8h-4c-9 0-16-3-18-7z',
 campana:'M50 84c3 0 4 2 4 4 7 2 9 9 9 17l4 10H33l4-10c0-8 2-15 9-17 0-2 1-4 4-4zM46 117h8l-4 7z'};
const servo=(cosa,i)=>{const k=[0,-2,2,1,-1,0][i],corpo=`M${50+k} 14C${38+k} 14 ${35+k} 26 ${37+k} 36C${38+k} 43 ${41+k} 47 ${44+k} 50C30 54 22 66 21 86L17 176H83L79 86C78 66 70 54 ${56+k} 50C${59+k} 47 ${62+k} 43 ${63+k} 36C${65+k} 26 ${62+k} 14 ${50+k} 14Z`;
 return `<svg viewBox="0 0 100 176" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="${corpo}" fill="#17120e" transform="translate(3 3)" opacity=".7"/><path d="${corpo}" fill="url(#sq-pietra)"/><path d="${corpo}" fill="none" stroke="#e6d3ae" stroke-width="1.2" opacity=".45" transform="translate(-1 -1)"/><path d="M${41+k} 25l17-3M${40+k} 30l20-2M${41+k} 35l17-1M${43+k} 40l12 0" stroke="#2c231b" stroke-width="2" fill="none" opacity=".65"/><path d="M24 84C28 100 34 106 42 107M76 84C72 100 66 106 58 107" stroke="#2c231b" stroke-width="3" fill="none"/><path d="M34 132L30 174M50 134V174M66 132L70 174" stroke="#2c231b" stroke-width="2" opacity=".55"/><circle cx="50" cy="106" r="25" fill="#231b15" opacity=".82"/><path d="${COSE[cosa]}" fill="#e9c98c" stroke="#5a3d1c" stroke-width="1.5" fill-rule="evenodd" stroke-linejoin="round"/></svg>`};
function indizi(box,v,h){
 const {esc}=h,solo=v.eroi.length<2;if(chiaveD!==v.partita||!box.firstChild){chiaveD=v.partita;sceltoD=null;
  box.innerHTML='<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="sq-pietra" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stop-color="#b8a78c"/><stop offset=".45" stop-color="#7d6e5b"/><stop offset="1" stop-color="#3d352c"/></linearGradient></defs></svg><div class="sq-alto"><b></b><span></span></div><div class="sq-fregio"></div><div class="sq-mucchio"></div><aside class="sq-righe"></aside><div class="sq-incidi"></div>'}
 if(!v.via)return;const $=s=>box.querySelector(s),metti=(e,t)=>{if(e._h!==t){e._h=t;e.innerHTML=t}};
 $('.sq-alto b').textContent=v.reggono===null?v.parole.scegli:`${v.parole.reggono} ${v.reggono||'zero'}`;
 metti($('.sq-alto span'),Array.from({length:v.max},(_,i)=>`<i class="${i<v.max-v.errori?'on':''}"></i>`).join(''));$('.sq-alto span').setAttribute('aria-label',`${v.parole.prove}: ${v.max-v.errori}`);
 metti($('.sq-fregio'),v.posti.map(p=>`<button type="button" data-sq="posto-fila" data-p="${p.p}" class="${p.v===null?'':'pieno'}${p.vuoto?' vuoto':''}${p.v!==null&&p.v===sceltoD?' scelto':''}" aria-label="Posto ${p.p+1}, ${esc(p.cosa.nome)}${p.nome?': '+esc(p.nome):''}">${servo(p.cosa.id,p.p)}<b>${esc(p.nome)}</b></button>`).join(''));
 metti($('.sq-mucchio'),v.mucchio.map(q=>`<button type="button" data-sq="nome" data-v="${q.v}" aria-pressed="${q.v===sceltoD}" class="${q.vuoto?'vuoto':''}">${esc(q.nome)}</button>`).join(''));
 metti($('.sq-righe'),`${solo?'':`<h4>${esc(v.parole.righe)}</h4>`}${v.miei.map(t=>`<p>${esc(t)}</p>`).join('')}${(v.grida||[]).map(q=>`<p class="altrui"><b>${esc(q.nome)}</b> ${esc(q.testo)}</p>`).join('')}`);
 const chiSi=v.si&&v.mancano.length;
 metti($('.sq-incidi'),v.fine||!v.piena?'':chiSi?`<p>${esc(v.parole.aspetta)} ${esc(v.mancano.join(', '))}</p>`:`<button type="button" class="gi-b" data-sq="incidi">${esc(solo?v.parole.incidiSolo:v.parole.incidi)}</button>${v.mancano.length<v.eroi.length?`<p>${esc(v.parole.aspetta)} ${esc(v.mancano.map(n=>n===h.nome(v.io)?'te':n).join(', '))}</p>`:''}`);
}
function indiziAccaduto(u,v,h){
 if(u.metti!==undefined){h.suona('gettone',.4);if(sceltoD===u.metti)sceltoD=null}
 else if(u.incisa){sceltoD=null;if(u.giusta){h.suona('segreto',.6);h.nota(392)}else{h.suona('eco',.7);h.trema(160);h.scossa('male')}}
}
/* si tocca un nome, poi un posto; toccando un posto pieno si prende in mano il nome che c'è */
function toccoFila(b,v,h){
 if(b.dataset.sq==='nome'){const n=+b.dataset.v;sceltoD=sceltoD===n?null:n;h.suona('tocca',.3);return h.ridisegna()}
 const p=+b.dataset.p,qui=v.posti[p].v;
 if(sceltoD===null||sceltoD===qui){sceltoD=sceltoD===qui?null:qui;h.suona('tocca',.3);return h.ridisegna()}
 const n=sceltoD;sceltoD=null;h.manda({k:'metti',v:n,posto:p});h.ridisegna();
}
/* ---------- specchi ---------- */
let chiaveS='';
const scheggia='<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M8 70L14 58L58 12L71 7L67 21L22 65Z" fill="url(#sq-lumite)"/><path d="M14 58L58 12L62 17L18 62Z" fill="#fff" opacity=".5"/><path d="M8 70L14 58L18 62L22 65ZM58 12L71 7L67 21L62 17Z" fill="#2b2f36" opacity=".55"/></svg>';
function specchi(box,v,h){
 const {esc}=h,W=v.cols,H=v.rows;if(chiaveS!==v.partita||!box.firstChild){chiaveS=v.partita;
  box.innerHTML=`<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="sq-lumite" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#59636f"/><stop offset=".45" stop-color="#d7e0e6"/><stop offset=".6" stop-color="#8f9ba6"/><stop offset="1" stop-color="#eef6f8"/></linearGradient></defs></svg><div class="sq-alto"><b></b><span></span></div><p class="sq-detti"></p><div class="sq-parete" style="--w:${W};--h:${H}"><svg class="sq-raggio" viewBox="0 0 ${W*100} ${H*100}" preserveAspectRatio="none" aria-hidden="true"><path class="alone"/><path class="filo"/></svg><i class="sq-crepa"></i><div class="sq-ripiani"></div><div class="sq-schegge"></div></div>`}
 const $=s=>box.querySelector(s),metti=(e,t)=>{if(e._h!==t){e._h=t;e.innerHTML=t}};
 const qui=v.ripiani.find(r=>r.p===v.esce);
 $('.sq-alto b').textContent=`${v.parole.luce} ${qui?qui.nome:'…'}`;
 metti($('.sq-alto span'),Array.from({length:v.max},(_,i)=>`<i class="${i<v.max-v.svegli?'on':''}"></i>`).join(''));$('.sq-alto span').setAttribute('aria-label',`${v.parole.svegli}: ${v.max-v.svegli}`);
 metti($('.sq-detti'),(v.grida||[]).map(q=>`<span><b>${esc(q.nome)}</b> «${esc(q.testo)}»</span>`).join(' '));
 /* il raggio: entra ed esce fino al bordo della parete */
 const d='M'+v.punti.map(([x,y])=>`${Math.max(0,Math.min(W,x+.5))*100} ${Math.max(0,Math.min(H,y+.5))*100}`).join('L');for(const p of box.querySelectorAll('.sq-raggio path'))if(p.getAttribute('d')!==d){p.setAttribute('d',d);p.classList.remove('nuovo');void p.getBoundingClientRect();p.classList.add('nuovo')}
 $('.sq-crepa').style.top=(v.sorgente+.5)/H*100+'%';
 metti($('.sq-ripiani'),v.ripiani.map(r=>{const p=r.p,su=p<W,dx=!su&&p<W+H,giu=!su&&!dx&&p<2*W+H,k=su?p:dx?p-W:giu?p-W-H:p-2*W-H,lato=su?'su':dx?'dx':giu?'giu':'sx';
  return`<span class="${lato}${r.meta?' meta':''}${r.preso?' preso':''}${r.dorme?' dorme':''}${p===v.esce?' luce':''}" style="${su||giu?`left:${(k+.5)/W*100}%`:`top:${(k+.5)/H*100}%`}">${esc(r.nome)}${r.dorme?`<small>${esc(v.parole.dorme)}</small>`:r.meta?`<small>${esc(r.preso?v.parole.letto:v.parole.legge)}</small>`:''}</span>`}).join(''));
 const z=$('.sq-schegge');if(z.children.length!==v.schegge.length)z.innerHTML=v.schegge.map(c=>`<button type="button" data-sq="volta" data-v="${c.v}" style="left:${c.x/W*100}%;top:${c.y/H*100}%">${scheggia}<em></em></button>`).join('');
 v.schegge.forEach((c,i)=>{const b=z.children[i];b.className=(c.mia?'mia':'altrui')+(c.luce?' luce':'')+(c.verso?' girata':'');b.disabled=!c.mia||!!v.fine||!v.via;b.setAttribute('aria-label',`Scheggia ${c.v+1}${c.mia?'':', '+c.di}`);b.lastChild.textContent=c.mia?'':c.di});
}
function specchiAccaduto(u,v,h){
 if(u.sveglia!==undefined){h.suona('eco',.7);h.trema(160);h.scossa('male')}
 else if(u.nome!==undefined&&u.nome!==null){h.suona('segreto',.6);h.nota(494)}
 else if(u.volta!==undefined){h.suona('tocca',.5);h.nota(330+u.volta*22)}
}
/* ---------- conchiglie ---------- */
let chiaveQ='',sceltaQ=null,altareQ=null,suonaQ=[];
const NOTE_Q=[196,233.1,261.6,293.7,349.2,392,466.2],TEMPO_Q=430;
const guscio='<svg viewBox="0 0 120 110" aria-hidden="true"><path d="M8 78C2 44 28 8 66 8C98 8 116 32 113 60C111 88 88 104 64 103C38 102 14 98 8 78Z" fill="url(#sq-guscio)"/><path d="M64 103C38 102 14 98 8 78C22 92 44 92 60 84C76 76 82 62 76 50C70 40 56 42 54 52C53 59 60 63 65 59" fill="none" stroke="#9fb4c4" stroke-width="3" stroke-linecap="round" opacity=".75"/><path d="M8 78C6 58 18 34 38 26M22 88C18 62 34 34 60 26M42 93C34 70 50 44 78 40" fill="none" stroke="#05070a" stroke-width="3" opacity=".8"/><path d="M30 26C44 13 64 10 80 15" fill="none" stroke="#dcecf4" stroke-width="3.500" stroke-linecap="round" opacity=".7"/></svg>';
/* la voce: cinque cerchi che salgono e scendono, per chi gioca senza audio */
const onda=(voce,id)=>`<span class="sq-voce-n" data-voce="${id}">${voce.map((v,i)=>`<i style="left:${10+i*20}%;bottom:${8+v*13}%"></i>`).join('')}</span>`;
function canta(box,h,voce,dove){
 for(const t of suonaQ)root.clearTimeout(t);suonaQ=[];for(const i of box.querySelectorAll('.sq-voce-n i.on'))i.classList.remove('on');for(const e of box.querySelectorAll('.sq-voce-n.canta'))e.classList.remove('canta');
 const e=box.querySelector(`[data-voce="${dove}"]`);if(e)e.classList.add('canta');
 voce.forEach((v,i)=>suonaQ.push(root.setTimeout(()=>{h.nota(NOTE_Q[v]);const q=box.querySelector(`[data-voce="${dove}"]`);q&&(q.classList.add('canta'),q.children[i].classList.add('on'))},i*TEMPO_Q)));
 suonaQ.push(root.setTimeout(()=>{const q=box.querySelector(`[data-voce="${dove}"]`);if(q){q.classList.remove('canta');for(const i of q.children)i.classList.remove('on')}},voce.length*TEMPO_Q+900));
}
function conchiglie(box,v,h){
 const {esc}=h,solo=v.eroi.length<2;if(chiaveQ!==v.partita||!box.firstChild){chiaveQ=v.partita;sceltaQ=null;altareQ=v.altare?v.altare.s:null;
  box.innerHTML='<svg width="0" height="0" style="position:absolute"><defs><radialGradient id="sq-guscio" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="#66788a"/><stop offset=".35" stop-color="#27303b"/><stop offset="1" stop-color="#07090d"/></radialGradient></defs></svg><div class="sq-alto"><b></b><span></span></div><div class="sq-intorno"></div><div class="sq-altare"></div><p class="sq-dice" role="status"></p><div class="sq-mie"></div><div class="sq-posa"></div>'}
 if(!v.via)return;const $=s=>box.querySelector(s),metti=(e,t)=>{if(e._h!==t){e._h=t;e.innerHTML=t}};
 $('.sq-alto b').textContent=`${v.parole.mute} ${v.fatte} di ${v.coppie}`;
 metti($('.sq-alto span'),Array.from({length:v.max},(_,i)=>`<i class="${i<v.max-v.errori?'on':''}"></i>`).join(''));$('.sq-alto span').setAttribute('aria-label',`${v.parole.vicine}: ${v.max-v.errori}`);
 metti($('.sq-intorno'),v.altri.map(a=>`<span><b>${esc(a.nome)}</b> ${a.n||'·'}</span>`).join(''));
 const a=v.altare;metti($('.sq-altare'),`<i class="sq-pietra"></i>${a?`<div class="sq-posata">${guscio}${onda(a.voce,'altare')}</div>`:''}`);
 /* quella posata da un altro si sente una volta sola, su tutti i telefoni */
 if((a?a.s:null)!==altareQ){altareQ=a?a.s:null;if(a&&!a.mia)root.setTimeout(()=>{if(altareQ===a.s)canta(box,h,a.voce,'altare')},350)}
 metti($('.sq-mie'),v.mie.map((c,i)=>`<button type="button" data-sq="ascolta" data-v="${c.s}" class="${c.zitta?'zitta':''}${c.posata?' posata':''}${sceltaQ===c.s?' scelta':''}" aria-pressed="${sceltaQ===c.s}" ${c.zitta?'disabled':''} aria-label="Conchiglia ${i+1}">${guscio}${onda(c.voce,'m'+c.s)}<b>${['I','II','III','IV','V','VI','VII','VIII','IX','X'][i]}</b></button>`).join(''));
 const viva=v.mie.find(c=>c.s===sceltaQ&&!c.zitta&&!c.posata),mia=a&&a.mia;
 $('.sq-dice').textContent=v.mie.every(c=>c.zitta)?v.parole.finite:a?(solo?v.parole.secondaSolo:mia?v.parole.tua:`${a.nome} ${v.parole.altrui}`):viva&&!solo?v.parole.chi:v.parole.tocca;
 metti($('.sq-posa'),v.fine?'':mia&&!(viva&&solo)?`<button type="button" class="gi-b" data-sq="riprendi">${esc(v.parole.riprendi)}</button>`:`<button type="button" class="gi-b" data-sq="posa" ${viva?'':'disabled'}>${esc(v.parole.posa)}</button>`);
}
function conchiglieAccaduto(u,v,h){
 const d=doc.querySelector('#squadra .sq-dice');if(u.uguali===undefined){if(u.posa!==undefined)h.suona('carta_posa',.4);return}
 if(u.uguali){h.suona('segreto',.5)}else{h.suona('eco',.7);h.trema(160);h.scossa('male')}
 if(d)d.innerHTML=`<strong class="${u.uguali?'':'male'}">${h.esc(u.uguali?v.parole.tace:v.parole.chiama)}</strong>`;
}
/* ---------- lettere ---------- */
let chiaveT='';
/* la vena: una crepa rossa che si chiude da sinistra mentre il nome si scrive */
const VENA='M0 30C60 12 92 46 150 28S240 8 300 32S392 48 450 24S540 14 600 34S700 44 760 26S820 24 840 30';
function lettere(box,v,h){
 const {esc}=h,solo=v.eroi.length<2;if(chiaveT!==v.partita||!box.firstChild){chiaveT=v.partita;
  box.innerHTML=`<div class="sq-alto"><b></b><span></span></div><div class="sq-osso-l"><p class="sq-fatti"></p><div class="sq-incisa"></div><svg class="sq-vena" viewBox="0 0 840 60" preserveAspectRatio="none" aria-hidden="true"><path class="buio" d="${VENA}"/><path class="viva" d="${VENA}" pathLength="100"/></svg></div><p class="sq-chi-era" role="status"></p><div class="sq-tasca"></div>`}
 if(!v.via)return;const $=s=>box.querySelector(s),metti=(e,t)=>{if(e._h!==t){e._h=t;e.innerHTML=t}};
 $('.sq-alto b').textContent=`${v.parole.nome} ${v.qui+1} di ${v.nomi}`;
 metti($('.sq-alto span'),Array.from({length:v.max},(_,i)=>`<i class="${i<v.max-v.errori?'on':''}"></i>`).join(''));$('.sq-alto span').setAttribute('aria-label',`${v.parole.osso}: ${v.max-v.errori}`);
 metti($('.sq-fatti'),v.fatti.map(n=>`<span>${esc(n)}</span>`).join(''));
 metti($('.sq-incisa'),v.posti.map(p=>`<i class="${p.c?'messa':''}${p.ora?' ora':''}${p.scalfita?' scalfita':''}">${esc(p.c)}</i>`).join(''));
 const q=v.posti.filter(p=>p.c).length/v.posti.length;$('.sq-vena .viva').style.strokeDashoffset=-100*q;
 metti($('.sq-chi-era'),v.chi?`${solo?'':`<small>${esc(v.parole.tu)}</small>`}«${esc(v.chi)}»`:v.grida&&v.grida.length?`<small>${esc(v.grida[0].nome)}</small>«${esc(v.grida[0].testo)}»`:`<b>${esc(v.legge)}</b> ${esc(v.parole.legge)}`);
 metti($('.sq-tasca'),v.mie.length?v.mie.map(l=>`<button type="button" data-sq="lettera" data-v="${l.v}">${esc(l.c)}</button>`).join(''):`<p>${esc(v.parole.nessuna)}</p>`);
}
function lettereAccaduto(u,v,h){
 if(u.lettera===undefined)return;if(!u.ok){h.suona('eco',.7);h.trema(160);h.scossa('male')}else{h.suona('tocca',.6);h.nota(220+v.posti.filter(p=>p.c).length*28)}
 if(u.finito){h.suona('segreto',.5);const e=doc.querySelector('#squadra .sq-osso-l');if(e){e.classList.remove('chiusa');void e.offsetWidth;e.classList.add('chiusa')}}
}
function tocco(b,v,h){const k=b.dataset.sq,suo=root.SQ_SQUADRA.tipi[v.tipo].tocco;if(suo)return suo(b,v,h);if(k==='colpo'||k==='passi')return;h.trema(12);
 if(k==='passo')return h.manda({k,v:+b.dataset.v,da:v.pos});
 if(k==='accendi'){b.disabled=true;root.setTimeout(()=>{if(v&&!v.fine)b.disabled=false},900);return h.manda({k,v:+b.dataset.v})} // se le regole dicono di no, il bottone torna
 if(k==='dici'){for(const x of b.parentNode.children)x.disabled=true;b.classList.add('detto');return h.manda({k,v:+b.dataset.v,da:v.turno})}
 if(k==='voto'){h.suona('gettone',.4);return h.manda({k,v:+b.dataset.v,da:v.qui})}
 if(k==='posto'){h.suona('gettone',.35);return h.manda({k,v:+b.dataset.v,da:v.battuta})}
 if(k==='nome'||k==='posto-fila')return toccoFila(b,v,h);
 if(k==='incidi'){b.disabled=true;return h.manda({k,da:v.giro})}
 if(k==='volta')return h.manda({k,v:+b.dataset.v,da:v.giro});
 if(k==='ascolta'){sceltaQ=+b.dataset.v;const box=b.closest('.gi-campo'),c=v.mie.find(c=>c.s===sceltaQ);h.ridisegna();return canta(box,h,c.voce,'m'+c.s)}
 if(k==='posa'&&v.tipo==='conchiglie'){const n=sceltaQ;b.disabled=true;return h.manda({k,v:n,da:v.giro})}
 if(k==='riprendi')return h.manda({k,da:v.giro});
 if(k==='lettera'){b.disabled=true;root.setTimeout(()=>{b.disabled=false},900);return h.manda({k,v:+b.dataset.v,da:v.giro})}
 if(k==='ora'){b.disabled=true;return h.manda({k,da:v.battuta})}
 h.manda({k})}
/* da tastiera, nella folla: si cammina finché spazio o Invio restano giù; se la finestra perde il dito, ci si ferma */
const inFolla=()=>vF&&vF.tipo==='stella'&&vF.via&&!vF.fine&&doc.querySelector('#squadra:not([hidden])[data-tipo=stella]:not(.coperto)');
for(const ev of ['keydown','keyup'])doc.addEventListener(ev,e=>{if((e.key===' '||e.key==='Enter')&&inFolla()&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)&&!e.target.closest?.('[data-g]')){e.preventDefault();premutoF=ev==='keydown'}});
root.addEventListener('blur',()=>{premutoF=false});
/* da tastiera: spazio o Invio al momento giusto */
doc.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat&&vR&&vR.tipo==='ritmo'&&vR.via&&!vR.fine&&doc.querySelector('#squadra:not([hidden])[data-tipo=ritmo]:not(.coperto)')&&!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)){e.preventDefault();colpisci()}});
root.SQ_SQUADRA={posti,alta,tocco,tipi:{labirinto:{disegna:labirinto,accaduto:labirintoAccaduto},candele:{disegna:candele,accaduto:candeleAccaduto},nomi:{disegna:nomi,accaduto:nomiAccaduto},ritmo:{disegna:ritmo,accaduto:ritmoAccaduto},registro:{disegna:registro,accaduto:registroAccaduto},corde:{disegna:corde,accaduto:cordeAccaduto},stella:{disegna:stella,accaduto:stellaAccaduto},indizi:{disegna:indizi,accaduto:indiziAccaduto},specchi:{disegna:specchi,accaduto:specchiAccaduto},conchiglie:{disegna:conchiglie,accaduto:conchiglieAccaduto},lettere:{disegna:lettere,accaduto:lettereAccaduto}}};
})(typeof window!=='undefined'?window:globalThis);
