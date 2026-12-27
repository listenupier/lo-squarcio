/* Prova del Versus a tocchi veri: patto tra due schede, Sussurro, Pegno, passaggio di turno. Uso come scripts/versus-e2e.js. */
const { chromium } = require('playwright');
require('fs').mkdirSync('/tmp/vs', { recursive: true });
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 844, height: 390 } });
  const errs = []; const H = await ctx.newPage(), C = await ctx.newPage();
  for (const [p,n] of [[H,'host'],[C,'client']]) { p.on('pageerror', e => errs.push(n+': '+e.message)); }
  await H.goto('http://localhost:8765/versus.html?locale'); await H.fill('#nome', 'Ada'); await H.click('[data-a=apri]');
  await H.waitForSelector('.codice'); const cod = (await H.textContent('.codice')).trim();
  await H.screenshot({ path: '/tmp/vs/6-lobby.png' });
  await C.goto('http://localhost:8765/versus.html?locale'); await C.fill('#nome', 'Bruno'); await C.fill('#jc', cod); await C.click('[data-a=entra]');
  await H.waitForFunction(() => window.SQ_VSUI.APP.V.giocatori.length === 2);
  await H.click('[data-a=inizia]');
  await C.waitForFunction(() => window.SQ_VSUI.APP.V && window.SQ_VSUI.APP.V.fase === 'gioco');
  // 0) la mano iniziale distribuita, ci si veste e si parte quando tutti sono pronti
  for (const p of [H, C]) { await p.waitForSelector('.da-c'); await p.waitForTimeout(400); await p.keyboard.press('Escape'); if (await p.$('.pen[data-a=meglio]')) await p.click('.pen[data-a=meglio]'); await p.click('[data-a=pronto]'); }
  await C.waitForFunction(() => !window.SQ_VSUI.APP.V.prep);
  const REFRESH = () => { const S = window.SQ_VSUI.APP.sess.S, V = window.SQ_VS.vistaPer(S, S.host, Date.now()); V.ricevutaIl = Date.now(); window.SQ_VSUI.APP.V = V; window.SQ_VSUI.render(); };
  const chiudiOv = async (p) => { await p.waitForTimeout(250); await p.evaluate(() => document.getElementById('ov').classList.remove('on')); };
  // 1) scontro con patto, tutto a tocchi
  await H.evaluate(() => { const S = window.SQ_VSUI.APP.sess.S; S.turno.chi = S.host; S.turno.fase = 'soglia'; S.mazzi.soglie.push('sodd#2'); for (const g of S.giocatori) g.mano = g.mano.filter(u => !/^(cappio|lusinga|sangue|furia|antico|nebbia|carne|richiamo|voltafaccia|olio|polvere|fiala|sale|fumo|eco_|voce|corda|ruggine|mani|segno|ombra|debito)/.test(u)); });
  await H.evaluate(REFRESH);
  await H.click('[data-a=varca]'); await chiudiOv(H);
  await H.waitForSelector('.sc');
  await H.click('[data-a=foglio][data-v=aiuto]'); await H.click('[data-a=aiuto_a]'); await H.click('[data-a=premio][data-v="1"]'); await H.screenshot({ path: '/tmp/vs/6b-aiuto.png' }); await H.click('[data-a=aiuto]');
  await C.waitForSelector('[data-a=patto_si]', { timeout: 4000 }); await C.screenshot({ path: '/tmp/vs/7-patto-client.png' });
  await C.click('[data-a=patto_si]');
  await H.waitForFunction(() => !!window.SQ_VSUI.APP.V.scontro?.alleato);
  await H.screenshot({ path: '/tmp/vs/8-scontro-alleato.png' });
  await H.click('[data-a=passo]'); await C.click('[data-a=passo]');
  await H.waitForFunction(() => !window.SQ_VSUI.APP.V.scontro);
  const log1 = await H.evaluate(() => window.SQ_VSUI.APP.sess.S.log.slice(-8).map(l => l.txt));
  console.log('LOG patto:', log1.join(' | '));
  await H.waitForTimeout(400); await H.screenshot({ path: '/tmp/vs/9-tiro.png' }); await chiudiOv(H);
  // 2) pegno a tocchi
  await H.evaluate(() => { const S = window.SQ_VSUI.APP.sess.S; S.giocatori.find(g => g.id === S.host).mano.push('olio_di_balena#1', 'olio_di_balena#2', 'polvere_nera#1', 'polvere_nera#2', 'fiala_di_icore#1', 'fiala_di_icore#2', 'eco_dei_morti#1'); });
  await H.evaluate(REFRESH);
  const fase = await H.evaluate(() => window.SQ_VSUI.APP.V.turno.fase); console.log('fase', fase);
  // sussurro su Bruno dalla mano
  await H.click('.carta[data-v="eco_dei_morti#1"]'); await H.screenshot({ path: '/tmp/vs/10-sussurro.png' });
  await H.click('[data-a=sussurro]:has-text("Su Bruno")');
  await C.waitForFunction(() => window.SQ_VSUI.APP.V.giocatori.find(g => g.id === window.SQ_VSUI.APP.V.io).san < 20);
  const troppe = await H.evaluate(() => window.SQ_VSUI.APP.V.giocatori.find(g => g.id === window.SQ_VSUI.APP.V.io).mano.length - 5);
  console.log('carte in eccesso', troppe);
  await H.click('[data-a=pegno_auto]');
  await H.screenshot({ path: '/tmp/vs/11-pegno.png' });
  await H.click('[data-a=pegno]'); await H.click('[data-a=fine]');
  await C.waitForFunction(() => window.SQ_VSUI.APP.V.turno.chi === window.SQ_VSUI.APP.V.io);
  console.log('turno passato a Bruno: ok');
  await C.screenshot({ path: '/tmp/vs/12-turno-client.png' });
  console.log('errori', errs);
  await b.close();
})();
