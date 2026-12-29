// Fotografa tutte le schermate con i margini veri di iPhone e segnala testi e tasti che si coprono.
// Uso: NODE_PATH=$(npm root -g) node scripts/prova-schermate.js <saf|se|tel|max|vert|pc> '<regex schermate>'. Foto in /tmp/schermate. Con DITO=1 davanti misura invece i bersagli più piccoli di 48 punti.
require('fs').mkdirSync('/tmp/schermate',{recursive:true});
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const R=require('path').join(__dirname,'..');const T={js:'text/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml',json:'application/json',webp:'image/webp',png:'image/png',woff2:'font/woff2',jpg:'image/jpeg'};
const MIS={tel:[844,390,47,21],saf:[852,332,59,21],se:[667,331,0,0],max:[932,430,59,21],vert:[390,664,0,0],pc:[1440,810,0,0]};
const misure=(process.argv[2]||'saf').split(','),filtro=process.argv[3]&&new RegExp(process.argv[3]);
const srv=http.createServer((q,r)=>{const f=path.normalize(path.join(R,decodeURIComponent(q.url.split('?')[0])));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}
 if(f.endsWith('js/ui.js')){b=b.toString().replace('/* ---------- avvio ---------- */','window.__A=APP;window.__r=render;window.__C=C;window.__D=DEV;window.SQ_CONTO=window.SQ_CONTO;');}
 r.writeHead(200,{'content-type':T[path.extname(f).slice(1)]||'application/octet-stream'});r.end(b)})});
