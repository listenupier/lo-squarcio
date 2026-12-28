/* Mostri con lo scheletro loro (né uomini né serpenti): ossa con un padre, e arti che cercano da soli il punto dove poggiare.
   Forma e pelle nascono da scripts/personaggi3d/creatura.py e dal file col nome del mostro. Una posa è:
   { alza:[x,y,z], r:{ osso:[gradi x,y,z] }, s:{ osso:[x,y,z] quanto si stacca dal suo posto }, arti:{ nome:{ m:[x,y,z] punto da raggiungere, polo:[verso del ginocchio], punta:[gradi], loc: 0..1 quanto segue il corpo } } } */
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
      const fine = molt(gradi(q.punta || [0, 0, 0]), asse(1, q.rolla || 0)); R[c] = molt(verso([0, 0, 0, 1], R[capo], loc), fine); if (q.segue) R[c] = verso(R[c], molt(R[b], fine), q.segue); P[c] = F;
    };
    for (const n of N) {
      const w = diArto.get(n); if (w) { if (w[1] === 0) risolvi(w[0]); continue; }
      const pa = O[n][0], q = gradi((p.r && p.r[n]) || [0, 0, 0]), via = (p.s && p.s[n]) || [0, 0, 0];
      R[n] = pa ? molt(R[pa], q) : q; P[n] = pa ? piu(P[pa], gira(R[pa], piu(meno(rip(n), rip(pa)), via))) : piu(rip(n), p.alza || [0, 0, 0]);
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
        const { colpito, forza, ms, tutto } = C().gestoMostro(g); let q;
        if (colpito) q = F.urto(C().curva([[0, 0], [55, 1], [200, 0.62], [420, 0.18], [900, 0]], ms) * forza, st.now, st.seme);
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
      const c = c_(u), z = c([[0, 0], [0.22, -0.17], [0.30, -0.19], [0.37, 0.24], [0.46, 0.21], [0.52, 0.26], [0.60, 0.23], [0.78, 0.05], [1, 0]]), y = c([[0, 0], [0.22, -0.07], [0.30, -0.08], [0.37, 0.02], [0.62, 0], [1, 0]]), pe = c([[0, 0], [0.31, 0], [0.37, 1], [0.62, 1], [0.80, 0], [1, 0]]), su = c([[0, 0], [0.31, 0], [0.345, 1], [0.372, 0], [0.64, 0], [0.71, 0.8], [0.79, 0], [1, 0]]);
      return { alza: [0, y, z], r: { bacino: c([[0, [0, 0, 0]], [0.24, [-7, 0, 0]], [0.37, [5, 0, 0]], [1, [0, 0, 0]]]), petto: c([[0, [0, 0, 0]], [0.24, [9, 10, 0]], [0.37, [-9, -4, 0]], [0.52, [-5, -4, 0]], [1, [0, 0, 0]]]), collo: c([[0, [6, 0, 0]], [0.24, [30, 12, 0]], [0.30, [32, 12, 0]], [0.37, [-16, 0, 0]], [0.60, [-12, 0, 6]], [1, [6, 0, 0]]]), testa: c([[0, [8, 0, 0]], [0.24, [22, 0, 0]], [0.37, [-6, 0, 0]], [0.46, [-2, 0, 10]], [0.60, [-4, 0, -8]], [1, [8, 0, 0]]]), mandibola: c([[0, [9, 0, 0]], [0.28, [4, 0, 0]], [0.37, [34, 0, 0]], [0.62, [28, 0, 0]], [1, [9, 0, 0]]]), coda: c([[0, [10, 0, 0]], [0.28, [-30, 0, 0]], [0.40, [24, 0, 0]], [1, [10, 0, 0]]]) },
        arti: zampe((k) => (k[0] === 'a' ? [0, 0.10 * su, 0.22 * pe] : [0, 0.05 * su, 0.10 * pe])) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.03 * w, -0.08 * w]); r.petto = piu(r.petto, [-8 * w, 8 * w, 5 * w]); r.collo = piu(r.collo, [-22 * w, 20 * w, 0]); r.testa = piu(r.testa, [-10 * w, 16 * w, 16 * w]); r.mandibola = piu(r.mandibola, [28 * w, 0, 0]); r.coda = piu(r.coda, [-30 * w, 0, 0]); return b; }
    function caduta(t) { // cedono le zampe davanti, il muso batte a terra, poi si rovescia sul fianco e le zampe si irrigidiscono
      const c = c_(t), l = c([[0, 0], [430, 0], [820, 1]]), giu = c([[0, 0], [110, 0], [360, 1]]), s = c([[0, 0], [900, 0], [980, 1], [1100, 0]]);
      return { alza: c([[0, [0, 0, 0]], [110, [0, 0.03, -0.04]], [360, [0, -0.13, 0.03]], [460, [0, -0.12, 0.03]], [650, [0.05, -0.10, 0.03]], [820, [0.10, -0.19, 0.02]], [880, [0.10, -0.175, 0.02]], [950, [0.10, -0.19, 0.02]]]), r: { bacino: c([[0, [0, 0, 0]], [110, [-6, 0, 0]], [360, [13, 0, 0]], [460, [11, 0, -6]], [820, [0, 0, -84]], [880, [0, 0, -80]], [950, [0, 0, -84]]]), petto: c([[0, [0, 0, 0]], [110, [-8, 0, 0]], [360, [6, 0, 0]], [820, [0, 6, 0]]]), collo: c([[0, [6, 0, 0]], [110, [-20, 0, 0]], [360, [4, 0, 0]], [820, [10, -10, 0]], [1000, [4, -12, 0]]]), testa: c([[0, [8, 0, 0]], [110, [-14, 0, 0]], [360, [-10, 0, 8]], [820, [14, -8, 0]]]), mandibola: c([[0, [9, 0, 0]], [110, [36, 0, 0]], [360, [6, 0, 0]], [820, [30, 0, 0]], [1200, [22, 0, 0]]]), coda: c([[0, [10, 0, 0]], [820, [0, 10, 0]]]) },
        arti: zampe((k) => (k[0] === 'a' ? [0, 0.06 * giu * (1 - l) + 0.02 * l, -0.16 * giu * (1 - l) + (0.10 + 0.05 * s) * l] : [0, 0.03 * l, -(0.06 + 0.05 * s) * l]), { loc: l }) };
    }
    return { cosa: { corpo: 'marchak', base: 'marchak', pelle: { file: 'marchak' }, pezzi: [] }, alto: 1.24, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.85 }) };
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
    return { cosa: { corpo: 'ombrell', base: 'ombrell', pelle: { file: 'ombrell' }, pezzi: [] }, alto: 1.62, basso: true, petto: 'petto', fa: fabbrica({ arti: {}, attesa, corri, colpo, urto, caduta, falcata: 1.0 }) };
  })();

  /* ---------- Sivane: trampoliere di cera. Mostra le lastre, le alza, le spinge in avanti e la sentenza parte ---------- */
  const sivane = (() => {
    const arti = { ad: ['spallaD', 'gomitoD', 'manoD'], as: ['spallaS', 'gomitoS', 'manoS'], bd: ['spallabD', 'gomitobD', 'manobD'], bs: ['spallabS', 'gomitobS', 'manobS'], pd: ['ancaD', 'ginocchioD', 'piedeD'], ps: ['ancaS', 'ginocchioS', 'piedeS'] };
    const S = (k) => (k[1] === 'd' ? -1 : 1), A0 = { a: [0.19, 0.19, 0.135], b: [0.16, -0.235, 0.035], p: [0.07, -0.455, -0.035] };
    const arto = (k, d, punta, loc) => ({ m: [S(k) * (A0[k[0]][0] + d[0]), A0[k[0]][1] + d[1], A0[k[0]][2] + d[2]], polo: k[0] === 'p' ? [S(k) * 0.15, 0, 1] : [S(k) * 1, -0.4, -0.7], punta: [punta[0], S(k) * punta[1], S(k) * punta[2]], loc });
    const tutti = (f) => Object.fromEntries(Object.keys(arti).map((k) => [k, f(k)]));
    const collo = (a, y = 0, z = 0) => ({ collo1: [a * 0.7, y * 0.2, z * 0.3], collo2: [a, y * 0.3, z * 0.3], collo3: [a * 0.6, y * 0.3, z * 0.2], collo4: [a * 0.4, y * 0.3, z * 0.2] });
    function attesa(ms, seme) { // oscilla come un giunco, le lastre si leggono a turno, le dita basse tamburellano
      const t = ms / 1000 + seme * 2.1, r = Math.sin(t * 1.3), l = Math.sin(t * 0.5), scatto = Math.max(0, Math.sin(t * 0.73)) ** 24;
      return { alza: [0.010 * l, -0.008 + 0.004 * r, 0], r: { bacino: [2, 4 * l, 1.5 * l], busto: [4 + 1.5 * r, 0, -2 * l], ...collo(-4 + 3 * r, 26 * Math.sin(t * 0.37), 14 * l), testa: [10 - 4 * r, 8 * Math.sin(t * 0.61), 12 * Math.sin(t * 0.43) + 22 * scatto], ditaD: [8 * Math.sin(t * 3.1), 0, 0], ditaS: [8 * Math.sin(t * 2.7 + 1), 0, 0], veloA1: [-3 + 2 * r, 0, 0], veloA2: [4 * Math.sin(t * 1.1), 0, 0], veloB1: [3 - 2 * r, 0, 0], veloB2: [4 * Math.sin(t * 1.1 + 1), 0, 0] },
        arti: tutti((k) => (k[0] === 'p' ? arto(k, [0, 0, 0], [0, 0, 0], 0) : k[0] === 'a' ? arto(k, [0.01 * r, 0.022 * Math.sin(t * 0.9 + (S(k) > 0 ? 0 : 2)), 0.01 * l], [-6 + 5 * r, 10 + 6 * l, 0], 1) : arto(k, [0.012 * l, 0.012 * r, 0.02 * Math.sin(t * 0.8 + S(k))], [6 * r, 0, 4], 1))) };
    }
    function corri(c, passo) { // passi da trampoliere: il ginocchio sale altissimo, il corpo resta quasi fermo, il collo becca
      const f = ((c % 1) + 1) % 1, L = Math.min(0.46, passo * 0.55), g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI);
      return { alza: [0.014 * g, -0.028 + 0.014 * h, 0], r: { bacino: [6, 5 * g, -2 * g], busto: [8, -9 * g, 2 * g], ...collo(-5 + 5 * h, 4 * g, 0), testa: [6 - 7 * h, 0, 0], ditaD: [-14, 0, 0], ditaS: [-14, 0, 0], veloA1: [-16 + 8 * h, 0, 5 * g], veloA2: [-8 * h, 0, 0], veloB1: [16 + 6 * h, 0, 5 * g], veloB2: [14 - 8 * h, 0, 0] },
        arti: tutti((k) => { if (k[0] === 'p') { const z = zampa(f + (S(k) > 0 ? 0.5 : 0), L, 0.17, 0.58); return arto(k, [0, z[0], z[1] + 0.02], [z[0] > 0.02 ? 32 : 0, 0, 0], 0); } return k[0] === 'a' ? arto(k, [0, 0.01 * h, 0.02 * g * S(k)], [0, 14, 0], 1) : arto(k, [0.02, 0.02, -0.09 * g * S(k) - 0.02], [16, 0, 6], 1); }) };
    }
    function colpo(u) { // si raccoglie dietro le lastre, le alza, resta immobile, poi collo e quattro mani scattano in avanti insieme: parte a 0,37
      const c = c_(u), car = c([[0, 0], [0.24, 1], [0.325, 1.06], [0.37, 0], [1, 0]]), via = c([[0, 0], [0.325, 0], [0.37, 1.08], [0.44, 0.96], [0.62, 1], [0.86, 0], [1, 0]]), tr = Math.sin(u * 230) * via * 0.6;
      return { alza: [0, -0.02 * car - 0.045 * via, -0.05 * car + 0.075 * via], r: { bacino: [2 - 5 * car + 9 * via, 0, 0], busto: [4 - 13 * car + 15 * via, 0, 0], ...collo(-4 - 15 * car + 19 * via, 0, 0), testa: [10 + 14 * car - 20 * via, 0, tr * 3], ditaD: [22 * car - 46 * via, 0, 0], ditaS: [22 * car - 46 * via, 0, 0], veloA1: [-3 - 24 * via, 0, 0], veloA2: [-16 * via, 0, 0], veloB1: [3 - 8 * car + 10 * via, 0, 0], veloB2: [22 * via, 0, 0] },
        arti: tutti((k) => (k[0] === 'p' ? arto(k, [0.03 * via, 0, S(k) < 0 ? 0.12 * via : -0.09 * via], [0, 0, 0], 0) : k[0] === 'a' ? arto(k, [0.05 * car - 0.085 * via, 0.13 * car + 0.02 * via + 0.003 * tr, -0.10 * car + 0.115 * via], [-24 * car + 4 * via, -26 * car + 4 * via, 0], 1) : arto(k, [0.04 * car + 0.11 * via, 0.06 * car + 0.18 * via, -0.05 * car + 0.13 * via], [30 * car - 58 * via, 0, 30 * via], 1))) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.05 * w]); r.busto = piu(r.busto, [-13 * w, 9 * w, 0]); for (const n of ['collo1', 'collo2', 'collo3']) r[n] = piu(r[n], [-13 * w, 6 * w, 7 * w]); r.testa = piu(r.testa, [-18 * w, 0, 16 * w]); for (const k of ['ad', 'as']) b.arti[k].m = piu(b.arti[k].m, [S(k) * -0.05 * w, 0.02 * w, 0.02 * w]); for (const k of ['bd', 'bs']) b.arti[k].m = piu(b.arti[k].m, [S(k) * 0.06 * w, 0.05 * w, 0.05 * w]); return b; }
    function caduta(t) { // le ginocchia si aprono, si accartoccia su se stessa come una candela; il collo è l'ultimo a toccare terra
      const c = c_(t), g = c([[0, 0], [90, 0], [430, 1], [500, 0.95], [580, 1]]), b = c([[0, 0], [90, -0.16], [300, 0], [760, 1], [830, 0.95], [900, 1]]), k = c([[0, 0], [100, -0.7], [420, -0.35], [980, 1], [1050, 0.93], [1130, 1]]), v = 1 - g;
      return { alza: [0, -0.325 * g, 0.02 * g], r: { bacino: [2 + 8 * b, 0, 0], busto: [4 + 66 * b, 6 * g, 0], collo1: [18 * k, 0, 0], collo2: [-4 + 9 * k, 6 * k, 0], collo3: [-20 * k, 7 * k, 0], collo4: [-34 * k, 8 * k, 0], testa: [10 * v - 14 * k, 8 * k, 24 * k], ditaD: [-20 * b, 0, 0], ditaS: [-20 * b, 0, 0], veloA1: [-62 * g, 0, 0], veloA2: [-16 * g, 0, 0], veloB1: [46 * g - 8 * b, 0, 0], veloB2: [8 * g, 0, 0] },
        arti: tutti((q) => { const s = S(q); if (q[0] === 'p') return { m: [s * (0.07 + 0.05 * g), -0.455 - 0.012 * g, -0.035 - 0.15 * g], polo: [s * (0.15 + 0.9 * g), 0, 1], punta: [50 * g, 0, 0], loc: 0 }; const a = arto(q, [0, 0, 0], [0, 0, 0], 1), T = q[0] === 'a' ? [s * 0.27, -0.455, 0.36] : [s * 0.22, -0.47, 0.10], h = q[0] === 'b' ? dolce(g) : dolce((b - 0.1) / 0.9); return { m: a.m.map((x, i) => x * (1 - h) + T[i] * h), polo: [s, 0.5 * h, -0.7], punta: q[0] === 'a' ? [84 * h, s * 12 * h, 0] : [-60 * h, 0, 0], loc: 1 - h }; }) };
    }
    return { cosa: { corpo: 'sivane', base: 'sivane', pelle: { file: 'sivane' }, pezzi: [] }, alto: 2.3, petto: 'busto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 1.15 }) };
  })();

  /* ---------- Dovren: la bilancia. Pesa i due piatti, alza quello dei denti e lo schianta a terra; l'occhio si spalanca sull'urto ---------- */
  const dovren = (() => {
    const arti = { ad: ['spallaD', 'gomitoD', 'manoD'], as: ['spallaS', 'gomitoS', 'manoS'], pd: ['ancaD', 'ginocchioD', 'piedeD'], ps: ['ancaS', 'ginocchioS', 'piedeS'] };
    const M = { ad: [-0.40, -0.20, 0.09], as: [0.34, -0.27, 0.09], pd: [-0.16, -0.455, -0.02], ps: [0.15, -0.455, -0.02] }, s = (k) => (k[1] === 'd' ? -1 : 1);
    const arto = (k, d, punta = [0, 0, 0], loc = 0, polo) => ({ m: piu(M[k], d), polo: polo || (k[0] === 'p' ? [s(k) * 0.35, 0, 1] : [s(k) * 0.6, 0, -1]), punta, loc });
    const occhio = (x, gx = 0, gy = 0) => ({ palpebraSu: [30 - 36 * x + 0.4 * gx, 0, 0], palpebraGiu: [-28 + 32 * x + 0.3 * gx, 0, 0], occhio: [gx, gy, 0] }); // 0 chiuso, 1 aperto
    function attesa(ms, seme) { // pesa: un piatto scende e l'altro sale; l'occhio li guarda a turno e ogni tanto batte
      const t = ms / 1000 + seme * 1.3, p = Math.sin(t * 0.8), r = Math.sin(t * 1.1), b = Math.max(0, Math.sin(t * 0.9 + 1)) ** 40;
      return { alza: [0.010 * p, 0.004 * r - 0.004, 0], r: { bacino: [0, 0, 1.5 * p], busto: [3 + 1.2 * r, 3 * p, 1.5 * p], giogo: [0, 2 * r, 6 * p], ...occhio((0.86 + 0.08 * r) * (1 - b), -16, -20 * p) }, arti: { ad: arto('ad', [0, -0.045 * p, 0.01 * r], [4 * r, 0, 4 * p]), as: arto('as', [0, 0.045 * p, -0.01 * r], [-4 * r, 0, 4 * p]), pd: arto('pd', [0, 0, 0]), ps: arto('ps', [0, 0, 0]) } };
    }
    function corri(c, passo) { // cammina a colpi: ogni piede cade, il giogo si inclina, i piatti arrivano dopo
      const f = ((c % 1) + 1) % 1, L = Math.min(0.40, passo * 0.55), g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI), d = Math.sin(f * 2 * Math.PI - 0.9), P = (k, x) => { const z = zampa(x, L, 0.085, 0.6); return arto(k, [0, z[0], z[1]], [z[0] > 0.02 ? 16 : 0, 0, 0]); };
      return { alza: [0.026 * g, -0.012 + 0.016 * h, 0], r: { bacino: [4, 5 * g, 4 * g], busto: [6 + 2 * h, -6 * g, 2 * g], giogo: [0, -9 * g, -8 * d], ...occhio(0.8, -16, 8 * d) }, arti: { ad: arto('ad', [0, 0.05 * d, -0.10 * d], [14 * d, 0, 0]), as: arto('as', [0, -0.03 * d, 0.10 * d], [-14 * d, 0, 0]), pd: P('pd', f), ps: P('ps', f + 0.5) } };
    }
    function colpo(u) { // carica lunga: il giogo si torce, il piatto dei denti sale sopra l'ago; fermo; schianto a 0,37; preme e raschia prima di tornare
      const c = c_(u), D = c([[0, [0, 0, 0]], [0.12, [-0.06, 0.12, -0.12]], [0.25, [0.04, 0.66, -0.12]], [0.315, [0.05, 0.68, -0.15]], [0.345, [0.13, 0.50, 0.32]], [0.37, [0.22, -0.19, 0.42]], [0.43, [0.22, -0.165, 0.42]], [0.48, [0.22, -0.19, 0.42]], [0.64, [0.20, -0.19, 0.32]], [0.80, [0.04, 0.02, 0.08]], [1, [0, 0, 0]]]), car = c([[0, 0], [0.25, 1], [0.315, 1.06], [0.37, 0], [1, 0]]), giu = c([[0, 0], [0.315, 0], [0.37, 1], [0.64, 0.92], [0.84, 0], [1, 0]]), sc = c([[0, 0], [0.36, 0], [0.385, 1], [0.43, -0.5], [0.48, 0.25], [0.55, 0], [1, 0]]);
      return { alza: [0.02 * car - 0.01 * giu, -0.02 * car - 0.045 * giu + 0.010 * sc, -0.04 * car + 0.08 * giu], r: { bacino: [-5 * car + 9 * giu, 10 * car - 9 * giu, 0], busto: [3 - 9 * car + 19 * giu + 2 * sc, 13 * car - 15 * giu, 5 * car - 5 * giu], giogo: [0, 10 * car - 12 * giu, -20 * car + 15 * giu], ...occhio(0.86 - 0.5 * car + 0.3 * giu, -16 - 6 * giu, -12 * car - 6 * giu) },
        arti: { ad: arto('ad', D, [c([[0, 0], [0.25, -50], [0.315, -55], [0.37, 12], [0.64, 8], [1, 0]]), 0, 0]), as: arto('as', [0.05 * car + 0.06 * giu, -0.08 * car + 0.10 * giu, 0.06 * car - 0.17 * giu], [22 * giu, 0, 0]), pd: arto('pd', [0, 0.05 * c([[0, 0], [0.31, 0], [0.345, 1], [0.37, 0], [1, 0]]), 0.16 * giu]), ps: arto('ps', [0, 0, -0.07 * giu]) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.012 * w, -0.045 * w]); r.busto = piu(r.busto, [-9 * w, 8 * w, 0]); r.giogo = piu(r.giogo, [0, 8 * w, 12 * w]); Object.assign(r, occhio(0.86 - 0.84 * w, -8, 0)); b.arti.ad.m = piu(b.arti.ad.m, [-0.04 * w, -0.06 * w, 0.10 * w]); b.arti.as.m = piu(b.arti.as.m, [0.05 * w, 0.08 * w, 0.12 * w]); return b; }
    function caduta(t) { // i piatti cadono per primi e lo tirano giù; si siede, si rovescia all'indietro; per ultima si chiude la palpebra
      const c = c_(t), m = c([[0, 0], [60, -0.1], [330, 1]]), g = c([[0, 0], [140, 0], [560, 1], [620, 0.95], [690, 1]]), r = c([[0, 0], [380, 0.06], [960, 1], [1030, 0.95], [1110, 1]]), o = c([[0, 0.7], [90, 1], [960, 1], [1120, 0.6], [1220, 0.75], [1480, 0]]);
      const mano = (k) => { const T1 = [s(k) * 0.40, -0.385, 0.12], T2 = [s(k) * 0.46, -0.385, -0.30]; return { m: M[k].map((x, i) => (x * (1 - m) + T1[i] * m) * (1 - r) + T2[i] * r), polo: [s(k) * 1, 0.6 * m, -1 + r], punta: [0, 0, 0], loc: 0 }; };
      return { alza: [0, -0.20 * g, -0.10 * g], r: { bacino: [6 * g * (1 - r) - 66 * r, 0, 0], busto: [3 + 10 * m * (1 - r) - 10 * r, 0, 5 * r], giogo: [0, 0, 5 * m * (1 - r) + 3 * r], ...occhio(o, 0, 0) }, arti: { ad: mano('ad'), as: mano('as'), pd: arto('pd', [-0.05 * g, 0, 0.16 * g], [-14 * r, 0, 0], 0, [-0.6, 0.7 * g, 1]), ps: arto('ps', [0.05 * g, 0, 0.20 * g], [-10 * r, 0, 0], 0, [0.6, 0.7 * g, 1]) } };
    }
    return { cosa: { corpo: 'dovren', base: 'dovren', pelle: { file: 'dovren' }, pezzi: [] }, alto: 2.25, petto: 'busto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.95, avvio: 0.2, arrivo: 0.28 }) };
  })();

  /* ---------- Isvar: cervo innestato. Cammina storto per la mazza, si impenna e la cala tutta insieme ---------- */
  const isvar = (() => {
    const arti = { ad: ['spallaD', 'gomitoD', 'zampaD'], as: ['spallaS', 'gomitoS', 'zampaS'], pd: ['ancaD', 'garrettoD', 'piedeD'], ps: ['ancaS', 'garrettoS', 'piedeS'] };
    const M = { ad: [-0.10, -0.445, 0.15], as: [0.10, -0.445, 0.15], pd: [-0.095, -0.445, -0.28], ps: [0.095, -0.445, -0.28] }, POLO = { ad: [-0.15, 0, 1], as: [0.25, 0, 1], pd: [-0.1, 0, -1], ps: [0.1, 0, -1] };
    const arto = (k, d, punta = [0, 0, 0], loc = 0) => ({ m: piu(M[k], d), polo: POLO[k], punta, loc }), tutti = (f) => Object.fromEntries(Object.keys(arti).map((k) => [k, f(k)]));
    function attesa(ms, seme) { // il peso sta tutto a destra; ogni tanto la mazza striscia e la testa scatta di lato
      const t = ms / 1000 + seme * 1.9, r = Math.sin(t * 1.5), l = Math.sin(t * 0.6), scatto = Math.max(0, Math.sin(t * 0.8)) ** 30, tr = Math.max(0, Math.sin(t * 0.47 + 2)) ** 10;
      return { alza: [-0.012 + 0.006 * l, -0.010 + 0.004 * r, 0], r: { bacino: [0, 2 * l, -1.5], petto: [1.2 * r, 2 * l, -1], collo: [4 + 3 * r + 9 * tr, 16 * Math.sin(t * 0.4), 0], testa: [4 - 3 * r, 8 * Math.sin(t * 0.55) + 14 * scatto, 5 * l + 24 * scatto], mandibola: [6 + 5 * r + 20 * scatto, 0, 0], coda: [12, 20 * Math.sin(t * 2.1), 0] }, arti: tutti((k) => (k === 'as' ? arto(k, [0.02, 0.02 * tr, 0.03 - 0.07 * tr], [6 * tr, 0, 0]) : arto(k, [0, 0, 0]))) };
    }
    function corri(c, passo) { // galoppo zoppo: la mazza resta indietro e poi viene lanciata avanti
      const f = ((c % 1) + 1) % 1, L = Math.min(0.50, passo * 0.55), h = Math.sin(f * 2 * Math.PI), F = { ad: f, as: f + 0.32, pd: f + 0.52, ps: f + 0.70 };
      return { alza: [0, 0.016 + 0.026 * h, 0], r: { bacino: [6 * h, 0, -2], petto: [-9 * h, 0, -3 * h], collo: [12 + 8 * h, 0, 0], testa: [4 - 7 * h, 0, 0], mandibola: [12 + 6 * h, 0, 0], coda: [-34 + 10 * h, 0, 0] }, arti: tutti((k) => { const z = zampa(F[k], L, k === 'as' ? 0.07 : 0.13, 0.48); return arto(k, [0, z[0], z[1]], [z[0] > 0.02 ? (k[0] === 'a' ? 34 : 26) : 0, 0, 0]); }) };
    }
    function colpo(u) { // impennata lenta sulle zampe dietro, un istante in cima, poi giù con tutto il peso sulla mazza: urto a 0,37
      const c = c_(u), su = c([[0, 0], [0.10, -0.12], [0.26, 1], [0.32, 1.05], [0.37, 0], [1, 0]]), giu = c([[0, 0], [0.32, 0], [0.37, 1], [0.60, 0.9], [0.85, 0], [1, 0]]), b = c([[0, 0], [0.365, 0], [0.39, 1], [0.44, -0.4], [0.50, 0], [1, 0]]);
      return { alza: [0, 0.07 * su - 0.05 * giu + 0.012 * b, -0.10 * su + 0.13 * giu], r: { bacino: [-36 * su + 8 * giu, 0, 4 * su], petto: [-12 * su + 7 * giu, 8 * su - 6 * giu, 0], collo: [6 + 16 * su + 14 * giu, -8 * su, 0], testa: [6 + 14 * su + 6 * giu - 5 * b, 0, 9 * b], mandibola: [8 + 24 * su + 14 * giu, 0, 0], coda: [12 - 34 * su, 0, 0] },
        arti: { ad: arto('ad', [0, 0.13 * su, 0.03 * su + 0.10 * giu], [46 * su, 0, 0], su < 0 ? 0 : fra(su)), as: arto('as', c([[0, [0, 0, 0]], [0.12, [0.02, 0.02, -0.06]], [0.26, [0.04, 0.42, 0.10]], [0.32, [0.03, 0.44, 0.07]], [0.345, [-0.02, 0.24, 0.34]], [0.37, [-0.06, -0.005, 0.40]], [0.62, [-0.06, -0.005, 0.38]], [0.84, [0, 0.03, 0.10]], [1, [0, 0, 0]]]), [c([[0, 0], [0.26, -70], [0.32, -80], [0.37, -14], [0.62, -10], [1, 0]]), 0, 0], 0), pd: arto('pd', [-0.02 * su, 0, 0.06 * su]), ps: arto('ps', [0.02 * su, 0, 0.09 * su]) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [-0.02 * w, -0.025 * w, -0.06 * w]); r.petto = piu(r.petto, [-6 * w, 10 * w, -5 * w]); r.collo = piu(r.collo, [-24 * w, 20 * w, 0]); r.testa = piu(r.testa, [-14 * w, 10 * w, 22 * w]); r.mandibola = piu(r.mandibola, [32 * w, 0, 0]); return b; }
    function caduta(t) { // la zampa di carne cede sotto la mazza, crolla sul fianco sinistro, le corna battono a terra per ultime
      const c = c_(t), g = c([[0, 0], [100, 0], [400, 1]]), l = c([[0, 0], [260, 0], [760, 1], [820, 0.94], [890, 1]]), k = c([[0, 0], [600, 0], [1000, 1], [1060, 0.9], [1130, 1]]), s = c([[0, 0], [980, 0], [1060, 1], [1200, 0]]);
      return { alza: [-0.06 * l, -0.16 * g * (1 - l) - 0.345 * l, 0.03 * g], r: { bacino: [12 * g * (1 - l), 0, -82 * l], petto: [5 * g * (1 - l), 0, 0], collo: [-22 * g * (1 - k) + 10 * k, -26 * l + 8 * k, 0], testa: [-10 * g + 14 * k, -12 * l, -10 * k], mandibola: [28 * g, 0, 0], coda: [12, 0, 0] },
        arti: tutti((q) => arto(q, q[0] === 'a' ? [0, (0.05 * g * (1 - l)) + 0.05 * l, -0.16 * g * (1 - l) + (0.07 + 0.05 * s) * l] : [0, 0.05 * l, (-0.05 - 0.04 * s) * l], [20 * l, 0, 0], l)) };
    }
    return { cosa: { corpo: 'isvar', base: 'isvar', pelle: { file: 'isvar' }, pezzi: [] }, alto: 1.65, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 1.3 }) };
  })();

  /* ---------- Pellun: tronco su sei radici. Va di traverso come un granchio, i frutti respirano; per colpire si rovescia in avanti e morde ---------- */
  const pellun = (() => {
    const RAD = [[-0.62, 0.20], [-1.45, 0.23], [-2.35, 0.21], [0.62, 0.20], [1.45, 0.23], [2.35, 0.21]], arti = {}, M = {}, POLO = {};
    RAD.forEach(([a, r], k) => { const d = [Math.sin(a), 0, Math.cos(a)]; arti['r' + k] = ['anca' + k, 'nodo' + k, 'punta' + k]; M['r' + k] = [d[0] * (r + 0.165), -0.475, d[2] * (r + 0.165)]; POLO['r' + k] = [d[0] * 0.35, 1, d[2] * 0.35]; });
    const K = Object.keys(arti), arto = (k, d, loc = 0, polo) => ({ m: piu(M[k], d), polo: polo || POLO[k], punta: [0, 0, 0], loc, segue: 1 }), tutti = (f) => Object.fromEntries(K.map((k, i) => [k, f(k, i)]));
    /* apri: 0 chiuso, 1 spalancato; ogni frutto ha il suo verso, quindi il cardine gira attorno a un asse diverso */
    const VERSO = { f1: 0, f2: -0.75, f3: 1.15 }, bocca = (n, x) => { const a = VERSO[n], g = 4 + 34 * x; return { [n + 'su']: [-g * Math.cos(a), 0, g * Math.sin(a)], [n + 'giu']: [g * 0.8 * Math.cos(a), 0, -g * 0.8 * Math.sin(a)] }; };
    const bocche = (a, b, c) => ({ ...bocca('f1', a), ...bocca('f2', b), ...bocca('f3', c) });
    function attesa(ms, seme) {
      const t = ms / 1000 + seme * 2.3, r = Math.sin(t * 1.2), m = (f) => 0.22 + 0.16 * Math.sin(t * 1.7 + f) + 0.6 * Math.max(0, Math.sin(t * 0.7 + f)) ** 14;
      return { alza: [0.010 * Math.sin(t * 0.7), 0.008 * r, 0], r: { bacino: [1.5 * Math.sin(t * 0.7), 3 * Math.sin(t * 0.33), 2 * Math.sin(t * 0.5)], tronco: [3 + 2 * r, 0, 3 * Math.sin(t * 0.8)], cima: [2 * Math.sin(t * 1.1), 0, 4 * Math.sin(t * 0.8 - 0.6)], ...bocche(m(0), m(2.1), m(4)) }, arti: tutti((k, i) => arto(k, [0, 0.03 * Math.max(0, Math.sin(t * 0.9 + i * 1.05)) ** 18, 0])) };
    }
    function corri(c, passo) { // tre radici a terra e tre in aria, svelte; il tronco dondola in ritardo
      const f = ((c % 1) + 1) % 1, L = Math.min(0.30, passo * 0.55), g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI);
      return { alza: [0.012 * g, 0.012 + 0.010 * h, 0], r: { bacino: [5, 6 * g, 3 * g], tronco: [8 + 3 * h, 0, -6 * g], cima: [4 * h, 0, -5 * g], ...bocche(0.3 + 0.15 * h, 0.25, 0.25) }, arti: tutti((k, i) => { const z = zampa(f + (i % 2 ? 0.5 : 0) + (i > 2 ? 0.5 : 0) + 0.04 * i, L, 0.10, 0.54); return arto(k, [0, z[0], z[1]]); }) };
    }
    function colpo(u) { // si tira su all'indietro e i frutti si spalancano; crolla in avanti col frutto grosso e le due radici davanti: urto a 0,37
      const c = c_(u), car = c([[0, 0], [0.25, 1], [0.32, 1.05], [0.37, 0], [1, 0]]), giu = c([[0, 0], [0.32, 0], [0.37, 1], [0.62, 0.9], [0.84, 0], [1, 0]]), ap = c([[0, 0.2], [0.24, 1], [0.345, 1.15], [0.375, 0.05], [0.45, 0.4], [0.51, 0.02], [0.60, 0.35], [0.66, 0.05], [1, 0.2]]), D = c([[0, [0, 0, 0]], [0.24, [0, 0.36, 0.02]], [0.32, [0, 0.40, 0]], [0.37, [0, 0, 0.26]], [0.62, [0, 0, 0.24]], [0.76, [0, 0.07, 0.10]], [0.86, [0, 0, 0]], [1, [0, 0, 0]]]);
      return { alza: [0, 0.05 * car - 0.035 * giu, -0.08 * car + 0.12 * giu], r: { bacino: [-13 * car + 13 * giu, 0, 0], tronco: [3 - 15 * car + 27 * giu, 0, 0], cima: [-14 * car + 16 * giu, 0, 0], ...bocche(ap, Math.min(1, ap * 0.9), Math.min(1, ap * 0.9)) }, arti: tutti((k, i) => (i === 0 || i === 3 ? { ...arto(k, [i ? -D[2] * 0.35 : D[2] * 0.35, D[1], D[2]]), polo: [POLO[k][0], 1, POLO[k][2] - 0.6 * giu] } : arto(k, [0, 0, 0]))) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.03 * w, -0.05 * w]); r.tronco = piu(r.tronco, [-14 * w, 8 * w, 8 * w]); r.cima = piu(r.cima, [-12 * w, 0, 10 * w]); Object.assign(r, bocche(0.3 + 0.7 * w, 0.3 + 0.7 * w, 0.3 + 0.6 * w)); return b; }
    function caduta(t) { // le radici si allargano e non reggono, il tronco si siede, si corica di fianco e i frutti restano spalancati
      const c = c_(t), g = c([[0, 0], [90, -0.12], [480, 1], [540, 0.93], [620, 1]]), l = c([[0, 0], [380, 0], [900, 1], [960, 0.95], [1040, 1]]), ap = c([[0, 0.3], [90, 1], [500, 0.4], [900, 1], [1000, 0.7], [1150, 0.95]]), x = Math.max(0, g);
      return { alza: [0.05 * l, -0.155 * g - 0.03 * l, 0], r: { bacino: [0, 0, -62 * l], tronco: [3, 0, -20 * l], cima: [0, 0, -8 * l], ...bocche(ap, ap * 0.8, ap * 0.7) }, arti: tutti((k, i) => ({ ...arto(k, [M[k][0] * 0.16 * x, 0, M[k][2] * 0.16 * x]), polo: [POLO[k][0] + M[k][0] * 2.4 * x, 1 - 0.55 * x, POLO[k][2] + M[k][2] * 2.4 * x] })) };
    }
    return { cosa: { corpo: 'pellun', base: 'pellun', pelle: { file: 'pellun' }, pezzi: [] }, alto: 1.6, petto: 'tronco', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.62 }) };
  })();

  /* ---------- Moroth: nugolo. Testa e artigli stanno su per aria tenuti dagli insetti; quando muore si disfa e si posa ---------- */
  const moroth = (() => {
    const L2 = [['D', -1], ['S', 1]], DITA = [0, 1, 2, 3];
    const dita = (x, apri = 0) => Object.fromEntries(L2.flatMap(([l, s]) => DITA.flatMap((k) => [[`dito${k}${l}`, [x, (k - 1.5) * apri, 0]], [`unghia${k}${l}`, [x * 1.1, 0, 0]]])));
    const nubi = (t) => Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => ['nube' + i, [14 * Math.sin(t * 0.7 + i), t * (i % 2 ? 1 : -1) * (70 + 17 * i), 12 * Math.cos(t * 0.6 + i * 2)]]));
    const trema = (t, k) => [0.006 * Math.sin(t * 9 + k * 2), 0.006 * Math.sin(t * 11 + k), 0.006 * Math.sin(t * 8 + k * 3)]; // gli spicchi non stanno mai del tutto fermi
    function attesa(ms, seme) {
      const t = ms / 1000 + seme * 2.7, r = Math.sin(t * 1.6), f = Math.max(0, Math.sin(t * 0.6)) ** 10;
      return { alza: [0.02 * Math.sin(t * 0.9), 0.02 + 0.022 * r, 0], r: { bacino: [0, 5 * Math.sin(t * 0.5), 0], testa: [-27 + 4 * r, 12 * Math.sin(t * 0.63), 7 * Math.sin(t * 0.8)], mandibola: [20 + 6 * r + 20 * f, 0, 0], manoD: [-14 + 9 * Math.sin(t * 1.3), 12, 10], manoS: [-14 + 9 * Math.sin(t * 1.3 + 2), -12, -10], ...dita(14 + 10 * Math.sin(t * 1.7), 6), ...nubi(t) },
        s: { testa: [0, 0, 0], mandibola: [0, 0, 0], manoD: [-0.01, 0.035 * Math.sin(t * 1.1), 0.02 * r], manoS: [0.01, 0.035 * Math.sin(t * 1.1 + 2.2), -0.02 * r], ...Object.fromEntries([0, 1, 2, 3].map((k) => ['fetta' + k, trema(t, k)])) } };
    }
    function corri(c) { const g = Math.sin(c * 2 * Math.PI), h = Math.cos(c * 4 * Math.PI); return { alza: [0.03 * g, 0.03 + 0.02 * h, 0], r: { bacino: [16, 0, 6 * g], testa: [-34 - 6 * h, 0, 6 * g], mandibola: [24 + 8 * h, 0, 0], manoD: [-30 - 22 * g, 0, 0], manoS: [-30 + 22 * g, 0, 0], ...dita(16 + 8 * h, 8) }, s: { manoD: [0.02, 0.04 + 0.05 * g, 0.12 * g], manoS: [-0.02, 0.04 - 0.05 * g, -0.12 * g] } }; }
    function colpo(u) { // si gonfia e spalanca gli artigli, poi tutto si stringe in un punto: urto a 0,37
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.32, 1.08], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.32, 0], [0.37, 1], [0.58, 0.92], [0.84, 0], [1, 0]]), st = Math.sin(u * 150) * v;
      return { alza: [0, 0.03 + 0.10 * a - 0.10 * v, -0.10 * a + 0.24 * v], r: { bacino: [-14 * a + 16 * v, 0, 0], testa: [-30 + 14 * v, 0, 7 * st], mandibola: [10 + 34 * a + 8 * v + 8 * st, 0, 0], manoD: [-14 - 62 * a + 38 * v, 12 - 20 * a + 40 * v, 10], manoS: [-14 - 62 * a + 38 * v, -12 + 20 * a - 40 * v, -10], ...dita(14 - 30 * a + 34 * v, 6 + 9 * a) },
        s: { manoD: [-0.06 * a + 0.17 * v, 0.24 * a + 0.03 * v, -0.10 * a + 0.13 * v], manoS: [0.06 * a - 0.17 * v, 0.24 * a - 0.02 * v, -0.10 * a + 0.13 * v], fetta0: [-0.02 * a, 0.01 * a, 0], fetta1: [0.02 * a, 0.01 * a, 0], fetta2: [-0.03 * a, 0, -0.03 * a], fetta3: [0.03 * a, 0, -0.03 * a] } };
    }
    function urto(w, ora, seme) { // il colpo ci passa attraverso: gli spicchi si aprono e si richiudono
      const b = attesa(ora, seme); b.alza = piu(b.alza, [0, 0, -0.08 * w]); b.r.testa = piu(b.r.testa, [-16 * w, 14 * w, 0]); b.r.mandibola = piu(b.r.mandibola, [26 * w, 0, 0]); [[-1, 0.6, 0.5], [1, 0.8, 0.4], [-1, 0.2, -1], [1, 0.3, -1]].forEach((d, k) => { b.s['fetta' + k] = piu(b.s['fetta' + k], per(d, 0.085 * w)); }); return b;
    }
    function caduta(t) {
      const c = c_(t), a = c([[0, 0], [120, 1], [300, 0.7], [1500, 0.7]]), f = (d, n = 0) => { const k = fra((t - 150 - d) / (430 + n)); return k * k; }, g = f(0), k0 = f(60), k1 = f(130), k2 = f(20), k3 = f(190), m = f(0);
      const giu = (w, x, y, z) => [x * (0.35 * a + 0.65 * w), y * w + 0.05 * a * (1 - w), z * (0.35 * a + 0.65 * w)];
      return { alza: [0, 0.02 - 0.42 * g, 0], r: { bacino: [0, 0, 0], testa: [4 * (1 - g), 0, 0], mandibola: [10 + 30 * a - 34 * m, 24 * m, 0], fetta0: [-66 * k0, 0, 26 * k0], fetta1: [-58 * k1, 0, -34 * k1], fetta2: [70 * k2, 0, 30 * k2], fetta3: [74 * k3, 0, -22 * k3], manoD: [-14 + 10 * g, 30 * g, 0], manoS: [-14 + 12 * g, -44 * g, 0], ...dita(14 + 6 * g, 6 + 8 * g), ...nubi(t / 1000 * (1 - 0.6 * g)) },
        s: { manoD: [-0.06 * g, -0.055 * g, 0.03 * g], manoS: [0.05 * g, -0.055 * g, -0.06 * g], mandibola: giu(m, 0.03, -0.075, 0.16), fetta0: giu(k0, -0.13, -0.245, 0.08), fetta1: giu(k1, 0.12, -0.245, 0.05), fetta2: giu(k2, -0.12, -0.225, -0.13), fetta3: giu(k3, 0.14, -0.225, -0.10), ...Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => ['nube' + i, [0, -0.175 * f(20 * i, 500), 0]])) } };
    }
    return { cosa: { corpo: 'moroth', base: 'moroth', pelle: { file: 'moroth' }, pezzi: [] }, alto: 1.75, petto: 'testa', fa: fabbrica({ arti: {}, attesa, corri, colpo, urto, caduta, falcata: 1.2 }) };
  })();

  /* ---------- Sarvik: mantide. Prega, affila le lame, le apre larghe e le richiude incrociate come una cesoia ---------- */
  const sarvik = (() => {
    const Z = [[0.70, 0.30, 0.10], [2.15, 0.33, -0.14]], arti = {}, M = {}, POLO = {}, S = {};
    for (const [l, s] of [['D', -1], ['S', 1]]) {
      arti['b' + l] = ['spalla' + l, 'gomito' + l, 'lama' + l]; S['b' + l] = s;
      Z.forEach(([a, r, z], k) => { const n = 'g' + k + l; arti[n] = [`anca${k}${l}`, `nodo${k}${l}`, `punta${k}${l}`]; M[n] = [s * Math.sin(a) * r, -0.475, z + Math.cos(a) * r]; POLO[n] = [s * Math.sin(a) * 0.6, 1, Math.cos(a) * 0.6]; S[n] = s; });
    }
    const gambe = Object.keys(M), gamba = (n, d, polo) => ({ m: piu(M[n], d), polo: polo || POLO[n], punta: [0, 0, 0], rolla: 0, loc: 0, segue: 1 });
    const tutte = (f) => Object.fromEntries(gambe.map((n, i) => [n, f(n, i)]));
    /* lama: dove sta il perno, quanto si alza la punta (0 pende, 90 dritta avanti), quanto si apre in fuori, quanto è di taglio verso l'altra */
    const lama = (n, [x, y, z], su, fuori, taglio, loc = 0.6) => ({ m: [S[n] * x, y, z], polo: [S[n] * 1, 0.7, -0.2], punta: [-su, S[n] * fuori, 0], rolla: -S[n] * taglio, loc, segue: 0 });
    const elitre = (x, tr = 0) => ({ elitraD: [-14 * x, -30 * x + tr, 10 * x], elitraS: [-14 * x, 30 * x - tr, -10 * x] });
    function attesa(ms, seme) { // ondeggia come le mantidi, di lato e a scatti; ogni tanto passa una lama sull'altra
      const t = ms / 1000 + seme * 2.9, o = Math.sin(t * 1.7) + 0.35 * Math.sin(t * 5.1), r = Math.sin(t * 1.2), af = Math.max(0, Math.sin(t * 0.55)) ** 8, st = Math.sin(t * 7) * af, guarda = Math.sign(Math.sin(t * 0.41)) * Math.min(1, Math.abs(Math.sin(t * 0.41)) * 5);
      return { alza: [0.016 * o, 0.006 * r, 0], r: { bacino: [0, 0, 1.5 * o], addome1: [2 * r, 3 * o, 0], addome2: [4 * r, 4 * o, 0], torace: [2 + 1.5 * r, 0, 2.5 * o], collo: [4, 9 * guarda, -3 * o], testa: [4 + 3 * r, 17 * guarda, 9 * guarda], mandibola: [6 + 4 * r + 10 * af, 0, 0], ...elitre(0.05 + 0.03 * r) },
        arti: { bD: lama('bD', [0.125 - 0.07 * af, 0.07 + 0.02 * r, 0.26 + 0.02 * af], 14 + 34 * af + 4 * r, 6 - 16 * af, 40 * af), bS: lama('bS', [0.125 - 0.07 * af, 0.08 - 0.02 * r + 0.05 * st, 0.26 + 0.05 * af], 14 + 34 * af - 4 * r + 8 * st, 6 - 16 * af, 40 * af), ...tutte((n, i) => gamba(n, [0, 0.03 * Math.max(0, Math.sin(t * 0.8 + i * 1.6)) ** 20, 0])) } };
    }
    function corri(c, passo) {
      const f = ((c % 1) + 1) % 1, L = Math.min(0.42, passo * 0.55), g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI);
      return { alza: [0.010 * g, 0.010 + 0.012 * h, 0], r: { bacino: [4, 3 * g, 2 * g], addome1: [-3 * h, -5 * g, 0], addome2: [-5 * h, -7 * g, 0], torace: [15 + 3 * h, 0, -2 * g], collo: [-8, 0, 0], testa: [-4 - 4 * h, 0, 3 * g], mandibola: [14, 0, 0], ...elitre(0.25, 5 * h) }, arti: { bD: lama('bD', [0.13, 0.06, 0.25 + 0.03 * g], 22 + 8 * g, 10, 10), bS: lama('bS', [0.13, 0.06, 0.25 - 0.03 * g], 22 - 8 * g, 10, 10), ...tutte((n) => { const z = zampa(f + (n === 'g0D' || n === 'g1S' ? 0 : 0.5) + (n[1] === '1' ? 0.06 : 0), L, 0.12, 0.56); return gamba(n, [0, z[0], z[1]]); }) } };
    }
    function colpo(u) { // le lame salgono e si spalancano, le elitre si aprono; fermo; si chiudono incrociate a 0,37, stringono due volte, si riaprono
      const c = c_(u), a = c([[0, 0], [0.23, 1], [0.325, 1.06], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.60, 0.95], [0.82, 0], [1, 0]]), st = c([[0, 0], [0.37, 0], [0.42, 1], [0.47, 0], [0.53, 1], [0.59, 0], [1, 0]]), z = 1 - Math.min(1, Math.max(0, a) + v);
      const P = [0.125 * z + 0.34 * a + (0.075 - 0.02 * st) * v, 0.07 * z + 0.33 * a + 0.03 * v, 0.26 * z + 0.12 * a + 0.43 * v], b = (n, d) => lama(n, piu(P, [0, d * v, 0]), 14 * z + 82 * a + 84 * v, 6 * z + 62 * a - (24 + 9 * st) * v, 85 * Math.min(1, a + v));
      return { alza: [0, 0.05 * a - 0.03 * v, -0.09 * a + 0.13 * v], r: { bacino: [-9 * a + 7 * v, 0, 0], addome1: [14 * a - 8 * v, 0, 0], addome2: [16 * a - 8 * v, 0, 0], torace: [2 - 15 * a + 24 * v, 0, 0], collo: [4 + 8 * a - 12 * v, 0, 0], testa: [4 + 10 * a - 10 * v, 0, 8 * st * v], mandibola: [6 + 26 * a + 14 * v, 0, 0], ...elitre(0.05 + 0.95 * Math.max(0, a) + 0.3 * v) }, arti: { bD: b('bD', 0.018), bS: b('bS', -0.018), ...tutte((n) => gamba(n, n[1] === '0' ? [0, 0, 0.05 * v] : [0, 0, 0])) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.035 * w, -0.05 * w]); r.torace = piu(r.torace, [-13 * w, 8 * w, 6 * w]); r.testa = piu(r.testa, [-16 * w, 12 * w, 18 * w]); r.mandibola = piu(r.mandibola, [26 * w, 0, 0]); Object.assign(r, elitre(0.05 + 0.5 * w)); for (const n of ['bD', 'bS']) { b.arti[n].m = piu(b.arti[n].m, [S[n] * 0.09 * w, 0.07 * w, -0.04 * w]); b.arti[n].punta = piu(b.arti[n].punta, [-16 * w, S[n] * 22 * w, 0]); } return b; }
    function caduta(t) { // le ginocchia si aprono, il ventre tocca terra, il busto si piega in avanti e il cranio batte per ultimo; le lame restano aperte
      const c = c_(t), g = c([[0, 0], [100, -0.12], [450, 1], [510, 0.93], [590, 1]]), k = c([[0, 0], [110, -0.22], [420, 0.1], [900, 1], [960, 0.94], [1040, 1]]), e = c([[0, 0], [120, 1], [500, 0.35], [1100, 0.18]]), h = dolce((t - 260) / 560), x = Math.max(0, g);
      const b = (n) => { const s = S[n], a = lama(n, [0.125, 0.07, 0.26], 14, 6, 0), T = [s * 0.27, -0.462, 0.20]; return { m: a.m.map((v, i) => v * (1 - h) + T[i] * h + (i === 1 ? 0.10 * Math.sin(Math.PI * h) : 0)), polo: [s, 0.7, -0.2], punta: [-14 - 76 * h, s * (6 + 30 * h), 0], rolla: -s * 90 * h, loc: 0.6 * (1 - h), segue: 0 }; };
      return { alza: [0, -0.275 * g, -0.03 * k], r: { bacino: [4 * k, 0, 7 * k], addome1: [-9 * k, 0, 0], addome2: [-6 * k, 5 * k, 0], torace: [2 + 70 * k, 0, 6 * k], collo: [4 + 6 * k, 14 * k, 0], testa: [4 - 34 * k, 12 * k, 20 * k], mandibola: [6 + 22 * x, 0, 0], ...elitre(e) }, arti: { bD: b('bD'), bS: b('bS'), ...tutte((n) => gamba(n, [M[n][0] * 0.22 * x, 0, (M[n][2]) * 0.18 * x], [POLO[n][0] * (1 + x), 1, POLO[n][2] * (1 + x)])) } };
    }
    return { cosa: { corpo: 'sarvik', base: 'sarvik', pelle: { file: 'sarvik' }, pezzi: [] }, alto: 2.35, petto: 'torace', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 1.05 }) };
  })();

  const API = { BESTIE: { marchak, ombrell, sivane, dovren, isvar, pellun, moroth, sarvik }, piega, unisci, fabbrica };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_BESTIE3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
