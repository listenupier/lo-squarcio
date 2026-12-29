/* Peso degli scontri 3D: memoria video, scaricamento e memoria che resta a scontro chiuso, otto eroi, finto telefono.
   Uso: node scripts/peso-scontro.js <nome foto> <quanti scontri> <strati, da 0: 0,1,2>   (CHI=1 dice da dove viene ogni immagine; LUOGO=c01_haldrim pesa un luogo a stanze; foto in /tmp/peso) */
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const R=process.env.REPO||path.join(__dirname,'..'),T={js:'text/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml',json:'application/json',webp:'image/webp',png:'image/png',woff2:'font/woff2'};
const O=process.argv[2]||'a',GIRI=+process.argv[3]||3,STR=(process.argv[4]||'0').split(',').map(Number);let rete={};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0],f=path.normalize(path.join(R,decodeURIComponent(u)));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}
 const k=u.split('/').slice(1,3).join('/');rete[k]=(rete[k]||0)+b.length;
 if(f.endsWith('js/ui.js'))b=b.toString().replace('/* ---------- avvio ---------- */','window.__A=APP;window.__r=render;');
 r.writeHead(200,{'content-type':T[path.extname(f).slice(1)]||'application/octet-stream','cache-control':'max-age=600'});r.end(b)})});