const creaPg=require('./crea-personaggio.js');
const demo=(d,x='')=>`demo=${d}${x}`;
const ck=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)throw Error('manca '+s);e.click()},s);
const w=(p,ms)=>p.waitForTimeout(ms);
const S=async(p,f,a)=>{await p.evaluate(`(()=>{const S=__A.S,A=__A,C=__C;(${f})(S,A,C);__r()})()`);await w(p,900)};
const giu=(p,sel)=>p.evaluate(s=>{const e=s?document.querySelector(s):document.scrollingElement;if(e)e.scrollTop=e.scrollHeight},sel||null);
const ST={
 home:['',null],
 'home-conto':['',async p=>{await ck(p,'[data-u=conto]');await w(p,500)}],
 'home-codice':['',async p=>{await p.evaluate(()=>{document.querySelector('.hv-entra')?.setAttribute('open','');document.querySelector('.hv-carica').open=true})}],
 ...Object.fromEntries(['suoni','master','gioco'].map(k=>['imp-home-'+k,['',async p=>{await ck(p,'#audio');await ck(p,`[data-imp=${k}]`);await w(p,400)}]])),
 ...Object.fromEntries(['partita','suoni'].map(k=>['imp-'+k,[demo('scena','&giocatori=4&scelte'),async p=>{await ck(p,'#audio');await ck(p,`[data-imp=${k}]`);await w(p,400)}]])),
 'home-giu':['',async p=>{await giu(p)}],
 'home-salvata':['',async p=>{await creaPg(p);await w(p,1500);await p.evaluate(()=>{__A.mode='home';__A.tab='gioco';__r();document.querySelector('#prologo')?.remove()});await w(p,800)}],
 prologo:['',async p=>{await creaPg(p);await w(p,3500)}],
 lobby1:['',async p=>{await p.evaluate(()=>{document.querySelector('#tn').value='La compagnia del giovedì'});await ck(p,'[data-u=nuova]');await w(p,1500);await ck(p,'[data-u="tab:tavolo"]');await w(p,1000)}],
 lobby4:[demo('scena','&giocatori=4&scelte'),async p=>{await ck(p,'[data-u="tab:tavolo"]');await w(p,1200)}],
 'lobby8':[demo('scena','&giocatori=8&scelte'),async p=>{await ck(p,'[data-u="tab:tavolo"]');await w(p,1200)}],
 crea:['',async p=>{await passo(p,0)}],
 'crea-goliath':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:goliath"]');await w(p,900)}],
 'crea-duergar':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:duergar"]');await w(p,900)}],
 'crea-goblin':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:goblin"]');await w(p,900)}],
 'crea-hobgoblin':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:hobgoblin"]');await w(p,900)}],
 'crea-changeling':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:changeling"]');await w(p,900)}],
 'crea-umano':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:umano"]');await w(p,900)}],
 'crea-ferrato':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:ferrato"]');await w(p,900)}],
 'crea-bugbear':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:bugbear"]');await w(p,900)}],
 'crea-lucertola':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:lucertola"]');await w(p,900)}],
 'crea-coboldo':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:coboldo"]');await w(p,900)}],
 'crea-kenku':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:kenku"]');await w(p,900)}],
 'crea-tabaxi':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:tabaxi"]');await w(p,900)}],
 'crea-aasimar':['',async p=>{await passo(p,0);await ck(p,'[data-u="razza5e:aasimar"]');await w(p,900)}],
 'crea-2':['',async p=>{await passo(p,1)}],
 'crea-3':['',async p=>{await passo(p,3)}],
 'crea-aspetto':['',async p=>{await passo(p,2);await p.waitForFunction(()=>SQ_SPECCHIO3D.pronto(),null,{timeout:60000});await w(p,2500)}],
 'crea-pitture':['',async p=>{await passo(p,2);await p.evaluate(()=>{Object.assign(__A.nuovo,{razza:'orco',genere:'f',classe:'ladro',veste:1,vicino:true,look:{capelli:'ricci',crini:'nero',barba:'nessuna',pelle:1,stoffa:'sangue',segno:'nera',alto:0,largo:1,cappuccio:false}});__r()});await p.waitForFunction(()=>SQ_SPECCHIO3D.pronto(),null,{timeout:60000});await w(p,2500)}],
 'crea-viso':['',async p=>{await passo(p,2);await p.evaluate(()=>{Object.assign(__A.nuovo,{razza:'umano',genere:'m',classe:'guerriero',veste:0,vicino:true,look:{capelli:'corti',crini:'rame',barba:'corta',pelle:2,stoffa:'petrolio',segno:'cicatrice',alto:0,largo:0,cappuccio:true}});__r()});await p.waitForFunction(()=>SQ_SPECCHIO3D.pronto(),null,{timeout:60000});await w(p,2500)}],
 'crea-specchio-goblin':['',async p=>{await passo(p,2);await p.evaluate(()=>{Object.assign(__A.nuovo,{razza:'goblin',genere:'f',classe:'ladro',veste:1,vicino:false,look:{capelli:'coda',crini:'nero',barba:'nessuna',pelle:0,stoffa:'classe',segno:'nessuno',alto:0,largo:0,cappuccio:false}});__r()});await p.waitForTimeout(600);await p.waitForFunction(()=>SQ_SPECCHIO3D.pronto(),null,{timeout:60000});await w(p,2500)}],
 'crea-specchio-hobgoblin':['',async p=>{await passo(p,2);await p.evaluate(()=>{Object.assign(__A.nuovo,{razza:'hobgoblin',genere:'m',classe:'guerriero',veste:0,vicino:true,look:{capelli:'coda',crini:'nero',barba:'nessuna',pelle:0,stoffa:'classe',segno:'nessuno',alto:0,largo:0,cappuccio:false}});__r()});await p.waitForTimeout(600);await p.waitForFunction(()=>SQ_SPECCHIO3D.pronto(),null,{timeout:60000});await w(p,2500)}],
 'crea-specchio-nano':['',async p=>{await passo(p,2);await p.evaluate(()=>{Object.assign(__A.nuovo,{razza:'nano',genere:'m',classe:'guerriero',veste:0,vicino:false,look:{capelli:'corti',crini:'nero',barba:'nessuna',pelle:0,stoffa:'classe',segno:'nessuno',alto:0,largo:0,cappuccio:false}});__r()});await p.waitForTimeout(600);await p.waitForFunction(()=>SQ_SPECCHIO3D.pronto(),null,{timeout:60000});await w(p,2500)}],
 'crea-4':['',async p=>{await passo(p,4)}],
 'crea-5giu':['',async p=>{await passo(p,5);await ck(p,'[data-u="magia5e:scudo"]');await giu(p,'.c5-corpo');await w(p,300)}],
 'crea-5':['',async p=>{await passo(p,5)}],
 'crea-6':['',async p=>{await passo(p,6);await p.fill('#pn','Prova');await w(p,300)}],
 'home-mio':['',async p=>{await passo(p,6);await p.fill('#pn','Prova');await p.evaluate(()=>{const N=__A.nuovo;__A.miei.x=Object.assign(SQ_RULES5E.creaEroe({id:'x',owner:__D,nome:N.nome,razza:N.razza,classe:N.classe}),{v5e:true,genere:N.genere,veste:N.veste});__A.tab='gioco';__r()});await w(p,900)}],
 scena3:[demo('scena'),null], scena8:[demo('scena','&giocatori=8'),null],
 'scena-giu':[demo('scena'),async p=>{await giu(p)}],
 'scena-c02':[demo('scena','&id=c02_sedia'),null],
 'scena-esito':[demo('scena','&segui'),async p=>{await p.evaluate(()=>{const b=document.querySelector('.scelta-fascia,[data-a*=voto]');b.click()});await w(p,6000)}],
 'scena-esito2':[demo('scena','&segui'),async p=>{await p.evaluate(()=>{const b=document.querySelector('.scelta-fascia,[data-a*=voto]');b.click()});await w(p,5000);await p.evaluate(()=>document.querySelector('.ov-avanti')?.click());await w(p,3500)}],
 negozio:[demo('negozio'),null],
 'negozio-ricco':[demo('negozio','&lumite=12450&cap=6&classe=scintilla'),null],
 'negozio-sel':[demo('negozio','&lumite=1180&cap=6'),async p=>{const n=await p.$$('.ng-carta');await n[3].evaluate(e=>e.click());await w(p,500)}],
 'negozio-poz':[demo('negozio','&lumite=1180&cap=6'),async p=>{const n=await p.$$('.ng-tab button');await n[2].evaluate(e=>e.click());await w(p,500);const c=await p.$$('.ng-carta');await c[1]?.evaluate(e=>e.click());await w(p,400)}],
 'negozio-mie':[demo('negozio','&lumite=1180&cap=6'),async p=>{const n=await p.$$('.ng-tab button');await n[n.length-1].evaluate(e=>e.click());await w(p,500);const c=await p.$$('.ng-carta');await c[0]?.evaluate(e=>e.click());await w(p,400)}],
 campo:[demo('negozio','&fuori&lumite=1180&cap=6'),null],
 'campo-1':[demo('negozio','&fuori&lumite=1180&cap=6'),async p=>{await p.evaluate(()=>scrollTo(0,330));await w(p,300)}],
 'campo-2':[demo('negozio','&fuori&lumite=1180&cap=6'),async p=>{await p.evaluate(()=>scrollTo(0,660));await w(p,300)}],
 'campo-giu':[demo('negozio','&fuori&lumite=1180&cap=6'),async p=>{await giu(p);await w(p,300)}],
 citta:[demo('negozio','&fuori&lumite=1180&cap=9'),null],
 'citta-1':[demo('negozio','&fuori&lumite=1180&cap=9'),async p=>{await p.evaluate(()=>scrollTo(0,330));await w(p,300)}],
 'citta-2':[demo('negozio','&fuori&lumite=1180&cap=9'),async p=>{await p.evaluate(()=>scrollTo(0,660));await w(p,300)}],
 'citta-3':[demo('negozio','&fuori&lumite=1180&cap=9'),async p=>{await p.evaluate(()=>scrollTo(0,990));await w(p,300)}],
 'citta-giu':[demo('negozio','&fuori&lumite=1180&cap=9'),async p=>{await giu(p);await w(p,300)}],
 scheda:[demo('negozio','&fuori&lumite=1180&cap=6'),async p=>{await ck(p,'[data-u="tab:scheda"]');await w(p,800)}],
 'scheda-1':[demo('negozio','&fuori&lumite=1180&cap=6&classe=scintilla'),async p=>{await ck(p,'[data-u="tab:scheda"]');await w(p,800);await p.evaluate(()=>{scrollTo(0,300);document.querySelector('.sk4').scrollTop=300});await w(p,300)}],
 'scheda-giu':[demo('negozio','&fuori&lumite=1180&cap=6'),async p=>{await ck(p,'[data-u="tab:scheda"]');await w(p,600);await p.evaluate(()=>{document.querySelectorAll('.sk4 details').forEach(d=>d.open=true);document.querySelector('.sk4').scrollTop=99999;scrollTo(0,99999)});await w(p,400)}],
 albero:[demo('albero'),async p=>{if(!await p.$('.al4'))await p.evaluate(()=>document.querySelector('[data-u^="albero:"]')?.click());await w(p,700)}],
 'albero-armi':[demo('albero','&classe=mago&lumite=1460&livello=9'),async p=>{await p.evaluate(()=>{__A.tab='scheda';__A.albero={pid:'d0',pagina:'armi'};__r()});await w(p,700)}],
 'albero-corpo':[demo('albero','&classe=mago&lumite=1460&livello=9'),async p=>{await p.evaluate(()=>{__A.tab='scheda';__A.albero={pid:'d0',pagina:'corpo'};__r()});await w(p,700)}],
 'albero-mago':[demo('albero','&classe=mago&lumite=1460&livello=9'),async p=>{await p.evaluate(()=>{__A.tab='scheda';__A.albero={pid:'d0',pagina:'albero'};__r()});await w(p,700)}],
 diario:[demo('scena'),async p=>{await ck(p,'[data-u="tab:diario"]');await w(p,700)}],
 'diario-giu':[demo('scena'),async p=>{await ck(p,'[data-u="tab:diario"]');await w(p,700);await giu(p);await w(p,300)}],
 'diario-2':[demo('scena'),async p=>{await ck(p,'[data-u="tab:diario"]');await w(p,500);const b=await p.$$('[data-u^="diario:"]');for(const x of b.slice(1,2))await x.evaluate(e=>e.click());await w(p,500)}],
 epilogo:[demo('scena'),async p=>{await S(p,"(S)=>{S.c.fase='epilogo';S.c.cap=24}")}],
 luogo:[demo('scena','&id=__L'),null], 
 giocoS:[demo('scena','&id=__G0'),null], giocoN:[demo('scena','&id=__G1'),null],
 'giocoS-via':[demo('scena','&segui&id=__G0'),async p=>{await p.evaluate(()=>{[...document.querySelectorAll('button')].find(b=>/pront|comincia/i.test(b.textContent))?.click()});await w(p,4500)}],
 'giocoN-via':[demo('scena','&segui&id=__G1'),async p=>{await p.evaluate(()=>{[...document.querySelectorAll('button')].find(b=>/pront|comincia/i.test(b.textContent))?.click()});await w(p,4500)}],
 'luogo-tocco':[demo('scena','&id=__L'),async p=>{await p.evaluate(()=>{document.querySelector('.lg-punto,[data-punto],.luogo button')?.click()});await w(p,1200)}],
 scontro3:[demo('scontro5e','&strato=2&seed=7&giocatori=3'),async p=>w(p,5000)],
 scontro8:[demo('scontro5e','&strato=2&seed=7&giocatori=8'),async p=>w(p,5000)],
 scontroMio:[demo('scena'),async p=>{await lotta(p);}],
 tutorial:['',async p=>{await ck(p,'[data-u=tutorial]');await w(p,4000)}],
 'on-home':['ONLINE',null],
 'on-conto':['ONLINE',async p=>{await ck(p,'[data-u=conto]');await w(p,600)}],
 'on-codice':['ONLINE',async p=>{await p.evaluate(()=>{document.querySelector('.hv-entra').open=true});await w(p,300)}],
 'on-giu':['ONLINE',async p=>{await p.evaluate(()=>{document.querySelector('.hv-entra').open=true});await giu(p);await w(p,300)}],
 lottaVia:[demo('scena'),async p=>{await lotta(p);await vie(p)}],
 lottaMenu:[demo('scontro5e','&strato=0&seed=7&giocatori=3'),async p=>{await w(p,4000);await ck(p,'.sv4-apri-menu');await w(p,700)}],
 lottaZaino:[demo('scontro5e','&strato=0&seed=7&giocatori=3'),async p=>{await w(p,4000);await ck(p,'.sv4-zaino');await w(p,700)}],
 lottaAltro:[demo('scontro5e','&strato=0&seed=7&giocatori=3'),async p=>{await w(p,4000);await p.evaluate(()=>[...document.querySelectorAll('.sv4-voce')].find(b=>/^\s*Altro/.test(b.textContent)).click());await w(p,700)}],
 lottaTiro:[demo('scontro5e','&strato=0&seed=7&giocatori=3'),async p=>{await w(p,3500);await p.evaluate(()=>[...document.querySelectorAll('.sv4-voce')].find(b=>/Attacca/.test(b.textContent)).click());await w(p,2500)}],
 lottaPoteri:[demo('scontro5e','&strato=0&seed=7&giocatori=5'),async p=>{await w(p,3500);await p.evaluate(()=>{document.querySelector('.sv4-lista').scrollTop=9999});await w(p,500)}],
 campoCap:[demo('negozio','&fuori&lumite=1180&cap=6'),async p=>{await S(p,"(S)=>{S.flash={k:'capitolo',t:Date.now(),tit:'Capitolo 7',sub:'Il debito che cammina da solo',strato:2}}")}],
 versus:['VERSUS',null],
 'versus-stirpe':['VERSUS',async p=>{await p.evaluate(()=>localStorage.clear());await ck(p,'[data-v=stirpe]');await w(p,900)}],
 'versus-tabaxi':['VERSUS',async p=>{await ck(p,'[data-v=stirpe]');await w(p,400);await ck(p,'[data-v="stirpe:tabaxi"]');await w(p,600)}],
};
async function passo(p,n){await ck(p,'[data-u=nuovo_pg]');await p.evaluate(n=>{Object.assign(__A.nuovo,{passo:n,razza:'elfo',genere:'f',classe:'mago',veste:2,scelte:{}});__r()},n);await w(p,900)}
async function vie(p){await p.evaluate(()=>{document.querySelector('#ov').click()});await w(p,1500)}
async function lotta(p){await p.evaluate(()=>{const S=__A.S,C=__C;window.__e=[];const k=Object.keys(C.SCENE).find(k=>C.SCENE[k].scelte?.some(o=>JSON.stringify(o).includes('scontro')));S.c.scena=k;S.c.voti={};S.c.esito=null;const i=C.SCENE[k].scelte.findIndex(o=>JSON.stringify(o).includes('scontro'));for(const id of S.membri)C.applica(S,{type:'voto',pid:id,v:i},{dev:S.pgs[id].owner});C.applica(S,{type:'avanti',pid:'d0'},{dev:__D});__r()});await w(p,7000);}
const AUDIT=()=>{const W=innerWidth,H=innerHeight,out=[];const vis=e=>{if(!e.checkVisibility())return false;for(let x=e;x&&x!==document;x=x.parentElement){const c=getComputedStyle(x);if(c.visibility==='hidden'||c.display==='none'||+c.opacity<.15)return false}return true};
 const clip=(e,r)=>{let a={l:Math.max(0,r.left),t:Math.max(0,r.top),r:Math.min(W,r.right),b:Math.min(H,r.bottom)};for(let x=e;x&&x!==document.body;x=x.parentElement){const c=getComputedStyle(x);if(c.overflow!=='visible'||c.overflowX!=='visible'){const q=x.getBoundingClientRect();a.l=Math.max(a.l,q.left);a.t=Math.max(a.t,q.top);a.r=Math.min(a.r,q.right);a.b=Math.min(a.b,q.bottom)}if(c.position==='fixed')break}return a};
 const L=[];const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=tw.nextNode()){const t=n.textContent.trim();if(!t||/^(SCRIPT|STYLE|OPTION)$/.test(n.parentElement.tagName))continue;if(!vis(n.parentElement))continue;const g=document.createRange();g.selectNodeContents(n);for(const r of g.getClientRects()){if(r.width<3||r.height<3)continue;
   if(r.right>W+2||r.left<-2)out.push(['FUORI',t.slice(0,40),Math.round(r.left)+'..'+Math.round(r.right)]);
   const k=clip(n.parentElement,r);if(k.r-k.l<3||k.b-k.t<4)continue;const h=(k.b-k.t);L.push({e:n.parentElement,t:t.slice(0,40),l:k.l,r:k.r,y:k.t+h*.2,b:k.b-h*.2})}}
 document.querySelectorAll('input,textarea').forEach(e=>{if(vis(e)){const k=clip(e,e.getBoundingClientRect());if(k.r-k.l>3&&k.b-k.t>4)L.push({e,t:'['+(e.placeholder||e.id)+']',l:k.l,r:k.r,y:k.t,b:k.b})}});
 const visto=new Set();for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.e===b.e||a.e.contains(b.e)&&a.e.tagName!=='BODY'&&0)continue;const ox=Math.min(a.r,b.r)-Math.max(a.l,b.l),oy=Math.min(a.b,b.b)-Math.max(a.y,b.y);if(ox>3&&oy>2){
   const x=(Math.min(a.r,b.r)+Math.max(a.l,b.l))/2,y=(Math.min(a.b,b.b)+Math.max(a.y,b.y))/2;const st=document.elementsFromPoint(x,y);let cop=false;for(const e of st){if(e===a.e||e===b.e||e.contains(a.e)&&e.contains(b.e))break;const c=getComputedStyle(e).backgroundColor.match(/[\d.]+/g)||[];if((c.length===3||+c[3]>.9)&&(e.contains(a.e)!==e.contains(b.e))){cop=true;break}}
   const k=a.t+'|'+b.t;if(!visto.has(k)){visto.add(k);out.push([cop?'coperto':'SOPRA',a.t,b.t,Math.round(x)+','+Math.round(y)])}}}
 /* pulsanti coperti al centro da altro */
 document.querySelectorAll('button,a[href],summary,input').forEach(e=>{if(!vis(e))return;const k=clip(e,e.getBoundingClientRect());if(k.r-k.l<8||k.b-k.t<8)return;const pt=[[.5,.5],[.12,.5],[.88,.5]].map(([f,g])=>document.elementFromPoint(k.l+(k.r-k.l)*f,k.t+(k.b-k.t)*g));const m=pt.filter(q=>q&&!e.contains(q)&&!q.contains(e));if(m.length)out.push(['TASTO',(e.innerText||e.id||e.placeholder||e.getAttribute('aria-label')||'').trim().slice(0,30),'coperto '+m.length+'/3 da '+m[0].tagName+'.'+String(m[0].className?.baseVal??m[0].className).slice(0,30)+'#'+m[0].id])});
 return out};
