/* I giochi di squadra dalla seconda serie in poi (js/squadra.js, js/squadra-terza.js, js/squadra-quarta.js) giocati da tre telefoni collegati, a tocchi veri, uno per scena.
   Uso: NODE_PATH=$(npm root -g) node scripts/giochi-rete.js [peer] [scena,scena]
   Con «peer» usa la rete vera (server pubblico 0.peerjs.com); senza, il canale di prova fra schede. */
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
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
  /* chi tocca: guarda la mossa giusta sul proprio telefono (lo stato è lo stesso per tutti) e preme il tasto vero */
  const gioca = (p) => p.evaluate(() => {
    let visto = [-1, 0]; const fatti = {}, C = window.SQ_C, GI = window.SQ_GIOCHI5E;
    clearInterval(window.__g); window.__g = setInterval(() => {
      const S = window.__x.APP.S, io = window.__x.APP.mio, id = S && C.gioco(S), g = S?.c.gioco, premi = (s) => { const e = document.querySelector('#squadra ' + s); if (e && !e.disabled && e.offsetParent) { e.click(); return true; } };
      window.__x.APP.tab = 'gioco'; if (premi('[data-g=comincia]') || !id || g?.fine) return; // nel labirinto lo stato nasce con la prima mossa
      if (g?.tipo === 'ritmo') {
        if (!g.via) return; if (visto[0] !== g.prova) visto = [g.prova, performance.now()];
        const q = window.SQ_SQUADRA5E.GIRI[g.giro], t = performance.now() - visto[1] - 1600;
        for (const [b, pid] of Object.entries(g.parti)) { const k = g.prova + ':' + b; if (pid === io && !fatti[k] && t >= (4 + +b) * q.passo + 40) { fatti[k] = 1; document.querySelector('.sq-batti').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); } }
        return;
      }
      if (g?.tipo === 'stella') {
        if (!g.via) return; const c = document.querySelector('#squadra .gi-campo'), b = c.querySelector('.sq-passi'); if (visto[0] !== g.prova) visto = [g.prova, performance.now()];
        /* chi non vede il sacerdote si ferma mezzo secondo dopo: il tempo di sentire «Fermi!» */
        const t = performance.now() - visto[1], q = window.SQ_SQUADRA5E.tempi(g.piano).find((k) => t < k.b - (g.vede === io ? 1000 : 500)), giu = !!q && t >= q.a && c.classList.contains('canta');
        if (giu !== !!fatti.giu) { fatti.giu = giu; b.dispatchEvent(new PointerEvent(giu ? 'pointerdown' : 'pointerup', { bubbles: true, cancelable: true, pointerId: 1 })); }
        return;
      }
      if (g?.tipo === 'indizi') {
        /* ognuno mette i nomi che gli toccano (uno su tre), poi tutti dicono sì */
        if (!g.via || Date.now() - (fatti.t || 0) < 300) return; fatti.t = Date.now(); const L = window.SQ_SQUADRA5E.filaDi(GI.def(id), id, S.c.seme), mio = C.presenti(S).findIndex((p) => p.id === io), v = L.dove.findIndex((p, v) => g.fila[p] !== v && v % 3 === mio);
        if (v >= 0) { if (premi(`[data-sq=nome][data-v="${v}"][aria-pressed=false]`) || g.fila.includes(v)) premi(`[data-sq=posto-fila][data-p="${L.dove[v]}"]`); } else if (L.dove.every((p, v) => g.fila[p] === v)) premi('[data-sq=incidi]');
        return;
      }
      if (g?.tipo === 'conchiglie') {
        const m = g.via && GI.compagno(S, id, C.presenti(S), null, Date.now()); if (!m || m.pid !== io || Date.now() - (fatti.t || 0) < 350) return; fatti.t = Date.now();
        premi(`[data-sq=ascolta][data-v="${m.v}"]`); premi('[data-sq=posa]'); return;
      }
      if (g?.tipo === 'trama') {
        /* si trascina davvero: giù sul nodo, via, su dove deve stare */
        const m = g.via && GI.compagno(S, id, C.presenti(S), null, Date.now()); if (!m || m.pid !== io || Date.now() - (fatti.t || 0) < 350) return; fatti.t = Date.now();
        const q = document.querySelector('#squadra .t3-tela'), n = q?.querySelector(`[data-n="${m.v}"]`); if (!n) return; const r = q.getBoundingClientRect(), a = n.getBoundingClientRect();
        const tira = (tipo, x, y) => (tipo === 'pointerdown' ? n : q).dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: 1, clientX: x, clientY: y })), X = r.left + (m.posto % 1001) / 1000 * r.width, Y = r.top + Math.floor(m.posto / 1001) / 1000 * r.height;
        tira('pointerdown', a.left + a.width / 2, a.top + a.height / 2); tira('pointermove', X, Y); tira('pointerup', X, Y); return;
      }
      if (g?.tipo === 'bilico' || g?.tipo === 'tasselli' || g?.tipo === 'cerchi') {
        const m = g.via && GI.compagno(S, id, C.presenti(S), null, Date.now()); if (!m || m.pid !== io || Date.now() - (fatti.t || 0) < 400) return; fatti.t = Date.now();
        if (m.k === 'passa') return void premi('[data-sq=passa]');
        if (m.k === 'metti') { premi(`[data-sq=prendi][data-v="${m.v}"]`); return void premi(`[data-sq=metti][data-p="${m.posto}"]`); }
        if (m.k === 'prendi') { for (let i = 0; i < 12; i++) if (m.posto >> i & 1) premi(`[data-sq=scegli][data-c="${m.v}"][data-v="${i}"][aria-pressed=false]`); return void premi('[data-sq=prendi]'); }
        /* la pietra: si sceglie, si gira quanto serve, si tocca la crepa dove deve stare */
        const tocca = (e, x, y) => { const r = e.getBoundingClientRect(); for (const t of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, clientX: x ?? r.left + r.width / 2, clientY: y ?? r.top + r.height / 2 })); };
        const b = document.querySelector(`#squadra [data-pietra="${m.v}"]`), k = g.via && 'g' + m.v; if (!b) return; if (b.getAttribute('aria-pressed') !== 'true') return tocca(b);
        if ((fatti[k] || 0) < m.leva) { fatti[k] = (fatti[k] || 0) + 1; return void premi('[data-sq=gira]'); }
        const L = window.SQ_SQUADRA5E_QUARTA.crepaDi(id, S.c.seme, g.messe.length), l = window.SQ_SQUADRA5E_QUARTA.copre(L, m.v, m.posto, m.leva), c = document.querySelector('#squadra .q4-crepa'), r = c.getBoundingClientRect(), med = (f) => { const q = l.map(f); return (Math.min(...q) + Math.max(...q) + 1) / 2; };
        return tocca(c, r.left + med((p) => p % 13) / 13 * r.width, r.top + med((p) => Math.floor(p / 13)) / 4 * r.height);
      }
      if (g?.tipo === 'registro') { if (g.via && g.voti[io] === undefined) premi(`[data-sq=voto][data-v="${+g.righe[g.qui].vero}"]`); return; }
      const m = GI.compagno(S, id, C.presenti(S), null, Date.now());
      if (m && m.pid === io && Date.now() - (fatti.t || 0) > 350) { fatti.t = Date.now(); premi(`[data-sq=${m.k}]` + (m.v === undefined ? '' : `[data-v="${m.v}"]`)); }
    }, 25);
  });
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
