/* Il Baratro — corpi 3D veri per lo scontro (per ora solo Borin, con ?eroe=vero).
   Il modello nasce dal disegno approvato (scripts/corpi3d); qui ci sono lo scheletro, le mosse e la pelle che si piega sulla scheda grafica.
   Le misure sono in altezze del modello: piedi a -0,5, testa a +0,5, guarda verso +z, la sua destra è -x. */
(function (root) {
  'use strict';
  const VERSIONE = '20290103d';
  const TAU = Math.PI * 2, GR = Math.PI / 180;
  /* osso: [padre, dove sta l'articolazione] */
  const OSSA = {
    bacino: [null, [0, -0.15, 0.01]], busto: ['bacino', [0, -0.03, 0.01]], testa: ['busto', [-0.01, 0.325, 0.02]], manto: ['busto', [0, 0.29, -0.08]],
    braccioD: ['busto', [-0.185, 0.235, 0]], avambD: ['braccioD', [-0.245, 0.04, -0.005]], manoD: ['avambD', [-0.25, -0.108, 0.035]],
    braccioS: ['busto', [0.185, 0.235, 0]], avambS: ['braccioS', [0.245, 0.04, -0.005]], manoS: ['avambS', [0.25, -0.108, 0.035]],
    cosciaD: ['bacino', [-0.078, -0.19, 0.01]], gambaD: ['cosciaD', [-0.078, -0.335, 0.03]], piedeD: ['gambaD', [-0.075, -0.445, -0.02]],
    cosciaS: ['bacino', [0.078, -0.19, 0.01]], gambaS: ['cosciaS', [0.078, -0.335, 0.03]], piedeS: ['gambaS', [0.075, -0.445, -0.02]]
  };
  const NOMI = Object.keys(OSSA), DOVE = Object.fromEntries(NOMI.map((n, i) => [n, i]));
  const CHI = { borin: { file: 'art/scontro/borin-corpo', alto: 1, metri: 1.12, presa: { D: [-0.225, -0.155, 0.045], S: [0.225, -0.155, 0.045] }, arma: { D: [[0.128, -0.258, 0.583], [0, -0.92, -0.4]] } } };
  { const a = CHI.borin.arma.D[0], l = Math.hypot(...a); a.forEach((v, i) => { a[i] = v / l; }); CHI.borin.arma.S = CHI.borin.arma.D.map(([x, y, z]) => [-x, y, z]); }

  /* ---------- conti con i quaternioni, senza three: così si provano anche fuori dal browser ---------- */
  const piu = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], per = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const lungo = (a) => Math.hypot(a[0], a[1], a[2]), uno = (a) => per(a, 1 / (lungo(a) || 1));
  const molt = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const inv = (q) => [-q[0], -q[1], -q[2], q[3]];
  const gira = (q, v) => { const t = per(croce(q, v), 2); return piu(piu(v, per(t, q[3])), croce(q, t)); };
  const asse = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
  /* gradi: x + = si china avanti, y + = si volta alla sua sinistra, z + = si piega alla sua destra */
  const gradi = (x = 0, y = 0, z = 0) => molt(asse(0, 1, 0, y * GR), molt(asse(1, 0, 0, x * GR), asse(0, 0, 1, z * GR)));
  const daA = (a, b) => { const d = punto(a, b), c = croce(a, b), q = [c[0], c[1], c[2], 1 + d], l = Math.hypot(...q); return l < 1e-5 ? [0, 0, 1, 0] : q.map((v) => v / l); };
  const fondi = (a, b, t) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = a.map((v, i) => v * (1 - t) + b[i] * s * t), l = Math.hypot(...q); return q.map((v) => v / l); };
  const fra = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), dolce = (t) => { t = fra(t); return t * t * (3 - 2 * t); };

  /* chiavi [t, valore o vettore]: curva continua che non supera mai le chiavi (niente rimbalzi non voluti) */
  function curva(k, t) {
    if (t <= k[0][0]) return k[0][1];
    const n = k.length - 1;
    if (t >= k[n][0]) return k[n][1];
    let i = 0;
    while (t > k[i + 1][0]) i++;
    const h = k[i + 1][0] - k[i][0], u = (t - k[i][0]) / h, vet = Array.isArray(k[0][1]);
    const v = (j, c) => (vet ? k[j][1][c] : k[j][1]);
    const pend = (j, c) => { if (j <= 0 || j >= n) return 0; const a = (v(j, c) - v(j - 1, c)) / (k[j][0] - k[j - 1][0]), b = (v(j + 1, c) - v(j, c)) / (k[j + 1][0] - k[j][0]); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
    const hermite = (c) => { const p = v(i, c), q = v(i + 1, c), u2 = u * u, u3 = u2 * u; return p * (2 * u3 - 3 * u2 + 1) + q * (3 * u2 - 2 * u3) + h * (pend(i, c) * (u3 - 2 * u2 + u) + pend(i + 1, c) * (u3 - u2)); };
    return vet ? k[0][1].map((_, c) => hermite(c)) : hermite(0);
  }

  /* ---------- scheletro: dalla posa alle matrici ----------
     posa: { alza:[x,y,z], bacino|busto|testa|manto: [gradi x,y,z], manoD|manoS: {a:[x,y,z] dal centro della spalla, arma:[verso], filo:[verso]}, piedeD|piedeS: {a:[x,y,z] spostamento, punta: gradi} } */
  /* chi ha misure sue porta le sue ossa (chi.ossa, stessi nomi); chi.gambe = quanto sono lunghe le gambe rispetto a quelle di Borin, su cui sono scritte le mosse */
  function due(S, meta, a, b, polo) { // dove sta il gomito o il ginocchio
    let d = meno(meta, S), l = lungo(d);
    const max = (a + b) * 0.998, min = Math.abs(a - b) * 1.03 + 1e-4;
    if (l > max || l < min) { d = per(d, fra(l, min, max) / (l || 1)); l = fra(l, min, max); }
    const u = per(d, 1 / l), k = (a * a + l * l - b * b) / (2 * l), g = uno(meno(polo, per(u, punto(polo, u))));
    return { centro: piu(S, piu(per(u, k), per(g, Math.sqrt(Math.max(0, a * a - k * k))))), fine: piu(S, d) };
  }
  /* rotazione della mano perché il manico punti lungo a1 e il filo verso f */
  function verso(im, a1, f) {
    const a0 = im[0], f0 = uno(meno(im[1], per(a0, punto(im[1], a0)))), f1 = uno(meno(f, per(a1, punto(f, a1)))), r = daA(a0, a1), fr = gira(r, f0);
    return molt(asse(a1[0], a1[1], a1[2], Math.atan2(punto(croce(fr, f1), a1), punto(fr, f1))), r);
  }
  /* la testa dell'arma si ferma al pavimento, non ci entra */
  const TERRA = -0.42, LUNGA = 0.52;
  function sopra(a, mano) {
    const y = Math.max(-0.98, (TERRA - mano) / LUNGA);
    if (a[1] >= y) return a;
    const k = Math.sqrt(1 - y * y) / (Math.hypot(a[0], a[2]) || 1);
    return [a[0] * k, y, a[2] * k];
  }
  function scheletro(posa, chi, gia) {
    if (chi && chi.nomi) return posa.sk || { R: Object.fromEntries(chi.nomi.map((n) => [n, [0, 0, 0, 1]])), P: Object.fromEntries(chi.nomi.map((n) => [n, chi.ossa[n][1]])), O: chi.ossa, N: chi.nomi }; // chi non è fatto come un uomo porta il suo scheletro già piegato (js/serpe3d.js)
    const R = {}, P = {}, X = [1, 0, 0], O = (chi && chi.ossa) || OSSA, rip = (n) => O[n][1], kk = (chi && chi.gambe) || 1;
    let im2 = null; // com'è messa l'arma nella destra
    const metti = (n, q) => { const p = O[n][0]; R[n] = p ? molt(R[p], q) : q; P[n] = p ? piu(P[p], gira(R[p], meno(rip(n), rip(p)))) : piu(rip(n), per(posa.alza || [0, 0, 0], kk)); };
    for (const n of ['bacino', 'busto', 'testa', 'manto']) metti(n, posa[n] && posa[n].length === 4 ? posa[n] : gradi(...(posa[n] || [0, 0, 0])));
    for (const L of 'DS') {
      const s = L === 'D' ? -1 : 1, br = 'braccio' + L, av = 'avamb' + L, ma = 'mano' + L, co = 'coscia' + L, ga = 'gamba' + L, pi = 'piede' + L;
      // braccio: la mano va dove dice la posa, il gomito si piega da solo
      const q = R.busto, S = piu(P.busto, gira(q, meno(rip(br), rip('busto')))), m = posa[ma] || {};
      const la = lungo(meno(rip(av), rip(br))), lb = lungo(meno(rip(ma), rip(av)));
      const im = chi && chi.arma && chi.arma[L];
      // armi a due mani: la sinistra impugna il manico dove dice il modello dell'arma (presa2), finché la posa non la lascia andare
      const lungoAsta = posa.asta && posa.asta.w > 0.01, doppia = L === 'S' && im && im2 && !posa.lascia && (chi.presa2 || lungoAsta);
      let r3 = null, meta2 = null;
      if (doppia) { // posa.asta: dove mette la sinistra chi para col manico { d: metri dalla destra, w: quanto }
        const w2 = chi.presa2 ? 1 : posa.asta.w, d2 = (chi.scorre || 0) + (chi.presa2 && !lungoAsta ? chi.presa2[1] : chi.presa2 ? chi.presa2[1] * (1 - posa.asta.w) + posa.asta.d * posa.asta.w : posa.asta.d);
        r3 = verso(im, im2.a, im2.f);
        meta2 = meno(piu(im2.centro, per(im2.a, d2 / chi.metri)), gira(r3, meno(chi.presa.S, rip(ma))));
        const manca = lungo(meno(meta2, S)) - (la + lb) * 0.985;
        if (manca > 0.004 && !gia && chi.presa2) { // la sinistra non ci arriva: tutta l'arma si avvicina a lei
          const v = gira([-R.busto[0], -R.busto[1], -R.busto[2], R.busto[3]], per(uno(meno(S, meta2)), manca / (la + lb)));
          return scheletro({ ...posa, manoD: { ...posa.manoD, a: piu(posa.manoD.a, v) } }, chi, true);
        }
        if (w2 < 1) { meta2 = piu(per(meta2, w2), per(piu(S, gira(q, per(m.a, la + lb))), 1 - w2)); if (w2 < 0.6) r3 = null; }
      }
      const meta = meta2 ? meta2 : m.a ? piu(S, gira(q, per(m.a, la + lb))) : piu(S, gira(q, meno(rip(ma), rip(br))));
      const g = due(S, meta, la, lb, gira(q, m.gomito || [s * 0.75, -0.25, -0.6]));
      const r1 = molt(daA(uno(gira(q, meno(rip(av), rip(br)))), uno(meno(g.centro, S))), q);
      const r2 = molt(daA(uno(gira(r1, meno(rip(ma), rip(av)))), uno(meno(g.fine, g.centro))), r1);
      if (!r3) r3 = r2;
      if (!doppia && im && m.arma) { // l'arma punta dove deve e il filo guarda dove colpisce
        const a1 = sopra(uno(gira(q, m.arma)), g.fine[1]), f = gira(q, m.filo || [0, -1, 0]);
        r3 = verso(im, a1, f);
        if (L === 'D') im2 = { a: a1, f, centro: piu(g.fine, gira(r3, meno(chi.presa.D, rip(ma)))) };
      }
      R[br] = r1; P[br] = S; R[av] = r2; P[av] = g.centro; R[ma] = r3; P[ma] = g.fine;
      // gamba: il piede sta dove è piantato, il ginocchio va avanti
      const p = posa[pi] || {}, H = piu(P.bacino, gira(R.bacino, meno(rip(co), rip('bacino')))), piede = piu(rip(pi), per(p.a || [0, 0, 0], kk)), lc = lungo(meno(rip(ga), rip(co))), lg = lungo(meno(rip(pi), rip(ga)));
      const volto = asse(0, 1, 0, (p.fuori || 0) * GR), k = due(H, piede, lc, lg, p.ginocchio || gira(volto, [s * 0.12, 0, 1]));
      // la rotula resta davanti: prima l'asse della gamba, poi la rotazione attorno a esso viene dalla differenza più corta
      R[co] = molt(daA(uno(gira(volto, meno(rip(ga), rip(co)))), uno(meno(k.centro, H))), volto); P[co] = H;
      R[ga] = molt(daA(uno(gira(R[co], meno(rip(pi), rip(ga)))), uno(meno(k.fine, k.centro))), R[co]); P[ga] = k.centro;
      R[pi] = molt(volto, asse(X[0], 0, 0, (p.punta || 0) * GR)); P[pi] = k.fine;
    }
    return { R, P, O };
  }
  /* matrici per la pelle, in colonna come le vuole la scheda grafica */
  function matrici(sk, fuori) {
    const rip = (n) => (sk.O || OSSA)[n][1];
    (sk.N || NOMI).forEach((n, i) => {
      const [x, y, z, w] = sk.R[n], o = i * 16, p = rip(n), t = meno(sk.P[n], gira(sk.R[n], p));
      fuori[o] = 1 - 2 * (y * y + z * z); fuori[o + 1] = 2 * (x * y + z * w); fuori[o + 2] = 2 * (x * z - y * w); fuori[o + 3] = 0;
      fuori[o + 4] = 2 * (x * y - z * w); fuori[o + 5] = 1 - 2 * (x * x + z * z); fuori[o + 6] = 2 * (y * z + x * w); fuori[o + 7] = 0;
      fuori[o + 8] = 2 * (x * z + y * w); fuori[o + 9] = 2 * (y * z - x * w); fuori[o + 10] = 1 - 2 * (x * x + y * y); fuori[o + 11] = 0;
      fuori[o + 12] = t[0]; fuori[o + 13] = t[1]; fuori[o + 14] = t[2]; fuori[o + 15] = 1;
    });
    return fuori;
  }

  /* ---------- mosse ---------- */
  const GIU = { D: [-0.20, -0.95, 0.12], S: [0.20, -0.95, 0.12] }; // braccia lungo i fianchi, in lunghezze di braccio
  const POSATA = [0.17, -0.34, 0.92], FILO = [0.05, -0.93, -0.35];   // l'ascia a riposo, com'è nel disegno
  /* fermo, ma vivo: il petto respira, il peso passa da una gamba all'altra, la testa si guarda intorno */
  function riposo(ms, seme = 0) {
    const t = ms / 1000 + seme * 1.7, r = Math.sin(t * TAU / 3.6), p = Math.sin(t * TAU / 7.4), g = Math.sin(t * TAU / 11.3 + 1);
    return {
      alza: [0.012 * p, -0.006 + 0.003 * r, 0], bacino: [0, 2 * p, 1.6 * p], busto: [1.5 - 1.6 * r, -1.5 * p, -1.4 * p], testa: [4 + 1.3 * r, 9 * g * Math.abs(g) + 1.5 * p, 1.2 * p],
      manoD: { a: piu(GIU.D, [-0.015 * r, 0.02 * r, 0.02 * p]), arma: piu(POSATA, [0, 0.03 * r, 0]), filo: FILO }, manoS: { a: piu(GIU.S, [0.015 * r, 0.02 * r, -0.02 * p]) },
      piedeD: { a: [-0.012, 0, -0.012], fuori: -9 }, piedeS: { a: [0.012, 0, 0.022], fuori: 9 }
    };
  }
  /* c = cicli fatti (un ciclo, due passi); passo = strada di un ciclo; v = quanto corre, 0..1 */
  function cammina(c, passo, v = 1) {
    const APP = 0.42, S = Math.min(0.30, passo * APP), f = ((c % 1) + 1) % 1, posa = {};
    for (const L of 'DS') {
      const s = L === 'D' ? -1 : 1, u = (f + (L === 'D' ? 0 : 0.5)) % 1;
      let z, y = 0, punta = 0;
      if (u < APP) { // piede piantato: scorre indietro esattamente quanto il corpo va avanti
        const k = u / APP; z = S * (0.5 - k); punta = k < 0.2 ? -14 * (1 - k / 0.2) : k > 0.62 ? 34 * ((k - 0.62) / 0.38) ** 1.4 : 0; y = k > 0.62 ? 0.024 * ((k - 0.62) / 0.38) : 0;
      } else { // in volo: si stacca, passa sotto e si allunga per il prossimo appoggio
        const k = (u - APP) / (1 - APP), e = dolce(k); z = S * (-0.5 + e); y = 0.024 * (1 - k) + 0.082 * Math.sin(Math.PI * Math.min(1, k * 1.08)) * (1 - 0.35 * k); punta = 34 * (1 - dolce(k / 0.45)) - 14 * dolce((k - 0.55) / 0.45);
      }
      posa['piede' + L] = { a: [-s * 0.012, y * v, z * v + 0.012], punta: punta * v, fuori: s * 5 };
    }
    // il corpo è più basso quando il peso cade sul piede, più alto a metà volo; il bacino avanza col piede che va avanti, le spalle al contrario
    const giro = Math.cos((f - 0.02) * TAU), su = -Math.cos((f - APP * 0.42) * 2 * TAU);
    posa.alza = [-0.016 * Math.cos((f - 0.2) * TAU) * v, -0.022 + 0.017 * su * v, 0.012];
    posa.bacino = [5 * v, 9 * giro * v, -3.5 * Math.cos((f - 0.2) * TAU) * v];
    posa.busto = [7 * v + 1.5 * su * v, -17 * giro * v, 3 * Math.cos((f - 0.2) * TAU) * v];
    posa.testa = [-7 * v - 1.5 * su * v, 8 * giro * v, 0];
    const b = giro * v;
    posa.manoD = { a: [-0.24 + 0.05 * b, -0.86 + 0.05 * Math.abs(b), 0.20 - 0.40 * b], arma: [0.20, -0.30 - 0.2 * b, 0.92], filo: FILO };
    posa.manoS = { a: [0.24 - 0.10 * Math.max(0, b), -0.84 + 0.12 * Math.max(0, b), 0.18 + 0.46 * b] };
    return posa;
  }
  /* Colpo d'ascia dall'alto. Tempi in ms: carica, un istante appeso, discesa, colpo a IMPATTO, fermo, strappo, ritorno.
     d = quanto il corpo è già avanzato (in altezze del modello): i piedi piantati restano dove sono. */
  const COLPO = { ms: 1500, impatto: 560, fermo: 75 };
  function colpo(ms, d, dMax) {
    // il fermo all'impatto: il tempo del corpo si ferma per qualche istante, poi riparte
    const I = COLPO.impatto, F = COLPO.fermo, t = ms < I ? ms : ms < I + F ? I + (ms - I) * 0.10 : ms - F * 0.9, c = (k) => curva(k, t);
    const P = {
      alza: c([[0, [0, -0.006, 0]], [170, [-0.015, -0.036, -0.030]], [400, [-0.022, 0.012, -0.050]], [475, [-0.012, 0.010, -0.015]], [560, [0.010, -0.058, 0.045]], [680, [0.014, -0.066, 0.052]], [900, [0.008, -0.045, 0.030]], [1150, [0, -0.014, 0.004]], [1430, [0, -0.006, 0]]]),
      bacino: c([[0, [0, 0, 0]], [170, [3, -14, 0]], [400, [-6, -30, 2]], [470, [0, -12, 0]], [560, [13, 20, 0]], [690, [15, 25, 0]], [950, [8, 12, 0]], [1430, [0, 0, 0]]]),
      busto: c([[0, [1.5, 0, 0]], [170, [8, -12, 3]], [400, [-17, -26, 7]], [450, [-19, -20, 6]], [505, [2, 4, 0]], [560, [27, 21, -5]], [690, [33, 27, -6]], [950, [18, 13, -2]], [1250, [0, 0, 0]], [1430, [1.5, 0, 0]]]),
      testa: c([[0, [4, 0, 0]], [170, [-2, 20, 0]], [400, [8, 46, -4]], [470, [6, 28, 0]], [560, [-18, -28, 3]], [690, [-20, -34, 3]], [950, [-10, -16, 0]], [1430, [4, 0, 0]]]),
      manoD: {
        a: c([[0, GIU.D], [170, [-0.42, -0.72, -0.22]], [320, [-0.62, 0.22, -0.20]], [410, [-0.34, 0.74, -0.16]], [455, [-0.22, 0.86, 0.02]], [500, [0.00, 0.66, 0.66]], [532, [0.16, 0.16, 0.93]], [560, [0.24, -0.26, 0.88]], [690, [0.34, -0.60, 0.66]], [860, [0.32, -0.64, 0.58]], [1120, [-0.04, -0.80, 0.36]], [1430, GIU.D]]),
        arma: c([[0, POSATA], [170, [-0.25, -0.25, 0.75]], [320, [-0.25, 0.85, 0.10]], [410, [-0.05, 0.50, -0.80]], [455, [0.02, 0.18, -0.96]], [500, [0.02, 0.90, -0.10]], [532, [0.02, 0.66, 0.74]], [560, [0.06, -0.06, 1.0]], [690, [0.16, -0.62, 0.78]], [860, [0.18, -0.60, 0.78]], [1120, [0.18, -0.30, 0.90]], [1430, POSATA]]),
        filo: c([[0, FILO], [170, [0.1, -0.9, 0.2]], [320, [0.05, 0.1, 1]], [410, [0.05, 0.8, 0.6]], [455, [0, 1, 0.2]], [500, [0, 0.2, 1]], [532, [0, -0.7, 0.7]], [560, [0, -1, -0.05]], [860, [-0.05, -0.85, -0.5]], [1430, FILO]]),
        gomito: c([[0, [-0.75, -0.25, -0.6]], [320, [-0.9, 0.1, -0.35]], [430, [-0.9, 0.15, 0.25]], [560, [-0.7, -0.55, -0.1]], [900, [-0.75, -0.35, -0.5]], [1430, [-0.75, -0.25, -0.6]]])
      },
      manoS: {
        a: c([[0, GIU.S], [170, [0.30, -0.70, 0.42]], [400, [0.30, -0.10, 0.84]], [470, [0.36, -0.30, 0.66]], [560, [0.62, -0.52, -0.30]], [690, [0.60, -0.50, -0.46]], [950, [0.42, -0.76, -0.16]], [1430, GIU.S]]),
        gomito: c([[0, [0.75, -0.25, -0.6]], [400, [0.8, -0.6, 0]], [560, [0.8, 0.1, -0.5]], [1430, [0.75, -0.25, -0.6]]])
      }
    };
    // piedi: il destro resta piantato mentre il corpo parte, il sinistro fa il passo e batte a terra con il colpo; poi si torna indietro
    const D = dMax, sin = curva([[0, 0], [330, 0], [525, D + 0.10], [1000, D + 0.10], [1230, 0]], ms), des = curva([[0, 0], [545, 0], [720, D - 0.07], [1130, D - 0.07], [1380, 0]], ms);
    const arco = (a, b, h) => (ms > a && ms < b ? h * Math.sin(Math.PI * (ms - a) / (b - a)) : 0);
    P.piedeS = { a: [0.012, arco(330, 525, 0.085) + arco(1000, 1230, 0.04), 0.022 + sin - d], punta: ms > 470 && ms < 530 ? -16 * Math.sin(Math.PI * (ms - 470) / 60) : arco(330, 470, 18), fuori: 7 };
    P.piedeD = { a: [-0.012, arco(545, 720, 0.05) + arco(1130, 1380, 0.04) + (ms > 430 && ms < 545 ? 0.022 * dolce((ms - 430) / 115) : 0), -0.012 + des - d], punta: curva([[0, 0], [400, 4], [545, 34], [720, 4], [1130, 6], [1250, 14], [1380, 0]], ms), fuori: -14 };
    return P;
  }
  /* ---------- mosse registrate (js/mosse3d.js) ---------- */
  const M3 = root.SQ_MOSSE3D || (typeof require === 'function' ? require('./mosse3d.js') : {});
  const CAMPI = [['alza', '', 3], ['bacino', '', 3], ['busto', '', 3], ['testa', '', 3], ['manoD', 'a', 3], ['manoD', 'gomito', 3], ['manoD', 'arma', 3], ['manoD', 'filo', 3], ['manoS', 'a', 3], ['manoS', 'gomito', 3], ['piedeD', 'a', 3], ['piedeD', 'punta', 1], ['piedeD', 'fuori', 1], ['piedeS', 'a', 3], ['piedeS', 'punta', 1], ['piedeS', 'fuori', 1]];
  const LARGO = CAMPI.reduce((n, c) => n + c[2], 0);
  const quanti = (nome) => (M3[nome].q.length / LARGO - 1) * M3[nome].passo;
  function registrata(nome, f) {
    const m = M3[nome], ultimo = m.q.length / LARGO - 1, u = fra(f / m.passo, 0, ultimo), i = Math.min(ultimo - 1, Math.floor(u)), t = u - i, P = {};
    let o = i * LARGO;
    for (const [a, b, n] of CAMPI) {
      const v = Array.from({ length: n }, (_, k) => m.q[o + k] * (1 - t) + m.q[o + LARGO + k] * t); o += n;
      if (!b) P[a] = v; else (P[a] = P[a] || {})[b] = n === 1 ? v[0] : v;
    }
    return P;
  }
  /* il colpo d'ascia vero: il corpo si muove come nella registrazione, il tempo lo battiamo noi (carica lenta, discesa tre volte più svelta, fermo, ritorno pesante) e i piedi restano dove appoggiano */
  const TEMPO = [[0, 5], [150, 15], [330, 25], [455, 33], [500, 36.5], [560, 45], [700, 62], [900, 69], [1200, 88], [1500, 104]];
  const piu_ = (a, k) => a.map((v) => v * k);
  function colpoVero(ms, d, dMax) {
    const I = COLPO.impatto, F = COLPO.fermo, t = ms < I ? ms : ms < I + F ? I + (ms - I) * 0.10 : ms - F * 0.9, P = registrata('ascia', curva(TEMPO, t)), B = colpo(ms, d, dMax);
    const forte = curva([[0, 1], [330, 1.25], [560, 1.3], [900, 1.15], [1500, 1]], t);
    P.bacino = P.bacino.map((v, i) => v * forte + (i === 1 ? B.bacino[1] * 0.5 : 0)); P.busto = piu_(P.busto, forte);
    P.testa = P.testa.map((v, i) => v + (i === 1 ? -B.bacino[1] * 0.4 : 0));
    P.alza = [P.alza[0] * 0.6, P.alza[1] * 0.7 + B.alza[1] * 0.7, B.alza[2]];
    // l'ascia sale più in alto e più lontana dal corpo di quanto farebbe un uomo vero: dall'alto, piccola sulla mappa, si deve leggere
    const alta = curva([[150, 0], [400, 0.55], [470, 0.55], [545, 0.2], [700, 0]], t);
    for (const k of ['a', 'arma', 'filo', 'gomito']) P.manoD[k] = P.manoD[k].map((v, i) => v * (1 - alta) + B.manoD[k][i] * alta);
    P.piedeD = B.piedeD; P.piedeS = B.piedeS;
    return P;
  }
  /* gli altri colpi: chiavi in js/colpi3d.js; i passi sono quelli del colpo d'ascia, tiro e magia si fanno da fermi.
     due = arma a due mani: la guardia da cui si parte e a cui si torna è la sua */
  const K3 = root.SQ_COLPI3D || (typeof require === 'function' ? require('./colpi3d.js') : {});
  const T3 = root.SQ_TENUTA3D || (typeof require === 'function' ? require('./tenuta3d.js') : null);
  /* due: false, true (due mani) o il nome di una tenuta: 'arco', 'asta', 'balestra', 'pistola', 'fianco' */
  const inGuardia = (p, due, corre) => (typeof due === 'string' && due ? T3.guardia(p, due, corre) : due ? conDue(p) : p);
  function colpoDi(nome, ms, d, dMax, due) {
    const T = K3[nome], I = T.ms ? T.ms / 2 : COLPO.impatto, F = T.ms ? 0 : COLPO.fermo, t = ms < I ? ms : ms < I + F ? I + (ms - I) * 0.10 : ms - F * 0.9;
    const B = inGuardia(attesa(0), due), P = {}, leggi_ = (k, g) => curva(k.map(([q, v]) => [q, v === 'G' ? g : v]), t);
    for (const n of ['alza', 'bacino', 'busto', 'testa']) P[n] = leggi_(T[n], B[n]);
    for (const n of ['manoD', 'manoS']) { P[n] = { ...B[n] }; for (const k in T[n]) P[n][k] = leggi_(T[n][k], B[n][k]); }
    for (const n of ['tesa', 'incocca', 'vuota']) if (T[n]) P[n] = curva(T[n], ms);
    if (T.ms) { // da fermo: il destro va indietro, il sinistro un po' avanti, e lì restano finché non è finita
      const w = dolce(ms / 220) * dolce((T.ms - ms) / 260), arco = nome === 'arco';
      P.piedeD = { ...B.piedeD, a: piu(B.piedeD.a, [-0.03 * w, 0, (arco ? -0.07 : -0.05) * w]), fuori: B.piedeD.fuori - (arco ? 45 : 15) * w };
      P.piedeS = { ...B.piedeS, a: piu(B.piedeS.a, [0.02 * w, 0, 0.05 * w]) };
    } else { const c = colpo(ms, d, dMax); P.piedeD = c.piedeD; P.piedeS = c.piedeS; }
    return P;
  }
  /* tenuta di un'arma a due mani: di traverso davanti al corpo, tutte e due le mani sul manico */
  const conDue = (p) => ({ ...p, manoD: { ...p.manoD, a: [0.02, -0.50 + (p.manoD.a[1] + 0.95) * 0.15, 0.62], arma: [-0.50, 0.66, 0.56], filo: [0, -0.5, 0.86], gomito: [-0.8, -0.5, -0.3] } });
  /* attesa in guardia: il respiro e lo spostarsi del peso sono registrati; la testa ogni tanto si guarda intorno */
  function attesa(ms, seme = 0) {
    const n = quanti('attesa'), t = ms / 1000 + seme * 1.7, P = registrata('attesa', (t * 24) % n), g = Math.sin(t * TAU / 11.3 + 1);
    P.piedeD.a[0] -= 0.022; P.piedeS.a[0] += 0.022; // gambe larghe, da nano
    P.testa[1] += 10 * g * Math.abs(g);
    return P;
  }
  /* corsa registrata, allungata quanto serve perché il piede a terra arretri come il corpo avanza */
  function corri(c, passo) {
    const n = quanti('passo'), k = passo / M3.passo.strada, P = registrata('passo', (((c % 1) + 1) % 1) * n);
    for (const L of 'DS') { const f = P['piede' + L]; f.a[2] *= k; f.a[1] = f.a[1] * 1.15; }
    P.alza[1] = P.alza[1] * 1.2 - 0.012 * (k - 1); P.alza[2] = 0;
    P.busto[0] += 4;
    return P;
  }
  /* quanto avanza il corpo durante il colpo, 0..1 */
  const avanza = (ms) => curva([[0, 0], [170, -0.06], [380, -0.10], [470, 0.42], [560, 1], [700, 1.02], [1020, 0.96], [1400, 0], [1500, 0]], ms);
  /* preso: il colpo piega il petto, il piede dietro fa un passo e lo ferma, poi si torna in guardia.
     Busto, bacino e testa vengono dalla registrazione (qui battuta molto più svelta), i piedi stanno dove appoggiano.
     d = quanto il corpo è già arretrato, dMax = quanto arretra al massimo (altezze del modello) */
  const TEMPO_PRESO = [[0, 4], [90, 14], [170, 20], [260, 22], [460, 30], [900, 46]];
  function preso(ms, forza = 1, d = 0, dMax = 0) {
    const c = (k) => curva(k, ms), P = registrata('preso', curva(TEMPO_PRESO, ms)), Z = registrata('preso', TEMPO_PRESO[0][1]), w = 1.15 * forza, B = attesa(0);
    const piega = (n, k) => P[n].map((v, i) => B[n][i] + (v - Z[n][i]) * k);
    const colpo = c([[0, 0], [55, 1], [150, 0.25], [300, 0]]) * forza; // la frustata del primo istante: nella registrazione manca
    const arco = (a, b, h) => (ms > a && ms < b ? h * Math.sin(Math.PI * (ms - a) / (b - a)) : 0);
    const F = B.piedeD, S = B.piedeS, passo = c([[0, 0], [60, 0], [210, dMax + 0.07], [560, dMax + 0.07], [780, 0]]);
    const busto = piega('busto', w), testa = piega('testa', w);
    return {
      alza: [B.alza[0] + (P.alza[0] - Z.alza[0]) * w, B.alza[1] + (P.alza[1] - Z.alza[1]) * w - 0.02 * colpo, B.alza[2] - 0.02 * colpo],
      bacino: piega('bacino', w), busto: [busto[0] - 9 * colpo, busto[1] + 16 * colpo, busto[2] + 5 * colpo], testa: [testa[0] + 16 * c([[0, 0], [45, 1], [120, -1.1], [260, 0]]) * forza, testa[1] + 12 * colpo, testa[2]],
      manoD: { a: c([[0, B.manoD.a], [90, [-0.62, -0.60, 0.30]], [260, [-0.42, -0.72, 0.36]], [820, B.manoD.a]]), arma: c([[0, B.manoD.arma], [110, [-0.30, 0.05, 0.92]], [300, [0.05, -0.25, 0.95]], [820, B.manoD.arma]]), filo: B.manoD.filo, gomito: B.manoD.gomito },
      manoS: { a: c([[0, B.manoS.a], [90, [0.62, -0.38, 0.44]], [270, [0.10, -0.40, 0.62]], [820, B.manoS.a]]), gomito: B.manoS.gomito },
      piedeD: { ...F, a: [F.a[0] - 0.02 * dolce(ms / 200), F.a[1] + arco(60, 210, 0.05) + arco(560, 780, 0.04), F.a[2] + d - passo], punta: arco(60, 170, 20) },
      piedeS: { ...S, a: [S.a[0], S.a[1] + 0.02 * dolce(d * 12), S.a[2] + d], punta: -14 * dolce(d * 10) }
    };
  }
  /* caduta all'indietro e rialzarsi: registrate, con l'urto iniziale e i tempi nostri. A terra il corpo si sposta perché resti dentro la sua casella. */
  const CADUTA = { ms: 1500, tempo: [[0, 4], [110, 13], [300, 24], [470, 33], [600, 41], [700, 47], [900, 57], [1200, 72], [1500, 84]] };
  const RIALZA = { ms: 2800, tempo: [[0, 0], [560, 9], [760, 13.5], [1040, 18], [1250, 25], [1800, 50], [2300, 68], [2800, 84]] };
  const aTerra = (P, k, su) => { // k = quanto è a terra: il corpo di Borin è più grosso di quello registrato, quindi sta più alto
    P.alza = piu(P.alza, [0.10 * k, su * k, 0.30 * k]);
    for (const L of 'DS') P['piede' + L].a = piu(P['piede' + L].a, [0.10 * k, 0.02 * k, 0.30 * k]);
    return P;
  };
  function caduta(ms, m) {
    const P = registrata('cade', curva(CADUTA.tempo, Math.min(ms, CADUTA.ms))), k = dolce(fra((ms - 380) / 420));
    aTerra(P, k, 0.07);
    const colpo = ms < 260 ? curva([[0, 0], [50, 1], [140, 0.2], [260, 0]], ms) : 0;
    P.busto = piu(P.busto, [-10 * colpo, 14 * colpo, 0]); P.testa = piu(P.testa, [12 * colpo, 8 * colpo, 0]);
    P.manto = [curva([[0, 0], [300, 26], [560, 30], [760, 4], [1000, 0]], Math.min(ms, 1000)), 0, 0];
    if (m) { m.mx = P.manto.slice(); m.mv = [0, 0, 0]; }
    return ms < 130 ? unisci(attesa(0), P, dolce(ms / 130)) : P;
  }
  function rialzata(ms, ora, seme) {
    const P = registrata('rialza', curva(RIALZA.tempo, ms)), k = 1 - dolce(fra((ms - 1200) / 900));
    P.alza = piu(P.alza, [-0.04 * k, 0.07 * k, 0.05 * k]);
    for (const L of 'DS') P['piede' + L].a = piu(P['piede' + L].a, [-0.04 * k, 0.03 * k, 0.05 * k]);
    P.manto = [0, 0, 0];
    if (ms < 560) { // da steso i gradi non si possono mescolare uno a uno: il bacino si fonde come rotazione intera
      const A = caduta(1e6), u = dolce(ms / 560), a = gradi(...A.bacino), b = gradi(...P.bacino), v = a.reduce((t, x, i) => t + x * b[i], 0) < 0 ? -1 : 1, q = a.map((x, i) => x * (1 - u) + b[i] * v * u), l = Math.hypot(...q);
      return { ...unisci(A, P, u), bacino: q.map((x) => x / l) };
    }
    return ms > RIALZA.ms - 450 ? unisci(P, attesa(ora, seme), dolce((ms - RIALZA.ms + 450) / 450)) : P;
  }
  /* a terra ma vivo: un ginocchio giù, l'arma puntata sul pavimento */
  function chino() {
    const b = attesa(0);
    return { ...b, alza: [0, -0.115, -0.02], bacino: [8, -10, 0], busto: [20, 4, 0], testa: [-6, 8, 0], manoD: { ...b.manoD, a: [-0.30, -0.62, 0.52], arma: [0.15, -0.75, 0.6] }, manoS: { ...b.manoS, a: [0.12, -0.62, 0.52] }, piedeD: { a: [-0.02, 0.03, -0.15], punta: 48, fuori: -8 }, piedeS: { a: [0.02, 0, 0.10], punta: 0, fuori: 10 } };
  }
  /* il colpo va a vuoto: un passo svelto alla sua sinistra, basso, col busto che si toglie dalla linea.
     d = quanto il corpo è già di lato (gambe di Borin), dMax = quanto ci va; prima si muove il piede da quella parte, poi l'altro */
  function schiva(ms, d, dMax) {
    const b = attesa(0), c = (k) => curva(k, ms), arco = (a, z, h) => (ms > a && ms < z ? h * Math.sin(Math.PI * (ms - a) / (z - a)) : 0), w = c([[0, 0], [150, 1], [430, 0.8], [760, 0]]);
    const s = c([[0, 0], [20, 0], [160, dMax], [520, dMax], [700, 0]]), r = c([[0, 0], [130, 0], [260, dMax], [420, dMax], [600, 0]]), m = (a, q) => a.map((v, i) => v + (q[i] - v) * w);
    return {
      ...b, alza: [0, -0.075 * w, -0.03 * w], bacino: m(b.bacino, [4, -14, -7]), busto: m(b.busto, [12, -20, -16]), testa: m(b.testa, [-6, 26, 12]),
      manoD: { ...b.manoD, a: m(b.manoD.a, [-0.55, -0.50, 0.42]), arma: m(b.manoD.arma, [0.25, 0.30, 0.92]) }, manoS: { ...b.manoS, a: m(b.manoS.a, [0.30, -0.25, 0.62]) },
      piedeS: { ...b.piedeS, a: piu(b.piedeS.a, [s - d, arco(20, 160, 0.05) + arco(520, 700, 0.03), 0]) }, piedeD: { ...b.piedeD, a: piu(b.piedeD.a, [r - d, arco(130, 260, 0.05) + arco(420, 600, 0.03), 0]) }
    };
  }
  /* parata: l'arma di traverso davanti al petto, la sinistra corre sul manico, l'urto (a 0,24 del gesto) spinge indietro le braccia e piega le gambe */
  function para(t, magia) {
    const b = attesa(0), w = curva([[0, 0], [0.17, 1], [0.60, 1], [1, 0]], t), u = magia ? 0 : curva([[0.235, 0], [0.29, 1], [0.42, 0.45], [0.62, 0]], t), m = (a, q) => a.map((v, i) => v + (q[i] - v) * w);
    return {
      ...b, alza: [0, -0.05 * w - 0.035 * u, -0.02 * w - 0.05 * u], bacino: m(b.bacino, [4 + 5 * u, -16, 0]), busto: m(b.busto, [9 - 15 * u, -8 + 5 * u, 0]), testa: m(b.testa, [2 + 9 * u, 22, 0]),
      manoD: { a: m(b.manoD.a, [0.02, 0.16 - 0.14 * u, 0.72 - 0.20 * u]), arma: m(b.manoD.arma, [0.92, 0.34 - 0.12 * u, 0.16]), filo: m(b.manoD.filo, [0, 0.1, 1]), gomito: m(b.manoD.gomito, [-0.8, -0.6, -0.1]) },
      manoS: { a: m(b.manoS.a, [-0.05, 0.12, 0.70 - 0.2 * u]), gomito: m(b.manoS.gomito, [0.8, -0.6, -0.1]) }, asta: { d: 0.30, w: magia ? 0 : w },
      piedeD: { ...b.piedeD, a: piu(b.piedeD.a, [-0.03 * w, 0.03 * Math.sin(Math.PI * fra(t / 0.17)) , -0.09 * w]), fuori: b.piedeD.fuori - 14 * w }
    };
  }
  const unisci = (A, B, t) => { // da A a B
    if (t <= 0) return A; if (t >= 1) return B;
    const f = (a, b) => (Array.isArray(a) || Array.isArray(b) ? [0, 1, 2].map((i) => ((a || [0, 0, 0])[i] || 0) * (1 - t) + ((b || [0, 0, 0])[i] || 0) * t) : typeof a === 'object' || typeof b === 'object' ? Object.fromEntries([...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])].map((k) => [k, a && b && a[k] !== undefined && b[k] !== undefined ? f(a[k], b[k]) : Array.isArray((a || {})[k] || (b || {})[k]) ? (a || {})[k] || (b || {})[k] : f((a || {})[k], (b || {})[k])])) : (a || 0) * (1 - t) + (b || 0) * t);
    return f(A, B);
  };

  /* ---------- il corpo nel gioco ---------- */
  const pronti = {}, attese = {};
  function carica(chi) {
    if (attese[chi]) return attese[chi];
    const f = CHI[chi].file, im = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = f + '.webp?v=' + VERSIONE; });
    attese[chi] = Promise.all([root.fetch(f + '.bin?v=' + VERSIONE).then((r) => { if (!r.ok) throw new Error('corpo 3D non trovato'); return r.arrayBuffer(); }), im]).then(([b, immagine]) => (pronti[chi] = { ...leggi(b), immagine }));
    attese[chi].catch(() => { delete attese[chi]; });
    return attese[chi];
  }
  function leggi(b) {
    const n = new DataView(b).getUint32(0, true), d = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
    let o = 4 + n; const prendi = (T, k) => { const a = new T(b, o, k); o += a.byteLength; return a; };
    d.pos = prendi(Int16Array, d.v * 4); d.nor = prendi(Int8Array, d.v * 4); d.uv = prendi(Uint16Array, d.v * 2); d.quali = prendi(Uint8Array, d.v * 4); d.pesi = prendi(Uint8Array, d.v * 4); d.ind = prendi(Uint16Array, d.i);
    return d;
  }
  function geometria(THREE, d, conArma = true) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(d.v * 3), nor = new Int8Array(d.v * 4);
    for (let i = 0; i < d.v; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = d.pos[i * 4 + k] / 30000;
    nor.set(d.nor);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(d.uv, 2, true));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(d.quali, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(d.pesi, 4, true));
    g.setIndex(new THREE.BufferAttribute(conArma ? d.ind : d.ind.subarray(0, d.corpo), 1));
    g.userData.altezza = 1;
    return g;
  }
  /* ---------- armi: un lettore GLB minimo per i file di scripts/oggetti3d/armi_glb.py (metri, presa nell'origine, testa verso +y, filo verso +z) ---------- */
  function leggiArma(b) {
    const v = new DataView(b), n = v.getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), base = 28 + n;
    const TIPI = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, QUANTI = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
    const leggi_ = (i) => { const a = j.accessors[i], w = j.bufferViews[a.bufferView], T = TIPI[a.componentType], o = base + (w.byteOffset || 0) + (a.byteOffset || 0); return new T(b.slice(o, o + a.count * QUANTI[a.type] * T.BYTES_PER_ELEMENT)); };
    const parti = {}; let presa2 = null;
    for (const nodo of j.nodes) {
      const nome = (nodo.name || '').split('.')[0];
      if (nome === 'presa2') presa2 = nodo.translation || [0, 0, 0];
      if (nodo.mesh === undefined) continue;
      const p = j.meshes[nodo.mesh].primitives[0];
      parti[nome] = { pos: leggi_(p.attributes.POSITION), nor: leggi_(p.attributes.NORMAL), uv: leggi_(p.attributes.TEXCOORD_0), ind: leggi_(p.indices) };
    }
    const pezzo = (i) => { const im = j.images[i], w = j.bufferViews[im.bufferView], o = base + (w.byteOffset || 0); return { mime: im.mimeType, dati: b.slice(o, o + w.byteLength) }; };
    const m = (j.materials && j.materials[0]) || {}, fisico = m.pbrMetallicRoughness || {}, foto = {};
    const da = (t) => { const x = j.textures[t.index], w = x.extensions && x.extensions.EXT_texture_webp; return pezzo(w ? w.source : x.source); };
    for (const [nome, t] of [['colore', fisico.baseColorTexture], ['rilievo', m.normalTexture], ['orm', fisico.metallicRoughnessTexture], ['luce', m.emissiveTexture]]) if (t) foto[nome] = da(t);
    return { parti, presa2, foto };
  }
  /* le armi rifatte hanno un modello intero per grado, con metallo e rilievo veri (scripts/oggetti3d/ascia_viva.py); le altre hanno i gradi che si sommano e solo il colore */
  const RIFATTE = new Set(['ascia_battaglia', 'pugnale', 'spada_corta', 'scimitarra', 'stocco', 'spada_lunga', 'spadone',
    'bastone', 'scettro', 'mazza', 'randello', 'martello_guerra', 'maglio', 'lancia', 'giavellotto', 'picca', 'tridente', 'arco_corto', 'arco_lungo', 'arco_composito', 'balestra_mano', 'balestra_leggera', 'balestra_pesante',
    'ascia_bipenne', 'ascia_lancio', 'alabarda', 'falce_guerra', 'falcetto', 'mazzafrusto', 'frusta', 'guanti_ferrati', 'fionda', 'falce_corta', 'mannaia', 'sciabola']);
  /* i pezzi unici che cambiano forma (scripts/oggetti3d/armi_mutanti.py): due modelli, uno per forma, e l'arma comune di cui hanno la presa */
  const UNICHE = { ultima_consegna: 'spada_lunga', mazza_di_ceppi: 'mazza', vena_aperta: 'bastone', argano: 'ascia_bipenne', lunga_attesa: 'arco_lungo', voce_ilvane: 'mazza', debito_breve: 'pugnale', giuramento_brond: 'martello_guerra', registro_bruciato: 'bastone',
    lingua_bronzo: 'pugnale', mano_tesa: 'bastone', innesto: 'bastone', passo_fasciato: 'bastone', corda_muta: 'stocco' };
  for (const id in UNICHE) { RIFATTE.add(id); RIFATTE.add(id + '_b'); }
  const baseDi = (id) => UNICHE[String(id).replace(/_b$/, '')] || id;
  /* lame a due fili: in mano stanno un po' girate, così dall'alto si vede il piatto e non il taglio */
  const DI_PIATTO = { pugnale: 0.7, spada_corta: 0.7, stocco: 0.7, spada_lunga: 0.7, spadone: 0.7, sciabola: 0.45, scimitarra: 0.45, lancia: 0.7, giavellotto: 0.7, picca: 0.7, tridente: 0.7, ultima_consegna: 0.7, ultima_consegna_b: 0.7, debito_breve: 0.7, debito_breve_b: 0.7, giuramento_brond_b: 0.7, lingua_bronzo: 0.7, lingua_bronzo_b: 0.7, corda_muta: 0.7, corda_muta_b: 0.7, mazza_di_ceppi_b: 0.7 };
  const fileArma = (id, grado) => (RIFATTE.has(id) ? id + '_' + grado : id);
  const armi = {}, armiAttese = {};
  /* sul telefono un'arma è lunga cento punti: mezza misura occupa un quarto della memoria. «luce» resta intera: nella sua trasparenza c'è la maschera della pietra, e una tela la rovinerebbe */
  function perTelefono(im, nome) {
    if (nome === 'luce' || !root.matchMedia || !root.matchMedia('(pointer: coarse)').matches || im.naturalWidth <= 512) return im;
    const c = root.document.createElement('canvas'), k = c.getContext('2d'); c.width = im.naturalWidth >> 1; c.height = im.naturalHeight >> 1;
    k.imageSmoothingQuality = 'high'; k.drawImage(im, 0, 0, c.width, c.height);
    return c;
  }
  function caricaArma(id, grado = 0) {
    const f = fileArma(id, grado);
    if (armiAttese[f]) return armiAttese[f];
    armiAttese[f] = root.fetch('art/armi3d/' + f + '.glb?v=' + VERSIONE).then((r) => { if (!r.ok) throw new Error('arma 3D non trovata: ' + f); return r.arrayBuffer(); }).then(async (b) => {
      const a = leggiArma(b);
      a.file = f; a.immagini = {};
      await Promise.all(Object.entries(a.foto).map(([nome, x]) => new Promise((ok, no) => {
        const i = new Image(), u = URL.createObjectURL(new Blob([x.dati], { type: x.mime }));
        i.onload = () => { URL.revokeObjectURL(u); a.immagini[nome] = perTelefono(i, nome); ok(); }; i.onerror = no; i.src = u;
      })));
      a.immagine = a.immagini.colore; a.foto = null;
      return (armi[f] = a);
    });
    armiAttese[f].catch(() => { delete armiAttese[f]; });
    return armiAttese[f];
  }
  /* che cosa si riflette nel ferro: buio, un fuoco caldo da un lato, luce fredda di taglio dall'altro, una fessura chiara in alto */
  const ambienti = new WeakMap();
  function ambiente(THREE, renderer) {
    if (ambienti.has(renderer)) return ambienti.get(renderer);
    const sc = new THREE.Scene(), roba = [], pan = (x, y, z, l, h, r, g, b) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); roba.push(m);
    };
    sc.background = new THREE.Color(0.05, 0.05, 0.06);
