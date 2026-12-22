const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const mk = async () => { const c = await b.newContext(); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); return p; };
  const H = await mk(), C1 = await mk();
  await H.goto('http://localhost:8765/versus.html'); await H.fill('#nome', 'Ada'); await H.click('[data-a=apri]');
  await H.waitForSelector('.codice'); const cod = (await H.textContent('.codice')).trim();
  await H.waitForFunction(() => /Tavolo aperto/.test(document.getElementById('stato').textContent), null, { timeout: 20000 });
  await C1.goto('http://localhost:8765/versus.html?t=' + cod); await C1.fill('#nome', 'Bruno'); await C1.click('[data-a=entra]');
  await H.waitForFunction(() => window.SQ_VSUI.APP.V.giocatori.length === 2, null, { timeout: 30000 });
  await H.click('[data-a=bot]'); await H.click('[data-a=inizia]');
  await C1.waitForFunction(() => window.SQ_VSUI.APP.V?.fase === 'gioco', null, { timeout: 15000 });
  const mano = await C1.evaluate(() => JSON.stringify(window.SQ_VSUI.APP.V.giocatori.find(g => g.id === window.SQ_VSUI.APP.V.io).mano));
  await C1.reload(); 
  await C1.waitForFunction(() => window.SQ_VSUI && window.SQ_VSUI.APP.V?.fase === 'gioco', null, { timeout: 30000 });
  const dopo = await C1.evaluate(() => JSON.stringify(window.SQ_VSUI.APP.V.giocatori.find(g => g.id === window.SQ_VSUI.APP.V.io).mano));
  console.log('client ricaricato ritrova la mano:', mano === dopo);
  // host ricarica: riprende il tavolo
  const turno = await H.evaluate(() => window.SQ_VSUI.APP.V.turno.n);
  await H.reload(); await H.waitForSelector('[data-a=riprendi]'); await H.click('[data-a=riprendi]');
  await H.waitForFunction(() => window.SQ_VSUI.APP.V?.fase === 'gioco', null, { timeout: 20000 });
  await C1.waitForTimeout(9000);
  const ok = await C1.evaluate(() => /Collegato/.test(document.getElementById('stato').textContent));
  await H.evaluate(() => window.SQ_VSUI.manda({ type: 'togli', uid: 'niente' }));
  console.log('host ripreso al turno', turno, '->', await H.evaluate(() => window.SQ_VSUI.APP.V.turno.n), 'client ricollegato:', ok, await C1.textContent('#stato'));
  console.log('errori', errs.slice(0, 5)); await b.close();
})();
