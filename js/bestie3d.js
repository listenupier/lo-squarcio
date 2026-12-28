/* Mostri con lo scheletro loro (né uomini né serpenti): ossa con un padre, e arti che cercano da soli il punto dove poggiare.
   Forma e pelle nascono da scripts/personaggi3d/creatura.py e dal file col nome del mostro. Una posa è:
   { alza:[x,y,z], r:{ osso:[gradi x,y,z] }, arti:{ nome:{ m:[x,y,z] punto da raggiungere, polo:[verso del ginocchio], punta:[gradi], loc: 0..1 quanto segue il corpo } } } */
(function (root) {
  'use strict';
  const C = () => root.SQ_CORPO3D || (typeof require === 'function' ? require('./corpo3d.js') : null);
  const meno = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], piu = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], per = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uno = (a) => per(a, 1 / (Math.hypot(...a) || 1));
  const fra = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), dolce = (t) => { const k = fra(t); return k * k * (3 - 2 * k); };
  const molt = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const gira = (q, v) => { const t = per(croce(q, v), 2); return piu(piu(v, per(t, q[3])), croce(q, t)); };
  const asse = (i, g) => { const m = g * Math.PI / 360, q = [0, 0, 0, Math.cos(m)]; q[i] = Math.sin(m); return q; };
  const gradi = ([x, y, z]) => molt(asse(1, y), molt(asse(0, x), asse(2, z)));
  const daA = (a, b) => { const d = punto(a, b); if (d < -0.9999) { const p = uno(Math.abs(a[0]) < 0.8 ? croce(a, [1, 0, 0]) : croce(a, [0, 1, 0])); return [p[0], p[1], p[2], 0]; } const c = croce(a, b), q = [c[0], c[1], c[2], 1 + d], l = Math.hypot(...q); return q.map((v) => v / l); };
  const verso = (a, b, k) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = a.map((v, i) => v * (1 - k) + s * b[i] * k), l = Math.hypot(...q); return q.map((v) => v / l); };

  /* da A a B, numero per numero, anche dentro gli oggetti; quel che manca da una parte vale come dall'altra */
  function unisci(A, B, t) {
    if (A === undefined) return B; if (B === undefined) return A;
    if (typeof A === 'number') return A + (B - A) * t;
    if (Array.isArray(A)) return A.map((v, i) => unisci(v, B[i], t));
    const o = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) o[k] = unisci(A[k], B[k], t); return o;
  }
  /* arti = { nome: [anca, ginocchio, piede] } */
  function piega(p, chi, arti) {
    const O = chi.ossa, N = chi.nomi, R = {}, P = {}, rip = (n) => O[n][1], capo = N[0], diArto = new Map();
    for (const k in arti) if (p.arti && p.arti[k]) arti[k].forEach((n, i) => diArto.set(n, [k, i]));
    const risolvi = (k) => {
      const [a, b, c] = arti[k], q = p.arti[k], pa = O[a][0], S = piu(P[pa], gira(R[pa], meno(rip(a), rip(pa)))), loc = q.loc || 0;
      let m = q.m; if (loc) { const d = piu(P[capo], gira(R[capo], meno(q.m, rip(capo)))); m = piu(per(m, 1 - loc), per(d, loc)); }
      const la = Math.hypot(...meno(rip(b), rip(a))), lb = Math.hypot(...meno(rip(c), rip(b))); let d = meno(m, S), l = Math.hypot(...d); const f = fra(l, Math.abs(la - lb) * 1.05 + 1e-4, (la + lb) * 0.997); d = per(d, f / (l || 1)); l = f;
      const u = per(d, 1 / l), x = (la * la + l * l - lb * lb) / (2 * l), o = loc ? gira(verso([0, 0, 0, 1], R[capo], loc), q.polo) : q.polo, g = uno(meno(o, per(u, punto(o, u)))), G = piu(S, piu(per(u, x), per(g, Math.sqrt(Math.max(0, la * la - x * x))))), F = piu(S, d);
      R[a] = molt(daA(uno(gira(R[pa], meno(rip(b), rip(a)))), uno(meno(G, S))), R[pa]); P[a] = S;
      R[b] = molt(daA(uno(gira(R[a], meno(rip(c), rip(b)))), uno(meno(F, G))), R[a]); P[b] = G;
      R[c] = molt(verso([0, 0, 0, 1], R[capo], loc), gradi(q.punta || [0, 0, 0])); if (q.segue) R[c] = verso(R[c], molt(R[b], gradi(q.punta || [0, 0, 0])), q.segue); P[c] = F;
    };
    for (const n of N) {
      const w = diArto.get(n); if (w) { if (w[1] === 0) risolvi(w[0]); continue; }
      const pa = O[n][0], q = gradi((p.r && p.r[n]) || [0, 0, 0]);
      R[n] = pa ? molt(R[pa], q) : q; P[n] = pa ? piu(P[pa], gira(R[pa], meno(rip(n), rip(pa)))) : piu(rip(n), p.alza || [0, 0, 0]);
    }
    return { sk: { R, P, O, N } };
  }
  /* da quattro mosse scritte a mano a tutto quello che serve allo scontro. F = { arti, attesa(ms,seme), corri(ciclo,passo), colpo(u), urto(w,ora,seme), caduta(ms), falcata } */
  function fabbrica(F) {
    const sc = (p, chi) => piega(p, chi, F.arti), av = F.avvio || 0.16, ar = F.arrivo || 0.22;
    function mossa(st, m) {
      const dt = fra((st.now - (m.ora === undefined ? st.now : m.ora)) / 1000, 0, 0.05), g = st.gesto; m.ora = st.now; m.corre = fra((m.corre || 0) + (st.moto ? 1 / av : -1 / ar) * dt);
      let p = F.attesa(st.now, st.seme);
      if (st.moto) { const n = Math.max(1, Math.round(st.moto.lunga / F.falcata)); m.ciclo = st.moto.fatta / st.moto.lunga * n; m.passo = st.moto.lunga / n; }
      if (g) {
        const colpito = /preso|contraccolpo|disimpegno/.test(g.nome), tutto = colpito ? 900 : 1500, ms = g.nome === 'colpo3d' ? g.ms : g.t * tutto; let q;
        if (colpito) q = F.urto(C().curva([[0, 0], [55, 1], [200, 0.62], [420, 0.18], [900, 0]], ms), st.now, st.seme);
        else { q = F.colpo(ms / 1500); const d = g.avanti || 0; q = { ...q, alza: piu(q.alza, [0, 0, -d]), arti: Object.fromEntries(Object.entries(q.arti || {}).map(([k, a]) => [k, { ...a, m: piu(a.m, [0, 0, -d * (1 - (a.loc || 0))]) }])) }; } // si allunga il corpo, la pedina resta nella sua casella
        p = unisci(p, q, dolce(Math.min(1, ms / (colpito ? 40 : 90), (tutto - ms) / 140)));
      }
      if (m.corre > 0) p = unisci(p, F.corri(m.ciclo || 0, m.passo || F.falcata), dolce(m.corre));
      return sc(p, st.chi);
    }
    return { mossa, falcata: F.falcata, attesa: (ms, s, chi) => sc(F.attesa(ms, s), chi), corri: (c, passo, chi) => sc(F.corri(c, passo), chi), colpo: (u, chi) => sc(F.colpo(u), chi), urto: (w, d, ora, s, chi) => sc(F.urto(w, ora, s), chi), caduta: (t, chi) => sc(F.caduta(fra(t, 0, 1500)), chi),
      rialzata: (ms, ora, s, chi) => sc(unisci(F.caduta(1500), F.attesa(ora, s), dolce(ms / 1100)), chi) };
  }
  const c_ = (u) => (k) => C().curva(k, u);
  /* piede piantato per una parte del ciclo, poi in volo: [quanto è alto, quanto è avanti] */
  const zampa = (u, S, su, terra = 0.55) => { const k = ((u % 1) + 1) % 1; return k < terra ? [0, S * (0.5 - k / terra)] : [su * Math.sin((k - terra) / (1 - terra) * Math.PI), S * (-0.5 + dolce((k - terra) / (1 - terra)))]; };

  /* ---------- Marchak: toro di ghisa. Abbassa il muso rovente, carica e lo tiene premuto ---------- */
  const marchak = (() => {
    const arti = { ad: ['spallaD', 'gomitoD', 'zampaD'], as: ['spallaS', 'gomitoS', 'zampaS'], pd: ['ancaD', 'ginocchioD', 'piedeD'], ps: ['ancaS', 'ginocchioS', 'piedeS'] };
    const POSTO = { ad: [-0.25, -0.44, 0.24], as: [0.25, -0.44, 0.24], pd: [-0.19, -0.44, -0.32], ps: [0.19, -0.44, -0.32] }, POLO = { ad: [-0.3, 0, -1], as: [0.3, 0, -1], pd: [-0.3, 0, 1], ps: [0.3, 0, 1] };
    const zampe = (f, altro = {}) => Object.fromEntries(Object.keys(arti).map((k) => [k, { m: piu(POSTO[k], f(k)), polo: POLO[k], punta: [0, 0, 0], loc: 0, ...altro }]));
    function attesa(ms, seme) {
      const t = ms / 1000 + seme * 1.7, r = Math.sin(t * 1.9), raspa = Math.max(0, Math.sin(t * 0.55)) ** 12, h = Math.sin(t * 9) * raspa; // ogni tanto raspa il pavimento
      return { alza: [0.006 * Math.sin(t * 0.7), 0.005 * r, 0], r: { bacino: [0, 2 * Math.sin(t * 0.6), 0], petto: [-1.5 * r, 2 * Math.sin(t * 0.6 + 1), 0], collo: [6 + 2 * r + 8 * raspa, 9 * Math.sin(t * 0.45), 0], testa: [8 - 2 * r, 6 * Math.sin(t * 0.8), 5 * Math.sin(t * 0.5)], mandibola: [9 + 6 * r, 0, 0], coda: [10, 22 * Math.sin(t * 1.3), 0] },
        arti: zampe((k) => (k === 'ad' ? [0, 0.05 * raspa * (1 + h) * 0.6, 0.06 * raspa * h] : [0, 0, 0])) };
    }
    function corri(c, passo) { // trotto pesante: le zampe in diagonale, la schiena sobbalza due volte per ciclo
      const f = ((c % 1) + 1) % 1, S = Math.min(0.42, passo * 0.5), h = Math.cos(f * 4 * Math.PI), g = Math.sin(f * 2 * Math.PI), F = { ad: f, ps: f + 0.04, as: f + 0.5, pd: f + 0.54 }, a = zampe((k) => { const z = zampa(F[k], S, 0.10); return [0, z[0], z[1]]; });
      for (const k in a) a[k].punta = [a[k].m[1] > -0.43 ? 28 : 0, 0, 0];
      return { alza: [0.012 * g, 0.018 * h, 0], r: { bacino: [4 * h, 0, 4 * g], petto: [-6 * h, 5 * g, -5 * g], collo: [10 + 5 * h, -4 * g, 0], testa: [6 - 4 * h, 0, 0], mandibola: [16 + 6 * h, 0, 0], coda: [-18 + 8 * h, 14 * g, 0] }, arti: a };
    }
    function colpo(u) { // arretra e si schiaccia, resta fermo, poi parte tutto insieme; col ferro sulla carne spinge ancora due volte. Urto a 0,37
      const c = c_(u), z = c([[0, 0], [0.22, -0.17], [0.30, -0.19], [0.37, 0.34], [0.46, 0.31], [0.52, 0.36], [0.60, 0.33], [0.78, 0.05], [1, 0]]), y = c([[0, 0], [0.22, -0.07], [0.30, -0.08], [0.37, 0.02], [0.62, 0], [1, 0]]), pe = c([[0, 0], [0.31, 0], [0.37, 1], [0.62, 1], [0.80, 0], [1, 0]]), su = c([[0, 0], [0.31, 0], [0.345, 1], [0.372, 0], [0.64, 0], [0.71, 0.8], [0.79, 0], [1, 0]]);
      return { alza: [0, y, z], r: { bacino: c([[0, [0, 0, 0]], [0.24, [-7, 0, 0]], [0.37, [5, 0, 0]], [1, [0, 0, 0]]]), petto: c([[0, [0, 0, 0]], [0.24, [9, 10, 0]], [0.37, [-9, -4, 0]], [0.52, [-5, -4, 0]], [1, [0, 0, 0]]]), collo: c([[0, [6, 0, 0]], [0.24, [30, 12, 0]], [0.30, [32, 12, 0]], [0.37, [-16, 0, 0]], [0.60, [-12, 0, 6]], [1, [6, 0, 0]]]), testa: c([[0, [8, 0, 0]], [0.24, [22, 0, 0]], [0.37, [-6, 0, 0]], [0.46, [-2, 0, 10]], [0.60, [-4, 0, -8]], [1, [8, 0, 0]]]), mandibola: c([[0, [9, 0, 0]], [0.28, [4, 0, 0]], [0.37, [34, 0, 0]], [0.62, [28, 0, 0]], [1, [9, 0, 0]]]), coda: c([[0, [10, 0, 0]], [0.28, [-30, 0, 0]], [0.40, [24, 0, 0]], [1, [10, 0, 0]]]) },
        arti: zampe((k) => (k[0] === 'a' ? [0, 0.10 * su, 0.30 * pe] : [0, 0.05 * su, 0.13 * pe])) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.03 * w, -0.08 * w]); r.petto = piu(r.petto, [-8 * w, 8 * w, 5 * w]); r.collo = piu(r.collo, [-22 * w, 20 * w, 0]); r.testa = piu(r.testa, [-10 * w, 16 * w, 16 * w]); r.mandibola = piu(r.mandibola, [28 * w, 0, 0]); r.coda = piu(r.coda, [-30 * w, 0, 0]); return b; }
    function caduta(t) { // cedono le zampe davanti, il muso batte a terra, poi si rovescia sul fianco e le zampe si irrigidiscono
      const c = c_(t), l = c([[0, 0], [430, 0], [820, 1]]), giu = c([[0, 0], [110, 0], [360, 1]]), s = c([[0, 0], [900, 0], [980, 1], [1100, 0]]);
      return { alza: c([[0, [0, 0, 0]], [110, [0, 0.03, -0.04]], [360, [0, -0.13, 0.03]], [460, [0, -0.12, 0.03]], [650, [0.05, -0.10, 0.03]], [820, [0.10, -0.19, 0.02]], [880, [0.10, -0.175, 0.02]], [950, [0.10, -0.19, 0.02]]]), r: { bacino: c([[0, [0, 0, 0]], [110, [-6, 0, 0]], [360, [13, 0, 0]], [460, [11, 0, -6]], [820, [0, 0, -84]], [880, [0, 0, -80]], [950, [0, 0, -84]]]), petto: c([[0, [0, 0, 0]], [110, [-8, 0, 0]], [360, [6, 0, 0]], [820, [0, 6, 0]]]), collo: c([[0, [6, 0, 0]], [110, [-20, 0, 0]], [360, [4, 0, 0]], [820, [10, -10, 0]], [1000, [4, -12, 0]]]), testa: c([[0, [8, 0, 0]], [110, [-14, 0, 0]], [360, [-10, 0, 8]], [820, [14, -8, 0]]]), mandibola: c([[0, [9, 0, 0]], [110, [36, 0, 0]], [360, [6, 0, 0]], [820, [30, 0, 0]], [1200, [22, 0, 0]]]), coda: c([[0, [10, 0, 0]], [820, [0, 10, 0]]]) },
        arti: zampe((k) => (k[0] === 'a' ? [0, 0.06 * giu * (1 - l) + 0.02 * l, -0.16 * giu * (1 - l) + (0.10 + 0.05 * s) * l] : [0, 0.03 * l, -(0.06 + 0.05 * s) * l]), { loc: l }) };
    }
    return { cosa: { corpo: 'marchak', base: 'marchak', pelle: { file: 'marchak' }, pezzi: [] }, alto: 1.45, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.85 }) };
  })();

  /* ---------- Ombrell: razza di tela. Nuota sul pavimento con le ali, si impenna e si richiude addosso ---------- */
  const ombrell = (() => {
    const CODA = [0, 1, 2, 3, 4, 5].map((i) => 'coda' + i), G = 2 * Math.PI;
    /* un'onda corre dalla radice alla punta delle ali: l'ala non scende mai sotto il pavimento perché ogni osso corregge il precedente */
    function ali(f, forza, alza = 0) {
      const r = {}; for (const [l, s] of [['D', -1], ['S', 1]]) { let prima = 0; [1, 2, 3].forEach((i) => { const h = Math.max(0, forza * (0.5 + 0.5 * Math.sin(f * G - i * 1.1)) * (0.4 + 0.3 * i) + alza), d = s * h; r['ala' + i + l] = [0, 0, d - prima]; prima = d; }); } return r;
    }
    const coda = (t, k, su = 0) => Object.fromEntries(CODA.map((n, i) => [n, [i ? -su : su * 2.4, k * Math.sin(t - i * 0.8) * (0.5 + i * 0.12), 0]]));
    function attesa(ms, seme) { // respira: si gonfia, la bocca si socchiude, un lembo si solleva e ricade
      const t = ms / 1000 + seme * 1.9, r = 0.5 + 0.5 * Math.sin(t * 1.5), fame = Math.max(0, Math.sin(t * 0.5)) ** 8;
      return { alza: [0, 0.02 + 0.014 * r, 0], r: { bacino: [0, 3 * Math.sin(t * 0.4), 0], petto: [-3 - 2 * r, 0, 2 * Math.sin(t * 0.7)], labbro: [-24 - 8 * r - 14 * fame, 0, 3 * Math.sin(t * 0.9)], gola: [1, 0, 0], ...ali(t * 0.24, 12), ...coda(t * 1.6, 13, 3) } };
    }
    function corri(c) { const f = c * G; return { alza: [0, 0.05 + 0.018 * Math.sin(f), 0], r: { bacino: [2.5 * Math.sin(f), 0, 3 * Math.sin(f / 2)], petto: [-5 - 3 * Math.sin(f), 0, 0], labbro: [-20 - 7 * Math.sin(f + 1), 0, 0], gola: [2, 0, 0], ...ali(c, 34), ...coda(f, 17, 2) } }; }
    function colpo(u) { // si raccoglie, si impenna mostrando la bocca intera, resta aperto, poi cade in avanti e si chiude: urto a 0,37
      const c = c_(u), su = c([[0, 0], [0.24, 1], [0.31, 1.06], [0.37, 0], [1, 0]]), ap = c([[0, 0], [0.22, 1], [0.32, 1.12], [0.37, 0.10], [0.46, 0.28], [0.53, 0.02], [0.62, 0.22], [0.69, 0.02], [1, 0]]), ch = c([[0, 0], [0.32, 0], [0.37, 1], [0.72, 1], [1, 0]]);
      return { alza: [0, 0.02 + 0.17 * su + 0.09 * ch, c([[0, 0], [0.24, -0.10], [0.32, -0.08], [0.37, 0.36], [0.70, 0.32], [1, 0]])], r: { bacino: [-38 * su + 5 * ch, 0, c([[0, 0], [0.37, 0], [0.46, 7], [0.54, -7], [0.62, 5], [0.72, 0], [1, 0]])], petto: [-16 * su + 4 * ch - 3, 0, 0], labbro: [-14 - 46 * ap + 6 * ch, 0, 0], gola: [1 + 26 * ap * su, 0, 0], ...ali(0.2, 8, 30 * su - 0 * ch), ...coda(u * 9, 12, 3 + 6 * su) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, 0.05 * w, -0.08 * w]); r.bacino = piu(r.bacino, [-9 * w, 10 * w, 0]); r.labbro = piu(r.labbro, [-30 * w, 0, 0]); for (const [l, s] of [['D', -1], ['S', 1]]) { r['ala1' + l] = piu(r['ala1' + l], [0, 0, s * 20 * w]); r['ala2' + l] = piu(r['ala2' + l], [0, 0, s * 16 * w]); } return b; }
    function caduta(t) { // si contrae, le ali scattano in su, poi l'aria esce: si affloscia e la bocca resta aperta di una fessura
      const c = c_(t), k = c([[0, 0], [170, 1], [340, 0.85], [760, 0]]), g = c([[0, 0], [340, 0], [800, 1], [900, 0.86], [1050, 1]]), tr = Math.sin(t / 34) * k;
      return { alza: [0, 0.02 + 0.13 * k - 0.02 * g, -0.05 * k - 0.03 * g], r: { bacino: [-12 * k, 0, 5 * tr], petto: [-3 * (1 - g) - 8 * k, 0, 0], labbro: [-24 * (1 - g) - 34 * k - 8 * g, 0, 6 * g], gola: [0, 0, 0], ...ali(0.2, 6 * (1 - g), 34 * k), ...coda(2 + 0.6 * g, 10 + 10 * g, 3 * (1 - g) + 8 * k) } };
    }
    return { cosa: { corpo: 'ombrell', base: 'ombrell', pelle: { file: 'ombrell' }, pezzi: [] }, alto: 1.62, petto: 'petto', fa: fabbrica({ arti: {}, attesa, corri, colpo, urto, caduta, falcata: 1.0 }) };
  })();

  const API = { BESTIE: { marchak, ombrell }, piega, unisci, fabbrica };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_BESTIE3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
