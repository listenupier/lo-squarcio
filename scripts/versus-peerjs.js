/* Prova del Versus con la rete VERA (server PeerJS pubblico): host + 2 telefoni in contesti separati, partita intera; poi ricarica di client e host. Serve accesso a 0.peerjs.com. Uso: python3 -m http.server 8765, poi node scripts/versus-peerjs.js */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const mk = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); return p; };
  const H = await mk(), C1 = await mk(), C2 = await mk();
  await H.goto('http://localhost:8765/versus.html'); await H.fill('#nome', 'Ada'); await H.click('[data-a=apri]');
  await H.waitForSelector('.codice'); const cod = (await H.textContent('.codice')).trim();
  await H.waitForFunction(() => /Tavolo aperto/.test(window.SQ_VSUI.APP.statoTxt || ''), null, { timeout: 20000 });
  console.log('host', await H.evaluate(() => window.SQ_VSUI.APP.statoTxt), cod);
  for (const [p, n] of [[C1, 'Bruno'], [C2, 'Ciro']]) { await p.goto('http://localhost:8765/versus.html?t=' + cod); await p.fill('#nome', n); await p.click('[data-a=entra]'); }
  await H.waitForFunction(() => window.SQ_VSUI.APP.V.giocatori.length === 3, null, { timeout: 30000 });
  console.log('3 al tavolo via PeerJS vero'); await H.click('[data-a=inizia]');
  await C2.waitForFunction(() => window.SQ_VSUI.APP.V && window.SQ_VSUI.APP.V.fase === 'gioco', null, { timeout: 15000 });
  const t0 = Date.now();
  for (let i = 0; i < 3000; i++) {
    if (await H.evaluate(() => window.SQ_VSUI.APP.V.fase) === 'fine') break;
    for (const p of [H, C1, C2]) await p.evaluate(() => { const V = window.SQ_VSUI.APP.V; if (!V || V.fase !== 'gioco') return; const a = window.SQ_VSBOT.azione(JSON.parse(JSON.stringify(V)), V.io); if (a) window.SQ_VSUI.manda(a); });
    await H.waitForTimeout(80);
  }
  await H.waitForTimeout(1000);
  console.log('fine?', await H.evaluate(() => window.SQ_VSUI.APP.V.fase), await C1.evaluate(() => window.SQ_VSUI.APP.V.fase), await C2.evaluate(() => window.SQ_VSUI.APP.V.fase), 'secondi', (Date.now() - t0) / 1000);
  console.log('privacy', await C1.evaluate(() => window.SQ_VSUI.APP.V.giocatori.filter(g => g.id !== window.SQ_VSUI.APP.V.io).every(g => g.mano.length === 0 || window.SQ_VSUI.APP.V.legge === 'occhi')));
  console.log('errori', errs.slice(0, 5)); await b.close();
})();

/* --- ricarica --- */
