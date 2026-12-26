/* Lo Squarcio — rete: il telefono del master è il server; gli altri si collegano (PeerJS / WebRTC).
   ?locale = prova su un solo dispositivo con più schede (BroadcastChannel). */
(function(root){
const Q=new URLSearchParams(location.search),LOCALE=Q.has('locale')||!!(window.SQ_ANTEPRIMA&&window.SQ_ANTEPRIMA.locale);
/* prefisso e canale cambiano per modalità (il Versus usa i suoi, così i codici non si incrociano con la campagna) */
let prefisso='baratro-demo-v2-',canale='sq2-';
const PID=c=>prefisso+c.toLowerCase();
let devConn=new Map(),devLocali=new Set(),apriT=null;
/* Server ICE: STUN per il collegamento diretto; TURN (relay) di riserva quando le reti si bloccano a vicenda.
   I TURN gratuiti di PeerJS (eu-0/us-0.turn.peerjs.com) non esistono più (22 dic 2026: nessun record DNS),
   quindi il relay va dato in js/turn.js (window.SQ_TURN = [{urls,username,credential}]).
   ?relay forza il solo relay (serve per provarlo). */
function opzioniPeer(){
 const ice=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}].concat(Array.isArray(root.SQ_TURN)?root.SQ_TURN:[]);
 return {debug:0,config:{iceServers:ice,sdpSemantics:'unified-plan',iceTransportPolicy:Q.has('relay')?'relay':'all'}};
}
/* Tipo di collegamento di una connessione: 'diretto', 'relay' o null se non si sa */
async function tipoDi(cn){
 try{const pc=cn&&cn.peerConnection;if(!pc)return null;const st=await pc.getStats();let coppia=null;
  st.forEach(r=>{if(r.type==='transport'&&r.selectedCandidatePairId)coppia=st.get(r.selectedCandidatePairId)});
  if(!coppia)st.forEach(r=>{if(r.type==='candidate-pair'&&r.state==='succeeded'&&(r.nominated||r.selected))coppia=coppia||r});
  if(!coppia)return null;const loc=st.get(coppia.localCandidateId),rem=st.get(coppia.remoteCandidateId);
  return (loc&&loc.candidateType==='relay')||(rem&&rem.candidateType==='relay')?'relay':'diretto'}catch(e){return null}
}
/* Il canale di un telefono spento di colpo resta «aperto» per molti secondi: conta anche lo stato del collegamento sotto. */
const viva=cn=>!!(cn&&cn.open&&!['disconnected','failed','closed'].includes(cn.peerConnection?.iceConnectionState));
let occupati=0,presaT=null,mutoT=null;
let peer=null,conns=new Set(),conn=null,bc=null,retryT=null,wake=null,mode=null,code=null,dev=null,onStatus=()=>{},onData=()=>{},onMsg=()=>{};
async function tieniAcceso(){try{wake=await navigator.wakeLock?.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',()=>{const via=document.visibilityState!=='visible';if(!mode)return;
 if(mode==='client')battito(via);
 if(via)return;
 tieniAcceso(); /* anche chi è ospite: uno schermo che si spegne tra un turno e l'altro stacca il telefono dal tavolo */
 if(mode==='client'&&!LOCALE&&!viva(conn))N.riprova();
 if(mode==='host'&&peer&&peer.disconnected&&!peer.destroyed)try{peer.reconnect()}catch(e){}});
/* chi chiude il gioco lo dice subito: gli altri non devono aspettare che il collegamento muoia da solo */
if(root.addEventListener){root.addEventListener('pagehide',()=>{if(mode&&peer)try{peer.destroy()}catch(e){}});
 root.addEventListener('pageshow',e=>{if(e.persisted&&mode)location.reload()})}
/* chi c'è davvero: ogni ospite manda un battito; chi tace, o tiene il gioco nascosto a lungo, risulta assente (N.presente) */
const BATTITO=4000,SILENZIO=LOCALE?70000:13000,NASCOSTO=30000;
let visti=new Map(),battitoT=null;
function battito(via=document.visibilityState==='hidden'){const m={type:'qui',via,dev};
 if(LOCALE)bc?.postMessage({to:'host',dev,msg:m});else if(viva(conn))try{conn.send(m)}catch(e){}}
