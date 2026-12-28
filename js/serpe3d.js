/* Veyrn, il serpente col fiore al posto della testa: lo scheletro è una catena di ossa dalla coda alla testa, più quattro per i lembi della bocca.
   Una posa è la strada che fa il corpo (un punto per osso), dove guarda la testa e quanto sono aperti i lembi.
   Forma e pelle nascono da scripts/personaggi3d/veyrn.py. */
(function (root) {
  'use strict';
  const C = () => root.SQ_CORPO3D || (typeof require === 'function' ? require('./corpo3d.js') : null);
  const OSSA = 28, LEMBI = 4, LUNGO = 3.7, PASSO = LUNGO / (OSSA - 1), TERRA = -0.5; // le stesse di veyrn.py
  const meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], piu = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], per = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uno = (a) => per(a, 1 / (Math.hypot(...a) || 1));
  const fra = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), dolce = (t) => { const k = fra(t); return k * k * (3 - 2 * k); }, mista = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const molt = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const gira = (q, v) => { const t = per(croce(q, v), 2); return piu(piu(v, per(t, q[3])), croce(q, t)); };
  /* mezzo spessore del corpo all'osso i: serve per appoggiarlo a terra */
  const grosso = (i) => { const s = i * PASSO; return s < 1.1 ? 0.018 + 0.074 * dolce(s / 1.1) : 0.1; };
  /* quaternione dalle tre colonne: fianco, dorso, avanti */
  function daAssi(x, y, z) {
    const t = x[0] + y[1] + z[2];
    let q;
    if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; }
    else if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
    else if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
    else { const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; }
    const l = Math.hypot(...q); return q.map((v) => v / l);
  }
  /* curva morbida che passa per i punti dati, in tanti tratti piccoli */
  function curva(p, n = 10) {
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); }
    }
    o.push(p[p.length - 1]); return o;
  }
  /* lungo la strada, partendo dalla testa: un osso ogni PASSO; se la strada finisce, la coda continua dritta */
  function posa(strada, guarda, apre) {
    const v = strada.slice().reverse(), p = [v[0]]; let i = 0, qui = v[0];
    while (p.length < OSSA) {
      let manca = PASSO;
      while (i < v.length - 1) { const d = meno(v[i + 1], qui), l = Math.hypot(...d); if (l >= manca) { qui = piu(qui, per(d, manca / l)); manca = 0; break; } manca -= l; qui = v[++i]; }
      if (manca > 0) qui = piu(qui, per(uno(meno(v[v.length - 1], v[v.length - 2])), manca));
      p.push(qui);
    }
    return { p: p.reverse(), guarda, apre };
  }
  const unisci = (A, B, t) => ({ p: A.p.map((q, i) => mista(q, B.p[i], t)), guarda: mista(A.guarda, B.guarda, t), apre: mista(A.apre, B.apre, t) });
  /* dalla posa alle ossa. Le lunghezze si rimettono giuste a partire dalla testa, e niente scende sotto il pavimento */
  function piega(po, chi) {
    const n = OSSA, p = po.p.slice(), R = {}, P = {}, giu = (i, q) => [q[0], Math.max(q[1], TERRA + grosso(i)), q[2]];
    p[n - 1] = giu(n - 1, p[n - 1]);
    for (let i = n - 2; i >= 0; i--) {
      const a = p[i + 1], b = giu(i, piu(a, per(uno(meno(p[i], a)), PASSO))), y = fra(b[1] - a[1], -PASSO * 0.98, PASSO * 0.98), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1e-6, k = Math.sqrt(PASSO * PASSO - y * y) / l;
      p[i] = [a[0] + (b[0] - a[0]) * k, a[1] + y, a[2] + (b[2] - a[2]) * k];
    }
    let q = null;
    for (let i = 0; i < n; i++) {
      const g = uno(po.guarda), t = i === n - 1 ? g : uno(meno(i === n - 2 ? piu(p[n - 1], per(g, PASSO * 0.5)) : p[i + 1], p[Math.max(0, i - 1)])), k = Math.abs(t[1]); // dorso: in alto quando striscia, dietro quando è ritto
      const h = [0, 1 - k, -k * k], d = uno(meno(h, per(t, punto(h, t)))), f = daAssi(croce(d, t), d, t);
      q = f; R['v' + i] = q; P['v' + i] = p[i];
    }
    for (let k = 0; k < LEMBI; k++) { // ogni lembo gira attorno al suo cardine, verso fuori
      const a = Math.PI / 4 + k * Math.PI / 2, m = po.apre[k] * Math.PI / 360, O = chi.ossa, r = meno(O['lembo' + k][1], O['v' + (n - 1)][1]);
      R['lembo' + k] = molt(q, [-Math.cos(a) * Math.sin(m), Math.sin(a) * Math.sin(m), 0, Math.cos(m)]); P['lembo' + k] = piu(p[n - 1], gira(q, r));
    }
    return { sk: { R, P, O: chi.ossa, N: chi.nomi } };
  }

  /* ---------- le strade ---------- */
  /* due giri di spire, il secondo appoggiato sul primo; poi il collo che si alza dai punti dati */
  function spire(collo, stringe = 0) {
    const s = [], G = 2 * Math.PI, GIRI = 1.62, fine = 0.86 * Math.PI;
    for (let k = 0; k <= 60; k++) { const u = k / 60, a = fine - GIRI * G * (1 - u), su = dolce((u - 0.34) / 0.42), r = (0.375 - 0.03 * u - 0.115 * su) * (1 - 0.08 * stringe); s.push([Math.sin(a) * r, TERRA + 0.03 + 0.07 * dolce(u / 0.25) + 0.155 * su, Math.cos(a) * r - 0.02]); }
    const f = s[60], g = s[57]; return s.slice(0, 60).concat(curva([g, f, ...collo]).slice(10));
  }
  const RITTO = [[-0.06, -0.12, -0.20], [-0.10, 0.03, -0.15], [-0.02, 0.21, -0.13], [0.02, 0.38, -0.07], [0.01, 0.46, 0.05]];
  /* a = quanto è aperto il fiore: sotto 24 i petali si stringono sulla preda, sopra si rovesciano */
  const bocca = (a, t = 0, s = 0) => [0, 1, 2, 3].map((k) => (a < 24 ? 8 - (24 - a) * 3.4 : 8 + (a - 24) * 0.62) + s * Math.sin(t * 1.7 + k * 1.9));
  function attesa(ms, seme) { // la testa disegna piano un otto nell'aria, i lembi tremano
    const t = ms / 1000 + seme * 1.6, x = 0.045 * Math.sin(t * 0.9), z = 0.025 * Math.sin(t * 1.8), r = Math.sin(t * 1.6);
    return posa(spire(RITTO.map((p, i) => { const k = (i / 4) ** 1.5; return [p[0] + x * k, p[1] + 0.008 * r * k, p[2] + z * k]; }), 0.3 + 0.3 * r), [0.5 * x + 0.10 * Math.sin(t * 0.55), -0.10 + 0.04 * r, 1], bocca(24, t, 7));
  }
  /* striscia: la testa parte per prima, le spire restano dov'erano e si srotolano lungo la strada fatta. fatta = strada in altezze */
  const SPIRE = spire([[0, -0.3, -0.24]]).slice(0, 60);
  function corri(fatta) {
    const onda = 0.80, A = 0.15, w = (z) => 2 * Math.PI * (z + fatta) / onda, y = 0.05 * Math.sin(w(0) - 0.8), f = -fatta, s = [], n = Math.floor((fatta - 0.75) / 0.1);
    for (let k = 0; k <= Math.min(n, 36); k++) { const z = -0.35 - k * 0.1; s.unshift([A * Math.sin(w(z)) * (0.5 + 0.5 * dolce(k / 4)), TERRA + 0.1, z]); }
    const via = s.length ? [[-0.22, -0.34, f - 0.02], [-0.10, -0.40, f + 0.24], ...s] : [[-0.22, -0.34, f - 0.02], [-0.06, -0.40, Math.max(f, -0.34)]];
    const q = SPIRE.map((p) => [p[0], p[1], p[2] + f]);
    return posa(q.concat(curva([q[57], q[59], ...via, [0, -0.32, -0.16], [y * 0.4, -0.13, -0.05], [y, 0.05, -0.02], [y, 0.16, 0.10]], 5).slice(5)), [y, -0.22, 1], bocca(14));
  }
  /* si tira indietro e si apre, resta sospeso, scatta tutto disteso e chiude i lembi sulla preda; stringe due volte e torna. Urto a 0,37 */
  function colpo(u) {
    const c = (k) => C().curva(k, u);
    const collo = [
      c([[0, RITTO[0]], [0.24, [-0.05, -0.12, -0.21]], [0.37, [0.02, -0.12, -0.17]], [0.62, [0.01, -0.12, -0.19]], [1, RITTO[0]]]),
      c([[0, RITTO[1]], [0.24, [-0.13, 0.02, -0.25]], [0.30, [-0.13, 0.01, -0.27]], [0.37, [0.07, 0.02, 0.02]], [0.62, [0.03, 0.02, -0.06]], [1, RITTO[1]]]),
      c([[0, RITTO[2]], [0.24, [-0.05, 0.18, -0.32]], [0.30, [-0.05, 0.17, -0.35]], [0.37, [0.05, 0.05, 0.26]], [0.62, [0.07, 0.10, 0.12]], [1, RITTO[2]]]),
      c([[0, RITTO[3]], [0.24, [0.05, 0.36, -0.28]], [0.30, [0.05, 0.36, -0.32]], [0.37, [0.02, -0.02, 0.50]], [0.62, [0.03, 0.05, 0.33]], [1, RITTO[3]]]),
      c([[0, RITTO[4]], [0.24, [0.04, 0.44, -0.16]], [0.30, [0.04, 0.45, -0.21]], [0.37, [0, -0.08, 0.72]], [0.44, [0, -0.09, 0.70]], [0.50, [0.03, -0.06, 0.60]], [0.55, [-0.02, -0.07, 0.62]], [0.61, [0.02, -0.03, 0.50]], [1, RITTO[4]]])];
    const a = c([[0, 24], [0.20, 74], [0.30, 88], [0.355, 92], [0.39, 14], [0.60, 10], [0.68, 34], [1, 24]]);
    return posa(spire(collo, c([[0, 0.3], [0.25, 1], [0.37, -0.4], [0.5, 0.8], [0.6, 1], [1, 0.3]])), c([[0, [0, -0.10, 1]], [0.25, [0, -0.05, 1]], [0.37, [0, -0.22, 1]], [0.52, [0.12, -0.15, 1]], [1, [0, -0.10, 1]]]), bocca(a));
  }
  /* il collo scatta indietro come una frusta, i lembi si spalancano */
  function urto(w, d, ora, seme) {
    const A = attesa(ora, seme), n = OSSA;
    return { p: A.p.map((q, i) => { const k = fra((i - n * 0.6) / (n * 0.4)) ** 1.6 * w; return [q[0] + 0.16 * k, q[1] - 0.05 * k, q[2] - 0.30 * k]; }), guarda: mista(A.guarda, [0.45, 0.55, 0.8], 0.8 * w), apre: A.apre.map((a, k) => a + w * (30 + 10 * (k % 2))) };
  }
  /* si irrigidisce ritto, le spire si allentano, poi cade di lato lungo disteso; due sussulti, i lembi si afflosciano */
  const TERRA_STRADA = (() => { const s = []; for (let k = 0; k <= 80; k++) { const u = k / 80, a = -2.6 + 4.9 * u, r = 0.44 - 0.12 * u; s.push([Math.sin(a) * r - 0.05, TERRA, Math.cos(a) * r - 0.12]); } return s.concat(curva([s[78], s[80], [0.10, -0.40, -0.26], [-0.06, -0.37, -0.14], [-0.02, -0.28, 0.06], [0.14, -0.21, 0.24], [0.27, -0.32, 0.46], [0.25, -0.41, 0.64]]).slice(11)); })();
  function caduta(ms) {
    const t = fra(ms, 0, 1500), c = (k) => C().curva(k, t), su = c([[0, 0], [170, 1], [420, 0.9], [700, 0]]), sus = c([[0, 0], [960, 0], [1040, 1], [1130, 0], [1210, 0.5], [1300, 0]]);
    const dritto = posa(spire(RITTO.map((p, i) => [p[0] + 0.05 * su * i / 4, p[1] + 0.07 * su * i / 4, p[2] - 0.16 * su * (i / 4) ** 2]), -su), [0.2 * su, -0.10 + 0.9 * su, 1], bocca(24 + 60 * su)), a = TERRA_STRADA, steso = posa(a, [0.1, -0.05, 1], [0, 1, 2, 3].map((k) => [46, -34, -20, 26][k]));
    const p = dritto.p.map((q, i) => { const k = i / (OSSA - 1), v = fra((t - 330 - 60 * (1 - k)) / 560), g = v * v * (2.2 - 1.2 * v); const r = mista(q, steso.p[i], fra(g)); r[1] += 0.10 * Math.sin(Math.PI * fra(g)) * k * k + 0.05 * sus * k ** 4; return r; }), g = dolce((t - 420) / 460);
    return { p, guarda: mista(dritto.guarda, steso.guarda, g), apre: mista(dritto.apre, steso.apre, g).map((x) => x + 12 * sus) };
  }

  function mossa(st, m) {
    const chi = st.chi, dt = fra((st.now - (m.ora === undefined ? st.now : m.ora)) / 1000, 0, 0.05), g = st.gesto; m.ora = st.now;
    m.corre = fra((m.corre || 0) + (st.moto ? 1 / 0.26 : -1 / 0.62) * dt);
    let p = attesa(st.now, st.seme);
    if (st.moto) m.fatta = st.moto.fatta;
    if (g) {
      const { colpito, forza, ms, tutto } = C().gestoMostro(g), d = g.avanti || 0; // le spire restano nella loro casella: si allunga solo il collo
      const q = colpito ? urto(C().curva([[0, 0], [55, 1], [200, 0.55], [330, -0.12], [480, 0.10], [900, 0]], ms) * forza, 0, st.now, st.seme) : colpo(ms / 1500);
      if (!colpito) q.p = q.p.map((v) => [v[0], v[1], v[2] - d]);
      p = unisci(p, q, dolce(Math.min(1, ms / (colpito ? 40 : 90), (tutto - ms) / 130)));
    }
    if (m.corre > 0) p = unisci(p, corri(m.fatta || 0), dolce(m.corre)); // per ultimo: se colpisce appena arrivato, le spire finiscono comunque di raccogliersi
    return piega(p, chi);
  }
  const fa = { mossa, base: attesa, attesa: (ms, seme, chi) => piega(attesa(ms, seme), chi), corri: (c, passo, chi) => piega(corri(c * passo), chi), colpo: (u, chi) => piega(colpo(u), chi), urto: (w, d, ora, seme, chi) => piega(urto(w, d, ora, seme), chi), caduta: (t, chi) => piega(caduta(t), chi),
    rialzata: (ms, ora, seme, chi) => piega(unisci(caduta(1e6), attesa(ora, seme), dolce(ms / 1100)), chi), falcata: 0.72 };
  const VEYRN = { cosa: { corpo: 'veyrn', base: 'veyrn', pelle: { file: 'veyrn' }, pezzi: [] }, alto: 1.42, petto: 'v27', fa };
  const API = { VEYRN, OSSA, LEMBI, LUNGO };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_SERPE3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
