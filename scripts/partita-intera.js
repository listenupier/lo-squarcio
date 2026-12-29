/* La campagna intera giocata nel browser da tre telefoni collegati (o quanti ne dice tel=N, fino a otto), dalla creazione dell'eroe al finale, a tocchi: gli stessi pulsanti che premono le persone.
   Con da=N riprende dalla copia che una partita di prima ha lasciato all'inizio del capitolo N.
   Uso: NODE_PATH=$(npm root -g) node scripts/partita-intera.js [cap=N] [da=N] [seme=N] [veloce=N] [minuti=N] [tel=N] [peer]
   cap: si ferma dopo quel capitolo (24). da: comincia da quel capitolo, con eroi cresciuti a quel livello. veloce: quante volte più svelto dell'orologio (6).
   In uno scontro ognuno tocca il nemico o la casella, come sulla mappa; i dadi sono veri, quindi si può perdere e riprovare.
   Esce con 1 se una pagina dà errore, se i telefoni non vedono la stessa partita o se tutto resta fermo. Foto in /tmp/partita (/tmp/partita-N se i telefoni non sono tre). */
'use strict';
const MANI = require('./mani-giochi.js'), { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const arg = (n, d) => { const a = process.argv.find((x) => x.startsWith(n + '=')); return a ? +a.slice(n.length + 1) : d; };
const FINE = arg('cap', 24), DA = arg('da', 1), VELOCE = arg('veloce', 6), MINUTI = arg('minuti', 30), TEL = Math.min(8, arg('tel', 3)), VERA = process.argv.includes('peer');
const R = path.join(__dirname, '..'), FOTO = TEL === 3 ? '/tmp/partita' : '/tmp/partita-' + TEL, T = { js: 'text/javascript', css: 'text/css', html: 'text/html', svg: 'image/svg+xml', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg' };
fs.mkdirSync(FOTO, { recursive: true });

/* il tempo del gioco corre: timer, orologio e fotogrammi vanno tutti alla stessa velocità */
const CORRI = ([k, inizio]) => { // tutti dallo stesso istante: chi apre dopo non deve restare indietro di minuti, i giochi a tempo si guardano l'orologio
  const D = Date.now.bind(Date), P = performance.now.bind(performance), p0 = P(), st = window.setTimeout.bind(window), si = window.setInterval.bind(window), raf = window.requestAnimationFrame.bind(window);
  Date.now = () => Math.round(inizio + (D() - inizio) * k); performance.now = () => p0 + (P() - p0) * k;
  window.setTimeout = (f, t, ...a) => st(f, (t || 0) / k, ...a); window.setInterval = (f, t, ...a) => si(f, Math.max(4, (t || 0) / k), ...a); window.requestAnimationFrame = (f) => st(() => raf(() => f(performance.now())), 120); // otto disegni al secondo: tre schermi nello stesso computer, e qui contano le regole
  window.__vero = si;
};

/* Una persona davanti al suo telefono: ogni volta guarda che cosa c'è sullo schermo e tocca la cosa sensata. */
const PERSONA = (seme) => {
  const X = window.__x, C = window.SQ_C, L5 = window.SQ_LIVE5E, vede = (e) => e && !e.disabled && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  const $ = (s) => [...document.querySelectorAll(s)].find(vede), tocca = (s) => { const e = typeof s === 'string' ? $(s) : s; if (!e) return false; e.click(); return true; };
  const conta = (window.__conta = { voti: 0, scontri: 0, turni: 0, giochi: 0, luoghi: 0, sconfitte: 0, colpi: 0, passi: 0, porte: 0, cose: 0, domande: 0, indizi: 0, gesti: 0, doni: 0, doniAmici: 0 }), gia = {};
  const dado = (n, t) => { let h = seme; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % n; };
  let ultimo = 0, turnoMio = '';
  const mossa = () => {
    const S = X.APP.S; if (!S?.c) return; const c = S.c, io = S.membri.find((i) => S.pgs[i]?.owner === X.DEV), p = S.pgs[io];
    if (tocca('[data-u=prologo_via]')) return;
    const ov = document.querySelector('#ov.on'); if (ov) { if (!tocca('#ov .ov-avanti')) ov.click(); return; }
    if (tocca('[data-u^="aiuto_ok"]')) return;
    if (X.APP.tab !== 'gioco') return void tocca('[data-u="tab:gioco"]');
    if (c.fase === 'epilogo') return;
    if (S.combat5e) return scontro(S, io);
    if (c.fase === 'citta') { if (!c.pronti?.[io]) cresci(p) || tocca(`[data-a*='"pronto"']`); return; }
    if (C.gioco(S) || $('#squadra [data-g=avanti]')) { const k = 'g' + c.scena; if (!gia[k]) { gia[k] = 1; conta.giochi++; } tocca('#squadra [data-g=avanti]'); return; } // le mosse le fa MANI
    if (C.luogo(S)) return luogo(S, io);
    if (c.fase === 'scena' && c.esito) { tocca(`[data-a*='"avanti"']`); return; }
    if (c.fase === 'scena') { if (io in c.voti) return; const l = C.scelte(S, C.scena(S)), o = l[dado(l.length, c.scena)], b = $(`.scelta-fascia[data-a*='"v":${o.i}}']`); if (tocca(b)) conta.voti++; return; }
    tocca(`[data-a*='"voto"']`) || tocca(`[data-a*='"avanti"']`);
  };
  /* al campo si prende quello che viene offerto: strada, magie nuove, notte */
  const cresci = (p) => { for (const s of ['[data-u^="strada:"]', '[data-u^="crescita:"]', '[data-u^="impara:"]', '[data-u^="notte:"]']) { const b = $(s), k = b && b.dataset.u + ':' + X.APP.S.c.cap; if (b && !gia[k]) { gia[k] = 1; b.click(); return true; } } return false; };
  const luogo = (S, io) => {
    const k = 'l' + S.c.scena; if (!gia[k]) { gia[k] = 1; conta.luoghi++; }
    const L = (r) => [...document.querySelectorAll('[data-l]')].filter(vede).find((b) => b.dataset.l.startsWith(r));
    if (tocca(L('comincia')) || tocca(L('dillo'))) return;
    const calma = L('calma'); if (calma && !gia[k + calma.dataset.l]) { gia[k + calma.dataset.l] = 1; return void calma.click(); }
    if (tocca(L('vota'))) return;
    const n = Object.keys(gia).filter((x) => x.startsWith(k + 'calma')).length, pt = [...document.querySelectorAll('.lg-p:not(.fatto):not(.cassa)')].find((e) => !gia[k + 'p' + e.dataset.p]);
    if (pt && n < 3) { gia[k + 'p' + pt.dataset.p] = 1; return void pt.click(); }
    if (tocca(L('chiudi')) && !gia[k + 'via']) return; gia[k + 'via'] = 1; tocca('.lg-via');
  };
  const scontro = (S, io) => {
    const v = L5.vista(S, X.DEV), st = S.combat5e, k = 's' + S.c.scena + S.c.cap + (S.c.ritorno?.volte || 0); if (!gia[k]) { gia[k] = 1; conta.scontri++; if (S.c.ritorno?.volte) conta.sconfitte++; }
    if (S.c.ritorno?.volte && gia.dove && gia.dove.k !== k) (conta.persi = conta.persi || []).push(gia.dove.t); // dove si è perso: scopo, giro, chi era in piedi e quanta vita
    { const q = st && st.scontro; if (q) gia.dove = { k, t: `${q.esplora ? q.esplora.luogo + ' scopo ' + q.esplora.passo + ' pezzi ' + q.esplora.trovati + '+' + q.esplora.messi + '/' + q.esplora.serve + ' mancano ' + q.esplora.punti.filter((o) => o.pieno && !o.fatto).map((o) => o.id).join() + ' prima ' + (window.SQ_ESPLORA5E.mete(q)[0] || []).map((o) => o.id).join() + ' chiuse ' + q.esplora.porte.filter((o) => !o.aperta).map((o) => o.id).join() + ' allarme ' + q.esplora.allarme : 'scontro'} giro ${q.round}: ${Object.values(q.creature).map((o) => (o.lato === 'pg' ? 'eroe ' : o.id + ' ') + Math.max(0, o.hp) + '/' + o.hpMax).join(', ')}` }; }
    if (!v || !v.tuoTurno) return; const s = st.scontro, me = s.creature[io] || Object.values(s.creature).find((q) => q.id === io), g = s.round + ':' + s.turno?.id + ':' + s.indice;
    if (g !== turnoMio) { turnoMio = g; conta.turni++; gia.mosse = 0; }
    if (gia.mosse++ > 14) return void tocca('[data-u="s5e:fine"]');
    const G = window.SQ_GRIGLIA5E, nem = Object.values(s.creature).filter((o) => o.lato === 'mostri' && o.stato === 'attivo').sort((a, b) => G.distanza(a, me) - G.distanza(b, me)), at = v.celleAttacco || [], mv = v.celleMovimento || [];
    // l'abilità speciale, una volta a turno: prima il pulsante, poi un compagno (o il nemico); da soli, su di sé
    if (!s.esplora && gia.dono !== g) { gia.dono = g; gia.donoSu = tocca('.sv4-dono button:not(.no)') ? 1 : 0; if (gia.donoSu) return; }
    if (me.donoGiro === s.round) { if (gia.donoSu) { gia.donoSu = 0; conta.doni++; if (gia.donoAmico) conta.doniAmici++; } } // si conta quello che il gioco ha accettato, non il tocco
    else if (gia.donoSu && gia.donoSu++ < 12) { // il primo tocco sceglie, il secondo conferma
      const q = at.find((o) => o.x !== me.x || o.y !== me.y) || at[0]; if (!q) return;
      gia.donoAmico = Object.values(s.creature).some((o) => o.lato === 'pg' && o.id !== io && o.x === q.x && o.y === q.y); return X.toccaMappa({ x: q.x, y: q.y });
    }
    // una volta per luogo si scrive al Master, si aspetta che risponda e si tira: come farebbe chi ha un'idea sua
    const st5 = s.esplora && !s.finito && (gia['idea' + s.esplora.luogo] = gia['idea' + s.esplora.luogo] || { fase: 0, t: 0 });
    if (st5 && st5.fase < 3 && s.turno.azione) {
      if (st5.fase === 0) { if (tocca('[data-u="s5e_pannello:master"]')) st5.fase = 1; else st5.fase = 3; return; }
      const casella = document.querySelector('#ai-ask');
      if (st5.fase === 1) { if (!casella) { st5.fase = 3; return; } casella.value = 'ascolto se arriva qualcuno'; st5.fase = 2; conta.idee = (conta.idee || 0) + 1; return void tocca('[data-u="stanza_fai"]'); }
      if (tocca('.sv4-foglio [data-u^="s5e:ges:libero"]')) { conta.idee2 = (conta.idee2 || 0) + 1; st5.fase = 3; return; }
      if (st5.t++ < 25) return; st5.fase = 3;
    }
    if (document.querySelector('.sv4-foglio')) { tocca('.sv4-foglio .sv4-x'); return; }
    const su = (q) => X.toccaMappa(q), bersaglio = nem.find((n) => at.some((q) => q.x === n.x && q.y === n.y));
    if (s.esplora && tocca('[data-u^="s5e:pie:"]')) { conta.pieni = (conta.pieni || 0) + 1; return; } // il colpo pieno si sceglie subito
    if (s.esplora && gia.ind !== g && tocca('[data-u="s5e:ind:"]')) { gia.ind = g; conta.indizi++; return; } // un indizio del gruppo salva la prova appena mancata
    if (s.esplora && s.turno.azione && tocca('[data-u^="s5e:ges:solleva"]')) { conta.gesti++; return; } // chi va tenuto in piedi viene prima di tutto
    const giu = s.esplora && s.esplora.giu && s.turno.azione && Object.values(s.creature).find((o) => o.protetto), corri = giu && G.distanza(giu, me) > 1 && mv.filter((q) => G.distanza(q, giu) <= 1)[0];
    if (corri) return su({ x: corri.x, y: corri.y });
    const fuga = s.esplora && (window.SQ_ESPLORA5E.passo(s) || {}).tipo === 'arriva'; // quando si deve scappare si scappa: chi non è ancora arrivato si muove prima di colpire
    /* nelle stanze metà del gruppo pensa allo scopo (cerca, lavora, porta) e colpisce solo chi gli sta addosso; l'altra metà copre. Tutti a picchiare il capo non è come giocano le persone */
    const scopo = s.esplora && Object.values(s.creature).filter((o) => o.lato === 'pg' && !o.protetto && o.stato === 'attivo').findIndex((o) => o.id === me.id) % 2 === 0 && !(nem[0] && G.distanza(nem[0], me) <= 1);
    if (bersaglio && !scopo && !(fuga && !gia['via' + g + s.round] && (gia['via' + g + s.round] = 1) && window.SQ_COMBAT5E.passiDisponibili(s, me) > 0)) { conta.colpi++; return su({ x: bersaglio.x, y: bersaglio.y }); }
    /* dove si arriva a piedi adesso: una cosa dietro una porta che si è richiusa non è una meta, prima si riapre la porta */
    const piedi = new Set([me.x + ',' + me.y]), onda = [[me.x, me.y]];
    if (s.esplora) while (onda.length) { const [x, y] = onda.pop(); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const h = (x + i) + ',' + (y + j); if ((s.mappa.celle[y + j] || [])[x + i] === 0 && !piedi.has(h)) { piedi.add(h); onda.push([x + i, y + j]); } } }
    /* quanta strada c'è a piedi, non in linea d'aria: oltre un muro si è vicini ma non si arriva mai */
    const strade = {}, lungo = (q, a) => { const k = a.x + ',' + a.y, l = strade[k] = strade[k] || (() => { const d = { [k]: 0 }, f = [a]; for (const c of f) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const h = (c.x + i) + ',' + (c.y + j); if (!(h in d) && (s.mappa.celle[c.y + j] || [])[c.x + i] === 0) { d[h] = d[c.x + ',' + c.y] + 1; f.push({ x: c.x + i, y: c.y + j }); } } return d; })(); return l[q.x + ',' + q.y] ?? 99; };
    const ciSiArriva = (o) => o.celle.some((c) => [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => piedi.has((c.x + i) + ',' + (c.y + j)))));
    // luoghi a stanze: prima il pulsante di quello che si ha accanto, poi due tocchi su dove si vuole andare
    if (s.esplora) for (const gruppo of window.SQ_ESPLORA5E.mete(s)) {
      const E5 = window.SQ_ESPLORA5E, su1 = (o) => o.celle.some((c) => c.x === me.x && c.y === me.y), qui = gruppo.filter((o) => (o.tipo === 'arrivo' ? su1(o) : E5.accanto(me, o.celle)));
      for (const o of qui) if (o.tipo === 'persona' && s.turno.azione && tocca(`[data-u="s5e:dom:${o.id}:${dado(2, g)}"]`)) { conta.domande++; return; }
      /* a una scelta si risponde con una delle vie che si vedono: quante sono cambia da un luogo all'altro */
      for (const o of qui) if (o.tipo === 'scelta') { const b = [...document.querySelectorAll(`[data-u^="s5e:sce:${o.id}:"]`)].filter(vede); if (b.length && tocca(b[dado(b.length, k)])) { conta.cose++; return; } }
      for (const o of qui) if (tocca(`[data-u="s5e:${o.tipo === 'porta' ? 'por' : o.tipo === 'scelta' ? 'sce' : 'esa'}:${o.id}${o.tipo === 'scelta' ? ':' + dado(4, k) : ''}"]`)) { conta[o.tipo === 'porta' ? 'porte' : 'cose']++; return; }
      if (qui.some((o) => o.tipo !== 'porta')) break; // gli serve un'azione del prossimo giro: aspetta lì, non va avanti e indietro
      /* una porta può sbattere alle spalle: se sei tocchi non lo muovono, quella meta è chiusa fuori e si passa alla prossima */
      const prova = (q) => `ferma${s.round}${me.x},${me.y}${q.tipo}${q.id}`, o = gruppo.filter((q) => !qui.includes(q) && ciSiArriva(q) && (gia[prova(q)] || 0) < 6).sort((q, r) => G.distanza(q.celle[0], me) - G.distanza(r.celle[0], me))[0];
      if (o && !(E5.sguardo(s) && dado(3, 'fermo' + g)) && window.SQ_COMBAT5E.passiDisponibili(s, me) > 0) { // quando il luogo guarda due su tre si ricordano di stare fermi
        /* un arrivo è una zona: si va sulla sua casella libera più vicina, un passo alla volta se è lontana */
        const libera = o.tipo === 'arrivo' && o.celle.filter((c) => !Object.values(s.creature).some((x) => x.x === c.x && x.y === c.y)).sort((q, r) => G.distanza(q, me) - G.distanza(r, me))[0];
        const c = libera ? mv.find((q) => q.x === libera.x && q.y === libera.y) || mv.slice().sort((q, r) => lungo(q, libera) - lungo(r, libera))[0] : o.celle[0];
        if (c) { gia[prova(o)] = (gia[prova(o)] || 0) + 1; return su({ x: c.x, y: c.y }); }
      }
    }
    if (bersaglio && scopo) { conta.colpi++; return su({ x: bersaglio.x, y: bersaglio.y }); }
    // i gesti dei luoghi a stanze: uno a caso fra quelli proposti (sbarra la porta solo chi è malconcio, se no chiude fuori i compagni), una volta per turno, come farebbe chi li prova
    const ges = s.turno.azione && !gia['ges' + g] && [...document.querySelectorAll('[data-u^="s5e:ges:"]')].filter((e) => vede(e) && (!/sbarra/.test(e.dataset.u) || me.hp < me.hpMax / 2)); gia['ges' + g] = 1;
    if (ges && ges.length) { conta.gesti++; return void ges[dado(ges.length, g)].click(); }
    const d = nem[0] && G.distanza(nem[0], me), casella = nem[0] && mv.map((q) => ({ x: q.x, y: q.y, d: G.distanza(q, nem[0]) })).sort((a, b) => a.d - b.d)[0];
    if (casella && casella.d < d && (s.turno.azione || s.turno.attacchiRimasti > 0)) { conta.passi++; return su(gia.cas = casella); }
    tocca('[data-u="s5e:fine"]');
  };
  window.__mani = window.__vero(() => { try { mossa(); } catch (e) { (window.__guai = window.__guai || {})[e.message] = e.stack; } }, 90 + seme * 7);
};

