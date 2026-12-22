/* Prova dei messaggi di rete del Versus con PeerJS vero (serve 0.peerjs.com): codice inesistente, poi ?relay senza relay (le reti "non si parlano"), poi collegamento normale e tipo. Uso: python3 -m http.server 8765, poi node scripts/versus-rete-guasti.js */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const mk = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); return p; };
  const X = await mk();
  await X.goto('http://localhost:8765/versus.html?t=ZZZZ'); await X.fill('#nome', 'Ugo'); await X.click('[data-a=entra]');
  await X.waitForFunction(() => /Tavolo non trovato/.test(document.body.innerText), null, { timeout: 25000 });
  console.log('1 codice sbagliato:', await X.evaluate(() => document.querySelector('#app .pan').innerText.replace(/\s+/g, ' ')));
  console.log('  tasto riprova:', await X.$('[data-a=riprova]') !== null);
  const H = await mk(); await H.goto('http://localhost:8765/versus.html'); await H.fill('#nome', 'Ada'); await H.click('[data-a=apri]');
  await H.waitForSelector('.codice'); const cod = (await H.textContent('.codice')).trim();
  await H.waitForFunction(() => /Tavolo aperto/.test(document.getElementById('stato').textContent), null, { timeout: 20000 });
  const R = await mk(); await R.goto('http://localhost:8765/versus.html?relay&t=' + cod); await R.fill('#nome', 'Rino'); await R.click('[data-a=entra]');
  await R.waitForFunction(() => /non riescono a parlarsi/.test(document.body.innerText), null, { timeout: 30000 });
  console.log('2 reti bloccate:', await R.evaluate(() => document.querySelector('#app .pan').innerText.replace(/\s+/g, ' ')));
  await R.screenshot({ path: '/tmp/vs-reti.png' });
  const C = await mk(); await C.goto('http://localhost:8765/versus.html?t=' + cod); await C.fill('#nome', 'Bruno'); await C.click('[data-a=entra]');
  await H.waitForFunction(() => window.SQ_VSUI.APP.V.giocatori.length === 2, null, { timeout: 30000 });
  await C.waitForTimeout(5000);
  console.log('3 collegato, tipo:', await C.evaluate(() => window.SQ_VSUI.APP.tipo), '/ host:', await H.evaluate(() => window.SQ_VSUI.APP.tipo));
  console.log('errori', errs.slice(0, 5)); await b.close();
})();
