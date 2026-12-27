/* Il Baratro — giochi di squadra: lo schermo. Ferri (la sedia) e manovra (la nave appesa).
   Sta fuori da #app come js/luogo.js. Regole in js/giochi5e.js, testi in js/content/giochi_v2.js.
   Riceve una vista e una funzione «manda» (manda() senza niente = ridisegna): non tocca lo stato della partita. */
(function(root){
'use strict';
const TENUTA=900; // quanto si tiene premuta una serratura
/* secondi che restano a un ordine; il telefono conta da quando lo vede, perché gli orologi non sono uguali */
const resta=(o,visto,ora)=>Math.max(0,Math.min(1,1-(ora-visto-(o.attesa||0))/o.dura));
/* dove sta la nave: giù all'inizio, alla banchina alla fine; ogni ordine perso la fa scivolare e inclinare */
const posaNave=v=>{const q=v.meta?v.fatti/v.meta:0,persi=v.presaMax?1-v.presa/v.presaMax:0;return{y:v.fine==='male'?115:15-24*q+10*persi,r:v.fine==='bene'?0:persi*13}};
const PURO={resta,posaNave,TENUTA};
if(typeof module!=='undefined'){module.exports=PURO;return}

const doc=root.document,esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const suona=(n,v)=>{try{root.SQ_SFX.play(n,v)}catch(e){}},nota=f=>{try{root.SQ_SFX.nota(f)}catch(e){}},trema=ms=>{try{root.navigator.vibrate?.(ms)}catch(e){}};
let el=null,v=null,manda=()=>{},chiave='',ultimoN=0,iniziato=false,ordine={n:-1,visto:0},orologio=0,tiene=null,avviso=null,leveK='',scena={};
const letti=new Set(),lette=new Set(),$=s=>el.querySelector(s);
function crea(){
 el=doc.createElement('section');el.id='squadra';el.setAttribute('aria-label','Gioco di squadra');
 el.innerHTML=`<div class="gi-quadro"><img class="gi-fondo" alt="" draggable="false"><div class="gi-arco"><div class="gi-scafo"><img alt="" draggable="false"><i></i><i></i><i></i></div></div><div class="gi-posti"></div></div><div class="gi-velo"></div><div class="gi-campo"></div><div class="gi-rosso"></div>
 <div class="gi-stato"></div><div class="gi-ordine" role="status"></div><div class="gi-grida"></div><div class="gi-leve"></div><aside class="gi-lato"></aside><button type="button" class="gi-salta" data-g="salta"></button><div class="gi-carta" role="dialog"></div>`;
 el.addEventListener('click',tocco);
 el.addEventListener('pointerdown',e=>{const b=e.target.closest('.gi-ferro');if(b&&!b.disabled)prendi(b,e)});
 for(const t of ['pointerup','pointercancel','pointerleave'])el.addEventListener(t,molla);
 el.addEventListener('contextmenu',e=>e.preventDefault());
 doc.body.append(el);
}
function prendi(b,e){molla();try{b.setPointerCapture(e.pointerId)}catch(x){}b.classList.add('tiene');suona('corda',.35);tiene={b,t:root.setTimeout(()=>{const p=b.dataset.posto;molla();apri(p)},TENUTA)}}
function molla(){if(!tiene)return;root.clearTimeout(tiene.t);tiene.b.classList.remove('tiene');tiene=null}
const apri=p=>{trema(30);manda({k:'apri',posto:p})};
function tocco(e){
 if(!v)return;
 const f=e.target.closest('.gi-ferro');if(f){if(e.detail===0&&!f.disabled)apri(f.dataset.posto);return} // da tastiera basta Invio
 const l=e.target.closest('[data-leva]');if(l){suona('gettone',.45);trema(12);const c=l.closest('.gi-leva');c.style.setProperty('--v',l.dataset.v);return manda({k:'leva',leva:l.dataset.leva,v:+l.dataset.v})}
 const q=e.target.closest('[data-sq]');if(q&&!q.disabled)return root.SQ_SQUADRA.tocco(q,v,aiuti());
 const b=e.target.closest('[data-g]');if(!b||b.disabled)return;
 if(b.dataset.g==='salta')return manda({k:'salta'});
 if(b.dataset.g==='comincia'){iniziato=true;lette.add(v.partita);suona('corda',.6);if('via' in v)return manda({k:'pronto'});return disegna()}
 if(b.dataset.g==='avanti'){letti.add(v.partita);return manda()}
}
function scossa(c){el.classList.remove(c);void el.offsetWidth;el.classList.add(c);root.setTimeout(()=>el&&el.classList.remove(c),900)}

/* ---------- la sedia ---------- */
const nomeDi=pid=>v.eroi.find(p=>p.id===pid)?.nome||'',iniziale=t=>t.charAt(0).toUpperCase()+t.slice(1);
function disegnaFerri(){
 const k=JSON.stringify([v.partita,v.aperti,v.vedo]);
 if($('.gi-posti').dataset.k!==k){molla();$('.gi-posti').dataset.k=k;
  $('.gi-posti').innerHTML=v.posti.map(p=>{const cosa=[p.nomeSegno,p.nomeMetallo].filter(Boolean).join(', ');
   return `<button type="button" class="gi-ferro ${p.metallo?'m-'+p.metallo:''}${p.aperto?' aperto':''}" data-posto="${esc(p.id)}" style="left:${p.x}%;top:${p.y}%" ${p.aperto?'disabled':''} aria-label="${esc(iniziale(p.nome))}: ${esc(cosa)}${p.aperto?', aperta':'. Tieni premuto per aprire'}"><span class="gi-disco">${p.segno?root.SQ_LUOGO.segno(p.segno):'<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M50 30a13 13 0 0 1 7 24l5 20H38l5-20a13 13 0 0 1 7-24z"/></svg>'}<b>${p.aperto||''}</b></span><em>${esc(p.nome)}${p.nomeMetallo?`<strong>${esc(p.nomeMetallo)}</strong>`:''}</em></button>`}).join('')}
 $('.gi-lato').innerHTML=`<div class="gi-fiato" aria-label="Fiato della Maestra: ${v.respiro} su ${v.respiroMax}"><img src="art/storia/ysolde.webp" alt=""><div><b>Il fiato della Maestra</b><span>${Array.from({length:v.respiroMax},(_,i)=>`<i class="${i<v.respiro?'on':''}"></i>`).join('')}</span></div></div>
  <h3>${v.eroi.length>1?'Lo sai solo tu':'Che cosa sai'}</h3><ul>${v.indizi.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
  <p class="gi-nota">${avviso?`<strong>${esc(avviso)}</strong>`:v.vedo==='tutto'?'Tieni premuta una serratura per aprirla.':v.vedo==='segni'?'Tu vedi i segni. Il metallo lo vede qualcun altro: intendetevi con il posto, «polso destro».':'Tu vedi il metallo. I segni li vede qualcun altro: intendetevi con il posto, «polso destro».'}</p>
  ${v.grida&&v.grida.length?`<div class="gi-detto"><h3>Ti dicono</h3>${v.grida.map(g=>`<p><b>${esc(g.nome)}</b> ${esc(g.testo)}</p>`).join('')}</div>`:''}`;
}
/* ---------- la nave ---------- */
function disegnaManovra(){
 const q=posaNave(v);el.style.setProperty('--ny',q.y+'%');el.style.setProperty('--nr',q.r+'deg');el.style.setProperty('--q',1-v.presa/v.presaMax);
 $('.gi-stato').innerHTML=`<b>${esc(v.fatti)} di ${esc(v.meta)}</b><span class="gi-corsa"><i style="width:${v.fatti/v.meta*100}%"></i></span><em>${v.presa<=2?'Il gancio sta cedendo':'Il gancio tiene'}</em><span class="gi-tacche" aria-label="Presa ${v.presa} su ${v.presaMax}">${Array.from({length:v.presaMax},(_,i)=>`<i class="${i<v.presa?'on':''}"></i>`).join('')}</span>`;
 const k=v.leve.map(l=>l.id).join();
 if(k!==leveK){leveK=k;$('.gi-leve').innerHTML=v.leve.map(l=>`<div class="gi-leva" data-id="${esc(l.id)}" style="--n:${l.pos.length};--v:${l.v}"><h4>${esc(l.nome)}</h4><div class="gi-guida"><i></i>${l.pos.map((t,i)=>`<button type="button" data-leva="${esc(l.id)}" data-v="${i}">${esc(t)}</button>`).join('')}</div></div>`).join('');el.style.setProperty('--leve',v.leve.length)}
 for(const l of v.leve){const c=$(`.gi-leva[data-id="${l.id}"]`);c.style.setProperty('--v',l.v);c.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===l.v))}
 if(v.ordine&&v.ordine.n!==ordine.n){ordine={...v.ordine,visto:root.performance.now()};$('.gi-ordine').innerHTML=`<small></small><strong>${esc(v.ordine.testo)}</strong><span class="gi-tempo"><i></i></span>`}
 $('.gi-grida').innerHTML=(v.grida||[]).map(g=>`<p><b>${esc(g.nome)}</b> «${esc(g.testo)}!»</p>`).join('');
 batti();
}
function batti(){
 if(!v||v.tipo!=='manovra'||!v.via||!v.ordine)return;const o=$('.gi-ordine'),ora=root.performance.now(),manca=ordine.visto+(ordine.attesa||0)-ora,q=resta(ordine,ordine.visto,ora);
 o.classList.toggle('attende',manca>0);o.classList.toggle('presto',manca<=0&&q<.3);
 const s=o.querySelector('small'),t=manca>0?`Si parte tra ${Math.ceil(manca/1000)}`:v.eroi.length>1?'Gridalo a chi ha la leva':'Fallo adesso';if(s&&s.textContent!==t)s.textContent=t;
 const i=o.querySelector('i');if(i)i.style.transform=`scaleX(${q.toFixed(3)})`;
}
/* ---------- comune ---------- */
/* gli altri tipi (js/squadra.js) disegnano nel loro campo e usano queste */
const altro=()=>root.SQ_SQUADRA&&root.SQ_SQUADRA.tipi[v.tipo],aiuti=()=>({esc,nome:nomeDi,manda,suona,nota,trema,scossa,iniziato,ridisegna:()=>{if(v)disegna()}});
function carta(){
 const c=$('.gi-carta');let h='';
 /* prima si guarda la nave arrivare o cadere, poi si legge */
 if(v.finale&&v.tipo!=='ferri'&&!scena.fatta){if(!scena.t){scena.t=1;root.setTimeout(()=>{scena.fatta=true;if(v)carta()},v.tipo!=='manovra'?1500:v.fine==='bene'?1900:2600)}}
 else if(v.finale)h=`<h2>${esc(v.finale.titolo)}</h2><p>${esc(v.finale.testo)}</p>${v.finale.res?`<p class="gi-res">${esc(v.finale.res)}</p>`:''}<button type="button" class="gi-b" data-g="avanti">Avanti</button>`;
 else if('via' in v?!v.via:!iniziato)h=`<h2>${esc(v.titolo)}</h2><p>${esc(v.testo)}</p><p class="gi-regola">${esc(v.regola)}</p><button type="button" class="gi-b" data-g="comincia" ${v.pronto?'disabled':''}>${v.pronto?`Aspetti gli altri · ${v.pronti}/${v.eroi.length}`:esc(v.comincia)}</button>`;
 if(c.innerHTML!==h&&c.dataset.h!==h){c.dataset.h=h;c.innerHTML=h}c.classList.toggle('on',!!h);el.classList.toggle('coperto',!!h);
}
function disegna(){
 if(!v)return;el.dataset.tipo=v.tipo;el.dataset.comefinita=v.fine||'';
 const b=$('.gi-salta');b.hidden=!!v.fine;b.textContent=v.saltato?`Vuoi saltare · ${v.salta}/${v.eroi.length}`:v.salta?`Salta · ${v.salta}/${v.eroi.length}`:'Salta';b.setAttribute('aria-pressed',v.saltato);
 if(altro())altro().disegna($('.gi-campo'),v,aiuti());else if(v.tipo==='ferri')disegnaFerri();else if(v.via)disegnaManovra();
 carta();
}
function accaduto(u){
 if(altro())altro().accaduto(u,v,aiuti());
 else if(u.k==='apri'){avviso=u.ok?`${nomeDi(u.pid)} apre: ${v.posti.find(p=>p.id===u.posto).nome}.`:`${nomeDi(u.pid)} sbaglia. ${v.sbaglio}`;
  if(u.ok){nota([262,330,392,494,587][v.aperti.length-1]||587);suona('oggetto',.6)}else{suona('eco',.7);trema(180);scossa('male')}}
 else if(u.scaduti){suona('caduta',.7);trema(120);scossa('male')}
 else if(u.fatti&&u.fatti.length){nota(440+v.fatti*14);if(u.fatti.includes(v.io))scossa('bene')}
 if(v.fine)root.setTimeout(()=>suona(v&&v.fine==='bene'?'vittoria':'sconfitta',.7),250);
}
/* nuova = null: nessun gioco sullo schermo */
function aggiorna(nuova,f){
 if(!nuova){if(el&&!el.hidden){el.hidden=true;molla();root.clearInterval(orologio);orologio=0;doc.body.classList.remove('con-gioco')}v=null;return}
 if(!el)crea();manda=f;v=nuova;el.hidden=false;doc.body.classList.add('con-gioco');if(!orologio)orologio=root.setInterval(batti,100);
 if(v.partita!==chiave){chiave=v.partita;ultimoN=v.ultimo?v.ultimo.n:0;iniziato=lette.has(v.partita);ordine={n:-1,visto:0};avviso=null;leveK='';scena={fatta:!!v.fine};$('.gi-posti').dataset.k='';$('.gi-posti').innerHTML='';for(const s of ['.gi-stato','.gi-ordine','.gi-leve','.gi-grida','.gi-lato','.gi-campo'])$(s).innerHTML='';
  $('.gi-fondo').src=v.fondo;if(v.nave)$('.gi-scafo img').src=v.nave}
 if(v.ultimo&&v.ultimo.n!==ultimoN){ultimoN=v.ultimo.n;accaduto(v.ultimo)}
 disegna();
}
root.SQ_GIOCHI={...PURO,aggiorna,letto:k=>letti.has(k)};
})(typeof window!=='undefined'?window:globalThis);