/* DITO=1: zone che rispondono al tocco più strette di 48 punti, misurate dove il tocco arriva davvero (contano anche le aree allargate). Salta quello tagliato dal bordo o dallo scorrimento. */
const DITO=()=>{const out=[],W=innerWidth,H=innerHeight;for(const e of document.querySelectorAll('button,a[href],summary,select,input,textarea,label[for],[role=button],[data-u],[data-a]')){if(!e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})||e.disabled||e.type==='hidden')continue;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(r.width<4||r.height<4||r.top<0||r.left<0||r.right>W||r.bottom>H)continue;
  const mio=(a,b)=>{const q=document.elementFromPoint(a,b);return q&&(q===e||e.contains(q)||e.closest('label')&&e.closest('label').contains(q)||(e.id&&q.closest(`label[for="${CSS.escape(e.id)}"]`)))};if(!mio(x,y))continue;
  const corsa=(dx,dy)=>{let n=0;while(n<60&&mio(x+dx*(n+1),y+dy*(n+1)))n++;return n};const w=corsa(1,0)+corsa(-1,0)+1,h=corsa(0,1)+corsa(0,-1)+1;if(w<47||h<47)out.push(['DITO',e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+[...e.classList].map(c=>'.'+c).join(''),(e.innerText||e.getAttribute('aria-label')||e.placeholder||'').trim().replace(/\s+/g,' ').slice(0,24),w+'x'+h])}return out};
