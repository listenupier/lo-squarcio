/* Lo Squarcio — rete: il telefono del master è il server; gli altri si collegano (PeerJS / WebRTC).
   ?locale = prova su un solo dispositivo con più schede (BroadcastChannel). */
(function(root){
const Q=new URLSearchParams(location.search),LOCALE=Q.has('locale')||!!(window.SQ_ANTEPRIMA&&window.SQ_ANTEPRIMA.locale);
/* prefisso e canale cambiano per modalità (il Versus usa i suoi, così i codici non si incrociano con la campagna) */
let prefisso='baratro-demo-v2-',canale='sq2-';
const PID=c=>prefisso+c.toLowerCase();
let devConn=new Map(),devLocali=new Set();
let peer=null,conns=new Set(),conn=null,bc=null,retryT=null,wake=null,mode=null,code=null,dev=null,onStatus=()=>{},onData=()=>{},onMsg=()=>{};
async function tieniAcceso(){try{wake=await navigator.wakeLock?.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&mode==='host')tieniAcceso()});
const N={
 LOCALE,
 host(c,d,msgCb,statusCb){mode='host';code=c;dev=d;onMsg=msgCb;onStatus=statusCb;tieniAcceso();
  if(LOCALE){bc=new BroadcastChannel(canale+c);bc.onmessage=e=>{const m=e.data;if(m.to==='host'){devLocali.add(m.dev);onMsg(m.msg,m.dev,x=>bc.postMessage({to:m.dev,msg:x}))}};onStatus('Tavolo aperto (prova locale)',true);return}
  if(!root.Peer){onStatus('Libreria di rete mancante',false);return}
  onStatus('Apro il tavolo…',null);
  peer=new Peer(PID(c),{debug:0});
  peer.on('open',()=>onStatus('Tavolo aperto: gli altri possono entrare',true));
  peer.on('connection',cn=>{
   cn.on('open',()=>{conns.add(cn)});
   cn.on('data',m=>{if(m&&typeof m.dev==='string'){const vecchia=devConn.get(m.dev);if(vecchia!==cn){devConn.set(m.dev,cn);if(vecchia&&vecchia!==cn)conns.delete(vecchia)}onMsg(m,m.dev,x=>{try{cn.send(x)}catch(e){}})}});
   const via=()=>{conns.delete(cn);for(const [k,v] of devConn)if(v===cn)devConn.delete(k)};cn.on('close',via);cn.on('error',via);
  });
  peer.on('disconnected',()=>{onStatus('Connessione persa, riprovo…',false);setTimeout(()=>{try{peer.reconnect()}catch(e){}},1500)});
  peer.on('error',e=>{
   if(e.type==='unavailable-id'){onStatus('Codice ancora occupato, riprovo tra pochi secondi…',false);try{peer.destroy()}catch(x){}setTimeout(()=>{if(mode==='host'&&code===c)N.host(c,d,msgCb,statusCb)},5000)}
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
 get devs(){return LOCALE?[...devLocali]:[...devConn.keys()].filter(d=>devConn.get(d).open)},
 diffondi(obj){if(LOCALE&&bc)bc.postMessage({to:'*',msg:obj});conns.forEach(c=>{try{c.send(obj)}catch(e){}})},
 client(c,d,dataCb,statusCb){mode='client';code=c;dev=d;onData=dataCb;onStatus=statusCb;
  if(LOCALE){bc=new BroadcastChannel(canale+c);bc.onmessage=e=>{const m=e.data;if(m.to==='*'||m.to===d)onData(m.msg)};onStatus('Collegato (prova locale)',true);N.manda({type:'ciao'});return}
  if(!root.Peer){onStatus('Libreria di rete mancante',false);return}
  onStatus('Mi collego al tavolo '+c+'…',null);
  peer=new Peer({debug:0});
  peer.on('open',collega);
  peer.on('error',e=>{onStatus(e.type==='peer-unavailable'?'Tavolo non trovato: il master ha il gioco aperto e lo schermo acceso?':'Problema di rete, riprovo…',false);riprova()});
  peer.on('disconnected',()=>{setTimeout(()=>{try{peer.reconnect()}catch(e){}},1500)});
 },
 manda(m){const msg={...m,dev};
  if(LOCALE&&bc&&mode==='client')return bc.postMessage({to:'host',dev,msg});
  if(conn&&conn.open){try{conn.send(msg);return true}catch(e){}}onStatus('Non collegato: riprovo…',false);return false},
 chiudi(){try{peer?.destroy()}catch(e){}try{bc?.close()}catch(e){}try{wake?.release()}catch(e){}peer=null;conn=null;bc=null;conns=new Set();devConn=new Map();devLocali=new Set();clearTimeout(retryT);mode=null},
 get collegati(){return conns.size}
};
function collega(){
 if(mode!=='client'||!peer||peer.destroyed)return;
 try{conn?.close()}catch(e){}
 conn=peer.connect(PID(code),{reliable:true});
 conn.on('open',()=>{onStatus('Collegato al tavolo '+code,true);N.manda({type:'ciao'})});
 conn.on('data',m=>onData(m));
 conn.on('close',()=>{onStatus('Il tavolo si è disconnesso, riprovo…',false);riprova()});
}
function riprova(){clearTimeout(retryT);retryT=setTimeout(()=>{if(mode==='client'&&!(conn&&conn.open))collega()},3500)}
root.SQ_NET=N;
})(this);
