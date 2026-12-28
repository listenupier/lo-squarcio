/* Mostri 3D: quali pezzi ha ognuno e come si muove. Il corpo lo monta js/persona3d.js, le ossa le piega js/corpo3d.js.
   PROVA: si vede solo con ?mostri=vero (insieme a ?eroe=vero). */
(function (root) {
  'use strict';
  const K = () => root.SQ_CORPO3D || (typeof require === 'function' ? require('./corpo3d.js') : null);
  const MOSTRI = { harkul: { cosa: { corpo: 'harkul_m', pelle: { file: 'harkul' }, pezzi: [{ nome: 'harkul_testa' }, { nome: 'harkul_gancio' }, { nome: 'harkul_artigli' }] }, alto: 1.5 } };
  const meno = (a, b) => a.map((v, i) => v - b[i]), per = (a, k) => a.map((v) => v * k), piu = (a, b) => a.map((v, i) => v + b[i]);
  const gira = (q, v) => { const [x, y, z, w] = q, t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]]; };
  const fra = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), dolce = (t) => { const k = fra(t); return k * k * (3 - 2 * k); };
  /* mette una mano in un punto del mondo (altezze del modello, piedi a -0,5) quale che sia la piega del busto; w = quanto */
  function poggia(posa, chi, dove) {
    const sk = K().scheletro(posa, chi), q = sk.R.busto, inv = [-q[0], -q[1], -q[2], q[3]], O = chi.ossa, l = (a, b) => Math.hypot(...meno(O[a][1], O[b][1])), p = { ...posa };
    for (const L of 'DS') if (dove[L]) {
      const [punto, w = 1] = dove[L], a = per(gira(inv, meno(punto, sk.P['braccio' + L])), 1 / (l('avamb' + L, 'braccio' + L) + l('mano' + L, 'avamb' + L))), m = posa['mano' + L] || {};
      p['mano' + L] = { ...m, a: m.a ? m.a.map((v, i) => v * (1 - w) + a[i] * w) : a };
    }
    return p;
  }
  /* accovacciato su quattro arti: il respiro gonfia la schiena, la testa scatta come quella di un uccello */
  function base(ms, seme, giu = 0) {
    const t = ms / 1000 + seme * 1.7, r = Math.sin(t * 2.1), scatto = Math.round(Math.sin(t * 0.9) * 1.4 + Math.sin(t * 2.3) * 0.6), v = scatto * 11;
    return { alza: [0.012 * Math.sin(t * 0.8), -0.155 - 0.02 * giu + 0.004 * r, -0.10], bacino: [44, 5, 0], busto: [24 - 3 * r, -7, 3], testa: [-50 + 2 * r, v, scatto * 4], manto: [0, 0, 0],
      manoD: { a: [-0.42, -0.55, 0.52], gomito: [-0.9, 0.55, -0.2] }, manoS: { a: [0.2, -0.8, 0.4], gomito: [0.95, 0.45, -0.3] },
      piedeD: { a: [-0.10, 0, -0.16], fuori: -28 }, piedeS: { a: [0.10, 0, 0.02], fuori: 26 } };
  }
  const SUOLO = -0.475;
  function attesa(ms, seme, chi) { const p = base(ms, seme), t = ms / 1000 + seme; return poggia(p, chi, { S: [[0.24, SUOLO, 0.34]], D: [[-0.30, -0.20 + 0.012 * Math.sin(t * 2.1), 0.36]] }); }
  /* corsa a balzi: mani e piedi a turno. c = cicli, passo = strada di un ciclo */
  function corri(c, passo, chi) {
    const f = ((c % 1) + 1) % 1, g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 2 * Math.PI), p = base(0, 0), S = Math.min(0.34, passo * 0.42);
    const zampa = (u) => { const k = ((u % 1) + 1) % 1; return k < 0.45 ? [0, S * (0.5 - k / 0.45)] : [0.13 * Math.sin((k - 0.45) / 0.55 * Math.PI), S * (-0.5 + dolce((k - 0.45) / 0.55))]; };
    const D = zampa(f + 0.5), L = zampa(f + 0.62), ms = zampa(f), md = zampa(f + 0.10);
    p.alza = [0, -0.13 + 0.035 * g, -0.08]; p.bacino = [46 + 13 * h, 0, 0]; p.busto = [20 - 16 * h, 0, 0]; p.testa = [-50 + 4 * h, 0, 0];
    p.piedeD = { a: [-0.05, D[0], D[1] - 0.05], fuori: -10, punta: D[0] * 160 }; p.piedeS = { a: [0.05, L[0], L[1] - 0.05], fuori: 10, punta: L[0] * 160 };
    return poggia(p, chi, { S: [[0.17, SUOLO + ms[0], 0.30 + ms[1]]], D: [[-0.19, SUOLO + 0.10 + md[0], 0.32 + md[1]]] });
  }
  /* il gancio: si carica alto dietro la spalla, resta appeso un istante, cala e strappa verso di se'. u 0..1, l'urto a 0,37 */
  const COLPO = { ms: 1400, impatto: 0.37 };
  function colpo(u, chi) {
    const C = K().curva, c = (k) => C(k, u), p = base(0, 0);
    p.alza = c([[0, [0, -0.155, -0.10]], [0.22, [-0.02, -0.03, -0.16]], [0.30, [-0.02, -0.02, -0.12]], [0.37, [0.03, -0.17, 0.05]], [0.48, [0.03, -0.18, 0.04]], [0.66, [0, -0.17, -0.12]], [1, [0, -0.155, -0.10]]]);
    p.bacino = c([[0, [44, 5, 0]], [0.22, [10, -26, 0]], [0.30, [12, -22, 0]], [0.37, [52, 22, 0]], [0.50, [54, 26, 0]], [0.70, [40, 0, 0]], [1, [44, 5, 0]]]);
    p.busto = c([[0, [24, -7, 3]], [0.22, [-8, -30, 8]], [0.30, [-10, -26, 8]], [0.37, [32, 26, -8]], [0.50, [36, 30, -8]], [0.70, [16, -14, 0]], [1, [24, -7, 3]]]);
    p.testa = c([[0, [-50, 0, 0]], [0.22, [-8, 30, 0]], [0.37, [-60, -20, 0]], [0.70, [-44, 6, 0]], [1, [-50, 0, 0]]]);
    const m = c([[0, [-0.30, -0.20, 0.36]], [0.12, [-0.44, 0.10, 0.10]], [0.22, [-0.40, 0.66, -0.16]], [0.30, [-0.36, 0.70, -0.12]], [0.37, [-0.10, -0.12, 0.72]], [0.44, [-0.06, -0.24, 0.68]], [0.60, [-0.20, -0.22, 0.30]], [1, [-0.30, -0.20, 0.36]]]);
    const s = c([[0, [0.24, SUOLO, 0.34]], [0.10, [0.28, SUOLO + 0.10, 0.30]], [0.24, [0.42, 0.02, 0.30]], [0.37, [0.34, SUOLO, 0.32]], [1, [0.24, SUOLO, 0.34]]]);
    return poggia(p, chi, { D: [m], S: [s] });
  }
  function mossa(st, m) {
    const C = K(), chi = st.chi, kk = chi.gambe || 1, dt = fra((st.now - (m.ora === undefined ? st.now : m.ora)) / 1000, 0, 0.05), g = st.gesto; m.ora = st.now;
    m.corre = fra((m.corre || 0) + (st.moto ? 1 : -1) * dt / 0.14);
    let p = attesa(st.now, st.seme, chi);
    if (st.moto) { const n = Math.max(1, Math.round(st.moto.lunga / kk / 0.95)); m.ciclo = st.moto.fatta / st.moto.lunga * n; m.passo = st.moto.lunga / kk / n; }
    if (m.corre > 0) p = C.unisci(p, corri(m.ciclo || 0, m.passo || 0.9, chi), dolce(m.corre));
    if (g) {
      const d = (g.avanti || 0) / kk, urto = /preso|contraccolpo|disimpegno/.test(g.nome), ms = g.nome === 'colpo3d' ? g.ms : g.t * (urto ? 900 : 1500);
      let q;
      if (urto) { // il colpo lo ribalta indietro: la testa parte per prima, le zampe tengono
        const w = C.curva([[0, 0], [60, 1], [200, 0.7], [420, 0.25], [900, 0]], ms), b = base(st.now, st.seme);
        b.alza = piu(b.alza, [0.02 * w, 0.05 * w, -0.10 * w]); b.bacino = piu(b.bacino, [-20 * w, 12 * w, 0]); b.busto = piu(b.busto, [-22 * w, 20 * w, 8 * w]); b.testa = piu(b.testa, [-14 * w, 34 * w, 12 * w]);
        for (const L of 'DS') b['piede' + L] = { ...b['piede' + L], a: piu(b['piede' + L].a, [0, 0, d]) };
        q = poggia(b, chi, { S: [[0.24 + 0.05 * w, SUOLO + 0.10 * w, 0.34]], D: [[-0.34 - 0.08 * w, -0.16 + 0.12 * w, 0.30]] });
      } else {
        q = colpo(ms / 1500, chi); const f = C.colpo(ms, d, (g.dMax || 0) / kk), b = base(0, 0);
        const resta = -1.0 * d; // ha le braccia lunghe: non serve che ci arrivi addosso
        q.alza = piu(q.alza, [0, 0, resta]);
        for (const L of 'DS') q['piede' + L] = { ...f['piede' + L], a: piu(piu(f['piede' + L].a, b['piede' + L].a), [0, 0, resta]) };
      }
      const tutto = urto ? 900 : 1500; p = C.unisci(p, q, dolce(Math.min(1, ms / (urto ? 45 : 90), (tutto - ms) / 130)));
    }
    return p;
  }
  const API = { mossa, MOSTRI, poggia, attesa, corri, colpo, COLPO };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_MOSTRI3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
