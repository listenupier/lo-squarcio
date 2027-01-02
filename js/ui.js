/* Baratro — il tavolo da gioco. Nessun master: carte da votare, dadi, pedine. */
{
const {RAZZE,GILDE,RAZZA_ALIAS,GILDA_ALIAS,STRATI,MOSTRI,OGGETTI,TRAPPOLE,RARITA,SEDE}=SQ_DATA;
const ART=SQ_ART,SFX=SQ_SFX,NET=SQ_NET,C=SQ_C,INK=window.SQ_INK,VIS=window.SQ_VIS||{},IC=window.SQ_ICO||{};
const D5=window.SQ_DND5E,R5=window.SQ_RULES5E,MAP=window.SQ_MAPGEN,B3D=window.SQ_BOARD3D,AIGM=window.SQ_AIGM,TUT=window.SQ_TUTORIAL;
const S5D=window.SQ_SCONTRO5E_DEMO;
const L5=window.SQ_LIVE5E;
const AIUTI=window.SQ_AIUTI5E;
const AIPOL=window.SQ_AIPOLICY,AISCH=window.SQ_AISCHEMA,AIPRV=window.SQ_AIPROV;
const $=s=>document.querySelector(s);
const V2=!!window.SQ_CAMPAGNA_V2,PGN=V2?'personaggio':'condannato'; /* campagna v2: niente Taglio né condannati */ /* v2: il tempio di Aldrenn si chiama santuario */
const santuario=t=>V2?String(t).replace(/Tempio/g,'Santuario').replace(/tempio/g,'santuario'):t;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Q=new URLSearchParams(location.search),SL=(window.SQ_CAMPAGNA_V2?'v2_':'')+(Q.get('slot')||'').replace(/\W/g,'');
const LS={get(k,f=null){try{const v=localStorage.getItem(SL+k);return v==null?f:JSON.parse(v)}catch(e){return f}},set(k,v){try{localStorage.setItem(SL+k,JSON.stringify(v));return true}catch(e){return false}},del(k){try{localStorage.removeItem(SL+k)}catch(e){}}};
const rid=n=>Array.from({length:n},()=>'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*32)]).join('');
const codice=()=>Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
const DEV=LS.get('sq_dev')||(()=>{const v=rid(12);LS.set('sq_dev',v);return v})();
const APP={mode:'home',code:null,S:null,miei:LS.get('sq_miei',{}),mio:LS.get('sq_mio'),tab:'gioco',target:null,su:null,flashVisto:0,hpPrima:{},pgPrima:{},logVisto:0,meeple:null,negozio:'consumo',ogg:null,aperti:new Set(),tutorial:null,aiTab:'azione',aiPng:null,aiLoading:false,aiRisposta:null,nuovo:{background:'archivista',razza:'calatini',gilda:'cavatore',genere:'m',classe:'guerriero',dono:'dono_dado',semePaura:'buio_assoluto'}};
const is5e=p=>!!(p&&(p.v5e||p.stats)&&p.stats);
/* etichetta della prova di una scelta: con un gruppo tutto 5e il nome dell'abilità (Percezione, Atletica...), altrimenti la vecchia caratteristica */
const nomeProva=(pr,t,sc,m)=>{const B=window.SQ_BRIDGE5E,A=window.SQ_DND5E?.ABILITA;if(B&&A&&m.length&&m.every(is5e)){const k=B.mappaProvaLegacy(pr,[t,sc&&sc.testo].filter(Boolean).join(' '));if(k.abilita&&A[k.abilita])return esc(A[k.abilita].nome)}return STAT[pr.stat]};
const descrConsumo5e=o=>String(descrOgg(o)).replace(/Toglie (\d+) Eco/g,(_,n)=>`+${3*n} Eco`);
/* Negozio per gli eroi 5e (js/negozio.js): si apre dalla schermata di campo e città */
const NG=window.SQ_NEGOZIO;
const datiNegozio=(p,s,campo)=>({p,S:s,campo:!!campo,tab:APP.negozioTab||'arma',scelta:APP.negozioK,SQ,OGGETTI,speciali:C.specialiInVendita?.(s)||[]});
const alCampo=s=>C.cap(s,s.c.cap)?.sosta==='campo';
function vNegozio(p,s){const campo=alCampo(s),st=campo?C.cap(s,s.c.cap-1)?.strato??0:null,f=st==null?'sfondo_citta':'sfondo_'+String(st+1).padStart(2,'0');return NG.vista({...datiNegozio(p,s,campo),fondo:IMG?.url?new URL(IMG.url(f),document.baseURI).href:''})}
/* Regole in breve per la campagna v2 (lobby) */
const comeSiGiocaV2=()=>`<p><b>Il Master.</b> La storia la racconta il gioco; se chi ospita mette la chiave di Gemini, un Master IA la arricchisce. A ogni scena un giocatore la legge ad alta voce, poi ognuno vota una scelta. Vince la maggioranza; 45 secondi dopo il primo voto si decide comunque.</p>
 <p><b>Prove.</b> Tra chi ha votato tira il più bravo nell'abilità che serve (Percezione, Atletica, Persuasione…): d20 più caratteristica e competenza, contro la difficoltà scritta sulla scelta. Un 20 riesce sempre, un 1 fallisce sempre.</p>
 <p><b>Combattimento.</b> Al tuo turno tocca una casella chiara per muoverti e un nemico per attaccare; le altre azioni sono in basso. Il tuo dado lo lanci tu, anche scuotendo il telefono. I mostri agiscono da soli.</p>
 <p><b>Sangue e Vita, Paura ed Eco.</b> Un colpo ti toglie Sangue e la Vita scende. Una paura ti toglie Eco: è quanto resta di te. Riti e scelte pesanti fanno lo stesso. Sotto metà compare uno <b>Stigma</b>, un segno sul corpo che non va più via. Sotto 20 arriva una follia che pesa sulle prove mentali. Sotto il 30% <b>vedi cose che gli altri non vedono</b>: a volte dicono il vero, a volte mentono. L'occhio che le accompagna non è sempre uguale: imparate a guardarlo. A zero la mente si spezza. Si recupera meditando al riposo e al santuario.</p>
 <p><b>Vita a zero.</b> Cadi e tiri contro la morte: tre successi e ti stabilizzi, tre fallimenti e muori. Un alleato può rialzarti. Al santuario di Aldrenn si può riportare indietro chi è morto, pagando dalla cassa comune.</p>
 <p><b>La discesa.</b> Non si risale: tra un capitolo e l'altro ci si accampa nello strato. Ad Aldrenn si torna solo alla fine di ogni atto.</p>`;
/* Scheda PG 5e: Stigmi e follie indefinite sotto l'Eco */
const FOLLIE_NOMI={fobia:'Fobia',allucinazione:'Allucinazione',ossessione:'Ossessione'};
const menteScheda=p=>{const st=(p.stigmi||[]).map(id=>SQ.STIGMI.find(s=>s.id===id)).filter(Boolean),fo=(p.follieIndefinite||[]).map(id=>FOLLIE_NOMI[id]||id);
 if(!st.length&&!fo.length)return '';
 return `<p class="xs" style="margin:6px 0 0;color:var(--mut)">${st.map(s=>`<b>Stigma:</b> ${esc(s.nome)}. ${esc(s.desc)}`).join(' ')}${fo.length?` <b>Follia:</b> ${fo.map(esc).join(', ')} (−2 alle prove mentali).`:''}</p>`};
const fmtMod=v=>{const m=R5?R5.mod(v):Math.floor((v-10)/2);return(m>=0?'+':'')+m};
const getGeminiKey=()=>{try{return localStorage.getItem('sq_gemini_key')||''}catch(e){return ''}};
const setGeminiKey=k=>{try{if(k)localStorage.setItem('sq_gemini_key',k);else localStorage.removeItem('sq_gemini_key')}catch(e){}};
const getAI=()=>{try{return JSON.parse(localStorage.getItem('sq_ai_cfg')||'{}')}catch(e){return {}}};
const setAI=c=>{try{localStorage.setItem('sq_ai_cfg',JSON.stringify(c||{}))}catch(e){}};
const aiCfg=()=>({provider:'gemini',modello:'',endpoint:'',...getAI()});
(()=>{const m=APP.miei||{};Object.keys(m).forEach(k=>{const x=m[k];if(!x||typeof x!=='object')return;x.razza=RAZZA_ALIAS[x.razza]||x.razza;x.gilda=GILDA_ALIAS[x.gilda]||x.gilda;if(!RAZZE[x.razza])x.razza='calatini';if(!GILDE[x.gilda])x.gilda='cavatore';if(!x.genere)x.genere='m'})})();
const salvaMiei=()=>LS.set('sq_miei',APP.miei);
/* le partite di questo telefono (js/partite.js) e, per chi entra, quelle dell'account (js/conto.js) */
const ARCH=window.SQ_PARTITE.crea(LS);ARCH.raccogli();
let CONTO=null,contoPronto=null;
const HA_CONTO=!!window.SQ_FIREBASE&&!NET.LOCALE;
/* la libreria di Firebase si scarica solo se serve: a chi è già entrato, o a chi tocca «Accedi» */
function accendiConto(){
 return contoPronto=contoPronto||new Promise((si,no)=>{const e=document.createElement('script');e.src='lib/firebase-conto.min.js';e.onload=si;e.onerror=()=>no(new Error('Internet assente o instabile'));document.head.appendChild(e)}).then(async()=>{
  const c=SQ_CONTO.crea({servizio:SQ_FIREBASE_SERVIZIO.apri(SQ_FIREBASE,window.SQ_FIREBASE_PROVA),memoria:LS,archivio:ARCH,segreti:SQ_SEGRETI,dev:DEV,nuovoDev:()=>rid(12),pausa:window.SQ_FIREBASE_PROVA?.pausa,
   riavvia:()=>{const m=APP.mode==='client'&&mio();if(m)LS.set('sq_riprendo',m.id);NET.chiudi();clearInterval(tick);APP.S=null;location.reload()},avvisa:(k,S)=>copiaAParte(S)});
  await c.avvia();CONTO=c;if(APP.mode==='home')render();
 }).catch(e=>{contoPronto=null;throw e});
}
/* due telefoni hanno portato avanti la stessa partita senza internet: nessuna si perde, questa diventa una partita a parte */
function copiaAParte(S){if(S!==APP.S||!host())return;S.idPartita=SQ_PARTITE.nuovoId();S.nome=(S.nome+' (copia)').slice(0,40);delete S.nube;CONTO.controlla(S.idPartita,S.rev).catch(()=>{});cambiato();toast('Questa partita è andata avanti anche altrove: qui resta come copia a parte')}
/* chi ospita guarda se gli altri hanno giocato senza di lui: in quel caso si riparte dalla loro */
async function ultimaCopia(S){
 const id=S.idPartita,rev=S.rev|0,inizio=Date.now();if(!HA_CONTO||!LS.get('sq_dev_di'))return;
 try{await accendiConto();const x=await CONTO.controlla(id,rev);if(!x||APP.S!==S||!host())return;
  if(Date.now()-inizio>20000&&(S.rev|0)>rev+3)return copiaAParte(S);
  SQ_PARTITE.risveglia(x.S,C);APP.S=x.S;cambiato();toast('Gli altri sono andati avanti: riprendi da dove sono arrivati')}catch(e){}
}
async function riprendiPartita(id){
 let v;try{v=await (CONTO||ARCH).apri(id)}catch(e){return toast('Serve internet per aprire questa partita')}
 if(!v||APP.mode!=='home')return v?undefined:toast('Questa partita non si legge più');
 const S=SQ_SEGRETI.riapri(v.S),code=v.code||codice(),apro=()=>{APP.S=S;LS.set('sq_lobby',S);LS.del('sq_ospite');apriLobby(code)};
 if(v.ruolo==='ospita'||NET.LOCALE)return apro();
 /* ero ospite: prima si bussa; se al tavolo non c'è nessuno lo apre questo telefono e gli altri entrano qui */
 LS.set('sq_ospite',{code,S});NET.ultimoErrore=null;entra(code);
 const guarda=setInterval(()=>{if(APP.mode!=='client'||APP.code!==code||APP.S)return clearInterval(guarda);
  if(NET.ultimoErrore==='tavolo'){clearInterval(guarda);NET.chiudi();apro();toast('Non c’era nessuno: il tavolo ora è su questo telefono')}},300);
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')CONTO?.invia()});
/* entrato nell'account? Prima che la libreria sia pronta fa fede il telefono, così «Accedi» non lampeggia */
const entrato=()=>CONTO?!!CONTO.utente:!!LS.get('sq_dev_di');
/* dopo l'accesso: a metà partita quella aperta va subito nell'account, e si continua da dove si era */
function appenaEntrato(){
 render();if(APP.mode==='home')return toast('Sei entrato: le partite si salvano nel tuo account');
 toast('Sei entrato: questa partita è nel tuo account');if(host()&&APP.S){CONTO.salva(APP.S,{code:APP.code,ruolo:'ospita'});ultimaCopia(APP.S)}
}
const S=()=>APP.S;
const host=()=>APP.mode==='host';

/* ---------- disegni e icone ---------- */
/* disegno di riserva delle armi speciali finché manca la loro immagine: per tipo d'arma di partenza */
const ICO_SPECIALI={spada_lunga:'o_spada_lunga',spadone:'o_spada_lunga',spada_corta:'o_pugnale',stocco:'o_spada_lunga',pugnale:'o_pugnale',ascia_bipenne:'o_ascia',ascia_battaglia:'o_ascia',mazza:'o_verga',martello_guerra:'o_verga',bastone:'o_bastone',arco_lungo:'o_arco_corto',balestra_leggera:'o_balestra',lancia:'o_falce',giavellotto:'o_falce',scudo:'o_piastre',armatura_piastre:'o_piastre',cuoio_borchiato:'o_cuoio',veste:'o_abiti_cerati'};
const ico=(k,cls='ic')=>{if(k.startsWith('o_')&&window.SQ_IMG?.ha?.(k))return `<img class="${cls} ico-dip" src="${SQ_IMG.url(k)}" alt="" loading="lazy">`;if(IC[k])return IC[k](cls);if(k.startsWith('o_')){const id=k.slice(2),o=OGGETTI[id],b=o?.base?'o_'+o.base:null;if(b&&IC[b])return IC[b](cls);const sp=o?.tipo==='speciale'&&'o_'+window.SQ_SPECIALI5E?.def(id)?.base;if(sp&&window.SQ_IMG?.ha?.(sp))return `<img class="${cls} ico-dip" src="${SQ_IMG.url(sp)}" alt="" loading="lazy">`;const t=o?.tipo==='speciale'?ICO_SPECIALI[window.SQ_SPECIALI5E?.def(id)?.base]||'o_campanella':{arma:'o_spada_lunga',armatura:'o_cuoio',reliquia:'o_amuleto',consumo:'o_tonico'}[o?.tipo];if(t&&IC[t])return IC[t](cls)}const m=/^(g|a)_([a-z]+)(_\d)?$/.exec(k),f=m&&GILDE[m[2]]?.fam;return f&&IC[m[1]+'_'+f+(m[3]||'')]?IC[m[1]+'_'+f+(m[3]||'')](cls):''};
if(window.SQ_NEGOZIO)window.SQ_NEGOZIO.riserva=ico;
const icoIn=(k,x,y,s,col)=>IC[k]?IC[k]('').replace('<svg ',`<svg x="${x}" y="${y}" width="${s}" height="${s}" style="color:${col}" `):'';
const IMG=window.SQ_IMG;
/* una riga per scegliere la classe senza conoscere D&D */
const RUOLO5={guerriero:'Regge e colpisce, sempre',barbaro:'Furia: tanta vita, tanto danno',ladro:'Colpisce dove fa più male',ranger:'Caccia da lontano',chierico:'Cura e combatte',paladino:'Scudo del gruppo, colpi sacri',mago:'Magie potenti, corpo fragile',stregone:'Poche magie, spinte al limite',warlock:'Un patto, un raggio che non finisce',bardo:'Aiuta tutti, sa un po’ di tutto',druido:'Natura: cura e protegge',monaco:'Veloce, a mani nude',ecomante:'Usa le voci dei caduti, paga con la mente'};
const emblemaOverlay=gilda=>{
 const svg=ART.emblema(gilda,'em-svg');
 return `<span class="pg-em" title="${esc(GILDE[gilda]?.n||gilda)}">${IMG?.wrap?IMG.wrap('em_'+gilda,svg,'em-slot',gilda):svg}</span>`;
};
const chiavePg=p=>{if(p.classe==='ecomante'&&p.razza==='umano'&&p.genere==='f'&&IMG?.ha?.('pg_ecomante'))return 'pg_ecomante';const skin=D5?.RAZZE?.[p.razza]?.skinDefault||p.razza;
 const r5=D5?.RAZZE?.[p.razza]?p.razza:Object.keys(D5?.RAZZE||{}).find(k=>D5.RAZZE[k].skinDefault===p.razza); // razza 5e -> art/pg_<razza>.webp
 const base='pg_'+(r5||skin),f=p.genere==='f'?'_f':'',bg=p.background?base+'_'+p.background+f:''; // con il background il ritratto è il suo
 return bg&&IMG?.ha?.(bg)?bg:base+f};
/* volto dipinto di un eroe 5e: segue la figura che ha sulla mappa (js/scena4.js). grande = quello della scheda e della creazione */
const voltoDipinto=(p,grande)=>{
 if(!p||document.documentElement.dataset.ui!=='aaa'||!D5?.RAZZE?.[p.razza])return '';
 const f=window.SQ_SCENA4?.dipinta({razza:p.razza,classe:p.classe,genere:p.genere,veste:p.veste},false)?.file||'';
 if(f.startsWith('generici/'))return 'art/volti/'+f.slice(9)+'.webp';
 return /^(borin|maren|pip|lyra|vesper)$/.test(f)?(grande?'art/crea/':'art/home/')+f+'.webp':'';
};
const imgVolto=(p,grande)=>{const v=voltoDipinto(p,grande);return v?`<img src="${v}" alt="" width="${grande?900:540}" height="${grande?1200:720}" decoding="async">`:''};
const ritratto=(p,cls='')=>{
 const dip=voltoDipinto(p);if(dip)return `<span class="pg-wrap ${esc(cls)}"><span class="art-slot pg-slot ${esc(cls)}"><img class="art-img" src="${dip}" alt="${esc(p.nome||p.razza)}" loading="lazy"></span></span>`;
 const skin=D5?.RAZZE?.[p.razza]?.skinDefault||p.razza;
 const base=INK?.ritratti?.[skin]?INK.ritratti[skin](p.gilda,cls):ART.ritratto(skin,p.gilda,cls);
 const key=chiavePg(p);
 const img=IMG?.wrap?IMG.wrap(key,base,'pg-slot '+cls,esc(p.nome||p.razza)):base;
 return `<span class="pg-wrap ${esc(cls)}">${img}${p.v5e&&D5?.CLASSI?.[p.classe]?emblemaOverlay(p.classe):p.gilda?emblemaOverlay(p.gilda):''}</span>`;
};
const mostro=(id,cls='')=>{
 let base;
 if(INK?.mostri&&String(id).startsWith('smarrito_')&&INK.mostri.smarrito)base=INK.mostri.smarrito(cls);
 else if(INK?.mostri?.[id])base=INK.mostri[id](cls);
 else base=ART.mostro(id,cls);
 const MI={ratto:'topo_sentina',cordaio:'impiccato_gassa',madre:'madre_brolo',ossario:'ossario_strisciante',medusa:'medusa_caigo',pescatore:'barcaiolo_cieco',leviatano:'caigo_che_cammina',annegato:'annegato_ribasso',scimmia:'scimmia_radice',guardiano:'battaglio_vivo',tessitore:'potatore_senza_testa'};
 const v2=window.SQ_NEMICI5E?.scheda(id);return IMG?.wrap?IMG.wrap(v2?v2.img:'m_'+(MI[id]||id),base,'m-slot '+cls,esc(v2?v2.nome:id)):base;
};
const dado=n=>`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 L92 28 L92 72 L50 96 L8 72 L8 28Z" fill="#e4e0da" stroke="#111113" stroke-width="3.5" stroke-linejoin="round"/><path d="M50 4 L72 60 L28 60Z" fill="#f2eee8"/><path d="M8 28 L28 60 L8 72Z M92 28 L72 60 L92 72Z" fill="#c0bcb6"/><path d="M28 60 L50 96 L72 60Z" fill="#aba7a1"/><path d="M50 4 L72 60 L28 60Z M28 60 L8 28 M72 60 L92 28 M28 60 L50 96 L72 60 M8 72 L28 60 M92 72 L72 60" stroke="#111113" stroke-width="2" fill="none" stroke-linejoin="round"/><text x="50" y="52" text-anchor="middle" font-family="'Cinzel'" font-size="${String(n).length>1?21:25}" fill="${n==20?'#a3141c':n==1?'#5a0a10':'#111113'}">${n}</text></svg>`;
const VS=['corda','radici','ossa','nebbia','campana','coro'];
const vignettaSvg=(vis,strato,cls='')=>VIS[vis]?VIS[vis](cls):VIS[VS[strato??0]]?VIS[VS[strato??0]](cls):ART.strato(strato??0,cls);
const vignetta=(vis,strato,cls='',img)=>{const svg=vignettaSvg(vis,strato,cls);if(!IMG?.wrap)return svg;
 const n=img||('sfondo_'+String((strato??0)+1).padStart(2,'0'));return IMG.wrap(n,svg,'bg-slot '+cls,'')};
/* Una sola illustrazione per strato: a ogni scena cambia inquadratura, così non sembra sempre la stessa stanza. */
const artScena=sc=>sc&&IMG?.scena?IMG.scena(sc):undefined;
const inquadra=(s,sc)=>{if(IMG?.ha?.('scena_'+sc?.id)||sc?.png)return '';const im=artScena(sc)||'',prima=(s.c.percorso||[]).slice(0,-1).filter(id=>(artScena(C.SCENE[id])||'')===im).length;return 'inq inq'+prima%5};
const heroArt=(name,cls='')=>`<img class="hero-art ${esc(cls)}" src="${esc(IMG?.url?IMG.url(name):'art/'+name+'.webp')}" alt="">`;
const COL=['#efeae2','#ea7d84','#3aa873','#8e76cc','#31a89a','#888480'];
function colore(id){const s=S();const i=s?s.membri.indexOf(id):-1;return COL[(i<0?0:i)%COL.length]}
const get=(p)=>`<span class="get" style="--c:${colore(p.id)}" title="${esc(p.nome)}">${esc(p.nome.slice(0,1).toUpperCase())}</span>`;

/* ---------- rete ---------- */
function stato(t,ok){const e=$('#stato');e.className=ok===true?'ok':ok===false?'ko':'';if(ok===true&&/^Tavolo aperto/.test(t)&&APP.code&&!NET.LOCALE)t='Tavolo '+APP.code;e.innerHTML='<i></i>'+esc(t);tavoloPerso(ok)}
/* passare il tavolo: se il telefono che ospita sparisce, un ospite continua con la sua copia, sullo stesso codice */
const ATTESA_TAVOLO=10000;let persoT=null;
const copiaTavolo=()=>{const o=LS.get('sq_ospite');return APP.mode==='client'?(APP.S||(o?.code===APP.code?o.S:null)):null};
function tavoloPerso(ok){
 if(ok===true||APP.mode!=='client'){clearTimeout(persoT);persoT=null;$('#perso')?.remove();return}
 if(ok!==false||persoT||NET.LOCALE)return;
 const guarda=()=>{persoT=null;if(APP.mode!=='client')return;if(!copiaTavolo()||!NET.inRete){persoT=setTimeout(guarda,3000);return}mostraPerso()};
 persoT=setTimeout(guarda,ATTESA_TAVOLO);
}
/* chi continua se il telefono che ospita sparisce: gli altri al tavolo, nell'ordine in cui si sono seduti */
const eredi=s=>s?[...new Set(s.membri.filter(id=>s.pgs[id]&&!C.assente(s,id)).map(id=>s.pgs[id].owner))].filter(d=>d!==s.ospite):[];
const mettiDaParte=x=>{const bk=LS.get('sq_bk',[]);bk.unshift({t:Date.now(),k:'prima',cap:x.c?.cap,scena:x.c?.scena||x.c?.fase,S:x});while(bk.length>3)bk.pop();LS.set('sq_bk',bk)};
/* quando un gruppo continua senza chi ospitava restano in giro due copie della stessa partita: vale quella con la rev più alta (S.rev, js/conto.js).
   Chi ospita e ha la copia vecchia sullo stesso telefono riparte dalla nuova da solo; se la nuova è su un altro telefono, si chiede a lui */
const piuAvanti=(a,b)=>!!(a?.idPartita&&a.v===3&&a.idPartita===b?.idPartita&&(a.rev||0)>(b.rev||0));
const partitaMia=()=>{const l=LS.get('sq_lobby'),o=LS.get('sq_ospite')?.S;return piuAvanti(o,l)?SQ_SEGRETI.riapri(o):l};
const passoDi=s=>s?.combat5e?'in uno scontro':s?.c?.fase==='citta'?'al campo':'in cammino';
function mostraAvanti(){
 const a=APP.avanti;let e=$('#avanti4');if(!host()||!a){e?.remove();return}
 if(!e){e=document.createElement('div');e.id='avanti4';e.className='avviso4';e.setAttribute('role','alert');document.body.appendChild(e)}
 e.innerHTML=`<p><b>Il gruppo è andato avanti senza questo telefono.</b> Da ${esc(a.nome)}: capitolo ${a.cap+1}, ${esc(a.dove)}. Qui: capitolo ${APP.S.c.cap+1}, ${passoDi(APP.S)}.</p><button type="button" class="bt sang" data-u="avanti:si">Continua da lì</button><button type="button" class="bt leg" data-u="avanti:no">Resta qui</button>`;
}
/* chi ospita: arriva la copia chiesta. Quella che c'era resta tra le copie di sicurezza */
function prendiCopia(m,dev){
 if(!APP.avanti||APP.avanti.dev!==dev||!APP.avanti.chiesta||!piuAvanti(m.S,APP.S))return;
 mettiDaParte(APP.S);
 APP.S=SQ_SEGRETI.riapri(m.S);APP.S.ospite=DEV;APP.S.assenti={};APP.avanti=null;mostraAvanti();cambiato();toast('Si continua da dove era arrivato il gruppo');
}
const SUBITO=6000,DOPO=25000;let daSoloT=null;
function mostraPerso(prendo){
 clearTimeout(daSoloT);const io=prendo?-1:eredi(copiaTavolo()).indexOf(DEV);
 /* il primo della fila continua da solo; gli altri solo se anche lui non risponde. Due insieme non possono: il codice è uno */
 if(io>=0)daSoloT=setTimeout(()=>{if(APP.mode==='client'&&!NET.vivo&&NET.inRete&&$('#perso [data-u=prendi_tavolo]'))prendiTavolo()},SUBITO+io*DOPO);
 let e=$('#perso');if(!e){e=document.createElement('div');e.id='perso';e.setAttribute('role','alert');document.body.appendChild(e)}
 e.innerHTML=prendo?'<p><b>Prendo il tavolo…</b> Può volerci un minuto. Tieni acceso lo schermo.</p>':`<p><b>Il telefono che ospita non risponde.</b> ${io===0?'Se non torna, tra pochi secondi la partita continua da qui.':'Se non torna, la partita continua da un altro telefono: rientri senza fare niente.'}</p><button type="button" class="bt" data-u="prendi_tavolo">Continua da questo telefono</button>`;
}
/* il tavolo cambia telefono mentre tutti sono collegati (o chi ospita esce): si continua subito, stesso codice */
function cediTavolo(dev,poi){
 const code=APP.code,s=APP.S;NET.diffondiPer(d=>({type:d===dev?'passa':'passaggio'}));LS.set('sq_ospite',{code,S:s});clearInterval(tick);
 setTimeout(()=>{NET.chiudi();poi(code)},500);
}
function ricevi(){let n=0;const prova=()=>{if(APP.mode!=='client')return;if(NET.vivo&&++n<40)return setTimeout(prova,200);prendiTavolo()};prova()}
function prendiTavolo(){
 const copia=copiaTavolo(),code=APP.code;if(!copia)return;mostraPerso(true);
 const partito=NET.prendi(peer=>{
  const S1=SQ_SEGRETI.riapri(copiaTavolo()||copia),mia=LS.get('sq_lobby');
  /* la partita che questo telefono aveva aperto per conto suo non si perde: va tra le copie di sicurezza */
  if(mia?.v===3&&mia.c?.seme!==S1.c?.seme)mettiDaParte(mia);
  APP.S=S1;LS.set('sq_lobby',S1);LS.del('sq_ospite');$('#perso')?.remove();apriLobby(code,peer);cambiato();toast('Ora il tavolo è su questo telefono');
 },torna=>{$('#perso')?.remove();persoT=null;toast(torna?'Il tavolo ha risposto: si continua come prima':'Il tavolo è ancora aperto su un altro telefono');if(!torna)tavoloPerso(false)});
 if(!partito)$('#perso')?.remove();
}
/* il codice è occupato: mentre ero spento qualcuno ha preso il tavolo? Provo a entrare; se nessuno risponde riapro il mio */
function rientra(code){
 const mio=APP.S;NET.chiudi();clearInterval(tick);LS.set('sq_ospite',{code,S:mio});entra(code);
 setTimeout(()=>{if(APP.mode!=='client'||APP.code!==code)return;if(APP.S){toast('Il tavolo è passato a un altro telefono: sei rientrato');return}NET.chiudi();APP.S=mio;apriLobby(code)},20000);
}
let tick=null;
/* chi c'è e chi no: lo decide il telefono che ospita, dai battiti (js/net.js). Chi manca all'apertura ha qualche secondo per arrivare */
let apertoT=0;const quiVisti=new Set(),ARRIVO=15000;
function presenze(){
 const s=APP.S;if(!host()||!s?.c)return false;const ora=Date.now(),a=s.assenti||(s.assenti={});let cambio=false;
 for(const id of new Set([...s.membri,...Object.keys(a)])){const p=s.pgs[id];if(!p){delete a[id];continue}
  const via=s.membri.includes(id)&&p.stato!=='morto'&&p.owner!==DEV&&!NET.presente(p.owner);
  if(via&&!a[id]){if(!quiVisti.has(p.owner)&&ora-apertoT<ARRIVO)continue;a[id]=ora;cambio=true;SQ._.log(s,'si è staccato dal tavolo: può rientrare quando vuole.','',p.nome)}
  else if(!via&&a[id]){delete a[id];cambio=true;SQ._.log(s,'è di nuovo al tavolo.','',p.nome)}}
 return cambio;
}
function apriLobby(code,peer){
 APP.mode='host';APP.code=code;APP.avanti=null;mostraAvanti();LS.set('sq_hostcode',code);LS.del('sq_join');apertoT=Date.now();quiVisti.clear();
 if(APP.S&&SQ_PARTITE.risveglia(APP.S,C)==='scena')toast('Il gioco è stato aggiornato: riprendete dalla sosta del capitolo');
 if(APP.S){SQ.completaDoti(APP.S);APP.S.ospite=DEV;APP.S.assenti={};sync();ARCH.salva(APP.S,{code,ruolo:'ospita'});ultimaCopia(APP.S)} /* sync: su un telefono nuovo il mio eroe si riconosce subito */
 NET.host(code,DEV,(m,dev,risp)=>{
  if(m.type==='ciao'){quiVisti.add(dev);if(presenze())cambiato();else risp(perChi(dev));SQ_APP.ospite?.(m.ver);return}
  if(m.type==='avanti'){const x=APP.S;if(m.id&&m.id===x?.idPartita&&m.rev>(x.rev||0)&&!(APP.avanti?.rev>=m.rev)){APP.avanti={dev,rev:+m.rev,cap:+m.cap||0,dove:String(m.dove||'').slice(0,30),nome:Object.values(x.pgs).find(p=>p.owner===dev)?.nome||'un altro telefono'};mostraAvanti()}return}
  if(m.type==='copia')return prendiCopia(m,dev);
  if(m.type==='ai_richiesta'&&m.canale==='stanza'){masterStanza(m,dev).then(r=>{if(r.errore)risp({type:'errore',e:r.errore});else{risp({type:'ai_out',ris:r});cambiato()}}).catch(()=>risp({type:'errore',e:'Il Master non ha risposto'}));return}
  if(m.type==='ai_richiesta'){rispostaMaster(m).then(r=>risp(r));return}
  const e=C.applica(APP.S,m,{dev,master:false});if(e==='nulla')return;if(e)risp({type:'errore',e});else cambiato()},stato,{peer,occupato:()=>rientra(code)});
 clearInterval(tick);tick=setInterval(()=>{if(!APP.S)return;const visto=presenze();if(!C.applica(APP.S,{type:'tick'},{dev:'host'})||visto)cambiato()},2000);
 render();
}
function entra(code){APP.mode='client';APP.code=code;APP.S=null;LS.set('sq_join',code);const o0=LS.get('sq_ospite')?.S;let detto=false,ultimo=null,coda=false;
 const riceviStato=m=>{SQ_APP.tavolo?.(m.ver);APP.S=m.S;if(m.ora)APP.scarto=Date.now()-m.ora;
  /* questo telefono ha una copia più avanti di quella al tavolo: lo dice a chi ospita */
  if(!detto){detto=true;const mia=[o0,LS.get('sq_lobby'),ARCH.apri(m.S.idPartita)?.S].filter(x=>piuAvanti(x,m.S)).sort((a,b)=>b.rev-a.rev)[0];APP.piuAvanti=mia||null;
   if(mia){mettiDaParte(SQ_SEGRETI.riapri(JSON.parse(JSON.stringify(mia))));NET.manda({type:'avanti',id:mia.idPartita,rev:mia.rev,cap:mia.c.cap,dove:passoDi(mia)})}}
  LS.set('sq_ospite',{code,S:m.S});if(!piuAvanti(APP.piuAvanti,m.S)){ARCH.salva(m.S,{code,ruolo:'ospite'});CONTO?.salva(m.S,{code,ruolo:'ospite'})}sync();render()};
 NET.client(code,DEV,m=>{if(m?.type==='stato'&&m.S){
   /* in tanti arrivano molti stati di fila: un telefono lento salta quelli superati e disegna l'ultimo. Nello scontro no: ogni stato porta il suo colpo. */
   if(!APP.S||APP.S.combat5e||m.S.combat5e){ultimo=null;return riceviStato(m)}
   ultimo=m;if(!coda){coda=true;setTimeout(()=>{coda=false;const x=ultimo;ultimo=null;if(x&&APP.mode==='client'&&APP.code===code)riceviStato(x)},0)}}
  else if(m?.type==='dammi'){if(APP.piuAvanti)NET.manda({type:'copia',S:APP.piuAvanti})}
  else if(m?.type==='passa'){toast('Il tavolo passa a questo telefono');ricevi()}else if(m?.type==='passaggio')toast('Il tavolo passa a un altro telefono: rientri da solo');
  else if(m?.type==='errore'){APP.aiLoading=false;SFX.play('errore');toast(m.e);render()}else if(m?.type==='ai_out'){APP.aiRisposta=m.ris;APP.aiLoading=false;render()}},stato);render()}
/* Salvataggio automatico: a ogni cambiamento sul telefono dell'host; copie di sicurezza a ogni scena e dopo ogni scontro. */
let saveK='',saveErr=0;
function salvaAuto(){const S0=APP.S;if(!S0||S0.v!==3)return;
 S0.rev=(S0.rev|0)+1;
 const ok=LS.set('sq_lobby',S0)&&ARCH.salva(S0,{code:APP.code,ruolo:'ospita'});CONTO?.salva(S0,{code:APP.code,ruolo:'ospita'});
 const k=(S0.c?.cap)+':'+(S0.c?.fase)+':'+(S0.c?.scena||'')+':'+(S0.combat5e||S0.combat?'c':'-');
 if(ok&&k!==saveK){if(saveK){const bk=LS.get('sq_bk',[]);bk.unshift({t:Date.now(),k,cap:S0.c.cap,scena:S0.c.scena||S0.c.fase,S:S0});while(bk.length>3)bk.pop();if(!LS.set('sq_bk',bk))LS.set('sq_bk',bk.slice(0,1))}saveK=k}
 const e=$('#salvato');
 if(ok){saveErr=0;if(e){e.textContent='Salvato';e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),1200)}}
 else if(!saveErr++)toast('Salvataggio automatico non riuscito: spazio del telefono pieno o browser bloccato. Usa «Copia salvataggio».');
}
SQ.attesaFine=900; /* il tiro che chiude lo scontro arriva a tutti i telefoni prima della vittoria */
/* Il Master IA prepara la prossima mossa del capo mentre giocano gli eroi: nessuno aspetta. Se non risponde, o tardi, decide il gioco. */
let capoChiesto='';
async function capoPensa(){
 const st=APP.S?.combat5e,IA5=window.SQ_IAMOSTRI5E,s=st?.scontro;if(!host()||!s||s.finito||!IA5||!AIGM?.chiediMossa||!getGeminiKey())return;
 const m=Object.values(s.creature).find(IA5.comanda);if(!m||m.piano)return;
 const giro=m.turni||0,k=[st.seed,m.id,giro].join(':'),scelte=IA5.scelte(s,m);if(k===capoChiesto||scelte.attacco.length<2)return;capoChiesto=k;
 const G5=window.SQ_GRIGLIA5E,perc=c=>Math.round(c.hp/c.hpMax*100),cfg=aiCfg();
 try{
  const piano=await AIGM.chiediMossa({apiKey:getGeminiKey(),provider:cfg.provider,modello:cfg.modello,endpoint:cfg.endpoint,scelte,recenti:st.log.slice(-4),
   capo:{nome:m.nome,vita:perc(m),mossa:window.SQ_MOSSE5E?.di(m)?.testo||''},
   eroi:scelte.attacco.map(id=>s.creature[id]).map(c=>({id:c.id,nome:c.nome,classe:D5.nomeClasse(c.classe,S()?.pgs?.[c.id]?.genere),vita:perc(c),distanza:G5.distanza(c,m),danni:(s.merito||{})[c.id]||0}))});
  const ora=APP.S?.combat5e,x=ora?.seed===st.seed&&!ora.scontro.finito&&ora.scontro.creature[m.id];
  if(piano&&x&&IA5.comanda(x)&&(x.turni||0)===giro){x.piano=piano;salvaAuto()}
 }catch(e){console.error('capo',e)}
}
/* a ogni telefono la sua copia: l'Eco degli altri viaggia chiusa (segreti.js) */
const perChi=d=>({type:'stato',ver:window.SQ_VERSIONE,ora:Date.now(),S:SQ_SEGRETI.perTelefono(APP.S,d)});
function cambiato(){salvaAuto();sync();render();capoPensa();NET.diffondiPer(perChi);
 if(APP.S?.combat5e?.scontro?.finito){clearTimeout(cambiato.t);cambiato.t=setTimeout(()=>{if(APP.S&&!C.applica(APP.S,{type:'tick'},{dev:'host'}))cambiato()},SQ.attesaFine+60)}}
function manda(a){if(host()){const e=C.applica(APP.S,a,{dev:DEV,master:false});if(e==='nulla')return;if(e){SFX.play('errore');toast(e);return render()}cambiato()}else NET.manda(a)}
/* se esce chi ospita, il tavolo resta agli altri */
function esci(){
 CONTO?.invia().then(()=>CONTO.sincronizza()).then(()=>{if(APP.mode==='home')render()});
 const e=host()&&!NET.LOCALE?eredi(APP.S)[0]:null;if(e)return cediTavolo(e,fuori);fuori()}
function fuori(){NET.chiudi();clearInterval(tick);if(APP.mode==='client')LS.del('sq_join');APP.mode='home';APP.imp=null;APP.tab='gioco';APP.S=null;SFX.ferma();stato(NET.LOCALE?'Un solo telefono':'Non collegato',NET.LOCALE||undefined);render()}
function sync(){const s=S();if(!s)return;for(const id in s.pgs){const p=s.pgs[id];if(p.owner===DEV)APP.miei[id]=p}salvaMiei();
 /* entrato nell'account mentre ero ospite: al tavolo il mio eroe porta ancora il nome di prima, lo si riprende una volta sola */
 const rp=APP.mode==='client'&&LS.get('sq_riprendo');if(rp){LS.del('sq_riprendo');const p=s.pgs[rp];if(p&&p.owner!==DEV)setTimeout(()=>manda({type:'riprendi',pid:rp,forza:true}),200)}
 /* chi è arrivato a scontro cominciato si siede appena finisce */
 if(APP.inAttesa&&!s.combat5e&&!s.combat){const p=APP.miei[APP.inAttesa];APP.inAttesa=null;if(p&&!mio())setTimeout(()=>manda({type:'unisci',pg:p}),200)}}
function siediti5(p){if(S()?.combat5e||S()?.combat){APP.inAttesa=p.id;return toast(`${p.nome} si siede appena finisce lo scontro`)}manda({type:'unisci',pg:p})}
let tT;function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(tT);tT=setTimeout(()=>e.style.display='none',2600)}

/* ---------- pezzi ---------- */
const lv=SQ.lvl,hm=SQ.hpMax,STAT={FOR:'Forza',AGI:'Agilità',MEN:'Mente'},SI={FOR:'c_for',AGI:'c_agi',MEN:'c_men'};
/* Dettatura vocale per il Master IA (punto 17): riconoscimento del browser, in italiano; senza supporto il pulsante non c'è */
const RICONOSCI=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
const micBt=id=>RICONOSCI()?`<button class="bt leg" data-u="detta:${id}" aria-label="Detta a voce" title="Detta a voce">Detta</button>`:'';
function detta(id,b){
 const R=RICONOSCI(),inp=document.getElementById(id);if(!R||!inp)return;
 if(APP.dettatura){APP.dettatura.stop();return}
 const r=new R();r.lang='it-IT';r.interimResults=true;r.maxAlternatives=1;APP.dettatura=r;
 const prima=inp.value?inp.value.trim()+' ':'';
 if(b){b.textContent='Ascolto…';b.setAttribute('aria-pressed','true')}
 r.onresult=e=>{inp.value=(prima+[...e.results].map(x=>x[0].transcript).join('')).slice(0,inp.maxLength>0?inp.maxLength:200)};
 r.onerror=e=>{if(e.error==='not-allowed')toast('Il microfono non è permesso: abilitalo nelle impostazioni del browser');else if(e.error!=='aborted'&&e.error!=='no-speech')toast('Dettatura non riuscita')};
 r.onend=()=>{APP.dettatura=null;if(b&&b.isConnected){b.textContent='Detta';b.setAttribute('aria-pressed','false')}inp.focus()};
 try{r.start()}catch(err){APP.dettatura=null;toast('Dettatura non disponibile')}
}
const bt=(a,l,cls='',dis)=>`<button class="bt ${cls}" data-a='${esc(JSON.stringify(a))}' ${dis?'disabled':''}>${l}</button>`;
/* visioni private (js/visioni5e.js): solo su questo telefono, solo per l'eroe di chi lo tiene in mano */
const VISIONI=window.SQ_VISIONI;
const altriNomi=(s,p)=>SQ.attivi(s).filter(x=>x.id!==p.id).map(x=>x.nome);
const inDue=s=>Object.values(APP.miei).filter(x=>s.membri.includes(x.id)).length>1;
function visioneScena(s,sc,p){
 if(!VISIONI||!p||!VISIONI.attiva(p))return '';
 return VISIONI.html(VISIONI.scena({seme:s.c.seme,scena:sc.id,pg:p,scelte:C.scelte(s,sc),compagni:altriNomi(s,p)}),inDue(s)?p.nome:'');
}
/* quello che il personaggio sa e gli altri no (js/content/confidenze_v2.js): sempre vero, al contrario delle visioni.
   Con più eroi sullo stesso telefono resta coperto finché non lo si tocca */
const CONF=window.SQ_CONFIDENZE_V2;
function sussurroScena(s,sc,p){
 if(!CONF)return '';
 const l=CONF.sussurri(s,sc.id,p);
 if(!l.length)return s.c.cap===0&&CONF.tace(p)?'<div class="sussurro"><small>Hai un segreto. Lo leggi nella tua Scheda, in fondo.</small></div>':'';
 return l.map(x=>x.mio&&inDue(s)?`<details class="sussurro" data-k="suss-${esc(sc.id)}-${esc(p.id)}" ${APP.aperti.has('suss-'+sc.id+'-'+p.id)?'open':''}><summary>Solo per ${esc(p.nome)}: tocca per leggere</summary><p>${esc(x.testo)}</p></details>`
  :`<div class="sussurro"><small>${x.mio?'Solo tu lo sai':`Lo sapete da ${esc(x.chi)}`}</small><p>${esc(x.testo)}</p></div>`).join('')}
function segretoScheda(p,s,al){
 const x=CONF&&al&&p.segreto&&CONF.di(p.segreto.id);if(!x)return '';const ab=D5?.ABILITA?.[x.abilita]?.nome||'';
 if(p.segreto.detto)return `<div class="sussurro"><small>Il tuo segreto, raccontato</small><p>${esc(x.testo)}</p></div>`;
 return `<details class="sussurro" data-k="segreto-${esc(p.id)}" ${APP.aperti.has('segreto-'+p.id)?'open':''}><summary>Il tuo segreto: tocca per leggere</summary><b>${esc(x.nome)}</b><p>${esc(x.testo)}</p>
 <p class="xs">Finché taci: +2 in ${esc(ab)}, 1 di Eco in meno a ogni capitolo, e in tre momenti della storia saprai qualcosa che gli altri non sanno. Se lo racconti: ${CONF.SOLLIEVO} di Eco, +2 alla prossima prova di tutti, e quello che sai lo leggeranno tutti.</p>
 ${s.combat||s.combat5e&&!C.inCalma?.(s)?'':bt({type:'racconta',pid:p.id},'Raccontalo a tutti','leg')}</details>`}
function visioneLotta(v){
 if(!VISIONI||!live5()||v.esito)return '';const s=S(),p=mio(),c=p&&s.combat5e.scontro.creature[p.id];if(!c||c.stato!=='attivo')return '';
 const x=VISIONI.lotta({seme:s.c.seme+'|'+s.c.cap,giro:v.round,pg:{...p,san:c.san},compagni:altriNomi(s,p)});
 return x?`<div class="arena-msg arena-visione">${VISIONI.html(x,inDue(s)?p.nome:'',true)}</div>`:'';
}
function mio(){const s=S();if(!s)return null;const p=Object.values(APP.miei).find(x=>s.membri.includes(x.id));return p?s.pgs[p.id]:null}
const eco=p=>is5e(p)?`<div class="san" aria-label="Eco ${p.san??p.sanMax} su ${p.sanMax}"><i style="width:${Math.max(0,Math.min(100,Math.round((p.san??p.sanMax)/(p.sanMax||1)*100)))}%"></i></div>`:`<div class="eco" aria-label="Eco ${p.eco} su 10">${Array.from({length:10},(_,i)=>`<i class="${i<(p.cicatrice||0)?'sc':i<p.eco?'on':''}"></i>`).join('')}</div>`;
/* l'Eco degli altri non si vede: chi sta per cedere lo dice, se vuole */
const mente=p=>is5e(p)&&p.owner!==DEV?'':eco(p);
function pedina(p,{turno,capo,lett}={}){
 const giu=p.stato!=='ok';
 return `<div class="pedina ${turno?'turno':''} ${giu?'giu':''} ${C.assente(S(),p.id)?'via':''}" data-p="${esc(p.id)}"><div class="anello" style="--hp:${Math.round(p.hp/hm(p)*100)}" aria-label="${esc(p.nome)}, vita ${p.hp} su ${hm(p)}">${ritratto(p)}</div>${lett?`<span class="bad" title="legge">${ico('u_lettore','')}</span>`:capo?`<span class="bad" title="capo-cordata">${ico('u_capo','')}</span>`:p.stato==='terra'?`<span class="bad">${ico('u_terra','')}</span>`:''}<div class="nm">${esc(p.nome)}${p.owner===DEV?' ·tu':''}</div>${C.assente(S(),p.id)?'<div class="ped-via">staccato</div>':mente(p)}</div>`;
}
function party(){const s=S(),t=SQ.diTurno(s),lt=s.c.fase==='scena'?C.lettore(s)?.id:null;return `<div class="party" aria-label="La compagnia">${s.membri.map(id=>s.pgs[id]).filter(Boolean).map(p=>pedina(p,{turno:t===p.id,lett:lt===p.id})).join('')||'<p class="mut sm">Nessuno al tavolo.</p>'}</div>`}
function descrAff(o){if(!o?.aff)return '';const chi=[...(o.aff.gilda||[]).map(g=>GILDE[g]?.n),...(o.aff.razza||[]).map(r=>RAZZE[r]?.n)].filter(Boolean).join(', ');const b=Object.entries(o.aff.bonus||{}).map(([k,v])=>({tiro:`${v>0?'+':''}${v} al tiro`,danno:`+${v} danno`,dif:`+${v} difesa`,cura:`+${v} alle cure`,hp:`+${v} vita`,FOR:`+${v} Forza`,AGI:`+${v} Agilità`,MEN:`+${v} Mente`,critDa:`critico con ${v}`,lumite:`+${Math.round(v*100)}% lumite`,xp:`+${Math.round(v*100)}% esperienza`,fuga:`+${v} per fuggire`}[k]||k)).join(', ');return ` · Per ${chi}: ${b}`}
const rarita=o=>`<span class="rar r${o?.rar||0}">${RARITA[o?.rar||0]}</span>`;
function descrOgg(o){return descrOgg0(o)+descrAff(o)}
function descrOgg0(o){return o.tipo==='arma'?`${STAT[o.stat]} · ${SQ.fmt(o.danno)}${o.tiro?` · ${o.tiro>0?'+':''}${o.tiro} al tiro`:''}`:o.tipo==='armatura'?`+${o.dif} difesa`:o.t||''}
const chiVota=v=>{const s=S();return s.membri.map(id=>s.pgs[id]).filter(p=>p&&s.c.voti[p.id]===v)};
const li=l=>`<li class="${esc(l.tipo)}"><time>${new Date(l.t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})}</time>${l.chi?`<b>${esc(l.chi)}</b> `:''}${esc(l.txt)}</li>`;
/* una carta della mano: si tocca per alzarla, si trascina in su (o si ritocca) per giocarla */
function cartaMano({k,a,mira,ic,nm,ds,extra='',cls='',costo}){return `<div class="carta ${cls} ${APP.su===k?'su':''} ${costo!=null?'ha-costo':''}" role="button" tabindex="0" data-k="${esc(k)}" ${a?`data-gioca='${esc(JSON.stringify(a))}'`:''} ${mira?'data-mira="1"':''} aria-label="${esc(nm)}">${costo!=null?`<span class="costo" title="Costo in Eco">${costo}</span>`:''}${ic||''}<div class="nm">${esc(nm)}</div><div class="ds">${ds}</div>${extra}</div>`}

/* ---------- home ---------- */
/* completa un personaggio 5e appena creato (usato da Scheda e dagli eroi pronti) */
function rifinisci5e(p,N={}){p.v5e=true;p.genere=N.genere==='f'?'f':'m';p.gilda=GILDE[N.gilda]?N.gilda:'cavatore';p.ritratto=1;p.lumite=20;p.zaino=p.zaino||p.equip||[];return p}
const vPartite=()=>SQ_CONTO_VISTA.elenco((CONTO||ARCH).elenco(DEV),{capitoli:C.CAP.length,aperto:APP.aperti.has('partite')});
function vHome(){
 const salv=partitaMia(),haSalv=!!(salv&&salv.v===3),pre=(Q.get('t')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6),ora=t=>new Date(t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),bk=LS.get('sq_bk',[])||[];
 const entra=NET.LOCALE?'':`<div class="mat"><div class="tit">Entra al tavolo di un amico</div><div class="home-flat"><label for="jc" style="color:var(--mut);margin-top:0">Il codice sul telefono di chi ha aperto la partita</label><input id="jc" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="K7QX" value="${esc(pre)}" style="font:800 30px 'Cinzel',Georgia,serif;letter-spacing:.22em;text-align:center;text-transform:uppercase;color:var(--carta)"><button class="bt ${pre?'sang':''} full mt" data-u="entra">${ico('u_avanti','')}Siediti</button></div></div>`;
 const riprendi=haSalv?`<div class="mat"><div class="tit">La vostra discesa</div><div class="home-flat">${vPartite()}${HA_CONTO?`<button class="bt leg full" data-u="conto">${entrato()?'Il tuo account':'Accedi'}</button>`:''}${bk.length?`<details data-k="bk" ${APP.aperti.has('bk')?'open':''}><summary style="color:var(--mut)">Copie di sicurezza</summary>${bk.map((b,i)=>`<button class="bt leg full mt" data-u="ripristina:${i}">Capitolo ${b.cap+1} · ${esc(C.SCENE[b.scena]?.titolo||(b.scena==='citta'?'sosta':b.scena==='gioco'?'scontro':String(b.scena)))} · ${ora(b.t)}</button>`).join('')}</details>`:''}</div></div>`:'';
 const subito=R5?`<div class="mat"><div class="tit">${haSalv?'Una nuova discesa':'Scendi subito'}</div><p class="sm" style="margin:0 0 10px;color:var(--mut)">Crea chi sei e la storia comincia. Gli amici possono unirsi anche dopo, con il codice nella Lobby.</p><button class="bt sang full" data-u="nuovo_pg">Crea il tuo ${PGN}</button></div>`:'';
 const apri=`<div class="mat"><div class="tit">Apri una partita con gli amici</div><div class="home-flat"><p class="sm" style="margin:0 0 8px;color:var(--mut)">Il tuo telefono tiene la partita per tutti: tienilo acceso con il gioco aperto. Giochi anche tu. Prima crea il tuo ${PGN} in <b>Scheda</b>.</p>
 <label for="tn" style="color:var(--mut)">Nome della compagnia</label><input id="tn" maxlength="40" placeholder="${V2?'La compagnia del giovedì':'I condannati del giovedì'}" style="color:var(--carta)"><button class="bt ${haSalv?'leg':''} full mt" data-u="nuova">Apri la lobby</button>
 <details data-k="imp" ${APP.aperti.has('imp')?'open':''}><summary style="color:var(--mut)">Carica un salvataggio</summary><textarea id="imp" rows="3" placeholder="Incolla qui il testo copiato" style="color:var(--carta)"></textarea><button class="bt leg full mt" data-u="importa">Carica e apri</button></details></div></div>`;
 const tut=TUT||S5D?`<div class="mat"><div class="tit">Mai giocato di ruolo?</div><div class="home-flat"><p class="sm" style="margin:0 0 8px;color:var(--mut)">Uno scontro vero, piccolo, spiegato una mossa alla volta. Due minuti.</p><button class="bt full" data-u="tutorial">Prova il tutorial</button></div></div>`:'';
 if(document.documentElement.dataset.ui==='aaa'){try{return vHomeTitolo({pre,haSalv,salv,bk,ora})}catch(e){return '<pre>'+e.stack+'</pre>'}}
 return `<div class="home-l"><div class="home-c1"><div class="hero">${heroArt('prologo','hero-key')}<div class="tx"><h1>Il Baratro</h1><p>${V2?'Aldrenn brucia lumite senza chiedersi cosa sia. Sotto le cantine, qualcosa conosce i vostri nomi.':'Siete condannati al Taglio. Dal fondo qualcuno chiama i vostri nomi.'}</p></div></div></div><div class="home-c2">
 ${pre?entra:''}${riprendi}${V2?"":'<a class="bt full" href="?campagna=v2&ui=aaa&locale">Campagna locale · Haldrim</a>'}<a class="bt leg full" href="spedizione.html?locale=${NET.LOCALE?1:0}${V2?"&campagna=v2":""}${Q.has("slot")?"&slot="+encodeURIComponent(Q.get("slot").replace(/\W/g,"")):""}">Spedizione breve · Haldrim</a>${subito}
 <div class="home-grid">${pre?'':entra}${apri}${tut}<div class="mat"><div class="tit">Sfida tra amici</div><div class="home-flat"><p class="sm" style="margin:0 0 8px;color:var(--mut)">La Corsa al Fondo: tutti contro tutti, un telefono a testa. Alleanze comprate, tradimenti, il primo che tocca il fondo vince.</p><a class="bt full" href="versus.html${NET.LOCALE?'?locale':''}" style="text-decoration:none;display:flex;width:100%;justify-content:center">Apri la Corsa al Fondo</a></div></div></div>
 <div class="row sp" style="justify-content:center;gap:12px;margin-top:14px;flex-wrap:wrap">
  <button type="button" class="bt-mini${window.SQ_DADO3D?.scossaAttiva?.()?' on':''}" data-u="toggle_scossa" aria-pressed="${window.SQ_DADO3D?.scossaAttiva?.()?'true':'false'}">Scuotere il telefono per lanciare i dadi: ${window.SQ_DADO3D?.scossaAttiva?.()?'sì':'no'}</button>
 </div></div></div>`;
}
/* Interfaccia «Schermata del titolo» (?ui=aaa): menu a sinistra, il mondo dietro, i condannati in vetrina.
   Stesse azioni e stessi campi (jc, tn, imp) della home classica: cambia solo la disposizione. */
/* il logo è un file solo: per cambiarlo basta sostituire gli SVG in art/logo */
const LOGO={lungo:'art/logo/logo-il-baratro.svg',corto:'art/logo/logo-il-baratro-corto.svg'};
/* Home dalle tavole di Pietro (stile v4). L'aspetto segue le immagini di riferimento: qui solo struttura e azioni. */
const HOME_ART='art/home/';
function vHomeTitolo({pre,haSalv,salv,bk,ora}){
 const riprendi=vPartite();
 const copie=haSalv&&bk.length?`<p class="hv-sotto">Copie di sicurezza</p>${bk.map((b,i)=>`<button type="button" class="hv-riga" data-u="ripristina:${i}">Capitolo ${b.cap+1} · ${esc(C.SCENE[b.scena]?.titolo||(b.scena==='citta'?'sosta':b.scena==='gioco'?'scontro':String(b.scena)))} · ${ora(b.t)}</button>`).join('')}`:'';
 const entra=NET.LOCALE?'':`<details class="hv-entra" data-k="tt_entra" ${pre||APP.aperti.has('tt_entra')?'open':''}><summary>Hai un codice? Entra al tavolo</summary><div class="hv-form"><input id="jc" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="Codice, es. K7QX" aria-label="Codice del tavolo" value="${esc(pre)}"><button type="button" class="hv-pennellata" data-u="entra">Siediti</button></div></details>`;
 return `<div class="hv">
 <div class="hv-sfondo" aria-hidden="true"><picture><source media="(max-aspect-ratio:6/5)" srcset="${HOME_ART}verticale.webp"><img class="hv-fondo" src="${HOME_ART}fondo-v4.webp" alt=""></picture><img class="hv-velo" src="${HOME_ART}nebbia.svg" alt=""><img class="hv-ponte" src="${HOME_ART}ponte.webp" alt=""></div>
 <section class="hv-main">
  <h1 class="hv-logo"><img src="${LOGO.lungo}" alt="Il Baratro"></h1>
  <p class="hv-tag">${V2?'Aldrenn brucia lumite senza chiedersi cosa sia. Sotto le cantine, qualcosa conosce i vostri nomi.':'Siete condannati alla discesa. Dal fondo qualcuno chiama i vostri nomi.'}</p>
  ${riprendi}
  ${R5&&CZ?vetrina(salv):''}
  <div class="hv-pannello">
  ${HA_CONTO?`<button type="button" class="hv-conto" data-u="conto">${entrato()?'Il tuo account':'<b>Accedi</b><span>e ritrovi le tue partite su ogni telefono</span>'}</button>`:''}
  <div class="hv-apri"><h2 class="hv-tit">Apri una partita con gli amici</h2>
   <div class="hv-form"><input id="tn" maxlength="40" placeholder="Nome della compagnia" aria-label="Nome della compagnia"><button type="button" class="hv-pennellata" data-u="nuova">Apri la lobby</button></div>
   ${entra}
  </div>
  <div class="hv-piede">${V2?"":'<a class="hv-link" href="?campagna=v2&ui=aaa&locale">Campagna locale · Haldrim</a>'}<a class="hv-link" href="spedizione.html?ui=aaa&locale=${NET.LOCALE?1:0}${V2?"&campagna=v2":""}${Q.has("slot")?"&slot="+encodeURIComponent(Q.get("slot").replace(/\W/g,"")):""}">Spedizione breve</a>
   <details class="hv-carica" data-k="imp" ${APP.aperti.has('imp')?'open':''}><summary><img src="${HOME_ART}carica.svg" alt="">Carica un salvataggio</summary><div class="hv-pop"><textarea id="imp" rows="3" placeholder="Incolla qui il testo copiato" aria-label="Testo del salvataggio"></textarea><button type="button" class="hv-pennellata" data-u="importa">Carica e apri</button>${copie}</div></details>
   <a class="hv-link" href="versus.html${NET.LOCALE?'?locale':''}"><img src="${HOME_ART}carte.svg" alt="">Sfida tra amici</a>
   ${TUT||S5D?'<button type="button" class="hv-link" data-u="tutorial">Tutorial</button>':''}
   ${SQ_APP.modo?.()?'<button type="button" class="hv-link" data-u="installa">Installa il gioco</button>':''}
   <button type="button" class="hv-link" data-u="impostazioni">Impostazioni</button>
  </div>
  </div>
 </section>
</div>`;
}
/* la vetrina della home: chi crei tu viene prima di tutto. Tre figure diverse a ogni visita, o la tua se l'hai già creata e non è ancora scesa */
function vetrina(salv){
 const dentro=salv?.membri||[],mio=Object.values(APP.miei).filter(p=>p.v5e&&p.stato!=='morto'&&!p.xp&&!dentro.includes(p.id)).pop();
 if(!APP.vetrina){const l=[];while(l.length<3){const x=CZ.aCaso();if(!l.some(y=>y.razza===x.razza||y.classe===x.classe))l.push(x)}APP.vetrina=l}
 const [a,b,c]=APP.vetrina,terna=[a,mio||b,c],fig=(x,i)=>{const f=figuraGrande(x);return `<img class="hv-fig f${i}" src="${f.src}" alt="" style="--alto:${f.alto}" decoding="async">`};
 return `<div class="hv-chi${salv?.v===3?' breve':''}"><div class="hv-figure" aria-hidden="true">${terna.map(fig).join('')}</div>
 ${mio?`<button type="button" class="hv-pennellata hv-crea" data-u="parti:${esc(mio.id)}">Scendi con ${esc(mio.nome)}</button><button type="button" class="hv-altro" data-u="nuovo_pg">Crea un altro personaggio</button>`:`<button type="button" class="hv-pennellata hv-crea" data-u="nuovo_pg">Crea il tuo personaggio</button><p class="hv-cue">${Object.keys(D5.RAZZE).length} razze, ${Object.keys(D5.CLASSI).length} classi, un passato che la storia ricorda</p>`}</div>`;
}
/* ---------- prologo: una volta sola per campagna, su ogni telefono ---------- */
const PROLOGO=['Ad Aldrenn non è mai buio.','Ogni lampione brucia lumite: una pietra grigia che scalda, guarisce, e non finisce mai.','Nessuno chiede da dove viene.','Stanotte un mercante paga il triplo del giusto per una cassa sepolta sotto le cantine.','Ha chiesto di voi. Per nome.'];
function prologo(){
 const s=S(),el=$('#prologo');if(!V2||!s||s.c.cap!==0||s.c.scena!=='c01_sala'||s.c.esito||LS.get('sq_prologo')===s.c.seme){el?.remove();return}
 if(el)return;
 const d=document.createElement('div');d.id='prologo';d.setAttribute('role','dialog');d.setAttribute('aria-label','Prologo');
 d.innerHTML=`<img src="${esc(IMG?.url?IMG.url(innerWidth>innerHeight?'prologo':'home/verticale'):'art/prologo.webp')}" alt=""><div class="pro-t">${PROLOGO.map((t,i)=>`<p style="--i:${i}">${esc(t)}</p>`).join('')}</div><button type="button" class="bt sang" data-u="prologo_via">Rispondete alla chiamata</button>`;
 document.body.append(d);d.querySelector('button').focus({preventScroll:true});
}
function vTutorial(){
 const t=APP.tutorial;if(!t||!TUT)return '';
 const step=TUT.STEP[t.step],tot=TUT.STEP.length;
 const lbl={muovi:'Muovi la pedina',prova:'Tira d20 (Percezione)',attacca:'Attacca il Ratto',lumite_eco:'Accendi la lumite e controlla l\'Eco'};
 let h=`<div class="hero">${heroArt('prologo')}<div class="tx"><p>Capitolo 0 · ${t.completato?'Completato':`Passo ${t.step+1} di ${tot}`}</p><h1>Tutorial guidato</h1></div></div>`;
 h+=`<div class="board3d-wrap"><div id="board3d-tut" style="width:100%;height:100%"></div></div>${barraB3D()}`;
 if(!t.completato&&step){
  h+=`<div class="carta mt"><div class="nm">${esc(step.titolo)}</div><p class="sm" style="margin:6px 0">${esc(step.istruzione)}</p><p class="xs mut" style="margin:0;color:var(--mut)"><b>Come funziona:</b> ${esc(step.consiglio)}</p><button class="bt sang full mt" data-u="tut_step:${esc(step.azioneRichiesta)}">${esc(lbl[step.azioneRichiesta]||step.azioneRichiesta)}</button></div>`;
 }else{
  h+=`<div class="carta storia mt"><div class="nm">Capitolo 0 completato</div><div class="tx">Sai muoverti, tirare il dado a 20 facce, colpire superando la Classe Armatura e tenere d'occhio lumite e Eco. Ora puoi sederti al tavolo.</div></div>`;
 }
 if(t.ultimoEsito){
  h+=`<div class="carta mt" style="border-left:4px solid ${t.ultimoEsito.ok?'var(--sage)':'var(--sangl)'}"><div class="sm"><b>Esito:</b> ${esc(t.ultimoEsito.messaggio)}</div></div>`;
 }
 h+=`<button class="bt leg full mt" data-u="tut_esci">Esci dal tutorial</button>`;
 return h;
}
/* Scontro tattico 5e (demo fase 1): primo tocco = anteprima, secondo tocco = azione */
/* Scontro 5e: demo locale (APP.scontro5e) oppure partita vera (S().combat5e, vista per questo telefono) */
const live5=()=>!APP.scontro5e&&!!(S()&&S().combat5e&&L5);
function vista5(){return APP.scontro5e&&S5D?S5D.vista(APP.scontro5e):live5()?L5.vista(S(),DEV):null}
function scontro5eAttivo(){return APP.scontro5e?APP.scontro5e.scontro:live5()?S().combat5e.scontro:null}
/* glossario (js/glossario5e.js): parola toccabile e «?» che spiegano i termini di D&D */
const glT=(k,t)=>window.SQ_GLOSSARIO5E?SQ_GLOSSARIO5E.termine(k,t):esc(t),glQ=k=>window.SQ_GLOSSARIO5E?.q(k)||'',glN=k=>window.SQ_GLOSSARIO5E?.trova(k)?.estesa||k;
/* cosa bisogna fare per vincere: sempre visibile, non solo nella cronaca */
const obiettivo5e=v=>v.obiettivo||'Abbatteteli tutti';
/* Tutorial: uno scontro vero, piccolo, con una frase alla volta che segue quello che fate davvero. */
function avviaLezione(){APP.lezione={};APP.scontro5e=S5D.avvia({strato:0,seed:Date.now()%100000,archetipi:['muro'],nMostri:1,cols:7,rows:5,vitaMostri:.7});const c=Object.values(APP.scontro5e.scontro.creature).find(c=>c.lato==='pg');if(c)c.nome='Borin';APP.tab='gioco'}
function lezione5e(v){
 if(v.esito==='vittoria')return {titolo:'Fatto.',testo:'Muoversi, colpire, passare il turno: il resto lo scoprite giù. Nella partita vera tenete d\'occhio anche l\'Eco: certe cose costano solo a guardarle.'};
 if(v.esito)return {titolo:'Succede.',testo:'Il dado non perdona sempre. Uscite e riprovate: i nemici cambiano posto ogni volta.'};
 if(!v.tuoTurno)return {titolo:'Tocca al nemico',testo:'Si avvicina e tira il suo dado contro la vostra Difesa.'};
 const r=v.risorse||{},sel=APP.scontro5e?.selezione,puo=r.azione||r.attacchiRimasti>0;
 if(sel?.tipo==='muovi')return {titolo:'1 di 3 · Conferma',testo:'Questo è il percorso. Toccate di nuovo la stessa casella per andarci.'};
 if(sel)return {titolo:'2 di 3 · Conferma',testo:'Questa è la probabilità di colpirlo. Toccatelo di nuovo per lanciare il dado.'};
 if(puo&&(v.celleAttacco||[]).length)return {titolo:'2 di 3 · Colpite',testo:'Il nemico segnato in rosso è a portata. Toccatelo.'};
 if(puo&&r.movimento>0)return {titolo:'1 di 3 · Avvicinatevi',testo:'Voi siete la pedina con l\'anello bianco. Toccate una casella chiara, il più vicino possibile al nemico rosso.'};
 return {titolo:'3 di 3 · Fine turno',testo:puo?'Non arrivate a colpirlo in questo turno. Toccate «Fine turno» e lasciate che venga lui.':'Avete usato i passi e l\'azione. Toccate «Fine turno».'};
}
/* pulsante di un potere o di una magia: nome, cosa fa, quante volte resta. «piena» aggiunge la descrizione */
function mossa5e(a,v,piena){
 const resto=a.prezzo?`<i class="mossa-n">${esc(a.prezzo)}</i>`:a.resto==null?'':`<i class="mossa-n">${a.resto}</i>`;
 return `<button class="bt mossa${a.potere?' pot':a.incantesimo?' inc':''}" data-u="s5e:${a.k}" aria-pressed="${v.modo===a.k}" ${a.ok?'':'disabled'}><b>${esc(a.n)}</b>${resto}${a.d?`<span>${esc(a.d)}</span>`:''}${piena&&a.desc?`<small>${esc(a.desc)}${a.bonus&&!/^Azione bonus/.test(a.desc)?' <em>Azione bonus.</em>':''}</small>`:''}</button>`;
}
/* finché rotola il dado di un nemico il titolo dice lui, non «Tocca a te»: prima il suo colpo sembrava il proprio */
function dadoNemico5e(v){
 const D=window.SQ_DADO3D,cr=scontro5eAttivo()?.creature||{},n=(v.eventi||[]).length?v.eventi[v.eventi.length-1].id:0;
 const inArrivo=ev5eDi===(APP.scontro5e||'live:'+(scontro5eAttivo()?.mappa?.id||''))&&n>ev5eVisto?D?.tiriDaMostrare?.(v.eventi.filter(e=>e.id>ev5eVisto))||[]:[];
 const e=(D?.sospesi?.()||[]).concat(inArrivo)[0],da=e&&cr[e.da],a=e&&cr[e.a];
 return da&&a&&da.lato!=='pg'?`${da.nome} attacca ${a.nome}`:'';
}
/* il turno di un altro: se è staccato lo gioca il gioco, altrimenti quanto manca e un pulsante per chiamarlo */
function attesaTurno(v){
 const s=S(),st=s?.combat5e;if(!live5()||v.tuoTurno||!v.turnoDiPg||v.esito)return '';
 const chi=window.SQ_COMBAT5E.blocco(st.scontro).map(id=>s.pgs[id]).filter(Boolean),qui=chi.filter(x=>!C.assente(s,x.id));
 if(!qui.length)return `<p class="sv4-nota">${esc(aParole(chi.map(x=>x.nome)))}: via dal tavolo. Tra poco il turno lo gioca il gioco.</p>`;
 return `<p class="sv4-nota">${conta4(st.turnoT+L5.limite(s),'Passa')}</p>${mio()?`<button type="button" class="sv4-voce sv4-chiama" data-a='${esc(JSON.stringify({type:'sollecita',pid:qui[0].id}))}'><span class="sv4-et">Chiama ${esc(qui[0].nome)}</span></button>`:''}`;
}
/* luoghi a stanze: il cartello che annuncia la fase. Sta fuori da #app, così un ridisegno non lo fa ripartire, e non ferma i tocchi */
let fase5eVista=null,avvisi5e={},cartelli5e=[],cartello5eT=0;
function apriCartello5e(){
 clearTimeout(cartello5eT);$('#cartello-fase')?.remove();
 const c=cartelli5e.shift();if(!c||!scontro5eAttivo()?.esplora)return;
 const el=document.createElement('div');el.id='cartello-fase';el.className='di-'+c.fase;el.setAttribute('role','status');
 el.innerHTML=`${c.sopra?`<small>${esc(c.sopra)}</small>`:''}<b>${esc(c.titolo)}</b>${c.testo?`<p>${esc(c.testo)}</p>`:''}`;
 const dura=c.testo?3600:c.fase==='mostri'?1000:1300;el.style.setProperty('--dura',dura+'ms');document.body.appendChild(el);cartello5eT=setTimeout(apriCartello5e,dura)}
function annunciaFase5e(v,fase){
 const di=v.luogo&&scontro5eAttivo()?.mappa?.id;
 if(!di||v.esito){fase5eVista=null;cartelli5e=[];return}
 const V4=window.SQ_SCONTRO_V4,ora=V4.chiaveFase(v,fase),nuovi=fase5eVista?.di===di?V4.cartelli(fase5eVista.ora,v,fase):[];
 const detti=fase5eVista?.di===di?fase5eVista.detti:0; /* il giro per cui i mostri sono già stati annunciati */
 fase5eVista={di,ora,detti};
 /* il dado di un mostro arriva un attimo dopo il cambio di giro: gli eroi aspettano che abbia finito */
 if(fase==='mostri'){cartelli5e=cartelli5e.filter(c=>c.fase!=='eroi');if($('#cartello-fase.di-eroi')){$('#cartello-fase').remove();clearTimeout(cartello5eT);cartello5eT=0}}
 {const l=v.luogo.avvisi||[],visto=avvisi5e.di===di?avvisi5e.n:v.round===1&&v.luogo.scoperte.length===1?0:l.at(-1)?.n||0;cartelli5e.push(...V4.avvisiNuovi(v,visto));avvisi5e={di,n:l.at(-1)?.n||0}}
 for(const c of nuovi){if(c.fase==='mostri'){if(fase5eVista.detti===v.round)continue;fase5eVista.detti=v.round}cartelli5e.push(c)}
 if(cartelli5e.length&&!$('#cartello-fase')){clearTimeout(cartello5eT);cartello5eT=setTimeout(apriCartello5e,cartelli5e[0].fase==='mostri'?0:250)}}
function vScontro5e(){
 const v=vista5();if(!v)return '';
 const r=v.risorse||{};
 const div=window.SQ_FASCIA5E?.separaAzioni?window.SQ_FASCIA5E.separaAzioni(v.azioni||[]):{prioritarie:v.azioni||[],manovre:[]};
 const pan=APP.s5ePannello||null;
 const dadoNem=dadoNemico5e(v);
 const statoTit=v.esito&&live5()?'Ultimo colpo':dadoNem&&!v.esito?esc(dadoNem):v.esito?(v.luogo?.calmo?'Si prosegue':v.esito==='vittoria'?'Vittoria':'Sconfitta'):v.tuoTurno||v.turnoDiPg?esc(window.SQ_SCONTRO_V4?.titolo?SQ_SCONTRO_V4.titolo(v):(v.tuoTurno?'Tocca a ':'Attendi: ')+v.turnoDi):'Turno dei mostri';
 const ai=AIUTI&&!v.esito&&live5()?AIUTI.prossimo(v,LS.get('sq_aiuti',{})):null;
 const lez=APP.lezione&&!live5()?lezione5e(v):null;
 const nuoveDa=righeNuove5e(v.log);
 const fase5e=dadoNem&&!v.esito||passi5e.some(x=>scontro5eAttivo()?.creature?.[x.a]?.lato!=='pg')?'mostri':'eroi';
 if(window.SQ_SCONTRO_V4)annunciaFase5e(v,fase5e);
 /* v4: «Vittoria» solo quando l'ultimo dado si è fermato */
 const dadiInVolo=document.documentElement.dataset.ui==='aaa'&&v.esito&&!live5()&&window.SQ_DADO3D?.inCoda?.()>0;
 if(dadiInVolo){window.SQ_DADO3D.soloUltimi?.(2);clearTimeout(vScontro5e.t);vScontro5e.t=setTimeout(render,400)}
 if(NG&&mio())v.borsa=NG.borsa(mio().lumite);
 if(document.documentElement.dataset.ui==='aaa'&&window.SQ_SCONTRO_V4){try{return SQ_SCONTRO_V4.vista(dadiInVolo?{...v,esito:null,tuoTurno:false,turnoDiPg:false}:v,{titolo:dadiInVolo?'Ultimo colpo':statoTit,dadoNemico:!!dadoNem&&!v.esito,fase:fase5e,ultimo:dadiInVolo||statoTit==='Ultimo colpo',div,pan,piana:!window.SQ_SCENA4?.acceso?.(scontro5eAttivo()?.mappa?.strato??0,location.search),sc:scontro5eAttivo(),
  messaggio:v.tuoTurno&&!v.esito&&v.selezione?`<div class="arena-msg arena-scelta"><span>${esc(v.messaggio||'Tocca di nuovo per confermare.')}</span><button class="bt sang" data-u="s5e_conferma">${v.selezione.tipo==='muovi'?'Vai qui':v.selezione.tipo==='attacca'?'Colpisci':'Conferma'}</button></div>`:v.messaggio||v.avviso?`<div class="arena-msg${v.messaggio?'':' arena-avviso'}">${esc(v.messaggio||v.avviso)}</div>`:visioneLotta(v)||(!dadoNem&&!ai&&!lez&&SQ_SCONTRO_V4.guida(v)?`<div class="arena-msg arena-guida" role="status">${esc(SQ_SCONTRO_V4.guida(v))}</div>`:''),
  consiglio:lez?`<div class="arena-ai lezione" role="status"><b>${esc(lez.titolo)}</b> ${esc(lez.testo)}</div>`:ai?`<div class="arena-ai"><span><b>${esc(ai.titolo)}</b> ${esc(ai.testo)} </span><button class="bt-mini" data-u="aiuto_ok:${ai.id}">Capito</button><button class="bt-mini" data-u="aiuto_off">Basta consigli</button></div>`:'',
  fine:v.esito&&!dadiInVolo&&!live5()?(lez?`<button type="button" class="sv4-fine" data-u="${v.esito==='vittoria'?'s5e_esci':'tutorial'}">${v.esito==='vittoria'?'Scegli il tuo eroe':'Riprova'}</button>`:`<button type="button" class="sv4-fine" data-u="s5e_nuovo">Nuovo scontro</button>`):'',
  attesa:attesaTurno(v),codice:live5()&&!NET.LOCALE?APP.code:'',scossa:!!window.SQ_DADO3D?.scossaAttiva?.(),suono:SFX.on,esci:!live5(),intero:document.fullscreenEnabled?!!document.fullscreenElement:null,zaino:zainoScontroV4(scontro5eAttivo(),v),master:foglioMaster(v),sussurro:sussurriStanza().length>0,alleato:v.tuoTurno?'':alleatoScontroV4(scontro5eAttivo())})}catch(e){console.error('scontro v4',e)}}
 let h=`<div class="arena5e">`;
 h+=`<div class="arena-top">
  <div class="arena-chi"><span class="arena-giro">${glT('round','Giro '+v.round)}</span><b>${statoTit}</b>${!v.esito?`<span class="arena-ob">${obiettivo5e(v)}</span>`:''}${!v.esito&&v.tuoTurno?`<span class="arena-ris">${glT('movimento','Passi')} <b>${r.movimento}</b> · ${glT('azione','Azione')} <b>${r.azione?'✓':r.attacchiRimasti>0?r.attacchiRimasti+'×':'—'}</b></span>`:''}</div>
  <div class="arena-util">
   <button class="bt-mini${window.SQ_DADO3D?.scossaAttiva?.()?' on':''}" data-u="toggle_scossa" aria-pressed="${window.SQ_DADO3D?.scossaAttiva?.()?'true':'false'}" title="Lanciare i dadi scuotendo il telefono">Scuoti: ${window.SQ_DADO3D?.scossaAttiva?.()?'sì':'no'}</button>
   <button class="bt-mini"${APP.lezione?' hidden':''} data-u="vista3d" title="Cambia visuale">${etichettaVista(vista3d||(innerWidth<640?'topdown':'iso'))}</button>
   <button class="bt-mini${pan==='cronaca'?' on':''}" data-u="s5e_pannello:cronaca">Cronaca</button>
   ${!live5()?`<button class="bt-mini" data-u="s5e_esci">Esci</button>`:''}
  </div>
 </div>`;
 h+=`<div class="arena-body">
  <div class="arena-mappa">
   <div class="board3d-wrap"><div id="board3d-s5e" style="width:100%;height:100%"></div></div>
   ${v.tuoTurno&&!v.esito&&v.selezione?`<div class="arena-msg arena-scelta"><span>${esc(v.messaggio||'Tocca di nuovo per confermare.')}</span><button class="bt sang" data-u="s5e_conferma">${v.selezione.tipo==='muovi'?'Vai qui':v.selezione.tipo==='attacca'?'Colpisci':'Conferma'}</button></div>`:v.messaggio||v.avviso?`<div class="arena-msg${v.messaggio?'':' arena-avviso'}">${esc(v.messaggio||v.avviso)}</div>`:visioneLotta(v)}
   ${lez?`<div class="arena-ai lezione" role="status"><b>${esc(lez.titolo)}</b> ${esc(lez.testo)}</div>`:ai?`<div class="arena-ai"><b>${esc(ai.titolo)}</b> ${esc(ai.testo)} <button class="bt-mini" data-u="aiuto_ok:${ai.id}">Capito</button><button class="bt-mini" data-u="aiuto_off">Basta consigli</button></div>`:''}
   <div class="arena-leg"><span><i class="lg-v"></i>muovi</span><span><i class="lg-r"></i>attacca</span><span><i class="lg-n"></i>nebbia</span><span><i class="lg-o"></i>turno</span></div>
   ${pan==='cronaca'?`<div class="arena-drawer"><div class="arena-drawer-h"><span>Cronaca dello scontro</span><button class="bt-mini" data-u="s5e_pannello:cronaca">✕</button></div><div class="arena-drawer-b">${v.log.slice(-14).reverse().map((t,i)=>`<div class="xs${i<Math.max(1,v.log.length-nuoveDa)?' nuova':''}" style="padding:4px 0;border-bottom:1px solid var(--bronze-soft)">${esc(t)}</div>`).join('')}</div></div>`:''}
   ${pan==='azioni'&&!v.esito&&v.tuoTurno?`<div class="arena-drawer"><div class="arena-drawer-h"><span>Tutte le mosse</span><button class="bt-mini" data-u="s5e_pannello:azioni">✕</button></div><div class="arena-drawer-b">
    ${div.prioritarie.length?`<div class="arena-sub">Poteri e magie</div><div class="arena-grid lunga">${div.prioritarie.map(a=>mossa5e(a,v,true)).join('')}</div>`:''}
    ${div.manovre.length?`<div class="arena-sub">Manovre tattiche</div><div class="arena-grid">${div.manovre.map(a=>`<button class="bt leg full" data-u="s5e:${a.k}" aria-pressed="${v.modo===a.k}" ${a.ok?'':'disabled'}>${esc(a.n)}</button>`).join('')}</div>`:''}
   </div></div>`:''}
  </div>
  <aside class="arena-dock">
   <div id="fascia5e-slot"></div>
   ${v.esito&&!live5()?(lez?`<button class="bt sang full" data-u="${v.esito==='vittoria'?'s5e_esci':'tutorial'}">${v.esito==='vittoria'?'Scegli il tuo eroe':'Riprova'}</button>`:`<button class="bt sang full" data-u="s5e_nuovo">Nuovo scontro</button>`):''}
   ${!v.esito&&v.tuoTurno?`
    ${div.prioritarie.length?`<div class="arena-poteri" data-scorri="poteri">${div.prioritarie.map(a=>mossa5e(a,v)).join('')}</div>`:''}
    <div class="arena-hotbar">
     <button class="bt leg" data-u="s5e:scatto" ${!r.azione?'disabled':''}>Scatto</button>
     <button class="bt leg" data-u="s5e:disimpegno" ${!r.azione?'disabled':''}>Disimpegno</button>
     <button class="bt leg" data-u="s5e:schivata" ${!r.azione?'disabled':''}>Schivata</button>
     ${(div.prioritarie.length+div.manovre.length)?`<button class="bt${pan==='azioni'?' on':''} arena-more-btn" data-u="s5e_pannello:azioni">Altro (${div.prioritarie.length+div.manovre.length})</button>`:''}
     <button class="bt sang arena-end-btn" data-u="s5e:fine">Fine turno</button>
    </div>
    <div class="arena-desk-extra">
     ${div.prioritarie.length?`<div class="arena-sub">Poteri e magie</div><div class="arena-grid">${div.prioritarie.map(a=>mossa5e(a,v)).join('')}</div>`:''}
     ${div.manovre.length?`<div class="arena-sub">Manovre</div><div class="arena-grid g3">${div.manovre.map(a=>`<button class="bt leg full" data-u="s5e:${a.k}" aria-pressed="${v.modo===a.k}" ${a.ok?'':'disabled'}>${esc(a.n)}</button>`).join('')}</div>`:''}
     <div class="arena-sub">Ultime azioni</div>
     <div class="arena-log-mini">${v.log.slice(-5).reverse().map(t=>`<div class="xs" style="padding:3px 0;border-bottom:1px solid var(--bronze-soft);color:var(--ink-2)">${esc(t)}</div>`).join('')}</div>
    </div>`:`<p class="xs mut" style="margin:4px 2px;text-align:center">${v.esito?'Scontro concluso.':'Tocca un alleato per la scheda.'}</p>`}
  </aside>
 </div></div>`;
 return h;
}
/* rompicapo delle stanze (js/enigmi.js): lo apre chi si mette al lavoro, sul suo telefono; le mosse le fa chi ospita */
function apriEnigma5e(id){const v=vista5();if(v?.tuoTurno)APP.enigma={id,chi:v.turnoId,visto:false,da:Date.now()}}
function enigma5e(){
 const EN=window.SQ_ENIGMI,a=APP.enigma,v=a&&vista5();if(!EN)return;
 const chiudi=()=>{APP.enigma=null;if(EN.aperto())EN.mostra(null)};
 if(!a){if(EN.aperto())EN.mostra(null);return}
 const i=v&&APP.tab==='gioco'&&window.SQ_ESPLORA5E.enigmaDi(scontro5eAttivo(),scontro5eAttivo()?.creature?.[a.chi],a.id);
 if(!i&&a.visto||!v||v.esito||(!i?.e.fatto&&(!v.tuoTurno||v.turnoId!==a.chi))||!a.visto&&!(i&&(i.passi||i.e.fatto))&&Date.now()-a.da>4000)return chiudi();
 if(!a.visto&&!(i&&(i.passi||i.e.fatto)))return; /* un mostro addosso può far perdere il gesto: finché non si comincia davvero non si apre niente */
 a.visto=true;
 const manda5=(k)=>{if(live5())manda({type:'s5e',k:'bottone',tipo:k});else if(S5D&&APP.scontro5e)S5D.bottone(APP.scontro5e,k);render()};
 EN.mostra({chiave:(scontro5eAttivo().mappa.id||'')+a.id,...i,premio:i.e.fatto?i.vinto:i.premio},{mossa:m=>manda5(`enm:${a.id}:${JSON.stringify(m)}`),indizio:()=>manda5('enc:'+a.id),gesto:()=>manda5('eni:'+a.id),lascia:()=>{chiudi();render()}})}
function tocca5e(cell){
 if(liberaPassi5e())return render(); /* il tocco era su figure ancora ferme alla mossa prima: prima arrivano tutti, poi si sceglie */
 /* chi è già caduto ma aspetta il suo dado non è una casella libera: non ci si cammina e non lo si colpisce di nuovo */
 if(pedine5ePrima.some(p=>p.cade&&p.x===cell.x&&p.y===cell.y)&&window.SQ_DADO3D?.sospesi?.().length){toast('Aspetta: il dado sta ancora rotolando.');return}
 {const v=vista5(),q=v?.selezione,o=q?.tipo==='luogo'&&q.x===cell.x&&q.y===cell.y&&v.luogo?.cose.find(o=>o.tipo==='enigma'&&o.celle.some(k=>k.x===cell.x&&k.y===cell.y));if(o)apriEnigma5e(o.id)}
 if(live5()){if(!vista5()?.tuoTurno)return;SFX.play('tocca',.25);manda({type:'s5e',k:'tocca',x:cell.x,y:cell.y});return render()}if(!APP.scontro5e||!S5D)return;S5D.tocca(APP.scontro5e,{x:cell.x,y:cell.y});SFX.play('tocca',.25);render()}
/* i posti da riprendere: prima chi si è staccato, poi chi risulta collegato (serve un secondo tocco) */
function chiSei(s){
 const r=Object.values(s.pgs).filter(x=>x&&x.stato!=='morto'&&(x.owner!==DEV||live5()&&!s.membri.includes(x.id))).map(p=>({p,via:!s.membri.includes(p.id)||C.assente(s,p.id)})).sort((a,b)=>b.via-a.via);
 return r.map(({p,via})=>`<button class="carta${via?' libero':''}" data-u="riprendi:${esc(p.id)}" data-via="${via?1:0}">${voltoV4(p)}<b>${esc(p.nome)}</b><span class="xs">${via?'ti aspetta':'collegato da un altro telefono'}</span></button>`).join('');
}
/* a scontro cominciato non c'è la pagina con i posti: si sceglie qui sopra la mappa, e si gioca subito */
function rientroLotta(){
 const s=S(),serve=!!(s&&APP.mode!=='home'&&APP.tab==='gioco'&&live5()&&!mio()&&!APP.guarda);let e=$('#rientro');
 if(!serve){e?.remove();return}
 const h=`<div class="ri-c" role="dialog" aria-label="Rientra nella partita"><h2>Lo scontro è in corso: chi sei?</h2><p>Tocca il tuo eroe e riprendi a giocare da dove eri.</p><div class="pick">${chiSei(s)}</div><div class="row">${APP.inAttesa?`<p>${esc(APP.miei[APP.inAttesa]?.nome||'')} si siede appena finisce lo scontro.</p>`:'<button type="button" class="bt leg" data-u="tab:scheda">Sono nuovo: creo il personaggio</button>'}<button type="button" class="bt leg" data-u="guarda">Guardo soltanto</button></div></div>`;
 if(!e){e=document.createElement('div');e.id='rientro';document.body.appendChild(e)}if(e._h!==h){e._h=h;e.innerHTML=h}
}
function entraBox(){
 const s=S(),liberi=Object.values(APP.miei).filter(p=>!s.membri.includes(p.id)&&p.stato!=='morto');
 if(mio())return '';
 const blocco=chiSei(s)?`<div class="mat"><div class="tit">Giocavi già? Riprendi il tuo posto</div><div class="pick">${chiSei(s)}</div></div>`:'';
 if(!liberi.length)return blocco+`<div class="mat"><div class="tit">Siediti al tavolo</div><div class="carta"><p class="sm" style="margin:0 0 8px">Prima crea il tuo ${PGN}.</p><button class="bt full sang" data-u="tab:scheda">Crea il personaggio</button></div></div>`;
 return blocco+`<div class="mat"><div class="tit">Scegli chi porti al tavolo</div><div class="pick">${liberi.map(p=>`<button class="carta" data-u="unisci:${esc(p.id)}">${ritratto(p)}<b>${esc(p.nome)}</b><span class="xs">liv ${is5e(p)?p.livello||1:lv(p)}</span></button>`).join('')}</div><button class="bt full mt" data-u="nuovo_pg">Crea un ${PGN} nuovo</button></div>`;
}

/* ---------- città ---------- */
/* v4 (?ui=aaa): campo, città, scena e diario dentro .st4, stile in css/storia-v4.css */
const st4=(k,h)=>`<div class="st4 st4-${k}">${h}</div>`;
function vCitta(){
 const s=S(),c=s.c,cap=C.cap(s,c.cap),p=mio(),m=s.membri.map(id=>s.pgs[id]).filter(x=>x&&x.stato!=='morto');
 if(!cap)return vEpilogo();
 const rit=V2&&c.ritorno&&c.ritorno.cap===c.cap,campo=cap.sosta==='campo',prima=C.cap(s,c.cap-1),stratoCampo=campo&&prima?prima.strato:cap.strato,nomeCampo=(STRATI[stratoCampo]||{}).n||'';
 /* v2: il prossimo capitolo si scopre solo posando il gettone; qui si vede il riepilogo di quello appena chiuso */
 const U=V2?c.ultimo:null,segreto=V2;
 let h=`<div class="hero">${vignetta(VS[stratoCampo],stratoCampo)}<div class="tx"><p>${campo?'Accampamento'+(nomeCampo?' · '+esc(nomeCampo):''):segreto?(c.cap?'Ritorno ad Aldrenn':'Aldrenn'):'Capitolo '+(c.cap+1)+' di '+C.CAP.length}</p><h1>${esc(rit?'Il fuoco spento':segreto?(U?'Fine di «'+U.titolo+'»':'La discesa'):cap.titolo)}</h1></div></div>`;
 if(rit)h+=`<div class="carta storia" style="margin-bottom:12px"><div class="tx">Vi risvegliate accanto a un fuoco spento. Qualcuno vi ha trascinati fin qui e si è tenuto metà della lumite. Quello che vi ha battuti è ancora dove l'avete lasciato.</div></div>`;
 if(U&&!rit)h+=`<div class="carta" style="margin-bottom:12px"><b>Com'è andata · capitolo ${U.n} di ${C.CAP.length}</b>${U.scoperte.length?`<ul class="sm" style="margin:6px 0 0;padding-left:18px">${U.scoperte.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}<p class="sm" style="margin:6px 0 0">${U.caduti.length?'Non tutti sono tornati: '+esc(U.caduti.join(', '))+'.':'Siete tutti vivi. Per ora basta così.'}</p></div>`;
 if(campo&&!rit)h+=`<div class="carta" style="margin-bottom:12px"><b>L'accampamento</b><p class="sm" style="margin:4px 0 0">Il capitolo è chiuso, ma non si risale: ${stratoCampo===0?'i Ceneri del Concilio sorvegliano le uscite delle cantine, e chi risale adesso dovrà rispondere a domande':'la superficie è troppo lontana'}. Avete acceso un fuoco al bordo ${nomeCampo?esc(/^Il /.test(nomeCampo)?'del '+nomeCampo.slice(3):'di '+nomeCampo):'di questo strato'}. Qui ci si cura e si calma la mente, si compra dal mercante che segue le compagnie e si decide come proseguire. Quando ognuno posa il gettone, la discesa riprende. Ad Aldrenn si torna solo alla fine di ogni atto.</p></div>`;
 else if(V2&&c.cap>0&&!rit)h+=`<div class="carta" style="margin-bottom:12px"><b>Ritorno ad Aldrenn</b><p class="sm" style="margin:4px 0 0">Finito l'atto, la compagnia risale in città. Qui ci sono il santuario, il mercato, la sede e la fucina. Dal prossimo capitolo si scende di nuovo e ci si accampa giù.</p></div>`;
 if(!segreto||!c.cap&&!rit)h+=`<div class="carta storia"><div class="tx">${esc(segreto?'Aldrenn è una città ricca e ordinata che brucia lumite senza chiedersi cosa sia. Qualcuno vi ha mandato a chiamare. Cosa vi aspetta laggiù lo scoprirete quando tutti avranno posato il gettone.':c.cap===0?'Aldrenn. La piattaforma del Taglio. Il vento che sale dal basso sa di ferro.':cap.sinossi)}</div>${c.descr?`<p class="sm" style="color:var(--mut);margin:8px 2px 0">${esc(c.descr)}</p>`:''}</div>`;
 if(p&&is5e(p)&&NG&&p.stato!=='morto')h+=NG.porta(datiNegozio(p,s,campo));
 h+=`<div class="sec">La compagnia</div>`+party();
 if(!m.length&&Object.keys(s.pgs||{}).length)h+=`<div class="carta" style="margin-bottom:12px"><b>Nessuno è rimasto.</b><p class="sm" style="margin:4px 0 0">Tutta la compagnia è perduta. Create nuovi ${PGN==='personaggio'?'personaggi':'condannati'} in Scheda e sedetevi: si riparte da questo capitolo.</p></div>`;
 h+=entraBox();
 h+=cresciBox(s,p);
 h+=notteBox(s,p);
 if(p){const qui=m.filter(x=>!C.assente(s,x.id)||c.pronti[x.id]),np=qui.filter(x=>c.pronti[x.id]).length,pronto=!!c.pronti[p.id];
  /* il banco sta sotto il gettone e quasi nessuno ci arriva: senza armature nuove si perde quasi il doppio degli scontri */
  const cons=is5e(p)&&!pronto?window.SQ_MERCATO5E?.consiglio?.(p,{campo:!!campo}):null;
  if(cons)h+=`<div class="carta consiglio"><div class="row sp"><span><b>${esc(p.nome)} può difendersi meglio.</b> ${esc(cons.nome)}: +${cons.piu} all'armatura.</span>${bt({type:'compra5e',pid:p.id,k:cons.k},`Compra, ${cons.prezzo} lumite`,'leg')}</div></div>`;
  h+=`<div class="mat"><div class="tit">${rit?'Si ritenta':campo?'Si riparte':'Si scende'} quando tutti hanno posato il gettone</div><div class="carta" style="text-align:center"><div class="nm">${rit?'Tornate a finire lo scontro':campo?'Riprendete la discesa':'Scendete nel Baratro'}</div><div class="gettoni" style="justify-content:center;min-height:30px">${m.filter(x=>c.pronti[x.id]).map(get).join('')}</div><p class="xs" style="color:var(--mut)">${np} di ${qui.length} pronti</p>${pronto?aspettiamo(s,qui.filter(x=>!c.pronti[x.id]),p):''}${chiManca(s)}${bt({type:'pronto',pid:p.id},pronto?'Riprendi il gettone':`${ico('u_pronto','')}Posa il gettone`,pronto?'leg full':'sang full')}</div></div>`;
  const sede=s.sede||{},cassa=s.cassa||0;
  if(s.c&&!s.c.cap)h+=`<div class="carta"><div class="row sp"><b>Modalità Onore: ${s.onore?'attiva':'spenta'}</b>${bt({type:'onore',pid:p.id},s.onore?'Spegni':'Attiva','leg')}</div><p class="xs" style="margin:4px 0 0;color:var(--mut)">Con l'Onore, se cade tutta la compagnia la campagna finisce. Si sceglie solo prima del primo capitolo.</p></div>`;
  if(!campo)h+=`<div class="sec">La sede della compagnia</div><div class="carta cassa"><div class="row sp"><b>Cassa comune: ${ico('c_lumite','')}${cassa}</b><span class="row">${bt({type:'versa',pid:p.id,n:50},'Versa 50','leg',p.lumite<50)}${bt({type:'versa',pid:p.id,n:200},'Versa 200','leg',p.lumite<200)}</span></div><p class="xs" style="margin:4px 0 0;color:var(--mut)">Un quinto di ogni bottino va qui. Si spende per la sede e per riportare indietro i caduti.</p></div>
  <div class="banco sede">${Object.entries(SEDE).filter(([k])=>!(V2&&k==='armeria')).map(([k,e])=>{const l=sede[k]||0;return `<div class="carta"><div class="nm">${esc(e.n)} <span class="xs">${'◆'.repeat(l)}${'◇'.repeat(3-l)}</span></div><div class="ds">${esc(santuario(l?e.liv[l-1]:e.t))}</div>${l<3?`<div class="row sp"><span class="prezzo">${ico('c_lumite','')}${e.costi[l]}</span>${bt({type:'costruisci',pid:p.id,edificio:k},l?'Migliora':'Costruisci','',cassa<e.costi[l])}</div>`:'<p class="xs">Completo</p>'}</div>`}).join('')}</div>`;
if(is5e(p)&&window.SQ_ALBERO)h+=`<div class="sec">${campo?"L'incudine da campo":'La fucina'}</div><div class="carta"><div class="row sp"><span><b>Armi, armature e magie</b><p class="xs" style="margin:2px 0 0;color:var(--mut)">Da +1 a +3, in lumite.${sede.fucina?` La fucina toglie ${sede.fucina*10}% al prezzo.`:''}</p></span><button class="bt sang" data-u="albero:${esc(p.id)}:armi">Potenzia</button></div></div>`;else if(sede.fucina&&!campo)h+=`<div class="sec">La fucina</div><div class="banco">${['arma','armatura'].filter(sl=>p[sl]).map(sl=>{const o=OGGETTI[p[sl]],base=o.base||p[sl],liv=o.liv||0,c=Math.round((OGGETTI[base].prezzo||20)*.5*(liv+1))+20;return `<div class="carta rar-b r${o.rar||0}">${ico('o_'+p[sl])}<div class="nm">${esc(o.n)}</div><div class="ds">${liv>=3?'Al massimo.':liv>=sede.fucina?`Serve la fucina di livello ${liv+1}.`:`Diventa +${liv+1}.`}</div>${liv<3&&liv<sede.fucina?`<div class="row sp"><span class="prezzo">${ico('c_lumite','')}${c}</span>${bt({type:'potenzia',pid:p.id,slot:sl},'Potenzia','',p.lumite<c)}</div>`:''}</div>`}).join('')}</div>`;
  const caduti=s.membri.map(id=>s.pgs[id]).filter(x=>x&&x.stato==='caduto');
  const pt=SQ.ecoPt(p),ct=Math.round(pt*8*[1,.7,.4,0][sede.infermeria||0]);
  if(caduti.length)h+=`<div class="sec">I caduti</div>${caduti.map(x=>`<div class="carta"><div class="row sp"><span><b>${esc(x.nome)}</b> non respira. ${V2?'Il santuario':'Il tempio'} lo può chiamare indietro per nome.</span>${bt({type:'resuscita',pid:x.id},`Riporta indietro · ${40*SQ.lvl(x)} dalla cassa`,'sang',cassa<40*SQ.lvl(x))}</div></div>`).join('')}`;
  h+=`<div class="sec">${campo?'Il fuoco del campo':(V2?'Il santuario di Aldrenn':'Il tempio della Corda')}</div><div class="carta"><div class="row" style="flex-wrap:nowrap">${ico('s_riposo','ic')}<p class="sm" style="margin:0">${is5e(p)?'Cura le ferite e riporta l\'Eco al massimo: 8 lumite ogni 3 punti di Eco persi.':"Cura le ferite. Togliere l'Eco costa 8 lumite a punto."} Hai <b>${p.lumite}</b> lumite.</p></div><div class="row mt">${bt({type:'tempio',pid:p.id},`Riposa · ${ct}`,'')}${p.cicatrice?bt({type:'cicatrice',pid:p.id},`Purifica cicatrice · ${60*p.cicatrice}`,'leg'):''}</div></div>`;
  if(!is5e(p)||!NG){
  const T={arma:'Armi',armatura:'Armature',consumo:'Consumabili',reliquia:'Reliquie'},lista=SQ.negozio(s);
  h+=`<div class="sec">${campo?'Il mercante del campo':'Il mercato dei debiti'}</div><div class="schede">${Object.keys(T).map(t=>`<button data-u="neg:${t}" aria-pressed="${APP.negozio===t}">${T[t]}</button>`).join('')}</div>`;
  h+=`<div class="banco">${lista.filter(id=>OGGETTI[id].tipo===APP.negozio).map(id=>{const o=OGGETTI[id],pr=SQ.prezzo(id,false,p);return `<div class="carta rar-b r${o.rar||0}">${ico('o_'+id)}${rarita(o)}<div class="nm">${esc(o.n)}</div><div class="ds">${esc(descrOgg(o))}</div><div class="row sp"><span class="prezzo">${ico('c_lumite','')}${pr}</span>${bt({type:'compra',pid:p.id,item:id},'Compra','',p.lumite<pr)}</div></div>`}).join('')}</div>`;}
 }
 return st4(campo?'campo':'citta',h);
}
function vEpilogo(){
 const s=S(),onore=s.c&&s.c.onoreCaduta;
 const fin=V2&&window.SQ_FINALI_V2&&!onore?window.SQ_FINALI_V2.selezionaFinale(s):null;
 const tit=onore?'Caduti con l\'Onore':(fin?fin.titolo:'Fine');
 const sub=fin?`Finale ${fin.n} di 31${fin.nascosto?' · Nascosto':fin.gruppo==='cosmico'?' · Cosmico':''} · ${s.nome}`:s.nome;
 const corpo=onore?"Nessuna corda scende a prendervi. Il Registro di Aldrenn segna i vostri nomi in rosso, e la lumite li prende tutti, uno per uno. Avete giocato con l'Onore: la storia della compagnia finisce qui.":(fin?fin.testo:"La campagna è conclusa. Quello che avete scelto laggiù resta inciso nella lumite.");
 const EP=V2&&window.SQ_EPILOGO_V2,e=EP?EP.epilogo(s,fin):{fili:[],eroi:[],numeri:[],senzaNome:''},indole=fin&&!e.senzaNome&&!['C','cosmico'].includes(fin.gruppo)&&C.indole(s)?SQ_INDOLE_V2.MODI[C.indole(s)].fine:'';
 APP.racconto=EP?EP.racconto(s,fin,tit,corpo):'';
 return st4('epilogo',`<div class="hero ep-testa">${vignetta('coro',5,'',fin&&IMG?.ha?.('finale_'+fin.id)?'finale_'+fin.id:V2&&IMG?.ha?.('m_l_appello')?'m_l_appello':undefined)}<div class="tx"><p>${esc(sub)}</p><h1>${esc(tit)}</h1></div></div>
 <div class="ep-corpo"><p class="ep-fine">${esc(corpo)}</p>${fin?.perdita?`<p class="ep-perdita"><b>Avete perduto</b> ${esc(fin.perdita)}</p>`:''}
 ${e.fili.length?`<h2>Quello che resta laggiù</h2><ul class="ep-fili">${e.fili.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
 <h2>Chi eravate</h2>${indole?`<p class="ep-indole">${esc(indole)}</p>`:''}${e.senzaNome?`<p class="ep-indole">${esc(e.senzaNome)}</p>`:''}
 ${EP?`<ul class="ep-eroi">${e.eroi.map(x=>{const p=s.pgs[x.id];return `<li>${ritrattoPg5e(p.id)||''}<div><b>${esc(x.nome)}</b>${x.testo?`<p>${esc(x.testo)}</p>`:''}</div></li>`}).join('')}</ul>`:party()}
 ${e.numeri.length?`<p class="ep-numeri">${e.numeri.map(([n,t])=>`<span><b>${n}</b> ${esc(t)}</span>`).join('')}</p>`:''}
 ${APP.racconto?`<button type="button" class="bt sang ep-manda" data-u="racconto">Manda il racconto agli amici</button>`:''}</div>
 <details class="ep-diario"><summary>Le ultime righe del diario</summary><ul class="log">${s.log.slice(0,20).map(li).join('')}</ul></details>`);
}

/* ---------- scena: carta della storia + mano di scelte ---------- */
const AI_TABS=[['azione','Azione'],['dialogo','Dialogo'],['scena','Scena']];
/* Il Baratro: capitolo canonico attivo. Lo sceglie l'host, il tavolo improvvisa dentro. */
function aiVaultStato(){const s=S();if(!s)return null;return C.aiVault?C.aiVault(s):null;}
function aiVaultCapitoli(){return (C.VAULT&&C.VAULT.capitoli)||[];}
/* Personaggi: chi è in scena adesso (scena classica o scena del vault), poi gli altri PNG. */
function aiPersonaggi(){
 const s=S(),v=aiVaultStato(),vedi=[];
 const aggiungi=(nome,id,vault)=>{const n=String(nome||'').trim();if(!n)return;
  if(vedi.some(x=>x.nome.toLowerCase()===n.toLowerCase()))return;
  vedi.push({nome:n,id:id||null,vault:!!vault});};
 if(v&&v.cap){const vs=C.vaultScena(v.scena);
  if(vs)(vs.dialogo||[]).forEach(d=>aggiungi(d.nome,null,true));}
 const inScena=(C.personaggiInScena?C.personaggiInScena(s):[])||[];
 inScena.forEach(p=>aggiungi(p.id||p.nome,p.id||null,false));
 const dentro=vedi.map(p=>({chiave:p.vault?'v:'+p.nome:(p.id||p.nome),nome:p.nome,id:p.id,ruolo:p.id&&C.PNG[p.id]?C.PNG[p.id].ruolo:'',vault:p.vault}));
 /* v2: solo chi è già comparso nei capitoli chiusi, altrimenti l'elenco racconta la trama in anticipo */
 const passati=V2&&s?JSON.stringify(C.CAP.slice(0,s.c?.cap||0)):null;
 const resto=Object.keys(C.PNG||{}).filter(id=>!vedi.some(x=>x.id===id)&&(passati===null||passati.includes(C.PNG[id].nome))).map(id=>({chiave:id,nome:C.PNG[id].nome,id,ruolo:C.PNG[id].ruolo,vault:false}));
 return {inScena:dentro,tutti:resto};}
/* Chi c'è in scena adesso: pulsanti «Parla con…». */
function aiPersoneInScena(){
 const s=S(),v=aiVaultStato(),out=[],push=(nome,vault,chiave)=>{if(!nome)return;
  if(out.some(x=>x.nome.toLowerCase()===String(nome).toLowerCase()))return;
  out.push({nome,chiave:chiave||(vault?'v:'+nome:nome),vault:!!vault});};
 if(v&&v.cap){const vs=C.vaultScena(v.scena);
  if(vs)(vs.dialogo||[]).forEach(d=>push(d.nome,true));}
 const inScena=(C.personaggiInScena?C.personaggiInScena(s):[])||[];
 inScena.forEach(p=>push(C.PNG[p.id]?C.PNG[p.id].nome:p.nome,false,p.id));
 return out.slice(0,8);}
const AI_KEY_URL='https://aistudio.google.com/apikey';
function chiaveBox(breve){
 const k=getGeminiKey(),err=APP.aiProva;
 return (breve?'':`<p class="xs" style="margin:6px 0;color:var(--mut)">Stato: <b>${k?(APP.aiProva&&!APP.aiProva.ok?'Chiave salvata ma non funziona':'Chiave salvata: Master IA attivo'):'Regista offline (nessuna chiave)'}</b>. Serve solo sul telefono di chi apre il tavolo. Resta su questo telefono, non va online. Con la chiave il Master parla, risponde e muove i capi.</p>`)
 +`<ol class="xs" style="margin:4px 0 8px 18px;padding:0;color:var(--mut);line-height:1.5"><li>Apri <a href="${AI_KEY_URL}" target="_blank" rel="noopener">aistudio.google.com/apikey</a> col tuo account Google.</li><li>Premi «Create API key» (gratis, niente carta).</li><li>Copia la chiave (inizia con AIza) e incollala qui sotto.</li></ol>`
 +`<label for="gemini-key" style="color:var(--mut)">Chiave API Gemini</label><input type="password" id="gemini-key" autocomplete="off" placeholder="AIza..." value="${esc(k)}" style="color:var(--carta)">`
 +`<div class="row mt" style="flex-wrap:wrap;gap:6px"><button class="bt" data-u="salva_key">Salva</button><button class="bt" data-u="prova_key" ${APP.aiProvaIn?'disabled':''}>${APP.aiProvaIn?'Provo…':'Prova chiave'}</button><button class="bt leg" data-u="cancella_key">Rimuovi</button></div>`
 +(err?`<p class="xs" style="margin:6px 0 0;color:${err.ok?'var(--sage)':'var(--crimson-l)'}">${esc(err.msg)}</p>`:'');
}
function aigmBox(){
 if(!AIGM)return '';
 const cfg=aiCfg(),tab=APP.aiTab||'azione',r=APP.aiRisposta;
 const chat=(S()?.c?.ai?.chat)||[];
 const v=aiVaultStato(),caps=aiVaultCapitoli();
 let h=`<div class="carta mt"><div class="sec" style="margin-top:0">Master IA</div>`;
 /* v2: il capitolo lo decide la storia; il selettore (spoiler e salto di capitolo) solo per chi ospita con ?master */
 if(caps.length&&host()&&(!V2||/[?&]master(=|&|$)/.test(location.search))){
  h+=`<div class="row" style="gap:6px;margin:6px 0"><select id="ai-vault" style="flex:1" ${host()?'':'disabled'}><option value="" ${!v||!v.cap?'selected':''}>— Nessun capitolo canonico —</option>${caps.map(c=>`<option value="${esc(c.id)}" ${v&&v.cap===c.id?'selected':''}>${esc(c.id)} · ${esc(c.titolo||'')}</option>`).join('')}</select><button class="bt" data-u="ai-vault">Applica</button></div>`;
  if(!host())h+=`<p class="xs" style="color:var(--mut);margin:0 0 6px">L’host sceglie il capitolo canonico: il tavolo improvvisa dentro quel capitolo.</p>`;
 }
 if(host()&&!getGeminiKey())h+=`<details class="mt" style="margin:0 0 6px"><summary class="xs" style="color:var(--crimson-l)">Senza Gemini le risposte sono semplici. Tocca per attivarlo.</summary>${chiaveBox()}</details>`;
 else if(r&&r.sorgente==='fallback')h+=`<p class="xs" style="color:var(--crimson-l);margin:0 0 6px">${esc(window.SQ_AIPROV?.ultimoErrore||'Gemini non ha risposto o la risposta non era valida')}. Ho usato il Regista offline.</p>`;
 h+=`<div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">${AI_TABS.map(([k,n])=>`<button class="bt ${k===tab?'':'leg'}" style="font-size:12px;padding:5px 10px" data-u="ai-tab:${k}">${n}</button>`).join('')}</div>`;
 if(tab==='azione'){
  h+=`<div class="row" style="gap:8px"><input id="ai-ask" maxlength="200" placeholder="Cos'altro fate?" style="flex:1">${micBt('ai-ask')}<button class="bt" data-u="ai-azione" ${APP.aiLoading?'disabled':''}>${APP.aiLoading?'Attendi…':'Fai'}</button></div>`;
 }else if(tab==='dialogo'){
  const ppl=aiPersonaggi();
  h+=`<select id="ai-png" style="width:100%">${ppl.inScena.length?`<optgroup label="In scena">${ppl.inScena.map(p=>`<option value="${esc(p.chiave)}" ${APP.aiPng===p.chiave?'selected':''}>${esc(p.nome)}${p.ruolo?' — '+esc(p.ruolo):''}</option>`).join('')}</optgroup>`:''}${ppl.tutti.length?`<optgroup label="Già incontrati">${ppl.tutti.map(p=>`<option value="${esc(p.chiave)}" ${APP.aiPng===p.chiave?'selected':''}>${esc(p.nome)}${p.ruolo?' — '+esc(p.ruolo):''}</option>`).join('')}</optgroup>`:''}</select>`;
  h+=`<div class="row mt" style="gap:8px"><input id="ai-ask" maxlength="200" placeholder="Dite qualcosa al personaggio" style="flex:1">${micBt('ai-ask')}<button class="bt" data-u="ai-dialogo" ${APP.aiLoading?'disabled':''}>${APP.aiLoading?'Attendi…':'Parla'}</button></div>`;
 }else{
  h+=`<p class="xs" style="color:var(--mut);margin:0">Il Master riscrive l'atmosfera della scena. Prove, scelte ed esiti restano quelli scritti.</p><button class="bt full mt" data-u="ai-scena" ${APP.aiLoading?'disabled':''}>${APP.aiLoading?'Attendi…':'Riscrivi la scena'}</button>`;
 }
 if(r){
  if(r.canale==='dialogo'||r.battuta){
   const kp=String(APP.aiPng||'').replace(/^v:/,''),nome=C.PNG[kp]?.nome||kp||r.chi||'Personaggio';
   h+=`<div class="mt"><p class="sm" style="margin:6px 0"><b>${esc(nome)}:</b> «${esc(r.battuta)}»</p>`;
  }else if(r.narrazione){
   h+=`<div class="mt"><p class="sm" style="margin:6px 0">${esc(r.narrazione)}</p>`;
  }else if(r.testo){
   h+=`<div class="mt"><p class="sm" style="margin:6px 0">${esc(r.testo)}</p>`;
  }
  if(r.esito_tiro){const e=r.esito_tiro;h+=`<p class="xs" style="color:${e.ok?'var(--ottone2)':'var(--crimson-l)'};margin:4px 0"><b>${esc(r.richiesta_tiro?.abilita||'Prova')}</b>: ${esc(e.chi)} fa ${e.tot} contro ${e.cd}, ${e.ok?'riuscita':'fallita'}.${e.spunto?' <b>+2 alla prossima prova di questa scena.</b>':''}</p>`}
  else if(r.richiesta_tiro)h+=`<p class="xs" style="color:var(--ottone2);margin:4px 0">Tiro richiesto: ${esc(r.richiesta_tiro.abilita||'prova')}, servono almeno ${esc(r.richiesta_tiro.cd)} (Difficoltà)${glQ('cd')}</p>`;
  if(r.scartati&&r.scartati.length)h+=`<p class="xs" style="color:var(--ink-3);margin:4px 0">Scartato dal canone: ${esc(r.scartati.join(', '))}</p>`;
  if(Array.isArray(r.scelte_rapide)&&r.scelte_rapide.length)h+=`<div class="row mt" style="flex-wrap:wrap;gap:6px">${r.scelte_rapide.map((sc,i)=>`<button class="bt" style="font-size:12px;padding:4px 8px" data-u="ai-scelta:${i}">${esc(sc)}</button>`).join('')}</div>`;
  h+='</div>';
 }
 if(v&&v.cap){
  const cano=masterCanone(),sc=C.vaultScena(v.scena),cap=C.vaultApre(v.cap);
  h+=`<div class="mt" style="border-top:1px solid var(--ottone2);padding-top:6px"><div class="xs" style="color:var(--mut)">Canone attivo: <b>${esc(cap?cap.titolo||cap.id:v.cap)}</b> (${esc(v.cap)}) · scena ${esc(v.scena||'')}${cano.info&&cano.info.tagliati&&cano.info.tagliati.length?' · '+esc(cano.info.tagliati.join('; ')):''}</div>`;
  if(sc)h+=`<div class="xs" style="color:var(--mut);margin:4px 0"><b>${esc(sc.titolo||sc.id)}</b> — ${esc(String(sc.testo||'').slice(0,240))}</div>`;
  const ppl=aiPersoneInScena();
  if(ppl.length)h+=`<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">${ppl.map(p=>`<button class="bt leg" style="font-size:12px;padding:5px 9px" data-u="ai-parla:${esc(p.chiave)}">Parla con ${esc(p.nome)}</button>`).join('')}</div>`;
  h+=`</div>`;
 }
 if(chat.length){
  h+=`<div class="mt"><div class="xs" style="color:var(--mut);margin-bottom:4px">Diario del Master</div>`+chat.slice(-6).map(l=>`<p class="xs" style="margin:3px 0;color:var(--ink-2)">${l.chi?`<b>${esc(l.chi)}</b> `:''}${esc(l.testo)}</p>`).join('')+`</div>`;
 }
 if(!host())h+=`<p class="xs" style="color:var(--mut);margin:8px 0 0">Risponde il telefono di chi ha aperto il tavolo: se lì non c'è la chiave Gemini, risponde il Regista offline.</p>`;
 return h+'</div>';
}
/* ---------- Master IA: contesto, chiamata, conseguenze ---------- */
function masterStato(){
 const s=S();if(!s)return null;
 const capo=SQ.capo?SQ.capo(s):null;
 return {
  strato:s.strato,fase:s.c?.fase,eco:capo?.eco||0,lumite:capo?.lumite||0,
  party:(s.membri||[]).map(id=>s.pgs[id]).filter(Boolean).map(p=>({nome:p.nome,classe:p.classe,razza:p.razza,livello:p.livello,background:p.background,hp:p.hp,hpMax:p.hpMax||SQ.hpMax(p),eco:p.eco})),
  segni:Object.keys(s.c?.segni||{}),
  capitolo:(()=>{const cp=C.cap?C.cap(s,s.c?.cap|0):null;return cp?{n:(s.c?.cap|0)+1,titolo:cp.titolo,sinossi:cp.sinossi}:null})(),
  /* il diario del tavolo, così il Master ricorda cosa è appena successo */
  recenti:(s.log||[]).slice(0,6).reverse().map(l=>(l.chi?l.chi+': ':'')+String(l.txt||'').slice(0,160))
 };
}
function masterScena(){
 const sc=C.scena(S());
 if(!sc)return null;
 return {id:sc.id,titolo:sc.titolo,testo:sc.testo,scelte:C.scelte(S(),sc).map(o=>({t:o.t,prova:o.prova}))};
}
function masterMemo(){return C.aiMemo?C.aiMemo(S()):null}
/* Il canone della scena: capitolo del vault se attivo, altrimenti la scena classica. */
function masterCanone(){
 const v=aiVaultStato(),r=C.aiScenaCanone(S());
 if(!v||!v.cap)return{testo:r.testo,info:null};
 const cap=C.vaultApre(v.cap);
 return {testo:r.testo,info:{cap:v.cap,titolo:cap?cap.titolo:'',scena:v.scena,tagliati:r.tagliati||[]}};}
/* Il personaggio con cui si parla: scheda del gioco, voce del vault, sue battute in scena. */
function masterPersonaggio(chiave){
 if(!chiave)return null;
 if(String(chiave).startsWith('v:'))return C.aiPersona(String(chiave).slice(2),S());
 const p=C.PNG[chiave];if(!p)return null;
 return C.aiPersona(p.nome,S())||p;}

function masterOpz(canale,testo,pngId){
 const cfg=aiCfg();
 const cano=masterCanone(),canone=C.canone(),v=aiVaultStato();
 if(v&&v.cap){if(C.vaultSegni)Object.assign(canone.segni,C.vaultSegni());
  const cap=C.vaultApre(v.cap);if(cap)(cap.segni||[]).forEach(x=>{canone.segni[x]=1});}
 return {
  apiKey:getGeminiKey(),provider:cfg.provider,modello:cfg.modello,endpoint:cfg.endpoint,
  stato:masterStato(),scenaAncora:masterScena(),personaggio:masterPersonaggio(pngId),
  memo:masterMemo(),canone,canoneScena:cano.testo,
  testoGiocatore:testo||'',azioneGiocatore:testo||''
 };
}
async function masterChiedi(canale,testo,pngId){
 const opts=masterOpz(canale,testo,pngId);
 if(canale==='dialogo')return AIGM.chiediDialogo(opts);
 if(canale==='scena')return AIGM.narraScena(opts);
 return AIGM.chiediAzione(opts);
}
function masterTesto(res){
 if(!res)return '';
 if(res.canale==='dialogo'||res.battuta)return res.battuta||'';
 return res.narrazione||res.testo||'';
}
function masterNome(res,pngId){
 if(res&&res.canale==='dialogo'&&pngId){
  if(C.PNG[pngId])return C.PNG[pngId].nome;
  if(String(pngId).startsWith('v:'))return String(pngId).slice(2);
 }
 return 'Master IA';
}
/* Applica una risposta del Master: effetti ammessi, chat condivisa, broadcast. */
function masterApplica(res,pngId,domanda){
 const s=S();if(!s||!res)return;
 const out=C.applicaIA(s,res);
 if(res.esito_tiro&&res.esiti)res.narrazione=[res.narrazione,res.esito_tiro.ok?res.esiti.ok:res.esiti.ko].filter(Boolean).join(' ');
 const testo=masterTesto(res);
 if(testo){
  C.aiChat(s,{chi:masterNome(res,pngId),testo: testo+(out.length?' ['+out.join(', ')+']':'')});
  SQ._.log(s,testo,'mst',masterNome(res,pngId));
 }
 /* memoria di scena: cosa ha detto o fatto il tavolo e cosa è successo (prima la risposta finiva sotto «Giocatore») */
 if(domanda)C.aiMemoPush(s,'Giocatori',domanda);
 if(testo)C.aiMemoPush(s,res.canale==='dialogo'?masterNome(res,pngId):'Master',testo+(res.esito_tiro?` (${res.richiesta_tiro?.abilita||'prova'} ${res.esito_tiro.ok?'riuscita':'fallita'})`:''));
}
/* Richiesta dal tavolo: l'host risponde per conto di tutti e applica. */
async function rispostaMaster(m){
 const s=S();if(!s)return {type:'errore',e:'Partita non avviata'};
 const res=await masterChiedi(m.canale||'azione',m.testo||'',m.pngId);
 masterApplica(res,m.pngId,m.testo||'');
 cambiato();
 return {type:'ai_out',ris:res,pngId:m.pngId};
}
/* ---------- teatro della storia (js/teatro.js): che cosa si vede accanto al testo ---------- */
/* la figura dipinta di un eroe, la stessa dello scontro */
function figuraDi(p){const d=window.SQ_SCENA4?.dipinta({razza:p.razza,classe:p.classe,genere:p.genere,veste:p.veste},true),f='scontro/'+(d?d.file:'generici/umano-'+(p.genere==='f'?'donna':'uomo')+'-leggero');return {alto:d?d.alto:1.24,metri:Math.round((d?d.alto:1.24)/1.24*175)/100,fronte:f+'-fronte',retro:f+'-retro'}}
function vistaTeatro(){
 const T=window.SQ_TEATRO,s=S(),c=s?.c;
 if(!T||!V2||!T.acceso()||APP.mode==='home'||APP.tab!=='gioco'||APP.scontro5e||APP.tutorial||!c||c.fase!=='scena'||s.combat||s.combat5e||C.luogo(s)||vistaGioco())return null;
 const sc=C.scena(s);if(!sc)return null;
 const img=IMG.scena(sc)||'sfondo_'+String((s.strato??0)+1).padStart(2,'0'),reg=window.SQ_TEATRO_V2,riga=reg.SCENE[sc.id]||{};
 const eroi=s.membri.map(id=>s.pgs[id]).filter(p=>p&&p.stato!=='morto'&&p.stato!=='caduto').map(p=>({k:p.id,nome:p.nome,vita:Math.max(0,Math.min(1,p.hp/(SQ.hpMax(p)||1))).toFixed(2),...figuraDi(p)}));
 const voce=(sc.dialogo||[])[0],nome=riga.chi===undefined?voce?.nome:riga.chi,fig=nome&&reg.FIGURE[nome],npc=fig&&(!fig.provvisoria||fig.intera)?{...fig,nome}:null,e=c.esito;
 return {scena:sc.id,io:mio()?.id||null,miei:s.membri.filter(id=>s.pgs[id]?.owner===DEV),passi:c.passi?.scena===sc.id?c.passi.p:{},disegno:img,fondo:IMG.url(img),bordo:/^(sfondo|cap)_/.test(img),eroi,npc,
  battuta:voce?{nome:voce.nome,testo:'«'+C.testo(s,voce.battuta)+'»'}:riga.dice?{nome,testo:'«'+riga.dice+'»'}:null,ambiente:riga.guarda||((sc.ambiente||[])[0]?C.testo(s,sc.ambiente[0]):''),
  esito:e?{scelta:e.scelta,ok:!!e.ok,chi:eroi.find(x=>x.nome===e.chi)?.k||C.lettore(s)?.id,atto:T.attoScelta(sc.id,sc.scelte,e.scelta)}:null};
}
/* gioco di squadra (js/giochi.js): prende tutto lo schermo finché non finisce e chi guarda non tocca «Avanti» */
function vistaGioco(){
 const s=S();if(!window.SQ_GIOCHI||APP.mode==='home'||APP.tab!=='gioco'||APP.scontro5e||APP.tutorial||!s||!s.c||s.combat||s.combat5e||document.getElementById('prologo'))return null;
 const p=mio(),v=p&&p.stato==='ok'?C.vistaGioco(s,p.id):null;if(!v||!v.io)return null;
 const G=SQ_GIOCHI5E.def(v.id),art=f=>'art/'+f+'.webp';v.partita=v.id+'|'+s.c.seme;if(v.fine&&SQ_GIOCHI.letto(v.partita))return null;
 return {...v,fondo:G.fondo?art(G.fondo):IMG.url(IMG.scena(C.SCENE[v.id])||'sfondo_'+String((s.strato??0)+1).padStart(2,'0')),figure:v.tipo==='schiera'?Object.fromEntries(C.presenti(s).map(x=>{const f=figuraDi(x);return[x.id,{alto:f.alto,retro:art(f.retro)}]})):null,nave:G.nave?art(G.nave):'',grida:APP.gridaDemo?SQ_GIOCHI5E.dette(s,v.id,C.presenti(s),p.id):null};
}
const mandaGioco=x=>{if(!x)return render();const p=mio();if(p)manda({type:'gioco',pid:p.id,...x})};
/* il tempo degli ordini lo tiene il telefono che ospita */
setInterval(()=>{if(APP.S&&host()&&APP.S.c?.gioco?.via&&C.gioco(APP.S)&&!C.applica(APP.S,{type:'gioco',k:'batti'},{dev:'host'}))cambiato()},250);
/* luogo da frugare (js/luogo.js): prende tutto lo schermo finché il tavolo non se ne va */
function vistaLuogo(){
 const s=S();if(!window.SQ_LUOGO||APP.mode==='home'||APP.tab!=='gioco'||APP.scontro5e||APP.tutorial||!s||!s.c||s.combat||s.combat5e||document.getElementById('prologo'))return null;
 const miei=s.membri.filter(id=>s.pgs[id]?.owner===DEV),v=C.vistaLuogo(s,miei);if(!v)return null;
 const p=mio(),m=SQ.attivi(s),art=f=>'art/'+f+'.webp';
 return {...v,partita:s.c.seme+':'+s.giorno,io:p&&p.stato==='ok'?p.id:null,fondo:IMG.url(IMG.scena(C.SCENE[v.id])||'sfondo_'+String((s.strato??0)+1).padStart(2,'0')),minaccia:{...v.minaccia,fig:art(v.minaccia.fig)},voti:m.filter(x=>x.id in s.c.voti).length,votato:!!(p&&p.id in s.c.voti),
  figure:Object.fromEntries(m.map(x=>{const f=figuraDi(x);return[x.id,{alto:f.alto,fronte:art(f.fronte),retro:art(f.retro)}]})),
  punti:v.punti.map(q=>({...q,calma:{...q.calma,nome:D5.ABILITA[q.calma.abilita].nome,prob:p&&p.stats?C.probabilitaLuogo(p,q.calma):0}}))};
}
const mandaLuogo=x=>{const p=mio();if(p)manda(x.voto?{type:'voto',pid:p.id,da:S().c.scena,v:C.scelte(S(),C.scena(S()))[0].i}:{type:'luogo',pid:p.id,...x})};
/* un eroe che cammina nella scena: si salva e si dice agli altri senza ridisegnare la pagina di chi ospita */
const mandaPasso=(pid,x,y)=>{const a={type:'passo',pid,x,y};if(!host())return NET.manda(a);if(!C.applica(APP.S,a,{dev:DEV,master:false})){salvaAuto();NET.diffondiPer(perChi)}};
/* quello che un personaggio risponde, scritto o dal Master, si vede dire a lui */
let ultimaVoce=null;
function voceTeatro(){
 const r=APP.aiRisposta;if(r===ultimaVoce)return;ultimaVoce=r;if(!r||!r.battuta)return;
 const kp=String(APP.aiPng||'').replace(/^v:/,'');window.SQ_TEATRO?.parla(C.PNG[kp]?.nome||kp||r.chi||'',`«${String(r.battuta).replace(/^«|»$/g,'')}»`);
}
/* chi manca, per nome, e tra quanto si va avanti lo stesso. Lo vede chi ha già fatto la sua parte */
const aParole=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l[l.length-1];
const oraMia=t=>t+(host()?0:APP.scarto||0);
const conta4=(fine,testo)=>`<span data-fine="${oraMia(fine)}" data-testo="${esc(testo)}"></span>`;
function aspettiamo(s,chi,p,fine,testo){
 if(!chi.length||!p||chi.some(x=>x.id===p.id))return '';
 return `<div class="attesa4" role="status"><span>${chi.length===1?'Manca':'Mancano'} <b>${esc(aParole(chi.map(x=>x.nome)))}</b>.${fine?' '+conta4(fine,testo):''}</span>${bt({type:'sollecita',pid:chi[0].id},`Chiama ${esc(chi[0].nome)}`,'leg')}</div>`;
}
setInterval(()=>{for(const e of document.querySelectorAll('[data-fine]')){const q=Math.max(0,Math.ceil((+e.dataset.fine-Date.now())/1000));e.textContent=q?`${e.dataset.testo} tra ${q} s.`:''}
 const st=S()?.combat5e;if(st&&L5&&live5()&&mio()&&APP.quasiScaduto!==st.turnoK&&oraMia(st.turnoT+L5.limite(S()))-Date.now()<15000&&L5.vista(S(),DEV)?.tuoTurno){APP.quasiScaduto=st.turnoK;toast('Ti restano 15 secondi: poi ti difendi e passi');try{navigator.vibrate?.(60)}catch(e){}}},500);
/* qualcuno ti chiama */
let chiamataVista=0;
function chiamata(s){const q=s?.sollecito;if(!q||q.t===chiamataVista)return;const prima=chiamataVista;chiamataVista=q.t;if(!prima&&Date.now()-oraMia(q.t)>8000)return;if(s.pgs[q.a]?.owner!==DEV)return;toast(`${q.da} ti aspetta: tocca a te`);SFX.play('pronto',1);try{navigator.vibrate?.([120,80,120,80,120])}catch(e){}}
/* una serata senza qualcuno: il suo eroe resta al campo, i nemici si regolano su chi c'è, e quando torna è al passo con gli altri */
function chiManca(s){
 if(s.c?.fase!=='citta'||!mio())return '';
 const via=s.membri.map(id=>s.pgs[id]).filter(x=>x&&C.congedabile(s,x.id)),campo=Object.values(s.pgs).filter(x=>!s.membri.includes(x.id)&&x.stato!=='morto'&&x.riposa);
 return via.map(x=>`<div class="attesa4"><span><b>${esc(x.nome)}</b> manca dal tavolo. Volete giocare senza, stasera? L'eroe resta al campo e non perde niente.</span>${bt({type:'congeda',pid:x.id},'Giochiamo senza','leg')}</div>`).join('')+(campo.length?`<p class="xs" style="color:var(--mut)">Al campo, in attesa del suo giocatore: ${esc(aParole(campo.map(x=>x.nome)))}.</p>`:'');
}
function vCrepa(s,p){
 const nota=C.indizioCrepa(s,p),attivo=p?.stato==='ok';
 if(!nota)return attivo&&C.puoIndagareCrepa(s)?bt({type:'indagaCrepa',pid:p.id},'Sfiora la crepa','leg full crepa-azione'):'';
 const parti=['<div class="mat crepa-nota"><h3>La crepa di Haldrim</h3>',esc(nota.comune)];
 for(const frase of nota.pubbliche)parti.push('<p>'+esc(frase)+'</p>');
 if(nota.personale){
  parti.push('<p><em>La tua osservazione</em><br>'+esc(nota.personale)+'</p>');
  if(attivo)parti.push(bt({type:'condividiCrepa',pid:p.id},'Condividi con il gruppo','leg full crepa-azione'));
 }
 return parti.join('')+'</div>';
}
function vScena(){
 const s=S(),c=s.c,sc=C.scena(s),p=mio(),lett=C.lettore(s);if(!sc)return '<p>…</p>';
 if(window.SQ_GIOCHI&&C.gioco(s))return st4('scena',`<h2>${esc(sc.titolo)}</h2><p>${esc(SQ_GIOCHI5E.def(sc.id).titolo)}: il tavolo sta giocando.</p>`+(p?'':entraBox()));
 if(window.SQ_LUOGO&&C.luogo(s))return st4('scena',`<h2>${esc(sc.titolo)}</h2>`+(p?'':entraBox()));
 let h=party()+`<div class="scena-layout"><div class="scena-col-storia"><div class="mat"><div class="tit">${lett?`Legge ad alta voce ${esc(lett.nome)}`:'Scena'}</div>
 <div class="carta storia" data-key="${esc(sc.id)}"><div class="art ${inquadra(s,sc)}">${vignetta(sc.vis,s.strato,'',IMG?.scena?IMG.scena(sc):(sc.png?'png_'+sc.png:undefined))}</div><div class="nm">${esc(sc.titolo)}</div><div class="tx">${esc(C.testo(s,sc.testo))}</div></div>`;
 const inScena=aiPersoneInScena();
 if(inScena.length)h+=`<div class="row mt" style="gap:6px;flex-wrap:wrap">${inScena.map(p=>`<button class="bt leg" style="font-size:12px;padding:5px 9px" data-u="ai-parla:${esc(p.chiave)}">Parla con ${esc(p.nome)}</button>`).join('')}</div>`;
 if(c.esito){const e=c.esito;
  h+=`<div class="giro mt" id="esito"><div class="carta" style="${e.ok?'':'box-shadow:0 0 0 2px var(--sangl),inset 0 0 0 5px var(--carta),0 14px 28px -10px #000'}"><div class="meta">${e.prova?`${ico(SI[e.prova.stat],'')} ${e.prova.gruppo?`Prova di gruppo, ${e.prova.gruppo.si} su ${e.prova.gruppo.n} ce la fanno (ne servono ${e.prova.gruppo.serve}). ${esc(e.chi)}`:esc(e.chi)}${e.prova.abilita&&D5?.ABILITA?.[e.prova.abilita]?` (${esc(D5.ABILITA[e.prova.abilita].nome)})`:''}: ${e.prova.d} → ${e.prova.tot} su ${e.prova.cd}`:''}</div><div class="nm">${esc(e.scelta)}</div><div class="tx">${esc(e.testo)}</div>${e.res?`<div class="meta" style="margin-top:6px">${esc(e.res)}</div>`:''}</div></div></div></div><div class="scena-col-scelte">`;
  return st4('scena',h+(sc.id==='c01_scale'?vCrepa(s,p):'')+(p?bt({type:'avanti',pid:p.id,da:c.scena},e.mostro?`${ico('m_attacca','')}Combattete`:`${ico('u_avanti','')}Avanti`,'sang full'):entraBox())+aigmBox()+`</div></div>`);
 }
 h+='</div></div><div class="scena-col-scelte">'+visioneScena(s,sc,p)+sussurroScena(s,sc,p);
 /* la scelta aperta da chi sei sta in cima: in fondo finirebbe fuori dallo schermo del telefono */
 const tutte=C.scelte(s,sc),opts=[...tutte.filter(o=>o.apre),...tutte.filter(o=>!o.apre)],m=SQ.attivi(s),qui=m.filter(x=>!C.assente(s,x.id)||x.id in c.voti),nv=qui.filter(x=>x.id in c.voti).length,puo=p&&p.stato==='ok';
 h+=`<div class="sec" style="margin-top:0!important">Le vostre scelte · ${nv}/${qui.length}</div>${aspettiamo(s,c.votoT?qui.filter(x=>!(x.id in c.voti)):[],p,c.votoT+C.TEMPO_VOTO,'Si decide comunque')}${C.spunto(s)?'<p class="xs" style="margin:0 0 6px;color:var(--ottone2)">La vostra idea vi aiuta: +2 alla prossima prova.</p>':''}<div class="scelte-lista">${opts.map(o=>{const chi=chiVota(o.i),mia=p&&c.voti[p.id]===o.i;
  const ds=`${o.prova?`${ico(SI[o.prova.stat],'')} ${o.prova.gruppo?'Prova di gruppo · ':''}${nomeProva(o.prova,o.t,sc,m)} ${o.prova.cd}+${(q=>q==null?'':` · <b class="prob">${q}%</b>`)(C.probabilita(s,o,p?.id))}${C.prezzo(o)?` · ${C.prezzo(o)}`:''}`:o.apre?`<b class="prob">Solo con ${esc(o.apre.nome)}</b> · ${esc(nomeIdentita(o.req))}`:o.req?.indole&&window.SQ_INDOLE_V2?`<b class="prob">${esc(SQ_INDOLE_V2.MODI[o.req.indole].scelta)}</b>`:'Nessuna prova'}${o.apre?'':o.req?.gilda?` · ${esc(GILDE[o.req.gilda].n)}`:o.req?.razza?` · ${esc(RAZZE[o.req.razza].n)}`:''}`;
  const act=puo?`data-a='${esc(JSON.stringify({type:'voto',pid:p.id,da:s.c.scena,v:o.i}))}'`:'disabled';
  return `<button type="button" class="scelta-fascia entra${mia?' mia':''}" aria-pressed="${mia?'true':'false'}" ${act}><span class="nm">${esc(o.t)}</span><span class="tx">${ds}</span>${chi.length?`<span class="voti">${chi.map(get).join('')}</span>`:''}</button>`}).join('')}</div>`;
 if(p&&!puo)h+='<p class="suggerimento">Sei a terra: non puoi votare finché qualcuno non ti rimette in piedi.</p>';
 return st4('scena',h+aigmBox()+(p?'':entraBox())+`</div></div>`);
}

/* l'origine, la classe o la razza che ha aperto una scelta */
function nomeIdentita(r){const b=r.bg&&(D5?.BACKGROUND||[]).find(x=>x.id===r.bg);return b?b.nome:(r.classe&&D5?.CLASSI?.[r.classe]||r.razza&&D5?.RAZZE?.[r.razza]||{}).nome||''}

/* intenzione del mostro (stile Slay the Spire): cosa farà al suo turno, letto dalle sue regole */
const intento=n=>{if(n.hp<=0)return '';if(n.stordito)return `<div class="intento st0" title="Stordito">Salta il turno</div>`;
 const dn=SQ.fmt(n.danno||[1,4]),a=n.abil,t={area:`Colpisce tutti · ${dn}÷2`,doppio:`Due colpi · ${dn}`,veleno:`Colpo velenoso · ${dn}+1d4`,ruba:`Colpo e furto · ${dn}`,rigenera:`Colpo · ${dn} · si rigenera`}[a]||`Colpo · ${dn}`;
 return `<div class="intento ${a==='area'?'area':''}" title="Intenzione">${ico('m_attacca','')}<span>${esc(t)}</span>${n.eco?`<b class="ie">+${n.eco} Eco</b>`:''}</div>`};
/* ---------- tabellone: stanze come carte coperte, pedina che si sposta ---------- */
function tabellone(){
 const s=S(),m=s.mappa,W=320,H=440,rg=new Set(SQ.raggiungibili(s)),p=mio(),c=s.c,puo=p&&p.stato==='ok',MS=window.SQ_MAPPA_STRATO;
 const P=n=>[30+n.x*(W-60),36+n.y*(H-72)];
 /* cartografia incisa su ardesia: tracce osso/cenere, nodi netti, posizione con anello osso e battito cremisi */
 let k=`<svg class="mappa" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tabellone dello strato"><defs><pattern id="incisa" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0 V8" stroke="#efeae2" stroke-opacity=".035" stroke-width="1"/></pattern><radialGradient id="alone"><stop offset="0" stop-color="#efeae2" stop-opacity=".22"/><stop offset="1" stop-color="#efeae2" stop-opacity="0"/></radialGradient><filter id="omb"><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="#000" flood-opacity=".85"/></filter></defs><rect width="${W}" height="${H}" fill="url(#incisa)"/>`;
 m.nodi.forEach(n=>n.link.forEach(l=>{const a=P(n),b=P(m.nodi[l]),att=n.id===m.pos&&rg.has(l),d=`M${a[0]} ${a[1]} C${a[0]} ${(a[1]+b[1])/2} ${b[0]} ${(a[1]+b[1])/2} ${b[0]} ${b[1]}`;
  k+=`<path d="${d}" stroke="#000" stroke-opacity=".7" stroke-width="${att?5:3.4}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${att?'#efeae2':'#4a4a50'}" stroke-width="${att?2.2:1.3}" stroke-dasharray="${att?'6 5':'2 5'}" stroke-linecap="round" fill="none"/>`}));
 m.nodi.forEach(n=>{const [x,y]=P(n),r=rg.has(n.id),voti=chiVota(n.id),mia=p&&c.voti[p.id]===n.id;
  const st=MS?MS.statoNodo(n,{pos:m.pos,raggiungibili:rg}):(n.id===m.pos?'attuale':r?'raggiungibile':'visto'),S2=(MS?.STILE||{})[st]||{fondo:'#202024',bordo:'#6a6a70',icona:'#b0aba5',tratto:1};
  const vis=st!=='ignoto',w=n.tipo==='fondo'?38:30,h=n.tipo==='fondo'?46:38,lbl=MS?MS.etichetta(st,voti.length):'';
  k+=`<g class="stanza ${r?'r':''} n-${st}" data-n="${esc(String(n.id))}" data-vis="${vis?1:0}" transform="translate(${x} ${y})" ${r&&puo?`data-a='${esc(JSON.stringify({type:'voto',pid:p.id,v:n.id}))}' tabindex="0" role="button"`:''} aria-label="${esc(lbl)}">
  <circle class="tocco" r="${MS?.BERSAGLIO_TOCCO||22}" fill="transparent"/>
  ${r?`<circle class="alone" r="${w}" fill="url(#alone)"/>`:''}${st==='attuale'?`<rect class="battito" x="${-w/2-6}" y="${-h/2-6}" width="${w+12}" height="${h+12}" rx="5" fill="none" stroke="#ea7d84" stroke-width="1.5"/>`:''}<g class="fr" filter="url(#omb)"><rect class="bordo" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="3" fill="${S2.fondo}" stroke="${mia?'#ea7d84':S2.bordo}" stroke-width="${mia?2.5:S2.tratto}"/>
  ${vis?icoIn('s_'+n.tipo,-w/2+4,-h/2+(h-w)/2+4,w-8,S2.icona):`<text y="4" text-anchor="middle" font-size="12" font-family="Cinzel,serif" fill="${S2.icona}">?</text>`}</g>
  ${voti.map((v,i)=>`<circle cx="${-w/2+6+i*11}" cy="${h/2+8}" r="5" fill="${colore(v.id)}" stroke="#000" stroke-width="1.5"/>`).join('')}</g>`});
 const pp=P(m.nodi[m.pos]),da=APP.meeple&&APP.meeple.g===S().giorno?APP.meeple:{x:pp[0],y:pp[1]};
 k+=`<g id="meeple" transform="translate(${da.x+18} ${da.y-22})" data-x="${pp[0]+18}" data-y="${pp[1]-22}" filter="url(#omb)"><path d="M0 -11 L6 0 L0 11 L-6 0 Z" fill="#8f1920" stroke="#efeae2" stroke-width="1.4"/></g>`;
 APP.meeple={x:pp[0],y:pp[1],g:S().giorno};
 return `<div class="board" style="--sf:url(${IMG?.url?IMG.url('sfondo_'+String((s.strato??0)+1).padStart(2,'0')):''})">${k}</svg></div>`;
}
function vGioco(){
 const s=S(),c=s.c,cap=C.cap(s,c.cap);
 if(s.combat5e&&L5)return vScontro5e();
 if(s.combat)return vCombattimento();
 let h=party()+`<div class="row sp" style="margin:0 2px 8px"><h2 style="margin:0">${esc(STRATI[s.strato].n)}</h2><span class="xs mut">Capitolo ${c.cap+1}: ${esc(cap?.titolo||'')}</span></div>`;
 const st=s.stanza;
 if(c.descr)h+=`<div class="carta storia" style="margin-bottom:12px"><div class="tx" style="font-size:15.5px">${esc(c.descr)}</div></div>`;
 if(st&&s.fase==='stanza'){
  if(st.tipo==='reperto')h+=`<div class="giro"><div class="carta" style="margin-bottom:12px"><div class="row" style="flex-wrap:nowrap">${ico('o_'+st.oggetto,'ic')}<div><div class="nm" style="margin:0">${esc(OGGETTI[st.oggetto]?.n||'')}</div><div class="meta">Reperto: va nello zaino del capo-cordata. La lumite è divisa.</div></div></div></div></div>`;
  if(st.tipo==='trappola'){const tr=TRAPPOLE.find(t=>t.id===st.trappola);h+=`<div class="giro"><div class="carta" style="margin-bottom:12px"><div class="row" style="flex-wrap:nowrap">${ico('s_trappola','ic')}<div><div class="nm" style="margin:0">${esc(tr?.n)}</div><div class="meta">${esc(tr?.t)}</div></div></div>${(st.esiti||[]).map(e=>`<div class="row sp sm"><b>${esc(e.chi)}</b><span>${e.n} → ${e.tot}: ${e.ok?'evitata':`−${e.dn} vita${e.eco?', '+SQ.testoMente(mio(),e.eco):''}`}</span></div>`).join('')}</div></div>`}
  if(st.tipo==='riposo'&&!st.risolta){const p=mio(),puo=p&&p.stato==='ok';return h+`<div class="vassoio"><div class="mano-t"><span>Riposo: trascinate una carta sul tappeto</span></div><div class="mano">${[['Dormite','+40% vita a tutti','s_riposo'],['Meditate',SQ.testoMente(p,-2)+' a tutti','m_resisti']].map(([t,d,ic],i)=>cartaMano({k:'r'+i,a:puo?{type:'voto',pid:p.id,v:i}:null,ic:ico(ic),nm:t,ds:d,extra:`<div class="gettoni">${chiVota(i).map(get).join('')}</div>`,cls:p&&c.voti[p.id]===i?'mia':''})).join('')}</div></div>`+aigmBox()+entraBox()}
  if(st.tipo==='mercante'){const p=mio();h+=`<div class="sec">Un mercante senza lingua</div><div class="banco">${(st.merce||[]).map(id=>{const o=OGGETTI[id],pr=SQ.prezzo(id,true,p);return `<div class="carta rar-b r${o.rar||0}">${ico("o_"+id)}${rarita(o)}<div class="nm">${esc(o.n)}</div><div class="ds">${esc(descrOgg(o))}</div><div class="row sp"><span class="prezzo">${ico('c_lumite','')}${pr}</span>${p?bt({type:'compra',pid:p.id,item:id},'Compra','',p.lumite<pr):''}</div></div>`}).join('')}</div>`}
 }
 h+=`<div class="mat"><div class="tit">Toccate una stanza bordata d'osso per votare la strada</div>${tabellone()}</div>`;
 return h+aigmBox()+entraBox();
}

/* ---------- combattimento: nemici sul tappeto, mano di azioni ---------- */
function vCombattimento(){
 const s=S(),Cb=s.combat,tid=SQ.diTurno(s),tp=s.pgs[tid],vivi=Cb.nemici.filter(n=>n.hp>0);
 if(!vivi.find(n=>n.uid===APP.target))APP.target=vivi[0]?.uid;
 const mioT=tp&&tp.owner===DEV;
 let h=party()+`<div class="mat"><div class="tit">Round ${Cb.round} · ${mioT?'tocca a te':'tocca a '+esc(tp?.nome||'—')}</div><div class="nemici">${Cb.nemici.map(n=>{
  const prima=APP.hpPrima[n.uid],colpo=prima!=null&&n.hp<prima?prima-n.hp:0;APP.hpPrima[n.uid]=n.hp;const T=Math.min(24,Math.ceil(n.max/3)),pieni=Math.ceil(n.hp/n.max*T);
  return `<button class="carta nem ${n.hp<=0?'morto':''} ${colpo?'hit':''}" data-t="${esc(n.uid)}" aria-pressed="${n.uid===APP.target&&mioT}" aria-label="${esc(n.n)}, vita ${n.hp} su ${n.max}">${intento(n)}<div class="art">${n.img&&window.SQ_IMG?.files[n.img]?SQ_IMG.wrap(n.img,mostro(n.id),'',n.n):mostro(n.id)}</div>${colpo?`<svg class="sangue" viewBox="0 0 100 60" aria-hidden="true"><path d="M50 30 l30 -18 l-22 22 l40 6 l-40 2 l20 18 l-28 -14 l-6 20 l-4 -22 l-26 10 l20 -16 l-30 -10 l32 4z" fill="#a3141c" opacity=".85"/></svg><span class="danno">−${colpo}</span>`:''}<div class="nm">${esc(n.n)}</div><div class="vita">${Array.from({length:T},(_,i)=>`<i class="${i<pieni?'':'x'}"></i>`).join('')}</div><div class="st"><span>${ico('m_attacca','')}+${n.atk}</span><span>${ico('c_difesa','')}${n.dif}</span></div>${n.var?`<div class="xs" style="color:var(--mut)">${esc(n.var)}</div>`:''}</button>`}).join('')}</div>`;
 const ult=s.log[0];if(ult)h+=`<p class="sm" style="margin:12px 4px 0;color:var(--ink-2)">${ult.chi?`<b style="color:var(--carta)">${esc(ult.chi)}</b> `:''}${esc(ult.txt)}</p>`;
 h+='</div>';
 if(B3D&&MAP)h+=`<div class="board3d-wrap mt"><div id="board3d-combat" style="width:100%;height:100%"></div></div>${barraB3D()}`;
 if(mioT){const ab=SQ.abilita(tp),cons=tp.zaino.filter(i=>OGGETTI[i]?.tipo==='consumo'),arma=OGGETTI[tp.arma],arma5e=is5e(tp)&&tp.armi?.[0]?D5?.ARMI?.[tp.armi[0]]:null;
  const armaNome=arma5e?.nome||arma?.n||'A mani nude',armaDanno=arma5e?.danno||arma?.danno||[1,4];
  const carte=[{k:'att',a:{type:'mossa',pid:tid,m:'attacca'},mira:1,ic:ico(tp.arma?'o_'+tp.arma:'m_attacca'),nm:'Colpisci',ds:`${esc(armaNome)}, ${SQ.fmt(armaDanno)}`}]
   .concat(ab.map((x,i)=>({k:'ab'+i,a:{type:'mossa',pid:tid,m:'abil',ab:i},mira:x.fx.tipo==='colpo',ic:ico(`a_${tp.gilda}_${GILDE[tp.gilda].ab.indexOf(x)}`),nm:x.n,costo:x.eco,ds:`${esc(x.t)}`,cls:tp.eco+x.eco>=10?'off':''})))
   .concat(s.membri.map(id=>s.pgs[id]).filter(x=>x&&x.id!==tid&&x.stato==='ok').slice(0,3).map(x=>({k:'cop'+x.id,a:{type:'mossa',pid:tid,m:'copri',ally:x.id},ic:ico('m_difendi'),nm:`Copri ${x.nome}`,ds:'I colpi diretti a lui vanno su di te. +2 difesa.'})))
   .concat([{k:'dif',a:{type:'mossa',pid:tid,m:'difendi'},ic:ico('m_difendi'),nm:'Difenditi',ds:'+4 difesa questo round'},{k:'res',a:{type:'mossa',pid:tid,m:'resisti'},ic:ico('m_resisti'),nm:"Resisti all'Eco",ds:'Mente 12+: −2 Eco'}])
   .concat(cons.map((i,j)=>({k:'u'+j+i,a:{type:'mossa',pid:tid,m:'usa',item:i},ic:ico('o_'+i),nm:OGGETTI[i].n,ds:esc(OGGETTI[i].t)})))
   .concat([{k:'fug',a:Cb.origine==='fondo'?null:{type:'mossa',pid:tid,m:'fuggi'},ic:ico('m_fuggi'),nm:'Fuggi',ds:Cb.origine==='fondo'?'Dal guardiano non si fugge':`Agilità ${STRATI[s.strato].fuga}+`,cls:Cb.origine==='fondo'?'off':''}]);
  h+=`<div class="vassoio"><div class="mano-t"><span>Trascina una carta su un nemico, o sul tappeto</span></div><div class="mano">${carte.map(x=>cartaMano({...x,a:x.cls==='off'?null:x.a})).join('')}</div></div>`;
 }else h+=`<p class="suggerimento">Poi attaccano i mostri. Chi non gioca entro un minuto e mezzo si difende da solo.</p>`;
 return h+entraBox();
}
function vTavoloGioco(){
 if(APP.mode==='home')return vHome();
 const s=S();if(!s)return `<div class="mat"><div class="carta"><h2>Lobby ${esc(APP.code)}</h2><p>Aspetto il telefono che ha aperto la partita…</p><p class="sm" style="color:var(--mut)">Controlla il codice. Quel telefono deve avere il gioco aperto e lo schermo acceso. Meglio tutti sullo stesso Wi‑Fi.</p><button class="bt leg full" data-u="esci">Annulla</button></div></div>`;
 const c=s.c;
 if(c.fase==='epilogo')return vEpilogo();
 if(c.fase!=='citta')APP.inNegozio=false;
 if(c.fase==='citta'){const p=mio();if(APP.inNegozio&&NG&&p&&is5e(p)&&p.stato!=='morto')return vNegozio(p,s);return vCitta()}
 if(c.fase==='scena'&&!s.combat&&!s.combat5e)return vScena();
 return vGioco();
}

/* ---------- scheda ---------- */
const emb5e=(cl,cls='')=>{const svg=ART.emblema('cavatore','em-svg');const n=IMG?.files?.['em_'+cl.id]?'em_'+cl.id:cl.emblema;return IMG?.wrap?IMG.wrap(n,svg,'em-slot '+cls,cl.gilda||cl.nome):svg};
const razzaThumb=(k,genere)=>{const n='pg_'+k+(genere==='f'?'_f':'');return IMG?.files?.[n]?`<img class="razza-thumb" src="${esc(IMG.url(n))}" alt="" loading="lazy" onerror="this.remove()">`:''};
/* Zaino con «Usa», «Equipaggia» e «Vendi»: uguale per i PG 5e (consumabili, reperti da vendere) e per quelli vecchi */
const descrSpeciale=(p,id)=>{const x=SQ_SPECIALI5E.descrivi(id,p);return `${esc([x.base,x.tutti].filter(Boolean).join(' '))}${(x.forme||[]).map(f=>`<br><b>${esc(f.n)}.</b> ${esc(f.t)}`).join('')}<br><b>${x.adatto?'Per te vale anche:':`Per ${esc(x.chi.join(', '))}:`}</b> ${esc(x.extra)}${x.cresce?'<br>I dadi in più diventano 2 dal livello 5 e 3 dal livello 11.':''}${x.nota?`<br>${esc(x.nota)}`:''}`};
/* Armi e armature speciali in uso: cosa fanno, e se rendono di più in mano a questo personaggio */
function specialiBox(p,al){const SP=window.SQ_SPECIALI5E,s=S(),ids=SP?SP.portate(p):[];
 return ids.map(id=>{const o=OGGETTI[id],l=(p.potenz||{})[id]||0;return `<div class="carta rar-b r${o.rar}" style="grid-column:1/-1;text-align:left;align-items:flex-start">${ico('o_'+id)}${rarita(o)}<b>${esc(o.n)}${l?' +'+l:''}</b><span class="xs" style="font-weight:500;color:var(--mut)">${descrSpeciale(p,id)}</span>${al&&!s.combat5e?bt({type:'riponi',pid:p.id,item:id},'Riponi','leg'):''}</div>`}).join('')}
function zainoBox(p,al,citta){
 const s=S(),zaino=p.zaino||[];let h='';
h+=`<div class="sec">Zaino</div><div class="zaino">${zaino.map((id,j)=>`<button class="carta rar-b r${OGGETTI[id]?.rar||0} ${SQ.affine(p,OGGETTI[id])?'affine':''}" data-u="ogg:${j}" aria-pressed="${APP.ogg===j}">${ico('o_'+id)}${rarita(OGGETTI[id])}${esc(OGGETTI[id]?.n)}</button>`).join('')||'<p class="mut sm">Vuoto.</p>'}</div>`;
 const j=APP.ogg,id=zaino[j];if(id!=null&&OGGETTI[id]){const o=OGGETTI[id],a=[];if(al&&!is5e(p)&&['arma','armatura'].includes(o.tipo)&&!s.combat&&!s.combat5e)a.push(bt({type:'equip',pid:p.id,item:id},'Equipaggia'));const SP=window.SQ_SPECIALI5E,spec=is5e(p)&&SP&&SP.def(id);if(al&&spec&&!s.combat5e&&SP.saUsare(p,id))a.push(bt({type:'impugna',pid:p.id,item:id},spec.posto==='arma'?'Impugna':'Indossa'));const RP=window.SQ_REPERTI5E,dub=is5e(p)&&RP&&RP.DUBBI[id];if(dub&&al&&(!s.combat5e||C.inCalma(s))){const n=RP.capito(p,id);if(!n)a.push(p.tentati&&p.tentati[id]===s.c?.cap?'<p class="xs mut">Ci avete già provato in questo capitolo.</p>':bt({type:'identifica',pid:p.id,item:id},`Capisci che cos\'ha · Arcano ${RP.cdCapire(s.strato)}`));else if(n===1)a.push(bt({type:'sciogli',pid:p.id,item:id},`Togli il difetto · ${RP.costoTogliere(s.strato)} lumite`))}const vale=is5e(p)&&RP&&RP.diScontro(id),addosso=vale&&RP.attivi(p).includes(id);if(al&&vale&&!addosso&&!s.combat5e)a.push(bt({type:'indossa',pid:p.id,item:id},'Porta addosso'));if(al&&o.tipo==='consumo'&&!o.combat&&!s.combat&&!s.combat5e)a.push(bt({type:'usa',pid:p.id,item:id},'Usa'));if(al&&citta&&o.prezzo)a.push(bt({type:'vendi',pid:p.id,item:id},`Vendi · ${Math.floor(o.prezzo/2)}`,'leg'));
  h+=`<div class="giro mt"><div class="carta"><div class="row" style="flex-wrap:nowrap">${ico('o_'+id,'ic')}<div><div class="nm" style="margin:0">${esc(o.n)}</div><div class="meta">${spec?`<span>${descrSpeciale(p,id)}</span>`:dub?esc(RP.leggi(p,id)):esc(is5e(p)?descrConsumo5e(o):descrOgg(o))}${vale?`<br>${addosso?'Lo porti addosso.':`Nello zaino: valgono solo i ${RP.MAX} che porti addosso.`}`:''}</div></div></div>${a.length?`<div class="row mt">${a.join('')}</div>`:''}</div></div>`}
 return h;
}
/* Poteri di classe e magie note: quello che nello scontro si può davvero usare */
const STRADE=window.SQ_STRADE5E;
const scelteDaFare=(s,p)=>s&&p&&is5e(p)?SQ.puntiPendenti(p)+SQ.magiePendenti(p)+(STRADE?.pendente(p)?1:0):0;
/* una cosa sola per notte, a testa: js/campo5e.js */
function ritiBox(s,p,fatta){
 const o=window.SQ_CAMPO5E.offerta(s,p);if(!o)return '';
 const animale=window.SQ_CAMPO5E.legame(p);
 const stato=`Debito ${o.debito}/100 · ${o.titolo}${animale?' · '+animale[0]:''}${p.evoca?' · Richiamo pronto · '+window.SQ_CAMPO5E.nomeEco(p):''}`;
 const pronto=p.presidio==='corpo'?' · Stecca pronta':p.presidio==='mente'?' · Nodo pronto':'';
 const traccia=p.ritoCancello==='ritmo'?' · Ritmo di Ilwen già usato':p.ritoCancello==='cenere'?' · Nome bruciato invocato':'';
 if(fatta)return '<p class="xs">'+stato+pronto+traccia+'</p>';
 const cmd=(id,t)=>bt({type:'notte',pid:p.id,id,cap:s.c.cap},t,'leg full crepa-azione');
 return `<details class="carta mt punti" data-k="riti"><summary style="min-height:48px">Patto del guardiano · ${stato}${pronto}${traccia}</summary>
 ${o.cancello?'<p>'+(o.cancello==='ritmo'?'Due dita sul polso, come faceva Ilwen. Per una volta il Fondo perde il conto. Riduci il Debito fino a 20 punti senza spendere scaglie.':'Dove il nome è bruciato, la cenere tiene ancora caldo. Ogni eroe attivo avrà almeno 5 Vita temporanea nel prossimo scontro.')+' Una notte, una volta per eroe.</p>'+(o.impedimento?'<p>'+o.impedimento+'</p>':cmd(o.cancello,o.cancello==='ritmo'?'Ritmo di Ilwen · −'+Math.min(20,o.debito)+' Debito':'Patto del nome bruciato · +'+o.costo+' Debito, −'+o.perdita+' Eco')):''}
 <p>«Lasciami vegliare al tuo posto.» Nel prossimo scontro agisci fra i primi e ottieni 8 Vita temporanea. Conta solo il bonus più alto.</p>
 <p>Il Debito resta fra i capitoli. Ogni 20 punti aumenta il prezzo. Il rito occupa la notte.</p>
 ${o.blocco?'<p>'+o.blocco+'</p>':cmd('patto','Accetta · +'+o.costo+' Debito, −'+o.perdita+' Eco')}
 <p>Patto della fame · Gli eroi in piedi recuperano subito 5 Vita. Hai vantaggio al primo attacco del prossimo scontro. La cenere riduce il Debito ma non restituisce Eco.</p>
 ${o.blocco?'':cmd('morso','Sazia la fame · +'+o.costo+' Debito, −'+o.perdita+' Eco')}
 ${o.puoPurificare?cmd('purifica','Purifica · −'+Math.min(8,o.debito)+' Debito, −1 scaglia'):o.debito?'<p>Raccogli una scaglia per purificarti.</p>':''}</details>`;
}
function notteBox(s,p){
 const N=p&&window.SQ_CAMPO5E?.elenco(s,p);if(!N)return '';
 const materiali=window.SQ_CAMPO5E.dotazione(p);
 const borsa=materiali?'<p class="xs" style="overflow-wrap:anywhere">Banco personale · '+esc(materiali)+'</p>':'';
 if(N.fatta)return ritiBox(s,p,true)+borsa+`<div class="carta mt"><b>Questa notte: ${esc(N.fatta.toLowerCase())}.</b></div>`+medaglioniBox(s,p);
 return ritiBox(s,p,false)+borsa+`<div class="carta mt punti"><b>Come passi la notte?</b><p class="xs" style="margin:2px 0 8px;color:var(--mut)">Una cosa sola a testa. Non si cambia. ${p.scaglie?'Scaglie di lumite · '+Number(p.scaglie):''}</p>${window.SQ_CAMPO5E.GRUPPI.map(g=>{
  const voci=N.voci.filter(x=>x.gruppo===g);if(!voci.length)return '';
  const pronte=voci.filter(x=>!x.motivo).length,lista=`<div class="notte-voci">${voci.map(x=>`<button class="notte-voce" data-cap="${s.c.cap}" data-u="notte:${esc(p.id)}:${x.id}" ${x.motivo?'disabled':''}><b>${esc(x.nome)}</b><span>${esc(x.desc)}</span>${x.motivo?`<i>${esc(x.motivo)}</i>`:''}</button>`).join('')}</div>`;
  return g==='La notte'?lista:`<details class="notte-gruppo" data-k="notte_${esc(g)}" ${APP.aperti.has('notte_'+g)?'open':''}><summary>${esc(g)}<small>${pronte?pronte+(pronte===1?' pronta':' pronte'):'manca qualcosa'}</small></summary>${lista}</details>`}).join('')}</div>${medaglioniBox(s,p)}`;
}
/* accessori permanenti: uno al collo, gli altri in borsa (js/medaglioni5e.js) */
function medaglioniBox(s,p){
 const ME=window.SQ_MEDAGLIONI5E,miei=p?ME?.posseduti(p)||[]:[];if(!miei.length)return '';
 const su=ME.alCollo(p),fermo=s.combat||s.combat5e||p.owner!==DEV;
 return `<section class="carta mt medaglioni"><b>Medaglioni</b><p class="xs">${su?'Al collo: '+esc(su.n)+'.':'Non ne porti nessuno.'} Se ne porta uno alla volta${fermo?'':', si cambia quando non si combatte'}.</p><div class="notte-voci">${miei.map(k=>{const m=ME.TUTTI[k],x=m===su;return `<button class="notte-voce${x?' su':''}" aria-pressed="${x}" ${fermo?'disabled':''} data-a='${esc(JSON.stringify({type:'medaglia',pid:p.id,id:x?null:k}))}'><b>${esc(m.n)}</b><span>${esc(m.t)}</span><i>${x?'Al collo':'In borsa'}</i></button>`}).join('')}</div></section>`;
}
/* chi è nato prima delle abilità speciali la sceglie qui; al campo si può cambiare */
function donoBox(p,al,citta){
 const s=S();if(!is5e(p)||!al||s.combat||s.combat5e||p.dono&&!citta)return '';
 const voci=`<div class="magie-lista">${DO.DONI.map(x=>`<button class="bt leg magia" data-a='${esc(JSON.stringify({type:'dono',pid:p.id,dono:x.id}))}' ${x.id===p.dono?'disabled':''}><b>${esc(x.nome)}</b><span class="xs">${esc(x.desc)}</span></button>`).join('')}</div>`;
 return p.dono?`<details class="sk4-piu" data-k="dono" ${APP.aperti.has('dono')?'open':''}><summary>Cambia abilità speciale</summary>${voci}</details>`:`<div class="carta mt punti"><b>Scegli la tua abilità speciale</b><p class="xs" style="margin:2px 0 8px;color:var(--mut)">Una volta a giro, su di te o su un compagno vicino. Si cambia solo al campo.</p>${voci}</div>`;
}
function cresciBox(s,p){
 if(!scelteDaFare(s,p))return '';const q=[[SQ.puntiPendenti(p),'punto da spendere','punti da spendere'],[SQ.magiePendenti(p),'nuova magia','nuove magie'],[STRADE?.pendente(p)?1:0,'strada da scegliere','']].filter(x=>x[0]).map(([n,a,b])=>`${n} ${n===1?a:b}`).join(', ');
 return `<div class="carta punti cresci"><div><b>${esc(p.nome)} è più forte</b><p class="xs" style="margin:2px 0 0;color:var(--mut)">Livello ${p.livello||1}: ${q}.</p></div><button class="bt sang" data-u="albero:${esc(p.id)}">Apri l'albero</button></div>`;
}
/* i tratti di razza che sono già un potere con pulsante (soffio, scatto furioso, intesa) non si ripetono */
const RZPOT=(razza,x)=>{const n=s=>s.toLowerCase().split(' ')[0];return (window.SQ_RAZZE5E?.poteri(razza)||[]).some(q=>n(q.nome)===n(x.nome))};
function poteriScheda(p,liv){
 const PV=window.SQ_PRIVILEGI5E,MG=window.SQ_MAGIA5E;if(!PV||!MG)return '';
 const riga=(n,sub,d)=>`<div class="carta potere"><b>${esc(n)}</b><span class="xs">${esc(sub)}</span><p class="xs">${esc(d)}</p></div>`;
 const pot=PV.diPg({...p,livello:liv}).map(x=>riga(x.nome,x.usi?`${x.usi(PV.livP({livello:liv},x))} ${x.usi(PV.livP({livello:liv},x))===1?'volta':'volte'} a scontro`:x.dono?'abilità speciale, una volta a giro':'sempre',x.desc)).concat(PV.passiviDi({...p,livello:liv}).concat(window.SQ_STRADE5E?.passivi({...p,livello:liv})||[]).concat(window.SQ_ALBERO5E?.passivi(p)||[]).map(x=>riga(x.nome,'sempre attivo',x.desc))).concat((D5.RAZZE[p.razza]?.tratti||[]).filter(x=>!RZPOT(p.razza,x)).map(x=>riga(x.nome,D5.RAZZE[p.razza].nome,x.desc)));
 const mag=(p.incantesimi||[]).map(id=>D5.INCANTESIMI[id]).filter(sp=>sp&&MG.utile(sp)).sort((a,b)=>a.livello-b.livello).map(sp=>riga(sp.nome,(sp.livello?'livello '+sp.livello:'trucchetto')+origineMagia(p,sp)+(MG.REAZIONI.includes(sp.id)?' · parte da sola':MG.SEMPRE.includes(sp.id)?' · sempre attiva':''),sp.desc));
 const sl=MG.slotDi({...p,livello:liv}),car=Object.entries(sl).map(([l,n])=>`liv. ${l}: ${p.slot?.[l]??n}/${n}`).join(' · ');
 return (pot.length?`<div class="sec">Poteri di classe</div><div class="poteri">${pot.join('')}</div>`:'')+(mag.length?`<div class="sec">Magie</div>${car?`<p class="xs mut" style="margin:0 2px 6px">Cariche magiche: ${car}</p>`:''}<div class="poteri">${mag.join('')}</div>`:'');
}
/* Crea il personaggio in sette passi: la vista è in js/crea-v4.js, le regole in js/dnd5e/creazione5e.js.
   APP.nuovo = {passo, razza, classe, genere, veste, background, dono, semePaura, nome, scelte:{armi,stats,competenze,incantesimi}}.
   Si apre su una combinazione a caso di una classe facile: eroi pronti non ce ne sono, ognuno fa il suo. */
const AS=window.SQ_ASPETTO5E,DO=window.SQ_DONI5E,CZ=window.SQ_CREAZIONE5E,CREA_ART='art/crea/',CLASSI_FACILI=['guerriero','barbaro','ladro','chierico','mago'];
const ICONA_CLASSE={guerriero:'poteri/azione-impetuosa',barbaro:'poteri/ira',paladino:'poteri/punizione-divina',ladro:'poteri/attacco-furtivo',ranger:'poteri/preda',monaco:'poteri/raffica-di-colpi',chierico:'poteri/preghiera-di-vita',druido:'poteri/forma-selvatica',mago:'poteri/recupero-arcano',stregone:'poteri/stregoneria-innata',warlock:'poteri/voce-del-patto',bardo:'poteri/ispirazione',ecomante:'poteri/eco-coro'};
function nuovoV4(){
 const N=APP.nuovo;if(N.v4)return N;
 const x=CZ.aCaso(),classe=CLASSI_FACILI[Math.floor(Math.random()*CLASSI_FACILI.length)];
 return Object.assign(N,x,{v4:true,passo:0,nome:'',classe,veste:CZ.VESTI[classe][0],look:AS.aCaso(x.razza,x.genere),suo:false,vicino:false,scelte:{},presa:null,voce:null});
}
const dotazioneNuova=N=>CZ.dotazione(N.classe,N.scelte);
/* figura intera, più grande di quella dello scontro */
/* la razza scelta (anche con «A caso») si deve vedere nell'elenco che scorre */
function vediRazza(n,prima){const e=n.querySelector('.c5-razze'),q=n.querySelector('.c5-razza[aria-pressed=true]');if(!q)return;const a=n.getBoundingClientRect(),b=q.getBoundingClientRect();if(b.bottom>a.bottom-8)n.scrollTop+=b.bottom-a.bottom+24;else if(b.top<a.top)n.scrollTop-=a.top-b.top+4;
 // sul telefono le file scorrono di lato: si resta dov'era il dito, e la scelta sta tutta dentro
 const bordo=()=>e.classList.toggle('fine',e.scrollLeft+e.clientWidth>=e.scrollWidth-2);e.scrollLeft=prima||0;const x=q.offsetLeft-e.offsetLeft,l=q.offsetWidth;if(x<e.scrollLeft)e.scrollLeft=x-l*.5;else if(x+l>e.scrollLeft+e.clientWidth-26)e.scrollLeft=x+l*1.5-e.clientWidth;e.addEventListener('scroll',bordo,{passive:true});bordo()}
/* dal passo Aspetto in poi, al posto della figura dipinta c'è il corpo 3D con le scelte fatte */
function specchio(){const q=document.querySelector('.c5-specchio'),N=APP.nuovo;if(q)window.SQ_SPECCHIO3D?.mostra(q,{razza:N.razza,classe:N.classe,genere:N.genere,veste:N.veste,look:AS.pulisci(N.look,N.razza)},N.passo===2&&N.vicino?'viso':'figura')}
function figuraGrande(p){const d=window.SQ_SCENA4?.dipinta(p,true),f=d?.file||'generici/umano-uomo-leggero';return {src:f.startsWith('generici/')?CREA_ART+'figure/'+f.slice(9)+'.webp':'art/scontro/'+f+'-fronte.webp',alto:Math.round((d?.alto||1.24)/1.34*1000)/1000}}
/* quanto conta nella storia chi scegli di essere */
function contaStoria(k,v){
 const n=(window.SQ_IDENTITA_V2?.IDENTITA||[]).filter(x=>x.req[k]===v).length,m=k==='bg'?(window.SQ_PERSONALI||[]).filter(x=>x.sfondo===v).length:0;
 return V2&&n?`Nella storia apre ${n===1?'una risposta che gli altri non hanno':n+' risposte che gli altri non hanno'}${m?` e ${m} scene solo tue`:''}.`:'';
}
function datiCrea(){
 const N=nuovoV4(),R=D5.RAZZE[N.razza],K=D5.CLASSI[N.classe],Rn=D5.nomeRazza(N.razza,N.genere),Kn=D5.nomeClasse(N.classe,N.genere),d=dotazioneNuova(N),o=CZ.opzioni(N.classe),sc=N.scelte,PV=window.SQ_PRIVILEGI5E,INC=D5.INCANTESIMI;
 const pg=R5.creaEroe({razza:N.razza,classe:N.classe,dotazione:d}),chi={razza:N.razza,classe:N.classe,genere:N.genere,veste:N.veste};
 const look=AS.pulisci(N.look,N.razza),visto={...chi,look},P3=window.SQ_PERSONA3D;
 const noteMagie=sc.incantesimi||d.incantesimi,noteComp=sc.competenze||d.abilita,armi=o.armi[sc.armi]?sc.armi:0;
 const poteri=[...PV.diPg({classe:N.classe,livello:1}),...PV.passiviDi({classe:N.classe,livello:1})].map(x=>({nome:x.nome,desc:x.desc}));
 if(d.incantesimi.length)poteri.push({nome:'Magie',desc:D5.DOTAZIONE[N.classe].incantesimi.map(i=>INC[i].nome).join(', ')+'.'});
 const max=Math.max(...Object.values(d.stats)),pri=K.statPri,dadi=a=>window.SQ_GLOSSARIO5E?SQ_GLOSSARIO5E.dadiChiari(a.danno[0],a.danno[1]):a.danno[0]+'d'+a.danno[1];
 return {passo:N.passo,razza:{id:N.razza,nome:Rn,tratti:R.tratti,storia:contaStoria('razza',N.razza)},classe:{id:N.classe,nome:Kn,ruolo:(RUOLO5[N.classe]||'').replace(/^./,x=>x.toLowerCase()),poteri,storia:contaStoria('classe',N.classe)},genere:N.genere,veste:N.veste,nome:N.nome,
  razze:Object.values(D5.RAZZE).map(r=>({id:r.id,nome:D5.nomeRazza(r.id,N.genere),volto:voltoDipinto({razza:r.id,classe:N.classe,genere:N.genere,veste:N.veste??CZ.VESTI[N.classe][0]})})),
  classi:Object.values(D5.CLASSI).map(c=>({id:c.id,nome:D5.nomeClasse(c.id,N.genere),ruolo:RUOLO5[c.id]||'',icona:`art/icone/${ICONA_CLASSE[c.id]||'poteri/campione'}.svg`})),
  look,vicino:N.vicino,aspetto:AS.opzioni(visto,P3.copre(visto,window.SQ_RICETTA3D.ricetta(visto))),
  vesti:o.vesti.map(v=>({id:v,nome:CZ.NOMI_VESTI[v]})),
  origini:D5.BACKGROUND,origine:{...(D5.BACKGROUND.find(b=>b.id===N.background)||D5.BACKGROUND[0]),storia:contaStoria('bg',N.background)},paure:D5.SEMI_PAURA,paura:D5.SEMI_PAURA.find(b=>b.id===N.semePaura)||D5.SEMI_PAURA[0],
  doni:DO.DONI.map(x=>({id:x.id,nome:x.nome,breve:x.breve,icona:`art/icone/poteri/${x.icona}.svg`})),dono:DO.def(N.dono)||DO.DONI[0],
  stat:CZ.STAT.map(id=>({id,v:d.stats[id],pri:id===pri})),presa:N.presa,avviso:d.stats[pri]<max?`Con la tua classe conta soprattutto ${glN(pri)}: con un numero più basso manchi più spesso.`:'',
  armi:o.armi.map(a=>({nome:a.nome,nota:a.nota,fig:NG?.immagine(a.armi[0]),danno:'Sangue '+dadi(D5.ARMI[a.armi[0]])+(a.scudo?', con scudo':'')})),arma:armi,
  magie:o.magie.map(g=>({livello:g.livello,quante:g.quante,voci:g.lista.map(i=>({id:i,nome:INC[i].nome,on:noteMagie.includes(i),icona:/src="([^"]+)"/.exec(window.SQ_SCONTRO_V4?.iconaPotere?.('inc:'+i,INC[i].nome)||'')?.[1]}))})),
  competenze:{quante:o.competenze.quante,voci:o.competenze.lista.map(i=>({id:i,nome:D5.ABILITA[i].nome,on:noteComp.includes(i)}))},
  cambiato:Object.keys(sc).length>0,voce:N.voce,
  numeri:[['Vita',pg.hpMax],['Difesa',pg.ca],['Eco',pg.sanMax]],figura:figuraGrande(chi),
  riepilogo:[['Razza',`${Rn}, ${N.genere==='f'?'donna':'uomo'}`],['Classe',Kn],['Passato',(D5.BACKGROUND.find(b=>b.id===N.background)||{}).nome],['Paura',(D5.SEMI_PAURA.find(b=>b.id===N.semePaura)||{}).nome],['Abilità',(DO.def(N.dono)||DO.DONI[0]).nome],['Arma',o.armi[armi].nome],...(d.incantesimi.length?[['Magie',d.incantesimi.map(i=>INC[i].nome).join(', ')]]:[])],
  alTavolo:!!S()&&APP.mode!=='home',annulla:Object.keys(APP.miei).length>0,
  scena:`<div class="c4-palco"><img class="c4-fondo" src="${CREA_ART}fondo.webp" alt=""><img class="hv-velo" src="${HOME_ART}nebbia.svg" alt=""></div>`};
}
/* una scelta della creazione; cambiare classe rimette armi, magie e numeri consigliati */
function scegliNuovo(k,v){
 const N=nuovoV4(),sc=N.scelte,o=CZ.opzioni(N.classe),d=dotazioneNuova(N);N.voce=null;
 if(k!=='scambia')N.presa=null;
 if(k==='passo5e'){N.passo=Math.max(0,Math.min(window.SQ_CREA_V4.PASSI.length-1,+v||0));return}
 if(k==='acaso'){Object.assign(N,CZ.aCaso(),{scelte:{}});N.look=AS.aCaso(N.razza,N.genere);N.suo=false;return} /* il nome no: quello lo scrive sempre chi gioca */
 if(k==='vicino'){N.vicino=!N.vicino;return}
 if(k==='look'){const [campo,q]=v.split('.');N.suo=true;N.look=AS.pulisci({...N.look,[campo]:['pelle','alto','largo'].includes(campo)?+q:campo==='cappuccio'?q==='true':q},N.razza);if(['pelle','capelli','crini','barba','segno','cappuccio'].includes(campo)===false)N.vicino=false;return}
 if(k==='bg'){N.background=v;return}
 if(k==='dono'){if(DO.def(v))N.dono=v;return}
 if(k==='seme'){N.semePaura=v;return}
 if(k==='consigliato'){N.scelte={};return}
 if(k==='arma5e'){sc.armi=+v;N.voce={nome:o.armi[+v]?.nome||'',desc:o.armi[+v]?.nota||''};return}
 if(k==='magia5e'){const g=o.magie.find(x=>x.lista.includes(v));if(!g)return;const ora=sc.incantesimi||d.incantesimi;sc.incantesimi=o.magie.flatMap(x=>{const mie=ora.filter(i=>x.lista.includes(i));return x===g?CZ.alterna(mie,v,x.quante):mie});N.voce={nome:D5.INCANTESIMI[v].nome,desc:D5.INCANTESIMI[v].desc};return}
 if(k==='comp5e'){sc.competenze=CZ.alterna(sc.competenze||d.abilita,v,o.competenze.quante);const a=D5.ABILITA[v];N.voce={nome:a.nome,desc:`Nelle prove di ${a.nome} (${glN(a.stat)}) aggiungi il tuo bonus di competenza.`};return}
 if(k==='scambia'){if(!N.presa)N.presa=v;else{if(N.presa!==v)sc.stats=CZ.scambia(d.stats,N.presa,v);N.presa=null}return}
 if(k==='genere')N.genere=v==='f'?'f':'m';
 if(k==='razza5e'&&D5.RAZZE[v])N.razza=v;
 if(k==='classe5e'&&D5.CLASSI[v]&&v!==N.classe){N.classe=v;N.scelte={};N.veste=null}
 if(k==='veste')N.veste=+v;
 if((k==='genere'||k==='razza5e')&&!N.suo)N.look=AS.aCaso(N.razza,N.genere); /* finché non lo tocchi, l'aspetto segue la razza */
 if(!CZ.VESTI[N.classe].includes(N.veste))N.veste=CZ.VESTI[N.classe][0];
}
const SCELTE_NUOVO=['passo5e','acaso','bg','dono','seme','consigliato','arma5e','magia5e','comp5e','scambia','genere','razza5e','classe5e','veste','look','vicino'];
const inCreaV4=()=>document.documentElement.dataset.ui==='aaa'&&!!(CZ&&D5&&R5&&window.SQ_CREA_V4)&&APP.tab==='scheda';
const vCreaV4=()=>SQ_CREA_V4.vista(datiCrea());
/* apre una partita nuova con questo eroe: da solo si comincia subito, con gli amici si aspetta nella Lobby */
function partiCon(p,amici){
 APP.miei[p.id]=p;salvaMiei();APP.mio=p.id;LS.set('sq_mio',p.id);
 APP.S=C.nuova('La compagnia di '+p.nome);LS.set('sq_lobby',APP.S);APP.tab=amici?'tavolo':'gioco';apriLobby(codice());manda({type:'unisci',pg:p});if(!amici)manda({type:'pronto',pid:p.id});scrollTo(0,0);
}
/* scelte di livello (punti, aumento di caratteristica, nuove magie): usate dalla scheda classica e dalla v4 */
function crescitaBox(p,s,al){
 if(!al||!is5e(p)||s.combat||s.combat5e||p.livello>=20)return '';const ora=p.prossima||p.classe,nome=k=>esc(D5.CLASSI[k]?.nome||k),V=SQ.classiPossibili(p);
 const benefici=c=>{
  const v=SQ.anteprimaCrescita(p,c.id);
  if(!v)return '';
  const slot=Object.entries(v.slot||{}).filter(([,n])=>n).map(([l,n])=>n+' di '+l+'°');
  const parti=[v.nome+' · Vita '+v.vita];
  if(slot.length)parti.push('Slot '+slot.join(', '));
  if(v.magie)parti.push('Magie da scegliere '+v.magie);
  if(v.trucchetti.length)parti.push('Impari '+v.trucchetti.map(id=>D5.INCANTESIMI[id].nome).join(', '));
  return '<span class="xs">'+parti.map(esc).join('<br>')+'</span>';
 };
 const tasto=c=>`<button class="bt ${c.id===ora?'sang':'leg'} magia" data-u="crescita:${esc(p.id)}:${c.id}" aria-pressed="${c.id===ora}" ${c.ok&&c.id!==ora?'':'disabled'}><b>${nome(c.id)}</b><span class="xs">${c.id===ora?'i prossimi livelli vanno qui':c.ok?esc(RUOLO5[c.id]||''):esc(c.motivo.replace(/\b(FOR|DES|COS|INT|SAG|CAR)\b/g,x=>glN(x)))}</span>${c.ok?benefici(c):''}</button>`;
 return `<details class="carta mt punti" data-k="crescita"><summary>Prossimo livello: ${nome(ora)}</summary><p class="xs" style="margin:4px 0 8px;color:var(--mut)">Puoi crescere in una seconda classe: hai i poteri di tutte e due, ma arrivano sempre un po\' dopo rispetto a chi ne ha una sola. I livelli presi non si cambiano.</p><div class="magie-lista">${V.sort((a,b)=>(b.mia-a.mia)||(b.ok-a.ok)).map(tasto).join('')}</div></details>`;
}
function scelteLivello(p,s,al){
 if(!is5e(p)||!window.SQ_ALBERO)return '';const n=al?scelteDaFare(s,p):0;
 return `<button type="button" class="al4-porta${n?' ne-ha':''}" data-u="albero:${esc(p.id)}">${n?`<b>${n}</b>`:''}<span>L'albero dei potenziamenti<small>${n?(n===1?'una scelta ti aspetta':'scelte ti aspettano'):'poteri, corpo, armi e magie'}</small></span></button>`}
function origineMagia(p,sp){
 if(!p.classi)return '';
 const k=window.SQ_MAGIA5E.fonte(p,sp);
 return k?' · '+D5.CLASSI[k].nome+' ('+D5.CLASSI[k].statInc+')':'';
}
function magieNuove(p,s,al){
 const mg=SQ.magiePendenti(p);
 if(!mg||!al||s.combat||s.combat5e)return '';
 const MG=window.SQ_MAGIA5E;
 const riga=sp=>{
  const fonti=MG.fonti(p,sp);
  const livello=sp.livello?'livello '+sp.livello:'trucchetto, sempre pronto';
  const comando=k=>'impara:'+p.id+':'+sp.id+':'+k;
  const titolo='<b>'+esc(sp.nome)+'</b><span>'+esc(livello+ (fonti.length===1?origineMagia(p,sp):''))+'</span><span>'+esc(sp.desc)+'</span>';
  if(fonti.length===1)return '<button type="button" class="al4-magia" data-u="'+esc(comando(fonti[0]))+'">'+titolo+'</button>';
  const bottoni=fonti.map(k=>{
   const d=D5.CLASSI[k],mod=R5.mod(p.stats[d.statInc]||10);
   const voce=d.nome+' · '+d.statInc+' '+(mod>=0?'+':'')+mod;
   return '<button type="button" class="bt leg full" style="min-height:48px;min-width:48px;width:100%;margin-top:5px" aria-label="'+esc('Impara '+sp.nome+' come '+voce)+'" data-u="'+esc(comando(k))+'">'+esc(voce)+'</button>';
  });
  return '<div class="al4-magia" role="group" aria-label="'+esc(sp.nome)+'">'+titolo+bottoni.join('')+'</div>';
 };
 return `<details class="al4-nuove" data-k="magie" ${APP.aperti.has('magie')?'open':''}><summary>${mg===1?'Una magia nuova da imparare':mg+' magie nuove da imparare'}</summary>${p.classi?'<p style="padding:0 16px">Scegli da quale classe imparare la magia. Userai la sua caratteristica a ogni lancio. Gli slot restano condivisi.</p>':''}<div class="al4-imp">${SQ.magieImparabili(p).map(riga).join('')}</div></details>`
}
/* l'albero dei potenziamenti (js/albero-v4.js): si apre sopra la scheda. APP.albero = {pid, pagina, sel, tempra, nuovo} */
function vAlbero(p,s,al){
 const A=APP.albero,puoi=!!(al&&!s.combat&&!s.combat5e),neg=window.SQ_NEGOZIO,mg=al?SQ.magiePendenti(p):0,punti=al?SQ.puntiPendenti(p):0;
 const figura=x=>x.tipo==='magia'?(window.SQ_SCONTRO_V4?.iconaPotere?.('inc:'+x.id,x.nome)||ico('c_eco','')):neg?.immagine?neg.immagine(x.dis||x.id,'al4-img',x.tipo==='arma'?(p.potenz||{})[x.id]:0,x.tipo==='arma'?window.SQ_ALBERO5E?.tempraDi(p,x.id):''):ico(x.tipo==='arma'?(window.SQ_ICO?.['o_'+x.id]?'o_'+x.id:'c_danno'):'c_difesa','');
 return SQ_ALBERO.vista({esci:A.da?'Negozio':'Scheda',p,punti,puoi,campo:!s||s.fase==='citta'||!al,fucina:(s?.sede||{}).fucina||0,pagina:A.pagina,sel:A.sel,tempra:A.tempra,nuovo:A.nuovo,avviso:{albero:punti>0||(al&&STRADE?.pendente(p)),corpo:0,armi:mg>0},volto:datiSchedaV4(p).volto,figura,lumite:neg?.borsa?neg.borsa(p.lumite||0):'',magieNuove:magieNuove(p,s,al),piano:A.piano,posto:A.posto,ruoli:RUOLO5,puntiDi:SQ.puntiPendenti})}
/* scheda v4 (tavola di stile di Pietro): testa, caratteristiche, vita e sanità, equipaggiamento, poteri; zaino e altro sotto */
/* dati della scheda v4 di un personaggio 5e: usati dalla scheda e dallo scontro (zaino, scheda dell'alleato) */
function datiSchedaV4(p){
 const liv=p.livello||R5.livelloDaXp(p.xp||0),classeObj=D5.CLASSI[p.classe],razzaNm=D5.nomeRazza(p.razza,p.genere),hpTot=p.hpMax||R5.hpMax(p);
 const PV=window.SQ_PRIVILEGI5E,MG=window.SQ_MAGIA5E;
 const poteri=PV&&MG?PV.diPg({...p,livello:liv}).map(x=>({nome:x.nome,sub:x.usi?`${x.usi(PV.livP({livello:liv},x))} ${x.usi(PV.livP({livello:liv},x))===1?'volta':'volte'} a scontro`:x.dono?'abilità speciale, una volta a giro':'sempre',desc:x.desc})).concat(PV.passiviDi({...p,livello:liv}).concat(window.SQ_STRADE5E?.passivi({...p,livello:liv})||[]).concat(window.SQ_ALBERO5E?.passivi(p)||[]).map(x=>({nome:x.nome,sub:'sempre attivo',desc:x.desc}))).concat((D5.RAZZE[p.razza]?.tratti||[]).filter(x=>!RZPOT(p.razza,x)).map(x=>({nome:x.nome,sub:D5.nomeRazza(p.razza,p.genere),desc:x.desc}))).concat((p.incantesimi||[]).map(id=>D5.INCANTESIMI[id]).filter(sp=>sp&&MG.utile(sp)).sort((x,y)=>x.livello-y.livello).map(sp=>({nome:sp.nome,sub:(sp.livello?'magia di livello '+sp.livello:'trucchetto')+origineMagia(p,sp),desc:sp.desc}))):[];
 const armi=(p.armi||[]).map(id=>D5.ARMI[id]).filter(Boolean).map((x,i)=>({mano:i===0,id:x.id,nome:x.nome+((p.potenz||{})[x.id]?' +'+p.potenz[x.id]:''),fig:NG?.immagine(x.id,'',(p.potenz||{})[x.id],window.SQ_ALBERO5E?.tempraDi(p,x.id)),ico:'attacca',tratto:x.tratto,nota:(i?'':'in mano, ')+'Sangue '+(window.SQ_GLOSSARIO5E?SQ_GLOSSARIO5E.dadiChiari(x.danno[0],x.danno[1]):x.danno[0]+'d'+x.danno[1])+', '+x.dannoTipo}));
 const arm=p.armatura&&D5.ARMATURE[p.armatura]?[{nome:D5.ARMATURE[p.armatura].nome+((p.potenz||{}).armatura?' +'+p.potenz.armatura:''),fig:NG?.immagine(p.armatura),ico:'armatura'}]:[];if(p.scudo)arm.push({nome:'Scudo',fig:NG?.immagine('scudo'),ico:'armatura'});
 const volto=imgVolto(p,1)||ritratto(p,'');
 return {nome:p.nome,chi:`${razzaNm}, ${SQ.nomeClassi(p)}`,livello:liv,stats:p.stats,hp:p.hp,hpMax:hpTot,san:p.san??p.sanMax,sanMax:p.owner===DEV?p.sanMax:0,lumite:p.lumite,ca:R5.calcolaCA(p),oggetti:armi.concat(arm),poteri,volto};
}
/* scheda v4 (tavola di stile di Pietro): testa, caratteristiche, vita e sanità, equipaggiamento, poteri; zaino e altro sotto */
function vSchedaV4(p,s,al,citta,lista){
 let sotto=segretoScheda(p,s,al)+`<details class="sk4-piu" data-k="sk4piu" ${APP.aperti.has('sk4piu')?'open':''}><summary>Zaino, mente e oggetti speciali</summary>${menteScheda(p)}<div class="zaino">${specialiBox(p,al)}</div>${zainoBox(p,al,citta)}</details>`;
 if(al&&!s.combat&&!s.combat5e)sotto+=`<button class="sk4-link" data-u="lascia:${esc(p.id)}">Alzati dal tavolo</button>`;
 if(lista.length>1)sotto+=`<div class="sk4-altri"><h2>I tuoi personaggi</h2><div>${lista.map(x=>`<button type="button" class="sk4-altro" data-u="usa:${esc(x.id)}" aria-pressed="${x.id===p.id}">${esc(x.nome)}</button>`).join('')}</div></div>`;
 if(!APP.creaNuovo)sotto+=`<button class="sk4-link" data-u="nuovo_pg">Aggiungi un altro personaggio</button>`;
 const d=datiSchedaV4(p);if(al&&!s.combat&&!s.combat5e)d.oggetti.forEach(o=>{if(o.mano===false)o.prendi={type:'impugna5e',pid:p.id,id:o.id}});
 return SQ_SCHEDA_V4.vista({...d,scelte:(p.dono?'':donoBox(p,al,citta))+crescitaBox(p,s,al)+scelteLivello(p,s,al),sotto:(p.dono?donoBox(p,al,citta):'')+sotto});
}
/* scontro v4: zaino del proprio personaggio e scheda di chi è di turno */
function zainoScontroV4(sc,v){const id=v?.tuoTurno?v.turnoId:mio()?.id,p=(id&&schedaPg5e(id))||mio();if(!p||!is5e(p)||!window.SQ_SCHEDA_V4)return '';try{const d=datiSchedaV4(p);return SQ_SCHEDA_V4.compatta({...d,poteri:[],primo:zainoBox(p,!!(live5()&&C.inCalma?.(S())&&APP.miei[p.id]),false)})}catch(e){console.error('zaino v4',e);return ''}}
/* Il Master dentro le stanze: si scrive che cosa si fa, lui propone una prova, il dado lo tira il gioco (js/dnd5e/esplora5e.js, proponi) */
const sussurriStanza=()=>{const s=S(),p=mio();return live5()&&s&&p&&C.sussurriQui?C.sussurriQui(s,p):[]};
function foglioMaster(v){
 if(!live5()||!v?.luogo||v.esito||!AIGM)return '';
 const s=S(),sc=scontro5eAttivo(),c=sc.creature[v.turnoId],mioT=v.tuoTurno&&c,p=mio(),r=APP.aiRisposta?.canale==='stanza'||APP.aiRisposta?.stanza?APP.aiRisposta:null;
 const ness=sussurriStanza(),vicini=mioT?SQ_ESPLORA5E.contesto(sc,c).accanto:[],prova=(v.azioni||[]).find(g=>g.k==='ges:libero:'),att=APP.aiLoading?'disabled':'';
 const bott=(u,t,d='',dis='')=>`<button type="button" class="sv4-riga sv4-chiedi" data-u="${esc(u)}" ${dis}>${t}${d?`<small>${d}</small>`:''}</button>`;
 const segreto=ness.map(x=>x.mio&&inDue(s)?`<details class="sussurro" data-k="suss-st-${esc(p.id)}" ${APP.aperti.has('suss-st-'+p.id)?'open':''}><summary>Solo per ${esc(p.nome)}: tocca per leggere</summary><p>${esc(x.testo)}</p></details>`:`<div class="sussurro"><small>${x.mio?'Solo tu lo sai':`Lo sapete da ${esc(x.chi)}`}</small><p>${esc(x.testo)}</p></div>`).join('');
 if(!mioT)return `<p class="sm">Quando tocca a te puoi scrivere al Master che cosa fai.</p>`+segreto;
 let h='';
 /* la risposta sta in cima: è quello che si aspetta di leggere */
 if(r)h+=`<p class="sv4-risposta">${r.battuta?`<b>${esc(r.chi||'')}</b> «${esc(r.battuta)}»`:esc(r.narrazione||'')}</p>`;
 if(prova)h+=bott('s5e:ges:libero:','Tira il dado',esc(prova.d)+'. Costa un\'azione',prova.ok?'':'disabled');
 h+=`<input id="ai-ask" maxlength="200" placeholder="${r?'Altro ancora':'Per esempio: ascolto sotto le assi'}" aria-label="Che cosa fa ${esc(c.nome)}">`+bott('stanza_fai',APP.aiLoading?'Il Master pensa…':'Chiedi al Master','ti dice che prova serve, il dado decide',att)+vicini.map(n=>bott('stanza_di:'+n,`Dillo a ${esc(n)}`,'parlare non costa azioni',att)).join('')+(RICONOSCI()?bott('detta:ai-ask','Detta a voce'):'')+segreto;
 if(r?.sorgente==='fallback')h+=`<p class="xs mut mt">Ha risposto il Regista senza IA: le risposte sono più semplici.</p>`;
 return h;
}
/* solo il telefono che ospita parla col Master: controlla che l'eroe sia di chi chiede e che tocchi a lui, scrive la proposta nella partita */
async function masterStanza(m,dev){
 const s=S(),st=s?.combat5e,sc=st?.scontro,c=sc?.creature?.[m.pid],testo=String(m.testo||'').trim().slice(0,200);
 const suo=()=>{const x=S()?.combat5e;return x===st||x?.seed===st?.seed&&x?.scontro?.creature?.[m.pid]};
 if(!sc?.esplora||!c||s.pgs[m.pid]?.owner!==dev||!SQ_COMBAT5E.blocco(sc).includes(m.pid))return {errore:'Aspetta il tuo turno'};
 const qui=SQ_ESPLORA5E.contesto(sc,c),a=m.a&&qui.accanto.includes(m.a)?m.a:'';
 if(m.a&&!a)return {errore:'Non è più accanto a te'};
 const opts={...masterOpz('azione',testo,''),scenaAncora:qui,canoneScena:qui.testo,personaggio:a?C.personaQui(s,a):null};
 if(st.lenti)delete st.lenti[m.pid];
 const res=a?{...await AIGM.chiediDialogo(opts),chi:a,stanza:true}:await AIGM.chiediStanza(opts);
 if(!suo())return {errore:'Il gioco è andato avanti'};
 const ora=S().combat5e;
 if(a){C.applicaIA(S(),{conseguenze:{relazioni:res.conseguenze?.relazioni||[]}});ora.log.push(`${c.nome}: «${testo}»`,`${a}: «${res.battuta}»`)}
 else{SQ_ESPLORA5E.proponi(ora.scontro,ora.scontro.creature[m.pid],{...res,testo});ora.log.push(`${c.nome}: «${testo}»`,res.narrazione)}
 C.aiMemoPush(S(),c.nome,testo);C.aiMemoPush(S(),a||'Master',a?res.battuta:res.narrazione);
 return res;
}
function chiediStanza(a){
 const testo=($('#ai-ask')?.value||'').trim(),p=S()?.pgs?.[vista5()?.turnoId];if(!testo){toast('Scrivi che cosa fai');return $('#ai-ask')?.focus()}if(!p)return;
 APP.aiRisposta=null;APP.aiLoading=true;const m={type:'ai_richiesta',canale:'stanza',pid:p.id,testo,a};
 if(host())masterStanza(m,DEV).then(r=>{APP.aiLoading=false;if(r.errore)toast(r.errore);else{APP.aiRisposta=r;if($('#ai-ask'))$('#ai-ask').value='';cambiato()}render()}).catch(e=>{APP.aiLoading=false;console.error('Master nelle stanze',e);toast('Il Master non ha risposto');render()});
 else{NET.manda(m);clearTimeout(chiediStanza.t);chiediStanza.t=setTimeout(()=>{if(APP.aiLoading){APP.aiLoading=false;toast('Il Master non ha risposto');render()}},16000)}
 render();
}
function alleatoScontroV4(sc){const id=sc?.ordine?.[sc.idx],c=id&&sc.creature?.[id];if(!c||c.lato!=='pg'||id===mio()?.id||!window.SQ_SCHEDA_V4)return '';const p=schedaPg5e(id);if(!p||!is5e(p))return '';try{return SQ_SCHEDA_V4.compatta({...datiSchedaV4(p),hp:c.hp??p.hp})}catch(e){console.error('alleato v4',e);return ''}}
function vScheda(){
 if(document.documentElement.dataset.ui==='aaa'&&D5&&R5){const n=Object.keys(APP.miei).length;if(!n||APP.creaNuovo){try{return vCreaV4()}catch(e){console.error('crea v4',e)}}}
 const s=S(),lista=Object.values(APP.miei);let h='';
 const p0=mio()||APP.miei[APP.mio]||lista[0],p=p0&&(s?.pgs[p0.id]||p0);
if(p&&APP.albero&&APP.albero.pid===p.id&&is5e(p)&&D5&&R5&&window.SQ_ALBERO){try{return vAlbero(p,s,!!(s&&s.membri.includes(p.id)))}catch(e){console.error('albero',e);APP.albero=null}}
if(p){const al=s&&s.membri.includes(p.id),citta=!s||s.c?.fase==='citta',e5=is5e(p)&&D5&&R5;
  const razzaNm=e5?D5.nomeRazza(p.razza,p.genere):(RAZZE[p.razza]?.n||p.razza);
  const classeObj=e5?D5.CLASSI[p.classe]:null;
  const bgNm=e5?((D5.BACKGROUND||[]).find(b=>b.id===p.background)||{}).nome:'';
  const gildaNm=e5?(classeObj?`${SQ.nomeClassi(p)} · ${bgNm||classeObj.gilda}`:p.classe):(GILDE[p.gilda]?.n||p.gilda);
  const hpTot=e5?(p.hpMax||R5.hpMax(p)):hm(p);
  const liv=e5?(p.livello||R5.livelloDaXp(p.xp||0)):lv(p);
  if(e5&&document.documentElement.dataset.ui==='aaa'&&window.SQ_SCHEDA_V4){try{return vSchedaV4(p,s,al,citta,lista)}catch(e){console.error('scheda v4',e)}}
  h+='<div class="sch-l"><div class="sch-c1">';
  h+=`<div class="carta" style="margin-bottom:14px"><div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:12px"><div class="sch-rt">${ritratto(e5?{...p,gilda:GILDE[p.gilda]?p.gilda:'cavatore'}:p,'')}</div><div style="flex:1"><h2 style="margin:0">${esc(p.nome)}</h2><div class="meta">${e5?'':ico('r_'+p.razza,'')}${esc(razzaNm)} ${e5?'· ':ico('g_'+p.gilda,'')}${esc(gildaNm)}</div><div class="meta mt">${ico('c_livello','')}Livello ${liv} · ${p.xp||0} punti esperienza${e5?glQ('xp'):''}</div>${p.stato==='morto'?`<div class="meta" style="color:var(--sang)">${ico('u_morte','')}Smarrito per sempre</div>`:''}</div></div>
  <div class="row sp sm mt"><b>${ico('c_vita','')} Vita ${p.hp}/${hpTot}${e5?glQ('pf'):''}</b>${e5?`<b>${ico('c_eco','')} Eco ${p.san??p.sanMax}/${p.sanMax}</b>`:`<b>${ico('c_eco','')} Eco ${p.eco}/10 · ${SQ.eco(p.eco)[0]}</b>`}</div>${e5?menteScheda(p):''}<div class="bar"><i style="width:${Math.min(100,Math.round(p.hp/hpTot*100))}%"></i></div>${e5?`<div class="bar sanita"><i style="width:${Math.max(0,Math.min(100,Math.round((p.san??p.sanMax)/(p.sanMax||1)*100)))}%"></i></div>`:`<div class="pips">${Array.from({length:10},(_,i)=>`<i class="${i<(p.cicatrice||0)?'sc':i<p.eco?'on':''}"></i>`).join('')}</div>`}<div class="row sp sm mt"><b>${ico('c_lumite','')} Lumite ${p.lumite??20}</b>${s?.cassa?`<span class="xs">Cassa comune ${s.cassa}</span>`:''}</div>${!e5&&p.cicatrice?`<p class="xs" style="margin:6px 0 0;color:var(--mut)">${p.cicatrice} cicatrici: l'Eco non scende più sotto ${p.cicatrice}.</p>`:''}</div>`;
  h+='</div><div class="sch-c2">';
  h+='<!--scelte-->';
  if(e5){
   const seme=D5.SEMI_PAURA.find(x=>x.id===p.semePaura);
   const PR5=window.SQ_PROGRESSIONE5E,AM5=window.SQ_AMBIENTE5E;
   const comp=PR5?PR5.competenza(liv):2;
   const sf=AM5?AM5.sfinimento52(p.sfinimento||0):{livello:p.sfinimento||0,malusD20:0};
   h+=`<div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr))">${['FOR','DES','COS','INT','SAG','CAR'].map(k=>{const v=p.stats?.[k]??10;return`<div class="stat"><div><b>${v}</b><span>${glN(k)} (${fmtMod(v)})${glQ(k)}</span></div></div>`}).join('')}</div>`;
   h+=`<div class="stats mt" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="stat"><div>${ico('c_difesa','')}<b>${R5.calcolaCA(p)}</b><span>Classe Armatura${glQ('ca')}</span></div></div><div class="stat"><div><b>+${comp}</b><span>Competenza</span></div></div><div class="stat"><div><b>${sf.livello}${sf.malusD20?` (${sf.malusD20})`:''}</b><span>Sfinimento${glQ('sfinimento')}</span></div></div></div>${seme?`<p class="seme-riga"><span>Seme di Paura</span> <b>${esc(seme.nome)}</b></p>`:''}`;
   h+=poteriScheda(p,liv);
  }else{
   h+=`<div class="stats">${['FOR','AGI','MEN'].map(k=>`<div class="stat"><div>${ico(SI[k],'')}<b>${SQ.stat(p,k)}</b><span>${STAT[k]}</span></div></div>`).join('')}</div>
   <div class="stats mt" style="grid-template-columns:repeat(2,minmax(0,1fr));max-width:260px;margin-inline:auto"><div class="stat"><div>${ico('c_difesa','')}<b>${SQ.dif(p)}</b><span>Difesa</span></div></div><div class="stat"><div>${ico('c_danno','')}<b style="font-size:22px">${SQ.fmt(OGGETTI[p.arma]?.danno||[1,4])}</b><span>Danno</span></div></div></div>`;
   const pu=SQ.punti(p);if(pu>0&&al&&!s.combat&&!s.combat5e)h+=`<div class="carta mt punti"><b>${pu} ${pu===1?'punto':'punti'} da spendere</b><p class="xs" style="margin:2px 0 8px;color:var(--mut)">Ogni livello dà un punto. Salire costa 1, poi 2, poi 3 punti (massimo +3).</p><div class="row">${['FOR','AGI','MEN'].map(k=>{const q=(p.alloc||{})[k]||0;return bt({type:'punto',pid:p.id,stat:k},`+ ${STAT[k]} · ${q+1}`,'leg',q>=3||pu<q+1)}).join('')}</div></div>`;
   if(RAZZE[p.razza]?.tratto)h+=`<p class="sm mt tratto">${esc(RAZZE[p.razza].tratto)}</p>`;
   if(s&&s.legami){const L=s.membri.filter(id=>id!==p.id&&s.pgs[id]).map(id=>[s.pgs[id].nome,SQ.legame(s,p.id,id)]).filter(x=>x[1]>0);if(L.length)h+=`<p class="sm legami">Legami: ${L.map(([n,v])=>`${esc(n)} ${'●'.repeat(Math.min(10,v))}${v>=10?' (fratelli di corda: +2 al tiro)':v>=4?' (+1 al tiro)':''}`).join(' · ')}</p>`}
  }
   const hBase=h;h='';/* le scelte di livello vanno in cima, subito sotto il ritratto */
   h+=crescitaBox(p,s,al)+scelteLivello(p,s,al);
   h=hBase.replace('<!--scelte-->',()=>h);
  h+='</div><div class="sch-c3">';
  if(e5){
   const armi5e=(p.armi||[]).map(id=>D5.ARMI[id]).filter(Boolean);
   const arm5e=p.armatura?D5.ARMATURE[p.armatura]:null;
   h+=`<div class="sec">Equipaggiamento</div><div class="zaino">${specialiBox(p,al)}${armi5e.map(a=>`<div class="carta"><b>${esc(a.nome)}</b><span class="xs" style="font-weight:500;color:var(--mut)">Sangue ${window.SQ_GLOSSARIO5E?SQ_GLOSSARIO5E.dadiChiari(a.danno[0],a.danno[1]):a.danno[0]+'d'+a.danno[1]}, ${esc(a.dannoTipo)}</span></div>`).join('')}${arm5e?`<div class="carta"><b>${esc(arm5e.nome)}</b><span class="xs" style="font-weight:500;color:var(--mut)">Classe Armatura ${arm5e.caBase}</span></div>`:''}</div>`;
   h+=zainoBox(p,al,citta);
  }else{
   h+=`<div class="sec">Addosso</div><div class="zaino">${[p.arma,p.armatura].filter(id=>id&&OGGETTI[id]).map(id=>`<div class="carta rar-b r${OGGETTI[id].rar||0} ${SQ.affine(p,OGGETTI[id])?'affine':''}">${ico('o_'+id)}${rarita(OGGETTI[id])}${esc(OGGETTI[id].n)}<span class="xs" style="font-weight:500;color:var(--mut)">${esc(descrOgg(OGGETTI[id]))}</span></div>`).join('')}</div>`;
   h+=zainoBox(p,al,citta);
   if(GILDE[p.gilda])h+=`<div class="sec">Abilità</div><div class="zaino" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr))">${GILDE[p.gilda].ab.map((a,i)=>`<div class="carta" style="${a.lv>lv(p)?'filter:grayscale(1) brightness(.6)':''};text-align:left;align-items:flex-start">${ico(`a_${p.gilda}_${i}`)}<b>${esc(a.n)}</b><span class="xs" style="font-weight:500;color:var(--mut)">${esc(a.t)}</span><span class="xs">liv ${a.lv} · ${a.eco} Eco</span></div>`).join('')}</div>`;
  }
  h+='</div></div>';
  if(al&&!s.combat&&!s.combat5e)h+=`<button class="bt leg full mt" data-u="lascia:${esc(p.id)}">Alzati dal tavolo</button>`;
 }
 if(lista.length>1)h+=`<div class="sec">I tuoi ${PGN==='personaggio'?'personaggi':'condannati'}</div><div class="pick">${lista.map(x=>`<button class="carta" data-u="usa:${esc(x.id)}" aria-pressed="${x.id===p?.id}">${ritratto({...x,gilda:GILDE[x.gilda]?x.gilda:'cavatore'})}<b>${esc(x.nome)}</b><span class="xs">liv ${is5e(x)?(x.livello||1):lv(x)}${x.stato==='morto'?', Smarrito':''}</span></button>`).join('')}</div>`;
 const N=APP.nuovo;
 if(lista.length&&!APP.creaNuovo){h+=`<button class="bt leg full mt" data-u="nuovo_pg">Aggiungi un altro ${PGN}</button>`;return h}
 if(lista.length)h+=`<button class="bt leg full mt" data-u="nuovo_pg_x">Annulla</button>`;
 h+=`<div class="mat mt"><details data-k="nuovo" open><summary><h2 style="margin:0;color:var(--carta)">Nuovo ${PGN}</h2></summary>
 <label for="pn">Nome</label><input id="pn" maxlength="30" placeholder="Corin Ashvale" autocomplete="off" style="font-size:20px">
 <div class="sec">Genere</div><div class="pick g2"><button class="carta" data-u="genere:m" aria-pressed="${N.genere!=='f'}"><b>Uomo</b></button><button class="carta" data-u="genere:f" aria-pressed="${N.genere==='f'}"><b>Donna</b></button></div>`;
 if(D5&&R5){
  h+=`<div class="sec">Background</div><div class="pick">${(D5.BACKGROUND||[]).map(b=>`<button class="carta" data-u="bg:${b.id}" aria-pressed="${N.background===b.id}"><b>${esc(b.nome)}</b><span class="xs">${esc(b.posizione)} · ${esc(b.desc)}</span></button>`).join('')}</div>`;
  h+=`<div class="sec">Razza</div><div class="pick">${Object.entries(D5.RAZZE).map(([k,r])=>`<button class="carta" data-u="razza5e:${k}" aria-pressed="${N.razza===k}">${razzaThumb(k,N.genere)}<b>${esc(r.nome)}</b><span class="xs">${r.vel} caselle a turno${r.scurovisione?', vede al buio':''}</span></button>`).join('')}</div>`;
  h+=`<div class="sec">Classe (${Object.keys(D5.CLASSI).length})</div><div class="pick">${Object.entries(D5.CLASSI).map(([k,cl])=>`<button class="carta" data-u="classe5e:${k}" aria-pressed="${N.classe===k}">${emb5e(cl)}<b>${esc(cl.nome)}</b><span class="xs">${esc(RUOLO5[k]||cl.gilda)}</span></button>`).join('')}</div>`;
  h+=`<div class="sec">Seme di Paura</div><div class="pick">${D5.SEMI_PAURA.map(sp=>`<button class="carta" data-u="seme:${sp.id}" aria-pressed="${N.semePaura===sp.id}"><b>${esc(sp.nome)}</b><span class="xs">${esc(sp.desc)}</span></button>`).join('')}</div>`;
  h+=`<div class="sec">Abilità speciale</div><div class="pick">${DO.DONI.map(x=>`<button class="carta" data-u="dono:${x.id}" aria-pressed="${N.dono===x.id}"><b>${esc(x.nome)}</b><span class="xs">${esc(x.desc)}</span></button>`).join('')}</div>`;
 }else{
  h+=`<div class="sec">Razza</div><div class="pick">${[...new Set(Object.values(RAZZE).map(r=>r.strato))].map(st=>`<div class="xs mut strato-t" style="grid-column:1/-1">${esc(STRATI[(st||1)-1]?.n||'')}</div>${Object.entries(RAZZE).filter(([,r])=>r.strato===st).map(([k,r])=>`<button class="carta" data-u="razza:${k}" aria-pressed="${N.razza===k}">${ritratto({razza:k,gilda:N.gilda,genere:N.genere})}<b>${esc(r.n)}</b><span class="xs">FOR ${r.FOR} · AGI ${r.AGI} · MEN ${r.MEN}</span><span class="xs mut st">${esc(STRATI[(st||1)-1]?.n||'')}</span></button>`).join('')}`).join('')}</div><p class="sm">${esc(RAZZE[N.razza].t)}</p>
  <div class="sec">Classe</div><div class="pick">${Object.entries(GILDE).map(([k,g])=>`<button class="carta" data-u="gilda:${k}" aria-pressed="${N.gilda===k}">${emblemaOverlay(k).replace('pg-em','pg-em solo')}<b>${esc(g.n)}</b></button>`).join('')}</div>
  <p class="sm">${esc(GILDE[N.gilda].t)} <b>Prima abilità:</b> ${esc(GILDE[N.gilda].ab[0].n)}: ${esc(GILDE[N.gilda].ab[0].t)}</p><p class="xs mut">Parte con ${GILDE[N.gilda].kit.map(i=>esc(OGGETTI[i].n)).join(', ')} e 20 lumite.</p>`;
 }
 h+=`<button class="bt sang full mt" data-u="crea">Crea il ${PGN}</button></details></div>`;
 return h;
}
/* «Debiti e promesse»: che cosa resta aperto delle scelte fatte (js/content/promesse_v2.js) */
function vPromesse(s){
 const P=window.SQ_PROMESSE_V2,g=P&&window.SQ_CAMPAGNA_V2&&s?.c?P.elenco(s.c.segni,(s.membri||[]).map(id=>s.pgs[id]).filter(Boolean)):[];if(!g.length)return '';
 const E={aperto:'Aperto',saldato:'Chiuso',rotto:'Rotto'};
 return `<section class="promesse" aria-label="Debiti e promesse"><h3>Debiti e promesse</h3>${g.map(x=>`<h4>${esc(x.titolo)}</h4><ul>${x.voci.map(v=>`<li class="pr-${v.esito}"><span class="pr-st">${E[v.esito]}</span><b>${esc(v.chi)}</b><p>${esc(v.testo)}</p>${v.fine?`<p class="pr-fine">${esc(v.fine)}</p>`:''}${v.cap?`<small>Capitolo ${v.cap}</small>`:''}</li>`).join('')}</ul>`).join('')}</section>`;
}
/* Diario: tre pagine. Promesse e fatti, creature incontrate (js/bestiario5e.js), quello che si è capito della storia (log.scoperto delle scene) */
const PAGINE_DIARIO={promesse:'Promesse',nomi:'Nomi',creature:'Creature',sappiamo:'Che cosa sappiamo'};
/* Il registro dei nomi (js/dnd5e/nomi5e.js): cancellati e custoditi, con chi se li è dimenticati */
function vNomi(s){
 const r=window.SQ_NOMI5E&&s?.c?SQ_NOMI5E.elenco(s):{cancellati:[],custoditi:[]};
 if(!r.cancellati.length&&!r.custoditi.length)return '<p class="mut">Un nome bruciato si paga due volte: chi lo dà perde il ricordo, chi lo conosceva lo dimentica. Qui resta la lista.</p>';
 const riga=(x,st)=>`<li class="pr-${st}"><b>${st==='rotto'?`<s>${esc(x.chi)}</s>`:esc(x.chi)}</b><p>${esc(x.ricordo)}</p>${x.altri?`<p class="pr-fine">${esc(x.altri)}</p>`:''}<small>Capitolo ${x.cap}</small></li>`;
 const parte=(t,l,st)=>l.length?`<h4>${t} · ${l.length}</h4><ul>${l.map(x=>riga(x,st)).join('')}</ul>`:'';
 return `<section class="promesse registro" aria-label="Registro dei nomi"><h3>Registro dei nomi</h3>${parte('Cancellati',r.cancellati,'rotto')}${parte('Custoditi',r.custoditi,'saldato')}</section>`;
}
function vCreature(s){
 const B=window.SQ_BESTIARIO5E,NV=window.SQ_NEMICI5E,l=B&&NV&&s?B.pagine(s,NV,window.SQ_CARTA5E?.trattoDi):[];
 if(!l.length)return '<p class="mut">Qui finiscono i nemici che incontrate. Punti deboli e resistenze li scoprite colpendo.</p>';
 let h='',strato=-1;for(const c of l){if(c.strato!==strato){h+=`${strato<0?'':'</ul>'}<h3>${esc(STRATI[c.strato]?.n||'')}</h3><ul class="creature">`;strato=c.strato}
  h+=`<li>${IMG?.ha?.(c.img)?`<img src="${esc(IMG.url(c.img))}" alt="" loading="lazy" decoding="async">`:'<span class="cr-vuoto" aria-hidden="true"></span>'}<div><b>${esc(c.nome)}</b>${c.capo?' <small>capo</small>':''}<small class="cr-n">${c.battuti?`Abbattuti: ${c.battuti}`:'Mai abbattuto'}</small><p>Incontri · ${c.incontri} ${c.provati.length?' · Danni provati · '+esc(c.provati.join(', ')):''}</p>${c.tratto?`<p><i>${esc(c.tratto.nome)}.</i> ${esc(c.tratto.testo)}</p>`:''}${c.note.map(t=>`<p class="cr-dif">${esc(t)}</p>`).join('')}${c.manca?'<p class="mut">C\'è ancora qualcosa da scoprire.</p>':''}</div></li>`}
 return h+'</ul>'}
function vSappiamo(s){
 const l=(s?.c?.confidati||[]).length?[{titolo:'Tra di voi',voci:s.c.confidati.map(x=>x.testo)}]:[],ind=C.indole&&s?.c?C.indole(s):null;if(ind)l.unshift({titolo:'Come vi conoscono',voci:[SQ_INDOLE_V2.MODI[ind].diario]});if(C.saputo)l.push(...C.saputo(s));if(!l.length)return '<p class="mut">Quello che capite della storia resta scritto qui, capitolo per capitolo.</p>';
 return l.map(x=>`<h3>${esc(x.titolo)}</h3><ul class="saputo">${x.voci.map(v=>`<li>${esc(v)}</li>`).join('')}</ul>`).join('')}
function registraCodice(s,p){
 if(!V2||!s?.c||!window.SQ_CODICE5E)return;
 const prima=LS.get('sq_codice',[]),dopo=SQ_CODICE5E.raccogli(prima,s,p);
 if(JSON.stringify(prima)!==JSON.stringify(dopo))LS.set('sq_codice',dopo);
}
function codiceBox(){
 if(!V2||!window.SQ_CODICE5E)return '';
 const voci=SQ_CODICE5E.pagine(LS.get('sq_codice',[]));
 return '<details class="carta mt punti" data-k="codice"><summary style="min-height:48px;cursor:pointer">Codice delle scoperte · '+voci.length+' / '+SQ_CODICE5E.totale+'</summary><p>Le pagine restano su questo dispositivo tra campagne dello stesso profilo. Nessun bonus di gioco.</p>'+voci.map(v=>'<h3>'+esc(v.titolo)+'</h3><p>'+esc(v.testo)+'</p>').join('')+'</details>';
}
function legameDiario(p){
 if(p?.famiglio==='nebbia')return '<p>Il gatto di nebbia ti segue. +2 a Indagare e Percezione nelle scene.</p>';
 const f=window.SQ_CAMPO5E?.legame(p);
 return f?'<p>'+esc(f[0])+' · +2 a '+esc(f[1])+' nelle scene.</p>':'';
}
function ricordiDiario(s){
 const righe=s?.c&&window.SQ_CAMPO5E?.memoria(s);
 return righe?.length?'<section class="carta mt" data-ricordi><h3>Ricordi del campo</h3>'+righe.map(t=>'<p>'+esc(t)+'</p>').join('')+'</section>':'';
}
function vDiario(){const s=S(),k=PAGINE_DIARIO[APP.diario]?APP.diario:'promesse',pr=s?vPromesse(s):'';
 const corpo=k==='nomi'?vNomi(s):k==='creature'?vCreature(s):k==='sappiamo'?vSappiamo(s):`${ricordiDiario(s)}${pr}${pr?'<h3 class="pr-log">Che cosa è successo</h3>':''}${s?`<ul class="log">${s.log.map(li).join('')}</ul>`:'<p class="mut">Il diario si riempie durante la partita.</p>'}`;
 return st4('diario',`<h2>Diario</h2>${codiceBox()}${s&&legameDiario(mio())||''}${s?medaglioniBox(s,mio()):''}${s?.c?.crepa?vCrepa(s,mio()):''}<div class="schede" role="group" aria-label="Pagine del diario">${Object.entries(PAGINE_DIARIO).map(([i,n])=>`<button data-u="diario:${i}" aria-pressed="${k===i}">${n}</button>`).join('')}</div>${corpo}`)}
const linkTavolo=()=>location.origin+location.pathname+'?t='+APP.code+(NET.LOCALE?'&locale':'')+(window.SQ_CAMPAGNA_V2&&window.SQ_ANTEPRIMA?.campagna!=='v2'?'&campagna=v2':''); /* nella demo la campagna è già quella: link più corto, QR più grosso */
let qrDi='',qrSvg='';
function qrTavolo(){const l=linkTavolo();if(l!==qrDi){qrDi=l;qrSvg=window.SQ_QR4?.disegna(l)||''}return qrSvg}
/* il codice a tutto schermo, da far inquadrare agli altri: si apre dalla lobby e dal menu dello scontro */
function mostraQr(){
 let e=$('#qrgrande');if(!APP.qr||APP.mode==='home'||NET.LOCALE){APP.qr=false;e?.remove();return}if(e&&e.dataset.c===APP.code)return;
 if(!e){e=document.createElement('div');e.id='qrgrande';document.body.appendChild(e)}e.dataset.c=APP.code;
 e.innerHTML=`<div class="qg-c" role="dialog" aria-label="Entra al tavolo ${esc(APP.code)}"><div class="qg-lastra">${qrTavolo()}</div><div class="qg-t"><h2>Entrate al tavolo</h2><p>Inquadrate con la fotocamera, oppure scrivete il codice nella schermata iniziale.</p><b class="qg-cod">${esc(APP.code)}</b><p class="qg-n">Vale anche per chi è uscito per sbaglio: ritrova il suo eroe.</p><div class="row"><button type="button" class="bt" data-u="copialink">Copia il link</button><button type="button" class="bt leg" data-u="qr">Chiudi</button></div></div></div>`;
}
/* v4: volto della serie nuova per razza (come nello scontro), altrimenti il ritratto classico */
function voltoV4(p){return imgVolto(p)||ritratto(p)}
function vTavolo(){
 if(document.documentElement.dataset.ui!=='aaa'||!window.SQ_LOBBY_V4)return vTavoloClassico();
 const s=S(),p=s&&mio(),c=s?.c||{},m=s?s.membri.map(id=>s.pgs[id]).filter(x=>x&&x.stato!=='morto'):[];
 const righe=m.map(x=>({nome:x.nome,img:voltoV4(x),stato:C.assente(s,x.id)?'Staccato':SQ_LOBBY_V4.statoGiocatore(x,c.pronti,c.fase),via:C.assente(s,x.id),pronto:!!c.pronti?.[x.id],mio:p&&x.id===p.id}));
 let bottone=null,nota='';
 if(s&&c.fase==='citta'&&p){const pr=!!c.pronti?.[p.id];bottone={attr:`data-a='${esc(JSON.stringify({type:'pronto',pid:p.id}))}'`,testo:pr?'Riprendi il gettone':c.cap?'Riprendi la discesa':'Comincia la discesa',scelto:pr};const qui=m.filter(x=>!C.assente(s,x.id)||c.pronti?.[x.id]),no=qui.filter(x=>!c.pronti?.[x.id]);nota=pr&&no.length?`Si aspetta ${aParole(no.map(x=>x.nome))}`:`${qui.length-no.length} di ${qui.length} pronti: si scende quando tutti hanno posato il gettone`}
 else if(s&&!p)bottone={attr:'data-u="tab:gioco"',testo:'Siediti al tavolo'};
 else if(s)bottone={attr:'data-u="tab:gioco"',testo:'Torna al gioco'};
 if(bottone&&s&&!p&&!Object.keys(APP.miei).length)bottone={attr:'data-u="tab:scheda"',testo:'Crea il personaggio'};
 else if(!s)nota='Aspetto il telefono che ha aperto la partita.';
 return SQ_LOBBY_V4.vista({codice:APP.code,qr:NET.LOCALE?'':qrTavolo(),righe,bottone,nota,sotto:`${s?chiManca(s):''}<div class="lv4-voci"><button type="button" data-u="impostazioni:partita">Impostazioni</button><button type="button" data-u="esci">Esci dalla partita</button></div>`,nome:s?.nome});
}
const comeSiGioca=()=>`${V2?comeSiGiocaV2():`<p><b>Nessun master.</b> La storia la racconta il gioco. A ogni scena un giocatore la legge ad alta voce, poi ognuno trascina una carta sul tappeto per votare. Vince la maggioranza; 45 secondi dopo il primo voto si decide comunque.</p>
 <p><b>Prove.</b> La tenta chi tra i votanti ha la caratteristica più alta: d20 più la caratteristica, contro il numero sulla carta.</p>
 <p><b>Tabellone.</b> Votate la stanza dove muovere la pedina rossa. Si gira la carta: mostro, evento, reperto, trappola, riposo o mercante. In fondo finisce il capitolo.</p>
 <p><b>Combattimento.</b> Al tuo turno trascina una carta azione su un nemico. Il dado lo tira il telefono che ospita. Poi attaccano i mostri.</p>
 <p><b>Sangue e Vita, Paura ed Eco.</b> Un colpo ti toglie Sangue e la Vita scende. Una paura ti toglie Eco: è quanto resta di te. Riti e scelte pesanti fanno lo stesso. Sotto metà compare uno <b>Stigma</b>, un segno sul corpo che non va più via. Sotto 20 arriva una follia che pesa sulle prove mentali. Sotto il 30% <b>vedi cose che gli altri non vedono</b>: a volte dicono il vero, a volte mentono. L'occhio che le accompagna non è sempre uguale: imparate a guardarlo. A zero la mente si spezza e il personaggio torna in superficie svuotato. Si recupera meditando al riposo e al tempio.</p>
 <p><b>Vita a zero.</b> Sei a terra: un alleato può rialzarti. Se lo scontro finisce prima, l'Ordine della Corda ti riporta su senza zaino.</p>`}
 <p class="xs" style="color:var(--mut)">Icone: game-icons.net (Lorc, Delapouite e altri, CC BY 3.0). Suoni fatti con earshot e da registrazioni libere: Sonic Pi, Minetest Game (CC0) e FluidR3 di Frank Wen (MIT).</p>`;
function vTavoloClassico(){
 const qr=NET.LOCALE?'':qrTavolo();
 return `<div class="mat"><div class="tit">Fate sedere gli altri</div><div class="carta" style="text-align:center"><div class="code">${esc(APP.code)}</div><button type="button" class="qr mt" data-u="qr" aria-label="Mostra il codice QR grande">${qr}</button><button class="bt full mt" data-u="copialink">${ico('u_copia','')}Copia il link</button></div></div>
 <button class="bt full mt" data-u="impostazioni:partita">Impostazioni</button><button class="bt leg full mt" data-u="esci">Esci dalla partita</button>
 <div class="sec">Come si gioca</div><div class="carta sm" style="line-height:1.55">${comeSiGioca()}</div>`;
}

/* ---------- suoni dal diario ---------- */
function suoniNuovi(){
 const s=S();if(!s)return;const nuovi=s.log.filter(l=>l.t>APP.logVisto);if(!APP.logVisto){APP.logVisto=s.log[0]?.t||1;return}APP.logVisto=s.log[0]?.t||APP.logVisto;
 let n=0;for(const l of nuovi.reverse()){if(n>2)break;const t=l.txt;let k=null;
  if(window.SQ_VFX&&/colpisce|manca|danni|abbattuto/.test(t))k=null;else if(/^racconta: «/.test(t))k='segreto';else if(/colpisce/.test(t))k=/CRITICO/.test(t)?'critico':'urlo';else if(/manca/.test(t))k='mancato';else if(/abbattuto/.test(t))k='caduta';else if(/danni/.test(t))k='colpo_lama';
  else if(/Vittoria/.test(t))k='vittoria';else if(/livello/.test(t))k='livello';else if(/Smarrito|non c'è più/.test(t))k='morte';else if(/compra|lumite/.test(t))k='lumite';else if(/si unisce/.test(t))k='gettone';else if(/Cura|cura|rialza/.test(t))k='cura';else if(/guardia|difesa/.test(t))k='scudo';else if(/Fuga|fuga/.test(t))k='fuga';else if(/Trova|Reperto/.test(t))k='oggetto';
  if(k){SFX.play(k,1,n*.25);n++}}
}
function feritePg(){const s=S();if(!s)return;let colpito=false;for(const id of s.membri){const p=s.pgs[id];if(!p)continue;const pr=APP.pgPrima[id];if(pr!=null&&p.hp<pr)colpito=true;APP.pgPrima[id]=p.hp}
 if(colpito){document.body.classList.remove('trema');void document.body.offsetWidth;document.body.classList.add('trema');try{navigator.vibrate?.(90)}catch(e){}}}

/* ---------- board 3D ---------- */
let b3dCtrl=null,b3dMode=null,b3dBox=null,b3dMapKey='',b3dMapCache=null,vista3d=null;
/* barra sotto il tabellone: legenda dei colori e cambio di vista (fuori dalla mappa, in italiano) */
const vistaB3D=()=>b3dCtrl?.getVista?.()||vista3d||(innerWidth<640?'topdown':'iso');
const etichettaVista=v=>v==='topdown'?'Vedi inclinato':"Vedi dall'alto";
const barraB3D=()=>`<div class="b3d-barra"><div class="b3d-leg"><span><i class="lg-mov"></i>puoi muoverti</span><span><i class="lg-att"></i>bersaglio</span><span><i class="lg-buio"></i>non vedi</span><span><i class="lg-turno"></i>di turno</span></div><button class="bt board3d-toggle" data-u="vista3d">${etichettaVista(vistaB3D())}</button></div>`;
/* Solo grafica dello scontro 5e. Ritratti dei nemici v2 sui segnalini 3D (se l'immagine non c'è resta l'iniziale). */
/* fascia del gruppo e carta alleato (js/fascia-gruppo5e.js, js/carta-nemico5e.js): ritratto del PG e tocco = evidenza + carta */
/* nella partita vera la creatura non porta con sé la scheda (ref): si prende dal gruppo */
const schedaPg5e=id=>scontro5eAttivo()?.creature?.[id]?.ref||S()?.pgs?.[id]||null;
// Il primo attacco identifica anche i richiami salvati prima dei medaglioni.
function sigilloEco5e(c){
 if(!c?.evocatoda)return '';
 const id=c.attacchi?.[0]?.id;
 const nome=new Map([['segugio_cenere','segugio-di-cenere'],['vedetta_sale','vedetta-di-sale'],['guscio_ferro','guscio-di-ferro']]).get(id);
 return nome?'art/icone/incantesimi/'+nome+'.svg':''
}
function ritrattoPg5e(id){const al=scontro5eAttivo()?.creature?.[id];const sigillo=sigilloEco5e(al);if(sigillo)return `<img src="${sigillo}" alt="" style="object-fit:contain;padding:5px">`;if(al?.volto)return `<img src="${esc(al.volto)}" alt="" decoding="async">`;if(al?.alleato)return al.img?`<span class="pg-wrap">${IMG.wrap(al.img,'','pg-slot',esc(al.nome))}</span>`:'';const p=schedaPg5e(id);const vd=imgVolto(p);if(vd)return vd;try{return p?ritratto({...p,gilda:GILDE[p.gilda]?p.gilda:'cavatore'}):''}catch(e){return ''}}
function alleato5e(id){$('#board3d-s5e')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});b3dCtrl?.evidenziaPedina?.(id);window.SQ_CARTA5E?.dalTocco({id,tipo:'pg'},scontro5eAttivo(),vista5(),{ritratto:ritrattoPg5e})}
/* le persone dei luoghi a stanze: figure vere come gli eroi, ma non sono in campo. Non si colpiscono e non hanno turno */
const gente5e=()=>(vista5()?.luogo?.gente||[]).map(q=>({id:'png_'+q.id,tipo:'png',nome:q.nome,x:q.x,y:q.y,hp:1,maxHp:1,aspetto:{...q.aspetto,disarmato:!q.aspetto.arma},senzaOmbra:q.senzaOmbra}));
function pedineConRitratto5e(pedine){const sc=scontro5eAttivo(),NV=window.SQ_NEMICI5E,IM=window.SQ_IMG;if(!sc||!pedine)return pedine;
 return gente5e().concat(pedine).map(p=>{if(p.tipo==='png')return p;const c=sc.creature&&sc.creature[p.id];let img='',aspetto=null; // aspetto = chi disegnare come miniatura (js/pedine3d.js)
  const sigillo=sigilloEco5e(c);if(sigillo)return {...p,imgUrl:sigillo,sigillo:true};
  if(p.tipo!=='mostro'&&c&&c.aspetto){img=c.img;aspetto={...c.aspetto,disarmato:!c.aspetto.arma}}
  else if(p.tipo!=='mostro'&&c&&c.alleato){img=c.img;aspetto={alleato:String(p.id).replace(/^alleato_/,'')}}
  else if(p.tipo!=='mostro'){const sch=schedaPg5e(p.id);if(sch){img=chiavePg(sch);aspetto={razza:sch.razza,classe:sch.classe,genere:sch.genere,veste:sch.veste,look:sch.look,armatura:sch.speciali?.armatura||sch.armatura||''};/* le armi nell'ordine dello scontro: la prima è quella in mano adesso, anche se l'ha cambiata nel suo turno */const D=window.SQ_DND5E,mie=(c.attacchi||[]).filter(x=>x.speciale||D?.ARMI?.[x.id]).map(x=>[x.id,x.base||x.id]);aspetto.armi=(mie.length?mie:(sch.armi||[]).map(x=>[x,x])).map(([a,base])=>({id:base,grado:(sch.potenz||{})[a]||0,tempra:(sch.tempre||{})[a]||'',speciale:a!==base,...(a!==base&&window.SQ_SPECIALI5E?.PRONTE.includes(a)?{unica:a,forma:c.forma?1:0}:{})}));if(aspetto.armi[0])aspetto.arma=aspetto.armi[0];aspetto.scudo=Boolean(sch.scudo||sch.speciali?.scudo)}}
  else{const n=c&&NV?.scheda(c.tipoMostro);if(n){img=n.img;aspetto={nemico:n.id,strato:n.strato}}}
  return{...p,...(aspetto?{aspetto}:{}),...(img&&IM?.files?.[img]?{imgUrl:IM.url(img)}:{})}})}
/* Numeri di danno dagli eventi strutturati della vista (v.eventi): ognuno una volta sola, mai al ridisegno.
   Si chiama prima di aggiornare le pedine, così anche chi è appena caduto ha ancora la sua posizione. */
let ev5eVisto=0,ev5eDi=null,suoni5eAttesa=[];
/* Le mosse aspettano il loro turno: se un nemico si è mosso dopo un colpo, parte quando quel dado è stato raccontato.
   Prima tutti i nemici scivolavano insieme mentre rotolava ancora il primo dado. Un passo è sempre legato a un dado in fila: quando la fila finisce, nessuno resta indietro. */
let passi5e=[];
const inFila5e=()=>new Set((window.SQ_DADO3D?.sospesi?.()||[]).map(e=>e.id));
function conPassi5e(pedine){
 if(!passi5e.length)return pedine;
 const fila=inFila5e(),entra=Date.now()<cadutiFino,qui=new Map(pedine.map(p=>[p.id,p]));let dopo=0;
 /* in ordine: il primo che deve ancora aspettare ferma anche quelli dietro */
 while(passi5e.length&&!(passi5e[0].dopo!=null&&(fila.has(passi5e[0].dopo)||(entra&&passi5e[0].nuovo)))){
  const e=passi5e.shift(),altri=passi5e.filter(x=>x.a===e.a);
  if(!qui.has(e.a))continue;
  if(altri.length&&altri[0].dopo===e.dopo){altri[0].da=e.da;altri[0].via=e.via.concat(altri[0].via);continue} /* due mosse di fila: un cammino solo */
  b3dCtrl?.strada?.(e.a,{via:e.via,modo:e.modo,dopo});dopo+=Math.min(900,(window.SQ_GESTI4?.durata(e.via.length)||0)*.6)}
 if(!passi5e.length)return pedine;
 const da={};for(const e of passi5e)if(!da[e.a])da[e.a]=e.da;
 const vere=new Set(pedine.filter(p=>!da[p.id]).map(p=>p.x+','+p.y));
 return pedine.map(p=>da[p.id]&&!vere.has(da[p.id].join())?{...p,x:da[p.id][0],y:da[p.id][1]}:p)}
/* chi tocca la mappa non vuole aspettare: le mosse rimaste si fanno subito */
const liberaPassi5e=()=>{if(!passi5e.length)return false;for(const e of passi5e)e.dopo=null;return true};
function numeriDanno5e(v){if(!Array.isArray(v.eventi))return;const V=window.SQ_VFX,sul3d=Boolean(V&&b3dCtrl&&b3dCtrl.posizioneSchermo);
 const di=APP.scontro5e||'live:'+(scontro5eAttivo()?.mappa?.id||''),ult=v.eventi.length?v.eventi[v.eventi.length-1].id:0;
 /* scontro nuovo: si mostra dall'inizio (anche i mostri che attaccano per primi); solo a pagina appena aperta su uno scontro live già oltre il primo round il passato non si rigioca */
 if(di!==ev5eDi||ult<ev5eVisto){const appena=ev5eDi===null&&!APP.scontro5e&&(scontro5eAttivo()?.round||1)>1;ev5eDi=di;suoni5eAttesa=[];passi5e=[];ev5eVisto=appena?ult:0;if(appena)return}
 const nuovi=[],posPrima={};
 for(const e of v.eventi){if(e.id<=ev5eVisto)continue;nuovi.push(e);if(sul3d&&e.a!=null&&!posPrima[e.a]){const p=b3dCtrl.posizioneSchermo(e.a);if(p)posPrima[e.a]=p}}
 /* prima il corpo, poi sangue e numeri: gesto() dice tra quanto arriva il colpo (mappa v4, js/gesti4.js) */
 const C4=window.SQ_COLPI4,fermo=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const lanciaVfx=(e,d=0)=>{if(e.tipo==='suono'){SFX.play(e.suono);return}const attesa=b3dCtrl?.gesto?.(e)||0,c=e.colpo4,vivo=C4&&V&&!fermo&&b3dCtrl?.corpoSchermo&&(c||e.zona);
  /* lo scontro può chiudersi mentre un effetto è in attesa: allora la mappa non c'è più e l'effetto si lascia perdere */
  /* il segno parte prima dell'impatto (la freccia vola, la lama cala), numero e sangue arrivano con lui */
  if(vivo&&e.zona&&['sfera','muro'].includes(e.zona.area)&&attesa>360)setTimeout(()=>{if(!b3dCtrl?.corpoSchermo)return;const da=b3dCtrl.corpoSchermo(e.a,.74),a=b3dCtrl.cellaSchermo(e.zona.cella[0],e.zona.cella[1],.3);C4.lancia(C4.ZONE[e.magia],da,a,da?.k||1,360)},attesa-360);
  if(vivo)setTimeout(()=>mostraColpo(e),Math.max(0,attesa-C4.anticipo(c)));
  if(e.tipo==='gesto')return;
  if(attesa)setTimeout(()=>disegnaVfx(e,d,vivo),attesa);else disegnaVfx(e,d,vivo)};
 const mostraColpo=e=>{if(!b3dCtrl?.corpoSchermo)return;
  const c=e.colpo4,chi=e.da??(e.tipo==='gesto'?e.a:null),su=e.tipo==='gesto'?e.su:e.a;
  if(e.zona){const z=zonaColpo(e);if(z)C4.zona(C4.ZONE[e.magia],z.centro,z.caselle,z.centro.k);return}
  const a=b3dCtrl.corpoSchermo(su)||posPrima[su];if(!a)return;
  const esito=e.tipo==='mancato'?(e.difesa==='parata'?'parata':'mancato'):'colpo';
  if(e.tipo==='colpo'&&!(e.inflitti>0))return;
  C4.mostra(c,{da:chi!=null&&chi!==su?b3dCtrl.corpoSchermo(chi,c?.come==='volo'?.74:.62):null,a,k:a.k||1,esito,crit:e.crit})};
 /* caselle di una magia ad area, con le stesse regole del motore (js/dnd5e/magia5e.js, creatureInArea) */
 const zonaColpo=e=>{const s=scontro5eAttivo(),G=window.SQ_GRIGLIA5E,m=s?.mappa,io=s?.creature?.[e.a];if(!m||!io||!G||!C4.ZONE[e.magia])return null;
  const [cx,cy]=e.zona.cella,ar=e.zona.area,io2={x:io.x,y:io.y},cella={x:cx,y:cy},caselle=[];
  for(let y=0;y<m.rows;y++)for(let x=0;x<m.cols;x++){const o={x,y},r=Math.hypot(x-cx,y-cy);if(!G.libera(m,x,y))continue;
   if(ar==='sfera'?r<=4:ar==='muro'?r<=1.5:ar==='aura'?G.distanza(o,io2)<=3&&!(x===io.x&&y===io.y):G.inCono(io2,cella,o,3,ar==='cono'?.7:.35)){const p=b3dCtrl.cellaSchermo(x,y,.05);if(p)caselle.push(p)}}
  const c=ar==='sfera'||ar==='muro'?b3dCtrl.cellaSchermo(cx,cy,.05):b3dCtrl.corpoSchermo(e.a,.05);if(!c)return null;
  return {centro:{...c,k:b3dCtrl.corpoSchermo(e.a)?.k||1},caselle}};
 const disegnaVfx=(e,d=0,vivo=false)=>{
  if(e.tipo==='colpo'&&e.crit&&e.inflitti>0)SFX.play('critico');
  if(!V)return;
  const p=(b3dCtrl?.posizioneSchermo?.(e.a))||posPrima[e.a];
  if(!p)return;
  const osso=document.documentElement.dataset.mappa==='v4',ox=d?(d%2?26:-26):0,oy=-d*8-(osso?16:0);
  const daDove=()=>e.da!=null&&e.da!==e.a?b3dCtrl?.posizioneSchermo?.(e.da):null,nemico=scontro5eAttivo()?.creature?.[e.a]?.lato!=='pg';
  if(e.tipo==='colpo'&&e.inflitti>0){if(!vivo)V.colpoSuPunto?.(p.x,p.y,e.stileVfx||'lama',{crit:e.crit,dn:e.inflitti,da:daDove(),osso});V.numeroFluttuante(p.x+ox,p.y+oy,-e.inflitti,{crit:e.crit,osso,nemico,chi:nemico?'':scontro5eAttivo()?.creature?.[e.a]?.nome})}
  else if(e.tipo==='cura'&&e.inflitti>0){V.colpoSuPunto?.(p.x,p.y,'cura',{osso});V.numeroFluttuante(p.x+ox,p.y+oy,e.inflitti,{tipo:'cura',osso})}
  else if(e.tipo==='mancato'){const para=e.difesa==='parata';if(!vivo)V.colpoSuPunto?.(p.x,p.y,para?'parata':'mancato',{da:daDove(),osso});V.numeroFluttuante(p.x+ox,p.y+oy,0,{tipo:'mancato',difesa:e.difesa,osso})}
  else if(e.tipo==='parola')V.numeroFluttuante(p.x,p.y-26,e.parola,{tipo:'parola'});
 };
 /* eventi senza tiro (es. cura) partono subito; attacchi/tiri scattano quando atterra il d20 in #tiro5e */
 const tiriSet=new Set((window.SQ_DADO3D?.tiriDaMostrare?window.SQ_DADO3D.tiriDaMostrare(nuovi):[]).map(e=>e.id));
 let k=0;
 const paroleDi=orig=>nuovi.filter(e=>e.tipo==='parola'&&e.dopo===orig.id).forEach((e,i)=>setTimeout(()=>lanciaVfx(e),650+i*500));
 /* un suono aspetta il suo dado anche se quel dado è in fila da prima: la caduta non si sente prima del colpo */
 const inFila=new Set([...tiriSet,...(window.SQ_DADO3D?.sospesi?.()||[]).map(e=>e.id)]);
 const suoniDi=orig=>{const ora=suoni5eAttesa.filter(e=>e.dopo===orig.id);suoni5eAttesa=suoni5eAttesa.filter(e=>e.dopo!==orig.id);ora.forEach((e,i)=>setTimeout(()=>lanciaVfx(e),500+i*400))};
 /* il dado è sparito dalla fila senza cadere (tavolo chiuso, turno saltato): resta solo l'ultimo suono */
 const persi=suoni5eAttesa.filter(e=>!inFila.has(e.dopo));if(persi.length){suoni5eAttesa=suoni5eAttesa.filter(e=>inFila.has(e.dopo));lanciaVfx(persi[persi.length-1])}
 /* danno senza tiro (una magia dopo il tiro salvezza): aspetta quel dado, prima il numero usciva mentre ancora rotolava */
 const danniDi=orig=>nuovi.filter(e=>e.tipo==='colpo'&&!e.tiro&&e.dopo===orig.id).forEach((e,i)=>setTimeout(()=>lanciaVfx(e,i),(e.da===orig.a?1100:0)+i*180)); /* chi restituisce il colpo lo fa dopo averlo preso */
 /* il danno senza dado è già uscito col tiro che l'ha causato (danniDi): il suo cartellino non lo ripete e scorre da solo */
 const giaVisto=e=>e.tipo==='colpo'&&!e.tiro&&nuovi.some(x=>x.tiro&&x.id===e.dopo);
 for(const e of nuovi){if(e.tipo==='passo'){passi5e.push({...e,dopo:inFila.has(e.dopo)?e.dopo:null,nuovo:tiriSet.has(e.dopo)});continue}if((e.tipo==='parola'||e.tipo==='colpo'&&!e.tiro)&&tiriSet.has(e.dopo))continue;if(e.tipo==='suono'&&inFila.has(e.dopo)){suoni5eAttesa.push(e);continue}if(!tiriSet.has(e.id)){const d=k++;setTimeout(()=>lanciaVfx(e,d),d*180)}}
 /* dopo il ridisegno: se si apre la carta dell'incontro, i dadi la aspettano */
 if(nuovi.length)queueMicrotask(()=>{if(!scontro5eAttivo())return;try{window.SQ_DADO3D?.mostraTiri?.(nuovi,{nome:id=>scontro5eAttivo()?.creature?.[id]?.nome,lato:id=>scontro5eAttivo()?.creature?.[id]?.lato||'pg',suono:(k,vol,orig)=>{if(orig?.colpo4&&C4&&V&&!fermo)return;SFX.play(k,vol)},onAtterra:(m,orig)=>{if(!giaVisto(orig))lanciaVfx(orig,0);danniDi(orig);paroleDi(orig);suoniDi(orig)},
  folla:Object.values(scontro5eAttivo().creature).filter(c=>c.lato==='pg'&&!c.alleato).length>=5,
  /* i tiri dei mostri, degli alleati e degli altri giocatori scorrono da soli: si tocca solo per i propri */
  automatico:orig=>{if(giaVisto(orig))return true;const c=scontro5eAttivo()?.creature?.[orig.da];return Boolean(c&&(c.lato!=='pg'||c.alleato||(live5()&&S()?.pgs?.[orig.da]&&S().pgs[orig.da].owner!==DEV)))}})}catch(x){}});
 ev5eVisto=ult;return tiriSet.size}
/* Finché il dado rotola non si racconta l'esito: chi cade resta sulla mappa, la Vita resta quella di prima e le «Ultime azioni» aspettano.
   Chi cade resta sulla mappa finché il dado che l'ha abbattuto non si è fermato: se sparisce prima, il tiro è già raccontato. */
let pedine5ePrima=[],pedine5eDi=null,cadutiT,cadutiFino=0,log5ePrima=null;
function conCaduti5e(pedine,tiri,eventi){
 const D=window.SQ_DADO3D,di=scontro5eAttivo()?.mappa?.id||'';
 if(tiri)cadutiFino=Date.now()+300; // il dado entra in coda un attimo dopo il ridisegno
 if(di!==pedine5eDi){pedine5eDi=di;log5ePrima=null;
  /* i nemici hanno già tirato prima che si vedesse la mappa: la Vita di partenza è quella di adesso più i colpi ancora da raccontare */
  const persa={};if(tiri)for(const e of eventi||[])if(e.tipo==='colpo')persa[e.a]=(persa[e.a]||0)+(e.inflitti||0);
  pedine5ePrima=tiri?pedine.map(p=>({...p,hp:Math.min(p.hpMax,p.hp+(persa[p.id]||0))})):[]}
 const sospesi=()=>[...new Set((D?.sospesi?.()||[]).map(e=>e.a))],ids=new Set(sospesi()),entra=()=>Date.now()<cadutiFino,tiene=entra()||ids.size>0;
 pedine5ePrima=D?.pedineInCampo?D.pedineInCampo(pedine,tiene?pedine5ePrima:[],id=>entra()||ids.has(id)):pedine;
 log5ePrima=log5ePrima||{};
 for(const k of ['.arena-log-mini','.sv4-log','.sv4-tiro','.sv4-nem-riga','.sv4-nemico']){const e=document.querySelector(k);if(!e)continue;if(tiene&&log5ePrima[k]!=null)e.innerHTML=log5ePrima[k];else log5ePrima[k]=e.innerHTML}
 clearTimeout(cadutiT);
 /* si ridisegna appena un tiro è raccontato, senza aspettare tutta la fila */
 if(tiene){const quali=()=>(D?.sospesi?.()||[]).map(e=>e.id).join(),eraEntra=entra(),firma=quali();const libera=()=>{const ora=sospesi();if(entra()||(ora.length&&!eraEntra&&quali()===firma)){cadutiT=setTimeout(libera,120);return}if(!ora.length)log5ePrima=null;if(scontro5eAttivo())render()};cadutiT=setTimeout(libera,eraEntra?320:120)}
 return pedine5ePrima}
function montaBoard3D(){
 const el=$('#board3d-tut')||$('#board3d-combat')||$('#board3d-s5e');
 const mode=el?.id==='board3d-tut'?'tut':el?.id==='board3d-combat'?'combat':el?.id==='board3d-s5e'?'s5e':null;
 if(!el||!B3D||!mode){if(b3dCtrl){b3dCtrl.dispose();b3dCtrl=null}b3dMode=null;b3dBox=null;b3dMapKey='';return}
 if(b3dMode!==mode){
  if(b3dCtrl){b3dCtrl.dispose();b3dCtrl=null}
  b3dMode=mode;b3dMapKey='';
  b3dBox=document.createElement('div');b3dBox.style.cssText='width:100%;height:100%';
  el.appendChild(b3dBox);
  b3dCtrl=B3D.init(b3dBox,{...(mode==='s5e'?{onCellClick:tocca5e,onTokenClick:t=>{tocca5e(t);if(t.tipo!=='png')window.SQ_CARTA5E?.dalTocco(t,scontro5eAttivo(),vista5(),{ritratto:ritrattoPg5e})}}:{}),vista:vista3d||undefined});
 }else if(b3dBox&&b3dBox.parentNode!==el){
  el.appendChild(b3dBox);
 }
 if(mode==='s5e'&&vista5()){
  const sc=scontro5eAttivo(),v=vista5(),key='s5e:'+(sc.mappa.id||'');
  if(b3dMapKey!==key){b3dMapKey=key;b3dCtrl.caricaMappa(sc.mappa,sc.mappa.strato||S()?.strato||0,v.luogo)}else b3dCtrl.aggiornaLuogo?.(v.luogo);
  b3dCtrl.rileggiMargini?.();
  b3dCtrl.aggiornaFog(v.visibilita);const tiri5e=numeriDanno5e(v);const inPiedi=conPassi5e(conCaduti5e(v.pedine,tiri5e,v.eventi)),indietro=passi5e.length>0;b3dCtrl.aggiornaPedine(pedineConRitratto5e(inPiedi),{celati:Object.values(sc.creature||{}).filter(c=>c.stato==='attivo').map(c=>c.id)});b3dCtrl.evidenziaCelle(indietro?[]:v.celleMovimento,indietro?[]:v.celleAttacco,{vicine:v.celleVicine,selezione:v.selezione,pericolo:v.pericolo,oggetti:v.oggetti,meta:v.meta,segni:v.segni});
 }else if(mode==='tut'&&APP.tutorial){
  const t=APP.tutorial;
  if(b3dMapKey!=='tut'){b3dMapKey='tut';b3dCtrl.caricaMappa(t.mappa,0)}
  if(t.visibilita)b3dCtrl.aggiornaFog(t.visibilita);
  const tmh=t.pg.hpMax||12;
  const tokens=[{id:t.pg.id||'pg_tut',tipo:'pg',nome:t.pg.nome||'Iseo',x:t.pgPos.x,y:t.pgPos.y,hp:t.pg.hp,hpMax:tmh,maxHp:tmh,turno:true}]
   .concat(t.nemici.filter(n=>n.hp>0).map(n=>({id:n.uid,tipo:'mostro',nome:n.nome,x:n.x,y:n.y,hp:n.hp,hpMax:n.max,maxHp:n.max})));
  b3dCtrl.aggiornaPedine(tokens);
 }else if(mode==='combat'&&S()?.combat&&MAP){
  const s=S(),key=`${s.strato}:${s.giorno}:${s.mappa?.pos||0}`;
  if(b3dMapKey!==key||!b3dMapCache){
   b3dMapKey=key;
   b3dMapCache=MAP.generaStanza({strato:s.strato||0,seed:(s.giorno||1)*31+(s.mappa?.pos||0),cols:8,rows:6});
   b3dCtrl.caricaMappa(b3dMapCache,s.strato||0);
  }
  const tid=SQ.diTurno(s);
  const pgToks=s.membri.map(id=>s.pgs[id]).filter(p=>p&&p.stato!=='morto').map((p,i)=>{
   const sp=b3dMapCache.spawnPg[i%b3dMapCache.spawnPg.length]||{x:1,y:4};
   const mh=is5e(p)?(p.hpMax||R5?.hpMax(p)||12):hm(p);
   return{id:p.id,tipo:'pg',nome:p.nome,x:sp.x,y:sp.y,hp:p.hp,hpMax:mh,maxHp:mh,turno:tid===p.id};
  });
  const mToks=s.combat.nemici.filter(n=>n.hp>0).map((n,i)=>{
   const sp=b3dMapCache.spawnMostri[i%b3dMapCache.spawnMostri.length]||{x:6,y:1};
   return{id:n.uid,tipo:'mostro',nome:n.n,x:sp.x,y:sp.y,hp:n.hp,hpMax:n.max,maxHp:n.max};
  });
  const luci=pgToks.map(t=>({x:t.x,y:t.y,raggioChiara:2,raggioPenombra:4}));
  if(luci.length)b3dCtrl.aggiornaFog(MAP.calcolaVisibilita(b3dMapCache,luci));
  b3dCtrl.aggiornaPedine([...pgToks,...mToks]);
 }
}

/* ---------- movimento: animazioni solo quando cambia davvero qualcosa ----------
   render() riscrive #app a ogni tocco: le entrate partono solo se cambia la schermata,
   il turno o la cronaca, non a ogni ridisegno. */
const MOTO={vista:'',turno:'',log:null};
function righeNuove5e(log){const pr=MOTO.log;MOTO.log=log.slice();if(!pr||!pr.length)return log.length;const u=pr[pr.length-1],i=log.lastIndexOf(u);return i<0?log.length:i+1}
function chiaveVista(){const s=S();return [APP.tab,APP.scontro5e?'5e':APP.tutorial?'tut':APP.mode,s?.combat5e?'5e':s?.combat?'c':'',s?.c?.fase||'',s?.c?.scena||'',s?.mappa?.pos??''].join('|')}
function chiaveTurno(){if(APP.tab!=='gioco')return '';const v=(APP.scontro5e||live5())?vista5():null;return v?[v.round,v.turnoDi,v.esito||''].join('|'):''}
function animaRender(){
 const app=$('#app'),kv=chiaveVista(),kt=chiaveTurno();
 if(kv!==MOTO.vista){MOTO.vista=kv;MOTO.turno=kt;app.classList.remove('entra');void app.offsetWidth;app.classList.add('entra');clearTimeout(animaRender.t);animaRender.t=setTimeout(()=>app.classList.remove('entra'),900);return}
 if(kt!==MOTO.turno){const prima=MOTO.turno;MOTO.turno=kt;if(prima)app.querySelector('.hero')?.classList.add('turno-nuovo')}
}
/* ---------- render ---------- */
const NOMI={gioco:'Gioco',scheda:'Scheda',diario:'Diario',tavolo:'Lobby'},TI={gioco:'u_gioco',scheda:'u_scheda',diario:'u_diario',tavolo:'u_lobby'};
/* Ridisegno: nello scontro 5e il riquadro del tabellone 3D (#board3d-s5e col suo canvas) resta al suo posto;
   si sostituisce solo quello che sta prima e dopo (titolo, pulsanti, PF, cronaca). Altrimenti tutto come prima. */
function scriviApp(html){
 const app=$('#app'),vecchio=app.querySelector(':scope>.board3d-wrap'),alb=app.querySelector('.al4-corpo-pag'),y=alb&&alb.scrollTop,pg=alb&&alb.parentElement.className.match(/p-\w+/)?.[0];
 if(alb){app.innerHTML=html;const n=app.querySelector('.al4.'+pg+' .al4-corpo-pag');if(n){n.scrollTop=y;n.parentElement.classList.add('fermo')}return}
 const c5=app.querySelector('.c5-corpo');
 if(c5){const y5=c5.scrollTop,x5=c5.querySelector('.c5-razze')?.scrollLeft,p5=c5.dataset.passo,f5=app.querySelector('.c5-fig')?.getAttribute('src');app.innerHTML=html;const n=app.querySelector('.c5-corpo');if(n){if(n.dataset.passo===p5){n.scrollTop=y5;n.classList.add('fermo')}vediRazza(n,x5);if(app.querySelector('.c5-fig').getAttribute('src')===f5)app.querySelector('.c5-fig').classList.add('fermo')}specchio();return}
 if(!vecchio||!vecchio.querySelector('#board3d-s5e canvas')){app.innerHTML=html;return}
 const t=document.createElement('template');t.innerHTML=html;const nuovo=t.content.querySelector(':scope>.board3d-wrap');
 if(!nuovo||!nuovo.querySelector('#board3d-s5e')){app.innerHTML=html;return}
 while(app.firstChild&&app.firstChild!==vecchio)app.firstChild.remove();
 while(vecchio.nextSibling)vecchio.nextSibling.remove();
 const nodi=[...t.content.childNodes],i=nodi.indexOf(nuovo);
 vecchio.before(...nodi.slice(0,i));vecchio.after(...nodi.slice(i+1));
 const hv=vecchio.querySelector('.board3d-hud'),hn=nuovo.querySelector('.board3d-hud');if(hv&&hn&&hv.innerHTML!==hn.innerHTML)hv.innerHTML=hn.innerHTML;
}
/* Il colpo che chiude lo scontro si vede fino in fondo: finché il suo dado è in campo la schermata resta quella dell'arena. */
let ultimoColpo=0;
function aspettaUltimoColpo(){
 if(scontro5eAttivo()||APP.tab!=='gioco'||!document.querySelector('#app .arena5e')||!window.SQ_DADO3D?.inCoda?.()){ultimoColpo=0;return false}
 if(!ultimoColpo){ultimoColpo=Date.now();window.SQ_DADO3D.soloUltimi?.(2)}
 if(Date.now()-ultimoColpo>30000){ultimoColpo=0;return false}
 clearTimeout(aspettaUltimoColpo.t);aspettaUltimoColpo.t=setTimeout(render,200);return true;
}
/* v4: si comincia dalla lobby; quando tutti hanno posato il gettone la storia si apre da sola, su ogni telefono */
let fasePrima=null;
function seguiPartenza(){const f=S()?.c?.fase||null;if(fasePrima==='citta'&&f&&f!=='citta'&&APP.tab==='tavolo'&&document.documentElement.dataset.ui==='aaa'){APP.tab='gioco';scrollTo(0,0)}fasePrima=f}
function render(){
 if(aspettaUltimoColpo())return;
 seguiPartenza();
 const keep={};['pn','jc','tn','imp','gemini-key','ai-ask'].forEach(k=>{const e=$('#'+k);if(e)keep[k]=e.value});const act=document.activeElement?.id;
 const tabs=['gioco','scheda','diario'].concat(APP.mode!=='home'?['tavolo']:[]);if(!tabs.includes(APP.tab))APP.tab='gioco';
 const s=S(),p=mio(),v=s&&C.votazione(s),dafare=!!(s&&p&&((s.combat&&SQ.diTurno(s)===p.id)||(s.combat5e&&L5&&L5.vista(s,DEV)?.tuoTurno)||(v&&['scena','strada','riposo'].includes(v.tipo)&&!(p.id in s.c.voti))));
 registraCodice(s,p);
 $('#tabs').innerHTML=tabs.map(t=>`<button data-u="tab:${t}" ${APP.tab===t?'aria-current="page"':''}>${ico(TI[t],'')}${NOMI[t]}${t==='scheda'&&scelteDaFare(s,p)&&!s.combat5e?'<span class="dot" aria-label="hai scelte da fare"></span>':''}${t==='gioco'&&dafare&&APP.tab!=='gioco'?'<span class="dot" aria-label="tocca a te"></span>':''}</button>`).join('')+(HA_CONTO&&APP.mode!=='home'&&!entrato()&&!s?.combat5e&&!s?.combat?'<button type="button" class="tab-conto" data-u="conto">Accedi</button>':'');
 const focusMercato=document.activeElement?.closest?.('.ng button')?.dataset.u;
 NG?.prima();
 scriviApp(APP.tab==='gioco'?(APP.scontro5e?vScontro5e():APP.tutorial?vTutorial():vTavoloGioco()):APP.tab==='scheda'?vScheda():APP.tab==='diario'?vDiario():vTavolo());
 document.body.classList.toggle('mercato-aperto',!!document.querySelector('#app .ng'));
 if(focusMercato)Array.from(document.querySelectorAll('.ng button[data-u]')).find(el=>el.dataset.u===focusMercato)?.focus({preventScroll:true});
 NG?.dopo(s&&APP.mode!=='home'&&p?p:null,id=>D5?.ARMI?.[id]?.nome||D5?.ARMATURE?.[id]?.nome||OGGETTI[id]?.n||'');
 animaRender();
 window.SQ_TEATRO?.aggiorna(vistaTeatro(),mandaPasso);voceTeatro();window.SQ_LUOGO?.aggiorna(vistaLuogo(),mandaLuogo);window.SQ_GIOCHI?.aggiorna(vistaGioco(),mandaGioco);
 for(const k in keep){const e=$('#'+k);if(e&&keep[k])e.value=keep[k]}if(act&&$('#'+act)&&['pn','jc','tn','imp','gemini-key','ai-ask'].includes(act))$('#'+act).focus({preventScroll:true});
 const mp=$('#meeple');if(mp){requestAnimationFrame(()=>requestAnimationFrame(()=>mp.setAttribute('transform',`translate(${mp.dataset.x} ${mp.dataset.y})`)))}
 try{window.SQ_VFX&&window.SQ_VFX.processa(s);window.SQ_VFX&&window.SQ_VFX.dopoRender(s,p)}catch(e){}
 montaBoard3D();enigma5e();
 /* finito lo scontro, o aperti Scheda, Diario e Tavolo, i dadi ancora in coda non devono rotolarci sopra. I tiri fatti nel frattempo si leggono in Cronaca */
 if(APP.tab!=='gioco'){const v5=vista5(),u=v5?.eventi?.length?v5.eventi[v5.eventi.length-1].id:0;if(u&&ev5eDi)ev5eVisto=u;window.SQ_ESITO_V4?.togli()}
 if((!vista5()||APP.tab!=='gioco')&&window.SQ_DADO3D?.inCoda?.())window.SQ_DADO3D.chiudiTiro();
 const v5f=APP.tab==='gioco'?vista5():null;window.SQ_FASCIA5E?.aggiorna(v5f&&pedine5ePrima.length?{...v5f,pedine:pedine5ePrima}:v5f,scontro5eAttivo(),{ritratto:ritrattoPg5e,onTocco:alleato5e,assenti:live5()?s.assenti:null,contenitore:document.getElementById('fascia5e-slot')});
 rientroLotta();impostazioni();mostraQr();chiamata(s);prologo();mostraFlash();portaInVista();suoniNuovi();feritePg();avvisa(dafare);quasiTuo();
 document.body.style.setProperty('--buio',String(s&&s.c&&['scena','gioco'].includes(s.c.fase)?Math.min(1,(s.strato||0)/11):0));
 const zitto=!!altoparlante();if(SFX.zitto!==zitto)SFX.zitto=zitto;
 suonaVisione();
 const lotta=fondoScontro();if(lotta)SFX.ambiente(lotta);else if(s&&s.c&&['scena','gioco'].includes(s.c.fase))SFX.ambiente('amb_'+s.strato);else if(s&&s.c?.fase==='citta')SFX.ambiente('amb_citta');else SFX.ferma();
 SFX.musicaBase=APP.mode==='client'?0:70;SFX.musica(lotta?'':branoDi(s));
}
/* il brano che spetta al momento: tema prima di partire e nella prima scena, il fuoco del campo, tre profondità, il finale */
function branoDi(s){const c=s?.c;if(!c||c.fase==='lobby')return 'mus_tema';if(c.fase==='epilogo')return 'mus_fine';if(c.fase==='citta')return 'mus_campo';
 if(!['scena','gioco'].includes(c.fase))return '';if(!c.cap&&!s.strato&&(c.percorso?.length||0)<2)return 'mus_tema';return ['mus_alto','mus_mezzo','mus_fondo'][Math.min(2,Math.floor((s.strato||0)/4))]}
/* Sul telefono l'esito della prova nasce sotto la storia e la scena nuova restava a metà pagina: a ogni passo si va dove c'è da leggere.
   Prima si lascia finire il dado, così l'esito non si legge in anticipo. */
let passoVisto='',vistaT;
function portaInVista(){
 const s=S(),c=s?.c;if(!c||APP.mode==='home'||APP.tab!=='gioco')return;
 const k=[c.cap,c.fase,c.scena,c.esito?1:0,s.combat5e?1:0].join('|');if(k===passoVisto)return;
 const primo=!passoVisto;passoVisto=k;clearTimeout(vistaT);if(primo)return;
 const vai=()=>{
  if($('#ov')?.classList.contains('on')&&c.esito&&S()?.flash?.k==='dado'){vistaT=setTimeout(vai,150);return}
  const e=$('#esito'),alto=document.querySelector('header')?.getBoundingClientRect().height||0;
  const y=e&&!s.combat5e?scrollY+e.getBoundingClientRect().top-alto-12:0;
  scrollTo({top:Math.max(0,y),behavior:e&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'});
 };
 vai();
}
let ovT,ovStopScossa=null,ovLancia=null,ovStato='';
const dadoInCorso=on=>document.body.classList.toggle('dado-in-corso',Boolean(on));
const fermaOvScossa=()=>{if(ovStopScossa){try{ovStopScossa()}catch(x){}ovStopScossa=null}};
function mostraFlash(){
 const f=S()?.flash;if(!f||f.t===APP.flashVisto)return;const primo=!APP.flashVisto;APP.flashVisto=f.t;if(primo&&Date.now()-f.t>8000)return;
 if(f.per&&f.per!==DEV)return; // tiro fatto da solo in un luogo: lo guarda chi lo ha fatto, gli altri continuano a cercare
 if(f.k!=='dado')window.SQ_ESITO_V4?.togli(); // un altro ha già toccato «Avanti»: il tiro vecchio non copre il titolo nuovo
 const ov=$('#ov');let h='',dur=3000;fermaOvScossa();dadoInCorso(false);ovLancia=null;ovStato='';
 const D=window.SQ_DADO3D,aspettaScossa=f.k==='dado'&&Boolean(window.WebGLRenderingContext&&(D?.deveAspettareScossa?D.deveAspettareScossa():D?.scossaAttiva?.()&&!D.ridotto?.()));
 if(f.k==='dado'){h=`<div class="box">${aspettaScossa?`<div class="tiro-scossa-msg ov-scossa" role="alert"><i class="tiro-scossa-ico" aria-hidden="true"></i>Scuoti il telefono per lanciare</div>`:''}<div class="ov-num-wrap"><span class="tiro-d-lbl">d20</span><b class="ov-num">${f.d|0}</b></div><div class="dado">${D?D.html(f.d):dado(f.d)}</div><div class="ombra"></div><div class="es ${f.ok?'ok':'ko'}">${esc(f.esito)}</div><p><b>${esc(f.chi)}</b>: ${esc(f.az)}. Totale <b>${f.tot}</b></p></div>`;dur=2600}
 else if(f.k==='scena'){h=`<div class="box ov-luogo"><div class="titolo">${esc(f.tit)}</div></div>`;dur=1500;SFX.play('carta_gira')}
 else if(f.k==='capitolo'){const ci=IMG?.ha?.('cap_'+String(S().c.cap+1).padStart(2,'0'))?'cap_'+String(S().c.cap+1).padStart(2,'0'):'';h=`${ci&&V2?`<img class="ov-cap" src="${esc(IMG.url(ci))}" alt="">`:''}<div class="box${ci&&V2?' ov-luogo':''}"><p class="mn" style="font-size:18px;color:var(--ottone2)">${esc(f.tit)}</p><div class="titolo">${esc(f.sub)}</div><p class="mut">${esc(STRATI[f.strato]?.n||'')}</p></div>`;dur=3200;SFX.play('pagina');/* strato nuovo: la corda scorre a lungo e non arriva */const nuovo=f.strato!==C.CAP[S().c.cap-1]?.strato;SFX.play(nuovo?'scala':'corda',nuovo?1:.8,.4)}
 else if(f.k==='carta'){const art=f.img?.mostro?mostro(f.img.mostro):f.img?.oggetto?`<div style="padding:20px;color:var(--ink-1)">${ico('o_'+f.img.oggetto,'')}</div>`:vignetta('ossa',S().strato);h=`<div class="box gir"><div class="carta"><div class="art">${art}</div><div class="nm" style="font-size:22px;text-align:center">${esc(f.tit)}</div><p class="sm" style="margin:4px;color:var(--mut)">${esc(f.sub)}</p>${f.nota?`<p class="ov-nota">${esc(f.nota)}</p>`:''}${(f.tratti||[]).length?`<ul class="ov-tratti">${f.tratti.map(t=>`<li><b>${esc(t.chi)}: ${esc(t.nome.toLowerCase())}.</b> ${esc(t.testo)}</li>`).join('')}</ul>`:''}</div></div>`;if(f.nota||(f.tratti||[]).length)dur=9000;SFX.play('carta_gira');if(f.img?.mostro)SFX.play('ringhio',.9,.5)}
 else{h=`<div class="box"><div class="titolo" style="color:${f.k==='vittoria'?'var(--carta)':'var(--sangl)'}">${esc(f.tit)}</div><p>${esc(f.sub||'')}</p></div>`;SFX.play({vittoria:'vittoria',sconfitta:'sconfitta',morte:'morte',citta:'pagina',missione:'livello'}[f.k]||'carta_gira')}
 if(f.vinto&&f.k!=='dado'){h=`<div class="box ov-vinto"><div class="titolo">Vittoria</div><p>${esc(f.vinto)}</p></div>`+h;dur=Math.max(dur,3600);SFX.play('vittoria')}
 ov.innerHTML=h+(f.k==='dado'?`<button type="button" class="bt sang ov-avanti" style="position:relative;z-index:41;margin-top:16px">${aspettaScossa?'Lancia ora':'Avanti'}</button>`:`<p class="chiudi">Tocca per chiudere</p>`);try{window.SQ_VFX?.ov(f,ov)}catch(e){}
 const chiudiOv=ms=>{clearTimeout(ovT);ovT=setTimeout(()=>{fermaOvScossa();dadoInCorso(false);ov.classList.remove('on','solo3d','attesa-scossa','lanciando','fermo');D?.nascondi()},ms)};
 ov.classList.remove('on','solo3d','attesa-scossa','lanciando','fermo');void ov.offsetWidth;ov.classList.add('on');ov.tabIndex=0;ov.focus({preventScroll:true});clearTimeout(ovT);
 const dadiCv=[...ov.querySelectorAll('canvas.d3')];
 if(f.k==='dado'&&dadiCv.length&&D){
  dadoInCorso(true);
  const seq=++APP.ovSeq||(APP.ovSeq=1);
  ov.classList.add('solo3d');
  const lanciaOv=()=>{
   if(APP.ovSeq!==seq||ovStato==='lanciando'||ovStato==='fermo')return;
   ovStato='lanciando';fermaOvScossa();
   ov.classList.remove('attesa-scossa');ov.classList.add('lanciando');
   const msg=ov.querySelector('.ov-scossa');if(msg)msg.remove();
   const btn=ov.querySelector('.ov-avanti');if(btn){btn.textContent='Lancio...';btn.disabled=true}
   SFX.play('dado_lancio');
   dadiCv.forEach(c=>{c.style.visibility='hidden';D.fisico(+c.dataset.n).then(ok=>{
    if(APP.ovSeq!==seq||!ov.classList.contains('on')){D?.nascondi();return}
    ovStato='fermo';dadoInCorso(false);ov.classList.remove('lanciando');ov.classList.add('fermo');
    if(btn){btn.textContent='Avanti';btn.disabled=false}
    SFX.play('dado_ferma',1,.95);if(f.ok!==undefined)SFX.play(f.ok?'colpo_lama':'mancato',.8,1.15);try{window.SQ_ESITO_V4?.mostra(SQ_ESITO_V4.daFlash(f))}catch(x){console.error('esito v4',x)}
    if(!ok){ov.classList.remove('solo3d');c.style.visibility='';D.anima(c)}
   })});
  };
  ovLancia=lanciaOv;
  if(aspettaScossa){ovStato='attesa';ov.classList.add('attesa-scossa');ovStopScossa=D.ascoltaScossa(lanciaOv)}
  else{lanciaOv()}
 }else{ov.classList.remove('solo3d');chiudiOv(dur);if(f.k==='dado')try{window.SQ_ESITO_V4?.mostra(SQ_ESITO_V4.daFlash(f))}catch(x){console.error('esito v4',x)}}
}
/* Il fondo dello scontro: finché si combatte copre quello dello strato, più vicino e con il coro se c'è un capo */
function fondoScontro(){const sc=scontro5eAttivo();if(!sc)return S()?.combat?'scontro':'';if(sc.finito)return '';
 return Object.values(sc.creature||{}).some(c=>c.lato!=='pg'&&['capo','boss'].includes(c.ruolo))?'scontro_capo':'scontro'}
/* una visione comparsa su questo telefono: si sente una volta sola, e solo qui */
let visioneVista='';
function suonaVisione(){const t=document.querySelector('.visione')?.textContent||'';if(t&&t!==visioneVista)SFX.play('visione');visioneVista=t}
let avvisato='';
/* da tre eroi in su: chi viene dopo lo sa prima, così pensa la mossa mentre gli altri giocano */
let quasiVisto='';
function quasiTuo(){const st=S()?.combat5e,sc=st?.scontro,m=mio();if(!m||!sc||!L5)return;const vivi=Object.values(sc.creature).filter(c=>c.lato==='pg'&&!c.alleato&&c.stato==='attivo');if(vivi.length<3)return;
 if(quasiVisto===st.turnoK||L5.vista(S(),DEV)?.tuoTurno||!window.SQ_SCONTRO_V4?.prossimiEroi(sc).includes(m.id))return;quasiVisto=st.turnoK;toast('Sei il prossimo: prepara la mossa');try{navigator.vibrate?.(40)}catch(e){}}
function avvisa(dafare){const s=S();if(!dafare||!s){avvisato='';return}const k=s.combat5e&&L5?'5e'+s.combat5e.turnoK:s.combat?SQ.diTurno(s)+s.combat.round+':'+s.combat.idx:'v'+(s.c.scena||s.mappa?.pos);if(avvisato===k)return;avvisato=k;SFX.play('pronto',.7);try{navigator.vibrate?.([80,60,80])}catch(e){}}

/* ---------- carte trascinabili ---------- */
function gioca(el,x,y){
 const a=JSON.parse(el.dataset.gioca);
 if(el.dataset.mira){const sotto=document.elementsFromPoint(x,y).find(n=>n.closest?.('[data-t]'));const t=sotto?.closest('[data-t]');if(t)APP.target=t.dataset.t;a.target=APP.target}
 el.classList.add('via');SFX.play(a.type==='voto'?'gettone':'carta_posa',.45);APP.su=null;
 setTimeout(()=>manda(a),180);
}
let tr=null;
document.addEventListener('pointerdown',e=>{const el=e.target.closest('.mano .carta[data-gioca]');if(!el)return;tr={el,x0:e.clientX,y0:e.clientY,on:false,id:e.pointerId}});
document.addEventListener('pointermove',e=>{if(!tr||e.pointerId!==tr.id)return;const dx=e.clientX-tr.x0,dy=e.clientY-tr.y0;
 if(!tr.on&&dy<-12&&Math.abs(dy)>Math.abs(dx)*1.2){tr.on=true;const r=tr.el.getBoundingClientRect(),ph=document.createElement('div');ph.className='posto';ph.style.cssText=`flex:0 0 ${r.width}px;height:${r.height}px`;tr.el.after(ph);tr.ph=ph;Object.assign(tr.el.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',margin:0});tr.el.classList.add('trascina');try{tr.el.setPointerCapture(e.pointerId)}catch(x){}SFX.play('carta_scivola',.3)}
 if(tr.on){e.preventDefault();tr.el.style.transform=`translate(${dx}px,${dy}px) rotate(${dx/20}deg) scale(1.05)`;
  document.querySelectorAll('.nem.bersaglio').forEach(n=>n.classList.remove('bersaglio'));if(tr.el.dataset.mira){const t=document.elementsFromPoint(e.clientX,e.clientY).map(n=>n.closest?.('[data-t]')).find(Boolean);if(t)t.classList.add('bersaglio')}}},{passive:false});
document.addEventListener('pointerup',e=>{if(!tr||e.pointerId!==tr.id)return;const t=tr;tr=null;const dy=e.clientY-t.y0;document.querySelectorAll('.nem.bersaglio').forEach(n=>n.classList.remove('bersaglio'));
 if(t.on){const fuori=dy<-70;if(fuori)gioca(t.el,e.clientX,e.clientY);else{t.el.classList.remove('trascina');t.el.style.cssText='';t.ph?.remove();}t.el.dataset.trascinata='1';setTimeout(()=>delete t.el.dataset.trascinata,50)}});
document.addEventListener('pointercancel',()=>{if(tr){tr.el.classList.remove('trascina');tr.el.style.cssText='';tr.ph?.remove();tr=null}});

/* ---------- eventi ---------- */
$('#ov').addEventListener('click',()=>{
 if(ovStato==='attesa'&&ovLancia){ovLancia();return}
 if(ovStato==='lanciando')return;
 clearTimeout(ovT);fermaOvScossa();dadoInCorso(false);ovLancia=null;ovStato='';
 $('#ov').classList.remove('on','solo3d','attesa-scossa','lanciando','fermo');
 window.SQ_DADO3D?.nascondi()
});
/* ---------- suoni: volumi di questo telefono, e chi suona al tavolo ---------- */
const altoparlante=()=>{const s=S();return s&&s.altoparlante&&s.altoparlante!==DEV?s.altoparlante:null};
const nomeTelefono=d=>Object.values(S()?.pgs||{}).find(p=>p.owner===d)?.nome||'chi ospita';
/* tutte le impostazioni in una pagina (js/impostazioni.js): qui si raccolgono i dati, lì c'è l'aspetto */
const inLotta=()=>!!(S()?.combat5e||S()?.combat);
function datiImpostazioni(){
 const s=APP.mode!=='home'?S():null,altro=altoparlante(),d={};
 if(APP.mode!=='home'&&!NET.LOCALE&&!s)d.partita={nome:'Tavolo '+APP.code,cap:1,capitoli:C.CAP.length,codice:APP.code,ospito:false,eroi:[]};
 if(s){d.partita={nome:s.nome,cap:Math.min(C.CAP.length,(s.c?.cap||0)+1),capitoli:C.CAP.length,codice:NET.LOCALE?'':APP.code,ospito:host(),solo:!!NET.LOCALE||s.membri.length<2&&host(),
   eroi:s.membri.map(id=>s.pgs[id]).filter(Boolean).map(x=>({id:x.id,nome:x.nome,mio:x.owner===DEV,tiene:x.owner===s.ospite,via:C.assente(s,x.id),passa:host()&&!NET.LOCALE&&x.owner!==DEV&&NET.presente(x.owner)}))};
  if(C.REGOLE)d.turni={ospito:host(),regole:Object.entries(C.REGOLE).map(([k,r])=>({k,...r,ora:C.regola(s,k)}))}}
 d.suoni={accesi:SFX.on,volumi:Object.fromEntries(['effetti','ambiente','musica'].map(k=>[k,SFX.volume(k)])),scossa:!!window.SQ_DADO3D?.scossaAttiva?.(),tavolo:s&&!NET.LOCALE?{uno:!!(altro||s.altoparlante===DEV),altro:altro&&nomeTelefono(altro)}:null};
 d.account=HA_CONTO?{entrato:entrato(),nome:CONTO?.utente?.nome||''}:null;
 if(AIGM)d.master={attivo:!!getGeminiKey(),html:chiaveBox(true)};
 d.gioco={installa:!!SQ_APP.modo?.(),copia:!!s&&host(),come:comeSiGioca(),aperto:APP.aperti.has('im_come'),versione:SQ_IMPOSTAZIONI.versione(window.SQ_VERSIONE?.v)};
 return d;
}
let impHtml='';
function impostazioni(){
 let el=$('#impostazioni');if(!APP.imp){if(el){el.remove();impHtml='';$('#audio').focus({preventScroll:true})}return}
 const h=SQ_IMPOSTAZIONI.vista(datiImpostazioni(),APP.imp);if(el&&(h===impHtml||el.querySelector('input[type=range]:active')))return;
 const nuovo=!el;if(nuovo){el=document.createElement('div');el.id='impostazioni';document.body.appendChild(el)}
 /* la partita va avanti sotto: chi scrive la chiave o ha scorso la pagina non perde il punto */
 const attivo=document.activeElement,fuoco=el.contains(attivo)&&(attivo.id?'#'+attivo.id:['u','a','vol'].map(k=>attivo.dataset[k]&&`[data-${k}="${CSS.escape(attivo.dataset[k])}"]`).find(Boolean)),chiave=el.querySelector('#gemini-key')?.value,stessa=APP.imp===el.dataset.v,su=stessa&&el.querySelector('.im-corpo')?.scrollTop;
 el.innerHTML=impHtml=h;el.dataset.v=APP.imp;
 const c=el.querySelector('#gemini-key');if(c&&chiave)c.value=chiave;if(su)el.querySelector('.im-corpo').scrollTop=su;
 (nuovo?el.querySelector('[aria-current]'):fuoco&&el.querySelector(fuoco))?.focus({preventScroll:true});
}
function apriImpostazioni(v){APP.imp=v||(APP.mode==='home'?'suoni':inLotta()&&C.REGOLE?'turni':'partita');APP.s5ePannello=null;render()}
document.addEventListener('input',e=>{const k=e.target.dataset?.vol;if(!k)return;SFX.volumi(k,e.target.value);e.target.style.setProperty('--p',e.target.value+'%');e.target.nextElementSibling.textContent=e.target.value});
document.addEventListener('change',e=>{const k=e.target.dataset?.vol;if(k==='effetti')SFX.play('dado_ferma');if(k)render()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&APP.imp&&!document.querySelector('dialog[open]')&&!APP.qr){e.preventDefault();APP.imp=null;render()}});
$('#audio').addEventListener('click',()=>apriImpostazioni());
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
document.addEventListener('click',e=>{const sm=e.target.closest('summary');const d=sm&&sm.parentElement;if(!d||d.tagName!=='DETAILS'||d.open)return;d.classList.add('apre');setTimeout(()=>d.classList.remove('apre'),600)},true);
document.addEventListener('input',e=>{if(e.target.id!=='pn'||!APP.nuovo.v4)return;APP.nuovo.nome=e.target.value;
 /* il nome compare accanto alla figura mentre lo si scrive, senza ridisegnare: la tastiera resta aperta */
 const [b,riga]=document.querySelectorAll('.c5-targa>b,.c5-targa>span'),d=riga&&datiCrea();if(d){b.textContent=d.nome||d.razza.nome;riga.textContent=d.nome?d.razza.nome+', '+d.classe.nome:d.classe.nome}});
/* senza rete una figura mai vista non arriva: al suo posto una delle tre scaricate con il gioco (BASE in scripts/app-installabile.py) */
const RISERVA_VETRINA=['elfo-donna-incantatore','umano-uomo-corazzato','nano-donna-leggero'];
document.addEventListener('error',e=>{const i=e.target.matches?.('.hv-fig')?[...document.querySelectorAll('.hv-fig')].indexOf(e.target):-1;if(i<0||e.target.dataset.riserva)return;
 e.target.dataset.riserva='1';e.target.src=CREA_ART+'figure/'+RISERVA_VETRINA[i]+'.webp'},true);
/* home: ogni tanto una delle tre figure cambia */
setInterval(()=>{const l=document.querySelectorAll('.hv-fig');if(l.length!==3||!APP.vetrina||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const mia=$('.hv-crea')?.dataset.u?.startsWith('parti:'),q=APP.giroVetrina=((APP.giroVetrina??-1)+1)%3;if(q===1&&mia)return;const x=CZ.aCaso(),altre=APP.vetrina.filter((_,i)=>i!==q);if(altre.some(y=>y.razza===x.razza))return;
 const f=figuraGrande(x),im=new Image();im.src=f.src;im.decode().then(()=>{const e=l[q];if(!e.isConnected)return;APP.vetrina[q]=x;e.classList.add('via');setTimeout(()=>{e.src=f.src;e.style.setProperty('--alto',f.alto);e.classList.remove('via')},450)}).catch(()=>{})},3500);
document.addEventListener('toggle',e=>{const k=e.target.dataset?.k;if(k)e.target.open?APP.aperti.add(k):APP.aperti.delete(k)},true);
/* tastiera: Invio e Spazio attivano anche ciò che si tocca ma non è un pulsante (dado a schermo, carte, bersagli) */
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!e.defaultPrevented&&!APP.imp&&!APP.qr&&!document.querySelector('dialog[open],#ov.on')&&document.querySelector('.ng .ng-esci')){
  e.preventDefault();document.querySelector('.ng .ng-esci').click();
  document.querySelector('[data-u="negozio:apri"]')?.focus();return;
 }
 if(e.key!=='Enter'&&e.key!==' ')return;
 const el=e.target.closest&&e.target.closest('#ov.on,.mano .carta,[data-t]');
 if(!el||/^(BUTTON|INPUT|TEXTAREA|SELECT|A|SUMMARY)$/.test(e.target.tagName))return;
 e.preventDefault();el.click();
});
const rendiFocalizzabili=()=>document.querySelectorAll('#app .mano .carta:not([tabindex]),#app [data-t]:not(button):not([tabindex])').forEach(n=>{n.tabIndex=0;n.setAttribute('role','button')});
new MutationObserver(rendiFocalizzabili).observe($('#app'),{childList:true});
document.addEventListener('click',e=>{
 SFX.sblocca();
 const mc=e.target.closest('.mano .carta');
 if(mc){if(mc.dataset.trascinata)return;if(!mc.dataset.gioca){SFX.play('errore',.5);return}if(APP.su===mc.dataset.k)return gioca(mc,e.clientX,e.clientY);APP.su=mc.dataset.k;SFX.play('carta_scivola',.25);document.querySelectorAll('.mano .carta.su').forEach(n=>n.classList.remove('su'));mc.classList.add('su');return}
 const t=e.target.closest('[data-t]');if(t){APP.target=t.dataset.t;SFX.play('tocca',.25);const sel=APP.su&&document.querySelector(`.mano .carta[data-k="${APP.su}"][data-mira]`);if(sel)return gioca(sel,0,0);return render()}
 const a=e.target.closest('[data-a]');if(a){if(a.disabled)return;const x=JSON.parse(a.dataset.a);if(x.type==='indossa')APP.ogg=0;if(['voto','pronto'].includes(x.type))SFX.play('gettone',.45);else if(['compra','compra5e','vendi','vendi5e'].includes(x.type))SFX.play('lumite',.5);if(x.type==='compra'&&!APP.inNegozio)toast('Comprato: '+(OGGETTI[x.item]?.n||''));if(x.type==='tempio'||x.type==='cicatrice')toast('Il tempio prende la sua parte.');if(x.type==='equip')toast('Equipaggiato');if(APP.albero){APP.albero.nuovo={nodo:'n.'+x.nodo,potenzia:'p.'+x.slot,tempra:'p.'+APP.albero.sel?.slice(2),strada:'s.'+x.strada+'.tre',punto5e:'c.'+x.stat}[x.type]||null;SFX.play({nodo:'sblocca',strada:'sblocca',potenzia:'lumite',tempra:'lumite'}[x.type]||'pagina',.6)}return manda(x)}
 const u=e.target.closest('[data-u]');if(!u)return;const _du=u.dataset.u,_ki=_du.indexOf(':'),k=_ki<0?_du:_du.slice(0,_ki),v=_ki<0?'':_du.slice(_ki+1);
 if(inCreaV4()&&SCELTE_NUOVO.includes(k)){scegliNuovo(k,v);const e=$('#pn');if(e)e.value=APP.nuovo.nome;SFX.play(k==='passo5e'?'pagina':'tocca',.25);return render()}
 switch(k){
  case 'tab':APP.albero=null;APP.tab=v;scrollTo(0,0);return render();
  case 'diario':APP.diario=v;scrollTo(0,0);return render();
  case 'neg':APP.negozio=APP.negozioTab=v;APP.negozioK=null;SFX.play('tocca',.25);return render();
  case 'negozio':if(v==='apri'||v==='chiudi'){APP.inNegozio=v==='apri';APP.negozioK=null;scrollTo(0,0);SFX.play(v==='apri'?'carta_gira':'carta_posa',.4)}else{APP.negozioK=v;SFX.play('tocca',.25)}return render();
  case 'ogg':APP.ogg=APP.ogg===+v?null:+v;return render();
  case 'entra':{const c=($('#jc').value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length<4){toast('Il codice ha 4 caratteri');return $('#jc').focus()}return entra(c)}
  case 'nuova':{APP.S=C.nuova(($('#tn').value||'').trim()||'Compagnia senza nome');LS.set('sq_lobby',APP.S);APP.tab='tavolo';return apriLobby(codice())}
  case 'ripristina':{const b=LS.get('sq_bk',[])[+v];if(!b){return}
   /* la copia scelta vale più di tutte le altre: riparte con la rev più alta */
   const x=b.S,vive=(CONTO||ARCH).elenco(DEV).find(y=>y.id===x.idPartita);x.rev=Math.max(x.rev|0,vive?.rev|0)+1;APP.S=x;LS.set('sq_lobby',x);return apriLobby(vive?.code||codice())}
  case 'partita':return riprendiPartita(v);
  case 'togli_partita':{if(u.textContent!=='Sicuro?'){u.textContent='Sicuro?';return}
   if(LS.get('sq_lobby')?.idPartita===v){LS.del('sq_lobby');LS.del('sq_hostcode')}
   Promise.resolve((CONTO||ARCH).togli(v)).catch(()=>toast('Serve internet per toglierla dall’account')).then(()=>render());return}
  case 'conto':return accendiConto().then(()=>SQ_CONTO_VISTA.apri({conto:CONTO,frase:SQ_CONTO.frase,fatto:appenaEntrato}),e=>toast(SQ_CONTO.frase(e)));
  case 'riprendi':{if(live5()&&S()?.pgs[v]?.owner===DEV&&!S().membri.includes(v))return siediti5(S().pgs[v]);const forza=u.dataset.via==='0';if(forza&&u.dataset.sicuro!=='1'){u.dataset.sicuro='1';toast('Lo sta giocando un altro telefono. Se sei tu, tocca di nuovo');return}APP.mio=v;LS.set('sq_mio',v);SFX.play('gettone');manda({type:'riprendi',pid:v,...(forza?{forza}:{})});return}
  case 'nuovo_pg':APP.creaNuovo=true;APP.tab='scheda';APP.albero=null;scrollTo(0,0);return render();
  case 'nuovo_pg_x':APP.creaNuovo=false;return render();
  case 'prendi_tavolo':return prendiTavolo();
  case 'guarda':APP.guarda=true;return render();
  case 'qr':APP.qr=!APP.qr;return mostraQr();
  case 'passa_tavolo':{const p=S()?.pgs[v];if(!host()||!p||!NET.presente(p.owner))return toast('Quel telefono adesso non è collegato');return cediTavolo(p.owner,entra)}
  case 'avanti':{const a=APP.avanti;if(!a)return;if(v==='si'){a.chiesta=true;NET.diffondiPer(d=>d===a.dev?{type:'dammi'}:null);toast('Prendo la partita…')}else{APP.S.rev=a.rev;APP.avanti=null;mostraAvanti();cambiato()}return}
  case 'importa':{try{const x=JSON.parse($('#imp').value);if(x?.v!==3||!x.c||!x.pgs)throw 0;APP.S=x;LS.set('sq_lobby',x);apriLobby(codice())}catch(z){toast('Salvataggio non valido')}return}
  case 'esci':return esci();
  case 'lascia':return manda({type:'lascia',pid:v});
  case 'unisci':{const p=APP.miei[v];if(p){APP.mio=v;LS.set('sq_mio',v);SFX.play('gettone');siediti5(p)}return}
  case 'usa':APP.albero=null;APP.mio=v;LS.set('sq_mio',v);return render();
  case 'razza':APP.nuovo.razza=v;return render();
  case 'gilda':APP.nuovo.gilda=v;return render();
  case 'genere':APP.nuovo.genere=v==='f'?'f':'m';return render();
  case 'bg':APP.nuovo.background=v;return render();
  case 'dono':APP.nuovo.dono=v;return render();
  case 'razza5e':APP.nuovo.razza=v;return render();
  case 'classe5e':APP.nuovo.classe=v;if(D5&&!D5.RAZZE[APP.nuovo.razza])APP.nuovo.razza='umano';return render();
  case 'seme':APP.nuovo.semePaura=v;return render();
  case 'prologo_via':{LS.set('sq_prologo',S()?.c?.seme);const e=$('#prologo');if(e){e.classList.add('via');setTimeout(()=>e.remove(),matchMedia('(prefers-reduced-motion: reduce)').matches?0:500)}SFX.play('pagina');return}
  case 'parti':{const p=APP.miei[v];if(p)partiCon(p);return}
  case 'tutorial':{if(S5D){avviaLezione();scrollTo(0,0);return render()}if(!TUT)return;APP.tutorial=TUT.avviaTutorial(mio()||APP.miei[APP.mio]||null);APP.tab='gioco';return render()}
  case 'tut_step':{if(!TUT||!APP.tutorial)return;APP.tutorial=TUT.avanzaStep(APP.tutorial,v);return render()}
  case 'tut_esci':{APP.tutorial=null;return render()}
  case 'stanza_fai':return chiediStanza('');
  case 'stanza_di':return chiediStanza(v);
  case 's5e':{if(v.startsWith('ges:libero')){APP.s5ePannello=null;APP.aiRisposta=null}if(v.startsWith('eni:'))apriEnigma5e(v.slice(4));APP.s5ePannello=v!=='fine'&&['poteri','altro','mappa'].includes(APP.s5ePannello)?APP.s5ePannello:null;if(live5()){manda({type:'s5e',k:'bottone',tipo:v});return render()}if(!S5D||!APP.scontro5e)return;S5D.bottone(APP.scontro5e,v);return render()}
  case 's5e_attacca':{const q=vista5()?.celleAttacco?.[0];if(q)tocca5e(q);return}
  case 'impostazioni':SFX.play('pagina',.4);return apriImpostazioni(v);
  case 'impostazioni_via':APP.imp=null;return render();
  case 'suoni_accesi':SFX.on=!SFX.on;return render();
  case 's5e_conferma':{const q=vista5()?.selezione;if(q)tocca5e(q);return}
  case 's5e_pannello':{APP.s5ePannello=APP.s5ePannello===v?null:v;return render()}
  case 'installa':{const sv=LS.get('sq_lobby');return SQ_APP.installa(sv?.v===3?JSON.stringify(sv):'')}
  case 'toggle_scossa':{
   const D=window.SQ_DADO3D;if(!D)return;
   const ora=!D.scossaAttiva();
   if(ora&&D.chiediPermessoScossa){D.chiediPermessoScossa().then(ok=>{D.impostaScossa(ok);toast(ok?'Scuoti telefono: attivo. Quando attacchi ti chiederà di scuotere.':'Sensore movimento non disponibile su questo dispositivo');render()})}
   else{D.impostaScossa(ora);toast(ora?'Scuoti telefono: attivo. Quando attacchi ti chiederà di scuotere.':'Scuoti telefono: disattivato');render()}
   return;
  }
  case 's5e_nuovo':{if(!S5D)return;const st=APP.scontro5e?.scontro?.mappa?.strato||0;APP.scontro5e=S5D.avvia({strato:st,seed:Date.now()%100000,giocatori:APP.scontro5e?.giocatori||2});return render()}
  case 's5e_intero':{APP.s5ePannello=null;(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch?.(()=>{});return render()}
  case 's5e_esci':{APP.scontro5e=null;APP.lezione=null;scrollTo(0,0);return render()}
  case 'impara':{const [pid,id,classe]=v.split(':');SFX.play('pagina');return manda({type:'impara',pid,inc:id,classe})}
  case 'albero':{const [pid,pagina]=v.split(':');if(APP.miei[pid]){APP.mio=pid;LS.set('sq_mio',pid)}APP.albero={pid,pagina:pagina||'albero',sel:'',da:APP.inNegozio?APP.tab:null};APP.tab='scheda';SFX.play('pagina');scrollTo(0,0);return render()}
  case 'albero_via':{if(APP.albero?.da)APP.tab=APP.albero.da;APP.albero=null;scrollTo(0,0);return render()}
  case 'albero_p':{if(!APP.albero)return;Object.assign(APP.albero,{pagina:v,sel:'',tempra:null,nuovo:null,piano:null,posto:null});SFX.play('pagina',.6);return render()}
  case 'albero_s':{if(!APP.albero)return;Object.assign(APP.albero,{sel:APP.albero.sel===v?'':v,tempra:null,nuovo:null});SFX.play('tocca',.3);return render()}
  /* pagina Classi: si prova un piano (due posti e i livelli divisi), si conferma con l'azione «classi» */
  case 'albero_c':{const A=APP.albero,p=A&&(S()?.pgs[A.pid]||APP.miei[A.pid]);if(!p)return;const [k,x]=v.split(':'),q=A.piano||SQ_CLASSI5E.pianoDi(p);if(k==='posto')A.posto=x;else if(k==='n')A.piano={...q,n:+x};else{A.posto=k;A.piano={...q,[k]:x||null,...(k==='seconda'&&!q.seconda&&x?{n:Math.max(1,Math.floor((p.livello||1)/2))}:{})}}SFX.play('tocca',.3);return render()}
  case 'albero_t':{if(!APP.albero)return;APP.albero.tempra=v;APP.albero.nuovo=null;SFX.play('tocca',.3);return render()}
  case 'aiuto_ok':{const a=LS.get('sq_aiuti',{});a[v]=true;LS.set('sq_aiuti',a);return render()}
  case 'aiuto_off':{const a=LS.get('sq_aiuti',{});a.tutti=true;LS.set('sq_aiuti',a);return render()}
  case 'punto5e':{const [pid,st]=v.split(':');return manda({type:'punto5e',pid,stat:st})}
  case 'notte':{const [pid,id]=v.split(':');SFX.play('pagina');return manda({type:'notte',pid,id,cap:Number(u.dataset.cap)})}
  case 'crescita':{const [pid,classe]=v.split(':');SFX.play('pagina');return manda({type:'crescita',pid,classe})}
  case 'strada':{const [pid,strada]=v.split(':');return manda({type:'strada',pid,strada})}
  case 'vista3d':{if(b3dCtrl){const m=b3dCtrl.toggleVista();vista3d=m;u.textContent=etichettaVista(m)}return}
  case 'prova_key':{const val=($('#gemini-key')?.value||'').trim();if(!val){toast('Incolla prima la chiave');return}setGeminiKey(val);APP.aiProvaIn=true;APP.aiProva=null;render();
   const P=window.SQ_AIPROV,g=P&&P.ottieni('gemini');if(P&&P.azzeraPausa)P.azzeraPausa();
   (g?g.genera({prompt:'Rispondi solo con {"ok":true}',apiKey:val,modello:aiCfg().modello||undefined,temperatura:0}):Promise.resolve(null))
    .then(t=>{APP.aiProva=t?{ok:true,msg:'Funziona: Gemini ha risposto. Master IA attivo.'}:{ok:false,msg:(P&&P.ultimoErrore)||'Gemini non ha risposto'}})
    .catch(()=>{APP.aiProva={ok:false,msg:'Errore inatteso nella prova'}})
    .finally(()=>{APP.aiProvaIn=false;render()});return}
  case 'salva_key':{const val=($('#gemini-key')?.value||'').trim();setGeminiKey(val);toast(val?'Master IA attivo':'Modalità Regista Offline');return render()}
  case 'cancella_key':{setGeminiKey('');if($('#gemini-key'))$('#gemini-key').value='';toast('Chiave rimossa');return render()}
  case 'ai-scelta':{const sc=APP.aiRisposta?.scelte_rapide?.[+v];if(sc&&$('#ai-ask')){$('#ai-ask').value=sc;$('#ai-ask').focus()}return}
  case 'ai-tab':{APP.aiTab=v;return render()}
  case 'ai-vault':{
   const s=S();if(!s)return;
   if(!host()){toast('Solo l’host sceglie il capitolo canonico');return render()}
   const id=($('#ai-vault')?.value||'').trim();
   const cap=id?C.vaultApre(id):null;
   C.aiVaultSet(s,id||null,cap?cap.apertura:null);
   if(!s.c.ai)s.c.ai={scena:null,scambi:[],chat:[]};
   s.c.ai.contextoInfo={cap:id||null,titolo:cap?cap.titolo:''};
   if(cap)SFX.play('carta_posa');
   toast(id?('Capitolo canonico: '+id):'Nessun capitolo canonico');
   cambiato();return render();}
  case 'ai-parla':{APP.aiTab='dialogo';APP.aiPng=v;APP.aiRisposta=null;render();const el=$('#ai-ask');if(el){try{el.focus()}catch(z){}}return}
  case 'detta':return detta(v,u);
  case 'ai-azione':case 'ai-dialogo':case 'ai-scena':APP.aiTab=k.slice(3);/* i pulsanti Fai/Parla/Riscrivi: prima non avevano un caso */
  case 'ai-chiedi':{
   const canale=APP.aiTab||'azione';
   const txt=($('#ai-ask')?.value||'').trim();
   if(canale!=='scena'&&!txt){toast(canale==='dialogo'?'Scrivi cosa dite':'Scrivi cosa fate');return $('#ai-ask')?.focus()}
   const pngId=canale==='dialogo'?($('#ai-png')?.value||APP.aiPng||''):'';
   APP.aiPng=pngId;
   if(host()){
    if(!getGeminiKey())toast('Senza chiave Gemini risponde il Regista offline');
    APP.aiLoading=true;render();
    masterChiedi(canale,txt,pngId)
     .then(res=>{APP.aiRisposta=res;APP.aiLoading=false;masterApplica(res,pngId,txt);if($('#ai-ask'))$('#ai-ask').value='';cambiato();render()})
     .catch(err=>{APP.aiLoading=false;console.error('Master IA',err);toast('Errore Master IA: '+((err&&err.message)||err));render()});
    return;
   }
   // client: la proposta passa dall'host, che la valida contro il canone
   APP.aiLoading=true;render();
   NET.manda({type:'ai_richiesta',canale,testo:txt,pngId});
   setTimeout(()=>{APP.aiLoading=false;render()},16000);
   toast('Proposta inviata all’host');
   return;
  }
  case 'crea':{const nome=($('#pn').value||'').trim();if(!nome){toast('Scrivi un nome');return $('#pn').focus()}APP.creaNuovo=false;let p;if(D5&&R5){const N=APP.nuovo;if(N.v4){p=R5.creaEroe({id:rid(10),owner:DEV,nome,background:N.background,razza:N.razza,classe:N.classe,semePaura:N.semePaura,dotazione:dotazioneNuova(N)});if(N.veste!=null)p.veste=N.veste;p.look=AS.pulisci(N.look,N.razza);N.v4=false}else p=R5.creaEroe({id:rid(10),owner:DEV,nome,background:N.background,razza:N.razza,classe:N.classe,semePaura:N.semePaura});p.dono=(DO.def(N.dono)||DO.DONI[0]).id;rifinisci5e(p,N)}else{p=SQ.nuovoPg({id:rid(10),owner:DEV,nome,razza:APP.nuovo.razza,gilda:APP.nuovo.gilda,genere:APP.nuovo.genere})}if(v==='solo'||v==='amici'){SFX.play('carta_posa');return partiCon(p,v==='amici')}APP.miei[p.id]=p;APP.mio=p.id;LS.set('sq_mio',p.id);salvaMiei();$('#pn').value='';SFX.play('carta_posa');toast(S()?`${nome} si siede al tavolo`:`${nome} ti aspetta nella scheda`);if(S()){const c=S().c;APP.tab=document.documentElement.dataset.ui==='aaa'&&c?.fase==='citta'&&!c.cap?'tavolo':'gioco';if(!mio())siediti5(p) /* appena creato si siede da solo: non si sceglie due volte */}return render()}
  case 'racconto':{const t=APP.racconto||'',copia=()=>navigator.clipboard?.writeText(t).then(()=>toast('Copiato: incollalo dove vuoi'),()=>toast('Copia non riuscita'));if(navigator.share)navigator.share({text:t}).catch(e=>{if(e?.name!=='AbortError')copia()});else copia();return}
  case 'copialink':case 'copiasave':{const txt=k==='copialink'?linkTavolo():JSON.stringify(S());navigator.clipboard?.writeText(txt).then(()=>toast('Copiato'),()=>toast('Copia non riuscita: tieni premuto per selezionare'));return}
 }
});

/* ---------- avvio ---------- */
render();
if(NET.LOCALE&&APP.mode==='home')stato('Un solo telefono',true); /* prova su un telefono: niente «Non collegato» */
/* gioco installato (js/app.js): prima si guarda se c'è una versione nuova, poi ci si siede al tavolo */
SQ_APP.contesto=()=>({casa:APP.mode==='home',scrive:['jc','tn','imp'].some(i=>document.getElementById(i)?.value&&document.getElementById(i).value!==(Q.get('t')||''))});
SQ_APP.prima=()=>NET.chiudi();
SQ_APP.cambiato=()=>{if(APP.mode==='home')render()};
/* Chi apre il gioco resta nella schermata iniziale e rientra con un tocco (Pietro, 29 dic). Al tavolo si torna da soli
   soltanto con un link o un QR, oppure se la pagina si è appena ricaricata mentre si giocava. */
const SEDUTO=SL+'sq_seduto',segnaSeduto=()=>{try{APP.mode==='home'?sessionStorage.removeItem(SEDUTO):sessionStorage.setItem(SEDUTO,Date.now())}catch(e){}};
const ricaricato=(()=>{try{const t=+sessionStorage.getItem(SEDUTO);sessionStorage.removeItem(SEDUTO);return SQ_IMPOSTAZIONI.ricaricoFresco(t)}catch(e){return false}})();
addEventListener('pagehide',segnaSeduto);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')segnaSeduto()});
function siediti(){
 if(APP.mode!=='home')return; /* nell'attesa ha già toccato qualcosa: decide chi gioca */
 const t0=(Q.get('t')||'').toUpperCase(),mio=LS.get('sq_hostcode');
 /* il link vale una volta: se restasse nell'indirizzo, ogni riapertura riporterebbe al tavolo */
 if(t0&&!NET.LOCALE){const u=new URL(location.href);u.searchParams.delete('t');history.replaceState(null,'',u)}
 if(!t0&&!ricaricato)return;
 if(LS.get('sq_join')&&(!t0||t0===LS.get('sq_join')))entra(LS.get('sq_join'));
 /* anche dal proprio link o QR: chi ospitava riapre il suo tavolo, gli altri entrano senza passare dalla home */
 else if((!t0||t0===mio)&&mio&&LS.get('sq_lobby')?.v===3){APP.S=partitaMia();apriLobby(mio)}
 else if(/^[A-Z0-9]{4,6}$/.test(t0)&&!NET.LOCALE)entra(t0);
}
if(SQ_APP.pronto)SQ_APP.pronto.then(siediti);else siediti();
if(HA_CONTO&&LS.get('sq_dev_di'))accendiConto().catch(()=>{});
/* Demo per controlli visivi: ?locale&demo=combat&strato=7&m=ergastolano,guardiano_ceppi (non usata nel gioco normale) */
(function(){const Q=new URLSearchParams(location.search);if(!Q.has('demo'))return;
 const st=Math.max(0,Math.min(11,+Q.get('strato')||0));
 if(Q.get('demo')==='scontro5e'){if(S5D){APP.scontro5e=S5D.avvia({strato:st,seed:+Q.get('seed')||Date.now()%100000,giocatori:+Q.get('giocatori')||2,capo:Q.has('capo')});APP.scontro5e.giocatori=+Q.get('giocatori')||2;APP.tab='gioco';setTimeout(render,50)}return}
 const S0=C.nuova('Compagnia di prova');
 [['Bruna Sette','cavatori','cerusico','f',DEV],['Iseo','calatini','scorticatore','m','x1'],['Agnese','falenidi','laudese','f','x2']].forEach(([n,r,g,ge,o],i)=>C.applica(S0,{type:'unisci',pg:SQ.nuovoPg({id:'d'+i,owner:o,nome:n,razza:r,gilda:g,genere:ge})},{dev:o}));
 APP.mode='host';APP.S=S0;APP.tab='gioco';APP.mio='d0';APP.miei={d0:S0.pgs.d0};
 if(Q.get('demo')==='combat'){S0.c.fase='gioco';S0.fase='citta';S0.strato=st;try{SQ.applica(S0,{type:'scendi',strato:0},{dev:'host',master:true})}catch(e){}S0.strato=st;
  (Q.get('m')||'ergastolano,guardiano_ceppi').split(',').forEach(id=>SQ.applica(S0,{type:'m.nemico',id},{dev:'host',master:true}));}
 if(Q.get('demo')==='albero'&&R5&&D5){const cl=D5.CLASSI[Q.get('classe')]?Q.get('classe'):'guerriero',l=Math.max(1,Math.min(20,+Q.get('livello')||5)),ar=D5.ARCHETIPI.find(a=>a.classe===cl)||D5.ARCHETIPI[0],p=Object.assign(R5.creaDaArchetipo(ar.id,{id:'d0',owner:DEV,nome:Q.get('nome')||'Borin'}),{v5e:true,genere:Q.get('genere')||({scintilla:'f',corda:'f'})[ar.id]||'m',gilda:'cavatore',background:'archivista',zaino:[],lumite:+Q.get('lumite')||600,livello:l,xp:D5.XP_LIVELLI[l-1]});p.classe=cl;p.hpMax=p.hp=R5.hpMax(p);S0.membri=['d0'];S0.pgs={d0:p};APP.miei={d0:p};APP.mio='d0';S0.fase='citta';if(S0.c)S0.c.fase='citta';(Q.get('fai')||'').split(',').filter(Boolean).forEach(x=>{const [t,a,b]=x.split('.');const e=C.applica(S0,{pid:'d0',...(t==='nodo'?{type:t,nodo:a}:t==='strada'?{type:t,strada:a}:t==='punto5e'?{type:t,stat:a}:t==='tempra'?{type:t,arma:a,tempra:b}:{type:t,slot:a})},{dev:DEV,master:true});if(e)console.warn(x,e)});APP.albero={pid:'d0',pagina:Q.get('pagina')||'albero',sel:Q.get('sel')||''};APP.tab='scheda'}
 if(Q.get('demo')==='citta'){S0.cassa=420;S0.sede={fucina:1,armeria:1};S0.legami={[['d0','d1'].sort().join('|')]:5};const p=S0.pgs.d0;p.xp=450;p.lumite=260;p.arma='picco_ribasso';p.gilda='cavatore';p.zaino.push('corona_campane','stadera_ferrata','spada_lunga+2','tonico');S0.pgs.d2.stato='caduto';if(Q.get('cap'))S0.c.cap=Math.max(0,+Q.get('cap')-1);}
 /* ?demo=scena: una scena con almeno tre scelte, per provare la grafica della storia */
 if((Q.get('demo')==='scena'||Q.get('demo')==='negozio')&&V2&&R5){const ARC=['muro','corda','ombra','scintilla','segnato'],n=Math.max(1,Math.min(8,+Q.get('giocatori')||3));S0.membri=[];S0.pgs={};
  for(let i=0;i<n;i++)C.applica(S0,{type:'unisci',pg:Object.assign(R5.creaDaArchetipo(ARC[i%5],{id:'d'+i,owner:i?'x'+i:DEV,nome:['Borin','Maren','Pip','Lyra','Vesper','Orla','Dunn','Kessa'][i]}),{v5e:true,genere:[1,3,5,7].includes(i)?'f':'m',veste:i%3,gilda:'cavatore',lumite:20,zaino:[]})},{dev:i?'x'+i:DEV}); /* con un abito scelto sono personaggi creati, in 3D: gli eroi pronti nella storia non ci sono più */
  APP.miei={d0:S0.pgs.d0}}
 /* ?demo=negozio[&lumite=180][&cap=3][&classe=muro|corda|ombra|scintilla|segnato]: il campo e il suo mercante */
 if(Q.get('demo')==='negozio'&&V2&&R5){const p=S0.pgs.d0,a=Q.get('classe');if(a){Object.assign(p,R5.creaDaArchetipo(a,{id:'d0',owner:DEV,nome:p.nome}),{v5e:true,zaino:[]})}p.lumite=+Q.get('lumite')||180;S0.c.cap=Math.max(0,(+Q.get('cap')||1)-1);S0.fama=S0.c.cap*2;p.zaino.push('tonico','bende','bende');APP.inNegozio=!Q.has('fuori')}
 if(Q.get('demo')==='scena'){const k=Q.get('id')&&C.SCENE[Q.get('id')]?Q.get('id'):Object.keys(C.SCENE).find(k=>C.scelte(S0,C.SCENE[k]).length>=3);if(k){S0.c.scena=k;S0.c.fase='scena';S0.fase='mappa';S0.strato=C.CAP.find(x=>x.id===C.SCENE[k].cap)?.strato||0;/* &indole=chiede|agisce|tace|cura: un tavolo che sceglie sempre così */if(Q.get('indole'))S0.c.indole={[Q.get('indole')]:9};S0.c.voti=C.SCENE[k].luogo||C.SCENE[k].gioco&&!Q.has('scelte')?{}:{d1:C.scelte(S0,C.SCENE[k])[0].i,d0:C.scelte(S0,C.SCENE[k])[1].i};
 /* le scene che adesso sono un luogo a stanze si aprono lì; &vecchia le mostra com'erano, per chi aveva salvato a metà */
  if(C.SCENE[k]?.dentro&&!Q.has('vecchia')){for(const id of S0.membri){S0.pgs[id].owner=DEV;S0.pgs[id].livello=+Q.get('livello')||1;APP.miei[id]=S0.pgs[id]}C.apriLuogo(S0,k)}
  /* &lotta=N: tutti scelgono la risposta N e si va dritti allo scontro, con ogni eroe in mano a questo telefono */
  if(Q.has('lotta')){for(const id of S0.membri){S0.pgs[id].owner=DEV;S0.pgs[id].livello=+Q.get('livello')||2;APP.miei[id]=S0.pgs[id]}for(const id of S0.membri)C.applica(S0,{type:'voto',pid:id,v:+Q.get('lotta')||0},{dev:DEV});C.applica(S0,{type:'avanti',pid:'d0'},{dev:DEV})}
  /* &segui: gli altri votano come te, così una scelta si vede subito fino in fondo */
  /* nei giochi di squadra i compagni finti sono pronti quando lo sei tu, muovono le loro leve dopo un po' e «gridano» gli ordini per le tue */
  if(Q.has('segui')&&C.SCENE[k].gioco){APP.gridaDemo=true;const visti={};let mossoAlle=0;setInterval(()=>{const g=S0.c.gioco;if(C.gioco(S0)!==k)return;
    if(SQ_SQUADRA5E.TIPI[SQ_GIOCHI5E.def(k).tipo]){if(!g?.via&&!document.querySelector('#squadra:not(.coperto)')&&!g?.pronti?.d0||Date.now()<mossoAlle+({candele:0,ritmo:0,stella:0,registro:300,richiamo:700,schiera:600}[g?.tipo]??1900))return;const m=SQ_GIOCHI5E.compagno(S0,k,C.presenti(S0),'d0',Date.now());if(m){const {pid,...a}=m;mossoAlle=Date.now();C.applica(S0,{type:'gioco',pid,...a},{dev:S0.pgs[pid].owner});cambiato()}return}
    if(!g||g.tipo!=='manovra')return;const fa=(id,a)=>{C.applica(S0,{type:'gioco',pid:id,...a},{dev:S0.pgs[id].owner});cambiato()};
    if(!g.via){const id=S0.membri.find(i=>i!=='d0'&&!g.pronti[i]);if(g.pronti.d0&&id)fa(id,{k:'pronto'});return}
    for(const [p,o] of Object.entries(g.ordini)){const l=g.leve[o.c];if(l.pid==='d0')continue;visti[o.n]=visti[o.n]||Date.now()+(p==='d0'?1800:4200)+o.attesa;if(Date.now()>visti[o.n])return fa(l.pid,{k:'leva',leva:o.c,v:o.v})}},300)}
  /* nei luoghi i compagni finti frugano da soli, uno ogni tanto, dopo la tua prima mossa, e dicono quello che trovano */
  if(Q.has('segui')&&C.SCENE[k].luogo){const L=window.SQ_LUOGO5E,def=L.def(k);setInterval(()=>{if(C.luogo(S0)!==k||!S0.c.luogo||document.querySelector('#ov.on'))return;const l=S0.c.luogo,dev=id=>S0.pgs[id].owner,al=S0.membri.filter(id=>id!=='d0');
    const muto=Object.entries(l.trovati).find(([,t])=>t.pid!=='d0'&&!t.detto);if(muto){C.applica(S0,{type:'luogo',pid:muto[1].pid,k:'dillo',punto:muto[0]},{dev:dev(muto[1].pid)});return cambiato()}
    const chi=al.find(id=>L.restano(l,SQ.attivi(S0),id)),p=def.punti.find(q=>!q.segreto&&!l.trovati[q.id]);if(!chi||!p)return;
    C.applica(S0,{type:'luogo',pid:chi,...(l.rumore>3&&!l.guardia[chi]?{k:'guardia'}:{k:'cerca',punto:p.id,modo:'calma'})},{dev:dev(chi)});cambiato()},5000)}
  if(Q.has('segui')){S0.c.voti={};setInterval(()=>{const v=S0.c.fase==='scena'&&!S0.c.esito&&S0.c.voti.d0;if(typeof v!=='number')return;for(const id of S0.membri)if(id!=='d0'&&!(id in S0.c.voti)&&!S0.c.esito)C.applica(S0,{type:'voto',pid:id,v},{dev:S0.pgs[id].owner});cambiato()},250)}}}
 setTimeout(render,50);
})();

}

/* Inclinazione 3D delle carte al tocco: effetto prospettiva, nessun costo se non si tocca. */
(function(){const el=()=>document.getElementById('app');let cur=null;
 const rot=(c,e)=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(600px) rotateX(${(-y*12).toFixed(1)}deg) rotateY(${(x*14).toFixed(1)}deg)`};
 document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons)return;const c=e.target.closest&&e.target.closest('.carta.nem,.mano .carta');if(cur&&cur!==c){cur.style.transform='';cur=null}if(c&&!c.classList.contains('trascina')){cur=c;rot(c,e)}},{passive:true});
 document.addEventListener('pointerleave',()=>{if(cur){cur.style.transform='';cur=null}},true);
})();

/* Scorciatoie da tastiera (PC): 1-9 = carta in mano (due volte per giocarla), G/S/D/L = schede */
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable))return;
 if(/^[1-9]$/.test(e.key)){const c=document.querySelectorAll('.mano .carta')[+e.key-1];if(c){c.click();e.preventDefault()}return}
 const tab={g:'gioco',s:'scheda',d:'diario',l:'tavolo'}[e.key.toLowerCase()];
 if(tab){const b=document.querySelector(`nav.tabs [data-u="tab:${tab}"]`);if(b){b.click();e.preventDefault()}}
});
(new MutationObserver(()=>{document.querySelectorAll('.mano .carta').forEach((c,i)=>{if(i<9&&c.dataset.tasto!==String(i+1))c.dataset.tasto=String(i+1)})})).observe(document.body,{childList:true,subtree:true});