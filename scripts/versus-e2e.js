/* Prova del Versus nel browser: due schede (?locale) + un bot, partita intera guidata dai bot sulle viste ricevute.
   Uso: python3 -m http.server 8765 (dalla cartella del repo), poi: node scripts/versus-e2e.js. Schermate in /tmp/vs. */
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  const errs = [];
  const H = await ctx.newPage(), C = await ctx.newPage();
  for (const [p,n] of [[H,'host'],[C,'client']]) { p.on('pageerror', e => errs.push(n+': '+e.message)); p.on('console', m => { if (m.type()==='error' && !/Failed to load resource|ERR_/.test(m.text())) errs.push(n+' console: '+m.text()); }); }
  await H.goto('http://localhost:8765/versus.html?locale');
  await H.fill('#nome', 'Ada'); await H.click('[data-a=apri]');
  await H.waitForSelector('.codice'); const cod = (await H.textContent('.codice')).trim();
  await H.screenshot({ path: require('fs').mkdirSync('/tmp/vs',{recursive:true})||'/tmp/vs/1-lobby.png' });
  await C.goto('http://localhost:8765/versus.html?locale');
  await C.fill('#nome', 'Bruno'); await C.fill('#jc', cod); await C.click('[data-a=entra]');
  await H.waitForFunction(() => window.SQ_VSUI.APP.V && window.SQ_VSUI.APP.V.giocatori.length === 2, null, { timeout: 5000 });
  await H.click('[data-a=bot]');
  await H.waitForTimeout(300);
  await H.click('[data-a=inizia]');
  await C.waitForFunction(() => window.SQ_VSUI.APP.V && window.SQ_VSUI.APP.V.fase === 'gioco', null, { timeout: 5000 });
  await H.screenshot({ path: require('fs').mkdirSync('/tmp/vs',{recursive:true})||'/tmp/vs/2-gioco-host.png', fullPage: true });
  await C.screenshot({ path: require('fs').mkdirSync('/tmp/vs',{recursive:true})||'/tmp/vs/3-gioco-client.png', fullPage: true });
  // privacy: il client non vede la mano dell'host
  const priv = await C.evaluate(() => window.SQ_VSUI.APP.V.giocatori.filter(g => g.id !== window.SQ_VSUI.APP.V.io).every(g => g.mano.length === 0));
  console.log('privacy client ok', priv);
  // gioco: i due umani mossi dal bot sulla loro vista, attraverso la UI di rete
  let shotScontro = false, shotTurno = false;
  for (let i = 0; i < 4000; i++) {
    const fase = await H.evaluate(() => window.SQ_VSUI.APP.V.fase);
    if (fase === 'fine') break;
    for (const p of [H, C]) {
      await p.evaluate(() => { const V = window.SQ_VSUI.APP.V; if (!V || V.fase !== 'gioco') return; const a = window.SQ_VSBOT.azione(JSON.parse(JSON.stringify(V)), V.io); if (a) window.SQ_VSUI.manda(a); });
    }
    await H.waitForTimeout(60);
    if (!shotScontro && await C.evaluate(() => !!window.SQ_VSUI.APP.V.scontro && window.SQ_VSUI.APP.V.scontro.eroe === window.SQ_VSUI.APP.V.io)) { await C.waitForTimeout(400); await C.evaluate(()=>document.getElementById('ov').classList.remove('on')); await C.screenshot({ path: require('fs').mkdirSync('/tmp/vs',{recursive:true})||'/tmp/vs/4-scontro-client.png', fullPage: true }); shotScontro = true; }
  }
  await H.waitForTimeout(500);
  console.log('fase finale', await H.evaluate(() => window.SQ_VSUI.APP.V.fase), await C.evaluate(() => window.SQ_VSUI.APP.V.fase));
  await H.evaluate(()=>document.getElementById('ov').classList.remove('on'));
  await H.screenshot({ path: require('fs').mkdirSync('/tmp/vs',{recursive:true})||'/tmp/vs/5-fine.png', fullPage: true });
  console.log('errori', errs.slice(0, 10));
  await b.close();
})();