const srv = http.createServer((q, r) => fs.readFile(path.join(R, decodeURIComponent(q.url.split('?')[0])), (e, b) => {
  if (e) { r.writeHead(404); return r.end(); }
  if (/js\/ui\.js/.test(q.url)) b = b.toString().replace('/* ---------- avvio ---------- */', 'window.__x={APP,DEV,entra,cambiato,manda,render,toccaMappa:(q)=>{manda({type:"s5e",k:"tocca",x:q.x,y:q.y});render()}};');
  r.writeHead(200, { 'content-type': T[q.url.split('?')[0].split('.').pop()] || 'application/octet-stream' }); r.end(b);
}));
process.on('unhandledRejection', (e) => { console.log('KO  passo saltato:', e.message.slice(0, 500)); process.exit(1); });
srv.listen(0, async () => {
  /* oltre tre telefoni la mappa 3D resta spenta: otto disegnate insieme finiscono la memoria del computer, e qui contano le regole */
  const b = await chromium.launch(TEL > 3 ? { args: ['--disable-3d-apis'] } : {}), U = `http://localhost:${srv.address().port}/index.html?campagna=v2${VERA ? '' : '&locale'}`, errori = new Map(), t0 = Date.now();
  const uno = VERA ? null : await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const apri = async (i, x = '') => { const p = await (uno || await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce' })).newPage(); p.on('pageerror', (e) => errori.set(`telefono ${i + 1}: ${e.message}`, e.stack)); await p.addInitScript(CORRI, [VELOCE, t0]); await p.goto(`${U}&slot=t${i}${x}`); await p.waitForFunction(() => window.__x); return p; };
  const tel = [], premi = (p, q) => p.locator(q).first().click({ timeout: 15000 });
  const foto = (p, n) => p.screenshot({ path: `${FOTO}/${n}.jpg`, type: 'jpeg', quality: 70 }).catch(() => {});
  /* 1. ognuno crea il suo eroe, passo per passo; il primo apre il tavolo, gli altri entrano dal link d'invito */
  let codice = '';
  for (let i = 0; i < TEL; i++) {
    const p = await apri(i, codice && '&t=' + codice); tel.push(p);
    if (i && !VERA) await p.evaluate((c) => window.__x.entra(c), codice); // sulla rete vera il link d'invito fa entrare da solo; nella prova locale quella porta non c'è
    if (i) await p.waitForFunction(() => window.__x.APP.S, null, { timeout: 25000 });
    await foto(p, `entra-${i + 1}`);
    if (!await p.locator('.c5-via').first().isVisible().catch(() => false)) await premi(p, i ? '[data-u=nuovo_pg],[data-u="tab:scheda"]' : '[data-u=nuovo_pg]');
    await p.waitForTimeout(400);
    for (let k = 0; k < 8 && !await p.locator('#pn').isVisible().catch(() => false); k++) { const c = p.locator('.c5-link', { hasText: 'A caso' }).first(); if (await c.isVisible().catch(() => false)) await c.click(); await premi(p, '.c5-via'); await p.waitForTimeout(150); }
    await p.fill('#pn', ['Ada', 'Bruno', 'Ciro', 'Dora', 'Elio', 'Fosca', 'Gino', 'Ida'][i]); await foto(p, `crea-${i + 1}`);
    await premi(p, i ? '.c5-via' : '.c5-amici'); await p.waitForFunction((n) => window.__x.APP.S?.membri.length === n, i + 1, { timeout: 15000 });
    codice = codice || await p.evaluate(() => window.__x.APP.code);
  }
  console.log('tavolo', codice, await tel[0].evaluate(() => { const S = window.__x.APP.S; return S.membri.map((i) => `${S.pgs[i].nome} (${S.pgs[i].razza}, ${S.pgs[i].classe})`).join(', '); }));
  /* ogni capitolo lascia una copia della partita: da=N la riprende, con gli eroi di allora in mano ai telefoni di adesso (devono essere altrettanti) */
  if (DA > 1) {
    const vecchia = JSON.parse(fs.readFileSync(`${FOTO}/cap-${String(DA).padStart(2, '0')}.json`)), dev = await Promise.all(tel.map((p) => p.evaluate(() => window.__x.DEV)));
    vecchia.membri.forEach((id, i) => { vecchia.pgs[id].owner = dev[i]; }); delete vecchia.assenti;
    await tel[0].evaluate((S) => { const x = window.__x; S.codice = x.APP.S.codice; S.rev = x.APP.S.rev + 1; x.APP.S = S; x.cambiato(); }, vecchia);
    await Promise.all(tel.map((p, i) => p.evaluate(async ([id, cap]) => { const A = window.__x.APP; for (let k = 0; k < 200 && A.S.c.cap !== cap; k++) await new Promise((r) => window.setTimeout(r, 100)); A.miei = { [id]: A.S.pgs[id] }; A.mio = id; A.tab = 'gioco'; window.__x.render(); }, [vecchia.membri[i], vecchia.c.cap])));
  }
  /* 2. tutti giocano finché non finisce */
  await Promise.all(tel.map((p, i) => p.evaluate(PERSONA, i))); await Promise.all(tel.map((p) => p.evaluate(MANI)));
  const STATO = () => { const S = window.__x.APP.S, c = S.c, q = S.combat5e; return { cap: c.cap + 1, fase: c.fase, scena: c.scena, esito: !!c.esito, s5: q ? q.scontro.round + '/' + q.scontro.indice : '', rev: S.rev, titolo: S.c.finale || null, voti: Object.keys(c.voti).length, mosse: (window.__x.APP.S.c.gioco||{}).n, pronti: Object.keys(c.pronti || {}).length, conta: window.__conta, tab: window.__x.APP.tab, guai: window.__guai, viste: c.percorso?.length, vita: S.membri.map((i) => S.pgs[i].hp).join('/'), livello: S.pgs[S.membri[0]]?.livello }; };
  let prima = '', fermo = Date.now(), cap = 0, visto = '', ko = 0, fine = null;
  while (Date.now() - t0 < MINUTI * 60000) {
    await new Promise((r) => setTimeout(r, 500));
    const s = await Promise.all(tel.map((p) => p.evaluate(STATO))), k = JSON.stringify([s[0].cap, s[0].fase, s[0].scena, s[0].esito, s[0].s5, s[0].voti, s[0].pronti, s[0].mosse, s[0].conta]);
    if (process.env.PARLA && s[0].scena !== visto) { visto = s[0].scena; console.log('  ', Math.round((Date.now() - t0) / 1000) + 's', visto, s[0].fase, s[0].vita); }
    if (s[0].cap !== cap) { cap = s[0].cap; fs.writeFileSync(`${FOTO}/cap-${String(cap).padStart(2, '0')}.json`, await tel[0].evaluate(() => JSON.stringify(window.__x.APP.S))); console.log(`capitolo ${cap}  ${Math.round((Date.now() - t0) / 1000)}s  livello ${s[0].livello}  vita ${s[0].vita}  ${JSON.stringify(s[0].conta)}`); await Promise.all(tel.map((p, i) => foto(p, `cap-${String(cap).padStart(2, '0')}-${i + 1}`))); }
    if (s[0].fase === 'epilogo' || cap > FINE) { fine = s; break; }
    if (k !== prima) { prima = k; fermo = Date.now(); }
    else if (Date.now() - fermo > 60000) {
      ko++; console.log('KO  tutto fermo', JSON.stringify(s));
      for (const p of tel) console.log('   gioco e assenti:', await p.evaluate(() => { const x = window.__x.APP; return JSON.stringify([x.S.c.gioco, x.S.assenti, x.mio, Date.now()]).slice(0, 900); }));
      for (const [i, p] of tel.entries()) { await foto(p, `fermo-${i + 1}`); console.log(`   telefono ${i + 1}:`, await p.evaluate(() => [...document.querySelectorAll('button')].filter((e) => !e.disabled && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })).map((e) => (e.dataset.a || e.dataset.u || e.dataset.l || e.dataset.g || e.className) + '=' + e.textContent.trim().slice(0, 24)).slice(0, 14).join(' | '))); }
      break;
    }
  }
  /* le mani si fermano e i telefoni indietro finiscono di leggere gli stati in coda: contano solo le partite che restano diverse */
  await Promise.all(tel.map((p) => p.evaluate(() => clearInterval(window.__mani))));
  const dove = (x) => [x.cap, x.fase, x.scena, x.titolo].join(), t1 = Date.now(); let u;
  do { await new Promise((r) => setTimeout(r, 1500)); u = await Promise.all(tel.map((p) => p.evaluate(STATO))); } while (new Set(u.map(dove)).size > 1 && Date.now() - t1 < 25000);
  if (process.env.PARLA) console.log(`   allineati in ${Date.now() - t1} ms, copie`, u.map((x) => x.rev).join(' '), 'stato di', await tel[0].evaluate(() => JSON.stringify(window.__x.APP.S).length), 'caratteri');
  await Promise.all(tel.map((p, i) => foto(p, `fine-${i + 1}`)));
  if (new Set(u.map(dove)).size > 1) { ko++; console.log('KO  i telefoni non vedono la stessa partita', JSON.stringify(u)); }
  if (!fine) fs.writeFileSync(`${FOTO}/ultima${arg("seme", 0) || ""}.json`, await tel[0].evaluate(() => JSON.stringify(window.__x.APP.S))); // per capire dove si è rimasti
  if (!fine && !ko) { ko++; console.log(`KO  ${MINUTI} minuti non bastano`, JSON.stringify(u[0])); }
  for (const x of u) for (const [m, st] of Object.entries(x.guai || {})) { ko++; console.log('KO  mano:', m, String(st).slice(0, 300)); }
  for (const [e, s] of errori) { ko++; console.log('KO ', e, String(s).slice(0, 400)); }
  console.log(`${ko ? 'KO ' : 'ok '} capitolo ${u[0].cap}, ${u[0].fase}${u[0].titolo ? ', finale ' + u[0].titolo : ''}, ${Math.round((Date.now() - t0) / 1000)}s`, JSON.stringify(u.map((x) => x.conta)));
  await b.close(); srv.close(); process.exitCode = ko ? 1 : 0;
});
