/* Apre nel browser ogni scena della campagna e dice quali non si disegnano. Da lanciare prima di pubblicare: node scripts/apri-scene.js
   Il controllo dei contenuti guarda i dati, questo guarda lo schermo. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RADICE = path.join(__dirname, '..');
const TIPI = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.json': 'application/json' };
const scene = Object.values(require('./controlla-contenuti.js').carica().scene).filter((s) => (s.scelte || []).length);

const srv = http.createServer((q, r) => {
  const f = path.normalize(path.join(RADICE, decodeURIComponent(q.url.split('?')[0])));
  if (!f.startsWith(RADICE)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TIPI[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : b); });
}).listen(0, async () => {
  const base = `http://localhost:${srv.address().port}/index.html?locale&campagna=v2&demo=scena&id=`;
  const b = await chromium.launch(), rotte = [], coda = scene.slice();
  await Promise.all([0, 1, 2, 3].map(async () => {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } });
    let err = [];
    p.on('pageerror', (e) => err.push(e.message));
    for (let s; (s = coda.shift());) {
      err = [];
      await p.goto(base + s.id);
      await p.waitForTimeout(200);
      const testo = (await p.evaluate(() => document.body.innerText)).toLowerCase();
      /* dove prima si gioca (luoghi da frugare, giochi di squadra) le scelte vengono dopo: basta che il gioco ci sia */
      const gioca = await p.evaluate(() => /con-(gioco|luogo)/.test(document.body.className));
      const ultima = s.scelte.filter((o) => !o.req && !o.identita).pop();
      if (err.length || (!gioca && ultima && !testo.includes(ultima.t.toLowerCase()))) rotte.push(`${s.id}: ${err[0] || 'manca la scelta «' + ultima.t + '»'}`);
    }
  }));
  await b.close(); srv.close();
  console.log(rotte.join('\n') || 'Tutto si apre.');
  console.log(`${scene.length} scene, ${rotte.length} rotte`);
  process.exitCode = rotte.length ? 1 : 0;
});
