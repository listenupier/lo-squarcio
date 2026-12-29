/* Prova completa dell'account, con Firebase finto (emulatori) e PeerJS vero su questa macchina.
   Si lancia con scripts/prova-conto.sh. Uso diretto: node scripts/prova-conto.js <cartella della demo> <config.json> [cartella foto] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const creaPg = require('./crea-personaggio.js');
const [, , DIR, CONF, FOTO] = process.argv, PORTA = 8093, PEER = 9093, U = `http://localhost:${PORTA}/`;
const MIME = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', json: 'application/json', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const server = http.createServer((q, a) => { let p = path.join(DIR, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': MIME[p.split('.').pop()] || 'application/octet-stream' }); a.end(e ? '' : b); }); });
let ko = 0; const errori = [];
const dici = (t, ok, x = '') => { if (!ok) ko++; console.log((ok ? 'ok  ' : 'KO  ') + t + (x ? ' (' + x + ')' : '')); };
const GIORNO = 864e5;

(async () => {
  await new Promise((r) => server.listen(PORTA, r));
  require('peer').PeerServer({ port: PEER, host: '127.0.0.1', path: '/' });
  const b = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  // un telefono nuovo; `dopo` sposta avanti il suo orologio
  async function telefono(nome, dopo = 0, contesto) {
    const c = contesto || await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block', locale: 'it-IT' });
    const p = await c.newPage();
    p.on('pageerror', (e) => errori.push(nome + ': ' + e.message));
    await p.route('**/lib/peerjs.min.js**', async (r) => { const x = await r.fetch(); r.fulfill({ response: x, body: await x.text() + `;(()=>{const P=window.Peer;window.Peer=class extends P{constructor(a,b){if(typeof a==='object'){b=a;a=undefined}super(a,{...(b||{}),host:'127.0.0.1',port:${PEER},path:'/',secure:false,config:{iceServers:[]}})}}})();` }); });
    await p.route('**/js/campagna.js**', async (r) => { const x = await r.fetch(); r.fulfill({ response: x, body: await x.text() + ';(()=>{const C=window.SQ_C,a=C.applica;C.applica=(S,...z)=>{window.__S=S;return a(S,...z)}})();' }); });
    await p.addInitScript(({ conf, dopo }) => {
      window.SQ_FIREBASE = conf; window.SQ_FIREBASE_PROVA = { host: '127.0.0.1', auth: 9099, firestore: 8085, pausa: 1500 };
      if (dopo) { const D = Date, n = D.now.bind(D); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(n() + dopo); } static now() { return n() + dopo; } }; }
    }, { conf: JSON.parse(fs.readFileSync(CONF, 'utf8')), dopo });
    await p.goto(U); await p.waitForSelector('.hv, .home-l', { state: 'attached' }); p.c = c;
    return p;
  }
  const attendi = (p, f, a, ms = 15000) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false);
  const foto = (p, n) => (FOTO ? p.screenshot({ path: path.join(FOTO, n + '.png') }) : null);
  const tocca = (p, s) => p.evaluate((q) => document.querySelector(q).click(), s);
  const mem = (p, k) => p.evaluate((x) => { for (let i = 0; i < localStorage.length; i++) { const n = localStorage.key(i); if (n.endsWith(x)) return JSON.parse(localStorage[n]); } return null; }, k);
  async function accedi(p, mail, nuovo) {
    await p.waitForSelector('[data-u="conto"]', { state: 'attached' }); await tocca(p, '[data-u="conto"]'); await p.waitForSelector('dialog.ct');
    await p.fill('#ct-mail', mail); await p.fill('#ct-pw', 'segreta1'); await p.click(`[data-c="${nuovo ? 'registra' : 'email'}"]`);
    return attendi(p, () => !document.querySelector('dialog.ct') && [...document.querySelectorAll('[data-u="conto"]')].some((x) => x.textContent === 'Il tuo account'));
  }
  const sulCloud = (p) => attendi(p, () => { const S = window.__S; return S && S.nube === true; });
  const tavolo = (p) => attendi(p, () => /Tavolo [A-Z0-9]{4}/.test(document.querySelector('#stato').textContent));
  const collegato = (p) => attendi(p, () => /Collegato al tavolo/.test(document.querySelector('#stato').textContent));
  // un ospite: prima entra al tavolo, poi crea il suo personaggio e si siede
  const siediti = async (p, codice, nome) => {
    if (codice) { await p.evaluate((c) => { document.querySelector('#jc').value = c; document.querySelector('[data-u="entra"]').click(); }, codice); await collegato(p); }
    else { await tocca(p, '[data-u="nuova"]'); await tavolo(p); } // senza codice: apre lui la lobby
    if (!await p.$('[data-u="nuovo_pg"], [data-u="passo5e:6"]')) await p.evaluate(() => document.querySelector('[data-u="tab:scheda"]').click());
    await p.waitForSelector('[data-u="nuovo_pg"], [data-u="passo5e:6"]', { state: 'attached' });
    await p.evaluate((nome) => { document.querySelector('[data-u="nuovo_pg"]')?.click(); document.querySelector('[data-u="passo5e:6"]').click(); document.querySelector('#pn').value = nome; document.querySelector('[data-u="crea"]').click(); }, nome);
  };
  const S = (p) => p.evaluate(() => { const s = window.__S; return s && { nome: s.nome, cap: s.c.cap, rev: s.rev, id: s.idPartita, eroi: s.membri.map((i) => s.pgs[i].nome), san: s.membri.map((i) => s.pgs[i].san), owner: s.membri.map((i) => s.pgs[i].owner) }; });

  /* prima sera: Pietro ospita, Luca si siede */
  const pietro = await telefono('pietro'); await foto(pietro, '1-home');
  await tocca(pietro, '[data-u="conto"]'); await pietro.waitForSelector('dialog.ct'); await foto(pietro, '2-accedi');
  await pietro.fill('#ct-mail', 'pietro@prova.it'); await pietro.fill('#ct-pw', 'sbagliata'); await pietro.click('[data-c="email"]');
  dici('password sbagliata: lo dice in italiano', await attendi(pietro, () => /sbagliata/.test(document.querySelector('.ct-msg').textContent)));
  await pietro.click('[data-c="chiudi"]');
  dici('Pietro crea l\'account', await accedi(pietro, 'pietro@prova.it', true));
  await siediti(pietro, null, 'Borin'); dici('Pietro apre il tavolo', await tavolo(pietro));
  const codice = await mem(pietro, 'sq_hostcode');
  const luca = await telefono('luca'); await accedi(luca, 'luca@prova.it', true);
  await siediti(luca, codice, 'Lyra');
  dici('Luca entra al tavolo', await collegato(luca));
  await luca.waitForSelector('[data-u^="unisci:"]', { state: 'attached', timeout: 15000 }).then(() => tocca(luca, '[data-u^="unisci:"]'), () => {});
  dici('due eroi al tavolo', await attendi(pietro, () => window.__S.membri.length === 2));
  dici('la partita è nell\'account', await sulCloud(pietro), JSON.stringify(await S(pietro)));
  await luca.waitForTimeout(4000); // l'ospite si siede anche nell'account
  const prima = await S(pietro);
  await pietro.c.close(); await luca.c.close();

  /* due settimane dopo, telefoni nuovi e vuoti: Pietro non c'è, riapre Luca */
  const luca2 = await telefono('luca2', 14 * GIORNO);
  dici('Luca entra da un telefono nuovo', await accedi(luca2, 'luca@prova.it'));
  dici('vede la partita e il suo eroe', await attendi(luca2, () => /Giochi Lyra con Borin/.test(document.querySelector('.pt')?.textContent || '')), await luca2.evaluate(() => document.querySelector('.pt')?.innerText.replace(/\n/g, ' ')));
  await foto(luca2, '3-le-tue-partite');
  await tocca(luca2, '[data-u^="partita:"]');
  dici('Luca riapre il tavolo senza Pietro', await tavolo(luca2));
  await luca2.waitForTimeout(3000); const mezzo = await S(luca2);
  dici('stesso capitolo, stessi eroi, Eco di tutti intatta', JSON.stringify([mezzo.cap, mezzo.eroi, mezzo.san, mezzo.id]) === JSON.stringify([prima.cap, prima.eroi, prima.san, prima.id]), JSON.stringify(mezzo));
  dici('Lyra è sua', mezzo.owner[1] === await mem(luca2, 'sq_dev'));
  await foto(luca2, '4-riaperta');
  // si gioca: un capitolo avanti, e Luca posa il gettone
  await tocca(luca2, '[data-u="tab:tavolo"]'); await luca2.waitForSelector(`#app [data-a*='"pronto"']`, { state: 'attached' });
  await luca2.evaluate(() => { const s = window.__S; s.c.cap = 3; s.nube = false; document.querySelector(`#app [data-a*='"pronto"']`).click(); });
  dici('quello che ha giocato è nell\'account', await sulCloud(luca2)); const dopo = await S(luca2);

  /* Pietro torna mentre Luca ha ancora il tavolo aperto, poi quando è chiuso */
  const pietro2 = await telefono('pietro2', 14 * GIORNO); await accedi(pietro2, 'pietro@prova.it');
  dici('Pietro vede una copia sola, al capitolo 4', await attendi(pietro2, () => document.querySelectorAll('.pt-riga').length === 1 && /Capitolo 4/.test(document.querySelector('.pt').textContent)), await pietro2.evaluate(() => document.querySelector('.pt')?.innerText.replace(/\n/g, ' ')));
  await tocca(pietro2, '[data-u^="partita:"]');
  dici('il tavolo è aperto da Luca: Pietro si siede lì', await collegato(pietro2));
  await pietro2.c.close(); await luca2.c.close();
  const pietro3 = await telefono('pietro3', 15 * GIORNO); await accedi(pietro3, 'pietro@prova.it'); await attendi(pietro3, () => document.querySelector('.pt-riga'));
  await tocca(pietro3, '[data-u^="partita:"]'); dici('Luca non c\'è: Pietro riapre lui', await tavolo(pietro3)); await pietro3.waitForTimeout(2500);
  const fine = await S(pietro3); dici('riparte da dove è arrivato Luca', fine.cap === 3 && fine.rev >= dopo.rev && fine.id === prima.id, JSON.stringify(fine));

  /* telefono di Pietro con la copia vecchia ancora in memoria, che si riapre da sola */
  await pietro3.evaluate(() => { for (const k of Object.keys(localStorage)) if (/sq_lobby$|sq_partita_/.test(k)) { const x = JSON.parse(localStorage[k]); x.c.cap = 0; x.rev = 1; localStorage[k] = JSON.stringify(x); } });
  
  await pietro3.reload(); await tavolo(pietro3);
  dici('una copia vecchia sul telefono si aggiorna da sola', await attendi(pietro3, () => window.__S && window.__S.c.cap === 3));

  /* il gioco riaperto: si resta nella schermata iniziale, si rientra con un tocco; con il link si entra subito */
  await pietro3.close(); const p4 = await telefono('pietro4', 15 * GIORNO, pietro3.c); await p4.waitForTimeout(2500);
  dici('riaperto il gioco si resta nella schermata iniziale, con «Rientra»', await p4.evaluate(() => !!document.querySelector('.hv') && document.querySelector('.pt-vai').textContent === 'Rientra')); await foto(p4, '10-riaperto');
  await tocca(p4, '.pt-vai'); dici('un tocco e si è di nuovo al tavolo', await tavolo(p4));
  await tocca(p4, '[data-u="tab:tavolo"]'); await p4.waitForSelector('[data-u="esci"]', { state: 'attached' }); await tocca(p4, '[data-u="esci"]'); await p4.waitForSelector('.pt-riga', { state: 'attached' });
  await p4.reload(); await p4.waitForTimeout(2500); dici('uscito e ricaricato: si resta fuori', await p4.evaluate(() => !!document.querySelector('.hv')));
  const cod4 = await mem(p4, 'sq_hostcode'); await p4.goto(U + '?t=' + cod4); dici('con il proprio link si rientra subito', await tavolo(p4));
  dici('il link non resta nell\'indirizzo', !/t=/.test(p4.url()), p4.url());

  /* un estraneo con un account non vede niente */
  const zoe = await telefono('zoe'); await accedi(zoe, 'zoe@prova.it', true); await zoe.waitForTimeout(1500);
  dici('un altro account non vede le partite', await zoe.evaluate(() => !document.querySelector('.pt-riga')));
  /* senza account: due partite sullo stesso telefono, nessuna si perde */
  const senza = await telefono('senza');
  for (const e of ['Borin', 'Pip']) { await creaPg(senza, e); await tavolo(senza); await senza.waitForTimeout(800); await senza.evaluate(() => document.querySelector('#prologo button')?.click()); await senza.evaluate(() => document.querySelector('[data-u="tab:tavolo"]').click()); await senza.waitForSelector('[data-u="esci"]', { state: 'attached' }); await tocca(senza, '[data-u="esci"]'); await senza.waitForSelector('.pt-riga', { state: 'attached' }); }
  dici('senza account: due partite, tutte e due nell\'elenco', await senza.evaluate(() => document.querySelectorAll('.pt-riga').length === 2)); await foto(senza, '5-senza-account');
  /* si entra a metà partita, senza perderla */
  const nelGioco = async (p, mail, nuovo) => {
    await tocca(p, '#audio'); await tocca(p, '[data-imp="account"]'); await tocca(p, '#impostazioni [data-u="conto"]'); await p.waitForSelector('dialog.ct'); // dalle impostazioni, anche dentro le stanze
    await p.fill('#ct-mail', mail); await p.fill('#ct-pw', 'segreta1'); await p.click(`[data-c="${nuovo ? 'registra' : 'email'}"]`);
    return attendi(p, () => !document.querySelector('dialog.ct') && window.__S && (document.querySelector('#impostazioni') || document.querySelector('#audio').click() || 1) && (document.querySelector('[data-imp="account"]').click(), /^Sei /.test(document.querySelector('.im-corpo h3').textContent)));
  };
  const mia = async (p) => { const s = await S(p), d = await mem(p, 'sq_dev'); return s && s.owner.includes(d) ? s : null; };
  const sola = await telefono('sola'); await creaPg(sola); await tavolo(sola); await sola.waitForTimeout(800); await sola.evaluate(() => document.querySelector('#prologo button')?.click()); await sola.waitForTimeout(6000); const s1 = await S(sola);
  await foto(sola, '6-accedi-in-partita');
  dici('accesso a metà partita: si resta nella partita', await nelGioco(sola, 'sola@prova.it', true) && (await mia(sola))?.id === s1.id && await tavolo(sola));
  const terzo = await telefono('terzo'); await accedi(terzo, 'sola@prova.it');
  dici('la partita aperta è salita nell\'account', await attendi(terzo, () => /Giochi Borin/.test(document.querySelector('.pt')?.textContent || '')));
  await sola.waitForTimeout(3000); await foto(sola, '8-dentro-la-partita'); await sola.evaluate(() => document.querySelector('[data-u="tab:tavolo"]').click()); await sola.waitForTimeout(600); await foto(sola, '9-lobby');
  const sola2 = await telefono('sola2'); await siediti(sola2, null, 'Pip'); await tavolo(sola2); await sola2.waitForTimeout(800); const s2 = await S(sola2);
  await sola2.evaluate(() => document.querySelector('#prologo button')?.click());
  await nelGioco(sola2, 'sola@prova.it'); await sola2.waitForTimeout(4000); await tavolo(sola2); const s3 = await mia(sola2);
  dici('secondo telefono, accesso a metà di un\'altra partita: stessa partita e stesso eroe', s3?.id === s2.id && s3.eroi[0] === s2.eroi[0], JSON.stringify(s3));
  /* un ospite entra nel suo account, già usato altrove, a metà partita */
  const cod = await mem(sola2, 'sq_hostcode'), osp = await telefono('ospite');
  await siediti(osp, cod, 'Ivo');
  await collegato(osp); await osp.waitForSelector('[data-u^="unisci:"]', { state: 'attached', timeout: 15000 }).then(() => tocca(osp, '[data-u^="unisci:"]'), () => {});
  await attendi(sola2, () => window.__S.membri.length === 2);
  await nelGioco(osp, 'luca@prova.it'); await osp.waitForTimeout(4000); await collegato(osp); await osp.waitForTimeout(1500);
  const dOsp = await mem(osp, 'sq_dev'), alTavolo = await S(sola2);
  await foto(osp, '7-ospite-rientrato');
  dici('un ospite entra a metà partita: il suo eroe è ancora suo', alTavolo.eroi.length === 2 && alTavolo.owner[1] === dOsp, JSON.stringify({ alTavolo, dOsp, vede: await osp.evaluate(() => document.querySelector('#app').innerText.slice(0, 300)) }));
  dici('nessun errore in pagina', !errori.length, errori.join(' | '));
  await b.close(); console.log(ko ? ko + ' prove fallite' : 'tutto a posto'); process.exit(ko ? 1 : 0);
})().catch((e) => { console.error(e, errori); process.exit(1); });