function batti(){clearTimeout(battitoT);battitoT=setTimeout(()=>{if(mode==='client'){battito();batti()}},BATTITO);battitoT?.unref?.()}
/* true se il messaggio era solo un battito */
function segna(d,m){const v=visti.get(d)||{},via=m.type==='qui'?!!m.via:false;visti.set(d,{t:Date.now(),via:via?v.via||Date.now():0});return m.type==='qui'}
const N={
 LOCALE,
 host(c,d,msgCb,statusCb,opz={}){mode='host';code=c;dev=d;onMsg=msgCb;onStatus=statusCb;tieniAcceso();
  if(LOCALE){bc=new BroadcastChannel(canale+c);bc.onmessage=e=>{const m=e.data;if(m.to==='host'){devLocali.add(m.dev);if(segna(m.dev,m.msg))return;onMsg(m.msg,m.dev,x=>bc.postMessage({to:m.dev,msg:x}))}};onStatus('Tavolo aperto (prova locale)',true);return}
  if(!root.Peer){onStatus('Libreria di rete mancante',false);return}
  const aperto=()=>{occupati=0;onStatus('Tavolo aperto: gli altri possono entrare',true)};
  if(opz.peer)peer=opz.peer;else{onStatus('Apro il tavolo…',null);peer=new Peer(PID(c),opzioniPeer())}
  peer.on('open',aperto);if(opz.peer)aperto();
  peer.on('connection',cn=>{
   cn.on('open',()=>{conns.add(cn)});
   cn.on('data',m=>{if(m&&typeof m.dev==='string'){const vecchia=devConn.get(m.dev);if(vecchia!==cn&&(!vecchia||m.type==='ciao'||!viva(vecchia))){devConn.set(m.dev,cn);if(vecchia&&vecchia!==cn)conns.delete(vecchia)}if(segna(m.dev,m))return;onMsg(m,m.dev,x=>{try{cn.send(x)}catch(e){}})}});
   const via=()=>{conns.delete(cn);for(const [k,v] of devConn)if(v===cn)devConn.delete(k)};cn.on('close',via);cn.on('error',via);
  });
  peer.on('disconnected',()=>{onStatus('Connessione persa, riprovo…',false);setTimeout(()=>{try{peer.reconnect()}catch(e){}},1500)});
  peer.on('error',e=>{
   if(e.type==='unavailable-id'){onStatus('Codice ancora occupato, riprovo tra pochi secondi…',false);try{peer.destroy()}catch(x){}
    /* due volte di fila: forse qualcuno ha preso il tavolo mentre questo telefono era spento */
    if(++occupati>=2&&opz.occupato){occupati=0;return opz.occupato()}
    setTimeout(()=>{if(mode==='host'&&code===c)N.host(c,d,msgCb,statusCb,{occupato:opz.occupato})},5000)}
   else if(['network','server-error','socket-error','socket-closed'].includes(e.type))onStatus('Rete assente o instabile, riprovo…',false);
  });
 },
 /* configura prefisso PeerJS e canale locale prima di host()/client() */
 config(o){if(o?.prefisso)prefisso=o.prefisso;if(o?.canale)canale=o.canale},
 /* a ogni telefono il suo messaggio: fn(dev) -> oggetto (o null per saltarlo). Serve per non mostrare le carte coperte. */
 diffondiPer(fn){
  if(LOCALE&&bc)devLocali.forEach(d=>{const x=fn(d);if(x)bc.postMessage({to:d,msg:x})});
  devConn.forEach((cn,d)=>{if(!cn.open)return;const x=fn(d);if(x){try{cn.send(x)}catch(e){}}});
 },
 /* host: quel telefono è al tavolo adesso? */
 presente(d){const v=visti.get(d);if(!v||Date.now()-v.t>SILENZIO)return false;if(LOCALE)return true;return viva(devConn.get(d))&&!(v.via&&Date.now()-v.via>NASCOSTO)},
 get devs(){return LOCALE?[...devLocali]:[...devConn.keys()].filter(d=>devConn.get(d).open)},
 diffondi(obj){if(LOCALE&&bc)bc.postMessage({to:'*',msg:obj});conns.forEach(c=>{try{c.send(obj)}catch(e){}})},
 client(c,d,dataCb,statusCb){mode='client';code=c;dev=d;onData=dataCb;onStatus=statusCb;tieniAcceso();batti();
  if(LOCALE){bc=new BroadcastChannel(canale+c);bc.onmessage=e=>{const m=e.data;if(m.to==='*'||m.to===d)onData(m.msg)};onStatus('Collegato (prova locale)',true);N.manda({type:'ciao',ver:root.SQ_VERSIONE});return}
  if(!root.Peer){onStatus('Libreria di rete mancante',false);return}
  onStatus('Mi collego al tavolo '+c+'…',null);
  peer=new Peer(opzioniPeer());
  peer.on('open',collega);
  peer.on('error',e=>{N.ultimoErrore=e.type==='peer-unavailable'?'tavolo':'rete';onStatus(e.type==='peer-unavailable'?'Tavolo non trovato: chi lo ha aperto ha il gioco aperto e lo schermo acceso? Il codice è giusto?':'Internet assente o instabile, riprovo…',false);riprova()});
  peer.on('disconnected',()=>{setTimeout(()=>{try{peer.reconnect()}catch(e){}},1500)});
 },
 /* passa il tavolo: chi era ospite prova a prendere lo stesso codice, così gli altri rientrano da soli. Intanto resta ospite:
    se il vecchio tavolo risponde, si ferma. Il server di PeerJS può tenere occupato il codice fino a un minuto. */
 prendi(preso,niente){
  if(mode!=='client'||LOCALE||!root.Peer||presaT)return false;const c=code,fine=Date.now()+90000;
  const basta=()=>{clearTimeout(presaT);presaT=null};
  const prova=()=>{
   if(mode!=='client'||code!==c)return basta();
   if(viva(conn)||Date.now()>fine){const torna=viva(conn);basta();return niente(torna)}
   const p=new root.Peer(PID(c),opzioniPeer());let chiuso=false;const via=()=>{if(chiuso)return;chiuso=true;try{p.destroy()}catch(e){}presaT=setTimeout(prova,4000)};
   p.on('error',via);
   p.on('open',()=>{if(chiuso)return;if(mode!=='client'||code!==c||viva(conn)){chiuso=true;try{p.destroy()}catch(e){}const torna=viva(conn);basta();if(torna)niente(true);return}
    chiuso=true;basta();clearTimeout(retryT);clearTimeout(apriT);mode=null;try{peer?.destroy()}catch(e){}peer=null;conn=null;conns=new Set();devConn=new Map();visti=new Map();clearTimeout(battitoT);preso(p)});
  };
  presaT=setTimeout(prova,0);return true;
 },
 /* questo telefono vede il server di rete? (se no, il problema è suo e non del tavolo) */
 get inRete(){return !!(peer&&peer.open&&!peer.disconnected&&!peer.destroyed)},
 manda(m){const msg={...m,dev};
  if(LOCALE&&bc&&mode==='client')return bc.postMessage({to:'host',dev,msg});
  if(conn&&conn.open){try{conn.send(msg);return true}catch(e){}}onStatus('Non collegato: riprovo…',false);return false},
 chiudi(){try{peer?.destroy()}catch(e){}try{bc?.close()}catch(e){}try{wake?.release()}catch(e){}peer=null;conn=null;bc=null;conns=new Set();devConn=new Map();devLocali=new Set();visti=new Map();clearTimeout(battitoT);clearTimeout(retryT);clearTimeout(mutoT);clearTimeout(presaT);presaT=null;occupati=0;mode=null},
 /* client: il tavolo risponde? */
 get vivo(){return LOCALE||viva(conn)},
 get collegati(){return conns.size},
 /* null, 'tavolo' (codice inesistente o host spento), 'reti' (le due reti non si parlano), 'rete' (internet assente) */
 ultimoErrore:null,
 /* c'è un relay di riserva configurato? */
 get haRelay(){return Array.isArray(root.SQ_TURN)&&root.SQ_TURN.length>0},
 /* client: riprova subito invece di aspettare */
 riprova(){if(mode==='client'){clearTimeout(retryT);if(peer&&!peer.destroyed&&peer.open)collega();else if(peer){try{peer.reconnect()}catch(e){}}}},
 /* 'diretto' | 'relay' | null: per il client il suo collegamento, per l'host quelli di tutti */
 async tipo(){if(mode==='client')return tipoDi(conn);const t=await Promise.all([...conns].map(tipoDi));return t.filter(Boolean)}
};
function collega(){
 if(mode!=='client'||!peer||peer.destroyed)return;
 const prima=conn;conn=null;try{prima?.close()}catch(e){}
 conn=peer.connect(PID(code),{reliable:true});
 clearTimeout(apriT);
 const questa=conn;
 // Il tavolo risponde ma il canale non si apre: le due reti si bloccano a vicenda (NAT, rete mobile) e anche il relay non passa
 const reti=()=>{if(conn!==questa||(questa&&questa.open))return;N.ultimoErrore='reti';onStatus('I due telefoni non riescono a parlarsi: le vostre reti si bloccano a vicenda. Riprovo… (prova la stessa rete Wi-Fi)',false);riprova()};
 apriT=setTimeout(reti,15000);
 conn.on('iceStateChanged',st=>{if(st==='failed')reti();else if(st==='disconnected'&&conn===questa){onStatus('Il tavolo non risponde…',false);
  /* se non torna da solo, si chiude e si bussa di nuovo: altrimenti questo telefono non rientra quando il tavolo passa a un altro */
  clearTimeout(mutoT);mutoT=setTimeout(()=>{if(conn===questa&&mode==='client'&&!viva(questa))collega()},8000)}else if(st==='connected'&&conn===questa&&questa.open)onStatus('Collegato al tavolo '+code,true)});
 conn.on('open',()=>{clearTimeout(apriT);N.ultimoErrore=null;onStatus('Collegato al tavolo '+code,true);N.manda({type:'ciao',ver:root.SQ_VERSIONE})});
 conn.on('data',m=>onData(m));
 conn.on('close',()=>{if(conn!==questa)return;onStatus('Il tavolo si è disconnesso, riprovo…',false);riprova()});
}
function riprova(){clearTimeout(retryT);retryT=setTimeout(()=>{if(mode==='client'&&!viva(conn))collega()},3500)}
root.SQ_NET=N;
})(this);