(async()=>{await new Promise(r=>srv.listen(0,r));const U=`http://localhost:${srv.address().port}/index.html?locale&campagna=v2&`;
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const coda=[];for(const m of misure)for(const k in ST)if(!filtro||filtro.test(k))coda.push([m,k]);
 const ids=await (async()=>{const p=await b.newPage();await p.goto(U);const r=await p.evaluate(()=>{const C=__C.SCENE;return{L:Object.keys(C).find(k=>C[k].luogo),G:Object.keys(C).filter(k=>C[k].gioco)}});await p.close();return r})();
 const res={};
 await Promise.all([0,1,2,3].map(async()=>{for(let q;q=coda.shift();){const [m,k]=q,[W,H,sx,giuI]=MIS[m];const pc=m==='pc';
  const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,isMobile:!pc,hasTouch:!pc,serviceWorkers:'block',reducedMotion:'reduce'});const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));
  if(sx){const s=await c.newCDPSession(p);await s.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:sx,right:sx,bottom:giuI,top:0}}).catch(e=>console.log(e.message))}
  let u=ST[k][0].replace('__L',ids.L).replace('__G0',ids.G[0]).replace('__G1',ids.G[1]);
  try{await p.goto(u==='ONLINE'?U.replace('locale&',''):u==='VERSUS'?U.replace(/index.*/,'versus.html?locale'):U+u);await w(p,1800);if(ST[k][0])await p.evaluate(()=>{document.querySelector('[data-u=prologo_via]')?.click()});await w(p,300);if(ST[k][1])await ST[k][1](p)}catch(e){err.push('PASSO '+e.message.slice(0,150))}
  const a=await p.evaluate(process.env.DITO?DITO:AUDIT).catch(e=>[['ERR',e.message]]);await p.screenshot({path:`/tmp/schermate/${m}_${k}.jpg`,type:'jpeg',quality:80,timeout:60000}).catch(e=>err.push('foto'));
  console.log(`## ${m} ${k}`+(err.length?' ERR '+err.join('|'):'')+'\n'+a.filter(x=>x[0]!=='coperto').slice(0,process.env.DITO?80:25).map(x=>'  '+x.join(' | ')).join('\n'));await c.close()}}));
 await b.close();srv.close()})();
