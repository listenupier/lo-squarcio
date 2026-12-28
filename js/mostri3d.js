/* Mostri 3D: quali pezzi ha ognuno e come si muove. Il corpo lo monta js/persona3d.js, le ossa le piega js/corpo3d.js.
   PROVA: si vede solo con ?mostri=vero (insieme a ?eroe=vero). */
(function (root) {
  'use strict';
  const K = () => root.SQ_CORPO3D || (typeof require === 'function' ? require('./corpo3d.js') : null);
  const MOSTRI = { harkul: { cosa: { corpo: 'harkul_m', pelle: { file: 'harkul' }, pezzi: [{ nome: 'harkul_testa' }, { nome: 'harkul_gancio' }, { nome: 'harkul_artigli' }] }, alto: 1.72 },
    sodd: { cosa: { corpo: 'sodd_m', pelle: { file: 'sodd' }, pezzi: [{ nome: 'sodd_testa' }, { nome: 'sodd_sacche', tinta: '#86706a' }] }, alto: 1.62 },
    gruvar: { cosa: { corpo: 'gruvar_m', pelle: { file: 'gruvar' }, pezzi: [{ nome: 'gruvar_testa' }, { nome: 'gruvar_catene' }, { nome: 'gruvar_cinta' }, { nome: 'spallacci', tinta: '#7d5f4e' }] }, alto: 2.0 } };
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
  /* gomiti e ginocchia più in alto della schiena, come un ragno: da lontano non deve sembrare un uomo accovacciato */
  const GOMITO = { D: [-0.55, 0.95, -0.35], S: [0.55, 0.95, -0.35] }, GINOCCHIO = { D: [-0.95, 0.85, 0.35], S: [0.95, 0.85, 0.35] };
  function base(ms, seme, giu = 0) {
    const t = ms / 1000 + seme * 1.7, r = Math.sin(t * 2.1), scatto = Math.round(Math.sin(t * 0.9) * 1.4 + Math.sin(t * 2.3) * 0.6), v = scatto * 11;
    return { alza: [0.012 * Math.sin(t * 0.8), -0.13 - 0.02 * giu + 0.004 * r, -0.14], bacino: [62, 5, 0], busto: [16 - 3 * r, -7, 3], testa: [-62 + 2 * r, v, scatto * 4], manto: [0, 0, 0],
      manoD: { a: [-0.42, -0.55, 0.52], gomito: GOMITO.D }, manoS: { a: [0.2, -0.8, 0.4], gomito: GOMITO.S },
      piedeD: { a: [-0.17, 0, -0.14], fuori: -48, ginocchio: GINOCCHIO.D }, piedeS: { a: [0.17, 0, 0.02], fuori: 46, ginocchio: GINOCCHIO.S } };
  }
  const SUOLO = -0.475;
  function attesa(ms, seme, chi) { const p = base(ms, seme), t = ms / 1000 + seme; return poggia(p, chi, { S: [[0.29, SUOLO, 0.29]], D: [[-0.34, -0.27 + 0.012 * Math.sin(t * 2.1), 0.32]] }); }
  /* corsa a balzi: mani e piedi a turno. c = cicli, passo = strada di un ciclo */
  function corri(c, passo, chi) {
    const f = ((c % 1) + 1) % 1, g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 2 * Math.PI), p = base(0, 0), S = Math.min(0.34, passo * 0.42);
    const zampa = (u) => { const k = ((u % 1) + 1) % 1; return k < 0.45 ? [0, S * (0.5 - k / 0.45)] : [0.13 * Math.sin((k - 0.45) / 0.55 * Math.PI), S * (-0.5 + dolce((k - 0.45) / 0.55))]; };
    const D = zampa(f + 0.5), L = zampa(f + 0.62), ms = zampa(f), md = zampa(f + 0.10);
    p.alza = [0, -0.13 + 0.035 * g, -0.10]; p.bacino = [62 + 10 * h, 0, 0]; p.busto = [14 - 13 * h, 0, 0]; p.testa = [-62 + 4 * h, 0, 0];
    p.piedeD = { a: [-0.13, D[0], D[1] - 0.05], fuori: -34, punta: D[0] * 160, ginocchio: GINOCCHIO.D }; p.piedeS = { a: [0.13, L[0], L[1] - 0.05], fuori: 34, punta: L[0] * 160, ginocchio: GINOCCHIO.S };
    return poggia(p, chi, { S: [[0.30, SUOLO + ms[0], 0.36 + ms[1]]], D: [[-0.32, SUOLO + 0.10 + md[0], 0.38 + md[1]]] });
  }
  /* il gancio: si carica alto dietro la spalla, resta appeso un istante, cala e strappa verso di se'. u 0..1, l'urto a 0,37 */
  const COLPO = { ms: 1400, impatto: 0.37 };
  function colpo(u, chi) {
    const C = K().curva, c = (k) => C(k, u), p = base(0, 0);
    p.alza = c([[0, [0, -0.13, -0.14]], [0.22, [-0.02, -0.03, -0.16]], [0.30, [-0.02, -0.02, -0.12]], [0.37, [0.03, -0.17, 0.05]], [0.48, [0.03, -0.18, 0.04]], [0.66, [0, -0.17, -0.12]], [1, [0, -0.13, -0.14]]]);
    p.bacino = c([[0, [62, 5, 0]], [0.22, [10, -26, 0]], [0.30, [12, -22, 0]], [0.37, [52, 22, 0]], [0.50, [54, 26, 0]], [0.70, [40, 0, 0]], [1, [62, 5, 0]]]);
    p.busto = c([[0, [16, -7, 3]], [0.22, [-8, -30, 8]], [0.30, [-10, -26, 8]], [0.37, [32, 26, -8]], [0.50, [36, 30, -8]], [0.70, [16, -14, 0]], [1, [16, -7, 3]]]);
    p.testa = c([[0, [-62, 0, 0]], [0.22, [-8, 30, 0]], [0.37, [-60, -20, 0]], [0.70, [-44, 6, 0]], [1, [-62, 0, 0]]]);
    const m = c([[0, [-0.34, -0.27, 0.32]], [0.12, [-0.44, 0.10, 0.10]], [0.22, [-0.40, 0.66, -0.16]], [0.30, [-0.36, 0.70, -0.12]], [0.37, [-0.10, -0.12, 0.72]], [0.44, [-0.06, -0.24, 0.68]], [0.60, [-0.20, -0.22, 0.30]], [1, [-0.34, -0.27, 0.32]]]);
    const s = c([[0, [0.29, SUOLO, 0.29]], [0.10, [0.28, SUOLO + 0.10, 0.30]], [0.24, [0.42, 0.02, 0.30]], [0.37, [0.40, SUOLO, 0.38]], [1, [0.29, SUOLO, 0.29]]]);
    p.manoD.gomito = c([[0, GOMITO.D], [0.12, [-0.95, 0.5, -0.25]], [0.30, [-0.95, 0.3, -0.2]], [0.60, [-0.9, 0.55, -0.25]], [1, GOMITO.D]]);
    return poggia(p, chi, { D: [m], S: [s] });
  }
  /* morte di Harkul: il colpo lo solleva, gli arti cedono tutti insieme, il petto batte a terra e il gancio cade per ultimo; poi un solo sussulto */
  function caduta(t, chi) {
    const ms = fra(t, 0, 1500), c = (k) => K().curva(k, ms), g = c([[0, 0], [130, 0], [430, 1], [520, 0.94], [600, 1]]), sus = c([[0, 0], [1080, 0], [1150, 1], [1240, 0.2], [1300, 0.5], [1420, 0]]), p = base(0, 0);
    p.alza = c([[0, [0, -0.13, -0.14]], [110, [0, -0.08, -0.16]], [270, [0.01, -0.06, -0.12]], [430, [0.02, -0.237, -0.08]], [520, [0.02, -0.215, -0.08]], [600, [0.02, -0.237, -0.08]]]);
    p.bacino = c([[0, [62, 5, 0]], [110, [22, 14, 0]], [430, [80, 14, 10]], [600, [82, 16, 12]]]);
    p.busto = c([[0, [16, -7, 3]], [110, [-6, 14, 6]], [430, [10, 14, 6]], [560, [2, 18, 8]]]); p.busto = piu(p.busto, [-3 * sus, 0, 0]);
    p.testa = c([[0, [-62, 0, 0]], [80, [-78, 26, 10]], [400, [-40, 20, 10]], [470, [-6, 48, 24]], [560, [-16, 50, 26]], [640, [-8, 52, 26]]]);
    p.piedeD = { a: c([[0, [-0.17, 0, -0.14]], [430, [-0.20, 0.02, -0.26]]]), fuori: -48 - 20 * g, punta: 50 * g, ginocchio: [-0.35 - g, 0.7 * g, 1 - 0.6 * g] }; p.piedeS = { a: c([[0, [0.17, 0, 0.02]], [430, [0.17, 0.05, -0.04]]]), fuori: 46 + 24 * g, punta: 40 * g, ginocchio: [0.35 + g, 0.7 * g, 1 - 0.6 * g] };
    return poggia(p, chi, {
      S: [c([[0, [0.29, SUOLO, 0.29]], [110, [0.26, SUOLO + 0.08, 0.30]], [430, [0.46, SUOLO, 0.34]]])],
      D: [piu(c([[0, [-0.34, -0.27, 0.32]], [140, [-0.46, 0.16, 0.20]], [430, [-0.42, -0.10, 0.40]], [640, [-0.36, SUOLO + 0.02, 0.52]], [700, [-0.36, SUOLO + 0.05, 0.52]], [760, [-0.36, SUOLO + 0.02, 0.52]]]), [0, 0.05 * sus, 0])]
    });
  }
  /* il colpo ricevuto lo ribalta indietro: la testa parte per prima, le zampe tengono. w = quanto, d = di quanto la pedina e' spinta */
  function urto(w, d, ora, seme, chi) {
    const b = base(ora, seme);
    b.alza = piu(b.alza, [0.02 * w, 0.05 * w, -0.10 * w]); b.bacino = piu(b.bacino, [-20 * w, 12 * w, 0]); b.busto = piu(b.busto, [-22 * w, 20 * w, 8 * w]); b.testa = piu(b.testa, [-14 * w, 34 * w, 12 * w]);
    for (const L of 'DS') b['piede' + L] = { ...b['piede' + L], a: piu(b['piede' + L].a, [0, 0, d]) };
    return poggia(b, chi, { S: [[0.29 + 0.05 * w, SUOLO + 0.10 * w, 0.29]], D: [[-0.34 - 0.08 * w, -0.25 + 0.12 * w, 0.32]] });
  }
  MOSTRI.harkul.fa = { base, attesa, corri, colpo, urto, caduta, falcata: 0.95 };

  /* ---------- Sodd: massa sulle nocche. Tutto pesa: le sacche (osso 'manto') arrivano sempre dopo il corpo ---------- */
  const sodd = (() => {
    const NOCCA = -0.45;
    function base(ms, seme) {
      const t = ms / 1000 + seme * 1.9, r = Math.sin(t * 1.5), r2 = Math.sin(t * 1.5 - 0.9);
      return { alza: [0.008 * Math.sin(t * 0.7), -0.065 + 0.006 * r, -0.12], bacino: [35, 3, 0], busto: [17 - 2.2 * r, -4 + 2 * Math.sin(t * 0.7), 1.5 * Math.sin(t * 0.7)], testa: [-44 + 3 * r, 9 * Math.sin(t * 0.55), 4 * Math.sin(t * 0.8)], manto: [3.5 * r2, 0, 1.5 * Math.sin(t * 1.1)],
        manoD: { a: [-0.3, -0.8, 0.3], gomito: [-0.95, 0.1, -0.4] }, manoS: { a: [0.3, -0.8, 0.3], gomito: [0.95, 0.1, -0.4] },
        piedeD: { a: [-0.07, 0, -0.12], fuori: -24 }, piedeS: { a: [0.07, 0, -0.04], fuori: 24 } };
    }
    function attesa(ms, seme, chi) { return poggia(base(ms, seme), chi, { S: [[0.27, NOCCA, 0.27]], D: [[-0.27, NOCCA, 0.33]] }); }
    function corri(c, passo, chi) { // passo a croce: pugno destro col piede sinistro
      const f = ((c % 1) + 1) % 1, g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI), p = base(0, 0), S = Math.min(0.26, passo * 0.40);
      const zampa = (u, su) => { const k = ((u % 1) + 1) % 1; return k < 0.58 ? [0, S * (0.5 - k / 0.58)] : [su * Math.sin((k - 0.58) / 0.42 * Math.PI), S * (-0.5 + dolce((k - 0.58) / 0.42))]; };
      const D = zampa(f, 0.07), L = zampa(f + 0.5, 0.07), md = zampa(f + 0.55, 0.12), ms = zampa(f + 0.05, 0.12);
      p.alza = [0.03 * g, -0.065 + 0.014 * h, -0.12]; p.bacino = [35, 7 * g, 4 * g]; p.busto = [16 - 3 * h, -13 * g, -6 * g]; p.testa = [-44, 9 * g, 3 * g]; p.manto = [4 * Math.cos(f * 4 * Math.PI - 1), 0, 7 * Math.sin(f * 2 * Math.PI - 0.9)];
      p.piedeD = { a: [-0.07, D[0], D[1] - 0.08], fuori: -18, punta: D[0] * 180 }; p.piedeS = { a: [0.07, L[0], L[1] - 0.08], fuori: 18, punta: L[0] * 180 };
      return poggia(p, chi, { S: [[0.27, NOCCA + ms[0], 0.30 + ms[1]]], D: [[-0.27, NOCCA + md[0], 0.30 + md[1]]] });
    }
    /* si alza in piedi con tutto il peso, resta un attimo in cima e cala i due pugni insieme. Urto a 0,37 */
    function colpo(u, chi) {
      const C = K().curva, c = (k) => C(k, u), p = base(0, 0), pugno = (s) => c([[0, [0.27 * s, NOCCA, 0.30]], [0.09, [0.34 * s, -0.22, 0.30]], [0.20, [0.22 * s, 0.50, 0.02]], [0.29, [0.17 * s, 0.56, -0.05]], [0.37, [0.12 * s, NOCCA + 0.05, 0.50]], [0.43, [0.12 * s, NOCCA + 0.07, 0.50]], [0.47, [0.12 * s, NOCCA + 0.05, 0.50]], [0.62, [0.14 * s, NOCCA + 0.03, 0.46]], [0.80, [0.24 * s, NOCCA + 0.06, 0.34]], [1, [0.27 * s, NOCCA, 0.30]]]);
      p.alza = c([[0, [0, -0.065, -0.12]], [0.22, [0, 0.01, -0.06]], [0.29, [0, 0.015, -0.07]], [0.37, [0, -0.085, -0.10]], [0.46, [0, -0.07, -0.10]], [0.62, [0, -0.08, -0.12]], [1, [0, -0.065, -0.12]]]);
      p.bacino = c([[0, [35, 3, 0]], [0.22, [-4, 0, 0]], [0.29, [-7, 0, 0]], [0.37, [42, 0, 0]], [0.60, [40, 0, 0]], [1, [35, 3, 0]]]);
      p.busto = c([[0, [16, -4, 0]], [0.22, [-12, 0, 0]], [0.29, [-16, 0, 0]], [0.37, [30, 0, 0]], [0.45, [25, 0, 0]], [0.62, [26, 0, 0]], [1, [16, -4, 0]]]);
      p.testa = c([[0, [-44, 0, 0]], [0.22, [-10, 0, 0]], [0.37, [-54, 0, 0]], [0.62, [-50, 0, 0]], [1, [-44, 0, 0]]]);
      p.manto = c([[0, [0, 0, 0]], [0.22, [8, 0, 0]], [0.31, [12, 0, 0]], [0.38, [-14, 0, 0]], [0.45, [13, 0, 0]], [0.53, [-6, 0, 0]], [0.61, [3, 0, 0]], [1, [0, 0, 0]]]);
      p.manoD.gomito = c([[0, [-0.95, 0.1, -0.4]], [0.2, [-0.9, 0.2, 0.3]], [0.37, [-0.9, 0.3, -0.2]], [1, [-0.95, 0.1, -0.4]]]); p.manoS.gomito = [-p.manoD.gomito[0], p.manoD.gomito[1], p.manoD.gomito[2]];
      return poggia(p, chi, { S: [pugno(1)], D: [pugno(-1)] });
    }
    /* incassa senza quasi muoversi: sono le sacche a sballottare */
    function urto(w, d, ora, seme, chi) {
      const b = base(ora, seme), o = Math.sin(w * 7) * w;
      b.alza = piu(b.alza, [0, -0.01 * w, -0.03 * w]); b.busto = piu(b.busto, [-9 * w, 10 * w, 3 * w]); b.testa = piu(b.testa, [6 * w, 18 * w, 8 * w]); b.manto = piu(b.manto, [16 * o, 0, 12 * o]);
      for (const L of 'DS') b['piede' + L] = { ...b['piede' + L], a: piu(b['piede' + L].a, [0, 0, d]) };
      return poggia(b, chi, { S: [[0.27, NOCCA, 0.27]], D: [[-0.27, NOCCA + 0.05 * w, 0.33]] });
    }
    /* cedono prima i pugni, poi le ginocchia; il petto batte a terra e le sacche si afflosciano sopra di lui */
    function caduta(t, chi) {
      const ms = fra(t, 0, 1500), c = (k) => K().curva(k, ms), p = base(0, 0);
      p.alza = c([[0, [0, -0.065, -0.12]], [160, [0, -0.02, -0.14]], [420, [0, -0.13, -0.10]], [720, [0.01, -0.205, -0.10]], [800, [0.01, -0.19, -0.10]], [880, [0.01, -0.205, -0.10]]]);
      p.bacino = c([[0, [35, 3, 0]], [160, [18, 6, 0]], [420, [34, 4, 4]], [720, [74, 4, 10]]]); p.busto = c([[0, [16, -4, 0]], [160, [2, 6, 0]], [420, [22, 2, 4]], [720, [12, 4, 8]]]); p.testa = c([[0, [-44, 0, 0]], [160, [-4, 12, 0]], [420, [-34, 6, 0]], [720, [-46, 14, 10]], [820, [-30, 24, 14]]]);
      p.manto = c([[0, [0, 0, 0]], [160, [10, 0, 0]], [420, [-6, 0, 0]], [720, [10, 0, 0]], [800, [-16, 0, 0]], [900, [8, 0, 0]], [1020, [-10, 0, 3]], [1500, [-8, 0, 3]]]);
      p.piedeD = { a: c([[0, [-0.07, 0, -0.12]], [720, [-0.12, 0.03, -0.26]]]), fuori: -24, punta: c([[0, 0], [420, 30], [720, 62]]) }; p.piedeS = { a: c([[0, [0.07, 0, -0.04]], [720, [0.12, 0.03, -0.20]]]), fuori: 24, punta: c([[0, 0], [420, 30], [720, 58]]) };
      return poggia(p, chi, { S: [c([[0, [0.27, NOCCA, 0.27]], [420, [0.36, NOCCA, 0.24]], [720, [0.42, NOCCA, 0.26]]])], D: [c([[0, [-0.27, NOCCA, 0.33]], [160, [-0.34, NOCCA + 0.10, 0.30]], [420, [-0.36, NOCCA, 0.36]], [720, [-0.34, NOCCA, 0.46]]])] });
    }
    return { base, attesa, corri, colpo, urto, caduta, falcata: 0.75 };
  })();
  MOSTRI.sodd.fa = sodd;

  /* ---------- Gruvar: colosso in piedi. Il pugno grande (destro) striscia a terra; le catene (osso 'manto') ondeggiano e frustano in ritardo ---------- */
  const gruvar = (() => {
    const PUGNO = -0.36, base = (ms, seme) => {
      const t = ms / 1000 + seme * 1.3, r = Math.sin(t * 1.3), w = Math.sin(t * 0.8);
      return { alza: [0.010 * w, -0.03 + 0.005 * r, -0.03], bacino: [9, -6, 2], busto: [17 - 1.8 * r, 7 + 2 * w, 5 + w], testa: [-34 + 2 * r, 10 * Math.sin(t * 0.5), -5 + 3 * Math.sin(t * 0.7)], manto: [5 * Math.sin(t * 1.1 - 0.6), 6 * Math.sin(t * 0.7), 3 * Math.sin(t * 0.9)],
        manoD: { a: [-0.4, -0.8, 0.2], gomito: [-0.95, 0, -0.45] }, manoS: { a: [0.42, -0.62, 0.34], gomito: [0.9, 0.05, -0.6] }, piedeD: { a: [-0.07, 0, -0.06], fuori: -22 }, piedeS: { a: [0.07, 0, 0.07], fuori: 20 } };
    };
    const attesa = (ms, seme, chi) => poggia(base(ms, seme), chi, { D: [[-0.33, PUGNO, 0.16]] });
    function corri(c, passo, chi) { // passi corti e pesanti: a ogni appoggio il corpo cade di lato, il pugno si trascina e riparte
      const f = ((c % 1) + 1) % 1, g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI), p = base(0, 0), S = Math.min(0.24, passo * 0.40);
      const zampa = (u, su) => { const k = ((u % 1) + 1) % 1; return k < 0.6 ? [0, S * (0.5 - k / 0.6)] : [su * Math.sin((k - 0.6) / 0.4 * Math.PI), S * (-0.5 + dolce((k - 0.6) / 0.4))]; }, D = zampa(f, 0.075), L = zampa(f + 0.5, 0.075), m = zampa(f + 0.52, 0.09);
      p.alza = [0.035 * g, -0.03 + 0.016 * h, -0.03]; p.bacino = [10, 9 * g, 6 * g]; p.busto = [20 - 3 * h, -14 * g + 4, -8 * g + 3]; p.testa = [-36, 8 * g, 4 * g]; p.manto = [9 * Math.cos(f * 4 * Math.PI - 1.2), 7 * g, 12 * Math.sin(f * 2 * Math.PI - 1)];
      p.piedeD = { a: [-0.06, D[0], D[1]], fuori: -16, punta: D[0] * 200 }; p.piedeS = { a: [0.06, L[0], L[1]], fuori: 16, punta: L[0] * 200 }; p.manoS = { a: [0.45, -0.62, 0.20 + 0.34 * g], gomito: [0.9, 0.05, -0.6] };
      return poggia(p, chi, { D: [[-0.32, PUGNO + m[0], 0.14 + m[1]]] });
    }
    /* il pugno sale lontano dietro la testa, si ferma, e cala come una mazza tirandosi dietro il corpo; le catene arrivano dopo. Urto a 0,37 */
    function colpo(u, chi) {
      const C = K().curva, c = (k) => C(k, u), p = base(0, 0);
      p.alza = c([[0, [0, -0.03, -0.03]], [0.22, [-0.03, 0, -0.10]], [0.30, [-0.03, 0.005, -0.11]], [0.37, [0.03, -0.075, 0]], [0.60, [0.02, -0.07, -0.01]], [1, [0, -0.03, -0.03]]]);
      p.bacino = c([[0, [9, -6, 2]], [0.22, [-6, -30, 4]], [0.30, [-8, -34, 5]], [0.37, [24, 18, -2]], [0.60, [24, 20, -2]], [1, [9, -6, 2]]]); p.busto = c([[0, [17, 7, 5]], [0.22, [-10, -26, 8]], [0.30, [-14, -30, 10]], [0.37, [36, 22, -8]], [0.46, [31, 20, -7]], [0.62, [32, 20, -7]], [1, [17, 7, 5]]]);
      p.testa = c([[0, [-34, 0, -5]], [0.24, [2, 40, 0]], [0.37, [-34, -18, 4]], [0.62, [-30, -14, 4]], [1, [-34, 0, -5]]]); p.manto = c([[0, [0, 0, 0]], [0.24, [-10, 0, 0]], [0.33, [-16, 0, 0]], [0.42, [34, 0, 0]], [0.52, [18, 0, 0]], [0.62, [26, 0, 0]], [1, [0, 0, 0]]]);
      p.manoS = { a: c([[0, [0.42, -0.62, 0.34]], [0.24, [0.55, 0.05, 0.75]], [0.37, [0.75, -0.40, -0.25]], [0.62, [0.72, -0.48, -0.15]], [1, [0.42, -0.62, 0.34]]]), gomito: [0.9, 0.05, -0.6] }; p.manoD.gomito = c([[0, [-0.95, 0, -0.45]], [0.24, [-0.95, 0.2, 0]], [0.37, [-0.9, 0.3, 0]], [1, [-0.95, 0, -0.45]]]);
      return poggia(p, chi, { D: [c([[0, [-0.33, PUGNO, 0.16]], [0.12, [-0.46, 0, -0.02]], [0.22, [-0.34, 0.52, -0.22]], [0.30, [-0.30, 0.56, -0.24]], [0.335, [-0.22, 0.44, 0.24]], [0.37, [-0.06, PUGNO + 0.02, 0.52]], [0.42, [-0.06, PUGNO + 0.045, 0.52]], [0.47, [-0.06, PUGNO + 0.02, 0.52]], [0.62, [-0.08, PUGNO + 0.02, 0.48]], [0.80, [-0.26, PUGNO + 0.06, 0.30]], [1, [-0.33, PUGNO, 0.16]]])] });
    }
    function urto(w, d, ora, seme, chi) { // incassa: la lanterna sobbalza, le catene scattano avanti
      const b = base(ora, seme);
      b.alza = piu(b.alza, [0, -0.012 * w, -0.03 * w]); b.busto = piu(b.busto, [-13 * w, -14 * w, 4 * w]); b.testa = piu(b.testa, [10 * w, 24 * w, 14 * w]); b.manto = piu(b.manto, [26 * Math.sin(w * 3) * w, 0, 10 * w]); b.manoS = { ...b.manoS, a: piu(b.manoS.a, [0.14 * w, 0.42 * w, 0.12 * w]) };
      for (const L of 'DS') b['piede' + L] = { ...b['piede' + L], a: piu(b['piede' + L].a, [0, 0, d]) };
      return poggia(b, chi, { D: [[-0.33, PUGNO + 0.04 * w, 0.16]] });
    }
    /* un ginocchio, l'altro, poi crolla in avanti; la lanterna batte per prima, le catene ricadono sopra di lui */
    function caduta(t, chi) {
      const ms = fra(t, 0, 1500), c = (k) => K().curva(k, ms), p = base(0, 0);
      p.alza = c([[0, [0, -0.03, -0.03]], [150, [-0.01, -0.01, -0.07]], [470, [0, -0.13, -0.06]], [640, [0, -0.14, -0.06]], [960, [0.01, -0.20, -0.06]], [1040, [0.01, -0.19, -0.06]], [1120, [0.01, -0.20, -0.06]]]);
      p.bacino = c([[0, [9, -6, 2]], [150, [-4, 4, 0]], [470, [6, 0, 5]], [640, [14, 0, 5]], [960, [76, -2, 6]]]); p.busto = c([[0, [17, 7, 5]], [150, [-6, 14, 0]], [470, [26, 0, 6]], [640, [30, 0, 6]], [960, [12, -4, 4]]]);
      p.testa = c([[0, [-34, 0, -5]], [150, [8, 16, 8]], [470, [16, 0, 0]], [640, [14, 4, 0]], [960, [-24, 16, 12]], [1040, [-34, 20, 14]], [1120, [-26, 22, 16]]]); p.manto = c([[0, [0, 0, 0]], [150, [-14, 0, 0]], [470, [12, 0, 4]], [640, [-6, 0, 0]], [960, [-16, 0, 0]], [1100, [20, 0, 0]], [1220, [8, 0, 0]], [1320, [14, 0, 0]]]);
      p.piedeD = { a: c([[0, [-0.07, 0, -0.06]], [470, [-0.10, 0.03, -0.20]], [960, [-0.12, 0.04, -0.28]]]), fuori: -18, punta: c([[0, 0], [470, 55], [960, 66]]) }; p.piedeS = { a: c([[0, [0.07, 0, 0.07]], [470, [0.08, 0, 0.04]], [640, [0.09, 0.02, -0.06]], [960, [0.12, 0.04, -0.22]]]), fuori: 20, punta: c([[0, 0], [470, 0], [960, 62]]) };
      return poggia(p, chi, { D: [c([[0, [-0.33, PUGNO, 0.16]], [150, [-0.42, PUGNO + 0.14, 0.14]], [470, [-0.36, PUGNO, 0.30]], [960, [-0.42, PUGNO, 0.40]]])], S: [c([[0, [0.34, -0.12, 0.26]], [150, [0.42, 0.10, 0.28]], [470, [0.34, -0.30, 0.30]], [640, [0.34, -0.44, 0.34]], [960, [0.40, -0.45, 0.30]]])] });
    }
    return { base, attesa, corri, colpo, urto, caduta, falcata: 0.70 };
  })();
  MOSTRI.gruvar.fa = gruvar;

  function mossa(st, m) {
    if (st.mostro && st.mostro.fa.mossa) return st.mostro.fa.mossa(st, m);
    const C = K(), chi = st.chi, F = (st.mostro || MOSTRI.harkul).fa, kk = chi.gambe || 1, dt = fra((st.now - (m.ora === undefined ? st.now : m.ora)) / 1000, 0, 0.05), g = st.gesto; m.ora = st.now;
    m.corre = fra((m.corre || 0) + (st.moto ? 1 : -1) * dt / 0.14);
    let p = F.attesa(st.now, st.seme, chi);
    if (st.moto) { const n = Math.max(1, Math.round(st.moto.lunga / kk / F.falcata)); m.ciclo = st.moto.fatta / st.moto.lunga * n; m.passo = st.moto.lunga / kk / n; }
    if (m.corre > 0) p = C.unisci(p, F.corri(m.ciclo || 0, m.passo || 0.9, chi), dolce(m.corre));
    if (g) {
      const d = (g.avanti || 0) / kk, colpito = /preso|contraccolpo|disimpegno/.test(g.nome), tutto = colpito ? 900 : 1500, ms = g.nome === 'colpo3d' ? g.ms : g.t * tutto;
      let q;
      if (colpito) q = F.urto(C.curva([[0, 0], [60, 1], [200, 0.7], [420, 0.25], [900, 0]], ms), d, st.now, st.seme, chi);
      else {
        q = F.colpo(ms / 1500, chi); const f = C.colpo(ms, d, (g.dMax || 0) / kk), b = F.base(0, 0), resta = -d; // le braccia sono lunghe: il corpo resta nella sua casella
        q.alza = piu(q.alza, [0, 0, resta]);
        for (const L of 'DS') q['piede' + L] = { ...f['piede' + L], a: piu(piu(f['piede' + L].a, b['piede' + L].a), [0, 0, resta]) };
      }
      p = C.unisci(p, q, dolce(Math.min(1, ms / (colpito ? 45 : 90), (tutto - ms) / 130)));
    }
    return p;
  }
  /* morte e risveglio di qualunque mostro: chi = le misure del suo corpo, mostro = la sua voce in MOSTRI */
  const cade = (ms, chi, mostro) => (mostro || MOSTRI.harkul).fa.caduta(Math.min(ms, 1500), chi);
  function rialzata(ms, ora, seme, chi, mostro) { const F = (mostro || MOSTRI.harkul).fa; if (F.rialzata) return F.rialzata(ms, ora, seme, chi); return K().unisci(F.caduta(1e6, chi), F.attesa(ora, seme, chi), dolce(ms / 1100)); }
  const V = root.SQ_SERPE3D || (typeof require === 'function' ? require('./serpe3d.js') : null);
  if (V) MOSTRI.veyrn = V.VEYRN;
  const B = root.SQ_BESTIE3D || (typeof require === 'function' ? require('./bestie3d.js') : null);
  if (B) Object.assign(MOSTRI, B.BESTIE);
  const API = { mossa, MOSTRI, poggia, attesa, corri, colpo, COLPO, caduta: cade, rialzata };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_MOSTRI3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
