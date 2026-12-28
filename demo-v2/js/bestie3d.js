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

  const API = { BESTIE: { marchak, ombrell, sivane, dovren }, piega, unisci, fabbrica };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_BESTIE3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
