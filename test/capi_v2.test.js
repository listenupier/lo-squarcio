/* I capi si annunciano (js/content/capi_v2.js). */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
globalThis.SQ_DATA=require('../js/data.js');
const V2=require('../js/content/campagna_v2.js'),NV=require('../js/dnd5e/nemici-v2.js'),K=require('../js/content/capi_v2.js');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/content/vault_v2_storia.js'),'utf8'),ctx);
const A=V2.adatta(ctx.SQ_VAULT_V2,NV),di=id=>A.scene.find(s=>s.id===id);
const nome=id=>NV.scheda(id).nome,capo=id=>['capo','boss'].includes(NV.scheda(id).ruolo);
const lotte=[];for(const s of A.scene)for(const o of s.scelte)for(const e of[o.ok,o.ko])for(const n of(e&&e.scontro)||[])if(capo(n))lotte.push({s,o,e,n});
test('tutti e dodici i capi, più i due finali, si affrontano almeno in una scena',()=>{
 const visti=new Set(lotte.map(l=>l.n));for(const n of NV.NEMICI?Object.values(NV.NEMICI):NV.ELENCO)if(capo(n.id))assert.ok(visti.has(n.id),n.id);
 assert.ok(visti.has('yhuun'));
});
test('ogni capo è nominato prima di arrivare, e di nuovo quando arriva',()=>{
 for(const {s,o,e,n} of lotte){if(!K.CAPI[n])continue;assert.ok(e.testo.includes(nome(n)),s.id+': '+o.t);
  const x=K.CAPI[n];assert.ok(x.indizio.includes(nome(n)));assert.ok(di(x.scena).seguiti.some(q=>q.testo===x.indizio&&!q.req))}
});
test('l\'indizio sta sempre almeno due scene prima, su qualunque strada',()=>{
 /* distanza minima dalla scena dell'indizio a quella dello scontro */
 const vicini=s=>{const v=[];for(const o of s.scelte)for(const e of[o.ok,o.ko])if(e){if(e.vai==='fine_capitolo'){const i=A.capitoli.findIndex(c=>c.id===s.cap);if(A.capitoli[i+1])v.push(A.capitoli[i+1].apertura)}else if(di(e.vai))v.push(e.vai)}return v};
 for(const n in K.CAPI){let f=[K.CAPI[n].scena],d={[f[0]]:0};while(f.length){const id=f.shift();for(const w of vicini(di(id)))if(!(w in d)){d[w]=d[id]+1;f.push(w)}}
  for(const l of lotte.filter(l=>l.n===n))assert.ok(d[l.s.id]>=2,n+' in '+l.s.id+': '+d[l.s.id])}
});
test('tono: niente parole vietate, frasi corte',()=>{
 for(const n in K.CAPI)for(const t of[K.CAPI[n].indizio,K.CAPI[n].arrivo]){assert.ok(!/\b(orlo|taglio|squarcio|oscur\w+|antic\w+|terribil\w+|sinistr\w+|misterios\w+)\b/i.test(t),n);assert.ok(!/[—→]/.test(t));assert.ok(t.split(/\s+/).length<=48,n+' '+t.split(/\s+/).length)}
});
