const {chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 try{
 for(const id of ['infuso','vena','famiglio','evoca'])for(const [width,height] of [[844,390],[1440,900]]){
 const p=await b.newPage({viewport:{width,height},reducedMotion:"reduce"})
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href+'?locale&ui=aaa&campagna=v2',{waitUntil:'domcontentloaded'})
 await p.evaluate(()=>{
 const s=SQ_C.nuova('Indagine')
 const pg=SQ_RULES5E.creaPg({id:'p0',nome:'Pip',classe:'ladro',razza:'halfling',stats:{FOR:12,DES:14,COS:12,INT:12,SAG:12,CAR:12},armi:['pugnale'],competenze:[]})
 Object.assign(pg,{v5e:true,owner:JSON.parse(localStorage.v2_sq_dev||localStorage.sq_dev),background:'archivista',zaino:[],genere:'m',gilda:'cavatore',stato:'ok',lumite:0})
 s.pgs.p0=pg;s.membri=['p0'];s.fase='citta';pg.scaglie=1;pg.hp=1;pg.san=20;pg.sanMax=50
 Object.assign(s.c,{cap:1,scena:null,fase:'citta',segni:{c01_uomo_senza_ombra:1},esito:{ok:true,da:'c01_scale',scelta:'Chiedete come si chiama',testo:'Una crepa si allunga.',vai:'c01_cantine'}})
 s.c.esito=null;localStorage.sq_miei=localStorage.v2_sq_miei=JSON.stringify(s.pgs);localStorage.sq_lobby=localStorage.v2_sq_lobby=JSON.stringify(s)
 localStorage.v2_sq_hostcode=JSON.stringify('TEST')
 })
 await p.goto(p.url()+'&t=TEST',{waitUntil:'domcontentloaded'})
 try{
 const btt=p.locator('[data-u="notte:p0:'+id+'"]')
await btt.waitFor({state:'attached'})
await btt.evaluate(e=>{const d=e.closest('details');if(d)d.open=true})
await btt.scrollIntoViewIfNeeded()
const box=await btt.boundingBox()
if(!box||box.height<48||box.width<48||box.x<0||box.x+box.width>width)throw Error('Misura o margini '+JSON.stringify(box))
await btt.click()
await p.getByText(/Questa notte:/i).first().waitFor()
await p.waitForFunction(()=>JSON.parse(localStorage.v2_sq_lobby).pgs.p0.scaglie===0)
const pg=await p.evaluate(()=>JSON.parse(localStorage.v2_sq_lobby).pgs.p0)
if(pg.scaglie!==0||!(id==='infuso'?pg.hp===5&&pg.san===22:id==='vena'?pg.venaDoppia:pg[id]))throw Error('Effetto non salvato '+id)
await p.reload({waitUntil:'domcontentloaded'})
await p.getByText(/Questa notte:/i).first().waitFor()
const dopo=await p.evaluate(()=>JSON.parse(localStorage.v2_sq_lobby).pgs.p0)
if(dopo.scaglie!==0||dopo[id]!==pg[id]||dopo.venaDoppia!==pg.venaDoppia||dopo.hp!==pg.hp||dopo.san!==pg.san)throw Error('Effetto perso '+id)
await p.click('[data-u="tab:diario"]')
const codice=p.locator('details[data-k="codice"]')
await codice.locator('summary').waitFor()
if(!await codice.evaluate(el=>el.open))await codice.locator('summary').click()
if(id==='famiglio')await p.getByText(/Il gatto di nebbia ti segue/).waitFor()
const titolo={famiglio:'Impronte nella nebbia',evoca:'La terza risposta'}[id]
if(titolo)await codice.getByText(titolo,{exact:true}).waitFor()
console.log(width,height,id,'OK')
await p.close()
}catch(e){console.log(e.message.slice(0,320), (await p.locator('body').innerText()).slice(-400));process.exitCode=1}
}
}finally{await b.close()}
})()
