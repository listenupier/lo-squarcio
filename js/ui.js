/* Lo Squarcio — interfaccia. Disegna lo stato; le azioni vanno al motore (sul master) via rete. */
{
const {RAZZE,GILDE,STRATI,MOSTRI,OGGETTI,EVENTI,TRAPPOLE,MISSIONI,FAMA}=SQ_DATA;
const ART=SQ_ART,SFX=SQ_SFX,NET=SQ_NET;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Q=new URLSearchParams(location.search),SL=(Q.get('slot')||'').replace(/\W/g,'');
const LS={get(k,f=null){try{const v=localStorage.getItem(SL+k);return v==null?f:JSON.parse(v)}catch(e){return f}},set(k,v){try{localStorage.setItem(SL+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(SL+k)}catch(e){}}};
const rid=n=>Array.from({length:n},()=>'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*32)]).join('');
const DEV=LS.get('sq_dev')||(()=>{const v=rid(12);LS.set('sq_dev',v);return v})();

const APP={aperti:new Set(),mode:'home',code:null,S:null,miei:LS.get('sq_miei',{}),mio:LS.get('sq_mio'),tab:'gioco',target:null,flashVisto:0,turnoVisto:'',nuovo:{razza:'umano',gilda:'lanterna',ritratto:0}};
const salvaMiei=()=>LS.set('sq_miei',APP.miei);
const master=()=>APP.mode==='host';
const S=()=>APP.S;

/* ---------- rete ---------- */
function stato(t,ok){const e=$('#stato');e.className=ok===true?'ok':ok===false?'ko':'';e.innerHTML='<i></i>'+esc(t)}
function apriTavolo(code){
 APP.mode='host';APP.code=code;LS.set('sq_hostcode',code);LS.del('sq_join');
 NET.host(code,DEV,(m,dev,risp)=>{if(m.type==='ciao'){risp({type:'stato',S:APP.S});return}const e=SQ.applica(APP.S,m,{dev,master:false});if(e)risp({type:'errore',e});else cambiato()},stato);
 render();
}
function entraTavolo(code){APP.mode='client';APP.code=code;APP.S=null;LS.set('sq_join',code);NET.client(code,DEV,m=>{if(m?.type==='stato'&&m.S){APP.S=m.S;sync();render()}else if(m?.type==='errore')toast(m.e)},stato);render()}
function cambiato(){LS.set('sq_host',APP.S);sync();render();NET.diffondi({type:'stato',S:APP.S})}
function manda(a){
 if(master()){const e=SQ.applica(APP.S,a,{dev:DEV,master:true});if(e)return toast(e);cambiato()}
 else NET.manda(a);
}
function esci(){NET.chiudi();if(APP.mode==='client')LS.del('sq_join');APP.mode='home';APP.S=null;stato('Non collegato');render()}
function sync(){const s=S();if(!s)return;for(const id in s.pgs){const p=s.pgs[id];if(p.owner===DEV)APP.miei[id]=p}salvaMiei()}
let tT;function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(tT);tT=setTimeout(()=>e.style.display='none',2600);try{navigator.vibrate?.(60)}catch(x){}}

/* ---------- pezzi riutilizzati ---------- */
const lv=SQ.lvl,hm=SQ.hpMax;
function pips(p){return `<div class="pips" title="Eco ${p.eco}/10">${Array.from({length:10},(_,i)=>`<i class="${i<(p.cicatrice||0)?'sc on':i<p.eco?'on':''}"></i>`).join('')}</div>`}
function pc(p,{turno,capo,azioni}={}){
 const st=p.stato==='terra'?'<span class="pill red">a terra</span>':p.stato==='recuperato'?'<span class="pill red">in città</span>':p.stato==='morto'?'<span class="pill eco">Smarrito</span>':'';
 return `<div class="pc ${turno?'turn':''} ${p.stato!=='ok'?'giu':''}">${ART.ritratto(p.razza,p.gilda,'ri')}<div><div class="row sp"><span class="nm">${esc(p.nome)}${p.owner===DEV?' <span class="xs mut">(tu)</span>':''}</span><span class="xs mut">liv ${lv(p)} · ${esc(GILDE[p.gilda].n)}</span></div>
 <div class="bars"><div class="bar"><i style="width:${p.hp/hm(p)*100}%"></i></div>${pips(p)}</div>
 <div class="row xs mut" style="gap:6px;margin-top:3px">Vita ${p.hp}/${hm(p)} · Eco ${p.eco} · ${SQ.eco(p.eco)[0]} ${capo?'<span class="pill oro">capo-cordata</span>':''}${turno?'<span class="pill">tocca a lui/lei</span>':''}${st}</div>${azioni||''}</div></div>`;
}
function party(){const s=S(),t=SQ.diTurno(s),c=SQ.capo(s);return `<div class="party">${s.membri.map(id=>s.pgs[id]).filter(Boolean).map(p=>pc(p,{turno:t===p.id,capo:!s.combat&&c?.id===p.id,azioni:master()?mazioni(p):''})).join('')||'<p class="mut">Nessuno al tavolo.</p>'}</div>`}
function mazioni(p){const b=(t,v,l)=>`<button data-a='${JSON.stringify({type:t,pid:p.id,v})}'>${l}</button>`;return `<details class="xs"><summary class="mut" style="min-height:32px">Comandi del master</summary><div class="row mosse" style="grid-template-columns:repeat(4,1fr)">${b('m.hp',-3,'−3 vita')}${b('m.hp',3,'+3 vita')}${b('m.eco',1,'+1 Eco')}${b('m.eco',-1,'−1 Eco')}${b('m.xp',25,'+25 XP')}${b('m.lumite',20,'+20 lumite')}${b('m.capo',0,'Capo')}${b('m.via',0,'Togli')}</div></details>`}
function cartaMostro(n,sel){return `<button class="carta ${sel?'sel':''} ${n.hp<=0?'morto':''}" data-t="${esc(n.uid)}" style="padding:0;min-height:0" aria-label="${esc(n.n)}, vita ${n.hp} su ${n.max}">${n.elite?'<span class="tag">Élite</span>':''}<div class="art">${ART.mostro(n.id)}</div><div class="nm">${esc(n.n)}</div><div class="hp"><i style="width:${n.hp/n.max*100}%"></i></div><div class="st"><span>♥ ${n.hp}</span><span>⚔ +${n.atk}</span><span>⛨ ${n.dif}</span></div></button>`}
function oggetto(id,azioni=''){const o=OGGETTI[id];if(!o)return '';const d=o.tipo==='arma'?`${o.stat} · ${SQ.fmt(o.danno)}${o.tiro?` · ${o.tiro>0?'+':''}${o.tiro} al tiro`:''}`:o.tipo==='armatura'?`+${o.dif} difesa`:o.t||'';
 return `<div class="ogg">${ART.oggetto(id)}<div><b>${esc(o.n)}</b><div class="xs mut">${esc({arma:'Arma',armatura:'Armatura',consumo:'Consumabile',reliquia:'Reliquia',chiave:'Oggetto chiave'}[o.tipo])} · ${esc(d)}</div></div>${azioni?`<div class="a">${azioni}</div>`:''}</div>`}
const btn=(a,l,cls='',dis)=>`<button class="${cls}" data-a='${esc(JSON.stringify(a))}' ${dis?'disabled':''}>${l}</button>`;
function mioAlTavolo(){const s=S();return s&&Object.values(APP.miei).find(p=>s.membri.includes(p.id))}
function pgAttivo(){const s=S();const t=mioAlTavolo();return t?(s.pgs[t.id]||t):APP.miei[APP.mio]||Object.values(APP.miei)[0]}

/* ---------- tabellone ---------- */
function tabellone(){
 const s=S(),m=s.mappa,W=320,H=430,raggiung=new Set(SQ.raggiungibili(s));const pos=m.nodi[m.pos];
 const P=n=>[30+n.x*(W-60),34+n.y*(H-68)];
 let k=`<svg class="mp" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tabellone dello strato">`;
 m.nodi.forEach(n=>n.link.forEach(l=>{const a=P(n),b=P(m.nodi[l]);const att=n.id===m.pos&&raggiung.has(l);k+=`<path d="M${a[0]} ${a[1]} C${a[0]} ${(a[1]+b[1])/2} ${b[0]} ${(a[1]+b[1])/2} ${b[0]} ${b[1]}" stroke="${att?'#5fe0bf':'#c9a96a'}" stroke-width="${att?3:2}" stroke-dasharray="${att?'':'4 5'}" fill="none" opacity="${att?.9:.45}"/>`}));
 m.nodi.forEach(n=>{const [x,y]=P(n),r=raggiung.has(n.id),cur=n.id===m.pos,vis=n.visto||n.tipo==='fondo'||n.tipo==='missione';
  const col=n.fatto&&!cur?'#4a5a54':!vis?'#c9a96a':n.tipo==='fondo'?'#ff6b5a':n.tipo==='missione'?'#f0c868':n.tipo==='elite'?'#ff9a6a':'#c9a96a';
  k+=`<g class="nodo ${r&&master()?'r':''}" transform="translate(${x} ${y})" ${r&&master()?`data-a='${JSON.stringify({type:'vai',nodo:n.id})}' tabindex="0" role="button" aria-label="Vai alla stanza ${esc(vis?SQ_DATA.STANZE[n.tipo].n:'sconosciuta')}"`:''}>
  <circle class="o" r="${n.tipo==='fondo'?22:17}" fill="#0b1411" stroke="${r?'#5fe0bf':col}" stroke-width="${r?3:2}"/>${vis?ART.simbolo(n.tipo,col):`<circle r="4" fill="#6a7a74"/>`}
  ${cur?`<circle r="9" cx="16" cy="-16" fill="#5fe0bf" stroke="#04110d" stroke-width="2"/><circle r="3" cx="16" cy="-16" fill="#04110d"/>`:''}</g>`});
 k+='</svg>';
 return `<div class="board">${ART.strato(s.strato,'bg')}${k}</div><p class="xs mut" style="margin:6px 2px 0">${master()?'Tocca una stanza illuminata per entrare.':'Il master sposta la compagnia: decidete a voce la strada.'} Le stanze coperte si scoprono entrando. ★ missione · ▼ guardiano.</p>`;
}

/* ---------- viste del gioco per fase ---------- */
function vHome(){
 const salv=LS.get('sq_host'),pre=(Q.get('t')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
 return `<div class="banner">${ART.strato(0)}<div class="tx"><h1>Lo Squarcio</h1><p>Un gioco di ruolo da giocare a voce, insieme. Ognuno dal suo telefono.</p></div></div>
 <div class="box"><h2>Entra in un tavolo</h2><label for="jc">Codice che vedi sul telefono del master</label><input id="jc" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="K7QX" value="${esc(pre)}" style="font:800 26px Cinzel,serif;letter-spacing:.2em;text-align:center;text-transform:uppercase"><button class="pri full mt" data-u="entra">Entra</button></div>
 <div class="box"><h2>Fai il master</h2><p class="sm mut">Il tuo telefono tiene la partita: tienilo acceso e con il gioco aperto.</p>
 ${salv&&salv.v===2?`<button class="oro full" data-u="riapri">Riprendi «${esc(salv.nome)}»</button><p class="xs mut">${Object.keys(salv.fatte||{}).length} missioni · fama ${salv.fama} · ${salv.fase==='citta'?'in città':'laggiù, strato '+(salv.strato+1)+(salv.accampati?' (accampati)':'')}</p><details><summary>Nuova campagna</summary>`:''}
 <label for="tn">Nome della campagna</label><input id="tn" maxlength="40" placeholder="La compagnia del giovedì"><button class="${salv?'':'pri '}full mt" data-u="nuova">${salv?'Inizia da capo (sovrascrive)':'Apri il tavolo'}</button>${salv?'</details>':''}
 <details><summary>Carica un salvataggio</summary><textarea id="imp" rows="3" placeholder="Incolla qui il testo di «Copia salvataggio»"></textarea><button class="full mt" data-u="importa">Carica e apri</button></details></div>
 <p class="sm mut">Prima di entrare crea il tuo esploratore nella scheda <b>Scheda</b>.</p>`;
}
function vCitta(){
 const s=S(),p=pgAttivo(),miaInCitta=p&&s.membri.includes(p.id);
 let h=`<div class="banner">${ART.strato(0)}<div class="tx"><h1>Orlo</h1><p>La città sul bordo dello Squarcio. Fama: ${esc(FAMA[SQ.fama(s.fama)].n)} (${s.fama})</p></div></div>`;
 h+=entraBox();
 h+=`<div class="sec">Compagnia</div>`+party();
 const am=MISSIONI.find(m=>m.id===s.missione);
 h+=`<div class="sec">Bacheca delle gilde</div><div class="box">${am?`<p>Missione accettata: <b>${esc(am.n)}</b> · strato ${am.s+1}</p><p class="sm mut">${esc(am.t)}</p>`:'<p class="mut sm">Nessuna missione accettata.</p>'}
 ${master()?`<div class="row">${MISSIONI.filter(m=>SQ.disponibile(s,m)).map(m=>btn({type:'missione',qid:m.id},esc(m.n),m.id===s.missione?'pri':'')).join('')}</div>`:''}</div>`;
 h+=`<div class="sec">Scendere</div><div class="box">${master()?`<div class="mosse">${STRATI.map((x,i)=>{const ok=SQ.puoScendere(s,i);return `<button class="${ok?(am&&am.s===i?'pri':''):''}" data-a='${JSON.stringify({type:'scendi',strato:i})}' ${ok?'':'disabled'}>${i+1}. ${esc(x.n)}<small>${ok?`Eco +${x.eco}`:x.req&&!s.fatte[x.req]?'serve: '+esc(OGGETTI[MISSIONI.find(m=>m.id===x.req).ogg].n):'sconfiggete il guardiano sopra'}</small></button>`}).join('')}</div>`:'<p class="mut sm">Quando siete pronti il master vi fa scendere.</p>'}</div>`;
 if(miaInCitta){const P=s.pgs[p.id],pt=Math.max(0,P.eco-(P.cicatrice||0));
  h+=`<div class="sec">Tempio della Corda</div><div class="box"><p class="sm">Cura tutte le ferite. Purificare l'Eco costa 8 lumite a punto (oltre la cicatrice). Hai ${P.lumite} lumite.</p>
  <div class="row">${btn({type:'tempio',pid:P.id},`Riposa al tempio (${pt*8} lumite)`,'pri')}${P.cicatrice?btn({type:'cicatrice',pid:P.id},`Purifica cicatrice (${60*P.cicatrice})`):''}</div></div>`;
  const T={arma:'Armi',armatura:'Armature',consumo:'Consumabili',reliquia:'Reliquie'};
  h+=`<div class="sec">Negozio di Orlo</div><p class="xs mut">${esc(P.nome)}: ${P.lumite} lumite. Più fama, più merce.</p>`+Object.keys(T).map(t=>{const l=SQ.negozio(s).filter(id=>OGGETTI[id].tipo===t);return l.length?`<details class="box" data-k="neg-${t}" ${APP.aperti.has('neg-'+t)?'open':''}><summary>${T[t]} (${l.length})</summary>${l.map(id=>oggetto(id,btn({type:'compra',pid:P.id,item:id},`Compra · ${SQ.prezzo(id)} lumite`,'',P.lumite<SQ.prezzo(id)))).join('')}</details>`:''}).join('');
 }
 return h;
}
function entraBox(){
 const s=S(),liberi=Object.values(APP.miei).filter(p=>!s.membri.includes(p.id)&&p.stato!=='morto');
 if(mioAlTavolo())return '';
 if(!liberi.length)return `<div class="box turnbox"><h3>Unisciti alla compagnia</h3><p class="sm">Prima crea il tuo esploratore.</p><button class="pri full" data-u="tab:scheda">Crea esploratore</button></div>`;
 return `<div class="box turnbox"><h3>Unisciti alla compagnia</h3><div class="pick">${liberi.map(p=>`<button data-u="unisci:${esc(p.id)}">${ART.ritratto(p.razza,p.gilda)}<b>${esc(p.nome)}</b><span class="xs mut">liv ${lv(p)} · ${esc(GILDE[p.gilda].n)}</span></button>`).join('')}</div></div>`;
}
function vMappa(){
 const s=S();
 let h=`<div class="row sp" style="margin-bottom:8px"><h2 style="margin:0">${esc(STRATI[s.strato].n)}</h2><span class="pill">Strato ${s.strato+1}</span></div>`;
 if(s.accampati)h+=`<div class="box" style="border-color:var(--oro)"><b>Siete accampati.</b> <span class="sm mut">Riprendete scegliendo la prossima stanza.</span></div>`;
 h+=entraBox()+tabellone();
 if(master())h+=`<div class="row mt">${btn({type:'risali'},'Risali a Orlo')}${s.accampati?'':btn({type:'accampa'},'Accampatevi<small> · fine serata, +1 Eco a tutti</small>')}</div>`;
 h+=`<div class="sec">Compagnia</div>`+party();
 return h;
}
function vStanza(){
 const s=S(),st=s.stanza,capo=SQ.capo(s),decido=master()||capo?.owner===DEV,n=s.mappa.nodi[s.mappa.pos];
 let h=`<div class="row sp" style="margin-bottom:8px"><h2 style="margin:0">${esc(STRATI[s.strato].n)}</h2><span class="pill oro">${esc(SQ_DATA.STANZE[st.tipo].n)}</span></div>`;
 const card=(tit,sub,art)=>`<div class="carta" style="max-width:300px;margin:0 auto 12px"><div class="art" style="aspect-ratio:16/10">${art}</div><div class="nm" style="font-size:17px">${esc(tit)}</div><p class="sm" style="margin:0 12px 12px;text-align:center;color:#cfe0d8">${esc(sub)}</p></div>`;
 const ev=st.tipo==='evento'&&EVENTI.find(e=>e.id===st.evento);
 if(ev){h+=card(ev.n,ev.t,ART.strato(s.strato));
  if(!st.risolta)h+=`<div class="box turnbox"><h3>${decido?'Scegli tu':'Decide '+esc(capo?.nome||'il master')}</h3><p class="xs mut">La prova la fa il capo-cordata, ${esc(capo?.nome||'')}.</p><div class="mosse">${ev.o.map((o,i)=>`<button ${decido?`data-a='${JSON.stringify({type:'scelta',idx:i})}'`:'disabled'}>${esc(o.n)}<small>${o.stat?`prova ${o.stat} ${o.cd}+`:'nessuna prova'}</small></button>`).join('')}</div>${master()?`<button class="ghost full mt" data-a='{"type":"m.ripesca"}'>Cambia carta (master)</button>`:''}</div>`;
  else h+=`<div class="box"><b>${esc(st.esito?.scelta)}</b> · ${st.esito?.ok?'<span class="pill">riuscito</span>':'<span class="pill red">fallito</span>'}<p>${esc(st.esito?.r||'')}</p><p class="sm mut">${esc(st.esito?.res||'')}</p></div>`}
 if(st.tipo==='reperto')h+=card(OGGETTI[st.oggetto]?.n||'Reperto','Il capo-cordata lo mette nello zaino. La lumite è divisa fra tutti.',ART.oggetto(st.oggetto));
 if(st.tipo==='trappola'){const tr=TRAPPOLE.find(t=>t.id===st.trappola);h+=card(tr.n,tr.t,ART.strato(s.strato));h+=`<div class="box">${(st.esiti||[]).map(e=>`<div class="row sp sm"><b>${esc(e.chi)}</b><span>${e.n}→${e.tot} · ${e.ok?'<span class="pill">evitata</span>':`<span class="pill red">−${e.dn} vita${e.eco?' +'+e.eco+' Eco':''}</span>`}</span></div>`).join('')}</div>`}
 if(st.tipo==='riposo'){h+=card('Riposo','Un anfratto asciutto, lontano dai rumori.',ART.strato(s.strato));if(!st.risolta)h+=`<div class="box turnbox"><h3>${decido?'Cosa fate?':'Decide '+esc(capo?.nome)}</h3><div class="mosse"><button ${decido?`data-a='{"type":"scelta","idx":0}'`:'disabled'}>Dormite<small>+40% vita a tutti</small></button><button ${decido?`data-a='{"type":"scelta","idx":1}'`:'disabled'}>Meditate<small>−2 Eco a tutti</small></button></div></div>`}
 if(st.tipo==='mercante'){h+=card('Mercante errante','Non parla. Indica la merce e alza le dita.',ART.strato(s.strato));const P=pgAttivo(),al=P&&s.pgs[P.id];h+=(st.merce||[]).map(id=>oggetto(id,al?btn({type:'compra',pid:al.id,item:id},`Compra · ${SQ.prezzo(id,true)}`,'',al.lumite<SQ.prezzo(id,true)):'')).join('')}
 if(st.tipo==='missione'){const m=MISSIONI.find(x=>x.id===st.missione);if(m){h+=card(m.n,m.t,ART.oggetto(m.ogg));if(!st.risolta)h+=`<div class="box turnbox"><h3>Prova della missione</h3><p class="sm">${esc(capo?.nome)} tenta: ${m.stat} ${m.cd}+. Se fallisce perde vita e prende Eco, ma potete riprovare.</p><button class="pri full" ${decido?`data-a='{"type":"scelta","idx":0}'`:'disabled'}>Tenta la prova</button></div>`}}
 if((n.tipo==='fondo'||n.tipo==='elite'||n.tipo==='mostro')&&st.risolta)h+=card('Vittoria','La stanza è vostra. Per ora.',ART.strato(s.strato));
 if(st.risolta&&master()){
  if(n.tipo==='fondo')h+=`<div class="box turnbox"><h3>Il guardiano è caduto</h3><div class="mosse">${btn({type:'oltre'},`Scendi più giù<small>${STRATI[s.strato+1]?esc(STRATI[s.strato+1].n):'questo è il fondo'}</small>`,'pri',!STRATI[s.strato+1])}${btn({type:'risali'},'Risali a Orlo<small>con il bottino</small>')}</div></div>`;
  else h+=`<div class="row">${btn({type:'continua'},'Torna al tabellone','pri')}</div>`;
 }
 if(master()&&!st.risolta)h+=`<div class="row mt">${btn({type:'risali'},'Risali a Orlo')}</div>`;
 if(st.risolta&&n.tipo!=='fondo')h+=`<div class="sec">Prossima stanza</div>`+tabellone();
 h+=`<div class="sec">Compagnia</div>`+party();
 return h;
}
function vCombattimento(){
 const s=S(),C=s.combat,tid=SQ.diTurno(s),tp=s.pgs[tid];const vivi=C.nemici.filter(n=>n.hp>0);
 if(!vivi.find(n=>n.uid===APP.target))APP.target=vivi[0]?.uid;
 const mio=tp&&(tp.owner===DEV||master());
 let h=entraBox()+`<div class="row sp" style="margin-bottom:8px"><h2 style="margin:0">Combattimento</h2><span class="pill red">Round ${C.round}</span></div>`;
 h+=`<div class="carte nemici">${C.nemici.map(n=>cartaMostro(n,n.uid===APP.target&&mio)).join('')}</div>`;
 if(mio){const ab=SQ.abilita(tp),cons=tp.zaino.filter(i=>OGGETTI[i]?.tipo==='consumo'),arma=OGGETTI[tp.arma];
  h+=`<div class="box turnbox mt"><div class="row sp"><h3 style="margin:0">${tp.owner===DEV?'Il tuo turno':'Turno di '+esc(tp.nome)+' (agisci tu, master)'}</h3><span class="xs mut">bersaglio: tocca una carta</span></div>
  <div class="mosse mt">${btn({type:'mossa',pid:tid,m:'attacca',target:APP.target},`Attacca<small>${esc(arma?.n||'a mani nude')} · ${SQ.fmt(arma?.danno||[1,4])}</small>`,'pri')}
  ${ab.map((a,i)=>btn({type:'mossa',pid:tid,m:'abil',ab:i,target:APP.target},`${esc(a.n)}<small>${esc(a.t)} · ${a.eco} Eco</small>`,'',tp.eco+a.eco>=10)).join('')}
  ${btn({type:'mossa',pid:tid,m:'difendi'},'Difenditi<small>+4 difesa questo round</small>')}
  ${btn({type:'mossa',pid:tid,m:'resisti'},"Resisti all'Eco<small>Mente 12+: −2 Eco</small>")}
  ${btn({type:'mossa',pid:tid,m:'fuggi'},`Fuggi<small>${C.origine==='fondo'?'non dal guardiano':'Agilità '+STRATI[s.strato].fuga+'+'}</small>`,'dang',C.origine==='fondo')}</div>
  ${cons.length?`<div class="sec">Oggetti</div><div class="mosse">${cons.map(i=>btn({type:'mossa',pid:tid,m:'usa',item:i},`${esc(OGGETTI[i].n)}<small>${esc(OGGETTI[i].t)}</small>`)).join('')}</div>`:''}</div>`;}
 else h+=`<p class="mut mt">Turno di <b>${esc(tp?.nome||'—')}</b>. Poi attaccano i mostri.</p>`;
 if(master())h+=`<details class="box"><summary>Regia del master</summary><div class="row">${btn({type:'m.salta'},'Salta il turno')}${btn({type:'m.ferisci',uid:APP.target,v:5},'−5 al bersaglio')}${btn({type:'m.ripesca'},'Cambia carta')}</div><label for="madd">Aggiungi un mostro</label><div class="row"><select id="madd" style="flex:1">${Object.entries(MOSTRI).map(([k,m])=>`<option value="${k}">${esc(m.n)} (strato ${m.s+1})</option>`).join('')}</select><button data-u="madd">Aggiungi</button></div></details>`;
 h+=`<div class="sec">Compagnia</div>`+party();
 h+=`<div class="sec">Ultime mosse</div><ul class="log">${s.log.slice(0,6).map(li).join('')}</ul>`;
 return h;
}
const li=l=>`<li class="${esc(l.tipo)}"><time>${new Date(l.t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})}</time>${l.chi?`<b>${esc(l.chi)}</b> `:''}${esc(l.txt)}</li>`;
function vGioco(){
 if(APP.mode==='home')return vHome();
 const s=S();if(!s)return `<div class="box"><h2>Tavolo ${esc(APP.code)}</h2><p>In attesa del master…</p><p class="sm mut">Se non si collega: controlla il codice, e che il master abbia il gioco aperto con lo schermo acceso. Meglio tutti sullo stesso Wi‑Fi.</p><button class="full" data-u="esci">Annulla</button></div>`;
 return s.fase==='citta'?vCitta():s.fase==='mappa'?vMappa():s.fase==='combattimento'?vCombattimento():vStanza();
}

/* ---------- scheda personaggio ---------- */
function vScheda(){
 const s=S(),lista=Object.values(APP.miei);let h='';
 const p0=pgAttivo(),p=p0&&(s?.pgs[p0.id]||p0);
 if(p){const al=s&&s.membri.includes(p.id),citta=!s||s.fase==='citta',xpN=(lv(p))*100;
  h+=`<div class="box"><div class="row" style="flex-wrap:nowrap;align-items:flex-start">${ART.ritratto(p.razza,p.gilda).replace('<svg','<svg style="width:110px;height:110px;border-radius:14px;flex:none"')}<div style="flex:1"><h2 style="margin:0">${esc(p.nome)}</h2><p class="sm mut" style="margin:2px 0">${esc(RAZZE[p.razza].n)} · ${esc(GILDE[p.gilda].n)}</p><p class="sm" style="margin:0">Livello <b>${lv(p)}</b> · ${p.xp}/${lv(p)<10?xpN:'—'} XP · <b>${p.lumite}</b> lumite</p>${p.stato==='morto'?'<span class="pill eco">Smarrito per sempre</span>':''}</div></div>
  <div class="bars mt" style="display:grid;gap:4px"><div class="row sp xs"><span>Vita ${p.hp}/${hm(p)}</span><span>Eco ${p.eco}/10 · ${SQ.eco(p.eco)[0]}${p.cicatrice?` · cicatrice ${p.cicatrice}`:''}</span></div><div class="bar"><i style="width:${p.hp/hm(p)*100}%"></i></div>${pips(p)}</div>
  <div class="stats mt"><div><b>${SQ.stat(p,'FOR')}</b><span>Forza</span></div><div><b>${SQ.stat(p,'AGI')}</b><span>Agilità</span></div><div><b>${SQ.stat(p,'MEN')}</b><span>Mente</span></div></div>
  <div class="stats mt" style="grid-template-columns:1fr 1fr"><div><b>${SQ.dif(p)}</b><span>Difesa</span></div><div><b>${SQ.fmt(OGGETTI[p.arma]?.danno||[1,4])}</b><span>Danno</span></div></div></div>`;
  if(al&&!s.combat)h+=`<button class="ghost full" data-u="lascia:${esc(p.id)}">Lascia la compagnia</button>`;
  h+=`<div class="sec">Equipaggiamento</div>${oggetto(p.arma)}${oggetto(p.armatura)}`;
  h+=`<div class="sec">Zaino (${p.zaino.length})</div>`+(p.zaino.map(id=>{const o=OGGETTI[id],a=[];if(al&&['arma','armatura'].includes(o.tipo)&&!s.combat)a.push(btn({type:'equip',pid:p.id,item:id},'Equipaggia'));if(al&&o.tipo==='consumo'&&!o.combat&&!s.combat)a.push(btn({type:'usa',pid:p.id,item:id},'Usa'));if(al&&citta&&o.prezzo)a.push(btn({type:'vendi',pid:p.id,item:id},`Vendi · ${Math.floor(o.prezzo/2)}`));return oggetto(id,a.join(''))}).join('')||'<p class="mut sm">Vuoto.</p>');
  h+=`<div class="sec">Abilità di gilda</div>`+GILDE[p.gilda].ab.map(a=>`<div class="abil ${a.lv>lv(p)?'lock':''}"><b>${esc(a.n)}</b> <span class="xs mut">liv ${a.lv} · ${a.eco} Eco</span><div class="sm">${esc(a.t)}</div></div>`).join('');
 }
 if(lista.length>1)h+=`<div class="sec">I tuoi esploratori</div><div class="pick">${lista.map(x=>`<button data-u="usa:${esc(x.id)}" aria-pressed="${x.id===p?.id}">${ART.ritratto(x.razza,x.gilda)}<b>${esc(x.nome)}</b><span class="xs mut">liv ${lv(x)}${x.stato==='morto'?' · Smarrito':''}</span></button>`).join('')}</div>`;
 const N=APP.nuovo;
 h+=`<details class="box" ${lista.length?'':'open'}><summary><h2 style="margin:0">Nuovo esploratore</h2></summary>
 <label for="pn">Nome</label><input id="pn" maxlength="30" placeholder="Iseo Mezzacorda" autocomplete="off" style="font-size:20px">
 <div class="sec">Razza</div><div class="pick">${Object.entries(RAZZE).map(([k,r])=>`<button data-u="razza:${k}" aria-pressed="${N.razza===k}">${ART.ritratto(k,N.gilda)}<b>${esc(r.n)}</b><span class="xs mut">FOR ${r.FOR} AGI ${r.AGI} MEN ${r.MEN}</span></button>`).join('')}</div><p class="sm">${esc(RAZZE[N.razza].t)}</p>
 <div class="sec">Gilda</div><div class="pick">${Object.entries(GILDE).map(([k,g])=>`<button data-u="gilda:${k}" aria-pressed="${N.gilda===k}">${ART.emblema(k)}<b>${esc(g.n)}</b></button>`).join('')}</div>
 <p class="sm">${esc(GILDE[N.gilda].t)} <b>Prima abilità:</b> ${esc(GILDE[N.gilda].ab[0].n)}: ${esc(GILDE[N.gilda].ab[0].t)}</p><p class="xs mut">Parte con: ${GILDE[N.gilda].kit.map(i=>esc(OGGETTI[i].n)).join(', ')} e 20 lumite.</p>
 <button class="pri full" data-u="crea">Crea esploratore</button></details>`;
 return h;
}
function vDiario(){const s=S();return `<h2>Diario</h2>${s?`<ul class="log">${s.log.map(li).join('')}</ul>`:'<p class="mut">Il diario si riempie durante la partita.</p>'}`}
function vMondo(){
 const F=S()?.fatte||{};
 return `<div class="banner">${ART.strato(5)}<div class="tx"><h1>Il mondo</h1><p>Trecento anni fa la terra si è aperta al centro del Regno di Vael.</p></div></div>
 <div class="box"><p>Lo chiamano <b>lo Squarcio</b>: nessuno ne ha mai visto il fondo. Dalle sue pareti si estrae la <b>lumite</b>, un cristallo che arde senza fuoco e che ha reso ricca <b>Orlo</b>, la città costruita a sbalzo sul bordo. Ma chi scende porta su qualcosa: <b>l'Eco</b>. Sussurri, visioni, ricordi che non sono tuoi. Le gilde addestrano esploratori per sopravvivere, e si contendono quello che trovano.</p></div>
 <div class="sec">Come si gioca</div><div class="box sm">
 <p><b>Una serata = una spedizione.</b> In città vi preparate (negozio, tempio, missione). Il master vi fa scendere: ogni strato è un tabellone di stanze. Scegliete la strada a voce, il master sposta la pedina, e si gira la carta della stanza.</p>
 <p><b>Combattimento.</b> A turno ognuno sceglie una mossa sul suo telefono e il dado lo tira il telefono del master. Poi i mostri attaccano da soli. Attacco: d20 + caratteristica dell'arma contro la difesa del mostro. 20 è critico (danni doppi).</p>
 <p><b>Eco.</b> 0–3 Lucido · 4–6 Sussurri (−1 Mente) · 7–9 Visioni (−2 Mente) · <b>10 = morte vera</b>: il personaggio diventa una carta mostro «Smarrito». Si prende scendendo, dalle abilità, da alcuni mostri, trappole ed eventi. Si toglie con «Resisti all'Eco», il riposo, l'incenso e il tempio.</p>
 <p><b>Vita a 0.</b> Sei a terra: un alleato può rialzarti. Se lo scontro finisce e sei ancora a terra, l'Ordine della Corda ti riporta in città: perdi lo zaino e guadagni una cicatrice d'Eco (il minimo sotto cui l'Eco non scende).</p>
 <p><b>Fine serata.</b> Risalite con il bottino, oppure accampatevi: la prossima volta si riparte dalla stessa stanza. Tutto è salvato sul telefono del master.</p>
 <p><b>Capo-cordata.</b> Cambia a ogni stanza: decide gli eventi e fa le prove delle missioni.</p></div>
 <div class="sec">Missioni (${Object.keys(F).length}/${MISSIONI.length})</div>${MISSIONI.map(m=>`<div class="box sm" style="border-left:4px solid ${F[m.id]?'var(--lum)':m.req.every(r=>F[r])?'var(--eco)':'var(--line)'}"><b>${esc(m.n)}</b> · strato ${m.s+1} ${F[m.id]?`<span class="pill">fatta da ${esc(F[m.id].chi)}</span>`:''}<div>${esc(m.t)}</div><div class="xs mut">${m.tipo==='elite'?'Sconfiggi il guardiano':'Prova '+m.stat+' '+m.cd+'+'} · ottieni ${esc(OGGETTI[m.ogg].n)}${m.req.length?' · richiede '+m.req.map(r=>esc(OGGETTI[MISSIONI.find(x=>x.id===r).ogg].n)).join(' + '):''}</div></div>`).join('')}
 <div class="sec">Gli strati</div>${STRATI.map((x,i)=>`<div class="box" style="padding:0;overflow:hidden"><div class="banner" style="margin:0;border:0;border-radius:0;aspect-ratio:16/6">${ART.strato(i)}<div class="tx"><h3 style="margin:0">${i+1}. ${esc(x.n)}</h3><p>${esc(x.p)} · Eco +${x.eco}</p></div></div><p class="sm" style="margin:10px 14px">${esc(x.t)}</p></div>`).join('')}
 <div class="sec">Bestiario</div><div class="carte">${Object.entries(MOSTRI).map(([k,m])=>`<div class="carta">${m.elite?'<span class="tag">Guardiano</span>':''}<div class="art">${ART.mostro(k)}</div><div class="nm">${esc(m.n)}</div><div class="st"><span>♥ ${m.vita}</span><span>⚔ +${m.atk}</span><span>⛨ ${m.dif}</span></div></div>`).join('')}</div>`;
}
function vMaster(){
 const s=S(),link=location.origin+location.pathname+'?t='+APP.code+(NET.LOCALE?'&locale':'');
 let qr='';try{const q=qrcode(0,'M');q.addData(link);q.make();qr=q.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){}
 return `<div class="box"><h2>Fai entrare i giocatori</h2><div class="code">${esc(APP.code)}</div><div class="qr mt">${qr}</div><p class="xs mut" style="text-align:center;overflow-wrap:anywhere">${esc(link)}</p><button class="full" data-u="copialink">Copia il link</button><p class="xs mut">${NET.collegati} telefoni collegati.</p></div>
 <div class="box"><h3>Tiri liberi</h3><div class="row">${[4,6,8,10,12,20,100].map(f=>btn({type:'m.dado',f},'d'+f)).join('')}</div>
 <label for="mev">Scrivi nel diario (lo vedono tutti)</label><div class="row"><input id="mev" maxlength="200" style="flex:1" placeholder="Dal buio emerge un Corista vuoto"><button data-u="mev">Scrivi</button></div></div>
 <div class="box"><h3>Salvataggio</h3><p class="sm mut">La partita si salva da sola su questo telefono. Per spostarla su un altro telefono copia il salvataggio e incollalo là.</p><div class="row"><button data-u="copiasave">Copia salvataggio</button><button class="dang" data-u="chiudi">Chiudi il tavolo</button></div></div>`;
}

/* ---------- render ---------- */
const ICO={gioco:'<path d="M4 20 L12 4 L20 20Z M9 14 h6" stroke="currentColor" stroke-width="2" fill="none"/>',scheda:'<circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2" fill="none"/><path d="M4 21 Q12 12 20 21" stroke="currentColor" stroke-width="2" fill="none"/>',diario:'<path d="M5 3 h11 l3 3 v15 H5Z M8 9 h8 M8 13 h8 M8 17 h5" stroke="currentColor" stroke-width="2" fill="none"/>',mondo:'<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 3 v18 M3 12 h18" stroke="currentColor" stroke-width="1.5"/>',master:'<path d="M12 2 l3 7 h7 l-6 4 l2 8 l-6 -5 l-6 5 l2 -8 l-6 -4 h7Z" stroke="currentColor" stroke-width="2" fill="none"/>'};
function render(){
 const keep={};['pn','jc','tn','imp','mev'].forEach(k=>{const e=$('#'+k);if(e)keep[k]=e.value});const act=document.activeElement?.id;
 const tabs=['gioco','scheda','diario','mondo'].concat(master()?['master']:[]);if(!tabs.includes(APP.tab))APP.tab='gioco';
 const mioT=S()&&SQ.diTurno(S())&&S().pgs[SQ.diTurno(S())]?.owner===DEV;
 $('#tabs').innerHTML=tabs.map(t=>`<button data-u="tab:${t}" ${APP.tab===t?'aria-current="page"':''}><svg viewBox="0 0 24 24">${ICO[t]}</svg>${{gioco:'Gioco',scheda:'Scheda',diario:'Diario',mondo:'Mondo',master:'Master'}[t]}${t==='gioco'&&mioT&&APP.tab!=='gioco'?'<span class="dot"></span>':''}</button>`).join('');
 $('#app').innerHTML=APP.tab==='gioco'?vGioco():APP.tab==='scheda'?vScheda():APP.tab==='diario'?vDiario():APP.tab==='mondo'?vMondo():vMaster();
 for(const k in keep){const e=$('#'+k);if(e&&keep[k])e.value=keep[k]}if(act&&$('#'+act)&&['pn','jc','tn','imp','mev'].includes(act))$('#'+act).focus({preventScroll:true});
 mostraFlash();avvisaTurno();
}
/* carte girate e dadi a tutto schermo, su tutti i telefoni */
let ovT;
function mostraFlash(){
 const f=S()?.flash;if(!f||f.t===APP.flashVisto)return;const primo=!APP.flashVisto;APP.flashVisto=f.t;if(primo&&Date.now()-f.t>8000)return;
 const ov=$('#ov');let h='';
 if(f.k==='dado'){h=`<div style="text-align:center"><div class="dd">${ART.d20(f.d)}</div><div class="es ${f.ok?'ok':'ko'}">${esc(f.esito)}</div><p><b>${esc(f.chi)}</b> · ${esc(f.az)} · totale ${f.tot}</p></div>`;SFX.dado();setTimeout(()=>f.ok?SFX.colpo():null,700)}
 else if(f.k==='carta'||f.k==='missione'){const art=f.img?.mostro?ART.mostro(f.img.mostro):f.img?.oggetto?ART.oggetto(f.img.oggetto):ART.strato(S().strato);
  h=`<div class="fl"><div class="carta"><div class="art">${art}</div><div class="nm" style="font-size:19px">${esc(f.tit)}</div><p class="sm" style="margin:0 12px 14px;color:#cfe0d8">${esc(f.sub)}</p></div></div>`;SFX.carta();if(f.k==='missione')SFX.vittoria()}
 else if(f.k==='strato'){h=`<div class="fl" style="width:min(420px,92vw)"><div class="banner">${ART.strato(f.img.strato)}<div class="tx"><h1>${esc(f.tit)}</h1><p>${esc(f.sub)}</p></div></div></div>`;SFX.strato()}
 else{h=`<div style="text-align:center"><div class="big">${esc(f.tit)}</div><p>${esc(f.sub)}</p></div>`;({vittoria:SFX.vittoria,sconfitta:SFX.sconfitta,morte:SFX.eco,citta:SFX.carta}[f.k]||SFX.carta)()}
 ov.innerHTML=h+`<p class="xs mut" style="position:absolute;bottom:calc(24px + env(safe-area-inset-bottom));left:0;right:0;text-align:center">Tocca per chiudere</p>`;ov.classList.add('on');clearTimeout(ovT);ovT=setTimeout(()=>ov.classList.remove('on'),f.k==='dado'?2300:3200);
}
function avvisaTurno(){const s=S();if(!s?.combat)return;const t=SQ.diTurno(s),k=t+':'+s.combat.round+':'+s.combat.idx;if(s.pgs[t]?.owner===DEV&&APP.turnoVisto!==k){APP.turnoVisto=k;SFX.turno();try{navigator.vibrate?.([80,60,80])}catch(e){}}}

/* ---------- eventi ---------- */
$('#ov').addEventListener('click',()=>$('#ov').classList.remove('on'));
$('#audio').addEventListener('click',e=>{SFX.on=!SFX.on;e.target.textContent=SFX.on?'Suono sì':'Suono no';e.target.setAttribute('aria-pressed',SFX.on)});
$('#audio').textContent=SFX.on?'Suono sì':'Suono no';
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-a]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
document.addEventListener('click',e=>{
 SFX.sblocca();
 const t=e.target.closest('[data-t]');if(t&&!e.target.closest('[data-a]')){APP.target=t.dataset.t;return render()}
 const a=e.target.closest('[data-a]');if(a){if(a.disabled)return;const x=JSON.parse(a.dataset.a);if(x.type==='m.ferisci'&&!x.uid)return;return manda(x)}
 const u=e.target.closest('[data-u]');if(!u)return;const [k,v]=u.dataset.u.split(':');
 switch(k){
  case 'tab':APP.tab=v;scrollTo(0,0);return render();
  case 'entra':{const c=($('#jc').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<4){toast('Il codice ha 4 caratteri');return $('#jc').focus()}return entraTavolo(c)}
  case 'nuova':{if(LS.get('sq_host')&&u.textContent!=='Sicuro? Tocca di nuovo'){u.textContent='Sicuro? Tocca di nuovo';return}APP.S=SQ.nuovaCampagna(($('#tn').value||'').trim()||'Campagna senza nome');LS.set('sq_host',APP.S);APP.tab='master';return apriTavolo(Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join(''))}
  case 'riapri':APP.S=LS.get('sq_host');return apriTavolo(LS.get('sq_hostcode')||Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join(''));
  case 'importa':{try{const x=JSON.parse($('#imp').value);if(x?.v!==2||!x.pgs||!Array.isArray(x.log))throw 0;APP.S=x;LS.set('sq_host',x);apriTavolo(Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join(''))}catch(z){toast('Salvataggio non valido')}return}
  case 'esci':return esci();
  case 'chiudi':if(u.textContent!=='Sicuro? Tocca di nuovo'){u.textContent='Sicuro? Tocca di nuovo';return}return esci();
  case 'lascia':return manda({type:'lascia',pid:v});
  case 'unisci':{const p=APP.miei[v];if(p){APP.mio=v;LS.set('sq_mio',v);manda({type:'unisci',pg:p})}return}
  case 'usa':APP.mio=v;LS.set('sq_mio',v);return render();
  case 'razza':APP.nuovo.razza=v;return render();
  case 'gilda':APP.nuovo.gilda=v;return render();
  case 'crea':{const nome=($('#pn').value||'').trim();if(!nome){toast('Scrivi un nome');return $('#pn').focus()}const p=SQ.nuovoPg({id:rid(10),owner:DEV,nome,razza:APP.nuovo.razza,gilda:APP.nuovo.gilda});APP.miei[p.id]=p;APP.mio=p.id;LS.set('sq_mio',p.id);salvaMiei();$('#pn').value='';toast(`${nome} è pronto`);if(S()){APP.tab='gioco'}return render()}
  case 'madd':return manda({type:'m.nemico',id:$('#madd').value});
  case 'mev':{const x=$('#mev').value;$('#mev').value='';return manda({type:'m.log',txt:x})}
  case 'copialink':case 'copiasave':{const txt=k==='copialink'?location.origin+location.pathname+'?t='+APP.code:JSON.stringify(S());navigator.clipboard?.writeText(txt).then(()=>toast('Copiato'),()=>toast('Copia non riuscita: tieni premuto per selezionare'));return}
 }
});
document.addEventListener('submit',e=>e.preventDefault());
document.addEventListener('toggle',e=>{const k=e.target.dataset?.k;if(k)e.target.open?APP.aperti.add(k):APP.aperti.delete(k)},true);

/* ---------- avvio ---------- */
render();
const t=(Q.get('t')||'').toUpperCase();
if(LS.get('sq_join')&&(!t||t===LS.get('sq_join')))entraTavolo(LS.get('sq_join'));
else if(!t&&LS.get('sq_hostcode')&&LS.get('sq_host')?.v===2){APP.S=LS.get('sq_host');apriTavolo(LS.get('sq_hostcode'))}
}
