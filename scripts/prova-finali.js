/* I 31 finali nello schermo vero: ogni finale si apre, non esce dai bordi e non lascia segnaposto.
   Uso: NODE_PATH=$(npm root -g) node scripts/prova-finali.js <partita salvata a capitolo 24, es. /tmp/partita/cap-24.json> */
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), T = { js: 'text/javascript', css: 'text/css', html: 'text/html', svg: 'image/svg+xml', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => fs.readFile(path.join(R, decodeURIComponent(q.url.split('?')[0])), (e, b) => {
  if (e) { r.writeHead(404); return r.end(); }
  if (/js\/ui\.js/.test(q.url)) b = b.toString().replace('/* ---------- avvio ---------- */', 'window.__A=APP;window.__r=render;');
  r.writeHead(200, { 'content-type': T[q.url.split('?')[0].split('.').pop()] || 'application/octet-stream' }); r.end(b);
})).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 844, height: 390 } }); let ko = 0; p.on('pageerror', (e) => { ko++; console.log('KO ', e.message); });
  await p.goto(`http://localhost:${srv.address().port}/index.html?locale&campagna=v2&demo=scena&giocatori=3`); await p.waitForFunction(() => window.__A?.S);
  const visti = await p.evaluate((S) => {
    const F = window.SQ_FINALI_V2, vero = F.selezionaFinale, esce = []; S.c.fase = 'epilogo'; S.c.scena = null; window.__A.S = S; window.__A.tab = 'gioco';
    for (const f of F.FINALI) {
      F.selezionaFinale = () => f; window.__r(); const c = document.querySelector('.ep-corpo'), t = c?.textContent || '';
      const guai = [!t.includes(f.testo) && 'manca il testo', /undefined|\{n\}|\{eroe\}|NaN/.test(t) && 'segnaposto', document.documentElement.scrollWidth > innerWidth + 1 && 'esce dai bordi', !c?.querySelector('.ep-eroi li') && 'senza eroi'].filter(Boolean);
      esce.push([f.n, f.titolo, c?.querySelectorAll('.ep-fili li').length || 0, guai]);
    }
    F.selezionaFinale = vero; return esce;
  }, JSON.parse(fs.readFileSync(process.argv[2])));
  for (const [n, t, righe, guai] of visti) { if (guai.length) ko++; console.log(guai.length ? 'KO ' : 'ok ', n, t, righe + ' righe', guai.join(', ')); }
  await b.close(); srv.close(); process.exitCode = ko ? 1 : 0;
});
