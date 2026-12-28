#!/usr/bin/env node
/* Prova nel browser il gioco installato: senza rete, aggiornamento, pubblicazione a metà, due versioni allo stesso tavolo.
   Uso: node scripts/prova-installato.js <v1> <v2> <v3 rotta>, tre cartelle fatte con demo-pages.sh:
   v2 = v1 con un js cambiato (window.__V2=1) e l'elenco rifatto; v3 = sw.js più nuovo ma un js che non torna con l'elenco.
   Serve Playwright e il pacchetto npm «peer» (NODE_PATH). */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright'), { PeerServer } = require('peer');
const [, , V1, V2, V3] = process.argv, TIPI = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2', webmanifest: 'application/manifest+json', json: 'application/json', mp3: 'audio/mpeg' };
let dir = V1, byte = 0;
const server = http.createServer((q, a) => {
  if (!dir) return q.socket.destroy();
  let f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, b) => { if (e) { a.writeHead(404); return a.end(); } byte += b.length; a.writeHead(200, { 'content-type': TIPI[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'max-age=600' }); a.end(b); });
}).listen(8802);
const peer = PeerServer({ port: 9100, host: '127.0.0.1', path: '/' });
const finto = () => { let P; Object.defineProperty(window, 'Peer', { configurable: true, get: () => P, set: (X) => { P = class extends X { constructor(id, o) { if (id && typeof id === 'object') { o = id; id = undefined; } super(id, { ...o, host: '127.0.0.1', port: 9100, path: '/', secure: false, config: { iceServers: [] } }); } }; } }); };
let ko = 0; const dici = (nome, si, extra = '') => { if (!si) ko++; console.log((si ? 'ok  ' : 'KO  ') + nome + (extra ? '  [' + extra + ']' : '')); };
const U = 'http://127.0.0.1:8802/';
(async () => {
  const b = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] }), errori = [];
  const tel = async () => { const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true }); await c.addInitScript(finto); const p = await c.newPage(); p.on('pageerror', (e) => errori.push(e.message)); return p; };
  const ver = (p) => p.evaluate(() => window.SQ_VERSIONE.v), pronto = (p) => p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 30000 });
  const attendi = (p, f, x) => p.waitForFunction(f, x, { timeout: 40000 }).then(() => true, () => false);
  const passata = (p) => attendi(p, () => window.__V2 === 1 && document.readyState === 'complete');

  const A = await tel(); await A.goto(U); await pronto(A);
  const cdp = await A.context().newCDPSession(A), inst = await cdp.send('Page.getInstallabilityErrors');
  const veri = inst.installabilityErrors.filter((x) => x.errorId !== 'in-incognito');
  dici('Chrome lo considera installabile', !veri.length, veri.map((x) => x.errorId).join());
  const v1 = await ver(A);

  dir = null; const t0 = Date.now(); await A.reload(); await A.waitForSelector('.hv-fig'); await A.waitForTimeout(1500);
  dici('senza rete la home si apre', await A.evaluate(() => [...document.querySelectorAll('.hv-fig,.hv-logo img')].every((i) => i.complete && i.naturalWidth)), (Date.now() - t0) + ' ms');

  /* chi gioca a lungo: tavolo aperto con la versione 1 */
  dir = V1; const C = await tel(); await C.goto(U); await pronto(C);
  await A.reload(); await A.fill('#tn', 'Prova'); await A.click('[data-u="nuova"]');
  const codice = await A.waitForFunction(() => { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.endsWith('sq_hostcode')) return JSON.parse(localStorage[k]); } }).then((h) => h.jsonValue());
  await attendi(A, () => /Tavolo /.test(document.querySelector('#stato').textContent));

  dir = V3; const D = await tel(); dir = V1; await D.goto(U); await pronto(D); dir = V3; await D.reload(); await D.waitForTimeout(2500);
  dici('pubblicazione a metà: resta la versione intera di prima', await ver(D) === v1 && !(await D.evaluate(() => window.__V2)));
  dir = V2; byte = 0; await D.reload(); dici('poi la versione giusta arriva da sola all\'apertura', await passata(D), Math.round(byte / 1024) + ' KB scaricati');

  dici('chi è a metà partita non viene toccato', await ver(A) === v1);
  const B = await tel(); await B.goto(U + '?t=' + codice); // il link d'invito fa entrare da solo
  dici('chi ospita vede l\'avviso quando arriva un telefono più nuovo', await attendi(A, () => /versione più nuova/.test(document.querySelector('#agg')?.textContent || '')));
  await A.screenshot({ path: '/tmp/avviso.png' });
  await A.click('#agg .bt');
  dici('chi ospita si aggiorna', await passata(A));
  dici('e riapre lo stesso tavolo', await attendi(A, (c) => document.querySelector('#stato').textContent.includes('Tavolo ' + c), codice));
  dici('l\'ospite rientra da solo', await attendi(B, (c) => /Collegato al tavolo/.test(document.querySelector('#stato').textContent) , codice));
  dici('ospite rimasto indietro: parte dalla 1', await ver(C) === v1);
  await C.click('.hv-entra summary'); await C.fill('#jc', codice); await C.click('[data-u="entra"]');
  dici('si aggiorna e rientra da solo', await passata(C) && await attendi(C, () => /Collegato al tavolo/.test(document.querySelector('#stato').textContent)));
  await C.waitForTimeout(3000); dici('nessun giro di ricariche', await C.evaluate(() => performance.now() > 2500 && !document.querySelector('#agg')));
  dici('nessun errore in pagina', !errori.length, errori.join(' | '));
  await b.close(); server.close(); server.closeAllConnections(); console.log(ko ? ko + ' prove fallite' : 'tutto a posto'); process.exit(ko ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