pan(-6, 3, 4, 4, 6, 5.2, 3.5, 2.1); pan(6, 2.5, -4, 4, 7, 2, 3.1, 5); pan(2, 8, 2, 6, 2.5, 2.4, 2.4, 2.5); pan(5, 1, 6, 3, 5, 1.5, 1.45, 1.4); pan(0, -6, 0, 14, 14, 0.14, 0.10, 0.07);
    const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(sc, 0.03).texture;
    p.dispose(); roba.forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
    ambienti.set(renderer, t);
    return t;
  }
  /* o.hdr: il passaggio finale del tabellone fa già curva e gamma. Senza, le fa il materiale da solo */
  function materialeArma(THREE, renderer, a, tempra, foto, o = {}) {
    const f = (nome, colori) => { const im = a.immagini[nome]; if (!im) return null; const t = foto('arma3d/' + a.file + '/' + nome, im, false); if (colori && t.encoding !== THREE.sRGBEncoding) { t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; } return t; };
    const orm = f('orm'), tinta = LUMITE[tempra] || LUMITE.nuda, luce = f('luce', true);
    const m = new THREE.MeshStandardMaterial({ map: f('colore', true), normalMap: f('rilievo'), roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, envMap: ambiente(THREE, renderer), envMapIntensity: 1.15, transparent: true });
    if (luce) { m.emissiveMap = luce; m.emissive.setRGB(...tinta); m.emissiveIntensity = 1.9; }
    m.normalScale.set(1, -1); // immagini glTF: la riga 0 sta in alto
    m.onBeforeCompile = (sh) => {
      // sulla mappa l'arma è grande pochi pixel: dove il rilievo cambia da un pixel all'altro il metallo si fa più opaco, altrimenti friggono puntini
      sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nvec3 salto=max(abs(dFdx(normal)),abs(dFdy(normal)));material.roughness=min(1.,material.roughness+.7*max(max(salto.x,salto.y),salto.z));');
      if (luce && tempra !== 'nuda') { // la pietra stessa prende il colore della tempra: dov'è lo dice la trasparenza della mappa di luce
        const k = Math.max(...tinta);
        sh.uniforms.uTinta = { value: new THREE.Vector3(...tinta.map((v) => v / k)) };
        sh.fragmentShader = 'uniform vec3 uTinta;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat pietra=texture2D(emissiveMap,vUv).a;diffuseColor.rgb=mix(diffuseColor.rgb,uTinta*max(diffuseColor.r,diffuseColor.g)*.8,pietra);');
      }
      if (!o.hdr) sh.fragmentShader = sh.fragmentShader.replace('#include <output_fragment>', 'outgoingLight=clamp((outgoingLight*(2.51*outgoingLight+.03))/(outgoingLight*(2.43*outgoingLight+.59)+.14),0.,1.);outgoingLight=pow(outgoingLight,vec3(1./2.2));\n#include <output_fragment>');
    };
    m.customProgramCacheKey = () => 'arma3d' + (luce ? (tempra === 'nuda' ? 'L' : 'T') : '') + (o.hdr ? 'H' : '');
    return m;
  }
  /* i gradi si sommano: +2 accende grado1 e grado2 */
  function geometriaArma(THREE, a, nomi) {
    const pz = nomi.map((n) => a.parti[n]).filter(Boolean), nv = pz.reduce((k, p) => k + p.pos.length / 3, 0), ni = pz.reduce((k, p) => k + p.ind.length, 0);
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), ind = new Uint16Array(ni);
    let v = 0, i = 0;
    for (const p of pz) { pos.set(p.pos, v * 3); nor.set(p.nor, v * 3); uv.set(p.uv, v * 2); p.ind.forEach((q, k) => { ind[i + k] = q + v; }); v += p.pos.length / 3; i += p.ind.length; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(ind, 1));
    return g;
  }
  /* dove sta l'arma nella mano: 16 numeri in colonna, da mettere nella matrice dell'oggetto */
  function matriceArma(sk, chi, L, scala, fuori) {
    const im = chi.arma[L], a = im[0], su = L === 'D' && chi.scorre ? per(a, chi.scorre * scala) : [0, 0, 0], f = uno(meno(im[1], per(a, punto(im[1], a)))), x = croce(a, f), m = 'mano' + L, q = sk.R[m], rip = (n) => (sk.O || OSSA)[n][1];
    const X = gira(q, per(x, scala)), Y = gira(q, per(a, scala)), Z = gira(q, per(f, scala)), t = piu(sk.P[m], gira(q, piu(meno(chi.presa[L], rip(m)), su)));
    [...X, 0, ...Y, 0, ...Z, 0, ...t, 1].forEach((v, i) => { fuori[i] = v; });
    return fuori;
  }

  /* uno scheletro three guidato dalle nostre matrici: le ossa non stanno nella scena */
  function ossatura(THREE, nomi = NOMI) {
    const s = new THREE.Skeleton(nomi.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; return b; }), nomi.map(() => new THREE.Matrix4()));
    s.update = function () { if (this.boneTexture) this.boneTexture.needsUpdate = true; };
    return s;
  }
  const pelle = (THREE, geo, mat, s) => { const m = new THREE.SkinnedMesh(geo, mat); m.bindMode = 'detached'; m.bind(s, new THREE.Matrix4()); m.frustumCulled = false; return m; };

  /* quale mossa del corpo per ogni gesto dello scontro (js/gesti4.js); quelle che mancano usano il colpo */
  /* per i mostri: che gesto è e a che punto (ms della mossa). Magie e tiri partono a metà del gesto (js/gesti4.js): lì deve cadere l'urto della mossa, a 0,37 */
  function gestoMostro(g) {
    if (/preso|contraccolpo|disimpegno/.test(g.nome)) return { colpito: true, forza: 1, ms: g.t * 900, tutto: 900 };
    if (/scarto|parata/.test(g.nome)) return { colpito: true, forza: 0.55, ms: g.t * 760, tutto: 760 };
    if (/magia|tiro/.test(g.nome)) return { colpito: false, forza: 1, ms: 1500 * (g.t < 0.5 ? g.t * 0.74 : 0.37 + (g.t - 0.5) * 1.26), tutto: 1500 };
    return { colpito: false, forza: 1, ms: g.nome === 'colpo3d' ? g.ms : g.t * 1500, tutto: 1500 };
  }
  const GESTI = { contraccolpo: 'preso', preso3d: 'preso', disimpegno: 'preso', scarto: 'schiva', parata: 'para', magia: 'magia', magia3d: 'magia', potere: 'magia', furia: 'para', tiro: 'arco', tiro3d: 'arco' };
  /* lumite dei gradi +2 e +3: il colore lo decide la tempra */
  const TEMPRE = { nuda: 0xffb45a, brace: 0xff6a24, sete: 0xd8283a, filo: 0xdfe8f2, fiele: 0x9ccc4e };
  /* luce della lumite nelle armi rifatte, in lineare */
  const LUMITE = { nuda: [1, 0.30, 0.045], brace: [1, 0.10, 0.015], sete: [0.80, 0.02, 0.035], filo: [0.42, 0.62, 0.85], fiele: [0.26, 0.60, 0.07] };
  const ARMI = new Set(RIFATTE);
  /* l'arma che il personaggio porta davvero; finché il suo modello manca, l'ascia del disegno */
  const armaDi = (a) => ({ id: a && UNICHE[a.unica] ? a.unica + (a.forma ? '_b' : '') : a && ARMI.has(a.id) ? a.id : 'ascia_battaglia', grado: Math.max(0, Math.min(3, (a && a.grado) || 0)), tempra: (a && a.unica === 'vena_aperta' && a.forma && 'sete') || (a && a.tempra) || 'nuda' });

  /* stato: { now, seme, su: gradi in più per la testa quando la telecamera guarda più dall'alto, moto:{fatta, lunga} in altezze del modello o null, gesto:{nome, ms, avanti, dMax} o null }
     m = memoria di questa pedina: serve alle parti che arrivano in ritardo (manto, testa con la barba) */
  function mossa(st, m) {
    let p = attesa(st.now, st.seme);
    const kk = st.gambe || 1; // le strade sono in altezze del modello, le mosse in gambe di Borin
    const dt = fra((st.now - (m.ora === undefined ? st.now : m.ora)) / 1000, 0, 0.05); m.ora = st.now;
    m.corre = fra((m.corre || 0) + (st.moto ? 1 : -1) * dt / 0.13);
    if (st.moto) { const n = Math.max(1, Math.round(st.moto.lunga / kk / 0.80)); m.ciclo = st.moto.fatta / st.moto.lunga * n; m.passo = st.moto.lunga / kk / n; }
    if (m.corre > 0) p = unisci(p, corri(m.ciclo || 0, m.passo || 0.8), dolce(m.corre));
    const tiene = st.tenuta || st.due;
    p = inGuardia(p, tiene, dolce(m.corre));
    if (st.chino) p = unisci(p, chino(), dolce(st.chino) * (1 - dolce(m.corre)));
    const g = st.gesto;
    let fa = '';
    if (g) {
      const tipo = GESTI[g.nome] === 'arco' ? (st.arma ? T3.tiro(st.arma) : 'arco') : GESTI[g.nome] || 'colpo', d = (g.avanti || 0) / kk, dMax = (g.dMax || 0) / kk, fam = K3[st.arma] && !K3[st.arma].ms ? st.arma : null;
      const tutto = tipo === 'colpo' ? COLPO.ms : K3[tipo] ? K3[tipo].ms : tipo === 'schiva' ? 760 : 900, ms = tipo === 'colpo' && g.nome === 'colpo3d' ? g.ms : g.t * tutto;
      const q = tipo === 'colpo' ? (fam ? colpoDi(fam, ms, d, dMax, tiene) : colpoVero(ms, d, dMax)) : K3[tipo] ? colpoDi(tipo, ms, 0, 0, tiene) : tipo === 'preso' ? preso(ms, 1, d, dMax) : tipo === 'schiva' ? schiva(ms, (g.lato || 0) / kk, 0.5 * (g.dMax || 0) / 0.4 / kk) : para(g.t, g.nome !== 'parata');
      const largo = tiene === 'asta' && tipo === 'colpo' && !fam; // dall'asta in piedi all'ascia bassa la mano ha bisogno di più tempo
      p = unisci(p, T3.completa(q, tiene), dolce(Math.min(1, ms / (tipo === 'preso' ? 45 : largo ? 240 : 90), (tutto - ms) / (largo ? 320 : 130))));
      for (const n of ['tesa', 'incocca', 'vuota']) p[n] = q[n] || 0;
      fa = tipo;
    }
    if (st.sinistra && st.sinistra !== 'arco' && root.SQ_SCUDO3D) p = root.SQ_SCUDO3D.tieni(p, st.sinistra, fa, g ? g.t : 0, m.corre);
    // la mappa si guarda dall'alto: il mento sta più su che in un corpo vero, così il viso si vede
    p.testa = [(p.testa || [0, 0, 0])[0] - 17 - 9 * (1 - (m.corre || 0)) * (g ? 0 : 1) - (st.su || 0), ...(p.testa || [0, 0, 0]).slice(1)];
    // manto: un peso appeso alle spalle, tirato da come si muove il petto
    const petto = (p.busto || [0, 0, 0])[0] + (p.bacino || [0, 0, 0])[0], volta = (p.busto || [0, 0, 0])[1] + (p.bacino || [0, 0, 0])[1];
    const meta = [-petto * 0.75 + (m.corre || 0) * 9, -volta * 0.35, 0];
    m.mx = m.mx || meta.slice(); m.mv = m.mv || [0, 0, 0];
    for (let passi = Math.ceil(dt / 0.012), i = 0; i < passi; i++) { const h = dt / passi; for (let k = 0; k < 2; k++) { m.mv[k] += ((meta[k] - m.mx[k]) * 130 - m.mv[k] * 11) * h; m.mx[k] += m.mv[k] * h; } }
    p.manto = [fra(m.mx[0], -9, 38), fra(m.mx[1], -14, 14), 0];
    return p;
  }

  const API = { perTelefono, gestoMostro, UNICHE, baseDi, DI_PIATTO, TEMPRE, armaDi, CHI, OSSA, NOMI, DOVE, COLPO, colpoDi, schiva, curva, scheletro, matrici, riposo, cammina, colpo, colpoVero, attesa, corri, registrata, quanti, avanza, preso, para, CADUTA, RIALZA, caduta, rialzata, chino, unisci, mossa, carica, leggi, leggiArma, caricaArma, geometriaArma, fileArma, RIFATTE, LUMITE, ambiente, materialeArma, matriceArma, geometria, ossatura, pelle, pronto: (c) => pronti[c] || null };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_CORPO3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
