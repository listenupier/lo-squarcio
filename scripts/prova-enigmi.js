/* Rompicapo nel browser: li apre, li risolve toccando davvero lo schermo e fotografa inizio e fine.
   Uso: node scripts/prova-enigmi.js <cartella foto> [tipi] [livello] [larghezza x altezza] [touch]
   GIOCO=1 li apre dentro la partita vera (capitolo 2, stanza di ognuno), dal comando sulla mappa, con le mosse contate e il premio.
   Le mosse giuste le sa js/dnd5e/enigmi5e.js; qui si traducono in tocchi e trascinamenti veri, nel punto dove sta l'oggetto sullo schermo. */
'use strict';
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');
const R = path.join(__dirname, '..'), OUT = process.argv[2] || '/tmp/enigmi', E = require('../js/dnd5e/enigmi5e.js');
const GIOCO = Boolean(process.env.GIOCO), { LUOGHI } = require('../js/content/esplora_v2.js');
const tipi = (process.argv[3] && process.argv[3] !== 'tutti' ? process.argv[3].split(',') : E.NOMI), liv = Number(process.argv[4]) || 1, [W, H] = (process.argv[5] || '844x390').split('x').map(Number), dito = process.argv[6] === 'touch';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const s = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const base = `http://127.0.0.1:${s.address().port}`, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let male = 0;
  for (const tipo of tipi) {
    const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: Number(process.env.FITTO) || 1, hasTouch: dito }), p = await c.newPage(), guai = [];
    p.on('pageerror', (e) => guai.push(e.message)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader|404|AudioContext|Invalid keyframe|vibrate/i.test(m.text())) guai.push(m.text().slice(0, 200)); });
    const posto = GIOCO && LUOGHI.cantina_ferri.enigmi.find((q) => q.tipi.includes(tipo));
    if (GIOCO) {
      await p.route('**/js/ui.js*', (q) => { const f = fs.readFileSync(path.join(R, 'js/ui.js'), 'utf8'), k = 'function render(){'; q.fulfill({ contentType: 'text/javascript', body: f.replace(k, 'window.__x={APP,S,vista5,render:()=>render()};' + k) }); });
      await p.goto(`${base}/index.html?locale&campagna=v2&demo=scena&id=c02_ferri&giocatori=3&lotta=0`);
      await p.waitForFunction(() => window.__x && window.__x.S()?.combat5e?.scontro?.esplora, null, { timeout: 90000 });
      await p.evaluate(([q, t, l]) => { const x = window.__x, s = x.S().combat5e.scontro, c = s.creature[s.ordine[s.idx]], w = s.esplora.enigmi[q.id], dove = { scolo: [6, 8], banco: [5, 1], chiusa: [9, 2] }[q.id];
        w.tipo = t; w.liv = l; w.seme = 3; s.esplora.scoperte = ['a', 'c', 'e', 'g']; s.esplora.indizi = 1; for (const p of s.esplora.porte) if ('345'.includes(p.id)) { p.aperta = true; s.mappa.celle[p.y][p.x] = 0; } [c.x, c.y] = dove; x.render(); }, [posto, tipo, liv]);
      await p.waitForTimeout(2500); await p.screenshot({ path: `${OUT}/${tipo}-0.png` });
      await p.locator(`[data-u="s5e:eni:${posto.id}"]:visible`).first().click();
      await p.evaluate((id) => Object.defineProperty(window, '__e', { get: () => window.__x.S().combat5e.scontro.esplora.enigmi[id].e }), posto.id);
    } else await p.goto(`${base}/enigmi.html?tipo=${tipo}&liv=${liv}&seme=${process.env.SEME || 3}`);
    await p.waitForSelector('#enigma.pronto', { timeout: 60000 }); await p.waitForTimeout(900);
    await p.screenshot({ path: `${OUT}/${tipo}-1.png` });
    const cdp = dito ? await c.newCDPSession(p) : null;
    const giu = (x, y) => (dito ? cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }) : p.mouse.move(x, y).then(() => p.mouse.down()));
    const va = (x, y) => (dito ? cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }) : p.mouse.move(x, y));
    const su = () => (dito ? cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) : p.mouse.up());
    const tocco = async (q) => { await giu(q.x, q.y); await su(); };
    const tira = async (a, z) => { await giu(a.x, a.y); for (let i = 1; i <= 8; i++) await va(a.x + (z.x - a.x) * i / 8, a.y + (z.y - a.y) * i / 8); await su(); };
    /* dal mondo della scena allo schermo: chiave e valore di userData, più uno scarto */
    const dove = (chi, sc = [0, 0, 0]) => p.evaluate(([chi2, sc2]) => { const S = SQ_ENIGMI.scena(), T = THREE; let o = null; S.mondo.updateMatrixWorld(true); S.mondo.traverse((x) => { const u = x.userData.m || x.userData; if (!o && Object.keys(chi2).every((k) => u[k] === chi2[k])) o = x; }); const w = o ? o.localToWorld(new T.Vector3(...sc2)) : new T.Vector3(...sc2), q = w.clone().project(S.camera), r = document.querySelector('.en-scena').getBoundingClientRect(); return { x: r.left + (q.x + 1) / 2 * r.width, y: r.top + (1 - q.y) / 2 * r.height }; }, [chi, sc]);
    const mano = {
      tubi: async (m) => tocco(await dove({ c: m.c }, [0, 0, 0.3])), lampade: async (m) => tocco(await dove({ c: m.c }, [0, 0, 0.4])), bilancia: async (m) => tocco(await dove({ i: m.i }, [0, 0.25, 0.3])),
      catenaccio: async (m, d) => { const f = d.f[m.i], q = m.a - f[f[0] ? 2 : 1], a = await dove({ i: m.i }, [0, 0, 0.4]), z = await dove({ i: m.i }, f[0] ? [0, -q, 0.4] : [q, 0, 0.4]); await tira(a, z); },
      anelli: async (m, d) => { const r = [1.08, 1.86, 2.64][m.i], a = -m.v * Math.PI * 2 / d.sett * 0.8; await tira(await dove({ no: 1 }, [r, 0, 0.45]), await dove({ no: 1 }, [Math.cos(a) * r, Math.sin(a) * r, 0.45])); },
      mosaico: async (m) => tira(await dove({ posto: m.a }, [0, 0, 0.25]), await dove({ posto: m.b }, [0, 0, 0.25])),
      ingranaggi: async (m, d) => tira(await dove({ i: m.i }, [0, 0, 0.2]), m.p < 0 ? await dove({ no: 1 }, [4.2, 0, 0.2]) : await dove({ perno: m.p }, [0, 0, 0.3])),
      ampolle: async (m) => tira(await dove({ v: m.da }, [0, 1.2, 0.7]), await dove({ v: m.a }, [0, 1.2, 0.7])),
      combinazione: async (m, d) => { for (let i = 0; i < d.n; i++) for (let k = 0; k < d.k; k++) { if ((await p.evaluate(() => SQ_ENIGMI.scena().scelta()))[i] === m.c[i]) break; await tocco(await dove({ r: i }, [0, 0.5, 1])); await p.waitForTimeout(300); } await p.click('[data-en=prova]'); },
      scrigno: async (m) => { for (let k = 0; k < 16; k++) { const v = await p.evaluate((f) => { const S = SQ_ENIGMI.scena(); let o; S.mondo.updateMatrixWorld(true); S.mondo.traverse((x) => { if (x.userData.m && x.userData.m.f === f) o = x; }); const n = new THREE.Vector3(0, 0, 1).transformDirection(o.matrixWorld); return [n.x, n.y, n.z]; }, m.f); if (v[2] > 0.75) break; const x0 = W * 0.65, y0 = H * 0.5, l = Math.hypot(v[0], v[1]) || 1; await tira({ x: x0, y: y0 }, { x: x0 - (v[0] / l || 1) * 70, y: y0 + (v[1] / l) * 70 }); await p.waitForTimeout(500); } await tocco(await dove({ f: m.f }, [0, 0, 0.2])); }
    };
    let n = 0, uguali = 0, gesti = 1;
    for (; n < 40 && uguali < 3; n++) {
      const e = await p.evaluate(() => JSON.parse(JSON.stringify(window.__e))); if (e.fatto) break;
      /* mosse finite: un altro gesto (quello del giro dopo lo dà la prova) */
      if (GIOCO && await p.evaluate((id) => { const x = window.__x, s = x.S().combat5e.scontro, w = s.esplora.enigmi[id].mani[x.APP.enigma?.chi], serve = !w || !w.n; if (serve && !s.turno.azione) { s.turno.azioni = 1; s.turno.azione = true; x.render(); } return serve; }, posto.id)) { await p.screenshot({ path: `${OUT}/${tipo}-f.png` }); await p.locator('[data-en="gesto"]').click(); gesti++; continue; }
      await mano[tipo](E.prossima(e), e.d); await p.waitForTimeout(tipo === 'ampolle' ? 1700 : 500);
      if (n === 1) await p.screenshot({ path: `${OUT}/${tipo}-2.png` });
      if (await p.evaluate((x) => JSON.stringify(window.__e.d) === x, JSON.stringify(e.d))) uguali++; else uguali = 0;
    }
    const e = await p.evaluate(() => window.__e); await p.waitForTimeout(1300); await p.screenshot({ path: `${OUT}/${tipo}-3.png` });
    let premio = '';
    if (GIOCO && e.fatto) {
      await p.waitForSelector('.en-carta.on', { timeout: 20000 }); await p.screenshot({ path: `${OUT}/${tipo}-4.png` });
      await p.locator('.en-carta [data-en="lascia"]').click(); await p.waitForTimeout(1500);
      premio = await p.evaluate((id) => { const x = window.__x.S().combat5e.scontro.esplora; return `${document.body.classList.contains('con-enigma') ? 'NON si chiude' : 'chiuso'}, indizi ${x.indizi}, porta 1 ${x.porte.find((q) => q.id === '1').aperta ? 'aperta' : 'chiusa'}`; }, posto.id);
      await p.screenshot({ path: `${OUT}/${tipo}-5.png` });
    }
    if (!e.fatto || guai.length || /NON/.test(premio)) male++;
    console.log(`${tipo}: ${e.fatto ? 'risolto' : 'NON risolto'} in ${e.mosse} mosse${GIOCO ? `, ${gesti} gesti; ${premio}` : ''}${guai.length ? ' · ' + [...new Set(guai)].slice(0, 3).join(' | ') : ''}`);
    await c.close();
  }
  await b.close(); s.close(); process.exitCode = male ? 1 : 0;
})();
