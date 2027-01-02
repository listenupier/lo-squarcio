const {chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 try{
 for(const id of ['falena','rospo','brina','baluardo','fascia','cera','razione','grani','morso'])for(const [width,height] of [[844,390],[1440,900]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width===844,reducedMotion:"reduce"})
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href+'?locale&ui=aaa&campagna=v2',{waitUntil:'domcontentloaded'})
 await p.evaluate(()=>{
 const s=SQ_C.nuova('Indagine')
 const pg=SQ_RULES5E.creaPg({id:'p0',nome:'Pip',classe:'ladro',razza:'halfling',stats:{FOR:12,DES:14,COS:12,INT:12,SAG:12,CAR:12},armi:['pugnale'],competenze:[]})
 Object.assign(pg,{v5e:true,owner:JSON.parse(localStorage.v2_sq_dev||localStorage.sq_dev),background:'archivista',zaino:[],genere:'m',gilda:'cavatore',stato:'ok',lumite:30})
 s.pgs.p0=pg;s.membri=['p0'];s.fase='citta';pg.scaglie=1;pg.hp=1;pg.san=20;pg.sanMax=50
 Object.assign(s.c,{cap:4,scena:null,fase:'citta',segni:{c01_uomo_senza_ombra:1},esito:{ok:true,da:'c01_scale',scelta:'Chiedete come si chiama',testo:'Una crepa si allunga.',vai:'c01_cantine'}})
 s.bestiario={moroth:{n:2,b:1,d:['fuoco']}};
 s.c.esito=null;localStorage.sq_miei=localStorage.v2_sq_miei=JSON.stringify(s.pgs);localStorage.sq_lobby=localStorage.v2_sq_lobby=JSON.stringify(s)
 localStorage.v2_sq_hostcode=JSON.stringify('TEST')
 })
 await p.goto(p.url()+'&t=TEST',{waitUntil:'domcontentloaded'})
 try{
 if(id==='morso')await p.locator('details[data-k="riti"] summary').click()
 const btt=id==='morso'?p.getByText(/Sazia la fame/):p.locator('[data-u="notte:p0:'+id+'"]')
await btt.waitFor()
await btt.scrollIntoViewIfNeeded()
const box=await btt.boundingBox()
if(!box||box.height<48||box.width<48||box.x<0||box.x+box.width>width)throw Error('Misura o margini '+JSON.stringify(box))
if(width===844)await btt.tap();else await btt.click()
await p.getByText(/Questa notte:/i).first().waitFor()
await p.waitForFunction(()=>JSON.parse(localStorage.v2_sq_lobby).c.notte?.fatte?.p0)
const pg=await p.evaluate(()=>JSON.parse(localStorage.v2_sq_lobby).pgs.p0)
const scorte={fascia:['impacco_scolo',3],cera:['sigillo_cera',8],razione:['razione_minatori',10],grani:['rosario_sale',15]}
const verifica=x=>x.scaglie===(id==='morso'?1:0)&&(scorte[id]?x.zaino.includes(scorte[id][0])&&x.lumite===30-scorte[id][1]:id==='morso'?x.debitoFondo===12&&x.hp===6&&x.san===18:x.famiglio===id||x.evoca&&x.formaEco===id)
if(!verifica(pg))throw Error('Effetto '+id)
await p.reload({waitUntil:'domcontentloaded'})
await p.getByText(/Questa notte:/i).first().waitFor()
const dopo=await p.evaluate(()=>JSON.parse(localStorage.v2_sq_lobby).pgs.p0)
if(!verifica(dopo))throw Error('Ripresa '+id)
await p.click('[data-u="tab:diario"]')
if(pg.famiglio)await p.getByText(id==='falena'?/Falena del velo/:/Rospo di salina/).first().waitFor()
await p.click('[data-u="diario:creature"]')
await p.getByText(/Danni provati · fuoco/).first().waitFor()
console.log(width,height,id,box.width,box.height,'OK')
await p.close()
}catch(e){console.error(width,id,e.message.slice(0,480));throw e}
}
}finally{await b.close()}
})()
