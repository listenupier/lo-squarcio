/* I Nomi nella Lumite — interfaccia v3: nessun master, voti di gruppo, stile manga a inchiostro. */
{
const {RAZZE,GILDE,STRATI,MOSTRI,OGGETTI,TRAPPOLE,MISSIONI,FAMA}=SQ_DATA;
const ART=SQ_ART,SFX=SQ_SFX,NET=SQ_NET,C=SQ_C,INK=window.SQ_INK,VIS=window.SQ_VIS||{};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Q=new URLSearchParams(location.search),SL=(Q.get('slot')||'').replace(/\W/g,'');
const LS={get(k,f=null){try{const v=localStorage.getItem(SL+k);return v==null?f:JSON.parse(v)}catch(e){return f}},set(k,v){try{localStorage.setItem(SL+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(SL+k)}catch(e){}}};
const rid=n=>Array.from({length:n},()=>'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*32)]).join('');
const codice=()=>Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
const DEV=LS.get('sq_dev')||(()=>{const v=rid(12);LS.set('sq_dev',v);return v})();

const APP={mode:'home',code:null,S:null,miei:LS.get('sq_miei',{}),mio:LS.get('sq_mio'),tab:'gioco',target:null,flashVisto:0,hpPrima:{},aperti:new Set(),nuovo:{razza:'umano',gilda:'lanterna'}};
const salvaMiei=()=>LS.set('sq_miei',APP.miei);
const S=()=>APP.S;
const host=()=>APP.mode==='host';

/* ---------- disegni: inchiostro se c'è, altrimenti i disegni di riserva ---------- */
const ritratto=(p,cls='ri')=>INK?.ritratti?.[p.razza]?INK.ritratti[p.razza](p.gilda,cls):ART.ritratto(p.razza,p.gilda,cls);
const mostro=(id,cls='')=>{if(INK?.mostri){if(String(id).startsWith('smarrito_')&&INK.mostri.smarrito)return INK.mostri.smarrito(cls);if(INK.mostri[id])return INK.mostri[id](cls)}return ART.mostro(id,cls)};
const VS=['corda','radici','ossa','nebbia','campana','coro'];
const vignetta=(vis,strato,cls='')=>VIS[vis]?VIS[vis](cls):VIS[VS[strato??0]]?VIS[VS[strato??0]](cls):ART.strato(strato??0,cls);

/* ---------- rete ---------- */
function stato(t,ok){const e=$('#stato');e.className=ok===true?'ok':ok===false?'ko':'';e.innerHTML='<i></i>'+esc(t)}
let tick=null;
function apriLobby(code){
 APP.mode='host';APP.code=code;LS.set('sq_hostcode',code);LS.del('sq_join');
 NET.host(code,DEV,(m,dev,risp)=>{if(m.type==='ciao'){risp({type:'stato',S:APP.S});return}const e=C.applica(APP.S,m,{dev,master:false});if(e)risp({type:'errore',e});else cambiato()},stato);
 clearInterval(tick);tick=setInterval(()=>{if(APP.S&&!C.applica(APP.S,{type:'tick'},{dev:'host'}))cambiato()},2000);
 render();
}
function entra(code){APP.mode='client';APP.code=code;APP.S=null;LS.set('sq_join',code);NET.client(code,DEV,m=>{if(m?.type==='stato'&&m.S){APP.S=m.S;sync();render()}else if(m?.type==='errore')toast(m.e)},stato);render()}
function cambiato(){LS.set('sq_lobby',APP.S);sync();render();NET.diffondi({type:'stato',S:APP.S})}
function manda(a){if(host()){const e=C.applica(APP.S,a,{dev:DEV,master:false});if(e)return toast(e);cambiato()}else NET.manda(a)}
function esci(){NET.chiudi();clearInterval(tick);if(APP.mode==='client')LS.del('sq_join');APP.mode='home';APP.S=null;stato('Non collegato');render()}
function sync(){const s=S();if(!s)return;for(const id in s.pgs){const p=s.pgs[id];if(p.owner===DEV)APP.miei[id]=p}salvaMiei()}
let tT;function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(tT);tT=setTimeout(()=>e.style.display='none',2600);try{navigator.vibrate?.(60)}catch(x){}}

/* ---------- pezzi ---------- */
const lv=SQ.lvl,hm=SQ.hpMax;
const btn=(a,l,cls='',dis)=>`<button class="${cls}" data-a='${esc(JSON.stringify(a))}' ${dis?'disabled':''}>${l}</button>`;
const tacche=n=>'|'.repeat(Math.min(n,8));
const STAT={FOR:'Forza',AGI:'Agilità',MEN:'Mente'};
function mio(){const s=S();if(!s)return null;const p=Object.values(APP.miei).find(x=>s.membri.includes(x.id));return p?s.pgs[p.id]:null}
function pips(p){return `<div class="pips" aria-label="Eco ${p.eco} su 10">${Array.from({length:10},(_,i)=>`<i class="${i<(p.cicatrice||0)?'sc':i<p.eco?'on':''}"></i>`).join('')}</div>`}
function pc(p,turno){
 const st=p.stato==='terra'?' · a terra':p.stato==='recuperato'?' · in città':'';
 return `<div class="pc ${turno?'turn':''} ${p.stato!=='ok'?'giu':''}">${ritratto(p)}<div><div class="nm">${esc(p.nome)}${p.owner===DEV?' (tu)':''}</div><div class="xs mut">liv ${lv(p)} · ${esc(GILDE[p.gilda].n)}${st}</div><div class="bar" aria-label="Vita ${p.hp} su ${hm(p)}"><i style="width:${p.hp/hm(p)*100}%"></i></div>${pips(p)}</div></div>`;
}
function party(){const s=S(),t=SQ.diTurno(s);return `<div class="party">${s.membri.map(id=>s.pgs[id]).filter(Boolean).map(p=>pc(p,t===p.id)).join('')||'<p class="mut">Nessuno al tavolo.</p>'}</div>`}
function oggetto(id,az=''){const o=OGGETTI[id];if(!o)return '';const d=o.tipo==='arma'?`${STAT[o.stat]} · ${SQ.fmt(o.danno)}${o.tiro?` · ${o.tiro>0?'+':''}${o.tiro} al tiro`:''}`:o.tipo==='armatura'?`+${o.dif} difesa`:o.t||'';
 return `<div class="ogg">${ART.oggetto(id)}<div><b>${esc(o.n)}</b><div class="xs mut">${esc(d)}</div></div>${az?`<div class="a">${az}</div>`:''}</div>`}
const chiVota=v=>{const s=S();return s.membri.map(id=>s.pgs[id]).filter(p=>p&&s.c.voti[p.id]===v).map(p=>p.nome)};
const li=l=>`<li class="${esc(l.tipo)}"><time>${new Date(l.t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})}</time>${l.chi?`<b>${esc(l.chi)}</b> `:''}${esc(l.txt)}</li>`;

/* ---------- home ---------- */
function vHome(){
 const salv=LS.get('sq_lobby'),pre=(Q.get('t')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
 return `<div class="hero">${vignetta('corda',0)}<div class="tx"><h1>I Nomi nella Lumite</h1><p>Siete condannati al Taglio. Dal fondo qualcuno chiama i vostri nomi.</p></div></div>
 <div class="pan"><h2>Entra nella lobby</h2><label for="jc">Codice che vedi sul telefono di chi ha aperto la partita</label><input id="jc" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="K7QX" value="${esc(pre)}" style="font:400 30px 'Dela Gothic One';letter-spacing:.2em;text-align:center;text-transform:uppercase"><button class="pri full mt" data-u="entra">Entra</button></div>
 <div class="pan"><h2>Apri una partita</h2><p class="sm mut">Il tuo telefono tiene la partita per tutti: tienilo acceso con il gioco aperto. Giochi anche tu come gli altri.</p>
 ${salv&&salv.v===3?`<button class="sang full" data-u="riapri">Riprendi «${esc(salv.nome)}»</button><p class="xs mut">Capitolo ${Math.min(C.CAP.length,salv.c.cap+1)} di ${C.CAP.length}</p><details><summary>Nuova campagna</summary>`:''}
 <label for="tn">Nome della compagnia</label><input id="tn" maxlength="40" placeholder="I condannati del giovedì"><button class="${salv?'':'pri '}full mt" data-u="nuova">${salv?'Inizia da capo (sovrascrive)':'Apri la lobby'}</button>${salv?'</details>':''}
 <details><summary>Carica un salvataggio</summary><textarea id="imp" rows="3" placeholder="Incolla qui il testo copiato"></textarea><button class="full mt" data-u="importa">Carica e apri</button></details></div>
 <p class="sm mut">Prima di entrare crea il tuo condannato nella scheda <b>Scheda</b>.</p>`;
}
function entraBox(){
 const s=S(),liberi=Object.values(APP.miei).filter(p=>!s.membri.includes(p.id)&&p.stato!=='morto');
 if(mio())return '';
 if(!liberi.length)return `<div class="pan"><h3>Unisciti</h3><p class="sm">Prima crea il tuo condannato.</p><button class="pri full" data-u="tab:scheda">Crea il personaggio</button></div>`;
 return `<div class="pan"><h3>Porta il tuo condannato al tavolo</h3><div class="pick">${liberi.map(p=>`<button data-u="unisci:${esc(p.id)}">${ritratto(p,'')}<b>${esc(p.nome)}</b><span class="xs">liv ${lv(p)}</span></button>`).join('')}</div></div>`;
}

/* ---------- città tra un capitolo e l'altro ---------- */
function vCitta(){
 const s=S(),c=s.c,cap=C.CAP[c.cap],p=mio(),m=s.membri.map(id=>s.pgs[id]).filter(x=>x&&x.stato!=='morto');
 if(!cap)return vEpilogo();
 let h=`<div class="hero">${vignetta(VS[cap.strato],cap.strato)}<div class="tx"><p>Capitolo ${c.cap+1} di ${C.CAP.length}</p><h1>${esc(cap.titolo)}</h1></div></div>`;
 h+=`<div class="narr">${esc(c.cap===0?'Orlo. La piattaforma del Taglio. Il vento che sale dal basso sa di ferro.':cap.sinossi)}</div>`;
 if(c.descr)h+=`<p class="sm mut">${esc(c.descr)}</p>`;
 if(!m.length)h+=`<div class="esito ko"><b>Nessuno è rimasto.</b><p class="sm" style="margin:4px 0 0">Tutta la compagnia è perduta. Create nuovi condannati nella scheda Scheda e unitevi: la campagna riparte da questo capitolo.</p></div>`;
 h+=entraBox()+`<div class="sec">La compagnia</div>`+party();
 if(p){const pronto=!!c.pronti[p.id],np=m.filter(x=>c.pronti[x.id]).length;
  h+=`<div class="pan mt"><div class="row sp"><b>${np} di ${m.length} pronti</b><span class="xs mut">si scende quando tutti sono pronti</span></div><button class="${pronto?'ghost':'sang'} full mt" data-a='${JSON.stringify({type:'pronto',pid:p.id})}'>${pronto?'Aspetta, non sono pronto':'Sono pronto, scendiamo'}</button></div>`;
  const pt=Math.max(0,p.eco-(p.cicatrice||0));
  h+=`<div class="sec">Il tempio della Corda</div><div class="pan"><p class="sm">Cura le ferite. Togliere l'Eco costa 8 lumite a punto. Hai <b>${p.lumite}</b> lumite.</p><div class="row">${btn({type:'tempio',pid:p.id},`Riposa (${pt*8} lumite)`,'pri')}${p.cicatrice?btn({type:'cicatrice',pid:p.id},`Purifica una cicatrice (${60*p.cicatrice})`):''}</div></div>`;
  const T={arma:'Armi',armatura:'Armature',consumo:'Consumabili',reliquia:'Reliquie'};
  h+=`<div class="sec">Il mercato dei debiti</div>`+Object.keys(T).map(t=>{const l=SQ.negozio(s).filter(id=>OGGETTI[id].tipo===t);return l.length?`<details class="pan" data-k="neg-${t}" ${APP.aperti.has('neg-'+t)?'open':''}><summary>${T[t]} (${l.length})</summary>${l.map(id=>oggetto(id,btn({type:'compra',pid:p.id,item:id},`Compra · ${SQ.prezzo(id)} lumite`,'',p.lumite<SQ.prezzo(id)))).join('')}</details>`:''}).join('');
 }
 return h;
}
function vEpilogo(){const s=S();return `<div class="hero">${vignetta('coro',5)}<div class="tx"><h1>Fine</h1><p>${esc(s.nome)}</p></div></div><div class="narr">La campagna è conclusa. Quello che avete scelto laggiù resta inciso nella lumite.</div><div class="sec">Chi è rimasto</div>${party()}<div class="sec">Diario</div><ul class="log">${s.log.slice(0,20).map(li).join('')}</ul>`}

/* ---------- scena di storia con voto ---------- */
function vScena(){
 const s=S(),c=s.c,sc=C.scena(s),p=mio(),lett=C.lettore(s);if(!sc)return '<p>…</p>';
 let h=`<div class="vig cut">${vignetta(sc.vis,s.strato)}<span class="cap">${esc(sc.titolo)}</span></div>`;
 if(lett)h+=`<p class="xs mut" style="margin:0 2px">Legge ad alta voce: <b style="color:var(--osso)">${esc(lett.nome)}</b></p>`;
 h+=`<div class="narr">${esc(C.testo(s,sc.testo))}</div>`;
 if(c.esito){const e=c.esito;
  h+=`<div class="esito ${e.ok?'':'ko'}"><div class="row sp"><b>${esc(e.scelta)}</b>${e.prova?`<span class="tag ${e.ok?'':'s'}">${esc(e.chi)}: ${e.prova.d} → ${e.prova.tot} su ${e.prova.cd}</span>`:''}</div><p class="mn" style="font-size:16.5px;margin:8px 0 4px;line-height:1.5">${esc(e.testo)}</p>${e.res?`<p class="xs mut" style="margin:0">${esc(e.res)}</p>`:''}</div>`;
  return h+(p?btn({type:'avanti',pid:p.id},e.mostro?'Combattete':'Avanti','sang full'):entraBox());
 }
 const opts=C.scelte(s,sc),m=SQ.attivi(s),nv=m.filter(x=>x.id in c.voti).length,puo=p&&p.stato==='ok';
 h+=`<div class="row sp" style="margin:4px 2px 8px"><b class="sm">Votate. Vince la maggioranza.</b><span class="xs mut">${nv} di ${m.length} hanno votato</span></div>`;
 h+=`<div class="voti">${opts.map(o=>{const chi=chiVota(o.i),mia=p&&c.voti[p.id]===o.i;return `<button aria-pressed="${!!mia}" ${puo?`data-a='${esc(JSON.stringify({type:'voto',pid:p.id,v:o.i}))}'`:'disabled'}><b>${esc(o.t)}</b><span class="tal" aria-label="${chi.length} voti">${tacche(chi.length)}</span><small>${o.prova?`Prova di ${STAT[o.prova.stat]}, ${o.prova.cd} o più. `:''}${o.req?.gilda?esc(GILDE[o.req.gilda].n)+'. ':o.req?.razza?esc(RAZZE[o.req.razza].n)+'. ':''}${chi.length?'Votato da '+esc(chi.join(', ')):''}</small></button>`}).join('')}</div>`;
 return h+(p&&!puo?'<p class="sm mut">Sei a terra: non puoi votare finché qualcuno non ti rimette in piedi.</p>':'')+(p?'':entraBox());
}

/* ---------- tabellone con voto della strada ---------- */
function tabellone(){
 const s=S(),m=s.mappa,W=320,H=430,rg=new Set(SQ.raggiungibili(s)),p=mio(),c=s.c;
 const P=n=>[30+n.x*(W-60),34+n.y*(H-68)];
 let k=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Tabellone dello strato"><defs><pattern id="tbh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line y2="6" stroke="#3a332c" stroke-width="1"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#tbh)" opacity=".5"/>`;
 m.nodi.forEach(n=>n.link.forEach(l=>{const a=P(n),b=P(m.nodi[l]),att=n.id===m.pos&&rg.has(l);k+=`<path d="M${a[0]} ${a[1]} C${a[0]} ${(a[1]+b[1])/2} ${b[0]} ${(a[1]+b[1])/2} ${b[0]} ${b[1]}" stroke="#e4ddc9" stroke-width="${att?3:1.6}" stroke-dasharray="${att?'':'2 5'}" stroke-linecap="round" fill="none" opacity="${att?1:.5}"/>`}));
 m.nodi.forEach(n=>{const [x,y]=P(n),r=rg.has(n.id),cur=n.id===m.pos,vis=n.visto||n.tipo==='fondo',voti=Object.values(c.voti).filter(v=>v===n.id).length,miav=p&&c.voti[p.id]===n.id;
  const z=n.tipo==='fondo'?17:13,fill=miav?'#e4ddc9':n.fatto&&!cur?'#14110f':'#050404',col=miav?'#050404':n.tipo==='fondo'?'#d12a33':'#e4ddc9';
  k+=`<g class="nodo ${r?'r':''}" transform="translate(${x} ${y})" ${r&&p?`data-a='${JSON.stringify({type:'voto',pid:p.id,v:n.id})}' tabindex="0" role="button" aria-label="Vota questa stanza${voti?', '+voti+' voti':''}"`:''}>
  <rect class="o" x="${-z}" y="${-z}" width="${2*z}" height="${2*z}" fill="${fill}" stroke="${r?'#d12a33':'#e4ddc9'}" stroke-width="${r?3.5:2}" opacity="${n.fatto&&!cur?.6:1}"/>${vis?ART.simbolo(n.tipo,col):`<rect x="-3" y="-3" width="6" height="6" fill="${col}"/>`}
  ${cur?`<circle r="8" cx="${z}" cy="${-z}" fill="#a3141c" stroke="#e4ddc9" stroke-width="2"/>`:''}${voti?`<text x="${-z-4}" y="${z+14}" font-family="Dela Gothic One" font-size="13" fill="#d12a33">${tacche(voti)}</text>`:''}</g>`});
 return `<div class="board">${k}</svg></div>`;
}
function vGioco(){
 const s=S(),c=s.c,cap=C.CAP[c.cap];
 if(s.combat)return vCombattimento();
 let h=`<div class="row sp" style="margin-bottom:8px"><h2 style="margin:0">${esc(STRATI[s.strato].n)}</h2><span class="tag">Cap. ${c.cap+1}: ${esc(cap?.titolo||'')}</span></div>`;
 if(c.descr)h+=`<div class="narr" style="font-size:16px">${esc(c.descr)}</div>`;
 const st=s.stanza;
 if(st&&s.fase==='stanza'){
  if(st.tipo==='reperto')h+=`<div class="esito"><b>Reperto: ${esc(OGGETTI[st.oggetto]?.n||'')}</b><p class="sm mut" style="margin:4px 0 0">Va nello zaino del capo-cordata. La lumite è divisa.</p></div>`;
  if(st.tipo==='trappola'){const tr=TRAPPOLE.find(t=>t.id===st.trappola);h+=`<div class="esito ko"><b>${esc(tr?.n)}</b><p class="sm" style="margin:4px 0">${esc(tr?.t)}</p>${(st.esiti||[]).map(e=>`<div class="row sp sm"><b>${esc(e.chi)}</b><span>${e.n} → ${e.tot}: ${e.ok?'evitata':`−${e.dn} vita${e.eco?', +'+e.eco+' Eco':''}`}</span></div>`).join('')}</div>`}
  if(st.tipo==='riposo'&&!st.risolta){const p=mio();return h+`<div class="sec">Riposo</div><div class="voti">${['Dormite: +40% vita a tutti','Meditate: −2 Eco a tutti'].map((t,i)=>{const chi=chiVota(i);return `<button aria-pressed="${!!(p&&c.voti[p.id]===i)}" ${p?`data-a='${JSON.stringify({type:'voto',pid:p.id,v:i})}'`:'disabled'}><b>${t}</b><span class="tal">${tacche(chi.length)}</span><small>${chi.length?'Votato da '+esc(chi.join(', ')):''}</small></button>`}).join('')}</div>`+entraBox()}
  if(st.tipo==='mercante'){const p=mio();h+=`<div class="sec">Un mercante senza lingua</div>`+(st.merce||[]).map(id=>oggetto(id,p?btn({type:'compra',pid:p.id,item:id},`Compra · ${SQ.prezzo(id,true)}`,'',p.lumite<SQ.prezzo(id,true)):'')).join('')}
 }
 h+=`<div class="sec">Dove andate</div><p class="sm mut" style="margin:-4px 0 8px">Toccate una stanza bordata di rosso per votarla. Le stanze coperte si scoprono entrando.</p>`+tabellone();
 return h+entraBox()+`<div class="sec">La compagnia</div>`+party();
}

/* ---------- combattimento ---------- */
const SFXW=['SKRAK','ZANK','GRSH','DOK','SPLRT','KRAK'];
function vCombattimento(){
 const s=S(),Cb=s.combat,tid=SQ.diTurno(s),tp=s.pgs[tid],vivi=Cb.nemici.filter(n=>n.hp>0);
 if(!vivi.find(n=>n.uid===APP.target))APP.target=vivi[0]?.uid;
 const mioT=tp&&tp.owner===DEV;
 let h=`<div class="row sp" style="margin-bottom:8px"><h2 style="margin:0">Combattimento</h2><span class="tag s">Round ${Cb.round}</span></div>`;
 h+=`<div class="nemici">${Cb.nemici.map(n=>{const prima=APP.hpPrima[n.uid],colpito=prima!=null&&n.hp<prima;APP.hpPrima[n.uid]=n.hp;const T=Math.min(20,Math.ceil(n.max/4)),pieni=Math.ceil(n.hp/n.max*T);
  return `<button class="nem ${n.hp<=0?'morto':''} ${colpito?'hit':''}" data-t="${esc(n.uid)}" aria-pressed="${n.uid===APP.target&&mioT}" aria-label="${esc(n.n)}, vita ${n.hp} su ${n.max}">${mostro(n.id)}${colpito?`<span class="sfx" style="right:6px;top:8px">${SFXW[(n.hp+n.max)%SFXW.length]}</span>`:''}<div class="nn">${esc(n.n)}</div><div class="ta">${Array.from({length:T},(_,i)=>`<i class="${i<pieni?'':'x'}"></i>`).join('')}</div><div class="st">vita ${n.hp} · attacco +${n.atk} · difesa ${n.dif}${n.var?'<br>'+esc(n.var):''}</div></button>`}).join('')}</div>`;
 const ult=s.log[0];if(ult)h+=`<div class="narr" style="font-size:15px;margin-top:12px">${ult.chi?`<b>${esc(ult.chi)}</b> `:''}${esc(ult.txt)}</div>`;
 if(mioT){const ab=SQ.abilita(tp),cons=tp.zaino.filter(i=>OGGETTI[i]?.tipo==='consumo'),arma=OGGETTI[tp.arma];
  h+=`<div class="pan" style="background:var(--osso);color:var(--ink)"><div class="row sp"><h3 style="margin:0">Tocca a te, ${esc(tp.nome)}</h3><span class="xs">tocca un nemico per mirare</span></div>
  <div class="mosse mt">${btn({type:'mossa',pid:tid,m:'attacca',target:APP.target},`Colpisci<small>${esc(arma?.n||'a mani nude')}, ${SQ.fmt(arma?.danno||[1,4])}</small>`,'sang')}
  ${ab.map((a,i)=>btn({type:'mossa',pid:tid,m:'abil',ab:i,target:APP.target},`${esc(a.n)}<small>${esc(a.t)} ${a.eco} Eco</small>`,'',tp.eco+a.eco>=10)).join('')}
  ${btn({type:'mossa',pid:tid,m:'difendi'},'Difenditi<small>+4 difesa questo round</small>')}
  ${btn({type:'mossa',pid:tid,m:'resisti'},"Resisti all'Eco<small>Mente 12+: −2 Eco</small>")}
  ${cons.map(i=>btn({type:'mossa',pid:tid,m:'usa',item:i},`${esc(OGGETTI[i].n)}<small>${esc(OGGETTI[i].t)}</small>`)).join('')}
  ${btn({type:'mossa',pid:tid,m:'fuggi'},`Fuggi<small>${Cb.origine==='fondo'?'non dal guardiano':'Agilità '+STRATI[s.strato].fuga+'+'}</small>`,'ghost',Cb.origine==='fondo')}</div></div>`}
 else h+=`<p class="mut">Tocca a <b style="color:var(--osso)">${esc(tp?.nome||'—')}</b>. Poi attaccano i mostri. Se non risponde, tra un minuto e mezzo si difende da solo.</p>`;
 return h+entraBox()+`<div class="sec">La compagnia</div>`+party();
}
function vTavoloGioco(){
 if(APP.mode==='home')return vHome();
 const s=S();if(!s)return `<div class="pan"><h2>Lobby ${esc(APP.code)}</h2><p>Aspetto il telefono che ha aperto la partita…</p><p class="sm mut">Controlla il codice. Quel telefono deve avere il gioco aperto e lo schermo acceso. Meglio tutti sullo stesso Wi‑Fi.</p><button class="full" data-u="esci">Annulla</button></div>`;
 const c=s.c;
 if(c.fase==='epilogo')return vEpilogo();
 if(c.fase==='citta')return vCitta();
 if(c.fase==='scena'&&!s.combat)return vScena();
 return vGioco();
}

/* ---------- scheda ---------- */
function vScheda(){
 const s=S(),lista=Object.values(APP.miei);let h='';
 const p0=mio()||APP.miei[APP.mio]||lista[0],p=p0&&(s?.pgs[p0.id]||p0);
 if(p){const al=s&&s.membri.includes(p.id),citta=!s||s.c?.fase==='citta';
  h+=`<div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:12px;margin-bottom:12px">${ritratto(p,'').replace('<svg','<svg style="width:120px;height:120px;border:3px solid #e4ddc9;flex:none"')}<div><h2 style="margin:0">${esc(p.nome)}</h2><p class="sm mut" style="margin:2px 0">${esc(RAZZE[p.razza].n)}, ${esc(GILDE[p.gilda].n)}</p><p class="sm" style="margin:0">Livello <b>${lv(p)}</b> · ${p.xp} XP · <b>${p.lumite}</b> lumite</p>${p.stato==='morto'?'<span class="tag e">Smarrito per sempre</span>':''}</div></div>
  <div class="pan"><div class="row sp sm"><b>Vita ${p.hp}/${hm(p)}</b><b>Eco ${p.eco}/10 · ${SQ.eco(p.eco)[0]}</b></div><div class="bar" style="height:10px"><i style="width:${p.hp/hm(p)*100}%"></i></div>${pips(p)}${p.cicatrice?`<p class="xs mut" style="margin:6px 0 0">${p.cicatrice} cicatrici: l'Eco non scende più sotto ${p.cicatrice}.</p>`:''}</div>
  <div class="stats"><div><b>${SQ.stat(p,'FOR')}</b><span>Forza</span></div><div><b>${SQ.stat(p,'AGI')}</b><span>Agilità</span></div><div><b>${SQ.stat(p,'MEN')}</b><span>Mente</span></div></div>
  <div class="stats mt" style="grid-template-columns:1fr 1fr"><div><b>${SQ.dif(p)}</b><span>Difesa</span></div><div><b>${SQ.fmt(OGGETTI[p.arma]?.danno||[1,4])}</b><span>Danno</span></div></div>`;
  if(al&&!s.combat)h+=`<button class="ghost full mt" data-u="lascia:${esc(p.id)}">Lascia il tavolo</button>`;
  h+=`<div class="sec">Addosso</div>${oggetto(p.arma)}${oggetto(p.armatura)}`;
  h+=`<div class="sec">Zaino</div>`+(p.zaino.map(id=>{const o=OGGETTI[id],a=[];if(al&&['arma','armatura'].includes(o.tipo)&&!s.combat)a.push(btn({type:'equip',pid:p.id,item:id},'Equipaggia'));if(al&&o.tipo==='consumo'&&!o.combat&&!s.combat)a.push(btn({type:'usa',pid:p.id,item:id},'Usa'));if(al&&citta&&o.prezzo)a.push(btn({type:'vendi',pid:p.id,item:id},`Vendi · ${Math.floor(o.prezzo/2)}`));return oggetto(id,a.join(''))}).join('')||'<p class="mut sm">Vuoto.</p>');
  h+=`<div class="sec">Abilità</div>`+GILDE[p.gilda].ab.map(a=>`<div class="abil ${a.lv>lv(p)?'lock':''}"><b>${esc(a.n)}</b> <span class="xs mut">livello ${a.lv}, ${a.eco} Eco</span><div class="sm">${esc(a.t)}</div></div>`).join('');
 }
 if(lista.length>1)h+=`<div class="sec">I tuoi condannati</div><div class="pick">${lista.map(x=>`<button data-u="usa:${esc(x.id)}" aria-pressed="${x.id===p?.id}">${ritratto(x,'')}<b>${esc(x.nome)}</b><span class="xs">liv ${lv(x)}${x.stato==='morto'?', Smarrito':''}</span></button>`).join('')}</div>`;
 const N=APP.nuovo;
 h+=`<details class="pan mt" data-k="nuovo" ${!lista.length||APP.aperti.has('nuovo')?'open':''}><summary><h2 style="margin:0">Nuovo condannato</h2></summary>
 <label for="pn">Nome</label><input id="pn" maxlength="30" placeholder="Iseo Mezzacorda" autocomplete="off" style="font-size:20px">
 <div class="sec">Razza</div><div class="pick">${Object.entries(RAZZE).map(([k,r])=>`<button data-u="razza:${k}" aria-pressed="${N.razza===k}">${ritratto({razza:k,gilda:N.gilda},'')}<b>${esc(r.n)}</b><span class="xs">FOR ${r.FOR} AGI ${r.AGI} MEN ${r.MEN}</span></button>`).join('')}</div><p class="sm">${esc(RAZZE[N.razza].t)}</p>
 <div class="sec">Gilda</div><div class="pick">${Object.entries(GILDE).map(([k,g])=>`<button data-u="gilda:${k}" aria-pressed="${N.gilda===k}">${ART.emblema(k)}<b>${esc(g.n)}</b></button>`).join('')}</div>
 <p class="sm">${esc(GILDE[N.gilda].t)} <b>Prima abilità:</b> ${esc(GILDE[N.gilda].ab[0].n)}: ${esc(GILDE[N.gilda].ab[0].t)}</p><p class="xs mut">Parte con ${GILDE[N.gilda].kit.map(i=>esc(OGGETTI[i].n)).join(', ')} e 20 lumite.</p>
 <button class="sang full" data-u="crea">Crea il condannato</button></details>`;
 return h;
}
function vDiario(){const s=S();return `<h2>Diario</h2>${s?`<ul class="log">${s.log.map(li).join('')}</ul>`:'<p class="mut">Il diario si riempie durante la partita.</p>'}`}
function vTavolo(){
 const link=location.origin+location.pathname+'?t='+APP.code+(NET.LOCALE?'&locale':'');
 let qr='';try{const q=qrcode(0,'M');q.addData(link);q.make();qr=q.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){}
 return `<div class="pan"><h2>Fate entrare gli altri</h2><div class="code">${esc(APP.code)}</div><div class="qr mt">${qr}</div><p class="xs mut" style="text-align:center;overflow-wrap:anywhere">${esc(link)}</p><button class="full" data-u="copialink">Copia il link</button>${host()?`<p class="xs mut">${NET.collegati} telefoni collegati a questo.</p>`:''}</div>
 ${host()?`<div class="pan"><h3>Salvataggio</h3><p class="sm mut">La partita si salva da sola su questo telefono. Per spostarla, copia il salvataggio e incollalo sull'altro telefono.</p><div class="row"><button data-u="copiasave">Copia salvataggio</button><button class="ghost" data-u="chiudi">Chiudi la lobby</button></div></div>`:`<button class="ghost full" data-u="esci">Esci dalla lobby</button>`}
 <div class="sec">Come si gioca</div><div class="pan sm">
 <p><b>Nessun master.</b> La storia la racconta il gioco. A ogni scena un giocatore diverso la legge ad alta voce, poi tutti votano dal telefono. Vince la maggioranza; 45 secondi dopo il primo voto si decide comunque.</p>
 <p><b>Prove.</b> Se una scelta chiede una prova, la tenta chi tra i votanti ha la caratteristica più alta: d20 più la caratteristica, contro il numero indicato.</p>
 <p><b>Tabellone.</b> Votate la prossima stanza. Si gira la carta: mostro, evento, reperto, trappola, riposo o mercante. In fondo finisce il capitolo, a volte con un guardiano.</p>
 <p><b>Combattimento.</b> A turno ognuno sceglie una mossa sul suo telefono; il dado lo tira il telefono che ospita. Poi attaccano i mostri.</p>
 <p><b>Eco.</b> Sale scendendo, con le abilità e con certe scelte. 4–6 Sussurri, 7–9 Visioni, <b>10: il personaggio è perso per sempre</b> e torna come mostro. Si abbassa con il tempio, il riposo e resistendo.</p>
 <p><b>Vita a zero.</b> Siete a terra: un alleato può rialzarvi. Se lo scontro finisce prima, l'Ordine della Corda vi riporta su: perdete lo zaino e prendete una cicatrice d'Eco.</p></div>`;
}

/* ---------- render ---------- */
const ICO={gioco:'<path d="M3 21 L12 3 L21 21Z M8 15 h8" stroke="currentColor" stroke-width="2.2" fill="none"/>',scheda:'<rect x="4" y="3" width="16" height="18" stroke="currentColor" stroke-width="2.2" fill="none"/><circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="2" fill="none"/><path d="M7 18 q5 -6 10 0" stroke="currentColor" stroke-width="2" fill="none"/>',diario:'<path d="M5 3 h11 l3 3 v15 H5Z M8 9 h8 M8 13 h8 M8 17 h5" stroke="currentColor" stroke-width="2.2" fill="none"/>',tavolo:'<rect x="3" y="3" width="7" height="7" stroke="currentColor" stroke-width="2.2" fill="none"/><rect x="14" y="3" width="7" height="7" stroke="currentColor" stroke-width="2.2" fill="none"/><rect x="3" y="14" width="7" height="7" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M14 14 h3 v3 h4 M14 21 h3" stroke="currentColor" stroke-width="2.2" fill="none"/>'};
const NOMI={gioco:'Gioco',scheda:'Scheda',diario:'Diario',tavolo:'Lobby'};
function render(){
 const keep={};['pn','jc','tn','imp'].forEach(k=>{const e=$('#'+k);if(e)keep[k]=e.value});const act=document.activeElement?.id;
 const tabs=['gioco','scheda','diario'].concat(APP.mode!=='home'?['tavolo']:[]);if(!tabs.includes(APP.tab))APP.tab='gioco';
 const s=S(),p=mio(),v=s&&C.votazione(s),dafare=!!(s&&p&&((s.combat&&SQ.diTurno(s)===p.id)||(v&&['scena','strada','riposo'].includes(v.tipo)&&!(p.id in s.c.voti))));
 $('#tabs').innerHTML=tabs.map(t=>`<button data-u="tab:${t}" ${APP.tab===t?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[t]}</svg>${NOMI[t]}${t==='gioco'&&dafare&&APP.tab!=='gioco'?'<span class="dot" aria-label="tocca a te"></span>':''}</button>`).join('');
 $('#app').innerHTML=APP.tab==='gioco'?vTavoloGioco():APP.tab==='scheda'?vScheda():APP.tab==='diario'?vDiario():vTavolo();
 for(const k in keep){const e=$('#'+k);if(e&&keep[k])e.value=keep[k]}if(act&&$('#'+act)&&['pn','jc','tn','imp'].includes(act))$('#'+act).focus({preventScroll:true});
 mostraFlash();avvisa(dafare);
 if(SFX.on&&s&&s.c&&['scena','gioco'].includes(s.c.fase))SFX.ambiente(s.strato);else SFX.fermaAmb?.();
}
let ovT;
function mostraFlash(){
 const f=S()?.flash;if(!f||f.t===APP.flashVisto)return;const primo=!APP.flashVisto;APP.flashVisto=f.t;if(primo&&Date.now()-f.t>8000)return;
 const ov=$('#ov');let h='',dur=3000;
 const burst=`<svg class="burst" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${Array.from({length:28},(_,i)=>{const a=i/28*Math.PI*2;return `<line x1="50" y1="55" x2="${50+Math.cos(a)*90}" y2="${55+Math.sin(a)*90}" stroke="#e4ddc9" stroke-width=".35"/>`}).join('')}</svg>`;
 if(f.k==='dado'){h=burst+`<div class="box"><div class="dd">${ART.d20(f.d)}</div><div class="es ${f.ok?'ok':'ko'}">${esc(f.esito)}</div><p><b>${esc(f.chi)}</b>: ${esc(f.az)}. Totale ${f.tot}</p></div>`;dur=2300;SFX.dado();setTimeout(()=>f.ok?SFX.colpo():SFX.manca?.(),720)}
 else if(f.k==='scena'){h=`<div class="box"><div class="vig">${vignetta(f.vis,S().strato)}</div><div class="tit" style="font-size:32px">${esc(f.tit)}</div></div>`;dur=1700;SFX.carta()}
 else if(f.k==='capitolo'){h=`<div class="box"><p class="mn" style="font-size:18px">${esc(f.tit)}</p><div class="tit">${esc(f.sub)}</div><p class="mut">${esc(STRATI[f.strato]?.n||'')}</p></div>`;dur=3200;SFX.strato()}
 else if(f.k==='carta'){const art=f.img?.mostro?mostro(f.img.mostro):f.img?.oggetto?ART.oggetto(f.img.oggetto):vignetta('ossa',S().strato);h=burst+`<div class="box"><div class="vig">${art}</div><div class="tit" style="font-size:28px">${esc(f.tit)}</div><p>${esc(f.sub)}</p></div>`;SFX.carta()}
 else{h=burst+`<div class="box"><div class="tit" style="color:${f.k==='vittoria'?'var(--osso)':'var(--sangl)'}">${esc(f.tit)}</div><p>${esc(f.sub||'')}</p></div>`;({vittoria:SFX.vittoria,sconfitta:SFX.sconfitta,morte:SFX.eco,citta:SFX.carta}[f.k]||SFX.carta)()}
 ov.innerHTML=h+`<p class="chiudi">Tocca per chiudere</p>`;ov.classList.remove('on');void ov.offsetWidth;ov.classList.add('on');clearTimeout(ovT);ovT=setTimeout(()=>ov.classList.remove('on'),dur);
}
let avvisato='';
function avvisa(dafare){const s=S();if(!dafare||!s){avvisato='';return}const k=s.combat?SQ.diTurno(s)+s.combat.round+':'+s.combat.idx:'v'+(s.c.scena||s.mappa?.pos);if(avvisato===k)return;avvisato=k;SFX.turno();try{navigator.vibrate?.([80,60,80])}catch(e){}}

/* ---------- eventi ---------- */
$('#ov').addEventListener('click',()=>$('#ov').classList.remove('on'));
$('#audio').addEventListener('click',e=>{SFX.on=!SFX.on;render();e.target.textContent=SFX.on?'Suono':'Muto';e.target.setAttribute('aria-pressed',SFX.on)});
$('#audio').textContent=SFX.on?'Suono':'Muto';
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-a]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
document.addEventListener('toggle',e=>{const k=e.target.dataset?.k;if(k)e.target.open?APP.aperti.add(k):APP.aperti.delete(k)},true);
document.addEventListener('click',e=>{
 SFX.sblocca();
 const t=e.target.closest('[data-t]');if(t){APP.target=t.dataset.t;return render()}
 const a=e.target.closest('[data-a]');if(a){if(a.disabled)return;const x=JSON.parse(a.dataset.a);if(x.type==='compra')toast('Comprato: '+(OGGETTI[x.item]?.n||''));if(x.type==='tempio'||x.type==='cicatrice')toast('Fatto. Il tempio prende la sua parte.');if(x.type==='equip')toast('Equipaggiato');return manda(x)}
 const u=e.target.closest('[data-u]');if(!u)return;const [k,v]=u.dataset.u.split(':');
 switch(k){
  case 'tab':APP.tab=v;scrollTo(0,0);return render();
  case 'entra':{const c=($('#jc').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<4){toast('Il codice ha 4 caratteri');return $('#jc').focus()}return entra(c)}
  case 'nuova':{if(LS.get('sq_lobby')&&u.textContent!=='Sicuro? Tocca di nuovo'){u.textContent='Sicuro? Tocca di nuovo';return}APP.S=C.nuova(($('#tn').value||'').trim()||'Compagnia senza nome');LS.set('sq_lobby',APP.S);APP.tab='tavolo';return apriLobby(codice())}
  case 'riapri':APP.S=LS.get('sq_lobby');return apriLobby(LS.get('sq_hostcode')||codice());
  case 'importa':{try{const x=JSON.parse($('#imp').value);if(x?.v!==3||!x.c||!x.pgs)throw 0;APP.S=x;LS.set('sq_lobby',x);apriLobby(codice())}catch(z){toast('Salvataggio non valido')}return}
  case 'esci':return esci();
  case 'chiudi':if(u.textContent!=='Sicuro? Tocca di nuovo'){u.textContent='Sicuro? Tocca di nuovo';return}return esci();
  case 'lascia':return manda({type:'lascia',pid:v});
  case 'unisci':{const p=APP.miei[v];if(p){APP.mio=v;LS.set('sq_mio',v);manda({type:'unisci',pg:p})}return}
  case 'usa':APP.mio=v;LS.set('sq_mio',v);return render();
  case 'razza':APP.nuovo.razza=v;return render();
  case 'gilda':APP.nuovo.gilda=v;return render();
  case 'crea':{const nome=($('#pn').value||'').trim();if(!nome){toast('Scrivi un nome');return $('#pn').focus()}const p=SQ.nuovoPg({id:rid(10),owner:DEV,nome,razza:APP.nuovo.razza,gilda:APP.nuovo.gilda});APP.miei[p.id]=p;APP.mio=p.id;LS.set('sq_mio',p.id);salvaMiei();$('#pn').value='';toast(`${nome} è pronto per il Taglio`);if(S())APP.tab='gioco';return render()}
  case 'copialink':case 'copiasave':{const txt=k==='copialink'?location.origin+location.pathname+'?t='+APP.code:JSON.stringify(S());navigator.clipboard?.writeText(txt).then(()=>toast('Copiato'),()=>toast('Copia non riuscita: tieni premuto per selezionare'));return}
 }
});

/* ---------- avvio ---------- */
render();
const t0=(Q.get('t')||'').toUpperCase();
if(LS.get('sq_join')&&(!t0||t0===LS.get('sq_join')))entra(LS.get('sq_join'));
else if(!t0&&LS.get('sq_hostcode')&&LS.get('sq_lobby')?.v===3){APP.S=LS.get('sq_lobby');apriLobby(LS.get('sq_hostcode'))}
}
