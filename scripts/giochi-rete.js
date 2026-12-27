/* I giochi di squadra dalla seconda serie in poi (js/squadra.js, js/squadra-terza.js, js/squadra-quarta.js) giocati da tre telefoni collegati, a tocchi veri, uno per scena.
   Uso: NODE_PATH=$(npm root -g) node scripts/giochi-rete.js [peer] [scena,scena]
   Con «peer» usa la rete vera (server pubblico 0.peerjs.com); senza, il canale di prova fra schede. */
'use strict';
const MANI = require('./mani-giochi.js'), { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const VERA = process.argv.includes('peer'), scene = (process.argv.slice(2).find((a) => /^c\d/.test(a)) || 'c04_mappa,c05_biblioteca,c06_tela,c07_archivio,c08_corpo,c09_guarigione,c10_piazza,c11_cacciata,c12_voci,c13_ingresso,c14_ceneri,c15_rito,c16_chiusa,c17_pianura,c18_iscrizione,c19_incrinatura,c20_offerta,c21_ritmo,c22_archivio,c23_trono,c24_scontro_mente').split(',');
const R = path.join(__dirname, '..'), T = { js: 'text/javascript', css: 'text/css', html: 'text/html', svg: 'image/svg+xml', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => fs.readFile(path.join(R, decodeURIComponent(q.url.split('?')[0])), (e, b) => {
  if (e) { r.writeHead(404); return r.end(); }
  if (/js\/ui\.js/.test(q.url)) b = b.toString().replace('/* ---------- avvio ---------- */', 'window.__x={APP,apriLobby,entra,cambiato,manda,DEV};');
  r.writeHead(200, { 'content-type': T[q.url.split('?')[0].split('.').pop()] || 'application/octet-stream' }); r.end(b);
})).listen(0, async () => {
  const b = await chromium.launch(), base = `http://localhost:${srv.address().port}/index.html?campagna=v2${VERA ? '' : '&locale'}`, errori = [];
  const uno = VERA ? null : await b.newContext({ viewport: { width: 844, height: 390 } }); // il canale di prova vive in un contesto solo
  const telefono = async (i) => { const p = await (uno || await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); p.on('pageerror', (e) => errori.push(`telefono ${i}: ${e.message}`)); await p.goto(`${base}&slot=t${i}`); return p; };
  const tel = await Promise.all([0, 1, 2].map(telefono));
  const codice = 'T' + Math.random().toString(36).slice(2, 6).toUpperCase().replace(/[^A-Z0-9]/g, '7');
  const eroe = (p, i) => p.evaluate((i) => {
    const x = window.__x, R5 = window.SQ_RULES5E, pg = Object.assign(R5.creaDaArchetipo(['muro', 'corda', 'ombra'][i], { id: 'p' + i, owner: x.DEV, nome: ['Ada', 'Bruno', 'Ciro'][i] }), { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 0, zaino: [] });
    x.APP.miei = { [pg.id]: pg }; x.APP.mio = pg.id; x.manda({ type: 'unisci', pg });
  }, i);
  await tel[0].evaluate((c) => { const x = window.__x; x.APP.S = window.SQ_C.nuova('Prova di rete'); x.APP.tab = 'gioco'; x.apriLobby(c); }, codice);
  if (VERA) await tel[0].waitForTimeout(3000);
  await eroe(tel[0], 0);
  for (const i of [1, 2]) { await tel[i].evaluate((c) => window.__x.entra(c), codice); await tel[i].waitForFunction(() => window.__x.APP.S, null, { timeout: 25000 }); await eroe(tel[i], i); }
  await tel[0].waitForFunction(() => window.__x.APP.S.membri.length === 3, null, { timeout: 15000 });
  const gioca = (p) => p.evaluate(MANI);
  let ko = 0;
  for (const id of scene) {
    const t = Date.now();
    await tel[0].evaluate((id) => { const x = window.__x, S = x.APP.S, c = S.c; c.fase = 'scena'; S.fase = 'mappa'; c.scena = id; c.gioco = null; c.esito = null; c.voti = {}; S.strato = window.SQ_C.CAP.find((q) => q.id === window.SQ_C.SCENE[id].cap)?.strato || 0; x.cambiato(); }, id);
    await Promise.all(tel.map(gioca));
    const fine = await Promise.all(tel.map((p) => p.waitForFunction((id) => window.__x.APP.S?.c.giochi?.[id] && document.querySelector('#squadra [data-g=avanti]') && window.__x.APP.S.c.giochi[id], id, { timeout: /c13_ingresso|c10_piazza|c08|c14|c20/.test(id) ? 130000 : 75000 }).then((h) => h.jsonValue(), () => 'fermo')));
    const g = await tel[0].evaluate(() => { const g = window.__x.APP.S.c.gioco || {}; return { errori: g.errori, respiro: g.respiro, qui: window.__x.APP.S.c.scena, fase: window.__x.APP.S.c.fase }; });
    const ok = fine.every((f) => f === 'bene'); if (!ok) ko++;
    console.log(`${ok ? 'ok ' : 'KO '} ${id}: ${fine.join(', ')} in ${Math.round((Date.now() - t) / 1000)}s ${JSON.stringify(g)}`);
    await Promise.all(tel.map((p) => p.evaluate(() => { clearInterval(window.__g); document.querySelector('#squadra [data-g=avanti]')?.click(); })));
  }
  for (const e of new Set(errori)) { ko++; console.log('KO  ' + e); }
  await b.close(); srv.close(); process.exitCode = ko ? 1 : 0;
});