function conta(){const P=WebGL2RenderingContext.prototype,G=window.__gl={tex:new Map(),buf:new Map(),rb:new Map(),tri:0,dis:0,max:0};let bt={},bb={},brb=null,att=0;
 const ge=P.getExtension;P.getExtension=function(n){const e=ge.call(this,n);if(n==='WEBGL_lose_context'&&e&&!e.__w){const l=e.loseContext.bind(e);e.loseContext=()=>{for(const m of [G.tex,G.buf,G.rb])for(const x of [...m.keys()])m.delete(x);return l()};e.__w=1}return e};
 const w=(n,f)=>{const o=P[n];P[n]=function(...a){const r=o.apply(this,a);try{f.call(this,a,r)}catch(e){}return r}};
 const BPP={[0x8058]:4,[0x8C43]:4,[0x881A]:8,[0x8814]:16,[0x8229]:1,[0x822B]:2,[0x8CAC]:4,[0x81A6]:4,[0x81A5]:2,[0x8C3A]:4,[0x88F0]:4,[0x8D94]:1,1908:4,6408:4,6407:3};
 w('activeTexture',a=>{att=a[0]});w('bindTexture',a=>{bt[att+'|'+a[0]]=a[1]});w('bindBuffer',a=>{bb[a[0]]=a[1]});w('bindRenderbuffer',a=>{brb=a[1]});
 const T2=t=>t>=0x8515&&t<=0x851A?0x8513:t,set=(t,lev,b,d)=>{const x=bt[att+'|'+T2(t)];if(!x)return;let e=G.tex.get(x);if(!e)G.tex.set(x,e={l:{},mip:false});e.l[t+'/'+lev]=b;if(!lev)e.d=d};
 w('texImage2D',a=>{let W,H;if(a.length>=9){W=a[3];H=a[4]}else{const s=a[5];W=s.videoWidth||s.naturalWidth||s.width;H=s.naturalHeight||s.height}set(a[0],a[1],W*H*(BPP[a[2]]||4),W+'x'+H)});
 w('texStorage2D',a=>{let b=0,W=a[3],H=a[4];for(let i=0;i<a[1];i++){b+=W*H*(BPP[a[2]]||4);W=Math.max(1,W>>1);H=Math.max(1,H>>1)}const c=a[0]===0x8513?6:1;set(a[0],0,b*c,a[3]+'x'+a[4]+(a[1]>1?' mip':'')+' f'+a[2].toString(16))});
 w('texSubImage2D',a=>{const s=a[a.length-1],e=G.tex.get(bt[att+'|'+a[0]]);if(e&&!e.chi&&s)e.chi=s.src?s.src.replace(/.*\/art\//,'').slice(0,60):(s.tagName||s.constructor.name)+' '+(Error().stack.split('\n').filter(x=>!/three|peso|texSub|P\.<comp/.test(x)).slice(1,4).map(x=>x.trim().replace(/https?:\/\/[^/]*\//,'').slice(3,60)).join('<'))});
 w('generateMipmap',a=>{const e=G.tex.get(bt[att+'|'+a[0]]);if(e&&Object.keys(e.l).length&&!/mip/.test(e.d))e.mip=true});
 w('deleteTexture',a=>G.tex.delete(a[0]));w('deleteBuffer',a=>G.buf.delete(a[0]));w('deleteRenderbuffer',a=>G.rb.delete(a[0]));
 w('bufferData',a=>{G.buf.set(bb[a[0]],typeof a[1]==='number'?a[1]:a[1].byteLength)});
 w('renderbufferStorageMultisample',a=>G.rb.set(brb,a[3]*a[4]*a[1]*(BPP[a[2]]||4)));w('renderbufferStorage',a=>G.rb.set(brb,a[2]*a[3]*(BPP[a[1]]||4)));
 w('drawElements',a=>{G.tri+=a[1]/3;G.dis++});w('drawArrays',a=>{G.tri+=a[2]/3;G.dis++});w('drawElementsInstanced',a=>{G.tri+=a[1]/3*a[4];G.dis++});
 window.__conto=()=>{let t=0,k={};for(const e of G.tex.values()){let b=Object.values(e.l).reduce((a,c)=>a+c,0);if(e.mip)b*=1.333;t+=b;const n=(e.d||'?')+' '+(window.__chi?(e.chi||''):'');k[n]=k[n]||[0,0];k[n][0]++;k[n][1]+=b/1048576}
  const M=m=>+([...m.values()].reduce((a,b)=>a+b,0)/1048576).toFixed(1);return {texMB:+(t/1048576).toFixed(1),nTex:G.tex.size,bufMB:M(G.buf),nBuf:G.buf.size,rbMB:M(G.rb),che:Object.entries(k).sort((a,b)=>b[1][1]-a[1][1]).slice(0,window.__chi?60:14).map(([n,v])=>v[0]+'×'+n+'='+v[1].toFixed(1)).join(window.__chi?'\n':'; ')}}}
const EROI=[['umano','guerriero','m','armatura_piastre'],['tabaxi','ranger','f'],['kenku','ladro','m'],['goliath','barbaro','m'],['elfo','mago','f'],['goblin','stregone','m'],['duergar','paladino','f','armatura_piastre'],['dragonide','chierico','m']];
(async()=>{await new Promise(k=>srv.listen(0,k));fs.mkdirSync('/tmp/peso',{recursive:true});const U='http://localhost:'+srv.address().port+'/index.html?campagna=v2&locale&demo=negozio&giocatori=2&lumite=900&cap=1'+(process.env.Q||'');
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:+process.env.DPR||3,hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(60000);p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(conta);await p.addInitScript('window.__chi='+(process.env.CHI?1:0));
 /* il finto telefono è lento: si finge veloce per non perdere il 3D */
 await p.route(/board3d\.js/,async r=>{const s=await r.fetch();r.fulfill({response:s,body:(await s.text()).replace('mediana <= LENTO_MS','true')})});
 await p.goto(U);await p.waitForTimeout(2500);rete={};
 for(let g=0;g<GIRI;g++){const st=STR[g%STR.length];
  await p.evaluate(([E,st,g,LUOGO])=>{const S=__A.S,own=S.__own||(S.__own=Object.values(S.pgs)[0].owner);if(!g){S.pgs={};__A.miei={};E.forEach(([razza,classe,ge,arm],i)=>{const q=SQ_RULES5E.creaEroe({id:'d'+i,owner:own,nome:'E'+i,razza,classe});Object.assign(q,{v5e:true,genere:ge,livello:5,gilda:'cavatore',zaino:[],creato:true});if(arm)q.armatura=arm;q.hpMax=q.hp=SQ_RULES5E.hpMax(q);S.pgs[q.id]=q;__A.miei[q.id]=q});S.membri=Object.keys(S.pgs)}
   S.c.fase='gioco';S.c.scena=null;S.strato=st;const N={0:['harkul','sodd','veyrn'],1:['marchak','ombrell','sivane'],2:['isvar','pellun','sarvik']}[st]||['harkul','sodd'];S.combat5e=SQ_LIVE5E.avvia(S,N.map(x=>[x]),'scena',{seed:5,...(LUOGO?{variante:{tipo:'esplora',luogo:LUOGO}}:{})});__A.inNegozio=false;__A.tab='gioco';__r()},[EROI,st,g,process.env.LUOGO||'']);
  await p.waitForTimeout(+process.env.ATT||30000);await p.evaluate(()=>{document.querySelector('#ov.on')?.click();const v=[...document.querySelectorAll('button')].find(e=>/Basta consigli/.test(e.innerText));v&&v.click()});await p.waitForTimeout(6000);
  await p.evaluate(()=>{__gl.tri=0;__gl.dis=0});console.log('scontro',g+1,'strato',st+1,JSON.stringify(await p.evaluate(()=>__conto()),null,1));
  console.log(' rete KB',Object.entries(rete).filter(x=>x[1]>50000).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/1024|0)).join(', '));rete={};
  await p.screenshot({path:'/tmp/peso/'+O+g+'.png'});
  await p.evaluate(()=>{const S=__A.S;S.combat5e=null;S.c.fase='citta';__r()});await p.waitForTimeout(2500);const d=await p.evaluate(()=>__conto());const H=await c.newCDPSession(p);await H.send('HeapProfiler.collectGarbage');await H.send('HeapProfiler.collectGarbage');const h=await H.send('Runtime.getHeapUsage');await H.detach();console.log(' a scontro chiuso: codice',(h.usedSize/1048576).toFixed(1),'dati',((h.backingStorageSize||0)/1048576).toFixed(1),'nodi',await p.evaluate(()=>document.querySelectorAll('*').length),'tex',d.texMB,'buf',d.bufMB,'rb',d.rbMB,'n',d.nTex)}
 await b.close();srv.close()})();
