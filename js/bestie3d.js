/* Mostri con lo scheletro loro (né uomini né serpenti): ossa con un padre, e arti che cercano da soli il punto dove poggiare.
   Forma e pelle nascono da scripts/personaggi3d/creatura.py e dal file col nome del mostro. Una posa è:
   { alza:[x,y,z], r:{ osso:[gradi x,y,z] }, s:{ osso:[x,y,z] quanto si stacca dal suo posto }, suolo:{ y, ossa:/quali/ } non scendono sotto y, arti:{ nome:{ m:[x,y,z] punto da raggiungere, polo:[verso del ginocchio], punta:[gradi], loc: 0..1 quanto segue il corpo } } } */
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
    if (A === undefined) return B; if (B === undefined) return A; if (A instanceof RegExp) return B;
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
      if (p.suolo && pa && P[n][1] < p.suolo.y && p.suolo.ossa.test(pa)) { // un tentacolo che toccherebbe terra ci si stende sopra, in avanti
        const d = meno(P[n], P[pa]), l = Math.hypot(...d), f = l * fra((p.suolo.y - P[n][1]) / 0.3), z = d[2] + f * 1.2, x = d[0] + f * (d[0] < 0 ? -0.8 : 0.8), y = fra(p.suolo.y - P[pa][1], -l, l), o = Math.hypot(x, z) || 1e-6, k = Math.sqrt(Math.max(0, l * l - y * y)) / o, e = [x * k, y, z * k];
        R[pa] = molt(daA(uno(d), uno(e)), R[pa]); P[n] = piu(P[pa], e); R[n] = molt(R[pa], q);
      }
    }
    return { sk: { R, P, O, N } };
  }
  /* da quattro mosse scritte a mano a tutto quello che serve allo scontro. F = { arti, attesa(ms,seme), corri(ciclo,passo), colpo(u), urto(w,ora,seme), caduta(ms), falcata } */
  function fabbrica(F) {
    const di = F.dietro || 0; // un corpo lungo sta un po' indietro nella casella, o il muso copre chi ha davanti
    const sc = (p, chi) => piega(di ? { ...p, alza: piu(p.alza || [0, 0, 0], [0, 0, -di]), arti: Object.fromEntries(Object.entries(p.arti || {}).map(([k, a]) => [k, { ...a, m: piu(a.m, [0, 0, -di * (1 - (a.loc || 0))]) }])) } : p, chi, F.arti), av = F.avvio || 0.16, ar = F.arrivo || 0.22;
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
      rialzata: (ms, ora, s, chi) => sc(unisci({ ...F.caduta(1500), suolo: undefined }, F.attesa(ora, s), dolce(ms / 1100)), chi) };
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
    const scia = (x, y) => ({ coda0: [x, y, 0], coda1: [x * 0.8, y * 1.2, 0], coda2: [x * 0.6, y * 1.5, 0] });
    function attesa(ms, seme) {
      const t = ms / 1000 + seme * 2.7, r = Math.sin(t * 1.6), f = Math.max(0, Math.sin(t * 0.6)) ** 10;
      return { alza: [0.02 * Math.sin(t * 0.9), 0.02 + 0.022 * r, 0], r: { bacino: [0, 5 * Math.sin(t * 0.5), 0], testa: [-27 + 4 * r, 12 * Math.sin(t * 0.63), 7 * Math.sin(t * 0.8)], mandibola: [20 + 6 * r + 20 * f, 0, 0], manoD: [-14 + 9 * Math.sin(t * 1.3), 12, 10], manoS: [-14 + 9 * Math.sin(t * 1.3 + 2), -12, -10], ...dita(14 + 10 * Math.sin(t * 1.7), 6), ...nubi(t), ...scia(4 * Math.sin(t * 1.1), 9 * Math.sin(t * 0.9)) },
        s: { testa: [0, 0, 0], mandibola: [0, 0, 0], manoD: [-0.01, 0.035 * Math.sin(t * 1.1), 0.02 * r], manoS: [0.01, 0.035 * Math.sin(t * 1.1 + 2.2), -0.02 * r], ...Object.fromEntries([0, 1, 2, 3].map((k) => ['fetta' + k, trema(t, k)])) } };
    }
    function corri(c) { const g = Math.sin(c * 2 * Math.PI), h = Math.cos(c * 4 * Math.PI); return { alza: [0.03 * g, 0.03 + 0.02 * h, 0], r: { bacino: [16, 0, 6 * g], testa: [-34 - 6 * h, 0, 6 * g], mandibola: [24 + 8 * h, 0, 0], manoD: [-30 - 22 * g, 0, 0], manoS: [-30 + 22 * g, 0, 0], ...dita(16 + 8 * h, 8), ...scia(5 + 4 * h, 10 * g) }, s: { manoD: [0.02, 0.04 + 0.05 * g, 0.12 * g], manoS: [-0.02, 0.04 - 0.05 * g, -0.12 * g] } }; }
    function colpo(u) { // si gonfia e spalanca gli artigli, poi tutto si stringe in un punto: urto a 0,37
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.32, 1.08], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.32, 0], [0.37, 1], [0.58, 0.92], [0.84, 0], [1, 0]]), st = Math.sin(u * 150) * v;
      return { alza: [0, 0.03 + 0.10 * a - 0.10 * v, -0.10 * a + 0.24 * v], r: { bacino: [-14 * a + 16 * v, 0, 0], testa: [-30 + 14 * v, 0, 7 * st], mandibola: [10 + 34 * a + 8 * v + 8 * st, 0, 0], manoD: [-14 - 62 * a + 38 * v, 12 - 20 * a + 40 * v, 10], manoS: [-14 - 62 * a + 38 * v, -12 + 20 * a - 40 * v, -10], ...dita(14 - 30 * a + 34 * v, 6 + 9 * a), ...scia(-14 * a + 13 * v, 5 * st) },
        s: { manoD: [-0.06 * a + 0.17 * v, 0.24 * a + 0.03 * v, -0.10 * a + 0.13 * v], manoS: [0.06 * a - 0.17 * v, 0.24 * a - 0.02 * v, -0.10 * a + 0.13 * v], fetta0: [-0.02 * a, 0.01 * a, 0], fetta1: [0.02 * a, 0.01 * a, 0], fetta2: [-0.03 * a, 0, -0.03 * a], fetta3: [0.03 * a, 0, -0.03 * a] } };
    }
    function urto(w, ora, seme) { // il colpo ci passa attraverso: gli spicchi si aprono e si richiudono
      const b = attesa(ora, seme); b.alza = piu(b.alza, [0, 0, -0.08 * w]); b.r.testa = piu(b.r.testa, [-16 * w, 14 * w, 0]); b.r.mandibola = piu(b.r.mandibola, [26 * w, 0, 0]); [[-1, 0.6, 0.5], [1, 0.8, 0.4], [-1, 0.2, -1], [1, 0.3, -1]].forEach((d, k) => { b.s['fetta' + k] = piu(b.s['fetta' + k], per(d, 0.085 * w)); }); return b;
    }
    function caduta(t) {
      const c = c_(t), a = c([[0, 0], [120, 1], [300, 0.7], [1500, 0.7]]), f = (d, n = 0) => { const k = fra((t - 150 - d) / (430 + n)); return k * k; }, g = f(0), k0 = f(60), k1 = f(130), k2 = f(20), k3 = f(190), m = f(0);
      const giu = (w, x, y, z) => [x * (0.35 * a + 0.65 * w), y * w + 0.05 * a * (1 - w), z * (0.35 * a + 0.65 * w)];
      return { alza: [0, 0.02 - 0.42 * g, 0], r: { bacino: [0, 0, 0], testa: [4 * (1 - g), 0, 0], mandibola: [10 + 30 * a - 34 * m, 24 * m, 0], fetta0: [-66 * k0, 0, 26 * k0], fetta1: [-58 * k1, 0, -34 * k1], fetta2: [70 * k2, 0, 30 * k2], fetta3: [74 * k3, 0, -22 * k3], manoD: [-14 + 10 * g, 30 * g, 0], manoS: [-14 + 12 * g, -44 * g, 0], ...dita(14 + 6 * g, 6 + 8 * g), ...nubi(t / 1000 * (1 - 0.6 * g)), coda0: [15 * g, 10 * g, 0], coda1: [6 * g, 16 * g, 0], coda2: [-8 * g, 20 * g, 0] },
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

  /* ---------- Dolven: ragno a sei zampe. Si impenna con le zampe davanti in alto, le pianta addosso e tira a sé ---------- */
  const dolven = (() => {
    const Z = [[0.42, 0.36, 0.06], [1.40, 0.33, 0.02], [2.45, 0.37, -0.02]], arti = {}, M = {}, POLO = {}, S = {};
    for (const [l, s] of [['D', -1], ['S', 1]]) Z.forEach(([a, r, z], k) => { const n = 'g' + k + l; arti[n] = [`anca${k}${l}`, `nodo${k}${l}`, `punta${k}${l}`]; M[n] = [s * Math.sin(a) * r, -0.475, z + Math.cos(a) * r]; POLO[n] = [s * Math.sin(a) * 0.6, 1, Math.cos(a) * 0.6]; S[n] = s; });
    const zampe = Object.keys(M), gamba = (n, d, polo, loc = 0) => ({ m: piu(M[n], d), polo: polo || POLO[n], punta: [0, 0, 0], loc, segue: 1 }), tutte = (f) => Object.fromEntries(zampe.map((n, i) => [n, f(n, i)]));
    const zanne = (x) => ({ zannaD: [-10 * x, 26 * x, 0], zannaS: [-10 * x, -26 * x, 0] }), fune = (x, y) => ({ fune1: [x, 0, y], fune2: [x * 1.2, 0, y * 1.3], fune3: [x * 0.6, 0, y] });
    function attesa(ms, seme) { // il ventre pulsa mentre fila; ogni tanto una zampa tasta il pavimento
      const t = ms / 1000 + seme * 2.3, r = Math.sin(t * 1.5), fila = Math.sin(t * 5.2) * (0.5 + 0.5 * Math.sin(t * 0.6)), k = Math.floor(t / 2.1) % 6, w = Math.max(0, Math.sin((t / 2.1 % 1) * Math.PI * 1.6)), g = Math.sign(Math.sin(t * 0.5)) * Math.min(1, Math.abs(Math.sin(t * 0.5)) * 4);
      return { alza: [0.008 * Math.sin(t * 0.8), 0.012 * r, 0], r: { bacino: [2 * r, 3 * Math.sin(t * 0.4), 0], addome: [-3 * r + 2.5 * fila, 4 * Math.sin(t * 0.7), 0], testa: [4 + 3 * r, 12 * g, 7 * g], ...zanne(0.3 + 0.3 * Math.sin(t * 3.3)), ...fune(3 * fila, 7 * Math.sin(t * 1.1)) },
        arti: tutte((n, i) => gamba(n, i === k ? [S[n] * 0.02 * w, 0.075 * w * (1 + 0.4 * Math.sin(t * 11)), 0.04 * w] : [0, 0, 0])) };
    }
    function corri(c, passo) { // tre zampe a terra e tre in volo, svelto e basso, il ventre che dondola in ritardo
      const f = ((c % 1) + 1) % 1, L = Math.min(0.34, passo * 0.55), g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI), d = Math.sin(f * 2 * Math.PI - 0.9);
      return { alza: [0.010 * g, -0.025 + 0.010 * h, 0], r: { bacino: [4 + 2 * h, 4 * g, 3 * g], addome: [-5 - 4 * h, -8 * d, -3 * d], testa: [-2 - 3 * h, -3 * g, 0], ...zanne(0.7), ...fune(-16 + 5 * h, 12 * d) }, arti: tutte((n, i) => { const z = zampa(f + (i % 2 ? 0.5 : 0) + 0.03 * i, L, 0.13, 0.54); return gamba(n, [S[n] * 0.01, z[0], z[1]]); }) };
    }
    function colpo(u) { // impennata, fermo, giù con le zampe davanti a 0,37; poi due strattoni all'indietro
      const c = c_(u), a = c([[0, 0], [0.23, 1], [0.325, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.66, 1], [0.88, 0], [1, 0]]), st = c([[0, 0], [0.38, 0], [0.45, 1], [0.52, 0.35], [0.60, 1], [0.72, 0], [1, 0]]);
      return { alza: [0, 0.055 * a - 0.02 * v, -0.10 * a + (0.12 - 0.11 * st) * v], r: { bacino: [-30 * a + (12 - 9 * st) * v, 0, 3 * st * v], addome: [20 * a - 10 * v + 8 * st * v, 0, 0], testa: [16 * a - 12 * v, 0, 6 * st * v], ...zanne(0.3 + 1.1 * a + 0.9 * v - 0.8 * st * v), ...fune(14 * a - 12 * v, 0) },
        arti: tutte((n) => { const k = n[1]; return k === '0' ? gamba(n, [S[n] * (0.10 * a - 0.09 * v), 0.72 * a + (0.31 - 0.05 * st) * v, 0.02 * a + (0.27 - 0.11 * st) * v], [S[n] * 0.5, 1, 0.1]) : gamba(n, k === '1' ? [S[n] * 0.04 * (a + v), 0, 0.05 * v] : [S[n] * 0.03 * a, 0, 0]); }) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.06 * w, -0.06 * w]); r.bacino = piu(r.bacino, [-10 * w, 9 * w, 8 * w]); r.addome = piu(r.addome, [15 * w, -10 * w, 0]); r.testa = piu(r.testa, [-12 * w, 14 * w, -14 * w]); Object.assign(r, zanne(0.4 + w)); for (const n of ['g0D', 'g0S']) b.arti[n].m = piu(b.arti[n].m, [S[n] * 0.02 * w, 0.17 * w, -0.07 * w]); return b; }
    function caduta(t) { // si rovescia sulla schiena e le zampe si chiudono a pugno, come fanno i ragni
      const c = c_(t), g = dolce((t - 60) / 430), coda = dolce((t - 360) / 420), k = c([[0, 0], [330, 0], [980, 1], [1500, 1]]), rim = c([[0, 0], [470, 0], [560, 1], [680, 0], [1500, 0]]), tr = k * (1 - dolce((t - 900) / 500)) * Math.sin(t / 26) * 0.012;
      const T = (n) => { const q = +n[1]; return [S[n] * (0.15 - 0.06 * q + 0.05 * (1 - k)), 0.10 + 0.13 * (1 - k) + tr, 0.10 - 0.075 * q]; }; // sotto il ventre, nel verso del corpo
      return { alza: [0, 0.16 * Math.sin(Math.PI * Math.min(1, g)) - 0.15 * g + 0.02 * rim, 0], r: { bacino: [0, 10 * g, 170 * g], addome: [6 * g, 0, 0], testa: [-14 * g, 9 * g, 0], ...zanne(0.3 + 0.6 * g - 0.7 * k), fune1: [108 * coda, 0, 0], fune2: [8 * coda, 0, 10 * coda], fune3: [-112 * coda, 0, 0] },
        arti: tutte((n) => { const m = [0, 1, 2].map((i) => M[n][i] * (1 - g) + (i === 1 ? -0.10 - 0.36 * (1 - k) - 0.26 * k : (i ? T(n)[2] : T(n)[0])) * g); return { m, polo: [S[n] * 1, 0.25 * (1 - g) + 0.1, POLO[n][2]], punta: [0, 0, 0], loc: g, segue: 1 }; }) };
    }
    return { cosa: { corpo: 'dolven', base: 'dolven', pelle: { file: 'dolven' }, pezzi: [] }, alto: 1.75, petto: 'bacino', basso: true, fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.85 }) };
  })();

  /* ---------- Lurr: abissale di terra. Dondola la lanterna davanti agli occhi della preda e spalanca le fauci ---------- */
  const lurr = (() => {
    const arti = { ad: ['spallaD', 'gomitoD', 'pinnaD'], as: ['spallaS', 'gomitoS', 'pinnaS'], pd: ['ancaD', 'ginocchioD', 'piedeD'], ps: ['ancaS', 'ginocchioS', 'piedeS'] };
    const M = { ad: [-0.33, -0.45, 0.10], as: [0.33, -0.45, 0.10], pd: [-0.24, -0.455, -0.30], ps: [0.24, -0.455, -0.30] }, s_ = (k) => (k[1] === 'd' ? -1 : 1);
    const zampe = (f) => Object.fromEntries(Object.keys(M).map((k) => { const d = f(k); return [k, { m: piu(M[k], d), polo: [s_(k), 0.55, k[0] === 'a' ? -0.5 : 0.1], punta: [d[1] > 0.02 ? 22 : 0, 0, 0], loc: 0 }]; }));
    const bocca = (x) => ({ su: [-x * 0.62, 0, 0], giu: [x * 0.38, 0, 0] }), esca = (x, z) => ({ esca0: [x, 0, z], esca1: [x * 0.9, 0, z * 0.9], esca2: [x * 0.7, 0, z * 0.7], esca3: [x * 0.5, 0, z * 0.5], esca4: [-x * 1.2, 0, -z * 1.6] });
    function attesa(ms, seme) { // respira con tutto il corpo; la lanterna va per conto suo
      const t = ms / 1000 + seme * 3.1, r = Math.sin(t * 1.15), o = Math.sin(t * 0.9), sc = Math.max(0, Math.sin(t * 0.43)) ** 24;
      return { alza: [0.007 * o, 0.010 * r, 0], r: { bacino: [1.5 * r, 0, 1.5 * o], coda1: [0, 9 * Math.sin(t * 0.8), 0], coda2: [0, 14 * Math.sin(t * 0.8 - 0.8), 0], ...bocca(24 + 9 * r - 26 * sc), ...esca(3 * Math.sin(t * 0.7), 6 * Math.sin(t * 0.9 + 0.6)) }, arti: zampe(() => [0, 0, 0]) };
    }
    function corri(c, passo) { // si trascina: spinge una zampa davanti e quella dietro opposta, la pancia sbatte, la lanterna sballotta
      const f = ((c % 1) + 1) % 1, L = Math.min(0.30, passo * 0.5), g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI), d = Math.sin(f * 2 * Math.PI - 1.1), F = { ad: f, ps: f + 0.06, as: f + 0.5, pd: f + 0.56 };
      return { alza: [0.022 * g, 0.012 + 0.020 * h, 0], r: { bacino: [3 * h, 7 * g, 6 * g], coda1: [0, -15 * d, 0], coda2: [0, -22 * Math.sin(f * 2 * Math.PI - 1.9), 0], ...bocca(26 + 13 * h), ...esca(7 * Math.cos(f * 4 * Math.PI - 1.2), -11 * d) }, arti: zampe((k) => { const z = zampa(F[k], L, 0.11, 0.58); return [0, z[0], z[1]]; }) };
    }
    function colpo(u) { // l'antenna si tira indietro e dondola, resta ferma, poi scatta avanti con le fauci spalancate a 0,37; richiude mordendo il vuoto
      const c = c_(u), a = c([[0, 0], [0.22, 1], [0.325, 1.08], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.60, 0.9], [0.84, 0], [1, 0]]), m = c([[0, 0], [0.62, 0], [0.67, 1], [0.76, 0.6], [1, 0]]), o = Math.sin(u * 40) * c([[0, 0], [0.08, 1], [0.28, 0.4], [0.325, 0], [0.42, 0.7], [0.7, 0], [1, 0]]);
      return { alza: [0, -0.035 * a + 0.03 * v, -0.08 * a + 0.09 * v], r: { bacino: [-7 * a - 5 * v, 0, 0], coda1: [6 * a, 12 * o, 0], coda2: [8 * a, 14 * o, 0], ...bocca(24 - 14 * a + 62 * v - 22 * m), ...esca(-19 * a + 13 * v, 9 * o) }, arti: zampe((k) => (k[0] === 'a' ? [s_(k) * 0.03 * v, 0, 0.05 * v] : [0, 0, 0])) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.03 * w, -0.07 * w]); r.bacino = piu(r.bacino, [-9 * w, 10 * w, 6 * w]); r.su = piu(r.su, [-24 * w, 0, 6 * w]); r.giu = piu(r.giu, [12 * w, 0, -6 * w]); r.coda1 = piu(r.coda1, [0, -20 * w, 0]); for (let i = 0; i < 4; i++) r['esca' + i] = piu(r['esca' + i], [-13 * w, 0, 9 * w]); return b; }
    function caduta(t) { // cede davanti, la pancia si spande, le fauci restano aperte; per ultima cade di lato la lanterna
      const c = c_(t), g = c([[0, 0], [110, -0.15], [430, 1], [500, 0.90], [590, 1]]), e = c([[0, 0], [380, 0.05], [900, 1], [970, 0.95], [1050, 1]]), b = c([[0, 24], [140, 60], [460, 44], [600, 52], [1500, 30]]), x = Math.max(0, g);
      return { alza: [0, -0.115 * g, 0], r: { bacino: [3 * g, 0, 5 * g], coda1: [-8 * g, 14 * g, 0], coda2: [-6 * g, 18 * g, 0], su: [-b * 0.8, 0, 0], giu: [-2 * x + b * 0.05, 0, 0], esca0: [48 * e, 0, -102 * e], esca1: [-5 * e, 0, -27 * e], esca2: [-26 * e, 0, -63 * e], esca3: [-50 * e, 0, 21 * e], esca4: [-24 * e, 0, 0] },
        arti: Object.fromEntries(Object.entries(zampe((k) => [s_(k) * 0.05 * x, 0, (k[0] === 'a' ? 0.08 : -0.07) * x])).map(([k, a]) => [k, { ...a, polo: [s_(k), 0.55 - 0.4 * x, a.polo[2]] }])) };
    }
    return { cosa: { corpo: 'lurr', base: 'lurr', pelle: { file: 'lurr' }, pezzi: [] }, alto: 1.7, petto: 'bacino', basso: true, fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.75 }) };
  })();

  /* ---------- Aelwyn: medusa di pelle e costole. Nuota nell'aria a pulsazioni; chiude le costole, le spalanca e la nebbia esce ---------- */
  const aelwyn = (() => {
    const T = 9, A = Array.from({ length: T }, (_, k) => 0.80 + (2 * Math.PI - 1.60) * k / (T - 1));
    /* fuori(k,i) = gradi verso l'esterno; giro(k,i) = gradi di lato; tira = [x,z] gradi uguali per tutti (la scia) */
    const tent = (fuori, giro, tira = () => [0, 0]) => { const o = {}; for (let k = 0; k < T; k++) for (let i = 0; i < 4; i++) { const f = fuori(k, i), g = giro(k, i), s = Math.sin(A[k]), c = Math.cos(A[k]), t = tira(k, i); o['t' + k + i] = [-f * c + g * s + t[0], 0, f * s + g * c + t[1]]; } return o; };
    const coste = (x) => ({ costeD: [0, -x, -0.12 * x], costeS: [0, x, 0.12 * x] });
    const onda = (t, k, i, v = 2.1) => Math.sin(t * v - i * 0.95 + k * 0.5);
    function attesa(ms, seme) {
      const t = ms / 1000 + seme * 2.7, u = (t * 0.42) % 1, spinta = Math.exp(-(((u - 0.18) / 0.10) ** 2)), sale = Math.sin((u - 0.12) * 2 * Math.PI), r = Math.sin(t * 1.3);
      return { alza: [0.012 * Math.sin(t * 0.6), 0.022 + 0.022 * sale, 0.008 * Math.sin(t * 0.45)], r: { bacino: [3 * r, 6 * Math.sin(t * 0.33), 2.5 * Math.sin(t * 0.7)], campana: [-3 * r, 0, -2 * Math.sin(t * 0.7 - 0.6)], mandibola: [5 + 5 * r, 0, 0], ...coste(9 + 7 * r - 5 * spinta), nebbia0: [0, 14 * Math.sin(t * 1.1), 20 * Math.sin(t * 0.8)], nebbia1: [8 * Math.sin(t * 1.6), 12 * Math.sin(t * 1.4), 0], nebbia2: [10 * Math.sin(t * 1.9), 16 * Math.sin(t * 1.7), 0], ...tent((k, i) => 4 * onda(t, k, i) - (i ? -5 : 7) * spinta, (k, i) => 5 * onda(t, k, i, 1.4)) }, s: { nebbia1: [0, 0.01 * r, -0.03], nebbia2: [0, 0.01 * r, -0.035 + 0.02 * r] } };
    }
    function corri(c, passo) { // si inclina e va a colpi di campana; i tentacoli restano indietro
      const f = ((c % 1) + 1) % 1, sp = Math.exp(-(((f - 0.2) / 0.12) ** 2)), h = Math.sin((f - 0.1) * 2 * Math.PI), t = f * 2 * Math.PI;
      return { alza: [0, 0.035 + 0.030 * h, 0.02 * sp], r: { bacino: [19 + 5 * h, 0, 3 * Math.sin(t)], campana: [4 * h, 0, 0], ...coste(4 + 8 * h), nebbia0: [0, 14 * Math.sin(t), 0], nebbia1: [-18, 12 * Math.sin(t), 0], nebbia2: [-26, 0, 0], ...tent((k, i) => 3 * Math.sin(t - i * 0.9 + k) - (i ? -5 : 11) * sp, (k, i) => 4 * Math.sin(t - i * 0.9 + k * 0.7), (k, i) => [[4, 7, 6, -12][i], 0]) }, s: { nebbia1: [0, 0, -0.03], nebbia2: [0, 0, -0.035] } };
    }
    function colpo(u) { // si raccoglie e chiude le costole, sale; a 0,37 si spalanca e soffia, poi il respiro si ritira
      const c = c_(u), a = c([[0, 0], [0.22, 1], [0.325, 1.08], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.62, 0.9], [0.90, 0], [1, 0]]), n = c([[0, 0], [0.32, 0], [0.42, 1], [0.60, 1.1], [0.88, 0], [1, 0]]), o = Math.sin(u * 46);
      return { alza: [0, 0.03 + 0.05 * a - 0.01 * v, -0.09 * a + 0.05 * v], r: { bacino: [9 * a - 17 * v, 0, 0], campana: [7 * a - 7 * v, 0, 0], mandibola: [10 * a + 30 * v, 0, 0], ...coste(9 - 23 * a + 56 * v), nebbia0: [15 * v, 0, 260 * u], nebbia1: [3 * v * o, 5 * v * o, 60 * n], nebbia2: [4 * v * o, -7 * v * o, 60 * n], ...tent((k, i) => (i === 0 ? -9 : 3) * a + [30, 14, -9, -16][i] * v + 3 * v * o, (k, i) => 5 * a * Math.sin(k + i)) }, s: { nebbia1: [0, 0.01 * a, -0.03 - 0.03 * a + 0.16 * n], nebbia2: [0, 0, -0.035 - 0.03 * a + 0.27 * n] } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, 0.02 * w, -0.11 * w]); r.bacino = piu(r.bacino, [-15 * w, 8 * w, 9 * w]); r.campana = piu(r.campana, [15 * w, 0, -8 * w]); r.costeD = piu(r.costeD, [0, 16 * w, 0]); r.costeS = piu(r.costeS, [0, -16 * w, 0]); for (let k = 0; k < T; k++) for (let i = 0; i < 4; i++) r['t' + k + i] = piu(r['t' + k + i], [[-16, -9, 6, 12][i] * w, 0, 0]); return b; }
    function caduta(t) { // il soffio finisce, la campana si affloscia, cade sulle costole e si rovescia: restano aperte verso l'alto
      const c = c_(t), a = c([[0, 0], [130, 1], [420, 0.4], [1500, 0]]), g = c([[0, 0], [150, -0.10], [380, 0.22], [560, 0.62], [820, 1], [890, 0.96], [980, 1]]), k = dolce((t - 250) / 560), z = dolce((t - 330) / 700);
      return { suolo: { y: -0.475, ossa: /^t\d/ }, alza: [0, 0.022 - 0.465 * g, 0], r: { bacino: [-8 * a - 86 * k, 0, 6 * k], campana: [13 * a - 9 * k, 0, 0], ...coste(9 + 30 * a + 22 * k), nebbia0: [0, 0, 0], nebbia1: [40 * z, 0, 0], nebbia2: [40 * z, 0, 0],
        ...tent((q, i) => (20 * a * (i ? 0.3 : 1) + [66, 14, -6, -10][i] * dolce((t - 130) / 290)) * (1 - k), (q, i) => [9, -14, 17, -12][i] * z * (q % 2 ? 1 : -1), (q, i) => { const h = 0.5 + 0.5 * Math.cos(A[q]); return [[-7 + 73 * h, 2 + 12 * h, 1 - 47 * h, 1 - 25 * h][i] * z, 0]; }) }, s: { nebbia0: [0, 0, -0.22 * z], nebbia1: [0, -0.02 * z, -0.03 - 0.05 * z], nebbia2: [0, -0.01 * z, -0.035 - 0.05 * z] } };
    }
    return { cosa: { corpo: 'aelwyn', base: 'aelwyn', pelle: { file: 'aelwyn' }, pezzi: [] }, alto: 1.95, petto: 'bacino', fa: fabbrica({ arti: {}, attesa, corri, colpo, urto, caduta, falcata: 1.1, avvio: 0.24, arrivo: 0.3 }) };
  })();

  /* ---------- Mirak: ariete ritto. Si riempie il petto, alza il corno, e lo scarica in avanti piantando le zampe ---------- */
  const mirak = (() => {
    const arti = { bD: ['spallaD', 'gomitoD', 'manoD'], bS: ['spallaS', 'gomitoS', 'manoS'], zD: ['ancaD', 'garrettoD', 'piedeD'], zS: ['ancaS', 'garrettoS', 'piedeS'] };
    const s_ = (k) => (k[1] === 'D' ? -1 : 1), piede = (k, d, punta = 0) => ({ m: piu([s_(k) * 0.145, -0.440, -0.010], d), polo: [s_(k) * 0.25, 0, -1], punta: [punta, s_(k) * 10, 0], loc: 0 }), mano = (k, d, punta = 0) => ({ m: piu([s_(k) * 0.205, -0.150, 0.110], [s_(k) * d[0], d[1], d[2]]), polo: [s_(k) * 0.7, 0.1, -1], punta: [punta, 0, 0], loc: 1 });
    const orecchie = (x) => ({ orecchioD: [x, 0, -x * 0.7], orecchioS: [x, 0, x * 0.7] });
    function attesa(ms, seme) { // respira largo; ogni tanto scuote il muso e l'acqua dal pelo
      const t = ms / 1000 + seme * 2.2, r = Math.sin(t * 1.35), sc = Math.max(0, Math.sin(t * 0.37)) ** 18, h = Math.sin(t * 21) * sc;
      return { alza: [0.008 * Math.sin(t * 0.65), 0.005 * r, 0], r: { bacino: [2, 0, 1.2 * Math.sin(t * 0.65)], petto: [3 - 2.6 * r, 2 * Math.sin(t * 0.5) + 4 * h, 0], collo: [5 + 2.4 * r, 7 * Math.sin(t * 0.42) + 7 * h, 0], testa: [-9 - 2 * r, 5 * Math.sin(t * 0.42 - 0.5) + 10 * h, 9 * h], mandibola: [5 + 4 * r, 5 * Math.sin(t * 2.3), 0], corno1: [1.5 * r, 0, 0], corno2: [2 * r, -4 * h, 0], coda: [6 * r, 12 * h, 0], ...orecchie(5 * r + 16 * h) },
        arti: { zD: piede('zD', [0, 0, 0]), zS: piede('zS', [0.015, 0, -0.05]), bD: mano('bD', [0, 0.012 * r, 0], 12), bS: mano('bS', [0, 0.012 * r, 0.01], 12) } };
    }
    function corri(c, passo) { // passi lunghi e pesanti, il peso cade tutto sulla zampa che poggia
      const f = ((c % 1) + 1) % 1, L = Math.min(0.46, passo * 0.5), g = Math.sin(f * 2 * Math.PI), q = Math.cos(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI - 0.5), z = (k, d) => { const w = zampa(f + d, L, 0.13, 0.57); return piede(k, [0, w[0], w[1]], w[0] > 0.01 ? 40 * w[0] / 0.13 : 0); };
      return { alza: [0.022 * g, -0.012 + 0.020 * h, 0], r: { bacino: [8 + 2 * h, 9 * q, 4 * g], petto: [9 - 3 * h, -14 * q, -5 * g], collo: [-3 + 4 * h, 6 * q, 0], testa: [-5 - 4 * h, 3 * q, 2 * g], mandibola: [12 + 4 * h, 0, 0], corno1: [4 * h, 0, 0], corno2: [5 * h, 0, 0], coda: [-12 + 6 * h, 10 * g, 0], ...orecchie(-10 + 8 * h) }, arti: { zD: z('zD', 0.25), zS: z('zS', 0.75), bD: mano('bD', [0, 0.03, 0.10 * q], 20), bS: mano('bS', [0, 0.03, -0.10 * q], 20) } };
    }
    function colpo(u) { // aria dentro, corno in alto, fermo; a 0,37 lo scarica avanti e resta a soffiare tremando
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.325, 1.06], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.64, 0.92], [0.90, 0], [1, 0]]), o = Math.sin(u * 120) * v, pesta = c([[0, 0], [0.16, 0], [0.27, 1], [0.325, 1], [0.365, 0], [1, 0]]);
      return { alza: [0, 0.02 * a - 0.045 * v, -0.08 * a + 0.07 * v], r: { bacino: [-7 * a + 9 * v, 0, 0], petto: [3 - 15 * a + 6 * v + 0.8 * o, 0, 0], collo: [5 - 23 * a - 4 * v + 1.2 * o, 0, 0], testa: [4 - 14 * a - 20 * v, 0, 2 * o], mandibola: [5 + 8 * a + 26 * v, 0, 0], corno1: [-14 * a - 16 * v + 1.5 * o, 0, 0], corno2: [-8 * a + 10 * v + 2 * o, 0, 0], coda: [-20 * a + 20 * v, 0, 0], ...orecchie(-18 * a - 26 * v + 4 * o) },
        arti: { zD: piede('zD', [0, 0.13 * pesta, 0.05 * pesta + 0.13 * v], 25 * pesta), zS: piede('zS', [0.015, 0, -0.05 - 0.06 * v]), bD: mano('bD', [0.05 * a + 0.09 * v, 0.10 * a + 0.03 * v, 0.02 * a - 0.12 * v], 30 * a), bS: mano('bS', [0.05 * a + 0.09 * v, 0.10 * a + 0.03 * v, 0.02 * a - 0.12 * v], 30 * a) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.05 * w]); r.bacino = piu(r.bacino, [-5 * w, 7 * w, 0]); r.petto = piu(r.petto, [-10 * w, 12 * w, 4 * w]); r.collo = piu(r.collo, [-6 * w, 9 * w, 0]); r.testa = piu(r.testa, [-14 * w, 10 * w, 13 * w]); r.mandibola = piu(r.mandibola, [20 * w, 0, 0]); r.corno1 = piu(r.corno1, [0, -8 * w, 0]); for (const k of ['bD', 'bS']) b.arti[k].m = piu(b.arti[k].m, [s_(k) * 0.05 * w, 0.06 * w, 0]); return b; }
    function caduta(t) { // prima in ginocchio, poi si corica sul fianco; il corno batte a terra per ultimo
      const c = c_(t), a = c([[0, 0], [130, 1], [430, 0.5], [900, 0]]), g = c([[0, 0], [90, 0], [440, 1], [500, 0.94], [560, 1]]), k = c([[0, 0], [540, 0], [1000, 1], [1060, 0.96], [1130, 1]]), b = c([[0, 0], [700, 0], [1090, 1], [1160, 0.9], [1240, 1]]);
      const gamba = (n) => { const s = s_(n), A = [s * 0.15, -0.44 + 0.02 * g, -0.01 - 0.17 * g], B = [s * 0.14 + (n === 'zD' ? 0.02 : 0), -0.33, n === 'zD' ? 0.13 : -0.04]; return { m: unisci(A, B, k), polo: [s * 0.25, 0, -1], punta: [70 * g * (1 - k) + 30 * k, 0, 0], loc: k }; };
      return { alza: [-0.10 * k, -0.125 * g * (1 - k) - 0.215 * k, 0], r: { bacino: [-6 * a + 7 * g * (1 - k), 0, -83 * k], petto: [3 - 12 * a + 14 * g * (1 - k) + 6 * k, 0, -5 * k], collo: [5 - 18 * a + 20 * g * (1 - k), -6 * k, -13 * b], testa: [4 - 18 * a + 14 * g - 6 * k, 0, -9 * b], mandibola: [5 + 24 * a + 9 * k, 0, 0], corno1: [6 * g, 0, 0], corno2: [6 * g, 0, 0], coda: [10 * g, 0, 0], ...orecchie(18 * g) },
        arti: { zD: gamba('zD'), zS: gamba('zS'), bD: mano('bD', [-0.02 * k, 0.04 * g, 0.05 * k], 35 * g), bS: mano('bS', [-0.03 * k, 0.05 * g, 0.02 * k], 35 * g) } };
    }
    return { cosa: { corpo: 'mirak', base: 'mirak', pelle: { file: 'mirak' }, pezzi: [] }, alto: 1.95, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 1.1 }) };
  })();

  /* ---------- Nuvren: granchio eremita. Alza la chela grande e la cala; morto, la campana gli cade addosso ---------- */
  const nuvren = (() => {
    const Z = [[1.02, 0.40, 0.10], [1.62, 0.42, 0.02], [2.25, 0.36, -0.06]], arti = {}, M = {}, POLO = {}, S = {};
    for (const [l, s] of [['D', -1], ['S', 1]]) { arti['c' + l] = ['spalla' + l, 'gomito' + l, 'pinza' + l]; S['c' + l] = s; M['c' + l] = [s * 0.150, -0.225, 0.345]; Z.forEach(([a, r, z], k) => { const n = 'g' + k + l; arti[n] = [`anca${k}${l}`, `nodo${k}${l}`, `punta${k}${l}`]; M[n] = [s * Math.sin(a) * r, -0.475, z + Math.cos(a) * r]; POLO[n] = [s * Math.sin(a) * 0.5, 1, Math.cos(a) * 0.5]; S[n] = s; }); }
    const zampe = Object.keys(POLO), gamba = (n, d) => ({ m: piu(M[n], d), polo: POLO[n], punta: [0, 0, 0], loc: 0, segue: 1 }), tutte = (f) => Object.fromEntries(zampe.map((n, i) => [n, f(n, i)]));
    const chela = (l, d, punta = [0, 0, 0], loc = 0.7) => ({ m: piu(M['c' + l], d), polo: [S['c' + l], 0.7, -0.2], punta, loc, segue: 0 });
    const occhi = (x, y) => ({ occhioD: [x, 0, -y], occhioS: [x, 0, -y] }), baffi = (t, x = 0) => ({ baffoD: [8 * Math.sin(t * 1.7) + x, 10 * Math.sin(t * 1.1), 0], baffoS: [8 * Math.sin(t * 1.9 + 1) + x, 10 * Math.sin(t * 1.3 + 2), 0] });
    function attesa(ms, seme) { // soppesa la campana, guarda con un occhio per volta, ogni tanto schiocca la chela
      const t = ms / 1000 + seme * 2.1, r = Math.sin(t * 1.4), k = Math.max(0, Math.sin(t * 0.7)) ** 14, h = Math.abs(Math.sin(t * 8)) * k, o = Math.sin(t * 0.8);
      return { alza: [0.010 * o, 0.010 * r, 0], r: { bacino: [1.5 * r, 3 * Math.sin(t * 0.4), 0], campana: [2 * Math.sin(t * 1.4 - 0.7), 0, 3 * Math.sin(t * 0.8 - 0.9)], testa: [2 * r, 6 * Math.sin(t * 0.5), 0], occhioD: [14 * Math.sin(t * 0.9), 0, 12 * Math.sin(t * 0.6)], occhioS: [14 * Math.sin(t * 1.2 + 2), 0, 12 * Math.sin(t * 0.7 + 1)], ...baffi(t), ditoD: [-9 - 5 * r - 20 * h, 0, 0], ditoS: [-10 + 8 * Math.sin(t * 2.2), 0, 0] },
        arti: { cD: chela('D', [0, 0.012 * r + 0.03 * k, 0]), cS: chela('S', [0.01 * o, -0.012 * r, 0.015 * Math.sin(t * 1.1)]), ...tutte((n, i) => gamba(n, [0, 0.03 * Math.max(0, Math.sin(t * 0.7 + i * 1.7)) ** 22, 0])) } };
    }
    function corri(c, passo) { // trascina il guscio a strattoni; la campana dondola in ritardo
      const f = ((c % 1) + 1) % 1, L = Math.min(0.30, passo * 0.5), g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI), d = Math.sin(f * 2 * Math.PI - 1.0);
      return { alza: [0.012 * g, 0.004 + 0.010 * h, 0], r: { bacino: [3 * h, 5 * g, 3 * g], campana: [-5 - 5 * Math.cos(f * 4 * Math.PI - 1), -4 * d, -9 * d], testa: [-3 * h, -4 * g, 0], ...occhi(-12 + 6 * h, 6 * d), ...baffi(f * 6, -20), ditoD: [-12 - 6 * h, 0, 0], ditoS: [-14 + 6 * h, 0, 0] }, arti: { cD: chela('D', [0, 0.02 * h, 0.03 * g]), cS: chela('S', [0, 0.02 * h, -0.03 * g]), ...tutte((n, i) => { const z = zampa(f + (i % 2 ? 0.5 : 0) + 0.04 * i, L, 0.10, 0.55); return gamba(n, [0, z[0], z[1]]); }) } };
    }
    function colpo(u) { // la chela sale spalancata, resta, cala e si chiude a 0,37; poi torce due volte
      const c = c_(u), a = c([[0, 0], [0.23, 1], [0.325, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.64, 0.95], [0.86, 0], [1, 0]]), t = c([[0, 0], [0.40, 0], [0.47, 1], [0.54, -0.6], [0.62, 0.4], [0.70, 0], [1, 0]]);
      return { alza: [0, 0.035 * a - 0.03 * v, -0.07 * a + 0.09 * v], r: { bacino: [-13 * a + 9 * v, -12 * a + 9 * v, 5 * a - 5 * v], campana: [9 * a - 15 * v, 0, -7 * a + 8 * v + 5 * t], testa: [-4 * a + 6 * v, 8 * a - 6 * v, 0], ...occhi(-16 * a + 14 * v, 0), ditoD: [-9 - 36 * a + 15 * v, 0, 0], ditoS: [-10 - 14 * a, 0, 0] },
        arti: { cD: chela('D', [0.02 * a + 0.13 * v, 0.37 * a + 0.05 * v, -0.10 * a + 0.15 * v], [-62 * a + 14 * v, 0, 26 * t], 0.6), cS: chela('S', [0.05 * a + 0.06 * v, 0.05 * a, -0.05 * v]), ...tutte((n) => gamba(n, [0, 0, 0])) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.055 * w, -0.05 * w]); r.campana = piu(r.campana, [17 * w, 0, 9 * w]); r.testa = piu(r.testa, [12 * w, 6 * w, 0]); Object.assign(r, occhi(44 * w, 0)); b.arti.cD.m = piu(b.arti.cD.m, [0.05 * w, 0.08 * w, -0.05 * w]); b.arti.cS.m = piu(b.arti.cS.m, [-0.03 * w, 0.06 * w, -0.05 * w]); return b; } // si ritira sotto la campana
    function caduta(t) { // le zampe cedono, la campana si raddrizza, resta un attimo in bilico e gli cala sopra con due rimbalzi
      const c = c_(t), a = c([[0, 0], [130, 1], [420, 0.3], [900, 0]]), g = c([[0, 0], [110, -0.1], [400, 1], [450, 0.92], [520, 1]]), k = c([[0, 0], [300, 0.05], [560, 0.62], [700, 0.55], [860, 1], [930, 0.90], [1010, 1], [1060, 0.97], [1120, 1]]), x = Math.max(0, g);
      return { alza: [0, -0.115 * g, 0], r: { bacino: [-7 * a + 3 * k, 0, 3 * g], campana: [-9 * a + 33 * k, 0, 6 * a - 3 * k], testa: [10 * a, 0, 0], ...occhi(60 * k + 20 * a, 0), baffoD: [40 * k, -30 * k, 0], baffoS: [44 * k, 26 * k, 0], ditoD: [-9 - 20 * a - 12 * k, 0, 0], ditoS: [-10 - 14 * k, 0, 0] }, s: { campana: [0, -0.075 * k, 0.03 * k] },
        arti: { cD: { ...chela('D', [-0.05 * x, 0.06 * a - 0.17 * x, 0.02 * x], [8 * x, -14 * x, -20 * x]), loc: 0.7 * (1 - x) }, cS: { ...chela('S', [0.05 * x, 0.05 * a - 0.20 * x, 0.02 * x], [6 * x, 20 * x, 24 * x]), loc: 0.7 * (1 - x) }, ...tutte((n) => ({ ...gamba(n, [M[n][0] * 0.10 * x, 0, (M[n][2]) * 0.10 * x]), polo: [POLO[n][0] * (1 + x), 1, POLO[n][2] * (1 + x)] })) } };
    }
    return { cosa: { corpo: 'nuvren', base: 'nuvren', pelle: { file: 'nuvren' }, pezzi: [] }, alto: 1.8, petto: 'bacino', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.75 }) };
  })();

  /* ---------- Ghel: ruota di vertebre. Rotola a passi di un ottavo di giro (le otto braccia sono uguali), prende la rincorsa girando sul posto e si schianta ---------- */
  const ghel = (() => {
    const B = 8, SUOLO = { y: -0.455, ossa: /^b\d[01]$/ };
    const braccia = (f) => Object.fromEntries(Array.from({ length: B * 3 }, (_, i) => ['b' + Math.floor(i / 3) + (i % 3), f(Math.floor(i / 3), i % 3)]));
    function attesa(ms, seme) { // si mette di sbieco e dondola avanti e indietro; le braccia si aprono e si chiudono
      const t = ms / 1000 + seme * 2.6, d = Math.sin(t * 0.9), r = Math.sin(t * 1.6);
      return { suolo: SUOLO, alza: [0, 0, 0.03 * d], r: { bacino: [0, -14 + 12 * Math.sin(t * 0.5), 2.5 * Math.sin(t * 0.7)], ruota: [6 * d, 0, 0], bocca: [-5 * d + 3 * r, 0, 4 * r], ...braccia((k, i) => [[9, 15, 17][i] * Math.sin(t * 1.5 + k * 1.9 - i * 0.8), 0, [7, 5, 4][i] * Math.sin(t * 1.1 + k * 2.7)]) } };
    }
    const giro = (f) => (f - Math.round(f)) * 360 / B;
    function corri(c) { const g = Math.sin(c * 2 * Math.PI / B * 3); return { suolo: SUOLO, alza: [0, 0.010 * Math.abs(Math.sin(c * Math.PI)), 0], r: { bacino: [0, -6, 5 + 3 * g], ruota: [giro(c), 0, 0], bocca: [8 * g, 0, 0], ...braccia((k, i) => [[-20, -26, -20][i], 0, 0]) } }; }
    function colpo(u) { // gira a vuoto indietreggiando, resta, balza e si abbatte a 0,37 con le braccia che afferrano; poi rotola indietro
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.325, 1.08], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.62, 0.92], [0.90, 0], [1, 0]]), q = c([[0, 0], [0.24, -0.75], [0.325, -0.8], [0.37, -0.1], [0.45, 0.7], [0.62, 1], [1, 1]]), tr = Math.sin(u * 90) * v;
      return { suolo: SUOLO, alza: [0, 0.10 * a * a + 0.015 * Math.abs(tr), -0.16 * a + 0.24 * v], r: { bacino: [0, -14 * (1 - Math.min(1, a + v)) - 4, -5 * a + 1.5 * tr], ruota: [90 * q - 90 * dolce((u - 0.66) / 0.3), 0, 0], bocca: [-30 * a + 26 * v, 0, 6 * tr], ...braccia((k, i) => [[-12 * a + 10 * v, -18 * a + 20 * v + 6 * tr, -16 * a + 26 * v][i], 0, 0]) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, 0.01 * w, -0.06 * w]); r.bacino = piu(r.bacino, [0, -14 * w, -13 * w]); r.ruota = piu(r.ruota, [-17 * w, 0, 0]); r.bocca = piu(r.bocca, [0, 16 * w, 12 * w]); for (let k = 0; k < B; k++) for (let i = 0; i < 3; i++) r['b' + k + i] = piu(r['b' + k + i], [[14, 26, 30][i] * w, 0, 0]); return b; }
    function caduta(t) { // come una moneta: gira su sé stessa, si corica e frulla sempre più svelta finché sta ferma
      const c = c_(t), g = c([[0, 0], [140, -0.05], [560, 0.80], [700, 0.72], [830, 0.95], [920, 0.90], [1010, 1], [1070, 0.98], [1130, 1]]), y = dolce(t / 1100), z = dolce((t - 420) / 700);
      return { suolo: { ...SUOLO, y: -0.465 }, alza: [0.10 * g, 0.02 - 0.330 * g, 0], r: { bacino: [0, -14 + 130 * y, -88 * g], ruota: [40 * y, 0, 0], bocca: [0, 0, 5 * z], ...braccia((k, i) => [[10, 26, 34][i] * z * (k % 3 === 1 ? -0.5 : 1), 0, [9, 8, 3][i] * z]) } };
    }
    return { cosa: { corpo: 'ghel', base: 'ghel', pelle: { file: 'ghel' }, pezzi: [] }, alto: 1.75, petto: 'bacino', fa: fabbrica({ arti: {}, attesa, corri, colpo, urto, caduta, falcata: 0.48 }) };
  })();

  /* ---------- Isaule: trampoliere di ossa. Apre le ali, scuote le campanelle nel petto e scocca il collo in avanti ---------- */
  const isaule = (() => {
    const arti = { zD: ['ancaD', 'garrettoD', 'piedeD'], zS: ['ancaS', 'garrettoS', 'piedeS'] }, s_ = (k) => (k[1] === 'D' ? -1 : 1);
    const piede = (k, d, punta = 0) => ({ m: piu([s_(k) * 0.075, -0.470, 0], d), polo: [s_(k) * 0.15, 0, -1], punta: [punta, 0, 0], loc: 0 });
    const ali = (x, y = x) => ({ alaD: [8 * x, 0, -58 * x], alaS: [8 * y, 0, 58 * y], ulnaD: [0, -62 * x, -12 * x], ulnaS: [0, 62 * y, 12 * y], manoD: [0, 88 * x, 0], manoS: [0, -88 * y, 0] }), collo = (a, b, c, d, y = 0) => ({ collo0: [a, y * 0.2, 0], collo1: [b, y * 0.3, 0], collo2: [c, y * 0.3, 0], collo3: [d, y * 0.2, 0] });
    const campane = (f) => Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((i) => ['camp' + i, [f(i), 0, f(i + 9) * 0.8]]));
    function attesa(ms, seme) { // fermo come un airone, poi la testa scatta; le campanelle tremano appena
      const t = ms / 1000 + seme * 3.3, r = Math.sin(t * 1.1), g = Math.sign(Math.sin(t * 0.47)) * Math.min(1, Math.abs(Math.sin(t * 0.47)) * 7), i = Math.sign(Math.sin(t * 0.31 + 1)) * Math.min(1, Math.abs(Math.sin(t * 0.31 + 1)) * 8), su = Math.max(0, Math.sin(t * 0.4)) ** 10;
      return { alza: [0.006 * Math.sin(t * 0.7), 0.006 * r, 0], r: { bacino: [1.5 * r, 0, 1.5 * Math.sin(t * 0.7)], petto: [-2 * r, 0, 0], ...collo(3 * r, -3 * r + 5 * i, 4 * i, -6 * i, 26 * g), testa: [4 * i, 16 * g, 11 * i], becco: [2 + 9 * su * Math.abs(Math.sin(t * 9)), 0, 0], ...ali(0.05 + 0.03 * r + 0.10 * su), coda: [4 * r, 0, 0], ...campane((k) => 5 * Math.sin(t * 2.4 + k * 1.3)) }, arti: { zD: piede('zD', [0, 0.10 * su, 0.03 * su], 40 * su), zS: piede('zS', [0, 0, 0]) } };
    }
    function corri(c, passo) { // passi lunghi, il ginocchio sale; la testa resta ferma nell'aria e poi scatta avanti
      const f = ((c % 1) + 1) % 1, L = Math.min(0.40, passo * 0.5), g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI), q = ((f * 2) % 1), sp = (q < 0.7 ? q / 0.7 : 1 - dolce((q - 0.7) / 0.3)) - 0.5, z = (k, d) => { const w = zampa(f + d, L, 0.17, 0.56); return piede(k, [0, w[0], w[1]], 260 * w[0]); };
      return { alza: [0.010 * g, 0.012 * h, 0], r: { bacino: [7 + 2 * h, 4 * g, 3 * g], petto: [2, -3 * g, 0], ...collo(-9 * sp, -14 * sp, 14 * sp, 10 * sp), testa: [-7 - 4 * sp, 0, 0], becco: [4, 0, 0], ...ali(0.22 + 0.08 * h), coda: [-6 * h, 5 * g, 0], ...campane((k) => 17 * Math.sin(f * 4 * Math.PI - 0.9 + k * 0.7)) }, arti: { zD: z('zD', 0), zS: z('zS', 0.5) } };
    }
    function colpo(u) { // ali aperte e collo raccolto; fermo; a 0,37 il becco scocca e il petto suona a martello
      const c = c_(u), a = c([[0, 0], [0.23, 1], [0.325, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.62, 0.9], [0.88, 0], [1, 0]]), w = c([[0, 0], [0.24, 1], [0.34, 1.05], [0.40, 0.55], [0.62, 0.75], [0.92, 0], [1, 0]]), su = c([[0, 0], [0.10, 0.4], [0.30, 0.5], [0.37, 1.2], [0.60, 0.9], [0.95, 0], [1, 0]]);
      return { alza: [0, 0.02 * a - 0.03 * v, -0.06 * a + 0.05 * v], r: { bacino: [-13 * a + 14 * v, 0, 0], petto: [-9 * a + 6 * v, 0, 0], ...collo(-22 * a + 26 * v, 24 * a + 24 * v, 30 * a - 10 * v, -16 * a - 24 * v), testa: [-14 * a - 16 * v, 0, 5 * Math.sin(u * 95) * v], becco: [4 * a + 30 * v, 0, 0], ...ali(w), coda: [18 * a - 14 * v, 0, 0], ...campane((k) => 46 * su * Math.sin(u * 105 + k * 2.1)) }, arti: { zD: piede('zD', [-0.01 * v, 0, 0.09 * v]), zS: piede('zS', [0.01 * v, 0, -0.06 * v]) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.06 * w]); r.bacino = piu(r.bacino, [-14 * w, 8 * w, 6 * w]); r.collo0 = piu(r.collo0, [-14 * w, 0, 8 * w]); r.collo1 = piu(r.collo1, [16 * w, 0, 8 * w]); r.collo2 = piu(r.collo2, [12 * w, 0, 0]); r.testa = piu(r.testa, [-22 * w, 14 * w, 16 * w]); r.becco = piu(r.becco, [28 * w, 0, 0]); Object.assign(r, ali(0.05 + 0.6 * w, 0.05 + 0.35 * w)); for (let i = 0; i < 7; i++) r['camp' + i] = piu(r['camp' + i], [30 * w * Math.sin(ora / 30 + i * 2), 0, 0]); return b; }
    function caduta(t) { // un ginocchio cede, sbatte un'ala per tenersi, si corica di lato; il collo cade per ultimo, a frusta
      const c = c_(t), a = c([[0, 0], [130, 1], [430, 0.5], [900, 0]]), g = c([[0, 0], [120, 0], [600, 1], [660, 0.94], [740, 1]]), k = c([[0, 0], [430, 0], [900, 1], [960, 0.90], [1050, 1]]), x = dolce((t - 150) / 500), ca = c([[0, 0], [120, 0.6], [600, 1], [1300, 0], [1500, 0]]);
      const gamba = (n) => { const s = s_(n), A = [s * 0.075, -0.470, 0], C_ = n === 'zS' ? [0.085, -0.20, 0.17] : [-0.03, -0.30, 0.02]; return { m: unisci(A, C_, x), polo: [s * 0.15, 0, -1], punta: [70 * x, 0, 0], loc: x }; };
      return { alza: [-0.05 * g, -0.385 * g, 0], r: { bacino: [-8 * a, 0, -80 * g], petto: [-6 * a, 0, -3 * g], ...collo(-16 * a + 10 * k, 12 * a + 16 * k, 10 * a + 6 * k, -14 * k), collo0: [-16 * a + 10 * k, 0, 14 * (1 - k) * g - 4 * k], testa: [-20 * a - 8 * k, 10 * k, -8 * k], becco: [24 * a + 15 * k, 0, 0], ...ali(0.75 * a + 0.42 * g, 0.9 * a + 0.10 * g), coda: [10 * g, 0, 0], ...campane((i) => 44 * ca * Math.sin(t / 34 + i * 2.1) + 14 * g * (i % 2 ? 1 : -1)) }, arti: { zD: gamba('zD'), zS: gamba('zS') } };
    }
    return { cosa: { corpo: 'isaule', base: 'isaule', pelle: { file: 'isaule' }, pezzi: [] }, alto: 2.15, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 1.15 }) };
  })();

  /* ---------- Kordath: cammina sui pugni. Si alza sulle zampe di dietro, butta indietro la testa e la cala come un battaglio ---------- */
  const kordath = (() => {
    const arti = { bD: ['spallaD', 'gomitoD', 'pugnoD'], bS: ['spallaS', 'gomitoS', 'pugnoS'], zD: ['ancaD', 'ginocchioD', 'piedeD'], zS: ['ancaS', 'ginocchioS', 'piedeS'] }, s_ = (k) => (k[1] === 'D' ? -1 : 1);
    const M = { bD: [-0.300, -0.410, 0.130], bS: [0.300, -0.410, 0.130], zD: [-0.150, -0.455, -0.215], zS: [0.150, -0.455, -0.215] }, arto = (k, [x, y, z] = [0, 0, 0], punta = 0, loc = 0) => ({ m: piu(M[k], [s_(k) * x, y, z]), polo: k[0] === 'b' ? [s_(k) * 1, 0.1, -0.7] : [s_(k) * 0.5, 0, 1], punta: [punta, 0, 0], loc });
    const lingua = (t, f, x = 0, z = 0) => ({ lingua0: [x + f * Math.sin(t), 0, z], lingua1: [x + f * 1.3 * Math.sin(t - 0.6), 0, z + f * 0.6 * Math.sin(t * 0.7)], lingua2: [x + f * 1.7 * Math.sin(t - 1.2), 0, z + f * Math.sin(t * 0.7 - 0.6)], lingua3: [x + f * 2.2 * Math.sin(t - 1.9), 0, z + f * 1.2 * Math.sin(t * 0.7 - 1.2)] });
    function attesa(ms, seme) { // la testa dondola lenta come un pendolo, la lingua assaggia l'aria
      const t = ms / 1000 + seme * 1.9, r = Math.sin(t * 1.2), o = Math.sin(t * 0.95);
      return { alza: [0.012 * o, 0.006 * r, 0], r: { bacino: [1.2 * r, 0, 1.2 * o], petto: [-2 * r, 2.5 * o, 1.5 * o], collo: [3 + 2 * r, 6 * o, 7 * Math.sin(t * 0.95 - 0.5)], testa: [4 * Math.sin(t * 1.2 - 0.6), 4 * o, 13 * Math.sin(t * 0.95 - 0.9)], coda: [0, 12 * Math.sin(t * 1.6), 0], ...lingua(t * 1.7, 6) }, arti: { bD: arto('bD'), bS: arto('bS', [0, 0, -0.04]), zD: arto('zD'), zS: arto('zS', [0, 0, 0.03]) } };
    }
    function corri(c, passo) { // galoppo da scimmione: un pugno, l'altro, e dietro le zampe insieme; la testa sbatte in ritardo
      const f = ((c % 1) + 1) % 1, L = Math.min(0.44, passo * 0.5), g = Math.sin(f * 2 * Math.PI), q = Math.cos(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI), d = Math.sin(f * 2 * Math.PI - 1.1), z = (k, u) => { const w = zampa(f + u, L, k[0] === 'b' ? 0.15 : 0.10, 0.56); return arto(k, [0, w[0], w[1]], w[0] > 0.01 ? (k[0] === 'b' ? 34 : 30) * w[0] / 0.12 : 0); };
      return { alza: [0.018 * g, 0.012 * h, 0], r: { bacino: [4 * q, 5 * g, 3 * g], petto: [-5 * q, -9 * g, -4 * g], collo: [5 + 6 * Math.cos(f * 4 * Math.PI - 0.8), 5 * d, 9 * d], testa: [9 * Math.cos(f * 4 * Math.PI - 1.4), 0, 17 * d], coda: [-14, 12 * g, 0], ...lingua(f * 4 * Math.PI, 9, 4) }, arti: { bD: z('bD', 0), bS: z('bS', 0.5), zS: z('zS', 0.08), zD: z('zD', 0.58) } };
    }
    function colpo(u) { // in piedi, braccia larghe, testa all'indietro; fermo; a 0,37 la testa batte e i pugni toccano terra insieme; poi vibra
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.325, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.60, 0.95], [0.86, 0], [1, 0]]), o = Math.sin(u * 130) * c([[0, 0], [0.365, 0], [0.375, 1], [0.62, 0.15], [0.7, 0], [1, 0]]);
      return { alza: [0, 0.055 * a - 0.03 * v, -0.10 * a + 0.09 * v], r: { bacino: [-20 * a + 8 * v, 0, 0], petto: [-22 * a + 13 * v, 0, 0.8 * o], collo: [3 - 42 * a + 30 * v, 0, 0], testa: [-34 * a - 16 * v, 0, 5 * o], coda: [20 * a, 0, 0], ...lingua(u * 40, 9 * (a + v), -14 * a + 12 * v) }, arti: { bD: arto('bD', [0.09 * a + 0.03 * v, 0.44 * a, 0.02 * a + 0.12 * v], -30 * a), bS: arto('bS', [0.09 * a + 0.03 * v, 0.44 * a, -0.04 + 0.06 * a + 0.16 * v], -30 * a), zD: arto('zD', [0.02 * a, 0, 0]), zS: arto('zS', [0.02 * a, 0, 0.03]) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.05 * w]); r.petto = piu(r.petto, [-9 * w, 10 * w, 4 * w]); r.collo = piu(r.collo, [-12 * w, 14 * w, 9 * w]); r.testa = piu(r.testa, [-12 * w, 0, 24 * w]); Object.assign(r, lingua(ora / 60, 14 * w, -8 * w)); b.arti.bD.m = piu(b.arti.bD.m, [-0.02 * w, 0.07 * w, -0.05 * w]); return b; }
    function caduta(t) { // prova ad alzarsi, le braccia si aprono, la campana batte a terra, poi la testa: due rintocchi
      const c = c_(t), a = c([[0, 0], [170, 1], [430, 0.35], [800, 0]]), g = c([[0, 0], [180, -0.06], [580, 1], [640, 0.93], [720, 1]]), k = c([[0, 0], [500, 0.1], [860, 1], [930, 0.82], [1030, 1], [1080, 0.95], [1140, 1]]), x = Math.max(0, g);
      return { alza: [0, -0.225 * g, 0.03 * x], r: { bacino: [-12 * a + 2 * x, 0, 4 * x], petto: [-16 * a + 3 * x, 0, 2 * x], collo: [3 - 26 * a + 17 * k, 5 * k, 5 * k], testa: [-20 * a + 5 * k, 0, 17 * k], coda: [8 * x, 20 * x, 0], ...lingua(0, 0, 9 * a - 4 * k, 7 * k) }, arti: { bD: { ...arto('bD', [0.12 * x, 0.14 * a - 0.02 * x, 0.10 * x], 20 * x), polo: [-1, 0.1 + 0.5 * x, -0.7] }, bS: { ...arto('bS', [0.10 * x, 0.10 * a - 0.02 * x, -0.04 + 0.03 * x], 20 * x), polo: [1, 0.1 + 0.5 * x, -0.7] }, zD: { ...arto('zD', [0.08 * x, 0, -0.02 * x]), polo: [-0.5 - x, 0, 1] }, zS: { ...arto('zS', [0.09 * x, 0, 0.03 + 0.03 * x]), polo: [0.5 + x, 0, 1] } } };
    }
    return { cosa: { corpo: 'kordath', base: 'kordath', pelle: { file: 'kordath' }, pezzi: [] }, alto: 2.35, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 1.15 }) };
  })();

  /* ---------- Dolgrim: il carrello pende da due tendini e strascica sulle ruote. Lo tira su, impenna e lo sbatte addosso ---------- */
  const dolgrim = (() => {
    const arti = { ad: ['spallaD', 'gomitoD', 'zampaD'], as: ['spallaS', 'gomitoS', 'zampaS'], pd: ['ancaD', 'ginocchioD', 'piedeD'], ps: ['ancaS', 'ginocchioS', 'piedeS'] }, s_ = (k) => (k[1] === 'd' ? -1 : 1);
    const M = { ad: [-0.195, -0.445, 0.060], as: [0.195, -0.445, 0.060], pd: [-0.180, -0.445, -0.260], ps: [0.180, -0.445, -0.260] }, zampe = (f, altro = {}) => Object.fromEntries(Object.keys(arti).map((k) => [k, { m: piu(M[k], f(k)), polo: [s_(k) * 0.35, 0, k[0] === 'a' ? -1 : 1], punta: [0, 0, 0], loc: 0, ...altro }]));
    const ruote = (g) => ({ ruota0: [g, 0, 0], ruota1: [g, 0, 0] }), orecchie = (a, b) => ({ orecchioD: [a, 0, 0], orecchioS: [b, 0, 0] });
    function attesa(ms, seme) { // sbuffa: il coperchio di denti batte sul carrello, che va avanti e indietro di un palmo
      const t = ms / 1000 + seme * 2.1, r = Math.sin(t * 1.4), m = Math.max(0, Math.sin(t * 0.6)) ** 10, b = Math.abs(Math.sin(t * 8)) * m, v = Math.sin(t * 0.8);
      return { alza: [0.006 * Math.sin(t * 0.7), 0.006 * r, 0], r: { bacino: [0.8 * r, 1.5 * v, 0], petto: [-1.4 * r, 2 * v, 1.2 * v], testa: [13 + 2 * r - 16 * b, 4 * v, 2 * v], carro: [1.5 * r, 5 * v, 0], ...ruote(26 * v), ...orecchie(14 * Math.max(0, Math.sin(t * 2.3)) ** 9, 16 * Math.max(0, Math.sin(t * 1.9 + 1)) ** 9), coda: [0, 0, 24 * Math.sin(t * 1.7)] }, s: { carro: [0, 0, 0.012 * v] }, arti: zampe(() => [0, 0, 0]) };
    }
    function corri(c, passo) { // carica pesante: diagonali, il carrello rimbalza sulle pietre e le ruote girano davvero
      const f = ((c % 1) + 1) % 1, S = Math.min(0.34, passo * 0.5), h = Math.cos(f * 4 * Math.PI), g = Math.sin(f * 2 * Math.PI), F = { ad: f, ps: f + 0.05, as: f + 0.5, pd: f + 0.55 }, a = zampe((k) => { const z = zampa(F[k], S, 0.085); return [0, z[0], z[1]]; });
      for (const k in a) a[k].punta = [a[k].m[1] > -0.435 ? 24 : 0, 0, 0];
      return { alza: [0.012 * g, 0.010 + 0.012 * h, 0], r: { bacino: [2.5 * h, 0, 3 * g], petto: [-3 * h, 3 * g, -4 * g], testa: [7 + 6 * Math.cos(f * 4 * Math.PI - 0.8), -3 * g, 0], carro: [-3 + 2.5 * Math.cos(f * 4 * Math.PI - 1.3), 4 * g, 4 * Math.sin(f * 4 * Math.PI)], ...ruote(f * 720), ...orecchie(-20 + 9 * h, -20 + 9 * h), coda: [44 + 9 * h, 0, 9 * g] }, arti: a };
    }
    function colpo(u) { // il coperchio si spalanca, impenna col carrello in alto, resta; a 0,37 lo cala e la mascella ci si chiude sopra; due morsi, poi arretra
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.325, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.62, 0.9], [0.86, 0], [1, 0]]), b = c([[0, 0], [0.37, 0], [0.43, 1], [0.49, 0], [0.55, 0.8], [0.61, 0], [1, 0]]), o = Math.sin(u * 120) * c([[0, 0], [0.365, 0], [0.375, 1], [0.60, 0.1], [0.68, 0], [1, 0]]);
      return { alza: [0, 0.09 * a - 0.015 * v, -0.13 * a + 0.20 * v], r: { bacino: [-21 * a + 4 * v, 0, 0], petto: [-9 * a + 3 * v, 0, 0.8 * o], testa: [-40 * a + 17 * v - 24 * b, 0, 0], carro: [-20 * a - 6 * v, 0, 2.5 * o], ...ruote(-160 * a + 200 * v), ...orecchie(-34 * a, -34 * a), coda: [55 * a, 0, 0] }, arti: zampe((k) => (k[0] === 'a' ? [s_(k) * 0.02 * a, 0.22 * a, 0.05 * a + 0.17 * v] : [0, 0, 0.09 * v])) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.015 * w, -0.06 * w]); r.petto = piu(r.petto, [-4 * w, 8 * w, 4 * w]); r.testa = piu(r.testa, [-24 * w, 9 * w, 10 * w]); r.carro = piu(r.carro, [-7 * w, -10 * w, 6 * w]); Object.assign(r, orecchie(-34 * w, -30 * w)); r.coda = piu(r.coda, [40 * w, 0, 0]); return b; }
    function caduta(t) { // le zampe davanti cedono, il carrello fa perno e lui ci si rovescia di fianco; le ruote girano ancora
      const c = c_(t), a = c([[0, 0], [130, 1], [400, 0.2], [800, 0]]), g = c([[0, 0], [130, 0], [420, 1]]), l = c([[0, 0], [420, 0], [860, 1], [930, 0.94], [1010, 1]]), x = dolce((t - 420) / 440), s = c([[0, 0], [950, 0], [1040, 1], [1160, 0]]);
      return { alza: [0.07 * l, 0.02 * a - 0.09 * g - 0.100 * l, 0.02 * g], r: { bacino: [-6 * a + 9 * g * (1 - l), 0, -78 * l], petto: [-5 * a + 3 * g * (1 - l), 5 * l, -3 * l], testa: [-20 * a - 10 * l, 8 * l, 6 * l], carro: [-12 * g * (1 - l) - 2 * l, 9 * l, 14 * l], ...ruote(60 + 420 * dolce(t / 2200)), ...orecchie(-20 * a + 24 * l, -20 * a + 12 * l), coda: [30 * a, 0, 30 * l] }, s: { carro: [0, 0.185 * g * (1 - l) + 0.05 * l, 0.02 * g * (1 - l)] }, arti: zampe((k) => (k[0] === 'a' ? [0, 0.05 * g * (1 - x) + 0.03 * x, -0.13 * g * (1 - x) + (0.06 + 0.05 * s) * x] : [0, 0.02 * x, -(0.04 + 0.05 * s) * x]), { loc: x }) };
    }
    return { cosa: { corpo: 'dolgrim', base: 'dolgrim', pelle: { file: 'dolgrim' }, pezzi: [] }, alto: 1.75, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.72 }) };
  })();

  /* ---------- Vesk: le costole sono due ante di denti. Le spalanca sulla brace, si butta addosso e le richiude ---------- */
  const vesk = (() => {
    const arti = { zD: ['ancaD', 'garrettoD', 'piedeD'], zS: ['ancaS', 'garrettoS', 'piedeS'] }, s_ = (k) => (k[1] === 'D' ? -1 : 1);
    const piede = (k, d = [0, 0, 0], punta = 0, loc = 0) => ({ m: piu([s_(k) * 0.115, -0.465, -0.045], d), polo: [s_(k) * 0.2, 0, -1], punta: [punta, 0, 0], loc });
    const coste = (a, b = a) => ({ costeD: [0, -a, 0], costeS: [0, b, 0] }); // gradi di apertura
    const braccia = (x, apre, piega_, d = 0) => ({ spallaD: [x + d, 0, -apre], spallaS: [x - d, 0, apre], gomitoD: [piega_, 0, 0], gomitoS: [piega_, 0, 0] });
    function attesa(ms, seme) { // respira con le costole; la brace pulsa in ritardo; ogni tanto un tremito
      const t = ms / 1000 + seme * 2.9, r = Math.sin(t * 1.5), q = Math.max(0, Math.sin(t * 0.5)) ** 12 * Math.sin(t * 34), o = Math.sin(t * 0.7);
      return { alza: [0.012 * o, 0.007 * r, 0], r: { bacino: [2 * r, 0, 2 * o], petto: [-2.5 * r, 5 * o, 0], collo: [4 * r, 6 * o, 0], testa: [5 * r + 4 * q, 9 * Math.sin(t * 0.45), 12 * Math.sin(t * 0.6)], mandibola: [9 + 5 * r, 0, 0], ...coste(13 + 7 * r + 3 * q, 13 + 7 * Math.sin(t * 1.5 - 0.3) + 3 * q), lume: [6 * Math.sin(t * 2.6), 40 * Math.sin(t * 0.9), 5 * Math.sin(t * 2.1)], ...braccia(-4 + 3 * r, 5 + 2 * r, 5 * Math.sin(t * 1.1), 5 * o), coda: [0, 13 * Math.sin(t * 1.2), 0] }, arti: { zD: piede('zD', [0, 0, 0.05]), zS: piede('zS', [0, 0, -0.03]) } };
    }
    function corri(c, passo) { // corre piegato, le braccia lo seguono molli, le costole sbattono a ogni passo
      const f = ((c % 1) + 1) % 1, L = Math.min(0.42, passo * 0.5), g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI), k_ = Math.cos(f * 4 * Math.PI - 1), z = (k, d) => { const w = zampa(f + d, L, 0.15, 0.5); return piede(k, [s_(k) * -0.03, w[0], w[1]], 230 * w[0]); };
      return { alza: [0.012 * g, 0.016 * h, 0], r: { bacino: [15 + 3 * h, 7 * g, 3 * g], petto: [8 - 3 * h, -12 * g, 0], collo: [-9, 4 * g, 0], testa: [-9 + 5 * k_, 0, 8 * g], mandibola: [17, 0, 0], ...coste(20 + 12 * k_), lume: [-9 * k_, 0, 7 * g], ...braccia(16, 8, -10 + 8 * k_, 30 * g), coda: [14 + 8 * h, 14 * g, 0] }, arti: { zD: z('zD', 0), zS: z('zS', 0.5) } };
    }
    function colpo(u) { // si inarca, le ante si aprono fino in fondo; fermo; a 0,37 balza e il petto si chiude come una tagliola; strappa due volte
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.33, 1.06], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.64, 0.92], [0.88, 0], [1, 0]]), ap = c([[0, 13], [0.22, 66], [0.345, 74], [0.375, -5], [0.45, 9], [0.50, -5], [0.57, 8], [0.62, -4], [0.76, 30], [1, 13]]), st = Math.sin((u - 0.37) * 50) * v;
      return { alza: [0, 0.015 * a - 0.03 * v, -0.09 * a + 0.24 * v], r: { bacino: [-15 * a + 19 * v, 0, 3 * st], petto: [-13 * a + 7 * v, 6 * st, 0], collo: [-22 * a + 10 * v, 0, 0], testa: [-22 * a + 14 * v, 0, 9 * st], mandibola: [9 + 27 * a + 10 * v, 0, 0], ...coste(ap), lume: [0, 90 * a, 0], ...braccia(18 * a - 52 * v, 40 * a + 6 * v, -22 * a - 26 * v), coda: [-14 * a + 24 * v, 0, 0] }, arti: { zD: piede('zD', [0, 0, 0.05 + 0.20 * v]), zS: piede('zS', [0, 0, -0.03 - 0.05 * v], 26 * v) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.06 * w]); r.bacino = piu(r.bacino, [-9 * w, 6 * w, 0]); r.petto = piu(r.petto, [-10 * w, 14 * w, 6 * w]); r.testa = piu(r.testa, [-18 * w, 18 * w, 16 * w]); r.mandibola = piu(r.mandibola, [22 * w, 0, 0]); Object.assign(r, coste(13 - 14 * w, 13 + 20 * w), braccia(-4 - 24 * w, 5 + 22 * w, -16 * w)); return b; }
    function caduta(t) { // le ginocchia cedono, cade all'indietro e le ante si aprono verso l'alto, a scatti, sulla brace
      const c = c_(t), a = c([[0, 0], [130, 1], [430, 0.4], [900, 0]]), k = c([[0, 0], [100, 0], [400, 1]]), g = c([[0, 0], [250, 0.06], [720, 1], [790, 0.94], [870, 1]]), x = dolce((t - 180) / 520), ap = c([[0, 13], [160, 2], [700, 20], [780, 52], [900, 44], [1080, 66], [1160, 61], [1260, 64]]), e = c([[0, 0], [560, 0], [900, 1], [980, 0.9], [1060, 1]]);
      const z = (n) => { const s = s_(n); return { m: unisci([s * 0.115, -0.465, n === 'zD' ? 0.005 : -0.075], [s * 0.165, -0.360, 0.150 + (n === 'zS' ? 0.05 : 0)], x), polo: [s * (0.2 + 0.5 * x), 0, -1], punta: [-30 * x, 0, 0], loc: x }; };
      return { alza: [0, -0.10 * k - 0.170 * g, -0.03 * k + 0.09 * g], r: { bacino: [8 * a * (1 - g) - 80 * g, 0, 4 * g], petto: [-9 * a - 4 * g, 0, 0], collo: [-10 * a - 44 * e, 0, 0], testa: [-16 * a - 34 * e, 0, 26 * e], mandibola: [9 + 22 * a + 16 * e, 0, 0], ...coste(ap, ap * 0.92), lume: [0, 60 * g, 0], ...braccia(-14 * a + 16 * e, 24 * a + 62 * e, -14 * a + 34 * e), coda: [-10 * a + 84 * g, 26 * g, 0] }, arti: { zD: z('zD'), zS: z('zS') } };
    }
    return { cosa: { corpo: 'vesk', base: 'vesk', pelle: { file: 'vesk' }, pezzi: [] }, alto: 1.75, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 1.05 }) };
  })();

  /* ---------- Tilmar: falena. Resta sospesa, porta l'addome di cristallo sotto di sé e lo punta: il lampo parte da lì ---------- */
  const tilmar = (() => {
    const LATI = [['D', -1], ['S', 1]], SUOLO = { y: -0.468, ossa: /^(ala|vela|baffo)/ };
    /* f = quanto è avanti il battito (giri), forza in gradi, su = ali tenute alte */
    const ali = (f, forza, su = 0, avanti = 0) => { const r = {}, w = f * 2 * Math.PI; for (const [l, s] of LATI) { r['ala0' + l] = [0, -s * avanti, s * (su + forza * Math.sin(w))]; r['ala1' + l] = [0, 0, s * (su * 0.3 + forza * 0.62 * Math.sin(w - 1.1))]; r['vela' + l] = [0, s * avanti * 0.4, s * (su * 0.6 + forza * 0.85 * Math.sin(w - 0.5))]; } return r; };
    const zampe = (x, t = 0, m = 0) => { const r = {}; for (const [l, s] of LATI) for (let i = 0; i < 3; i++) { r['z' + i + l] = [m * Math.sin(t + i * 1.7 + s), 0, -s * x]; r['t' + i + l] = [m * 1.4 * Math.sin(t + i * 1.7 + s - 0.7), 0, -s * x * 1.5]; } return r; }, baffi = (a, b) => ({ baffo0D: [a, 0, 0], baffo1D: [a * 1.3, 0, 0], baffo0S: [b, 0, 0], baffo1S: [b * 1.3, 0, 0] });
    function attesa(ms, seme) { // sospesa: a ogni battito il corpo risale; le antenne tastano, l'addome dondola in ritardo
      const t = ms / 1000 + seme * 2.7, w = t * 1.7, b = Math.sin(w * 2 * Math.PI);
      return { alza: [0.022 * Math.sin(t * 0.9), 0.055 - 0.022 * b + 0.018 * Math.sin(t * 1.3), 0.012 * Math.sin(t * 0.7)], r: { bacino: [-12 + 3 * Math.sin(t * 1.1), 4 * Math.sin(t * 0.6), 4 * Math.sin(t * 0.9)], testa: [8 - 3 * Math.sin(t * 1.1), 9 * Math.sin(t * 0.8), 0], addome0: [-7 + 5 * Math.sin(w * 2 * Math.PI - 1), 5 * Math.sin(t), 0], addome1: [-9 + 5 * Math.sin(w * 2 * Math.PI - 1.7), 6 * Math.sin(t - 0.5), 0], ...ali(w, 34, 9), ...zampe(4, t * 3, 6), ...baffi(8 * Math.sin(t * 2.2), 8 * Math.sin(t * 1.8 + 1)) } };
    }
    function corri(c) { // vola basso e storto, come fanno le falene: due battiti per falcata
      const f = c * 2, b = Math.sin(f * 2 * Math.PI), g = Math.sin(c * 2 * Math.PI);
      return { alza: [0.055 * g, 0.075 - 0.035 * b, 0], r: { bacino: [11 + 4 * b, 8 * g, -13 * g], testa: [-9 - 3 * b, 0, 7 * g], addome0: [-5 + 6 * b, 0, 0], addome1: [-5 + 7 * Math.sin(f * 2 * Math.PI - 0.8), 0, 0], ...ali(f, 45, 6, 6), ...zampe(14, f * 6, 3), ...baffi(-14, -14) } };
    }
    function colpo(u) { // si alza con le ali tutte aperte (si vedono gli occhi disegnati), piega l'addome in avanti; fermo; a 0,37 le ali sbattono e il cristallo scatta verso il bersaglio
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.325, 1.06], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.55, 0.85], [0.85, 0], [1, 0]]), p = c([[0, 0], [0.26, 0.9], [0.33, 0.86], [0.37, 1], [0.58, 0.95], [0.88, 0], [1, 0]]), o = Math.sin(u * 110) * c([[0, 0], [0.365, 0], [0.38, 1], [0.60, 0], [1, 0]]);
      const w = ali(0, 0, 44 * a - 26 * v + 5 * o, -16 * a + 26 * v), n = ali(u * 3.4, 26, 6), k = dolce((u - 0.62) / 0.25) + 1 - dolce(u / 0.14); for (const q in w) w[q] = w[q].map((x, i) => x + n[q][i] * Math.min(1, k));
      return { alza: [0, 0.05 + 0.13 * p, -0.09 * a - 0.03 * v], r: { bacino: [-12 - 34 * p + 6 * v, 0, 1.5 * o], testa: [8 + 24 * p, 0, 0], addome0: [-7 - 42 * p - 9 * v, 0, 0], addome1: [-9 - 40 * p - 11 * v + 2 * o, 0, 0], ...w, ...zampe(4 + 24 * p), ...baffi(-26 * a + 20 * v, -26 * a + 20 * v) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0.03 * w, -0.07 * w, -0.10 * w]); r.bacino = piu(r.bacino, [-20 * w, 18 * w, 26 * w]); r.addome0 = piu(r.addome0, [-26 * w, 0, 0]); r.addome1 = piu(r.addome1, [-20 * w, 0, 0]); for (const [l, s] of LATI) { r['ala0' + l] = piu(r['ala0' + l], [0, s * 22 * w, s * 26 * w]); r['ala1' + l] = piu(r['ala1' + l], [0, 0, s * 18 * w]); } Object.assign(r, zampe(4 + 30 * w)); return b; }
    function caduta(t) { // un'ala si blocca, scende a spirale sbattendo l'altra, batte a terra sul dorso; le zampe si chiudono, un ultimo battito
      const c = c_(t), g = c([[0, 0], [120, -0.12], [640, 1], [700, 0.93], [790, 1]]), y = dolce(t / 760), k = c([[0, 0], [640, 0], [980, 1]]), vivo = c([[0, 1], [500, 0.8], [700, 0], [1500, 0]]), f = c([[0, 0], [940, 0], [1010, 1], [1130, 0], [1190, 0.55], [1290, 0], [1500, 0]]), x = Math.max(0, g), r = ali(t / 150, 34 * vivo, 34 * (1 - y) * y * 2 - 9 * k - 17 * f); r.ala0D = [0, 40 * y, -(30 * y * (1 - k) - 4 * k - 12 * f)]; r.ala1D = [0, 0, -(24 * y * (1 - k) - 5 * k)];
      return { suolo: SUOLO, alza: [0.05 * Math.sin(y * 5) * (1 - k), 0.05 * (1 - y) - 0.385 * x + 0.05 * (g < 0 ? -g : 0), 0], r: { bacino: [-12 * (1 - y) - 8 * y, 150 * y, 172 * dolce((t - 200) / 470)], testa: [-16 * k, 0, 10 * k], addome0: [-10 - 12 * k, 0, 0], addome1: [-9 - 14 * k, 10 * k, 0], ...r, ...zampe(4 + 34 * k + 5 * f), ...baffi(20 * k, -14 * k) } };
    }
    return { cosa: { corpo: 'tilmar', base: 'tilmar', pelle: { file: 'tilmar' }, pezzi: [] }, alto: 1.5, petto: 'bacino', fa: fabbrica({ arti: {}, attesa, corri, colpo, urto, caduta, falcata: 1.0 }) };
  })();

  /* ---------- Aurgon: talpa di cristallo. Si solleva, alza una zampa sopra la testa e la cala come un piccone; poi deve strapparla dal pavimento ---------- */
  const aurgon = (() => {
    const arti = { bD: ['spallaD', 'gomitoD', 'manoD'], bS: ['spallaS', 'gomitoS', 'manoS'], zD: ['ancaD', 'ginocchioD', 'piedeD'], zS: ['ancaS', 'ginocchioS', 'piedeS'] }, s_ = (k) => (k[1] === 'D' ? -1 : 1);
    const M = { bD: [-0.345, -0.385, 0.215], bS: [0.345, -0.385, 0.215], zD: [-0.215, -0.455, -0.260], zS: [0.215, -0.455, -0.260] }, arto = (k, [x, y, z] = [0, 0, 0], punta = [0, 0, 0], loc = 0) => ({ m: piu(M[k], [s_(k) * x, y, z]), polo: k[0] === 'b' ? [s_(k) * 1, 0.45, -0.5] : [s_(k) * 0.7, 0, 1], punta: [punta[0], s_(k) * punta[1], s_(k) * punta[2]], loc });
    function attesa(ms, seme) { // cieco: la testa fruga l'aria a scatti piccoli, il muso trema, gli artigli grattano
      const t = ms / 1000 + seme * 2.2, r = Math.sin(t * 1.0), n = Math.sin(t * 0.6) + 0.5 * Math.sin(t * 1.43), f = 0.5 + 0.5 * Math.sin(t * 0.9), q = Math.max(0, Math.sin(t * 0.45)) ** 8, h = Math.sin(t * 7) * q;
      return { alza: [0.010 * Math.sin(t * 0.6), 0.008 * r, 0], r: { bacino: [r, 1.5 * n, 0], petto: [-2 * r, 3 * n, 1.5 * n], testa: [-5 * f, 11 * n, 4 * n], muso: [7 * Math.sin(t * 13) * f, 6 * Math.sin(t * 11) * f, 0], mandibola: [5 + 4 * r, 0, 0], coda: [0, 14 * Math.sin(t * 1.3), 0] }, arti: { bD: arto('bD', [0, 0.02 * q, 0.03 * h], [6 * h, 0, 0]), bS: arto('bS', [0, 0, -0.04]), zD: arto('zD'), zS: arto('zS', [0, 0, 0.03]) } };
    }
    function corri(c, passo) { // si trascina: le zampe davanti remano larghe come nella terra, il ventre struscia, i cristalli dondolano
      const f = ((c % 1) + 1) % 1, L = Math.min(0.40, passo * 0.5), g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI), z = (k, u) => { const w = zampa(f + u, L, k[0] === 'b' ? 0.13 : 0.07, 0.58), l = w[0] / 0.13; return arto(k, [k[0] === 'b' ? 0.05 * l : 0, w[0], w[1] * (k[0] === 'b' ? 1 : 0.9)], k[0] === 'b' ? [22 * l, 0, 26 * l] : [220 * w[0], 0, 0]); };
      return { alza: [0.022 * g, 0.010 * h, 0], r: { bacino: [1.5 * h, 7 * g, 5 * g], petto: [-2 * h, -11 * g, -6 * g], testa: [-4 + 4 * h, 9 * g, 3 * g], muso: [6 * h, 5 * g, 0], mandibola: [9 + 4 * h, 0, 0], coda: [-6, 20 * g, 0] }, arti: { bD: z('bD', 0), bS: z('bS', 0.5), zS: z('zS', 0.07), zD: z('zD', 0.57) } };
    }
    function colpo(u) { // la destra sale sopra la testa, il corpo si torce; fermo; a 0,37 si pianta. Resta infissa: due strappi, poi viene via
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.325, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.72, 0.95], [0.92, 0], [1, 0]]), st = c([[0, 0], [0.47, 0], [0.51, 1], [0.55, 0.1], [0.60, 1], [0.64, 0.1], [0.72, 1], [0.92, 0], [1, 0]]), via = c([[0, 0], [0.70, 0], [0.80, 1], [0.93, 0], [1, 0]]), o = Math.sin(u * 125) * c([[0, 0], [0.365, 0], [0.375, 1], [0.50, 0], [1, 0]]);
      return { alza: [0.02 * a, 0.07 * a - 0.035 * v, -0.10 * a + 0.10 * v - 0.05 * st], r: { bacino: [-14 * a + 5 * v - 3 * st, -6 * a + 5 * v, 0], petto: [-17 * a + 10 * v - 7 * st, -19 * a + 15 * v, -9 * a + 7 * v + o], testa: [-16 * a - 6 * v + 9 * st, 14 * a - 12 * v, 2 * o], muso: [10 * a, 0, 0], mandibola: [5 + 26 * a + 14 * v, 0, 0], coda: [10 * a, 0, 0] },
        arti: { bD: arto('bD', [-0.06 * a - 0.17 * v, 0.66 * a + 0.01 * v + 0.16 * via, 0.02 * a + 0.24 * v], [-62 * a + 26 * v - 30 * via, 0, 0]), bS: arto('bS', [0.05 * v, 0.02 * a, -0.04 - 0.03 * a + 0.05 * v]), zD: arto('zD', [0.02 * a, 0, 0]), zS: arto('zS', [0.02 * a, 0, 0.03]) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.05 * w]); r.petto = piu(r.petto, [-6 * w, 10 * w, 5 * w]); r.testa = piu(r.testa, [-17 * w, 16 * w, 12 * w]); r.mandibola = piu(r.mandibola, [24 * w, 0, 0]); r.muso = piu(r.muso, [-12 * w, 0, 0]); b.arti.bD.m = piu(b.arti.bD.m, [-0.02 * w, 0.09 * w, -0.04 * w]); b.arti.bD.punta = [-22 * w, 0, 0]; return b; }
    function caduta(t) { // si alza cieco, artiglia il vuoto, crolla di pancia; la testa si piega di lato e gli artigli grattano un'ultima volta
      const c = c_(t), a = c([[0, 0], [190, 1], [440, 0.3], [760, 0]]), g = c([[0, 0], [200, -0.05], [600, 1], [665, 0.92], [750, 1]]), k = c([[0, 0], [540, 0.1], [880, 1], [950, 0.88], [1040, 1]]), x = Math.max(0, g), q = c([[0, 0], [1040, 0], [1120, 1], [1260, 0], [1500, 0]]);
      return { alza: [0.03 * x, -0.235 * g, 0.02 * x], r: { bacino: [-10 * a + 1 * x, 0, -13 * x], petto: [-15 * a + 1 * x, 5 * x, -5 * x], testa: [-18 * a + 7 * k, 14 * k, -24 * k], muso: [8 * k, 0, 0], mandibola: [5 + 24 * a + 17 * k, 0, 0], coda: [4 * x, 24 * x, 0] },
        arti: { bD: arto('bD', [0.06 * x, 0.36 * a - 0.045 * x, 0.06 * a + 0.13 * x - 0.05 * q], [-40 * a + 8 * q, -14 * x, 0]), bS: arto('bS', [0.09 * x, 0.20 * a - 0.045 * x, -0.04 + 0.05 * a + 0.02 * x], [-26 * a, 24 * x, 0]), zD: { ...arto('zD', [0.10 * x, 0, -0.05 * x]), polo: [-0.7 - x, 0, 1] }, zS: { ...arto('zS', [0.10 * x, 0, 0.03 - 0.12 * x]), polo: [0.7 + x, 0, 1] } } };
    }
    return { cosa: { corpo: 'aurgon', base: 'aurgon', pelle: { file: 'aurgon' }, pezzi: [] }, alto: 1.8, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.95 }) };
  })();

  /* ---------- Bardel: al posto della testa due mani giunte. Strappa la cera, le spalanca e batte un colpo solo ---------- */
  const bardel = (() => {
    const arti = { zD: ['ancaD', 'garrettoD', 'piedeD'], zS: ['ancaS', 'garrettoS', 'piedeS'] }, s_ = (k) => (k[1] === 'D' ? -1 : 1), LATI = [['D', -1], ['S', 1]];
    const piede = (k, d = [0, 0, 0], punta = 0, loc = 0) => ({ m: piu([s_(k) * 0.135, -0.465, -0.010], d), polo: [s_(k) * 0.35, 0, -1], punta: [punta, 0, 0], loc });
    /* ap = gradi di apertura, av = quanto pendono in avanti, ch = dita chiuse verso il palmo */
    const mani = (ap, av = 0, ch = 0, tw = 0) => { const r = {}; for (const [l, s] of LATI) { r['spalla' + l] = [av * 0.5, 0, -s * ap * 0.62]; r['polso' + l] = [av * 0.5, -s * ap * 0.25, -s * ap * 0.38 + tw]; r['dita' + l] = [0, 0, s * ch]; r['punte' + l] = [0, 0, s * ch * 1.3]; r['pollice' + l] = [-ch * 0.4 + ap * 0.2, 0, -s * ap * 0.35]; } return r; };
    function attesa(ms, seme) { // prega: le mani si premono, si torcono piano, ogni tanto provano ad aprirsi e la cera le ferma
      const t = ms / 1000 + seme * 3.1, r = Math.sin(t * 1.3), q = Math.max(0, Math.sin(t * 0.55)) ** 10, h = Math.sin(t * 26) * q;
      return { alza: [0.012 * Math.sin(t * 0.65), 0.007 * r, 0], r: { bacino: [1.5 * r, 0, 1.5 * Math.sin(t * 0.65)], petto: [4 - 2 * r - 3 * q, 7 * Math.sin(t * 0.5), 0], ...mani(1.2 * q + 0.7 * h, 5 + 3 * r + 4 * Math.sin(t * 0.8), -1 - 2 * q, 3.5 * Math.sin(t * 0.9)) }, arti: { zD: piede('zD', [0, 0, 0.05]), zS: piede('zS', [0, 0, -0.04]) } };
    }
    function corri(c, passo) { // cammina svelto e curvo, le mani lo seguono in ritardo come un peso
      const f = ((c % 1) + 1) % 1, L = Math.min(0.40, passo * 0.5), g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 4 * Math.PI), d = Math.sin(f * 2 * Math.PI - 1), z = (k, u) => { const w = zampa(f + u, L, 0.12, 0.54); return piede(k, [s_(k) * -0.03, w[0], w[1]], 230 * w[0]); };
      return { alza: [0.014 * g, 0.014 * h, 0], r: { bacino: [9 + 2 * h, 7 * g, 3 * g], petto: [9 - 3 * h, -9 * g, -3 * g], ...mani(0, 10 + 8 * Math.cos(f * 4 * Math.PI - 1.1), -1, 5 * d) }, arti: { zD: z('zD', 0), zS: z('zS', 0.5) } };
    }
    function colpo(u) { // la cera cede a scatti, le mani si aprono dietro le spalle; fermo; a 0,37 si schiantano davanti a lui. Poi tremano e si richiudono
      const c = c_(u), a = c([[0, 0], [0.08, 0.10], [0.11, 0.07], [0.24, 1], [0.305, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.305, 0], [0.37, 1], [0.60, 0.92], [0.88, 0], [1, 0]]), o = Math.sin(u * 130) * c([[0, 0], [0.365, 0], [0.375, 1], [0.60, 0], [1, 0]]);
      return { alza: [0, 0.02 * a - 0.05 * v, -0.09 * a + 0.13 * v], r: { bacino: [-10 * a + 14 * v, 0, 0], petto: [4 - 17 * a + 22 * v, 0, 1.2 * o], ...mani(58 * a + 1.5 * Math.abs(o), 5 - 14 * a + 34 * v, 14 * a - 1, 2 * o) }, arti: { zD: piede('zD', [-0.02 * v, 0, 0.05 + 0.13 * v]), zS: piede('zS', [0.02 * v, 0, -0.04 - 0.05 * v], 22 * v) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r, m = mani(13 * w, 5 - 20 * w, -4 * w, 9 * w); b.alza = piu(b.alza, [0, -0.02 * w, -0.06 * w]); r.bacino = piu(r.bacino, [-7 * w, 7 * w, 0]); r.petto = piu(r.petto, [-14 * w, 14 * w, 7 * w]); Object.assign(r, m); return b; }
    function caduta(t) { // le ginocchia cedono, le mani si aprono per fermare la caduta e battono piatte sul pavimento; una si richiude piano
      const c = c_(t), a = c([[0, 0], [130, 1], [430, 0.3], [800, 0]]), k = c([[0, 0], [90, 0], [420, 1]]), g = c([[0, 0], [240, 0.08], [680, 1], [740, 0.94], [820, 1]]), x = dolce((t - 200) / 480), e = dolce((t - 860) / 500);
      const z = (n) => { const s = s_(n); return { m: unisci([s * 0.135, -0.465, n === 'zD' ? 0.04 : -0.05], [s * 0.185, -0.430, (n === 'zS' ? 0.03 : 0)], x), polo: [s * (0.35 + 0.9 * x), 0, -1 + 0.3 * x], punta: [50 * x, 0, 0], loc: x }; }, m = mani(10 * a + 46 * g, 5 - 14 * a - 10 * g, 5 * g);
      m.ditaD = [0, 0, -(5 * g + 20 * e)]; m.punteD = [0, 0, -(6 * g + 40 * e)];
      return { alza: [0, -0.09 * k - 0.145 * g, -0.02 * k - 0.05 * g], r: { bacino: [-7 * a + 86 * g, 0, 3 * g], petto: [-9 * a - 4 * g, 0, 4 * g], ...m }, arti: { zD: z('zD'), zS: z('zS') } };
    }
    return { cosa: { corpo: 'bardel', base: 'bardel', pelle: { file: 'bardel' }, pezzi: [] }, alto: 1.65, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.95 }) };
  })();

  /* ---------- Yune: un gong su tre zampe. Si impenna, batte il disco contro il bersaglio e vibra; il volto urla e non si sente niente ---------- */
  const yune = (() => {
    const arti = { zD: ['ancaD', 'ginocchioD', 'piedeD'], zS: ['ancaS', 'ginocchioS', 'piedeS'], zP: ['ancaP', 'ginocchioP', 'piedeP'] }, M = { zD: [-0.235, -0.445, 0.020], zS: [0.235, -0.445, 0.020], zP: [0, -0.440, -0.315] }, POLO = { zD: [-0.6, 0, 1], zS: [0.6, 0, 1], zP: [0, 0, -1] };
    const zampe = (f, altro = {}) => Object.fromEntries(Object.keys(arti).map((k) => [k, { m: piu(M[k], f(k)), polo: POLO[k], punta: [0, 0, 0], loc: 0, ...altro }]));
    function attesa(ms, seme) { // il disco oscilla come appeso; la bocca si allarga lentissima, poi scatta in un tremito
      const t = ms / 1000 + seme * 2.4, r = Math.sin(t * 1.1), u = Math.max(0, Math.sin(t * 0.5)) ** 4, h = Math.sin(t * 41) * u;
      return { alza: [0.008 * Math.sin(t * 0.7), 0.007 * r, 0], r: { bacino: [r, 2.5 * Math.sin(t * 0.55), 1.2 * Math.sin(t * 0.7)], disco: [-4 - 3 * Math.sin(t * 1.1 - 0.5) + 0.5 * h, 0.6 * h, 5 * Math.sin(t * 0.8)], mandibola: [-3 + 13 * u, 0, 0], gobba: [3 * r, 0, 0] }, arti: zampe(() => [0, 0, 0]) };
    }
    function corri(c, passo) { // tre tempi zoppi: destra, dietro, sinistra; il disco sbatacchia
      const f = ((c % 1) + 1) % 1, S = Math.min(0.36, passo * 0.5), F = { zD: f, zP: f + 1 / 3, zS: f + 2 / 3 }, g = Math.sin(f * 2 * Math.PI), h = Math.cos(f * 6 * Math.PI), a = zampe((k) => { const z = zampa(F[k], S, 0.11, 0.64); return [0, z[0], z[1]]; });
      for (const k in a) a[k].punta = [a[k].m[1] > -0.43 ? 26 : 0, 0, 0];
      return { alza: [0.025 * g, 0.012 * h, 0], r: { bacino: [3 + 3 * Math.cos(f * 2 * Math.PI), 4 * g, 6 * g], disco: [-5 + 5 * Math.cos(f * 6 * Math.PI - 1), 0, -9 * Math.sin(f * 2 * Math.PI - 0.8)], mandibola: [3 + 3 * h, 0, 0], gobba: [4 * h, 0, 0] }, arti: a };
    }
    function colpo(u) { // si siede sulla zampa di dietro e porta il disco al cielo; fermo; a 0,37 lo cala di piatto: la bocca si spalanca e tutto vibra
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.325, 1.06], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.56, 0.75], [0.88, 0], [1, 0]]), k = c([[0, 0], [0.365, 0], [0.375, 1], [0.55, 0.5], [0.85, 0], [1, 0]]), o = Math.sin(u * 190) * k, p = Math.cos(u * 170) * k;
      return { alza: [0, 0.05 * a - 0.03 * v, -0.10 * a + 0.20 * v], r: { bacino: [-24 * a + 15 * v, 0, 1.2 * o], disco: [-4 - 20 * a + 13 * v + 3 * p, 3.5 * o, 0], mandibola: [-3 - 3 * a + 24 * k, 0, 0], gobba: [8 * a - 7 * v + 3 * o, 0, 0] }, arti: zampe((q) => (q === 'zP' ? [0, 0, 0.02 * a] : [0, 0.13 * a, 0.05 * a + 0.15 * v])) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.015 * w, -0.06 * w]); r.bacino = piu(r.bacino, [-8 * w, 8 * w, 4 * w]); r.disco = piu(r.disco, [-11 * w, 3 * w * Math.sin(ora / 9), 9 * w]); r.mandibola = piu(r.mandibola, [15 * w, 0, 0]); return b; }
    function caduta(t) { // le zampe davanti scivolano, va giù all'indietro e il disco rulla sull'orlo finché si ferma; la bocca resta aperta
      const c = c_(t), a = c([[0, 0], [150, 1], [450, 0.2], [800, 0]]), g = c([[0, 0], [150, 0.03], [600, 1], [665, 0.94], [750, 1]]), x = dolce((t - 150) / 480), q = c([[0, 0], [600, 0], [660, 1], [1000, 0.55], [1350, 0], [1500, 0]]), w = t / 52;
      return { alza: [0, -0.205 * g, 0.10 * g], r: { bacino: [5 * a - 74 * g, 0, 3 * g], disco: [-4 + 12 * a - 3 * g + 5 * q * Math.sin(w), 5 * q * Math.cos(w), 8 * x], mandibola: [-3 + 8 * a + 17 * x, 0, 0], gobba: [4 * g, 0, 0] }, arti: zampe((k) => [k === 'zP' ? 0.10 * x : M[k][0] * 0.35 * x, (k === 'zP' ? 0.16 : 0.05) * x, (k === 'zP' ? 0.11 : 0.04) * x], { loc: x }) };
    }
    return { cosa: { corpo: 'yune', base: 'yune', pelle: { file: 'yune' }, pezzi: [] }, alto: 1.65, petto: 'bacino', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.75 }) };
  })();

  /* ---------- Karth: rospo. La lingua sta a terra e tasta con le sue dita; la ritira, si alza e la scocca dritta ---------- */
  const karth = (() => {
    const arti = { mD: ['spallaD', 'gomitoD', 'manoD'], mS: ['spallaS', 'gomitoS', 'manoS'], zD: ['ancaD', 'ginocchioD', 'piedeD'], zS: ['ancaS', 'ginocchioS', 'piedeS'] }, s_ = (k) => (k[1] === 'D' ? -1 : 1), LATI = [['D', -1], ['S', 1]];
    const M = { mD: [-0.245, -0.460, 0.130], mS: [0.245, -0.460, 0.130], zD: [-0.300, -0.462, -0.170], zS: [0.300, -0.462, -0.170] }, POLO = { mD: [-1, 0.5, -0.4], mS: [1, 0.5, -0.4], zD: [-0.5, 1, 0.9], zS: [0.5, 1, 0.9] }, zampe = (f, altro = {}) => Object.fromEntries(Object.keys(arti).map((k) => [k, { m: piu(M[k], f(k)), polo: POLO[k], punta: [0, 0, 0], loc: 0, ...altro }]));
    /* dritta: 0 = come pende, 1 = tesa in avanti; tesa: quanto si allunga ogni pezzo */
    const PIEGHE = [-18, -37, -25, 27, 39, 14], VERSI = [[0, -0.32, 0.95], [0, -0.82, 0.57], [0, -0.985, 0.17], [0, -0.80, 0.60], [0, -0.24, 0.97], [0, 0, 1]];
    const lingua = (dritta, tesa, onda = () => [0, 0, 0]) => { const r = {}, s = {}; PIEGHE.forEach((g, i) => { r['lingua' + i] = piu([g * dritta, 0, 0], onda(i)); s[i < 5 ? 'lingua' + (i + 1) : 'ramo0D'] = per(VERSI[i], tesa); }); s.ramo0S = s.ramo0D; return { r, s }; };
    const dita = (t, f, apri = 0) => Object.fromEntries(LATI.flatMap(([l, s], i) => [['ramo0' + l, [0, s * apri + f * Math.sin(t + i * 2), 0]], ['ramo1' + l, [0, -s * apri * 0.6 + f * 1.3 * Math.sin(t * 1.3 + i * 2 - 1), 0]], ['dita' + l, [-Math.abs(f) * 2.2 * Math.max(0, Math.sin(t * 2.1 + i * 2.6)) ** 3, f * Math.sin(t * 0.9 + i), 0]]]));
    const occhi = (giu) => ({ occhioD: [0, -0.032 * giu, -0.012 * giu], occhioS: [0, -0.032 * giu, -0.012 * giu] });
    function attesa(ms, seme) { // la gola pulsa svelta, gli occhi rientrano a scatto, le dita tamburellano a terra
      const t = ms / 1000 + seme * 2.3, r = Math.sin(t * 1.2), p = 0.5 + 0.5 * Math.sin(t * 5.5), b = Math.max(0, Math.sin(t * 0.8)) ** 40, L = lingua(0, 0, (i) => [0, 5 * Math.sin(t * 1.1 - i * 0.7) * (i > 2 ? 1 : 0.5), 0]);
      return { alza: [0.005 * Math.sin(t * 0.7), 0.006 * r, 0], r: { bacino: [r, 1.5 * Math.sin(t * 0.5), 0], petto: [-2 + 1.5 * r, 2 * Math.sin(t * 0.5), 0], testa: [-4 - 1.5 * r, 3 * Math.sin(t * 0.6), 0], mandibola: [5 + 2 * p, 0, 0], ...L.r, ...dita(t * 1.9, 9) }, s: { ...L.s, gola: [0, -0.022 * p, 0.012 * p], ...occhi(b) }, arti: zampe(() => [0, 0, 0]) };
    }
    function corri(c, passo) { // salti: si carica, si stende in volo, atterra sulle mani; la lingua sbandiera di lato
      const f = ((c % 1) + 1) % 1, S = Math.min(0.42, passo * 0.5), v = f < 0.34 ? 0 : Math.sin((f - 0.34) / 0.66 * Math.PI), cu = Math.cos((f - 0.17) * 2 * Math.PI), z = zampa(f, S, 1, 0.34), L = lingua(0.55 + 0.3 * v, -0.02, (i) => [-6 * v, 12 * Math.sin(f * 2 * Math.PI - i * 0.7), 0]);
      return { alza: [0, 0.17 * v - 0.030 * Math.max(0, cu), 0], r: { bacino: [-14 * Math.sin((f - 0.34) * 2 * Math.PI) * (f > 0.34 ? 1 : 0.2), 0, 0], petto: [-6 * v, 0, 0], testa: [-7 - 5 * v, 0, 0], mandibola: [11 + 6 * v, 0, 0], ...L.r, ...dita(f * 12, 10) }, s: { ...L.s, gola: [0, -0.01, 0], ...occhi(0.5 * v) },
        arti: zampe((k) => (k[0] === 'm' ? [0, 0.15 * v, z[1] + 0.10 * v] : [0, 0.15 * v, z[1] - 0.17 * v])) };
    }
    function colpo(u) { // ritira la lingua e si gonfia; fermo; a 0,37 la scocca tesa, le dita afferrano; torna in bocca strisciando
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.305, 1.03], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.305, 0], [0.37, 1], [0.50, 0.95], [0.74, 0], [1, 0]]), e = c([[0, 0], [0.24, -0.045], [0.305, -0.048], [0.37, 0.115], [0.48, 0.105], [0.74, -0.02], [0.92, 0], [1, 0]]), d = c([[0, 0], [0.24, 0.8], [0.305, 0.86], [0.37, 1], [0.52, 0.97], [0.80, 0.2], [0.95, 0], [1, 0]]), o = Math.sin(u * 85) * v, L = lingua(d, e, (i) => [-7 * a * (i < 3 ? 1 : 0.6), 2.5 * o * Math.sin(i * 1.4), 0]), q = c([[0, 0], [0.36, 26], [0.385, 30], [0.42, -14], [0.60, -14], [0.85, 0], [1, 0]]);
      return { alza: [0, 0.045 * a - 0.015 * v, -0.07 * a + 0.06 * v], r: { bacino: [-10 * a + 3 * v, 0, 0], petto: [-13 * a + 3 * v, 0, 0], testa: [-4 - 11 * a - 21 * v, 0, 0], mandibola: [5 + 13 * a + 17 * v, 0, 0], ...L.r, ...dita(u * 20, 4, q) }, s: { ...L.s, gola: [0, -0.050 * a + 0.01 * v, 0.02 * a], ...occhi(0.7 * v) }, arti: zampe((k) => (k[0] === 'm' ? [0, 0, 0.04 * v] : [0, 0, 0])) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.025 * w, -0.05 * w]); r.petto = piu(r.petto, [-5 * w, 9 * w, 5 * w]); r.testa = piu(r.testa, [-13 * w, 9 * w, 8 * w]); r.mandibola = piu(r.mandibola, [15 * w, 0, 0]); for (let i = 0; i < 6; i++) r['lingua' + i] = piu(r['lingua' + i], [0, 9 * w * (i % 2 ? 1 : -1), 0]); Object.assign(b.s, occhi(w)); return b; }
    function caduta(t) { // un salto storto, ricade sul dorso; le zampe scalciano e poi si aprono molli, la lingua gli cade accanto
      const c = c_(t), h = c([[0, 0], [110, -0.15], [330, 1], [640, 0], [1500, 0]]), g = dolce((t - 140) / 500), b = c([[0, 0], [640, 0], [700, 0.035], [770, 0], [1500, 0]]), k = c([[0, 0], [650, 0], [1050, 1]]), q = c([[0, 0], [640, 0], [720, 1], [1050, 0.4], [1300, 0], [1500, 0]]) * Math.sin(t / 38), L = lingua(0.75 * g, -0.012 * g, (i) => [i < 2 ? -46 * g : 0, (i > 2 ? 9 : 3) * k, 0]);
      return { suolo: { y: -0.462, ossa: /^(lingua|ramo)/ }, alza: [0.05 * g, 0.20 * h * (1 - g * 0.4) - 0.115 * g + b, 0.02 * g], r: { bacino: [-8 * g, 0, 168 * g], petto: [-5 * g, 0, 4 * g], testa: [-4 - 11 * k, 5 * k, 0], mandibola: [5 + 13 * g, 0, 0], ...L.r, ...dita(0, 0, 14 * k) }, s: { ...L.s, gola: [0, -0.02 * (1 - k), 0], ...occhi(0.8 * k) },
        arti: zampe((n) => (n[0] === 'm' ? [s_(n) * (0.06 * g), (0.10 - 0.02 * k) * g, -0.02 * g + 0.05 * q] : [s_(n) * 0.06 * g, (0.07 - 0.02 * k) * g, 0.05 * g - 0.06 * q]), { loc: g }) };
    }
    return { cosa: { corpo: 'karth', base: 'karth', pelle: { file: 'karth' }, pezzi: [] }, alto: 1.75, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.9 }) };
  })();

  /* ---------- Menulor: scivola senza passi. La corona di maschere gira; quando colpisce si ferma e lo guardano tutte ---------- */
  const menulor = (() => {
    const V = 12, N_ = 7, LATI = [['D', -1], ['S', 1]], an = (k) => 2 * Math.PI * k / N_, av = (k) => 2 * Math.PI * (k + 0.5) / V, torno = (g) => g - 360 * Math.round(g / 360);
    const veli = (f, giu) => { const r = {}; for (let k = 0; k < V; k++) { const a = av(k), x = f(k, a), y = giu(k, a); r['velo' + k] = [-x * Math.cos(a), 0, x * Math.sin(a)]; r['orlo' + k] = [-y * Math.cos(a), 0, y * Math.sin(a)]; } return r; };
    const APERTE = [[-28, 15, 60, 58, 65, -31], [-22, 15, 40, 30, 72, 8], [-16, 16, 16, 7, 75, 50]]; // gradi di spalla e gomito a braccia spalancate
    /* ap = quanto si aprono le tre paia (0 = giunte), su = quanto salgono */
    const braccia = (ap, su = () => 0) => { const r = {}; for (let i = 0; i < 3; i++) for (const [l, s] of LATI) { const a = ap(i, s), q = su(i, s), [x, y, z, X, Y, Z] = APERTE[i]; r['sp' + i + l] = [x * a - 14 * q, s * y * a, s * z * a]; r['go' + i + l] = [X * a, s * Y * a, s * Z * a]; r['ma' + i + l] = [10 * a, 0, -s * 24 * a]; } return r; };
    const facce = (d, verso_, su, giu = () => 0) => { const r = {}, s = {}; for (let k = 0; k < N_; k++) { const a = an(k), w = torno(k * 360 / N_); r['masc' + k] = [su, -w * verso_, 0]; s['masc' + k] = [Math.sin(a) * d, giu(k), Math.cos(a) * d]; } return { r, s }; };
    function attesa(ms, seme) { // respira tutto insieme, i veli si muovono come sott'acqua, le mani si stringono a turno
      const t = ms / 1000 + seme * 1.7, r = Math.sin(t * 0.9), F = facce(0.004 * r, 0, -4 + 4 * r);
      return { alza: [0.010 * Math.sin(t * 0.5), 0.012 + 0.010 * r, 0], r: { bacino: [0, 2 * Math.sin(t * 0.4), 1.2 * Math.sin(t * 0.5)], petto: [3 - 2 * r, 3 * Math.sin(t * 0.4 - 0.5), 1.5 * Math.sin(t * 0.5 - 0.6)], collo: [2 * r, 0, 2 * Math.sin(t * 0.6)], corona: [4 * Math.sin(t * 0.7), torno(t * 32), 5 * Math.sin(t * 0.55)], ...F.r, ...veli((k) => 3 + 3 * Math.sin(t * 1.2 - k * 1.05), (k) => 5 * Math.sin(t * 1.2 - k * 1.05 - 0.9)), ...braccia((i) => 0.05 + 0.05 * Math.sin(t * 0.9 - i * 0.9), (i) => 0.12 * Math.sin(t * 0.9 - i * 0.9)) }, s: F.s };
    }
    function corri(c) { // scivola inclinato in avanti: i veli restano indietro, la corona rallenta
      const g = Math.sin(c * 2 * Math.PI), F = facce(0, 0, -8);
      return { alza: [0.012 * g, 0.022 + 0.008 * Math.cos(c * 4 * Math.PI), 0], r: { bacino: [7, 3 * g, 3 * g], petto: [6, -4 * g, -2 * g], collo: [-6, 0, 0], corona: [0, torno(c * 150), 4 * g], ...F.r, ...veli((k, a) => -15 * Math.cos(a) + 5 + 5 * Math.sin(c * 4 * Math.PI - k * 1.05), (k, a) => -20 * Math.cos(a) + 8 * Math.sin(c * 4 * Math.PI - k * 1.05 - 0.9)), ...braccia((i) => 0.08, (i) => 0.2 * Math.sin(c * 2 * Math.PI - i)) }, s: F.s };
    }
    function colpo(u) { // la corona accelera e si allarga, le braccia si schiudono una a una; silenzio; a 0,37 si china di colpo e tutte le maschere guardano il bersaglio
      const c = c_(u), a = c([[0, 0], [0.25, 1], [0.325, 1.04], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.325, 0], [0.37, 1], [0.62, 0.92], [0.90, 0], [1, 0]]), g = c([[0, -340], [0.27, 0], [1, 0]]), ap = (i) => c([[0, 0.05], [0.05 + i * 0.04, 0.05], [0.22 + i * 0.03, 0.75], [0.33, 0.8], [0.37, 1.12], [0.60, 1.05], [0.86, 0.05], [1, 0.05]]), o = Math.sin(u * 120) * v, F = facce(0.035 * a + 0.055 * v, 0.78 * v, -14 * a - 12 * v);
      return { alza: [0, 0.05 * a - 0.02 * v, -0.06 * a + 0.10 * v], r: { bacino: [-6 * a + 11 * v, 0, 0], petto: [3 - 12 * a + 19 * v, 0, 0.8 * o], collo: [-10 * a + 3 * v, 0, 0], corona: [-8 * a - 6 * v, g, 2 * o], ...F.r, ...veli((k, b) => 3 + 14 * a + (12 - 9 * Math.cos(b)) * v, (k) => -10 * a + 12 * v), ...braccia((i) => ap(i), (i) => 0.9 * a + 0.5 * v) }, s: F.s };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r, F = facce(0.03 * w, 0, -4 - 16 * w, (k) => 0.012 * w * Math.sin(ora / 28 + k * 2)); b.alza = piu(b.alza, [0, -0.01 * w, -0.06 * w]); r.petto = piu(r.petto, [-11 * w, 9 * w, 4 * w]); r.collo = piu(r.collo, [-9 * w, 0, 8 * w]); r.corona = piu(r.corona, [-10 * w, 0, 14 * w]); Object.assign(r, F.r, braccia((i, s) => 0.05 + (s < 0 ? 0.35 : 0.2) * w)); Object.assign(b.s, F.s); return b; }
    function caduta(t) { // la corona impazzisce, poi lui si affloscia dentro i suoi veli; le maschere si staccano e cadono una dopo l'altra
      const c = c_(t), a = c([[0, 0], [170, 1], [430, 0.4], [760, 0]]), g = c([[0, 0], [170, -0.04], [680, 1], [740, 0.96], [820, 1]]), k_ = dolce((t - 330) / 560), via = (k) => { const q = fra((t - 520 - (k * 3 % N_) * 62) / 330); return q * q; }, F = facce(0.03 * a, 0, -10 * a);
      for (let k = 0; k < N_; k++) { const q = via(k), b = an(k); F.r['masc' + k] = [-10 * a + (k % 2 ? 24 : -20) * q, 30 * q * (k % 3 - 1), 40 * q * ((k * 2) % 3 - 1)]; F.s['masc' + k] = [Math.sin(b) * (0.03 * a + 0.13 * q), (0.05 + 0.06 * Math.cos(b)) * q, Math.cos(b) * 0.03 * a + 0.085 * q]; }
      return { alza: [0, -0.325 * g, 0.03 * g], r: { bacino: [-6 * a + 9 * k_, 0, 4 * k_], petto: [3 - 12 * a + 58 * k_, 6 * k_, 6 * k_], collo: [-14 * a + 26 * k_, 0, 10 * k_], corona: [-9 * a, 360 * dolce(t / 700), 6 * k_], ...F.r, ...veli((k) => 3 + 9 * a + 70 * Math.max(0, g) + 3 * Math.sin(k * 2.1), (k) => 16 * Math.max(0, g) * Math.sin(k * 1.7) * 0.5 + 4 * g), ...braccia((i, s) => 0.05 + 0.7 * a + (0.62 + 0.12 * i * s) * k_, () => 0.4 * a) }, s: F.s };
    }
    return { cosa: { corpo: 'menulor', base: 'menulor', pelle: { file: 'menulor' }, pezzi: [] }, alto: 2.5, petto: 'petto', fa: fabbrica({ arti: {}, attesa, corri, colpo, urto, caduta, falcata: 1.3 }) };
  })();

  /* ---------- Nereth: anguilla annegata. Sta dritta come un cobra, l'acqua nera le corre sotto pelle; si inarca e si butta con mani e bocca ---------- */
  const nereth = (() => {
    const SUOLO = { y: -0.455, ossa: /^(coda|bacino$)/ };
    const coda = (f, su = 0) => Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => ['coda' + i, [i ? 0 : su, f(i), 0]]));
    /* i grumi scorrono: ognuno sale e scende lungo il suo tratto, a tempi diversi */
    const acqua = (t, k = 1) => ({ acqua0: [0.030 * Math.sin(t * 0.9) * k, 0.075 * Math.sin(t * 0.62) * k, 0.010 * Math.sin(t * 1.7) * k], acqua1: [0.034 * Math.sin(t * 0.7 + 1) * k, 0.055 * Math.sin(t * 0.55 + 2) * k, 0.008 * Math.sin(t * 1.5) * k], acqua2: [-0.075 * (0.5 + 0.5 * Math.sin(t * 0.8)) * k, 0.030 * Math.sin(t * 1.1) * k, 0], acqua3: [0.010 * Math.sin(t * 0.7) * k, 0.010 * Math.sin(t * 1.3) * k, 0.060 * Math.sin(t * 0.75 + 1) * k], acqua4: [0.055 * Math.sin(t * 0.8 + 2) * k, 0.008 * Math.sin(t * 1.2) * k, 0] });
    const braccia = (x, ap, go, ma = 0, d = 0) => ({ spallaD: [x + d, 0, -ap], spallaS: [x - d, 0, ap], gomitoD: [go, 0, 0], gomitoS: [go, 0, 0], manoD: [ma, 0, 0], manoS: [ma, 0, 0] });
    function attesa(ms, seme) { // ondeggia come tenuta su dalla corrente
      const t = ms / 1000 + seme * 2.8, o = Math.sin(t * 0.85), q = Math.sin(t * 0.85 - 0.8), r = Math.sin(t * 1.4);
      return { suolo: SUOLO, alza: [0, 0, 0], r: { bacino: [0, 3 * o, 0], vita: [2 * r, 3 * o, 5 * o], petto: [2 - 2 * r, 5 * q, 5 * q], collo: [5 + 2 * r, 6 * q, -4 * o], testa: [6 - 3 * r, 8 * Math.sin(t * 0.6), -6 * q], mandibola: [9 + 7 * Math.max(0, Math.sin(t * 0.7)), 0, 0], ...coda((i) => 6 * Math.sin(t * 1.1 - i * 0.8)), ...braccia(4 * r, 7 + 3 * o, -5 + 5 * q, 9 * Math.sin(t * 1.3), 5 * o) }, s: acqua(t) };
    }
    function corri(c) { // striscia: l'onda parte dal busto e corre nella coda
      const f = c * 2 * Math.PI, g = Math.sin(f);
      return { suolo: SUOLO, alza: [0.035 * g, 0, 0], r: { bacino: [0, 14 * Math.cos(f), 0], vita: [17, -9 * Math.cos(f - 0.5), 7 * g], petto: [11, -6 * Math.cos(f - 0.9), 4 * g], collo: [-14, 0, -3 * g], testa: [-9, 4 * Math.cos(f), -4 * g], mandibola: [14, 0, 0], ...coda((i) => 24 * Math.sin(f - 0.6 - i * 0.95)), ...braccia(26, 10, -14, 0, 14 * g) }, s: acqua(f * 1.2, 0.8) };
    }
    function colpo(u) { // si inarca con le braccia larghe e la bocca aperta; ferma; a 0,37 si abbatte: mani e denti insieme, poi scuote la preda
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.315, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.315, 0], [0.37, 1], [0.62, 0.92], [0.90, 0], [1, 0]]), o = Math.sin((u - 0.37) * 52) * v;
      return { suolo: SUOLO, alza: [0, 0, -0.05 * a + 0.13 * v], r: { bacino: [0, 0, 0], vita: [-17 * a + 36 * v, 5 * o, 0], petto: [2 - 15 * a + 21 * v, 8 * o, 0], collo: [5 - 16 * a - 13 * v, 6 * o, 0], testa: [6 - 6 * a - 30 * v, 0, 11 * o], mandibola: [9 + 33 * a + 12 * v, 0, 0], ...coda((i) => (i % 2 ? 9 : -9) * a + (i % 2 ? -10 : 10) * v), ...braccia(-32 * a - 38 * v, 44 * a + 7 * v, 10 * a - 16 * v, -20 * a + 14 * v) }, s: acqua(u * 9) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = [0, 0, -0.05 * w]; r.vita = piu(r.vita, [-13 * w, 8 * w, 9 * w]); r.petto = piu(r.petto, [-11 * w, 13 * w, 8 * w]); r.testa = piu(r.testa, [-15 * w, 14 * w, 15 * w]); r.mandibola = piu(r.mandibola, [26 * w, 0, 0]); Object.assign(r, braccia(-18 * w, 9 + 24 * w, -12 * w)); b.s = acqua(ora / 160 + seme); return b; }
    function caduta(t) { // si torce, si rovescia sul fianco come un sacco d'acqua; la coda frusta due volte, i grumi si fermano
      const c = c_(t), a = c([[0, 0], [150, 1], [420, 0.3], [760, 0]]), g = c([[0, 0], [160, -0.05], [600, 1], [660, 0.95], [740, 1]]), k = c([[0, 0], [430, 0.1], [800, 1], [870, 0.86], [960, 1]]), z = c([[0, 0], [300, 1], [900, 0.8], [1350, 0], [1500, 0]]), e = dolce((t - 700) / 500);
      return { suolo: SUOLO, alza: [-0.04 * g, 0.01 * g, 0.02 * g], r: { bacino: [0, 16 * g, 8 * g], vita: [-8 * a - 5 * g, 18 * g, 77 * g], petto: [-10 * a - 4 * g, 12 * g, 13 * g], collo: [-14 * a + 8 * k, 0, -11 * g + 13 * k], testa: [-16 * a + 7 * k, 14 * k, 7 * k], mandibola: [9 + 25 * a + 14 * k, 0, 0], ...coda((i) => 22 * z * Math.sin(t / 95 - i) + 5 * g), spallaD: [-20 * a - 16 * k, 0, -30 * a - 6 * g], spallaS: [-20 * a - 34 * k, 0, 34 * a - 14 * k], gomitoD: [6 * a, 0, 0], gomitoS: [-22 * k, 0, 0], manoD: [16 * k, 0, 0], manoS: [30 * k, 0, 0] }, s: acqua(4, 1 - e) };
    }
    return { cosa: { corpo: 'nereth', base: 'nereth', pelle: { file: 'nereth' }, pezzi: [] }, alto: 1.8, petto: 'petto', fa: fabbrica({ arti: {}, attesa, corri, colpo, urto, caduta, falcata: 0.9 }) };
  })();

  /* ---------- Tuul: una mano che corre sulle dita. Salta addosso, si chiude e stringe ---------- */
  const tuul = (() => {
    const D = ['d0', 'd1', 'd2', 'd3', 'p'], arti = Object.fromEntries(D.map((k) => [k, [k + '0', k + '1', k + '2']]));
    const M = { d0: [-0.375, -0.360, 0.150], d1: [-0.200, -0.350, 0.405], d2: [0.055, -0.340, 0.460], d3: [0.305, -0.350, 0.335], p: [0.375, -0.375, -0.170] }, FASE = { d0: 0, d1: 0.5, d2: 0.05, d3: 0.55, p: 0.28 };
    const dita = (f, altro = {}) => Object.fromEntries(D.map((k) => [k, { m: piu(M[k], f(k)), polo: [M[k][0] * 0.6, 1, M[k][2] * 0.6], punta: [0, 0, 0], loc: 0, ...altro }]));
    const occhio = (x, y, giu) => ({ occhio: [x, y, 0], palpebra: [giu, 0, 0] });
    function attesa(ms, seme) { // tamburella: un dito dopo l'altro; il polso fruga intorno, l'occhio scatta e batte la palpebra
      const t = ms / 1000 + seme * 2.2, r = Math.sin(t * 1.3), tam = Math.max(0, Math.sin(t * 0.7)) ** 3, g = (w, k) => { const s = Math.sin(t * w + k); return Math.sign(s) * Math.min(1, Math.abs(s) * 6); }, b = Math.max(0, Math.sin(t * 1.1 + 1)) ** 60;
      return { alza: [0.008 * Math.sin(t * 0.8), 0.010 * r, 0], r: { bacino: [2 * r, 2 * Math.sin(t * 0.6), 2 * Math.sin(t * 0.8)], polso0: [3 * r, 9 * Math.sin(t * 0.55), 4 * Math.sin(t * 0.8)], polso1: [4 * Math.sin(t * 1.3 - 0.8), 14 * Math.sin(t * 0.55 - 0.6), 6 * Math.sin(t * 0.9)], ...occhio(9 * g(0.9, 2), 17 * g(0.7, 0), 62 * b) }, arti: dita((k) => [0, 0.075 * tam * Math.max(0, Math.sin(t * 9 - D.indexOf(k) * 0.9)) ** 2, 0]) };
    }
    function corri(c, passo) { // galoppo di dita, svelto e basso
      const f = ((c % 1) + 1) % 1, S = Math.min(0.30, passo * 0.5), h = Math.cos(f * 4 * Math.PI), g = Math.sin(f * 2 * Math.PI), a = dita((k) => { const z = zampa(f + FASE[k], S, 0.13, 0.5); return [0, z[0], z[1]]; });
      return { alza: [0.012 * g, 0.018 + 0.016 * h, 0], r: { bacino: [4 + 3 * h, 3 * g, 5 * g], polso0: [-11 + 6 * h, -5 * g, -5 * g], polso1: [9 * Math.cos(f * 4 * Math.PI - 1), 0, -5 * g], ...occhio(0, 0, 14) }, arti: a };
    }
    function colpo(u) { // si acquatta indietro, si impenna mostrando il palmo; a 0,37 è addosso e le dita si chiudono; stringe tre volte e molla
      const c = c_(u), a = c([[0, 0], [0.23, 1], [0.305, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.305, 0], [0.37, 1], [0.64, 0.95], [0.86, 0], [1, 0]]), q = Math.max(0, Math.sin((u - 0.38) * 62)) * v, sal = c([[0, 0], [0.305, 0], [0.34, 1], [0.37, 0.75], [0.62, 0.65], [0.86, 0], [1, 0]]);
      const p = dita((k) => { const [x, y, z] = M[k], dav = k !== 'p' && k !== 'd0'; return [x * (0.10 * a - (0.42 + 0.10 * q) * v), (dav ? 0.30 : 0.05) * a + (0.13 + 0.03 * q) * v + 0.10 * sal, (dav ? 0.02 : -0.06) * a + (dav ? 0.02 - 0.05 * q : 0.30) * v]; });
      return { alza: [0, 0.07 * a + 0.16 * sal, -0.13 * a + 0.20 * v], r: { bacino: [-34 * a + 17 * v + 3 * q, 0, 0], polso0: [22 * a - 20 * v, 0, 0], polso1: [12 * a - 16 * v, 0, 7 * Math.sin(u * 60) * v], ...occhio(0, 0, -12 * a + 42 * q) }, arti: p };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.05 * w, -0.06 * w]); r.bacino = piu(r.bacino, [-10 * w, 9 * w, 9 * w]); r.polso0 = piu(r.polso0, [-14 * w, 0, 10 * w]); r.polso1 = piu(r.polso1, [-20 * w, 10 * w, 10 * w]); r.palpebra = [66 * w, 0, 0]; return b; }
    function caduta(t) { // si ribalta sul dorso; le dita si chiudono come le zampe di un ragno, una alla volta; la palpebra resta a metà
      const c = c_(t), h = c([[0, 0], [120, -0.2], [320, 1], [600, 0], [1500, 0]]), g = dolce((t - 130) / 460), b = c([[0, 0], [600, 0], [660, 0.03], [730, 0], [1500, 0]]), ch = (k) => dolce((t - 520 - D.indexOf(k) * 90) / 420), q = c([[0, 0], [560, 0], [640, 1], [900, 0.4], [1200, 0], [1500, 0]]) * Math.sin(t / 30);
      return { alza: [0.04 * g, 0.16 * h - 0.125 * g + b, 0.14 * g], r: { bacino: [-6 * g, 0, 172 * g], polso0: [-84 * g, 0, 0], polso1: [-16 * g, 8 * g, 0], ...occhio(-10 * g, 14 * g, 40 * dolce((t - 900) / 300)) }, arti: dita((k) => { const [x, y, z] = M[k], n = ch(k); return [-x * 0.62 * n + 0.02 * q, (0.03 + 0.08 * n) * g, (0.06 - z * 0.62) * n]; }, { loc: g }) };
    }
    return { cosa: { corpo: 'tuul', base: 'tuul', pelle: { file: 'tuul' }, pezzi: [] }, alto: 1.15, petto: 'bacino', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.55 }) };
  })();

  /* ---------- Vask: pesce rana. Tende la rete d'ossa fra le spine, la carica all'indietro e la frusta in avanti ---------- */
  const vask = (() => {
    const N = 7, arti = { ad: ['spallaD', 'gomitoD', 'manoD'], as: ['spallaS', 'gomitoS', 'manoS'], pd: ['ancaD', 'ginocchioD', 'piedeD'], ps: ['ancaS', 'ginocchioS', 'piedeS'] };
    const M = { ad: [-0.295, -0.455, 0.095], as: [0.295, -0.455, 0.095], pd: [-0.175, -0.460, -0.200], ps: [0.175, -0.460, -0.200] }, s_ = (k) => (k[1] === 'd' ? -1 : 1);
    const zampe = (f) => Object.fromEntries(Object.keys(M).map((k) => { const d = f(k); return [k, { m: piu(M[k], d), polo: [s_(k), 0.5, k[0] === 'a' ? -0.6 : 0.4], punta: [d[1] > 0.02 ? 24 : 0, 0, 0], loc: 0 }]; }));
    /* rete(base, punta, lato): gradi in avanti alla radice e a meta' della spina, e di lato */
    const rete = (b, p, l = () => 0) => { const o = {}; for (let i = 0; i < N; i++) { o['spina' + i] = [b(i), 0, l(i)]; o['punta' + i] = [p(i), 0, l(i) * 1.4]; } return o; };
    const getto = (v, giu = 0) => Object.fromEntries(Array.from({ length: N }, (_, i) => ['punta' + i, [0, (0.02 - 0.05 * giu) * v, (0.30 - 0.018 * i) * v]]));
    const coda = (y) => ({ coda0: [0, y, 0], coda1: [0, y * 1.5, 0] });
    function attesa(ms, seme) { // respira a bocca aperta; la rete si gonfia e si affloscia, una spina dopo l'altra
      const t = ms / 1000 + seme * 2.9, r = Math.sin(t * 1.2), sc = Math.max(0, Math.sin(t * 0.47)) ** 24;
      return { alza: [0.006 * Math.sin(t * 0.8), 0.009 * r, 0], r: { bacino: [1.5 * r, 0, 1.5 * Math.sin(t * 0.8)], testa: [-2 * r, 4 * Math.sin(t * 0.5), 0], mandibola: [6 + 5 * r - 9 * sc, 0, 0], ...coda(11 * Math.sin(t * 0.9)), ...rete((i) => 5 * Math.sin(t * 1.2 - i * 0.55), (i) => 7 * Math.sin(t * 1.2 - i * 0.55 - 0.7), (i) => 3 * Math.sin(t * 0.9 - i * 0.4)) }, arti: zampe(() => [0, 0, 0]) };
    }
    function corri(c, passo) { // cammina a spatasciate, la rete sbatte di qua e di la' in ritardo
      const f = ((c % 1) + 1) % 1, L = Math.min(0.30, passo * 0.5), w = f * 2 * Math.PI, g = Math.sin(w), h = Math.cos(w * 2), F = { ad: f, ps: f + 0.06, as: f + 0.5, pd: f + 0.56 };
      return { alza: [0.024 * g, 0.012 + 0.018 * h, 0], r: { bacino: [3 * h, 7 * g, 7 * g], testa: [-3 * h, -5 * g, -4 * g], mandibola: [9 + 6 * h, 0, 0], ...coda(-18 * Math.sin(w - 1)), ...rete((i) => -7 + 4 * h, () => -8, (i) => -9 * Math.sin(w - 0.6 - i * 0.25)) }, arti: zampe((k) => { const z = zampa(F[k], L, 0.10, 0.58); return [0, z[0], z[1]]; }) };
    }
    function colpo(u) { // si accuccia, la rete si tende tutta indietro e trema; a 0,37 le spine frustano avanti e la rete parte; poi la ritira a strattoni
      const c = c_(u), a = c([[0, 0], [0.22, 1], [0.305, 1.08], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.305, 0], [0.37, 1], [0.44, 0.9], [0.56, 0.72], [0.64, 0.74], [0.86, 0], [1, 0]]), g = c([[0, 0], [0.31, 0], [0.40, 1], [0.54, 0.75], [0.80, 0], [1, 0]]), o = Math.sin(u * 150) * a;
      return { alza: [0, -0.045 * a + 0.045 * v, -0.09 * a + 0.09 * v], r: { bacino: [-9 * a + 10 * v, 0, 0], testa: [-6 * a - 8 * v, 0, 0], mandibola: [6 - 12 * a + 27 * v, 0, 0], ...coda(8 * Math.sin(u * 30) * (a + v)), ...rete((i) => (-27 + 5 * i) * a + (12 + 6 * i) * v + 1.2 * o, (i) => (-23 + 3 * i) * a + (30 + 3 * i) * v + 2 * o) }, s: getto(g, g), arti: zampe((k) => (k[0] === 'a' ? [s_(k) * 0.03 * v, 0, 0.05 * v] : [0, 0, 0])) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.04 * w, -0.07 * w]); r.bacino = piu(r.bacino, [-9 * w, 10 * w, 7 * w]); r.testa = piu(r.testa, [-12 * w, 8 * w, 6 * w]); r.mandibola = piu(r.mandibola, [20 * w, 0, 0]); for (let i = 0; i < N; i++) { r['spina' + i] = piu(r['spina' + i], [-20 * w, 0, 8 * w]); r['punta' + i] = piu(r['punta' + i], [-26 * w, 0, 11 * w]); } return b; }
    function caduta(t) { // le zampe scivolano in fuori, la pancia sbatte; poi la rete si affloscia di lato, una spina alla volta
      const c = c_(t), g = c([[0, 0], [110, -0.15], [430, 1], [500, 0.9], [590, 1]]), x = Math.max(0, g), a = c([[0, 0], [120, 1], [400, 0.2], [700, 0]]), e = (i) => c([[0, 0], [360 + i * 45, 0.03], [820 + i * 55, 1], [890 + i * 55, 0.92], [970 + i * 55, 1], [1500, 1]]);
      return { alza: [0, -0.135 * g, 0], r: { bacino: [2 * g, 0, 7 * g], testa: [-14 * a + 3 * g, 0, 5 * g], mandibola: [6 + 22 * a + 4 * g, 0, 0], ...coda(20 * g), ...rete((i) => -18 * a - 7 * e(i), () => -20 * a - 10 * x, (i) => -66 * e(i)), ...Object.fromEntries(Array.from({ length: N }, (_, i) => ['punta' + i, [-20 * a - 6 * x, 0, -30 * e(i)]])) }, arti: Object.fromEntries(Object.entries(zampe((k) => [s_(k) * 0.07 * x, 0, (k[0] === 'a' ? 0.08 : -0.08) * x])).map(([k, q]) => [k, { ...q, polo: [s_(k), 0.5 - 0.35 * x, q.polo[2]] }])) };
    }
    return { cosa: { corpo: 'vask', base: 'vask', pelle: { file: 'vask' }, pezzi: [] }, alto: 1.7, petto: 'bacino', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.7 }) };
  })();

  /* ---------- Emmerac: polpo in un elmo d'ottone. Leva in alto i due tentacoli davanti e li schianta ---------- */
  const emmerac = (() => {
    const T = 8, P = 5, SUOLO = { y: -0.470, ossa: /^t\d/ }, A = Array.from({ length: T }, (_, k) => 2 * Math.PI * (k + 0.5) / T), DAV = (k) => k === 0 || k === 7;
    /* su(k,i) = gradi verso l'alto, giro(k,i) = gradi di lato */
    const bracci = (su, giro) => { const o = {}; for (let k = 0; k < T; k++) for (let i = 0; i < P; i++) { const f = su(k, i); o['t' + k + i] = [-f * Math.cos(A[k]), giro(k, i), f * Math.sin(A[k])]; } return o; };
    const gola = (f) => { const o = {}; for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) o['g' + k + i] = f(k, i); return o; };
    function attesa(ms, seme) { // l'elmo dondola pesante; i tentacoli si arricciano in punta, quelli dal vetro tastano l'aria
      const t = ms / 1000 + seme * 2.3, r = Math.sin(t * 0.9);
      return { suolo: SUOLO, alza: [0.010 * Math.sin(t * 0.6), 0.012 * r, 0], r: { bacino: [2 * r, 0, 2 * Math.sin(t * 0.6)], elmo: [3 + 3 * Math.sin(t * 0.9 - 0.7), 8 * Math.sin(t * 0.4), 3.5 * Math.sin(t * 0.6 - 0.6)], ...bracci((k, i) => (i > 2 ? 9 + 9 * Math.sin(t * 1.1 + k * 1.7 - i) : 1.5 * r), (k, i) => (2 + 3 * i) * Math.sin(t * 0.8 + k * 1.3 - i * 0.8)), ...gola((k, i) => [7 * Math.sin(t * 1.4 + k * 2 - i * 0.8), 9 * Math.sin(t * 1.1 + k - i * 0.7), 5 * Math.sin(t * 1.7 - i + k)]) } };
    }
    function corri(c, passo) { // cammina sui tentacoli: a onda, uno si stacca mentre gli altri tirano
      const w = c * 2 * Math.PI, g = Math.sin(w), h = Math.cos(2 * w), fk = (k) => w + (k % 2) * Math.PI + k * 0.4;
      return { suolo: SUOLO, alza: [0.016 * g, 0.022 + 0.016 * h, 0], r: { bacino: [5 + 2 * h, 0, 4 * g], elmo: [5 - 3 * h, 5 * g, -7 * Math.sin(w - 0.7)], ...bracci((k, i) => { const s = Math.max(0, Math.sin(fk(k))); return [17, 6, -6, -9, 14][i] * s; }, (k, i) => (A[k] < Math.PI ? 1 : -1) * [15, 5, 4, 6, 8][i] * Math.cos(fk(k))), ...gola((k, i) => [-6 + 5 * h, 8 * Math.sin(w - i * 0.7 + k), 0]) } };
    }
    function colpo(u) { // si gonfia e leva i due tentacoli davanti sopra l'elmo; fermi; a 0,37 schiantano insieme e dal vetro scattano gli altri tre
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.305, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.305, 0], [0.37, 1], [0.62, 0.95], [0.90, 0], [1, 0]]), b = c([[0, 0], [0.37, 0], [0.41, 1], [0.47, 0], [0.52, 0.4], [0.57, 0], [1, 0]]), n = Math.sin(u * 60) * v;
      return { suolo: SUOLO, alza: [0, 0.055 * a - 0.03 * v + 0.012 * b, -0.10 * a + 0.12 * v], r: { bacino: [-9 * a + 9 * v, 0, 0], elmo: [-13 * a + 15 * v - 4 * b, 0, 3 * n], ...bracci((k, i) => (DAV(k) ? [80, 26, 10, -4, -26][i] * a + [30, 1, -7, -4, 5][i] * v + [5, 3, 0, 0, 0][i] * b : [0, 3, 0, 6, 14][i] * a), (k, i) => (DAV(k) ? (k ? 1 : -1) * [5, 2, 0, 0, 0][i] * v : 0)), ...gola((k, i) => [14 * a - [16, 13, 12, 10][i] * v, 7 * n * (i > 1), 0]) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.07 * w]); r.bacino = piu(r.bacino, [-6 * w, 5 * w, 5 * w]); r.elmo = piu(r.elmo, [-15 * w, 17 * w, 11 * w]); for (let k = 0; k < T; k++) r['t' + k + 4] = piu(r['t' + k + 4], [-34 * Math.cos(A[k]) * w, 0, 34 * Math.sin(A[k]) * w]); for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) r['g' + k + i] = piu(r['g' + k + i], [18 * w, 0, 0]); return b; }
    function caduta(t) { // i tentacoli cedono, l'elmo piomba giu', rotola sul fianco e dondola; quelli dal vetro si afflosciano per ultimi
      const c = c_(t), a = c([[0, 0], [150, 1], [420, 0.3], [700, 0]]), g = c([[0, 0], [130, -0.12], [460, 1], [530, 0.93], [600, 1]]), z = c([[0, 0], [380, 0.08], [760, 1], [900, 0.86], [1040, 1], [1160, 0.96], [1260, 1]]), m = dolce((t - 650) / 600), q = c([[0, 0], [200, 1], [900, 0.5], [1300, 0], [1500, 0]]);
      return { suolo: SUOLO, alza: [-0.03 * z, -0.185 * g, 0], r: { bacino: [0, 0, 9 * z], elmo: [-14 * a + 9 * z, 13 * z, 52 * z], ...bracci((k, i) => [30, -6, -9, 0, 0][i] * Math.max(0, g) + (i > 2 ? 26 * a : 0), (k, i) => 10 * q * Math.sin(t / 80 + k * 2 - i) + (4 + i * 5) * (k % 2 ? 1 : -1) * g), ...gola((k, i) => [-12 * a + 10 * m, 0, -[12, 10, 8, 5][i] * m]) } };
    }
    return { cosa: { corpo: 'emmerac', base: 'emmerac', pelle: { file: 'emmerac' }, pezzi: [] }, alto: 1.7, petto: 'bacino', fa: fabbrica({ arti: {}, attesa, corri, colpo, urto, caduta, falcata: 0.8 }) };
  })();

  /* ---------- Zhurak: cane scheletrico. Gira basso, si lancia, azzanna e scuote; la coda di chiavi gli sbatte dietro ---------- */
  const zhurak = (() => {
    const arti = { ad: ['spallaD', 'gomitoD', 'manoD'], as: ['spallaS', 'gomitoS', 'manoS'], pd: ['ancaD', 'ginocchioD', 'piedeD'], ps: ['ancaS', 'ginocchioS', 'piedeS'] };
    const M = { ad: [-0.092, -0.440, 0.090], as: [0.092, -0.440, 0.090], pd: [-0.090, -0.310, -0.310], ps: [0.090, -0.310, -0.310] };
    const zampe = (f, punta = () => 0) => Object.fromEntries(Object.keys(M).map((k) => [k, { m: piu(M[k], f(k)), polo: [k[1] === 'd' ? -0.25 : 0.25, 0, k[0] === 'a' ? -1 : 1], punta: [punta(k), 0, 0], loc: 0 }]));
    const coda = (x, y) => Object.fromEntries([0, 1, 2, 3, 4].map((i) => ['coda' + i, [x(i), y(i), 0]])), mazzo = (x, z) => ({ mazzo0: [x, 0, z - 6], mazzo1: [x * 1.2, 0, z + 6], mazzo2: [x * 1.5, 0, z * 1.4] });
    const orecchie = (x) => ({ orecchioD: [x, 0, -x * 0.3], orecchioS: [x, 0, x * 0.3] });
    function attesa(ms, seme) { // ansima, annusa il pavimento, poi alza la testa di scatto; le chiavi dondolano
      const t = ms / 1000 + seme * 2.3, r = Math.sin(t * 4.2), q = Math.sin(t * 1.3), an = dolce((Math.sin(t * 0.55) + 0.25) * 2.2), g = Math.sin(t * 7) * an;
      return { alza: [0.005 * Math.sin(t * 0.8), 0.004 * r - 0.012 * an, 0], r: { bacino: [2 * an, 0, 1.5 * q], petto: [1.2 * r + 4 * an, 3 * Math.sin(t * 0.6), 0], collo: [4 + 30 * an, 11 * Math.sin(t * 0.7), 0], testa: [4 - 9 * an + 2 * g, 8 * Math.sin(t * 0.7 - 0.5) + 3 * g, 5 * q], mandibola: [9 + 5 * r * (1 - an), 0, 0], ...orecchie(9 * Math.max(0, Math.sin(t * 2.1)) ** 8), ...coda((i) => 3 * Math.sin(t * 1.4 - i * 0.6), (i) => 7 * Math.sin(t * 1.1 - i * 0.6)), ...mazzo(7 * Math.sin(t * 2.3), 9 * Math.sin(t * 1.9)) }, arti: zampe(() => [0, 0, 0]) };
    }
    function corri(c, passo) { // galoppo: si raccoglie e si distende, dietro spingono insieme
      const f = ((c % 1) + 1) % 1, w = f * 2 * Math.PI, S = Math.min(0.46, passo * 0.55), h = Math.cos(w - 0.6), g = Math.sin(w - 0.6), F = { pd: f, ps: f + 0.09, ad: f + 0.50, as: f + 0.60 };
      return { alza: [0, 0.012 + 0.030 * g, 0], r: { bacino: [9 * h, 0, 0], petto: [-13 * h, 0, 3 * Math.sin(w)], collo: [12 + 8 * h, 0, 0], testa: [-8 - 5 * h, 0, 0], mandibola: [17 + 6 * g, 0, 0], ...orecchie(-34), ...coda((i) => 9 * Math.sin(w - 1 - i * 0.7) + (i ? 2 : -9), (i) => 6 * Math.sin(w - i * 0.5)), ...mazzo(26 * Math.sin(w - 2.4), 14 * Math.sin(w - 1)) }, arti: zampe((k) => { const z = zampa(F[k], S, 0.13, 0.42); return [0, z[0], z[1] + (k[0] === 'p' ? 0.05 : 0.02)]; }, (k) => (zampa(F[k], S, 0.13, 0.42)[0] > 0.02 ? 30 : 0)) };
    }
    function colpo(u) { // si acquatta coi denti scoperti, resta; a 0,37 la bocca si chiude; scuote la testa tre volte e molla
      const c = c_(u), a = c([[0, 0], [0.22, 1], [0.305, 1.06], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.305, 0], [0.37, 1], [0.66, 0.94], [0.88, 0], [1, 0]]), sal = c([[0, 0], [0.305, 0], [0.34, 1], [0.37, 0.7], [0.46, 0], [1, 0]]), m = c([[0, 9], [0.22, 24], [0.305, 28], [0.345, 48], [0.372, 5], [0.64, 5], [0.74, 24], [1, 9]]), o = Math.sin((u - 0.38) * 58) * c([[0, 0], [0.38, 0], [0.43, 1], [0.60, 0.8], [0.68, 0], [1, 0]]);
      return { alza: [0, -0.075 * a + 0.05 * sal - 0.015 * v, -0.13 * a + 0.20 * v], r: { bacino: [-8 * a + 7 * v, 0, 4 * o], petto: [11 * a - 10 * v, 9 * o, 0], collo: [21 * a - 7 * v, 13 * o, 0], testa: [-15 * a - 4 * v, 12 * o, 17 * o], mandibola: [m, 0, 0], ...orecchie(-40 * Math.min(1, a + v)), ...coda((i) => -7 * a + 9 * v - 2 * i * v, (i) => 6 * Math.sin(u * 60 - i) * (a + v)), ...mazzo(24 * Math.sin(u * 40) * (a + v), 26 * o) }, arti: zampe((k) => (k[0] === 'a' ? [0, 0.12 * sal, -0.02 * a + 0.20 * v] : [0, 0.02 * sal, 0.05 * v])) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.05 * w, -0.08 * w]); r.bacino = piu(r.bacino, [-6 * w, 9 * w, 8 * w]); r.petto = piu(r.petto, [-6 * w, 13 * w, 5 * w]); r.collo = piu(r.collo, [-16 * w, 20 * w, 0]); r.testa = piu(r.testa, [-12 * w, 14 * w, 16 * w]); r.mandibola = piu(r.mandibola, [28 * w, 0, 0]); for (let i = 0; i < 5; i++) r['coda' + i] = piu(r['coda' + i], [13 * w, 0, 0]); Object.assign(r, orecchie(-40 * w), mazzo(-30 * w, 22 * w)); return b; }
    function caduta(t) { // le zampe davanti cedono, rotola sul fianco, le zampe si tendono e tremano; le chiavi arrivano a terra per ultime
      const c = c_(t), a = c([[0, 0], [130, 1], [420, 0.3], [700, 0]]), g = c([[0, 0], [160, 0.12], [560, 1], [640, 0.94], [720, 1]]), z = dolce((t - 220) / 420), tr = Math.sin(t / 26) * c([[0, 0], [700, 0], [780, 1], [1150, 0.3], [1350, 0], [1500, 0]]), q = c([[0, 0], [420, 0], [860, 1], [930, 0.85], [1010, 1], [1500, 1]]);
      return { alza: [-0.02 * g, -0.365 * g, 0.03 * g], r: { bacino: [0, 0, 84 * g], petto: [10 * a, -5 * g, 0], collo: [16 * a, -6 * g, 12 * g], testa: [-14 * a, 0, 9 * g], mandibola: [9 + 24 * a + 9 * g, 0, 0], ...orecchie(-22 * g), ...coda((i) => [-20, -14, 10, 14, 10][i] * q, (i) => [6, 4, 0, 0, 0][i] * q), ...mazzo(12 * q, -30 * q) },
        arti: Object.fromEntries(Object.entries(zampe((k) => { const s = k[1] === 'd' ? -1 : 1, d = k[0] === 'a'; return [z * (s * 0.02), (0.055 + 0.012 * tr) * z, z * (d ? 0.13 : 0.02) + (k === 'pd' || k === 'as' ? 0.05 * z : 0)]; })).map(([k, q_]) => [k, { ...q_, loc: z }])) };
    }
    return { cosa: { corpo: 'zhurak', base: 'zhurak', pelle: { file: 'zhurak' }, pezzi: [] }, alto: 1.5, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 1.0 }) };
  })();

  /* ---------- Ael: millepiedi di anelli. Si leva come un serpente, apre la tenaglia e la chiude ---------- */
  const ael = (() => {
    const DAV = ['d0', 'd1', 'd2', 'd3', 'd4'], DIE = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5'], TUTTI = [...DAV, 'bacino', ...DIE], SUOLO = { y: -0.37, ossa: /^c\d/ };
    /* ogni zampa: avanti/indietro e su/giu', con un tempo suo lungo il corpo */
    const zampe = (av, su) => { const o = {}; TUTTI.forEach((n, i) => { o['z' + n + 'D'] = [0, av(i, 0), -su(i, 0)]; o['z' + n + 'S'] = [0, -av(i, 1), su(i, 1)]; }); return o; };
    const coda = (y, x = () => 0) => Object.fromEntries(DIE.map((n, i) => [n, [x(i), y(i), 0]])), ten = (x) => ({ ganasciaD: [0, -x, 0], ganasciaS: [0, x, 0] });
    const busto = (x, y = () => 0, z = () => 0) => Object.fromEntries(DAV.map((n, i) => [n, [x(i), y(i), z(i)]]));
    function attesa(ms, seme) { // ondeggia da un lato all'altro, gli anelli si passano il movimento; la tenaglia prova la presa
      const t = ms / 1000 + seme * 2.5, sc = Math.max(0, Math.sin(t * 0.8)) ** 10, o = (i) => Math.sin(t * 0.9 - i * 0.45);
      return { suolo: SUOLO, alza: [0.006 * Math.sin(t * 0.7), 0.004 * Math.sin(t * 1.6), -0.13], r: { ...busto((i) => 2.2 * Math.sin(t * 1.1 - i * 0.6), (i) => 3 * o(i), (i) => 3 * o(i)), testa: [5 + 4 * Math.sin(t * 1.1 - 2), 11 * Math.sin(t * 0.6), -7 * o(5)], ...ten(9 + 13 * sc + 3 * Math.sin(t * 2.2)), ...coda((i) => 3 * Math.sin(t * 0.8 - i * 0.7)), ...zampe((i, s) => 7 * Math.sin(t * 2.3 - i * 0.8 + s * 2), (i, s) => (i > 1 && i < 5 ? 8 * Math.sin(t * 3 - i * 0.9 + s * 1.5) : 0)) } };
    }
    function corri(c) { // si abbassa e scorre: l'onda delle zampe risale il corpo
      const w = c * 2 * Math.PI, h = Math.sin(w * 2);
      return { suolo: SUOLO, alza: [0, 0.006 * h, -0.13], r: { ...busto((i) => [3, 7, 9, 6, 3][i] + 1.5 * h, (i) => 6 * Math.sin(w - i * 0.5)), testa: [-22, -8 * Math.sin(w - 2.2), 0], ...ten(17 + 6 * h), ...coda((i) => 11 * Math.sin(w + 0.7 + i * 0.75)), ...zampe((i, s) => 24 * Math.sin(w * 3 + i * 0.85 + s * Math.PI), (i, s) => 15 * Math.max(0, Math.cos(w * 3 + i * 0.85 + s * Math.PI))) } };
    }
    function colpo(u) { // si leva e si inarca, tenaglia spalancata, zampe aperte; a 0,37 e' addosso e la tenaglia scatta; stringe a strappi
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.305, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.305, 0], [0.37, 1], [0.64, 0.95], [0.90, 0], [1, 0]]), m = c([[0, 9], [0.24, 46], [0.345, 52], [0.372, -5], [0.47, -5], [0.50, 5], [0.54, -5], [0.60, 4], [0.64, -5], [0.76, 22], [1, 9]]), o = Math.sin((u - 0.38) * 46) * c([[0, 0], [0.38, 0], [0.44, 1], [0.62, 0.7], [0.70, 0], [1, 0]]);
      return { suolo: SUOLO, alza: [0, 0.015 * a, -0.13 - 0.06 * a + 0.12 * v], r: { ...busto((i) => [-9, -9, -7, -6, -5][i] * a + [8, 13, 17, 16, 12][i] * v, (i) => 3 * o, (i) => 3 * o), testa: [16 * a - 46 * v, 9 * o, 13 * o], ...ten(m), ...coda((i) => (i % 2 ? 7 : -7) * a + (i % 2 ? -4 : 4) * v), ...zampe((i, s) => (i > 1 && i < 5 ? 30 * v - 12 * a : 0), (i, s) => (i > 1 && i < 5 ? 30 * a - 14 * v + 6 * Math.sin(u * 70 + i + s) * v : 0)) } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, 0, -0.06 * w]); DAV.forEach((n, i) => { r[n] = piu(r[n], [-6 * w, 3 * w, 5 * w]); }); r.testa = piu(r.testa, [-13 * w, 12 * w, 14 * w]); Object.assign(r, ten(9 + 32 * w)); TUTTI.forEach((n) => { r['z' + n + 'D'] = piu(r['z' + n + 'D'], [0, 0, -16 * w]); r['z' + n + 'S'] = piu(r['z' + n + 'S'], [0, 0, 16 * w]); }); return b; }
    function caduta(t) { // si contorce, crolla avanti di lato e si arrotola; gli anelli si fermano uno dopo l'altro
      const c = c_(t), a = c([[0, 0], [150, 1], [400, 0.2], [620, 0]]), g = c([[0, 0], [150, -0.06], [560, 1], [620, 0.94], [690, 1]]), e = (i) => dolce((t - 420 - i * 80) / 520), z = c([[0, 0], [250, 1], [800, 0.7], [1300, 0], [1500, 0]]);
      return { suolo: { y: -0.385, ossa: /^(c\d|d\d|testa)/ }, alza: [0, -0.055 * g, -0.13], r: { ...busto((i) => -8 * a + [9, 16, 25, 24, 10][i] * g, (i) => 13 * e(i) * (i > 1 ? 1.4 : 0.6), (i) => 4 * g), testa: [-20 * a - 4 * g, 24 * e(5), 10 * g], ...ten(9 + 40 * a + 21 * g), ...coda((i) => -21 * e(i) + 6 * z * Math.sin(t / 60 - i)), ...zampe((i, s) => 16 * z * Math.sin(t / 45 + i * 1.3 + s * 2) + 14 * e(i % 6), (i, s) => 26 * z * Math.abs(Math.sin(t / 60 + i + s)) + (s ? 1 : 0.4) * 24 * e(i % 6)) } };
    }
    return { cosa: { corpo: 'ael', base: 'ael', pelle: { file: 'ael' }, pezzi: [] }, alto: 1.55, petto: 'd3', fa: fabbrica({ arti: {}, attesa, corri, colpo, urto, caduta, falcata: 0.9 }) };
  })();

  /* ---------- Vorgul: gigante cieco a quattro braccia. Leva i pugni incatenati e li abbatte; le braccia basse arrivano dopo ---------- */
  const vorgul = (() => {
    const arti = { ad: ['ancaD', 'ginocchioD', 'piedeD'], as: ['ancaS', 'ginocchioS', 'piedeS'] }, M = { ad: [-0.155, -0.452, -0.040], as: [0.155, -0.452, -0.040] };
    const gambe = (f, punta = () => 0) => Object.fromEntries(['ad', 'as'].map((k) => [k, { m: piu(M[k], f(k)), polo: [k === 'ad' ? -0.35 : 0.35, 0, 1], punta: [punta(k), 0, 0], loc: 0 }]));
    /* braccia(q, alza, apri, gomito, diff): gradi in avanti, in fuori, piegamento; diff = differenza fra destra e sinistra */
    const br = (q, x, ap, go, d = 0, ma = 0) => ({ [q + '0D']: [-x - d, 0, -ap], [q + '0S']: [-x + d, 0, ap], [q + '1D']: [-go, 0, 0], [q + '1S']: [-go, 0, 0], [q + '2D']: [ma, 0, 0], [q + '2S']: [ma, 0, 0] });
    const cat = (x, z = 0, d = 0) => ({ cat0D: [x + d, 0, -z], cat0S: [x - d, 0, z], cat1D: [x * 1.3 + d, 0, -z], cat1S: [x * 1.3 - d, 0, z] });
    function attesa(ms, seme) { // respira a fatica sotto il ceppo; non vede: gira la testa ad ascoltare, le mani basse tastano
      const t = ms / 1000 + seme * 2.4, r = Math.sin(t * 1.4), o = Math.sin(t * 0.7), as = Math.sin(t * 0.5);
      return { alza: [0.010 * o, 0.007 * r, 0], r: { bacino: [0, 0, 1.5 * o], vita: [2 + 1.5 * r, 3 * as, 0], petto: [3 - 2.5 * r, 4 * as, -2 * o], testa: [5 + 2 * r, 15 * Math.sign(as) * Math.min(1, Math.abs(as) * 2.4), 6 * o], mandibola: [5 + 5 * r, 0, 0], ...br('a', 4 + 3 * r, 3 + 2 * r, 8, 3 * o), ...br('b', 9 + 11 * Math.sin(t * 1.1), 6 * Math.sin(t * 0.8), 9 + 9 * Math.sin(t * 1.3), 12 * Math.sin(t * 0.9), 8 * Math.sin(t * 2)), ...cat(4 * Math.sin(t * 1.6), 3, 5 * Math.sin(t * 1.2)) }, arti: gambe(() => [0, 0, 0]) };
    }
    function corri(c, passo) { // passo pesante e dondolante, le catene strascicano
      const f = ((c % 1) + 1) % 1, w = f * 2 * Math.PI, S = Math.min(0.32, passo * 0.5), g = Math.sin(w), h = Math.cos(2 * w), P = { ad: zampa(f, S, 0.09, 0.6), as: zampa(f + 0.5, S, 0.09, 0.6) };
      return { alza: [0.030 * Math.cos(w - 0.4), 0.010 + 0.016 * h, 0], r: { bacino: [3, -7 * g, 6 * Math.cos(w - 0.4)], vita: [8, 5 * g, -4 * Math.cos(w - 0.4)], petto: [8 + 2 * h, 9 * g, -4 * Math.cos(w - 0.4)], testa: [-4, -8 * g, 0], mandibola: [9 + 4 * h, 0, 0], ...br('a', 6, 9, 16, 25 * g), ...br('b', 16, 6, 18, -17 * g), ...cat(13 * h, 6, 18 * Math.sin(w - 0.9)) }, arti: gambe((k) => [0, P[k][0], P[k][1]], (k) => (P[k][0] > 0.02 ? 16 : 0)) };
    }
    function colpo(u) { // leva i due pugni alti sopra il ceppo, urla, fermo; a 0,37 li abbatte insieme; le mani basse serrano subito dopo
      const c = c_(u), a = c([[0, 0], [0.23, 1], [0.285, 1.03], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.285, 0], [0.37, 1], [0.60, 0.95], [0.90, 0], [1, 0]]), b = c([[0, 0], [0.37, 0], [0.41, 1], [0.48, 0], [1, 0]]), p = c([[0, 0], [0.24, 1], [0.37, 0.8], [0.45, -0.4], [0.62, -0.3], [0.90, 0], [1, 0]]);
      return { alza: [0, 0.035 * a - 0.075 * v + 0.014 * b, -0.07 * a + 0.10 * v], r: { bacino: [-4 * a + 9 * v, 0, 0], vita: [-10 * a + 19 * v, 0, 0], petto: [-13 * a + 18 * v - 3 * b, 0, 0], testa: [-15 * a - 13 * v + 7 * b, 0, 0], mandibola: [5 + 25 * a + 10 * v, 0, 0], ...br('a', 142 * a + 57 * v, 10 * a - 12 * v, 44 * a + 13 * v - 6 * b, 0, -14 * a), ...br('b', 12 * Math.abs(p) + 18 * v, 42 * p, 12 + 20 * v), ...cat(34 * a - 20 * v + 14 * b, 8) }, arti: gambe((k) => [(k === 'ad' ? -1 : 1) * 0.02 * v, 0, 0]) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.06 * w]); r.vita = piu(r.vita, [-8 * w, 7 * w, 4 * w]); r.petto = piu(r.petto, [-9 * w, 11 * w, 5 * w]); r.testa = piu(r.testa, [-13 * w, 14 * w, 12 * w]); r.mandibola = piu(r.mandibola, [24 * w, 0, 0]); for (const q of 'ab') { r[q + '0D'] = piu(r[q + '0D'], [-15 * w, 0, -24 * w]); r[q + '0S'] = piu(r[q + '0S'], [-15 * w, 0, 24 * w]); r[q + '1D'] = piu(r[q + '1D'], [-24 * w, 0, 0]); r[q + '1S'] = piu(r[q + '1S'], [-24 * w, 0, 0]); } Object.assign(r, cat(-34 * w, 16 * w)); return b; }
    function caduta(t) { // cade in ginocchio, il ceppo lo tira avanti; piomba a faccia in giu' e rimbalza sul ferro
      const c = c_(t), a = c([[0, 0], [140, 1], [420, 0.3], [650, 0]]), k = c([[0, 0], [90, 0], [400, 1], [1500, 1]]), g = c([[0, 0], [380, 0.06], [800, 1], [860, 0.95], [930, 1]]), e = dolce((t - 780) / 420);
      return { suolo: { y: -0.475, ossa: /^cat/ }, alza: [0, -0.150 * k - 0.085 * g, -0.02 * k - 0.10 * g], r: { bacino: [-4 * a + 10 * k + 46 * g, 0, 5 * g], vita: [-8 * a + 15 * g, 0, 0], petto: [-8 * a + 9 * g, 5 * g, 0], testa: [-15 * a + 12 * k - 24 * g, 0, 13 * e], mandibola: [5 + 26 * a + 8 * g, 0, 0], ...br('a', 24 * a - 12 * k + 72 * g, 22 * a + 34 * g, 12 + 26 * g, 7 * g, -30 * g), ...br('b', 20 * a + 84 * g, 26 * a + 58 * g, 10 + 8 * g, -6 * g), ...cat(-20 * a - 34 * g, 14 * g) }, arti: gambe((q) => [(q === 'ad' ? -1 : 1) * 0.03 * k, 0.012 * g, -0.13 * k - 0.10 * g], () => 62 * k) };
    }
    return { cosa: { corpo: 'vorgul', base: 'vorgul', pelle: { file: 'vorgul' }, pezzi: [] }, alto: 1.85, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.85 }) };
  })();

  /* ---------- Ithrenn: ragno di catene. Il corpo pende in mezzo alle zampe; leva quelle davanti e le pianta come arpioni ---------- */
  const ithrenn = (() => {
    const N = 8, A = Array.from({ length: N }, (_, k) => 2 * Math.PI * (k + 0.5) / N), R = (k) => 0.470 + 0.045 * ((k * 5) % 3) / 2, DAV = (k) => k === 0 || k === 7, FASE = (k) => (k % 2) * 0.5 + 0.04 * k;
    const arti = Object.fromEntries(A.map((_, k) => ['l' + k, [`l${k}0`, `l${k}1`, `l${k}2`]])), M = A.map((a, k) => [Math.sin(a) * R(k), -0.430, Math.cos(a) * R(k)]);
    const zampe = (f, polo = 1, punta = () => 0) => Object.fromEntries(A.map((a, k) => { const q = punta(k); return ['l' + k, { m: piu(M[k], f(k)), polo: [Math.sin(a) * 0.55, polo, Math.cos(a) * 0.55], punta: [-q * Math.cos(a), 0, q * Math.sin(a)], loc: 0 }]; }));
    const fili = (f) => { const o = {}; for (let k = 0; k < 8; k++) for (let i = 0; i < 3; i++) o['u' + k + i] = f(k, i); return o; };
    const corpo = (x, z, y = 0) => ({ petto: [x, y, z], ventre: [x * 0.8, y * 0.5, z * 0.9], gambe: [x * 0.8, 0, z * 0.9] }); // il prigioniero pende: segue in ritardo
    function attesa(ms, seme) { // il corpo dondola appeso, le catene sottili tintinnano; ogni tanto una zampa si stacca e tasta
      const t = ms / 1000 + seme * 2.9, r = Math.sin(t * 0.8), o = Math.sin(t * 1.1), sc = Math.max(0, Math.sin(t * 0.45)) ** 30, tk = Math.floor(t * 0.45 / (2 * Math.PI)) % N;
      return { alza: [0.012 * Math.sin(t * 0.6), 0.016 * r, 0.006 * o], r: { bacino: [1.5 * o, 3 * Math.sin(t * 0.4), 1.5 * r], ...corpo(4 * Math.sin(t * 1.1 - 0.7), 5 * Math.sin(t * 0.8 - 0.7), 4 * Math.sin(t * 0.5)), testa: [6 * Math.sin(t * 0.7) + 24 * sc * Math.sin(t * 24), 14 * Math.sin(t * 0.45), 9 * Math.sin(t * 0.6)], mandibola: [6 + 5 * o, 0, 0], ...fili((k, i) => [5 * Math.sin(t * 1.5 + k * 1.3 - i * 0.7), 0, 5 * Math.sin(t * 1.2 + k * 2.1 - i * 0.7)]) }, arti: zampe((k) => { const l = Math.max(0, Math.sin(t * 0.9 + k * 2.4)) ** 14; return [0, 0.075 * l, 0.03 * l]; }) };
    }
    function corri(c, passo) { // alto e svelto: quattro zampe a terra e quattro in volo, il corpo pende e va in ritardo
      const f = ((c % 1) + 1) % 1, w = f * 2 * Math.PI, S = Math.min(0.42, passo * 0.5), h = Math.cos(2 * w), g = Math.sin(w), Z = A.map((_, k) => zampa(f + FASE(k), S, 0.15, 0.55));
      return { alza: [0.012 * g, 0.012 + 0.018 * h, 0], r: { bacino: [5 + 2 * h, 0, 3 * g], ...corpo(12 + 4 * h, -5 * Math.sin(w - 0.8)), testa: [-14, 0, 5 * g], mandibola: [12, 0, 0], ...fili((k, i) => [9 + 6 * Math.sin(2 * w - i * 0.8 + k), 0, 7 * Math.sin(w - i * 0.8 + k)]) }, arti: zampe((k) => [0, Z[k][0], Z[k][1]]) };
    }
    function colpo(u) { // si impenna, le due zampe davanti alte sopra tutto, il corpo si tende; a 0,37 le pianta e tutte le catene frustano avanti
      const c = c_(u), a = c([[0, 0], [0.25, 1], [0.305, 1.03], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.305, 0], [0.37, 1], [0.62, 0.96], [0.90, 0], [1, 0]]), b = c([[0, 0], [0.37, 0], [0.41, 1], [0.48, 0], [1, 0]]), o = Math.sin(u * 62) * v;
      return { alza: [0, 0.075 * a - 0.055 * v + 0.012 * b, -0.10 * a + 0.13 * v], r: { bacino: [-15 * a + 13 * v, 0, 0], ...corpo(-9 * a + 17 * v, 2 * o), testa: [-19 * a - 10 * v, 0, 9 * o], mandibola: [6 + 32 * a + 18 * v, 0, 0], ...fili((k, i) => [14 * a - [38, 14, 8][i] * v, 0, 4 * o * (i + 1)]) }, arti: zampe((k) => (DAV(k) ? [(k ? 1 : -1) * 0.05 * v, 0.98 * a, 0.02 * a + 0.20 * v] : k === 1 || k === 6 ? [0, 0.10 * a, 0.05 * v] : [0, 0, 0]), 1, (k) => (DAV(k) ? 60 * a - 16 * v : 0)) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.03 * w, -0.07 * w]); r.bacino = piu(r.bacino, [-8 * w, 6 * w, 6 * w]); r.petto = piu(r.petto, [15 * w, 12 * w, 0]); r.ventre = piu(r.ventre, [12 * w, 0, 0]); r.testa = piu(r.testa, [-28 * w, 12 * w, 10 * w]); r.mandibola = piu(r.mandibola, [30 * w, 0, 0]); for (let k = 0; k < 8; k++) for (let i = 0; i < 3; i++) r['u' + k + i] = piu(r['u' + k + i], [15 * w, 0, 0]); return b; }
    function caduta(t) { // le zampe perdono la tensione una a una, l'anello precipita, il corpo si piega a terra e le catene gli cadono addosso
      const c = c_(t), a = c([[0, 0], [150, 1], [450, 0.3], [700, 0]]), g = c([[0, 0], [160, -0.05], [620, 1], [690, 0.95], [770, 1]]), e = (k) => dolce((t - 260 - (k * 3 % N) * 45) / 430), m = dolce((t - 230) / 400);
      return { alza: [0.02 * g, -0.490 * g, 0], r: { bacino: [-9 * a, 9 * g, 7 * g], petto: [-10 * a - 56 * m, 0, 8 * m], ventre: [-30 * m, 0, 4 * m], gambe: [-6 * m, 0, 0], testa: [-18 * a - 14 * m, 0, 22 * m], mandibola: [6 + 34 * a + 14 * m, 0, 0], ...fili((k, i) => { const s = 2 * Math.PI * k / 8 + 0.2 + 0.25, f = [58, 22, 12][i] * m; return [-f * Math.cos(s), 0, f * Math.sin(s)]; }) }, arti: zampe((k) => { const q = e(k), s = A[k]; return [Math.sin(s) * 0.05 * q, 0.005 * q, Math.cos(s) * 0.05 * q]; }, 1 - 0.75 * g, (k) => 62 * e(k)) };
    }
    return { cosa: { corpo: 'ithrenn', base: 'ithrenn', pelle: { file: 'ithrenn' }, pezzi: [] }, alto: 2.1, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.95 }) };
  })();

  /* ---------- Veth: lupo di pergamena. Le pagine sulla schiena si aprono a ventaglio, poi salta e chiude le fauci; morto, si affloscia come una pelle vuota ---------- */
  const veth = (() => {
    const arti = { ad: ['spallaD', 'gomitoD', 'manoD'], as: ['spallaS', 'gomitoS', 'manoS'], pd: ['ancaD', 'ginocchioD', 'piedeD'], ps: ['ancaS', 'ginocchioS', 'piedeS'] };
    const M = { ad: [-0.120, -0.440, 0.100], as: [0.120, -0.440, 0.100], pd: [-0.108, -0.310, -0.315], ps: [0.108, -0.310, -0.315] };
    const zampe = (f, punta = () => 0, polo = 0) => Object.fromEntries(Object.keys(M).map((k) => { const s = k[1] === 'd' ? -1 : 1; return [k, { m: piu(M[k], f(k, s)), polo: [s * (0.25 + polo * 2), polo * 0.6, (k[0] === 'a' ? -1 : 1) * (1 - polo * 0.6)], punta: [punta(k), 0, 0], loc: 0 }]; }));
    const pag = (x, z = () => 0) => Object.fromEntries([0, 1, 2, 3].map((i) => ['pag' + i, [x(i), 0, z(i)]])), coda = (x, y) => Object.fromEntries([0, 1, 2, 3].map((i) => ['coda' + i, [x(i), y(i), 0]]));
    function attesa(ms, seme) { // fermo, la testa bassa che segue; un brivido corre lungo le pagine
      const t = ms / 1000 + seme * 2.6, r = Math.sin(t * 1.7), q = Math.sin(t * 0.6), br = (i) => { const k = (t * 0.5 - i * 0.07) % 1; return k < 0.16 ? Math.sin(k / 0.16 * Math.PI) : 0; };
      return { alza: [0.006 * q, 0.005 * r, 0], r: { bacino: [0, 0, 1.5 * q], petto: [1.5 * r, 4 * q, 0], collo: [15 + 2 * r, 9 * Math.sin(t * 0.6 - 0.4), 0], testa: [-7 - 2 * r, 9 * Math.sin(t * 0.6 - 0.8), 11 * Math.sin(t * 0.37)], mandibola: [6 + 5 * r, 0, 0], ...pag((i) => 4 * Math.sin(t * 1.7 - i * 0.6) - 17 * br(3 - i), (i) => 3 * Math.sin(t * 1.1 + i)), ...coda((i) => 4 * Math.sin(t * 1.1 - i * 0.7), (i) => 9 * Math.sin(t * 0.8 - i * 0.7)) }, arti: zampe(() => [0, 0, 0]) };
    }
    function corri(c, passo) { // falcate lunghe e basse; le pagine sbattono col vento
      const f = ((c % 1) + 1) % 1, w = f * 2 * Math.PI, S = Math.min(0.46, passo * 0.55), h = Math.cos(w - 0.6), g = Math.sin(w - 0.6), F = { pd: f, ps: f + 0.10, ad: f + 0.50, as: f + 0.62 };
      return { alza: [0, 0.006 + 0.028 * g, 0], r: { bacino: [8 * h, 0, 0], petto: [-12 * h, 0, 3 * Math.sin(w)], collo: [20 + 7 * h, 0, 0], testa: [-16 - 5 * h, 0, 0], mandibola: [15 + 6 * g, 0, 0], ...pag((i) => -20 + 9 * Math.sin(w * 3 - i), (i) => 7 * Math.sin(w * 2 - i)), ...coda((i) => (i ? -5 : -34) + 10 * Math.sin(w - 1 - i * 0.8), (i) => 8 * Math.sin(w - i * 0.6)) }, arti: zampe((k) => { const z = zampa(F[k], S, 0.13, 0.42); return [0, z[0], z[1] + (k[0] === 'p' ? 0.05 : 0.02)]; }, (k) => (zampa(F[k], S, 0.13, 0.42)[0] > 0.02 ? 30 : 0)) };
    }
    function colpo(u) { // si abbassa e le pagine si drizzano; fermo; a 0,37 e' addosso dall'alto e le fauci si chiudono; strappa di lato
      const c = c_(u), a = c([[0, 0], [0.23, 1], [0.305, 1.06], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.305, 0], [0.37, 1], [0.60, 0.94], [0.88, 0], [1, 0]]), sal = c([[0, 0], [0.305, 0], [0.34, 1], [0.37, 0.7], [0.46, 0], [1, 0]]), m = c([[0, 6], [0.23, 32], [0.305, 38], [0.345, 56], [0.372, 3], [0.60, 3], [0.72, 24], [1, 6]]), t = c([[0, 0], [0.42, 0], [0.50, 1], [0.58, 0.8], [0.84, 0], [1, 0]]);
      return { alza: [0, -0.085 * a + 0.07 * sal, -0.12 * a + 0.20 * v], r: { bacino: [-6 * a + 5 * v, 0, 5 * t], petto: [13 * a - 12 * v, 11 * t, 5 * t], collo: [15 - 10 * a + 9 * v - 13 * t, 23 * t, 0], testa: [-7 - 12 * a + 6 * v - 9 * t, 16 * t, 26 * t], mandibola: [m, 0, 0], ...pag((i) => 30 * a - 28 * v + 5 * Math.sin(u * 90 + i) * a, (i) => 5 * Math.sin(u * 70 + i * 2) * (a + v)), ...coda((i) => (i ? 0 : -42 * a) - 8 * v, (i) => 9 * Math.sin(u * 40 - i) * a) }, arti: zampe((k) => (k[0] === 'a' ? [0, 0.15 * sal, -0.02 * a + 0.21 * v] : [0, 0.02 * sal, 0.05 * v])) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.04 * w, -0.08 * w]); r.bacino = piu(r.bacino, [-5 * w, 8 * w, 7 * w]); r.petto = piu(r.petto, [-7 * w, 12 * w, 6 * w]); r.collo = piu(r.collo, [-24 * w, 17 * w, 0]); r.testa = piu(r.testa, [-9 * w, 14 * w, 17 * w]); r.mandibola = piu(r.mandibola, [28 * w, 0, 0]); for (let i = 0; i < 4; i++) r['pag' + i] = piu(r['pag' + i], [-30 * w, 0, 12 * w]); return b; }
    function caduta(t) { // le zampe scivolano in fuori tutte e quattro, cade di pancia; le pagine si posano una dopo l'altra
      const c = c_(t), a = c([[0, 0], [130, 1], [400, 0.3], [650, 0]]), g = c([[0, 0], [120, -0.10], [500, 1], [570, 0.93], [650, 1]]), x = Math.max(0, g), e = (i) => c([[0, 0], [380 + 90 * i, 0], [760 + 100 * i, 1], [830 + 100 * i, 0.9], [910 + 100 * i, 1], [1500, 1]]), k = dolce((t - 420) / 420);
      return { alza: [0, -0.300 * g, 0.02 * g], r: { bacino: [-3 * g, 0, 5 * g], petto: [-13 * a - 4 * g, 6 * g, -4 * g], collo: [15 - 20 * a + 11 * k, 12 * k, 0], testa: [-7 - 14 * a + 4 * k, 13 * k, 27 * k], mandibola: [6 + 26 * a + 7 * k, 0, 0], ...pag((i) => -34 * e(i) - 10 * a, (i) => (i % 2 ? 46 : -46) * e(i)), ...coda((i) => [-26, 26, 24, 10][i] * k, (i) => 13 * k) }, arti: zampe((q, s) => [s * 0.17 * x, q[0] === 'p' ? -0.125 * x : 0.012 * x, (q[0] === 'a' ? 0.12 : -0.06) * x], (q) => (q[0] === 'p' ? 48 * x : 0), 0.9 * x) };
    }
    return { cosa: { corpo: 'veth', base: 'veth', pelle: { file: 'veth' }, pezzi: [] }, alto: 1.5, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 1.0 }) };
  })();

  /* ---------- Oroc: lumaca d'inchiostro su un timbro. Solleva il timbro, lo abbatte e sputa ---------- */
  const oroc = (() => {
    const O = 6, SUOLO = { y: -0.425, ossa: /^(collo|testa|bocca|o\d)/ };
    /* il timbro si inclina sul bordo: chi si alza davanti si appoggia dietro */
    const piatto = (g) => ({ y: Math.sin(Math.abs(g) * Math.PI / 180) * (g < 0 ? 0.345 : 0.350), r: [g, 0, 0] });
    const steli = (f) => { const o = {}; for (let k = 0; k < O; k++) { const q = f(k); o[`o${k}0`] = q; o[`o${k}1`] = q.map((v) => v * 1.3); } return o; };
    const collo = (x, y = 0, z = 0) => ({ collo0: [x, y * 0.4, z * 0.4], collo1: [x, y * 0.6, z * 0.6], collo2: [x * 0.8, y, z] });
    function attesa(ms, seme) { // gli steli guardano ognuno per conto suo; il collo ondeggia, il corpo si gonfia
      const t = ms / 1000 + seme * 2.7, r = Math.sin(t * 1.0), o = Math.sin(t * 0.6);
      return { suolo: SUOLO, alza: [0, 0, 0], r: { bacino: [0, 0, 0], mantello: [1.5 * r, 0, 1.2 * o], guscio: [-2.5 * r, 2 * o, 3 * Math.sin(t * 0.6 - 0.8)], ...collo(3 * r, 9 * o, 5 * Math.sin(t * 0.8)), testa: [-5 * r, 8 * Math.sin(t * 0.6 - 0.7), 0], bocca: [7 * Math.max(0, Math.sin(t * 1.9)), 0, 0], coda: [0, 6 * o, 0], ...steli((k) => [8 * Math.sin(t * (0.9 + 0.13 * k) + k * 2), 0, 9 * Math.sin(t * (0.7 + 0.17 * k) + k * 1.3)]) }, s: { mantello: [0, 0.006 * r, 0] } };
    }
    function corri(c) { // cammina timbrando: alza il davanti, si tira avanti, sbatte giu'
      const f = ((c % 1) + 1) % 1, a = c_(f)([[0, 0], [0.34, -17], [0.48, -15], [0.60, 0], [0.70, 5], [0.84, 3], [1, 0]]), b = c_(f)([[0, 0], [0.60, 0], [0.66, 1], [0.80, 0.2], [1, 0]]), p = piatto(a), w = f * 2 * Math.PI;
      return { suolo: SUOLO, alza: [0, p.y, 0], r: { bacino: p.r, mantello: [-a * 0.5 + 5 * b, 0, 0], guscio: [a * 0.5 - 8 * b, 0, 3 * Math.sin(w)], ...collo(9 - a * 0.7 + 9 * b, 0, 4 * Math.sin(w)), testa: [-13 - 9 * b, 0, 0], bocca: [8 * b, 0, 0], coda: [8 * b, 0, 0], ...steli((k) => [15 * Math.sin(w - 1.2 + k * 0.3) - 6, 0, 5 * Math.sin(w + k)]) }, s: { mantello: [0, -0.022 * b, 0] } };
    }
    function colpo(u) { // il timbro si leva davanti, il collo si carica indietro e si gonfia; a 0,37 sbatte e il collo frusta: l'inchiostro parte
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.305, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.305, 0], [0.37, 1], [0.58, 0.92], [0.88, 0], [1, 0]]), b = c([[0, 0], [0.37, 0], [0.41, 1], [0.48, 0.1], [0.53, 0.35], [0.60, 0], [1, 0]]), p = piatto(-25 * a + 2 * b);
      return { suolo: SUOLO, alza: [0, p.y, -0.04 * a + 0.03 * v], r: { bacino: p.r, mantello: [-6 * a + 11 * v, 0, 0], guscio: [9 * a - 9 * v - 5 * b, 0, 0], ...collo(-21 * a + 23 * v, 0, 0), testa: [14 * a - 52 * v, 0, 0], bocca: [-6 * a - 24 * v, 0, 0], coda: [-6 * a, 0, 0], ...steli((k) => [-20 * a + 24 * v + 13 * b * Math.sin(k * 2), 0, (k % 2 ? -1 : 1) * 9 * a + 11 * b * Math.cos(k * 3)]) }, s: { mantello: [0, 0.02 * a - 0.035 * b, 0], bocca: [0, 0, 0.02 * v] } };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; r.mantello = piu(r.mantello, [-7 * w, 0, 4 * w]); r.guscio = piu(r.guscio, [-7 * w, 5 * w, 7 * w]); for (const k of ['collo0', 'collo1', 'collo2']) r[k] = piu(r[k], [-13 * w, 6 * w, 6 * w]); r.testa = piu(r.testa, [15 * w, 8 * w, 0]); r.bocca = [18 * w, 0, 0]; for (let k = 0; k < O; k++) { r[`o${k}0`] = piu(r[`o${k}0`], [-22 * w, 0, 0]); r[`o${k}1`] = piu(r[`o${k}1`], [-40 * w, 0, 0]); } b.s = { mantello: [0, -0.03 * w, 0] }; return b; }
    function caduta(t) { // il collo si leva, poi si schianta oltre il bordo; gli steli si spengono uno alla volta, il guscio si adagia
      const c = c_(t), a = c([[0, 0], [160, 1], [420, 0.3], [650, 0]]), g = c([[0, 0], [180, -0.10], [620, 1], [680, 0.92], [760, 1]]), e = (k) => dolce((t - 480 - k * 95) / 340), z = c([[0, 0], [420, 0], [900, 1], [980, 0.9], [1070, 1], [1500, 1]]);
      return { suolo: { y: -0.445, ossa: SUOLO.ossa }, alza: [0, 0, 0], r: { bacino: [0, 0, 0], mantello: [-6 * a + 7 * g, 0, 0], guscio: [-5 * a, 0, 27 * z], ...collo(-13 * a + 38 * g, 13 * g, 9 * g), testa: [-20 * a - 9 * g, 0, 20 * g], bocca: [18 * a + 9 * g, 0, 0], coda: [4 * g, 9 * g, 0], ...steli((k) => [-16 * a + 34 * e(k), 0, (k % 2 ? -1 : 1) * 36 * e(k)]) }, s: { mantello: [0, -0.045 * g, 0], guscio: [0.02 * z, -0.055 * z, 0] } };
    }
    return { cosa: { corpo: 'oroc', base: 'oroc', pelle: { file: 'oroc' }, pezzi: [] }, alto: 1.65, petto: 'collo2', fa: fabbrica({ arti: {}, attesa, corri, colpo, urto, caduta, falcata: 0.6 }) };
  })();

  /* ---------- Lisaeu: civetta bendata. Spalanca le ali e le quattro mani nere scagliano l'inchiostro ---------- */
  const lisaeu = (() => {
    const arti = { ad: ['ancaD', 'ginocchioD', 'piedeD'], as: ['ancaS', 'ginocchioS', 'piedeS'] }, M = { ad: [-0.092, -0.452, 0.015], as: [0.092, -0.452, 0.015] };
    const gambe = (f, punta = () => 0, altro = {}) => Object.fromEntries(['ad', 'as'].map((k) => [k, { m: piu(M[k], f(k)), polo: [k === 'ad' ? -0.2 : 0.2, 0, -1], punta: [punta(k), 0, 0], loc: 0, ...altro }]));
    const ali = (su, av, g1, g2) => ({ ala0D: [0, av, -su], ala0S: [0, -av, su], ala1D: [0, av * 0.5, -g1], ala1S: [0, -av * 0.5, g1], ala2D: [0, 0, -g2], ala2S: [0, 0, g2] });
    const br = (q, x, ap, go, d = 0, ma = 0) => ({ [q + '0D']: [-x - d, 0, -ap], [q + '0S']: [-x + d, 0, ap], [q + '1D']: [-go - d * 0.5, 0, 0], [q + '1S']: [-go + d * 0.5, 0, 0], [q + '2D']: [ma, 0, 0], [q + '2S']: [ma, 0, 0] });
    function attesa(ms, seme) { // la testa gira a scatti, troppo; le mani tastano l'aria una per volta
      const t = ms / 1000 + seme * 2.4, r = Math.sin(t * 1.5), n = t * 0.42, k = Math.floor(n), q = dolce((n - k) * 5), G_ = [0, 38, -52, 12, 96, -20, 0, -88], y = G_[((k % 8) + 8) % 8] * (1 - q) + G_[(((k + 1) % 8) + 8) % 8] * q, z = [0, 22, -9, 30, 0, -26, 12, 0], zz = z[((k % 8) + 8) % 8] * (1 - q) + z[(((k + 1) % 8) + 8) % 8] * q;
      return { alza: [0.004 * Math.sin(t * 0.7), 0.006 * r, 0], r: { bacino: [3, 0, 1.5 * Math.sin(t * 0.7)], petto: [2 * r, y * 0.10, 0], testa: [-14 - 2 * r, y, zz], becco: [Math.max(0, Math.sin(t * 2.6)) ** 6 * 20, 0, 0], coda: [4 * r, 0, 0], ...ali(20 + 5 * r, 3 * r, 2 * Math.sin(t * 1.5 - 0.6), 3 * Math.sin(t * 1.5 - 1.1)), ...br('a', 5 + 5 * Math.sin(t * 1.1), 3 * Math.sin(t * 0.8), 7 * Math.sin(t * 1.3), 11 * Math.sin(t * 0.9), 13 * Math.sin(t * 1.9)), ...br('b', 4 * Math.sin(t * 0.9 + 1), 4 * Math.sin(t * 1.1), 8 * Math.sin(t * 1.2 + 2), -10 * Math.sin(t * 0.8), 14 * Math.sin(t * 1.7 + 1)) }, arti: gambe(() => [0, 0, 0]) };
    }
    function corri(c, passo) { // balza bassa col corpo in avanti, due battiti d'ala per falcata, le mani strisciano indietro
      const f = ((c % 1) + 1) % 1, w = f * 2 * Math.PI, S = Math.min(0.34, passo * 0.5), b = Math.sin(w * 2), h = Math.cos(w * 2), P = { ad: zampa(f, S, 0.10, 0.5), as: zampa(f + 0.5, S, 0.10, 0.5) };
      return { alza: [0.012 * Math.sin(w), 0.018 + 0.020 * h, 0], r: { bacino: [21 + 3 * h, 0, 4 * Math.sin(w)], petto: [5, 0, 0], testa: [-38 - 3 * h, 0, -4 * Math.sin(w)], becco: [9, 0, 0], coda: [-13 + 6 * h, 0, 0], ...ali(27 + 27 * b, 8 * h, 9 + 14 * Math.sin(w * 2 - 0.8), 14 + 17 * Math.sin(w * 2 - 1.4)), ...br('a', -22 + 7 * h, 5, -16, 12 * Math.sin(w), 14), ...br('b', -25, 5, -15, -11 * Math.sin(w), 14) }, arti: gambe((k) => [0, P[k][0], P[k][1]], (k) => (P[k][0] > 0.02 ? 34 : 0)) };
    }
    function colpo(u) { // apre le ali fino in cima, le mani si raccolgono dietro; fermo; a 0,37 ali e mani frustano avanti insieme, l'inchiostro parte
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.30, 1.04], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.30, 0], [0.37, 1], [0.58, 0.95], [0.90, 0], [1, 0]]), n = Math.sin(u * 60) * v;
      return { alza: [0, 0.035 * a - 0.02 * v, -0.06 * a + 0.09 * v], r: { bacino: [3 - 13 * a + 14 * v, 0, 0], petto: [-7 * a + 8 * v, 0, 0], testa: [-12 + 9 * a - 14 * v, 0, 17 * a], becco: [32 * a + 24 * v, 0, 0], coda: [12 * a - 6 * v, 0, 0], ...ali(58 * a + 9 * v, -13 * a + 40 * v, 22 * a - 4 * v, 34 * a + 6 * v), ...br('a', -30 * a + 48 * v, 27 * a - 5 * v, 44 * a + 6 * v, 0, -26 * a - 14 * v + 7 * n), ...br('b', -26 * a + 56 * v, 34 * a - 3 * v, 40 * a + 10 * v, 0, -26 * a - 16 * v - 7 * n) }, arti: gambe(() => [0, 0, 0]) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.03 * w, -0.06 * w]); r.bacino = piu(r.bacino, [-9 * w, 6 * w, 6 * w]); r.petto = piu(r.petto, [-7 * w, 9 * w, 4 * w]); r.testa = piu(r.testa, [-14 * w, 24 * w, 20 * w]); r.becco = [32 * w, 0, 0]; for (const [k, s] of [['D', -1], ['S', 1]]) { r['ala0' + k] = piu(r['ala0' + k], [0, 0, s * 32 * w]); r['ala1' + k] = piu(r['ala1' + k], [0, 0, s * 17 * w]); r['a0' + k] = piu(r['a0' + k], [-14 * w, 0, s * 22 * w]); r['b0' + k] = piu(r['b0' + k], [-10 * w, 0, s * 24 * w]); } return b; }
    function caduta(t) { // un battito disperato, poi cade sul dorso con le ali aperte; le quattro mani si chiudono sul petto come un insetto
      const c = c_(t), a = c([[0, 0], [150, 1], [380, 0.4], [620, 0]]), g = c([[0, 0], [170, 0.06], [600, 1], [660, 0.94], [740, 1]]), e = (k) => dolce((t - 620 - k * 110) / 420), z = dolce((t - 200) / 420), tr = Math.sin(t / 28) * c([[0, 0], [620, 0], [700, 1], [1050, 0.2], [1250, 0], [1500, 0]]);
      return { alza: [0, 0.06 * a - 0.175 * g, -0.02 * g], r: { bacino: [3 - 86 * g, 0, 4 * g], petto: [-6 * a + 3 * g, 0, 0], testa: [-14 - 5 * a + 29 * g, 58 * e(1), 0], becco: [30 * a + 17 * g, 0, 0], coda: [58 * g, 0, 0], ...ali(52 * a + 21 * g + 3 * tr, 8 * g, 14 * a + 8 * g, 20 * a + 16 * g), ...br('a', 12 * a + 13 * g + 30 * e(0), 24 * a - 7 * e(0), 34 * a + 62 * e(0), 4 * tr, 30 * e(0)), ...br('b', 8 * a + 8 * g + 34 * e(1), 26 * a - 7 * e(1), 30 * a + 68 * e(1), -4 * tr, 30 * e(1)) }, arti: gambe((k) => [0, 0.06 * z, 0.05 * z], () => 34 * z, { loc: z }) };
    }
    return { cosa: { corpo: 'lisaeu', base: 'lisaeu', pelle: { file: 'lisaeu' }, pezzi: [] }, alto: 1.75, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.7 }) };
  })();

  /* ---------- Kyrmund: centauro d'osso. I teschi dell'abaco scorrono da soli; quando il conto e' fatto, le dita calano ---------- */
  const kyrmund = (() => {
    const arti = { ad: ['spallaD', 'ginocchioD', 'zoccoloD'], as: ['spallaS', 'ginocchioS', 'zoccoloS'], pd: ['ancaD', 'garrettoD', 'piedeD'], ps: ['ancaS', 'garrettoS', 'piedeS'] };
    const M = { ad: [-0.092, -0.445, 0.090], as: [0.092, -0.445, 0.090], pd: [-0.100, -0.445, -0.290], ps: [0.100, -0.445, -0.290] };
    const zampe = (f, punta = () => 0) => Object.fromEntries(Object.keys(M).map((k) => [k, { m: piu(M[k], f(k, k[1] === 'd' ? -1 : 1)), polo: [k[1] === 'd' ? -0.15 : 0.15, 0, k[0] === 'a' ? 1 : -1], punta: [punta(k), 0, 0], loc: 0 }]));
    const br = (x, ap, go, d = 0, di = 0, pu = 0, ma = 0) => ({ braccioD: [-x - d, 0, -ap], braccioS: [-x + d, 0, ap], gomitoD: [-go - d * 0.6, 0, 0], gomitoS: [-go + d * 0.6, 0, 0], manoD: [ma, 0, 0], manoS: [ma, 0, 0], ditaD: [di, 0, 0], ditaS: [di, 0, 0], punteD: [pu, 0, 0], punteS: [pu, 0, 0] });
    /* palline(i, lato): quanto e' passata dall'altra parte, 0..1 */
    const palline = (f) => { const o = {}; for (let i = 0; i < 5; i++) { o['k' + i + 'D'] = [0.066 * f(i, 0), 0, 0]; o['k' + i + 'S'] = [-0.066 * f(i, 1), 0, 0]; } return o; };
    const CONTO = (n, i) => ((n * 7 + i * 5 + ((n * i) % 3)) % 4) / 3; // quanti ne ha contati la riga i al passo n
    function attesa(ms, seme) { // conta: una riga per volta scorre e si ferma; la testa segue la riga
      const t = ms / 1000 + seme * 3.1, r = Math.sin(t * 0.9), o = Math.sin(t * 0.55), n = t * 0.8, k = Math.floor(n), riga = ((k % 5) + 5) % 5, q = dolce((n - k) * 6), fila = (i, l) => { const m = Math.floor((k - i) / 5), ora = CONTO(m + 40, i), pri = CONTO(m + 39, i), v = i === riga ? pri + (ora - pri) * q : ora; return l ? 1 - v : v; };
      return { alza: [0.008 * o, 0.006 * r, 0], r: { bacino: [0, 0, 1.2 * o], garrese: [1 * r, 0, 0], vita: [3 + 1.5 * r, 5 * o, 0], petto: [2 - 1.5 * r, 5 * Math.sin(t * 0.55 - 0.6), 0], collo: [9 + 2 * r, 0, 0], testa: [13 - riga * 3 + 2 * r, 9 * Math.sin(t * 0.8), 7 * Math.sin(t * 0.47)], mandibola: [4 + 4 * Math.max(0, Math.sin(t * 5)) * (q < 1 ? 1 : 0.2), 0, 0], coda0: [3 * r, 8 * o, 0], coda1: [4 * r, 11 * Math.sin(t * 0.55 - 0.7), 0], ...br(3 * r, 2 + 2 * r, 6 + 4 * o, 5 * o, 5 * Math.sin(t * 1.6), 9 * Math.sin(t * 1.6 - 0.7), 5 * Math.sin(t * 1.1)) }, s: palline(fila), arti: zampe(() => [0, 0, 0]) };
    }
    function corri(c, passo) { // trotto secco: il torso rimbalza, le palline sbattono da una parte all'altra
      const f = ((c % 1) + 1) % 1, S = Math.min(0.42, passo * 0.5), w = f * 2 * Math.PI, h = Math.cos(w * 2), g = Math.sin(w), F = { ad: f, ps: f + 0.04, as: f + 0.5, pd: f + 0.54 };
      return { alza: [0.010 * g, 0.012 + 0.018 * h, 0], r: { bacino: [2 * h, 0, 3 * g], garrese: [-2 * h, 0, 0], vita: [10 + 3 * h, 0, -4 * g], petto: [7 + 2 * h, 6 * g, 0], collo: [4, 0, 0], testa: [-9 - 4 * h, -5 * g, 0], mandibola: [6 + 5 * h, 0, 0], coda0: [-22 + 8 * h, 8 * g, 0], coda1: [-16 + 9 * h, 12 * g, 0], ...br(-13 + 4 * h, 9, 20, 10 * g, 10, 14 + 9 * h, 8) }, s: palline((i, l) => 0.5 + (l ? -0.5 : 0.5) * Math.sin(w + i * 0.5)), arti: zampe((k) => { const z = zampa(F[k], S, 0.12); return [0, z[0], z[1]]; }, (k) => (zampa(F[k], S, 0.12)[0] > 0.02 ? 30 : 0)) };
    }
    function colpo(u) { // si impenna, le braccia salgono con le dita aperte e i teschi si radunano; a 0,37 scattano tutti dall'altra parte e le dita trafiggono
      const c = c_(u), a = c([[0, 0], [0.23, 1], [0.275, 1.03], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.275, 0], [0.37, 1], [0.62, 0.96], [0.90, 0], [1, 0]]), b = c([[0, 0], [0.37, 0], [0.41, 1], [0.48, 0], [1, 0]]), p = (i, l) => { const k = c([[0, 0.5], [0.04 + 0.035 * i, 0.5], [0.10 + 0.035 * i, 0], [0.335, 0], [0.37, 1], [0.70, 1], [1, 0.5]]); return l ? 1 - k : k; };
      return { alza: [0, 0.075 * a - 0.035 * v + 0.01 * b, -0.06 * a + 0.10 * v], r: { bacino: [-14 * a + 5 * v, 0, 0], garrese: [-5 * a + 4 * v, 0, 0], vita: [3 - 9 * a + 21 * v, 0, 0], petto: [2 - 9 * a + 17 * v - 3 * b, 0, 0], collo: [9 - 8 * a - 8 * v, 0, 0], testa: [8 - 12 * a - 12 * v, 0, 11 * a], mandibola: [5 + 26 * a + 14 * v, 0, 0], coda0: [-12 * a - 8 * v, 0, 0], coda1: [-10 * a, 0, 0], ...br(104 * a + 40 * v, 15 * a - 7 * v, 28 * a + 11 * v, 0, -14 * a + 9 * v, -14 * a + 17 * v, -14 * a + 6 * v) }, s: palline(p), arti: zampe((k) => (k[0] === 'a' ? [0, (k === 'ad' ? 0.15 : 0.10) * a, 0.06 * a + 0.09 * v] : [0, 0, 0]), (k) => (k[0] === 'a' ? 32 * a : 0)) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.025 * w, -0.06 * w]); r.vita = piu(r.vita, [-12 * w, 9 * w, 5 * w]); r.petto = piu(r.petto, [-11 * w, 12 * w, 5 * w]); r.testa = piu(r.testa, [-22 * w, 15 * w, 15 * w]); r.mandibola = piu(r.mandibola, [28 * w, 0, 0]); for (const [k, s] of [['D', -1], ['S', 1]]) { r['braccio' + k] = piu(r['braccio' + k], [-20 * w, 0, s * 24 * w]); r['gomito' + k] = piu(r['gomito' + k], [-22 * w, 0, 0]); r['punte' + k] = piu(r['punte' + k], [-24 * w, 0, 0]); } for (const k in b.s) b.s[k] = piu(b.s[k], [0.02 * w * Math.sin(ora / 18 + k.charCodeAt(1)), 0, 0]); return b; }
    function caduta(t) { // le zampe davanti si piegano, il torso si schianta; le aste cedono e i teschi rotolano via
      const c = c_(t), a = c([[0, 0], [150, 1], [420, 0.3], [650, 0]]), k = c([[0, 0], [80, 0], [430, 1], [490, 0.94], [560, 1]]), d = c([[0, 0], [300, 0], [720, 1], [780, 0.95], [850, 1]]), g = c([[0, 0], [340, 0.04], [820, 1], [880, 0.95], [960, 1]]), e = (i) => c([[0, 0], [700 + 40 * i, 0], [1000 + 50 * i, 1], [1080 + 50 * i, 0.94], [1160 + 50 * i, 1], [1500, 1]]), m = dolce((t - 780) / 400), s = {};
      for (let i = 0; i < 5; i++) for (const [l, q] of [['D', -1], ['S', 1]]) s['k' + i + l] = [q * (0.04 + 0.032 * ((i * 3) % 4)) * e(i), (0.02 + 0.02 * i) * e(i), 0.045 * e(i)];
      return { alza: [0, -0.215 * k - 0.075 * d, 0.02 * k], r: { bacino: [9 * k - 9 * d, 0, 9 * d], garrese: [4 * k, 0, 0], vita: [3 - 12 * a + 42 * g, 0, 4 * g], petto: [2 - 11 * a + 37 * g, 7 * g, 0], collo: [9 - 9 * a - 8 * g, 0, 0], testa: [10 - 18 * a - 21 * g, 22 * m, 24 * m], mandibola: [5 + 26 * a + 13 * g, 0, 0], coda0: [9 * d, 12 * d, 0], coda1: [30 * d, 10 * d, 0], ...br(30 * a + 78 * g, 26 * a + 28 * g, 14 + 13 * g, 9 * g, -9 * g, -10 * g, -12 * g) }, s, arti: zampe((q, l) => (q[0] === 'a' ? [l * 0.05 * k, 0.015 * k, -0.15 * k] : [l * 0.08 * d, 0.012 * d, 0.13 * d]), (q) => (q[0] === 'a' ? 74 * k : 10 * d)) };
    }
    return { cosa: { corpo: 'kyrmund', base: 'kyrmund', pelle: { file: 'kyrmund' }, pezzi: [] }, alto: 1.95, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 1.0 }) };
  })();

  /* ---------- Gaul: mucchio di resti che striscia. Sei braccia di sei morti: si inarca, si butta addosso e ammucchia le mani ---------- */
  const gaul = (() => {
    const CH = ['0D', '0S', '1D', '1S', '2D', '2S'], arti = Object.fromEntries(CH.map((k) => [k, [`a${k}`, `b${k}`, `m${k}`]])), SUOLO = { y: -0.44, ossa: /^coda/ };
    const POSTO = { '0D': [-0.330, -0.44, 0.400], '0S': [0.265, -0.44, 0.450], '1D': [-0.500, -0.44, 0.070], '1S': [0.480, -0.44, 0.110], '2D': [-0.400, -0.44, -0.360], '2S': [0.420, -0.44, -0.330] };
    const mani = (f) => Object.fromEntries(CH.map((k, i) => { const v = f(k, i) || {}; return [k, { m: piu(POSTO[k], v.m || [0, 0, 0]), polo: [k[1] === 'D' ? -0.5 : 0.5, 1, 0], punta: v.punta || [0, 0, 0], loc: 0 }]; }));
    function attesa(ms, seme) { // ogni pezzo respira per conto suo; una mano alla volta tasta il pavimento
      const t = ms / 1000 + seme * 2.1, r = Math.sin(t * 1.3), q = Math.sin(t * 0.7);
      return { suolo: SUOLO, alza: [0.006 * q, 0.008 * r, 0], r: { bacino: [0, 2 * q, 1.5 * r], petto: [-2 * r, 3 * Math.sin(t * 0.7 - 0.8), -2 * q], testa: [5 + 4 * Math.sin(t * 0.9), 9 * Math.sin(t * 0.5), 6 * q], mandibola: [6 + 6 * Math.max(0, Math.sin(t * 2.3)), 0, 0], capoD: [8 * Math.sin(t * 0.8 + 1), 14 * Math.sin(t * 0.6 + 2), 8 * q], capoS: [7 * Math.sin(t * 0.7), 18 * Math.sin(t * 0.47), 9 * Math.sin(t * 0.9)], coda0: [0, 5 * q, 0], coda1: [0, 8 * Math.sin(t * 0.7 - 0.9), 0] },
        arti: mani((k, i) => { const h = Math.max(0, Math.sin(t * 0.8 - i * G6)) ** 8; return { m: [0, 0.045 * h, 0.02 * h], punta: [-10 * h, 0, 0] }; }) };
    }
    const G6 = Math.PI * 2 / 6;
    function corri(c, passo) { // le braccia davanti si aggrappano e tirano, il resto segue a onda
      const f = ((c % 1) + 1) % 1, S = Math.min(0.30, passo * 0.5), w = f * 2 * Math.PI, F = { '0D': f, '0S': f + 0.5, '1D': f + 0.62, '1S': f + 0.12, '2D': f + 0.24, '2S': f + 0.74 };
      return { suolo: SUOLO, alza: [0.014 * Math.sin(w), 0.016 * Math.cos(2 * w), 0], r: { bacino: [2 * Math.cos(2 * w), 5 * Math.sin(w), 5 * Math.sin(w)], petto: [-3 * Math.cos(2 * w), 7 * Math.sin(w - 0.6), -6 * Math.sin(w)], testa: [4 + 6 * Math.cos(2 * w), -10 * Math.sin(w), 6 * Math.sin(w)], mandibola: [12 + 8 * Math.cos(2 * w), 0, 0], capoD: [10 * Math.sin(2 * w), 0, 12 * Math.sin(w)], capoS: [10 * Math.cos(2 * w), 0, 12 * Math.sin(w + 1)], coda0: [0, -8 * Math.sin(w - 1), 0], coda1: [0, -12 * Math.sin(w - 1.8), 0], coda2: [0, -12 * Math.sin(w - 2.5), 0] },
        arti: mani((k) => { const z = zampa(F[k], S, 0.085, 0.6); return { m: [0, z[0], z[1]], punta: [z[0] > 0.01 ? -14 : 0, 0, 0] }; }) };
    }
    function colpo(u) { // si inarca sulle quattro braccia dietro, le due davanti aperte in alto; a 0,37 cade addosso, poi le mani tirano a se' tre volte
      const c = c_(u), a = c([[0, 0], [0.23, 1], [0.30, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.30, 0], [0.37, 1], [0.64, 0.9], [0.90, 0], [1, 0]]), tr = c([[0, 0], [0.40, 0], [0.45, 1], [0.50, 0.2], [0.55, 1], [0.60, 0.2], [0.66, 0.8], [0.76, 0], [1, 0]]);
      return { suolo: SUOLO, alza: [0, 0.10 * a - 0.02 * v, -0.10 * a + 0.13 * v - 0.03 * tr], r: { bacino: [-24 * a + 7 * v, 0, 0], petto: [-20 * a + 9 * v, 0, 4 * tr], testa: [26 * a - 10 * v, 0, -9 * tr], mandibola: [30 * a + 12 * v - 10 * tr, 0, 0], capoD: [-14 * a + 18 * v, 0, 14 * a], capoS: [-14 * a + 18 * v, 0, -14 * a], coda0: [15 * a, 0, 0], coda1: [9 * a, 0, 0] },
        arti: mani((k, i) => (k[0] === '0' ? { m: [(k === '0D' ? -1 : 1) * (0.05 * a - 0.10 * v), 0.52 * a + 0.09 * v - 0.05 * tr, -0.16 * a + 0.24 * v - 0.07 * tr], punta: [-55 * a + 22 * v + 12 * tr, 0, 0] } : k[0] === '1' ? { m: [(k === '1D' ? 1 : -1) * 0.07 * v, 0.05 * tr * (i % 2 ? 1 : 0.4), 0.14 * v - 0.03 * tr], punta: [0, 0, 0] } : {})) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.045 * w, -0.05 * w]); r.petto = piu(r.petto, [-12 * w, 9 * w, 8 * w]); r.testa = piu(r.testa, [-14 * w, 16 * w, 18 * w]); r.mandibola = piu(r.mandibola, [22 * w, 0, 0]); r.capoD = piu(r.capoD, [-26 * w, 0, 22 * w]); r.capoS = piu(r.capoS, [-26 * w, 0, -24 * w]); return b; }
    function caduta(t) { // le braccia cedono due per volta e il mucchio si disfa: le teste rotolano di lato, le mani si aprono
      const c = c_(t), g = c([[0, 0], [130, -0.15], [520, 0.75], [900, 1], [1500, 1]]), e = (i) => dolce((t - 220 - i * 110) / 380), z = c([[0, 0], [600, 0], [820, 1], [900, 0.9], [980, 1], [1500, 1]]), tr = Math.sin(t / 30) * c([[0, 0], [120, 1], [500, 0.7], [800, 0]]);
      return { suolo: { y: -0.445, ossa: /^(coda)/ }, alza: [0.01 * tr, -0.170 * g, 0], r: { bacino: [2 * g, 0, 7 * g + tr], petto: [9 * g, -8 * g, -10 * g], testa: [14 * g, 22 * g, 40 * z], mandibola: [26 * g, 0, 0], capoD: [10 * g, 0, 62 * z], capoS: [12 * g, 0, -58 * z], coda0: [0, 8 * g, 0], coda1: [0, 14 * g, 0] },
        arti: mani((k, i) => { const l = k[1] === 'D' ? -1 : 1, q = e((i * 5) % 6); return { m: [l * 0.05 * q, -0.015 * q, (k[0] === '0' ? 0.05 : -0.03) * q], punta: [0, l * 30 * q, 0] }; }) };
    }
    return { cosa: { corpo: 'gaul', base: 'gaul', pelle: { file: 'gaul' }, pezzi: [] }, alto: 1.45, petto: 'petto', basso: true, fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.50 }) };
  })();

  /* ---------- Ymrik: tartaruga col trono vuoto sul guscio. Ritira il collo, poi il collo scatta e la testa da morto morde ---------- */
  const ymrik = (() => {
    const arti = { aD: ['saD', 'gaD', 'zaD'], aS: ['saS', 'gaS', 'zaS'], pD: ['spD', 'gpD', 'zpD'], pS: ['spS', 'gpS', 'zpS'] }, POSTO = { aD: [-0.265, -0.44, 0.270], aS: [0.265, -0.44, 0.270], pD: [-0.260, -0.44, -0.290], pS: [0.260, -0.44, -0.290] };
    const zampe = (f) => Object.fromEntries(Object.keys(arti).map((k) => { const v = f(k) || {}, l = k[1] === 'D' ? -1 : 1; return [k, { m: piu(POSTO[k], v.m || [0, 0, 0]), polo: [l, 0.5, k[0] === 'a' ? 0.5 : -0.5], punta: v.punta || [0, 0, 0], loc: 0 }]; }));
    const collo = (x, y = 0, z = 0) => ({ collo0: [x * 0.8, y * 0.4, z * 0.3], collo1: [x, y * 0.6, z * 0.5], collo2: [x * 0.7, y * 0.6, z] });
    function attesa(ms, seme) { // la pietra non si muove, il collo si': dondola piano e la bocca mastica a vuoto
      const t = ms / 1000 + seme * 2.4, r = Math.sin(t * 0.8), q = Math.sin(t * 0.5);
      return { alza: [0, 0.004 * r, 0], r: { bacino: [0.6 * r, 0, 0.8 * q], ...collo(4 * r, 14 * q, 7 * Math.sin(t * 0.6)), testa: [-5 * r, 14 * Math.sin(t * 0.5 - 0.8), 9 * Math.sin(t * 0.37)], mandibola: [5 + 9 * Math.max(0, Math.sin(t * 1.7)) ** 2, 0, 0], coda: [0, 9 * Math.sin(t * 0.9), 0] }, arti: zampe(() => null) };
    }
    function corri(c, passo) { // una zampa alla volta, pesante; il trono oscilla, la testa resta indietro e poi arriva
      const f = ((c % 1) + 1) % 1, S = Math.min(0.26, passo * 0.6), w = f * 2 * Math.PI, F = { aD: f, pS: f + 0.25, aS: f + 0.5, pD: f + 0.75 };
      return { alza: [0.016 * Math.sin(w), 0.010 * Math.cos(4 * w), 0], r: { bacino: [1.5 * Math.cos(2 * w), 2 * Math.sin(w), 4 * Math.sin(w)], ...collo(5 + 7 * Math.cos(2 * w), -10 * Math.sin(w), -5 * Math.sin(w)), testa: [-6 - 7 * Math.cos(2 * w), 8 * Math.sin(w), 0], mandibola: [9, 0, 0], coda: [0, 16 * Math.sin(w), 0] },
        arti: zampe((k) => { const z = zampa(F[k], S, 0.075, 0.7); return { m: [0, z[0], z[1]], punta: [z[0] > 0.01 ? 12 : 0, 0, 0] }; }) };
    }
    function colpo(u) { // si pianta, il collo si piega a S sopra il sedile; a 0,37 scatta dritto e morde, poi strattona e rientra
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.305, 1.06], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.305, 0], [0.37, 1], [0.60, 0.92], [0.88, 0], [1, 0]]), st = c([[0, 0], [0.40, 0], [0.45, 1], [0.50, -0.8], [0.55, 0.6], [0.62, 0], [1, 0]]), m = c([[0, 0], [0.24, 0.8], [0.34, 1.2], [0.37, 0], [0.62, 0], [0.70, 0.4], [1, 0]]);
      return { alza: [0, -0.02 * a + 0.01 * v, -0.06 * a + 0.12 * v], r: { bacino: [-5 * a + 4 * v, 0, 1.5 * st], collo0: [-26 * a + 14 * v, 5 * st, 0], collo1: [-34 * a + 54 * v, 6 * st, 0], collo2: [28 * a + 4 * v, 4 * st, 4 * st], testa: [30 * a - 66 * v, 6 * st, 20 * st], mandibola: [40 * m + 6 * v, 0, 0], coda: [-14 * a, 0, 0] }, arti: zampe((k) => (k[0] === 'a' ? { m: [0, 0, 0.03 * v] } : null)) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.04 * w]); r.bacino = piu(r.bacino, [-3 * w, 2 * w, 3 * w]); r.collo0 = piu(r.collo0, [-14 * w, 8 * w, 0]); r.collo1 = piu(r.collo1, [-16 * w, 10 * w, 8 * w]); r.testa = piu(r.testa, [-12 * w, 18 * w, 20 * w]); r.mandibola = piu(r.mandibola, [26 * w, 0, 0]); return b; }
    function caduta(t) { // le zampe cedono e la pietra batte a terra; il collo resta su un istante, poi si stende davanti
      const c = c_(t), g = c([[0, 0], [160, 0.05], [420, 1], [480, 0.88], [560, 1], [1500, 1]]), n = c([[0, 0], [300, -0.35], [620, 0], [980, 1], [1040, 0.93], [1120, 1], [1500, 1]]), i = c([[0, 0], [420, 1], [1500, 1]]);
      return { suolo: { y: -0.44, ossa: /^(collo|testa|mandibola)/ }, alza: [0, -0.135 * g, 0], r: { bacino: [3 * i, 0, -6 * i], collo0: [16 * n, 6 * n, 0], collo1: [44 * n, 10 * n, 0], collo2: [30 * n, 10 * n, 8 * n], testa: [-46 * n, 8 * n, 52 * n], mandibola: [24 * Math.abs(n), 0, 0], coda: [-10 * g, 12 * g, 0] }, arti: zampe((k) => { const l = k[1] === 'D' ? -1 : 1; return { m: [l * 0.075 * g, 0, (k[0] === 'a' ? 0.05 : -0.04) * g], punta: [0, l * 14 * g, 0] }; }) };
    }
    return { cosa: { corpo: 'ymrik', base: 'ymrik', pelle: { file: 'ymrik' }, pezzi: [] }, alto: 1.60, petto: 'collo1', basso: true, fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.42 }) };
  })();

  /* ---------- Seloth: squalo di terra. L'ancora in fondo alla coda gli passa sopra la testa, si pianta davanti e morde ---------- */
  const seloth = (() => {
    const arti = { aD: ['saD', 'gaD', 'zaD'], aS: ['saS', 'gaS', 'zaS'], pD: ['spD', 'gpD', 'zpD'], pS: ['spS', 'gpS', 'zpS'] }, POSTO = { aD: [-0.325, -0.44, 0.205], aS: [0.325, -0.44, 0.205], pD: [-0.235, -0.44, -0.110], pS: [0.235, -0.44, -0.110] };
    const pinne = (f) => Object.fromEntries(Object.keys(arti).map((k) => { const v = f(k) || {}, l = k[1] === 'D' ? -1 : 1; return [k, { m: piu(POSTO[k], v.m || [0, 0, 0]), polo: [l * 0.6, 1, -0.3], punta: v.punta || [0, 0, 0], loc: 0 }]; }));
    const coda = (x, y, z = 0) => ({ coda0: [x[0], y[0], 0], coda1: [x[1], y[1], z * 0.3], coda2: [x[2], y[2], z * 0.6], coda3: [x[3], y[3], z] });
    function attesa(ms, seme) { // il muso annusa rasoterra, l'ancora dondola in alto e apre la bocca per conto suo
      const t = ms / 1000 + seme * 1.9, r = Math.sin(t * 1.4), q = Math.sin(t * 0.7), o = (d) => Math.sin(t * 0.9 - d);
      return { alza: [0, 0.007 * r, 0], r: { bacino: [0, 2 * q, 1.5 * q], petto: [-1.5 * r, 3 * Math.sin(t * 0.7 + 0.6), 0], testa: [3 + 3 * Math.sin(t * 1.1), 10 * Math.sin(t * 0.6), 0], mandibola: [5 + 5 * r, 0, 0], ...coda([2 * r, 3 * r, 4 * r, 4 * r], [6 * o(0), 8 * o(0.5), 9 * o(1), 9 * o(1.5)], 6 * o(1.2)), ancora: [6 * r, 16 * Math.sin(t * 0.55), 0], morso: [14 + 14 * Math.max(0, Math.sin(t * 1.9)), 0, 0] }, arti: pinne(() => null) };
    }
    function corri(c, passo) { // nuota sul pavimento: il corpo serpeggia, le pinne remano in diagonale
      const f = ((c % 1) + 1) % 1, S = Math.min(0.30, passo * 0.5), w = f * 2 * Math.PI, F = { aD: f, pS: f + 0.10, aS: f + 0.5, pD: f + 0.60 }, o = (d) => Math.sin(w - d);
      return { alza: [0.020 * Math.sin(w), 0.010 * Math.cos(2 * w), 0], r: { bacino: [0, 10 * o(0.6), 5 * o(0)], petto: [0, -8 * o(0), -4 * o(0)], testa: [2 + 3 * Math.cos(2 * w), -13 * o(-0.5), 0], mandibola: [16 + 6 * Math.cos(2 * w), 0, 0], ...coda([-6, -8, -6, -4], [13 * o(1.4), 15 * o(2.0), 16 * o(2.6), 16 * o(3.2)], 12 * o(2.8)), ancora: [6, 10 * o(3.6), 0], morso: [16, 0, 0] },
        arti: pinne((k) => { const z = zampa(F[k], S, 0.080, 0.58), l = k[1] === 'D' ? -1 : 1; return { m: [l * z[0] * 0.4, z[0], z[1]], punta: [z[0] > 0.01 ? -16 : 0, 0, l * z[0] * 120] }; }) };
    }
    function colpo(u) { // si appiattisce, la coda si tende indietro e apre le marre; a 0,37 l'ancora e' piantata davanti al muso, morde, poi si strappa via
      const c = c_(u), a = c([[0, 0], [0.22, 1], [0.285, 1.06], [0.36, 0], [1, 0]]), v = c([[0, 0], [0.285, 0], [0.37, 1], [0.62, 0.97], [0.90, 0], [1, 0]]), m = c([[0, 0], [0.22, 1], [0.38, 1.2], [0.42, -0.3], [0.60, -0.3], [0.68, 0.5], [1, 0]]), st = c([[0, 0], [0.42, 0], [0.47, 1], [0.52, -0.7], [0.58, 0.5], [0.64, 0], [1, 0]]);
      return { alza: [0, -0.030 * a + 0.045 * v, -0.09 * a + 0.12 * v], r: { bacino: [-3 * a + 20 * v, 0, 2 * st], petto: [5 * a - 9 * v, 0, 0], testa: [-9 * a - 6 * v, 0, 0], mandibola: [12 * a + 22 * v, 0, 0], ...coda([-14 * a + 92 * v, -20 * a - 8 * v, -22 * a - 14 * v, -18 * a - 22 * v], [3 * st, 4 * st, 5 * st, 6 * st], 0), ancora: [-10 * a - 4 * v, 0, 10 * st], morso: [30 * m + 4, 0, 0] }, s: { coda1: [0, 0.021 * v, -0.084 * v], coda2: [0, 0.049 * v, -0.063 * v], coda3: [0, 0.07 * v, -0.028 * v], ancora: [0, 0.067 * v, 0.014 * v] }, arti: pinne((k) => (k[0] === 'a' ? { m: [(k === 'aD' ? -1 : 1) * 0.03 * (a + v), 0, 0.03 * v] } : null)) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.06 * w]); r.petto = piu(r.petto, [-5 * w, 9 * w, 6 * w]); r.testa = piu(r.testa, [-14 * w, 16 * w, 8 * w]); r.mandibola = piu(r.mandibola, [26 * w, 0, 0]); for (const k of ['coda1', 'coda2', 'coda3']) r[k] = piu(r[k], [-9 * w, 12 * w, 0]); return b; }
    function caduta(t) { // l'ancora pesa troppo: la coda crolla di lato, il corpo si gira sul fianco e boccheggia due volte
      const c = c_(t), g = c([[0, 0], [140, -0.12], [560, 1], [630, 0.93], [710, 1], [1500, 1]]), i = c([[0, 0], [260, 0], [820, 1], [900, 0.92], [990, 1], [1500, 1]]), b = c([[0, 0.3], [300, 1], [700, 0.4], [880, 1], [1100, 0.4], [1280, 0.8], [1500, 0.5]]);
      return { suolo: { y: -0.44, ossa: /^(coda|ancora)/ }, alza: [0.05 * i, -0.110 * g, 0], r: { bacino: [0, 6 * g, -38 * i], petto: [4 * g, 5 * g, -14 * i], testa: [6 * g, 12 * i, -8 * i], mandibola: [30 * b, 0, 0], ...coda([-22 * g, -30 * g, -32 * g, -26 * g], [10 * i, 14 * i, 16 * i, 12 * i], 0), ancora: [-20 * g, 0, 18 * i], morso: [30 * i, 0, 0] }, arti: pinne((k) => { const l = k[1] === 'D' ? -1 : 1; return { m: [l * 0.05 * g, 0, -0.03 * g], punta: [0, l * 24 * g, 0] }; }) };
    }
    return { cosa: { corpo: 'seloth', base: 'seloth', pelle: { file: 'seloth' }, pezzi: [] }, alto: 1.55, petto: 'petto', basso: true, fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.56 }) };
  })();

  /* ---------- Vhaalor: re cadavere, troppo grande per stare dritto. Trascina le mani; le alza tutte e due e le cala insieme ---------- */
  const vhaalor = (() => {
    const arti = { bD: ['omeroD', 'gomitoD', 'polsoD'], bS: ['omeroS', 'gomitoS', 'polsoS'], gD: ['cosciaD', 'ginocchioD', 'piedeD'], gS: ['cosciaS', 'ginocchioS', 'piedeS'] }, POSTO = { bD: [-0.315, -0.40, 0.070], bS: [0.315, -0.40, 0.070], gD: [-0.105, -0.44, -0.045], gS: [0.105, -0.44, -0.045] }, SUOLO = { y: -0.44, ossa: /^manto2/ };
    const membra = (f) => Object.fromEntries(Object.keys(arti).map((k) => { const v = f(k) || {}, l = k[1] === 'D' ? -1 : 1; return [k, { m: piu(POSTO[k], v.m || [0, 0, 0]), polo: k[0] === 'b' ? [l, 0.2, -0.7] : [l * 0.3, 0, 1], punta: v.punta || [0, 0, 0], loc: v.loc || 0 }]; }));
    function attesa(ms, seme) { // un respiro lento che non serve a niente; la testa cerca, una mano raschia
      const t = ms / 1000 + seme * 2.2, r = Math.sin(t * 0.9), q = Math.sin(t * 0.45), g = Math.max(0, Math.sin(t * 0.6)) ** 6;
      return { suolo: SUOLO, alza: [0.008 * q, 0.006 * r, 0], r: { bacino: [0, 2 * q, 1.5 * q], ventre: [-1.5 * r, 0, -1 * q], petto: [-2 * r, 3 * q, 0], collo: [3 * r, 6 * Math.sin(t * 0.45 - 0.6), 0], testa: [-3 * r, 12 * Math.sin(t * 0.4 - 1), 5 * Math.sin(t * 0.33)], mandibola: [4 + 6 * Math.max(0, Math.sin(t * 1.1)), 0, 0], manto0: [0, 0, 1.5 * q], manto1: [2 * r, 0, 2 * q], manto2: [2 * r, 0, 0] }, arti: membra((k) => (k === 'bS' ? { m: [-0.02 * g, 0.015 * g, -0.07 * g], punta: [8 * g, 0, 0] } : null)) };
    }
    function corri(c, passo) { // passi corti e pesanti; le mani restano indietro sul pavimento e poi vengono strappate avanti
      const f = ((c % 1) + 1) % 1, S = Math.min(0.30, passo * 0.5), w = f * 2 * Math.PI, h = Math.cos(2 * w), g = Math.sin(w), F = { gD: f, gS: f + 0.5, bD: f + 0.42, bS: f + 0.92 };
      return { suolo: SUOLO, alza: [0.026 * g, 0.018 * h, 0.02], r: { bacino: [5, 7 * Math.cos(w), 6 * g], ventre: [4 - 2 * h, 0, -5 * g], petto: [6 - 3 * h, -10 * Math.cos(w), -6 * g], collo: [-3 + 3 * h, 3 * Math.cos(w), 0], testa: [-9 + 4 * h, 4 * Math.cos(w), 6 * g], mandibola: [12 + 5 * h, 0, 0], manto0: [6, 0, -3 * g], manto1: [10 + 4 * h, 0, -5 * g], manto2: [6 + 4 * h, 0, -6 * g] },
        arti: membra((k) => { const b = k[0] === 'b', z = zampa(F[k], b ? S * 1.25 : S, b ? 0.055 : 0.075, b ? 0.66 : 0.6); return { m: [0, z[0], z[1] - (b ? 0.05 : 0)], punta: [b ? z[0] * 350 : (z[0] > 0.01 ? 16 : 0), 0, 0] }; }) };
    }
    function colpo(u) { // stacca le mani da terra, si drizza per la prima volta: e' enorme. A 0,37 le mani calano, il pavimento le rimanda, ricadono
      const c = c_(u), a = c([[0, 0], [0.25, 1], [0.295, 1.05], [0.365, 0], [1, 0]]), v = c([[0, 0], [0.295, 0], [0.37, 1], [0.66, 0.92], [0.90, 0], [1, 0]]), b = c([[0, 0], [0.37, 0], [0.42, 1], [0.48, 0], [0.53, 0.5], [0.58, 0], [1, 0]]), gr = c([[0, 0], [0.25, 0.8], [0.37, 1], [0.60, 0.7], [0.80, 0], [1, 0]]);
      return { suolo: SUOLO, alza: [0, 0.045 * a - 0.070 * v + 0.014 * b, -0.07 * a + 0.11 * v], r: { bacino: [-8 * a + 10 * v, 0, 0], ventre: [-12 * a + 12 * v, 0, 0], petto: [-14 * a + 15 * v - 3 * b, 0, 0], collo: [-6 * a - 6 * v, 0, 0], testa: [16 * a - 22 * v + 5 * b, 0, 0], mandibola: [34 * gr, 0, 0], manto0: [14 * a - 8 * v, 0, 0], manto1: [10 * a - 12 * v, 0, 0], manto2: [6 * a, 0, 0] },
        arti: membra((k) => { const l = k[1] === 'D' ? -1 : 1; return k[0] === 'b' ? { m: [l * (-0.02 * a - 0.12 * v), 0.90 * a + 0.050 * b + 0.01 * v, -0.10 * a + 0.36 * v], punta: [-95 * a + 12 * b, 0, 0] } : { m: [l * 0.03 * v, 0, (k === 'gD' ? 0.10 : -0.04) * v], punta: [0, 0, 0] }; }) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.015 * w, -0.05 * w]); r.ventre = piu(r.ventre, [-5 * w, 4 * w, 0]); r.petto = piu(r.petto, [-8 * w, 9 * w, 5 * w]); r.collo = piu(r.collo, [-8 * w, 6 * w, 0]); r.testa = piu(r.testa, [-14 * w, 14 * w, 14 * w]); r.mandibola = piu(r.mandibola, [28 * w, 0, 0]); r.manto1 = piu(r.manto1, [12 * w, 0, 0]); return b; }
    function caduta(t) { // in ginocchio, resta sulle mani un istante, poi le braccia si aprono e il petto batte a terra; la testa per ultima
      const c = c_(t), k = c([[0, 0], [90, -0.08], [400, 1], [1500, 1]]), g = c([[0, 0], [480, 0], [860, 1], [930, 0.94], [1010, 1], [1500, 1]]), h = c([[0, 0], [480, -0.5], [900, 0], [1080, 1], [1500, 1]]);
      return { suolo: { y: -0.445, ossa: /^(manto|testa|mandibola)/ }, alza: [0, -0.150 * k - 0.095 * g, 0.03 * k + 0.05 * g], r: { bacino: [12 * k + 48 * g, 0, 4 * g], ventre: [6 * k + 14 * g, 0, 0], petto: [8 * k + 14 * g, 0, 4 * g], collo: [6 * k - 44 * g, 0, 0], testa: [-6 * k - 44 * g + 6 * h, 14 * h, 20 * h], mandibola: [22 * k, 0, 0], manto0: [-10 * k - 6 * g, 0, 0], manto1: [-14 * k - 16 * g, 0, 0], manto2: [-10 * k - 20 * g, 0, 0] },
        arti: membra((q) => { const l = q[1] === 'D' ? -1 : 1; return q[0] === 'b' ? { m: [l * 0.14 * g, -0.015 * g, 0.10 * k + 0.24 * g], punta: [0, l * 34 * g, 0] } : { m: [l * 0.05 * k, 0.015 * k, -0.17 * k - 0.10 * g], punta: [52 * k + 20 * g, 0, 0] }; }) };
    }
    return { cosa: { corpo: 'vhaalor', base: 'vhaalor', pelle: { file: 'vhaalor' }, pezzi: [] }, alto: 1.95, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.50 }) };
  })();

  /* ---------- Illyr: mano di cristallo ritta su due dita. Si apre tutta, poi si chiude sull'eroe come un pugno ---------- */
  const illyr = (() => {
    const arti = { gD: ['gD0', 'gD1', 'gD2'], gS: ['gS0', 'gS1', 'gS2'] }, POSTO = { gD: [-0.165, -0.40, 0.010], gS: [0.170, -0.40, 0] };
    const dita = (f) => Object.fromEntries(Object.keys(arti).map((k) => { const v = f(k) || {}, l = k === 'gD' ? -1 : 1; return [k, { m: piu(POSTO[k], v.m || [0, 0, 0]), polo: [l * 0.8, 0, 1], punta: v.punta || [0, 0, 0], loc: 0 }]; }));
    /* p = quanto le tre dita libere si piegano in avanti, nocca per nocca */
    const alto = (p, z = 0) => ({ t0: [p[0], 0, z], t1: [p[1], 0, z], t2: [p[2], 0, z * 0.6] }), lato = (p, x = 0) => ({ bD0: [x, p[0], 0], bD1: [x * 0.6, p[1], 0], bD2: [0, p[2], 0], bS0: [x, -p[0], 0], bS1: [x * 0.6, -p[1], 0], bS2: [0, -p[2], 0] });
    function attesa(ms, seme) { // le dita tamburellano una dopo l'altra sull'aria
      const t = ms / 1000 + seme * 2.3, r = Math.sin(t * 1.2), d = (k) => 7 * Math.sin(t * 1.1 - k * 1.1) + 14 * Math.max(0, Math.sin(t * 0.7 - k * 0.5)) ** 10;
      return { alza: [0.008 * Math.sin(t * 0.6), 0.008 * r, 0], r: { bacino: [2 * r, 5 * Math.sin(t * 0.5), 3 * Math.sin(t * 0.6)], ...alto([d(1), d(1.4), d(1.8)], 3 * Math.sin(t * 0.8)), bD0: [0, d(0), 4 * r], bD1: [0, d(0.4), 5 * r], bD2: [0, d(0.8), 0], bS0: [0, -d(2), -4 * r], bS1: [0, -d(2.4), -5 * r], bS2: [0, -d(2.8), 0] }, s: { brace: [0, 0, 0.008 * Math.sin(t * 2.4)] }, arti: dita(() => null) };
    }
    function corri(c, passo) { // cammina sulle due dita, a compasso, dondolando
      const f = ((c % 1) + 1) % 1, S = Math.min(0.32, passo * 0.5), w = f * 2 * Math.PI, g = Math.sin(w), h = Math.cos(2 * w), F = { gD: f, gS: f + 0.5 };
      return { alza: [0.030 * g, 0.014 * h - 0.01, 0], r: { bacino: [10 + 2 * h, 16 * Math.cos(w), 9 * g], ...alto([-6 + 5 * h, 8 + 6 * h, 14 + 6 * h], -7 * g), ...lato([14, 18, 16], 14 * Math.cos(w)) }, arti: dita((k) => { const z = zampa(F[k], S, 0.10); return { m: [0, z[0], z[1]], punta: [z[0] > 0.01 ? 22 : 0, 0, 0] }; }) };
    }
    function colpo(u) { // si spalanca all'indietro e la brace viene fuori; a 0,37 le dita si chiudono, stringono due volte, si riaprono
      const c = c_(u), a = c([[0, 0], [0.23, 1], [0.295, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.295, 0], [0.37, 1], [0.64, 0.95], [0.90, 0], [1, 0]]), st = c([[0, 0], [0.40, 0], [0.45, 1], [0.50, 0.2], [0.56, 1], [0.63, 0], [1, 0]]);
      return { alza: [0, 0.03 * a - 0.03 * v, -0.08 * a + 0.12 * v], r: { bacino: [-14 * a + 22 * v, 0, 0], ...alto([-16 * a + 32 * v + 4 * st, -14 * a + 44 * v + 8 * st, -12 * a + 40 * v + 12 * st]), ...lato([-22 * a + 42 * v + 5 * st, -16 * a + 40 * v + 9 * st, -14 * a + 40 * v + 12 * st], -16 * a + 10 * v) }, s: { brace: [0, 0, 0.03 * a] }, arti: dita((k) => ({ m: [(k === 'gD' ? -1 : 1) * 0.03 * v, 0, 0.05 * v] })) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.05 * w]); r.bacino = piu(r.bacino, [-11 * w, 10 * w, 6 * w]); for (const k of ['t0', 't1', 't2']) r[k] = piu(r[k], [-13 * w, 0, 6 * w]); for (const k of ['bD0', 'bD1']) r[k] = piu(r[k], [0, -16 * w, 8 * w]); for (const k of ['bS0', 'bS1']) r[k] = piu(r[k], [0, 16 * w, -8 * w]); return b; }
    function caduta(t) { // le dita si ritirano verso la brace, le gambe cedono, cade di schiena e resta una mano aperta
      const c = c_(t), k = c([[0, 0], [260, 1], [560, 0.3], [900, 0]]), g = c([[0, 0], [240, 0.06], [720, 1], [790, 0.94], [870, 1], [1500, 1]]), s = c([[0, 0], [760, 0], [1000, 1], [1500, 1]]);
      return { suolo: { y: -0.445, ossa: /^(t|b[DS])\d/ }, alza: [0, -0.395 * g, 0.02 * g], r: { bacino: [-82 * g, 0, 5 * g], ...alto([30 * k + 4 * s, 42 * k + 10 * s, 40 * k + 14 * s]), ...lato([34 * k + 5 * s, 40 * k + 9 * s, 38 * k + 12 * s]) }, arti: dita((q) => ({ m: [(q === 'gD' ? -1 : 1) * 0.05 * g, -0.02 * g, 0.36 * g], punta: [-70 * g, 0, 0] })) };
    }
    return { cosa: { corpo: 'illyr', base: 'illyr', pelle: { file: 'illyr' }, pezzi: [] }, alto: 1.75, petto: 'bacino', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.52 }) };
  })();

  /* ---------- Tsu: vortice d'aria con bocche. Le bocche affiorano e rientrano; urla tutte insieme ---------- */
  const tsu = (() => {
    const N = 8, V = ['bacino', 'v1', 'v2', 'v3', 'v4'], LATO = [0.10, -0.95, 0.85, 2.2, -2.3, 0.15, -0.75, 1.15];
    /* f(i) = [x, z] di ogni anello; torce = quanto gira ogni anello sull'altro */
    const colonna = (f, torce) => Object.fromEntries(V.map((k, i) => { const q = f(i); return [k, [q[0], torce(i), q[1]]]; }));
    /* apre 0..1; fuori -1 (sparita nell'aria) .. 1 (protesa) */
    const bocche = (ap, fu) => { const r = {}, s = {}; for (let k = 0; k < N; k++) { const a = ap(k), f = fu(k), d = [Math.sin(LATO[k]), Math.cos(LATO[k])]; r[`b${k}`] = [-9 * a, 0, 0]; r[`m${k}`] = [30 * a - 4, 0, 0]; const e = f < 0 ? 0.075 * f : 0.05 * f; s[`b${k}`] = [d[0] * e, 0, d[1] * e]; } return { r, s }; };
    function attesa(ms, seme) {
      const t = ms / 1000 + seme * 3.1, B = bocche((k) => 0.10 + 0.55 * Math.max(0, Math.sin(t * (1.3 + 0.17 * k) + k * 2)) ** 2, (k) => (k ? -0.5 + 0.9 * Math.sin(t * (0.5 + 0.05 * k) + k * 1.7) : 0.1 * Math.sin(t)));
      return { alza: [0.012 * Math.sin(t * 0.7), 0.030 + 0.014 * Math.sin(t * 1.1), 0.010 * Math.cos(t * 0.6)], r: { ...colonna((i) => [4 * Math.sin(t * 1.2 - i * 0.7), 4 * Math.cos(t * 1.0 - i * 0.7)], (i) => (i ? 13 : 5) * Math.sin(t * 0.9 - i * 0.5)), ...B.r }, s: B.s };
    }
    function corri(c) { // si piega in avanti e avanza torcendosi, la punta resta indietro
      const w = c * 2 * Math.PI, B = bocche((k) => 0.35 + 0.25 * Math.sin(w * 2 + k), (k) => (k ? 0.4 * Math.sin(w + k) : 0.3));
      return { alza: [0.020 * Math.sin(w), 0.055 + 0.012 * Math.cos(2 * w), 0], r: { ...colonna((i) => [[14, 7, 3, -3, -6][i] + 3 * Math.sin(w - i), 6 * Math.sin(w - i * 0.9)], (i) => (i ? 18 : 8) * Math.sin(w - i * 0.6)), ...B.r }, s: B.s };
    }
    function colpo(u) { // si avvita e si carica indietro, le bocche spariscono; a 0,37 si piega addosso e urlano tutte, l'aria trema
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.30, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.30, 0], [0.37, 1], [0.64, 0.92], [0.90, 0], [1, 0]]), tr = Math.sin(u * 260) * v, B = bocche((k) => 0.1 * a + v * (0.85 + 0.15 * Math.sin(u * 90 + k)), (k) => -1.0 * a * (k ? 1 : 0.4) + v * (k ? 0.8 : 1.5));
      return { alza: [0.004 * tr, 0.03 + 0.04 * a, -0.05 * a + 0.09 * v], r: { ...colonna((i) => [[-4, -7, -8, -9, -8][i] * a + [10, 11, 12, 13, 12][i] * v + 0.8 * tr, 1.2 * tr * (i % 2 ? 1 : -1)], (i) => (i ? -24 : -8) * a + (i ? 15 : 5) * v), ...B.r }, s: B.s };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, 0, -0.05 * w]); V.forEach((k, i) => { r[k] = piu(r[k], [-6 * w, (i % 2 ? 16 : -16) * w, 5 * w]); }); for (let k = 0; k < N; k++) { r[`m${k}`] = piu(r[`m${k}`], [20 * w, 0, 0]); } return b; }
    function caduta(t) { // l'aria si ferma: gli anelli scendono uno dentro l'altro, le bocche cercano fiato e si chiudono a turno
      const c = c_(t), g = (i) => c([[0, 0], [120 + (4 - i) * 70, 0], [620 + (4 - i) * 70, 1], [1500, 1]]), sp = c([[0, 0], [160, 1], [420, 0.5], [900, 0]]), B = bocche((k) => fra(sp + 0.35 - Math.max(0, (t - 300 - k * 110) / 420), 0, 1), (k) => 0.5 * sp + 0.5 * dolce((t - 500) / 500));
      const s = { ...B.s }; [0, -0.145, -0.160, -0.155, -0.125].forEach((y, i) => { if (i) s[V[i]] = [0, y * g(i), 0]; });
      return { alza: [0, 0.03 - 0.05 * g(0), 0], r: { ...colonna((i) => [(i ? 3 : 2) * g(i), (i % 2 ? 6 : -5) * g(i)], (i) => 30 * g(i) + 14 * sp * (i % 2 ? 1 : -1)), ...B.r }, s };
    }
    return { cosa: { corpo: 'tsu', base: 'tsu', pelle: { file: 'tsu' }, pezzi: [] }, alto: 1.70, petto: 'v2', fa: fabbrica({ arti: {}, attesa, corri, colpo, urto, caduta, falcata: 0.6 }) };
  })();

  /* ---------- Valkor: bestia-libro. Sta chiuso; si spalanca, carica e si richiude di schianto ---------- */
  const valkor = (() => {
    const arti = { aD: ['saD', 'gaD', 'zaD'], aS: ['saS', 'gaS', 'zaS'], pD: ['spD', 'gpD', 'zpD'], pS: ['spS', 'gpS', 'zpS'] }, POSTO = { aD: [-0.235, -0.44, 0.145], aS: [0.235, -0.44, 0.145], pD: [-0.225, -0.44, -0.215], pS: [0.225, -0.44, -0.215] };
    const zampe = (f) => Object.fromEntries(Object.keys(arti).map((k) => { const v = f(k) || {}, l = k[1] === 'D' ? -1 : 1; return [k, { m: piu(POSTO[k], v.m || [0, 0, 0]), polo: [l, 0.2, k[0] === 'a' ? -0.6 : 0.6], punta: v.punta || [0, 0, 0], loc: 0 }]; }));
    /* a = 0 chiuso, 1 spalancato */
    const libro = (a, z = 0) => ({ sopra: [21 - 62 * a, 0, z], sotto: [-6 + 26 * a, 0, -z * 0.5] });
    function attesa(ms, seme) { // chiuso; ogni tanto si schiude di un dito e si richiude
      const t = ms / 1000 + seme * 2.6, r = Math.sin(t * 1.5), k = Math.max(0, Math.sin(t * 0.8)) ** 8;
      return { alza: [0.004 * Math.sin(t * 0.6), 0.006 * r, 0], r: { bacino: [0, 1.5 * Math.sin(t * 0.6), 0], petto: [-1.5 * r, 2 * Math.sin(t * 0.6 + 1), 0], testa: [4 + 2 * r, 9 * Math.sin(t * 0.55), 5 * Math.sin(t * 0.4)], ...libro(0.04 + 0.22 * k), coda: [4 * r, 14 * Math.sin(t * 1.3), 0], coda1: [0, 18 * Math.sin(t * 1.3 - 0.7), 0] }, arti: zampe(() => null) };
    }
    function corri(c, passo) { // galoppo tozzo, le copertine sbattono a ogni appoggio
      const f = ((c % 1) + 1) % 1, S = Math.min(0.32, passo * 0.5), w = f * 2 * Math.PI, h = Math.cos(w), F = { aD: f, aS: f + 0.12, pD: f + 0.5, pS: f + 0.62 };
      return { alza: [0, 0.026 * Math.cos(w + 0.6) + 0.01, 0], r: { bacino: [7 * h, 0, 2 * Math.sin(w)], petto: [-6 * h, 0, 0], testa: [-3 * h, 0, 3 * Math.sin(w)], ...libro(0.16 + 0.14 * Math.sin(w)), coda: [-12 + 8 * h, 0, 0], coda1: [-8 + 10 * h, 0, 0] }, arti: zampe((k) => { const z = zampa(F[k], S, 0.085, 0.5); return { m: [0, z[0], z[1]], punta: [z[0] > 0.01 ? 18 : 0, 0, 0] }; }) };
    }
    function colpo(u) { // arretra spalancandosi fin quasi a rompersi il dorso; a 0,37 si chiude con uno schianto e scrolla quello che ha preso
      const c = c_(u), a = c([[0, 0], [0.23, 1], [0.315, 1.06], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.30, 0], [0.37, 1], [0.64, 0.9], [0.90, 0], [1, 0]]), sc = c([[0, 0], [0.41, 0], [0.46, 1], [0.52, -1], [0.58, 0.8], [0.64, 0], [1, 0]]), sb = c([[0, 0], [0.37, 0], [0.40, 1], [0.44, 0], [1, 0]]);
      return { alza: [0, -0.025 * a + 0.010 * v - 0.012 * sb, -0.11 * a + 0.20 * v], r: { bacino: [-4 * a + 5 * v, 0, 0], petto: [-5 * a + 4 * v, 7 * sc, 0], testa: [-6 * a + 2 * v, 12 * sc, 16 * sc], ...libro(0.04 + 1.0 * a + 0.05 * sb), coda: [18 * a - 14 * v, 0, 0], coda1: [14 * a, 0, 0] }, arti: zampe((k) => (k[0] === 'a' ? { m: [0, 0, 0.07 * v] } : { m: [0, 0, -0.02 * a] })) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.05 * w]); r.petto = piu(r.petto, [-6 * w, 7 * w, 5 * w]); r.testa = piu(r.testa, [-9 * w, 13 * w, 11 * w]); r.sopra = piu(r.sopra, [-22 * w, 0, 5 * w]); r.sotto = piu(r.sotto, [8 * w, 0, 0]); return b; }
    function caduta(t) { // si accascia, il libro cade aperto sul pavimento e la copertina di sopra si rovescia piano
      const c = c_(t), g = c([[0, 0], [130, -0.08], [460, 1], [530, 0.9], [610, 1], [1500, 1]]), a = c([[0, 0.04], [160, 0.8], [420, 0.5], [900, 1.45], [980, 1.38], [1070, 1.45], [1500, 1.45]]);
      return { suolo: { y: -0.44, ossa: /^(sotto|coda)/ }, alza: [0, -0.170 * g, 0.01 * g], r: { bacino: [2 * g, 0, 7 * g], petto: [5 * g, 0, -4 * g], testa: [7 * g, 7 * g, -4 * g], sopra: [21 - 62 * a, 0, 6 * g], sotto: [6 * g, 0, 0], coda: [-6 * g, 14 * g, 0], coda1: [0, 16 * g, 0] }, arti: zampe((k) => { const l = k[1] === 'D' ? -1 : 1; return { m: [l * 0.09 * g, 0, (k[0] === 'a' ? 0.04 : -0.05) * g], punta: [0, l * 26 * g, 0] }; }) };
    }
    return { cosa: { corpo: 'valkor', base: 'valkor', pelle: { file: 'valkor' }, pezzi: [] }, alto: 1.60, petto: 'petto', basso: true, fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.50 }) };
  })();

  /* ---------- Yhuun: voragine su quattro colonne spezzate. Si impenna, si spalanca e si chiude sull'eroe ---------- */
  const yhuun = (() => {
    const arti = { aD: ['saD', 'gaD', 'zaD'], aS: ['saS', 'gaS', 'zaS'], pD: ['spD', 'gpD', 'zpD'], pS: ['spS', 'gpS', 'zpS'] }, POSTO = { aD: [-0.297, -0.44, 0.185], aS: [0.297, -0.44, 0.185], pD: [-0.262, -0.44, -0.260], pS: [0.262, -0.44, -0.260] };
    const colonne = (f) => Object.fromEntries(Object.keys(arti).map((k) => { const v = f(k) || {}, l = k[1] === 'D' ? -1 : 1; return [k, { m: piu(POSTO[k], v.m || [0, 0, 0]), polo: [l, 0.2, k[0] === 'a' ? 0.4 : -0.4], punta: v.punta || [0, 0, 0], loc: 0 }]; }));
    const labbra = (a) => ({ sopra: [-30 * a, 0, 0], sotto: [24 * a, 0, 0] });
    function attesa(ms, seme) { // inghiotte a vuoto: la gola si muove prima delle labbra
      const t = ms / 1000 + seme * 1.8, r = Math.sin(t * 0.9), g = Math.max(0, Math.sin(t * 0.9 + 0.7)) ** 3;
      return { alza: [0.005 * Math.sin(t * 0.5), 0.007 * r, 0], r: { bacino: [1.5 * r, 4 * Math.sin(t * 0.4), 1.5 * Math.sin(t * 0.5)], gola: [0, 0, 7 * Math.sin(t * 0.7)], ...labbra(0.10 - 0.42 * g) }, s: { gola: [0, 0, 0.030 * g] }, arti: colonne(() => null) };
    }
    function corri(c, passo) { // una colonna alla volta, come un edificio che si sposta
      const f = ((c % 1) + 1) % 1, S = Math.min(0.28, passo * 0.55), w = f * 2 * Math.PI, F = { aD: f, pS: f + 0.25, aS: f + 0.5, pD: f + 0.75 }, h = Math.cos(4 * w);
      return { alza: [0.022 * Math.sin(w), 0.012 * h, 0], r: { bacino: [4 + 1.5 * Math.cos(2 * w), 4 * Math.sin(w), 5 * Math.sin(w)], ...labbra(0.10 + 0.22 * Math.max(0, h)) }, arti: colonne((k) => { const z = zampa(F[k], S, 0.095, 0.68); return { m: [0, z[0], z[1]], punta: [z[0] > 0.01 ? 9 : 0, 0, 0] }; }) };
    }
    function colpo(u) { // si alza sulle colonne dietro e si apre fino in fondo, la brace monta; a 0,37 gli crolla sopra e chiude, poi mastica due volte
      const c = c_(u), a = c([[0, 0], [0.25, 1], [0.31, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.31, 0], [0.37, 1], [0.66, 0.94], [0.90, 0], [1, 0]]), m = c([[0, 0], [0.37, 0], [0.46, 0.55], [0.51, 0], [0.57, 0.45], [0.62, 0], [1, 0]]);
      return { alza: [0, 0.075 * a - 0.050 * v, -0.10 * a + 0.17 * v], r: { bacino: [-23 * a + 24 * v - 4 * m, 0, 3 * m], ...labbra(1.25 * a - 0.60 * v + 1.0 * m) }, s: { gola: [0, 0, 0.055 * a - 0.02 * v] }, arti: colonne((k) => (k[0] === 'a' ? { m: [0, 0.13 * a, 0.05 * a + 0.09 * v], punta: [-20 * a, 0, 0] } : null)) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.015 * w, -0.04 * w]); r.bacino = piu(r.bacino, [-7 * w, 6 * w, 5 * w]); r.sopra = piu(r.sopra, [-16 * w, 0, 5 * w]); r.sotto = piu(r.sotto, [10 * w, 0, 0]); return b; }
    function caduta(t) { // cede una colonna davanti, poi le altre; la roccia batte due volte e la bocca si chiude per sempre
      const c = c_(t), p = c([[0, 0], [260, 1], [620, 0], [1500, 0]]), g = c([[0, 0], [120, 0], [560, 1], [640, 0.92], [730, 1], [800, 0.97], [870, 1], [1500, 1]]), b = c([[0, 0], [200, 1.1], [620, 0.9], [760, 0.35], [1200, -0.62], [1500, -0.62]]);
      return { alza: [-0.03 * p, -0.300 * g, 0.02 * g], r: { bacino: [5 * p - 6 * g, 0, 15 * p + 8 * g], ...labbra(b) }, s: { gola: [0, 0, -0.05 * g] }, arti: colonne((k) => { const l = k[1] === 'D' ? -1 : 1, d = k === 'aD' ? 1.25 : 1; return { m: [l * 0.15 * d * g, -0.005 * g, (k[0] === 'a' ? 0.13 : -0.10) * g], punta: [(k[0] === 'a' ? 9 : -7) * g, 0, -l * 9 * g] }; }) };
    }
    return { cosa: { corpo: 'yhuun', base: 'yhuun', pelle: { file: 'yhuun' }, pezzi: [] }, alto: 1.85, petto: 'gola', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.44 }) };
  })();

  /* ---------- Tsathoggua: il dio rospo dorme. Apre la bocca senza fretta; la lingua di fango parte da sola ---------- */
  const tsathoggua = (() => {
    const arti = { bD: ['omeroD', 'gomitoD', 'manoD'], bS: ['omeroS', 'gomitoS', 'manoS'], gD: ['ancaD', 'ginD', 'piedeD'], gS: ['ancaS', 'ginS', 'piedeS'] }, POSTO = { bD: [-0.400, -0.43, 0.240], bS: [0.400, -0.43, 0.240], gD: [-0.360, -0.435, 0.010], gS: [0.360, -0.435, 0.010] };
    const membra = (f) => Object.fromEntries(Object.keys(arti).map((k) => { const v = f(k) || {}, l = k[1] === 'D' ? -1 : 1; return [k, { m: piu(POSTO[k], v.m || [0, 0, 0]), polo: k[0] === 'b' ? [l, 0.2, -0.6] : [l, 1, 0.6], punta: v.punta || [0, 0, 0], loc: 0 }]; }));
    const palpebre = (a) => ({ palpD: [-34 * a, 0, 0], palpS: [-34 * a, 0, 0] });
    function attesa(ms, seme) { // respira come una frana lenta; il gozzo si gonfia, una palpebra si alza appena
      const t = ms / 1000 + seme * 2, r = Math.sin(t * 0.8), o = Math.max(0, Math.sin(t * 0.37)) ** 10;
      return { alza: [0, 0.004 * r, 0], r: { bacino: [0, 0, 0.8 * Math.sin(t * 0.4)], petto: [-1.6 * r, 0, 0], testa: [2 + 1.5 * Math.sin(t * 0.8 - 0.5), 4 * Math.sin(t * 0.25), 0], mandibola: [1 + 1.5 * r, 0, 0], palpD: [-22 * o, 0, 0], palpS: [-5 * o, 0, 0] }, s: { gozzo: [0, 0.006 * r, 0.026 * Math.sin(t * 0.8 + 0.6)] }, arti: membra(() => null) };
    }
    function corri(c, passo) { // si trascina: mani avanti, poi il ventre segue
      const f = ((c % 1) + 1) % 1, S = Math.min(0.26, passo * 0.5), w = f * 2 * Math.PI, h = Math.cos(w), F = { bD: f, bS: f + 0.08, gD: f + 0.5, gS: f + 0.58 };
      return { alza: [0, 0.022 * Math.max(0, Math.sin(w)), 0.03 * h], r: { bacino: [5 * h, 0, 0], petto: [-4 * h, 0, 2 * Math.sin(w)], testa: [-3 * h, 0, 0], mandibola: [3 + 3 * h, 0, 0], ...palpebre(0.2) }, s: { gozzo: [0, 0.01 * h, 0.015 * h] }, arti: membra((k) => { const z = zampa(F[k], S, 0.075, 0.62); return { m: [0, z[0], z[1]], punta: [z[0] > 0.01 ? 10 : 0, 0, 0] }; }) };
    }
    function colpo(u) { // apre gli occhi, si gonfia all'indietro; a 0,37 la bocca e' un pozzo e la lingua e' gia' addosso; la ritira piano
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.30, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.30, 0], [0.37, 1], [0.60, 0.95], [0.86, 0], [1, 0]]), b = c([[0, 0], [0.24, 0.15], [0.31, 0.5], [0.37, 1], [0.66, 0.9], [0.88, 0], [1, 0]]), st = c([[0, 0], [0.40, 0], [0.45, 1], [0.50, -0.7], [0.56, 0.4], [0.62, 0], [1, 0]]), oc = c([[0, 0], [0.18, 1], [0.75, 1], [1, 0]]);
      return { alza: [0, 0.010 * a - 0.02 * v, -0.05 * a + 0.07 * v], r: { bacino: [-5 * a + 6 * v, 0, 0], petto: [-7 * a + 9 * v, 0, 0], testa: [4 * a - 30 * b, 0, 0], mandibola: [26 * b, 0, 0], ...palpebre(oc), l0: [6 * v, 5 * st, 0], l1: [8 * v, 9 * st, 0], l2: [10 * v, 12 * st, 14 * st] }, s: { gozzo: [0, 0.01 * a, 0.05 * a - 0.03 * v], l0: [0, 0, 0.13 * v], l1: [0, 0, 0.15 * v], l2: [0, 0, 0.17 * v] }, arti: membra((k) => (k[0] === 'b' ? { m: [(k === 'bD' ? -1 : 1) * 0.02 * a, 0, 0.03 * v] } : null)) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.010 * w, -0.025 * w]); r.petto = piu(r.petto, [-5 * w, 4 * w, 2 * w]); r.testa = piu(r.testa, [-7 * w, 7 * w, 4 * w]); r.mandibola = piu(r.mandibola, [10 * w, 0, 0]); r.palpD = [-26 * w, 0, 0]; r.palpS = [-26 * w, 0, 0]; b.s.gozzo = piu(b.s.gozzo, [0, 0, 0.03 * w]); return b; }
    function caduta(t) { // apre gli occhi per la prima volta, si sgonfia, il mento arriva a terra; gli occhi si richiudono: sembra che dorma
      const c = c_(t), o = c([[0, 0], [200, 1.2], [700, 1], [1200, 0]]), g = c([[0, 0], [260, -0.06], [860, 1], [940, 0.95], [1040, 1], [1500, 1]]);
      return { alza: [0, -0.060 * g, 0.03 * g], r: { bacino: [7 * g, 0, 3 * g], petto: [19 * g, 0, 3 * g], testa: [8 * g, 5 * g, 6 * g], mandibola: [12 * Math.max(0, o) - 1, 0, 0], ...palpebre(o) }, s: { petto: [0, -0.100 * g, 0.05 * g], testa: [0, -0.050 * g, 0.03 * g], gozzo: [0, -0.03 * g, -0.03 * g] }, arti: membra((k) => { const l = k[1] === 'D' ? -1 : 1; return k[0] === 'b' ? { m: [l * 0.10 * g, 0, 0.10 * g], punta: [0, l * 20 * g, 0] } : { m: [l * 0.06 * g, 0, 0.02 * g] }; }) };
    }
    return { cosa: { corpo: 'tsathoggua', base: 'tsathoggua', pelle: { file: 'tsathoggua' }, pezzi: [] }, alto: 1.95, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.40 }) };
  })();

  /* ---------- Harkul: bestia rosa coperta di catrame. Cammina su tre zampe, il gancio striscia; si alza, uncina dall'alto e trascina verso di sé ---------- */
  const harkul = (() => {
    const arti = { aD: ['omeroD', 'gomitoD', 'manoD'], aS: ['omeroS', 'gomitoS', 'manoS'], pD: ['ancaD', 'ginD', 'piedeD'], pS: ['ancaS', 'ginS', 'piedeS'] }, POSTO = { aD: [-0.268, -0.215, 0.215], aS: [0.262, -0.425, 0.33], pD: [-0.19, -0.31, -0.385], pS: [0.19, -0.31, -0.385] };
    const zampe = (f) => Object.fromEntries(Object.keys(arti).map((k) => { const v = f(k) || {}, l = k[1] === 'D' ? -1 : 1; return [k, { m: piu(POSTO[k], v.m || [0, 0, 0]), polo: v.polo || (k[0] === 'a' ? [l * 0.7, 0.25, -0.8] : [l * 0.5, 0.2, 1]), punta: v.punta || [0, 0, 0], rolla: v.rolla || 0, loc: v.loc || 0 }]; }));
    function attesa(ms, seme) { // il respiro gonfia la gobba; la testa fruga l'aria a scatti, il gancio raspa
      const t = ms / 1000 + seme * 1.7, r = Math.sin(t * 1.9), scatto = Math.sin(t * 0.8) + 0.5 * Math.sin(t * 2.1), ra = Math.max(0, Math.sin(t * 0.6)) ** 10;
      return { alza: [0.006 * Math.sin(t * 0.7), 0.006 * r, 0], r: { bacino: [0, 1.5 * Math.sin(t * 0.6), 0], petto: [-1.5 * r, 0, 1.5 * Math.sin(t * 0.7)], collo: [2 * r, 9 * scatto, 0], testa: [-2 * r, 8 * scatto, 5 * scatto], mandibola: [5 + 4 * r + 10 * ra, 0, 0], stracci: [0, 0, 3 * Math.sin(t * 1.3)], catena: [5 * Math.sin(t * 1.4), 0, 4 * Math.sin(t * 1.1)] },
        arti: zampe((k) => (k === 'aD' ? { m: [0, 0.01 * r, 0.05 * ra * Math.sin(t * 8)], punta: [6 * Math.sin(t * 1.2), 0, 0] } : null)) };
    }
    function corri(c, passo) { // passo lungo e sbilenco: il braccio col gancio tocca appena e il corpo ci cade sopra
      const f = ((c % 1) + 1) % 1, w = f * 2 * Math.PI, S = Math.min(0.40, passo * 0.46), h = Math.cos(w), g = Math.sin(w), F = { aS: f, pD: f + 0.08, aD: f + 0.5, pS: f + 0.58 };
      return { alza: [0.012 * g, 0.020 * Math.cos(2 * w) - 0.01, 0], r: { bacino: [4 * h, 3 * g, 4 * g], petto: [-5 * h, -4 * g, -5 * g], collo: [-5 + 5 * h, 4 * g, 0], testa: [4 - 6 * h, 0, 4 * g], mandibola: [12 + 7 * h, 0, 0], stracci: [12 + 8 * h, 0, 5 * g], catena: [16 * h, 0, -8 + 8 * g] },
        arti: zampe((k) => { const z = zampa(F[k], S, k[0] === 'a' ? 0.12 : 0.10, 0.55); return { m: [0, z[0], z[1]], punta: [k === 'aD' ? 22 * h : z[0] * (k[0] === 'a' ? 260 : 380), 0, 0] }; }) };
    }
    function colpo(u) { // si drizza sulle zampe di dietro col gancio alto, resta appeso, lo cala (0,37) e strappa la preda verso le fauci
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.31, 1.05], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.31, 0], [0.37, 1], [0.48, 1], [0.66, 0], [1, 0]]), tira = c([[0, 0], [0.42, 0], [0.62, 1], [0.76, 0.8], [1, 0]]), morde = c([[0, 0], [0.24, 0.5], [0.52, 1], [0.60, 0], [0.66, 0.8], [0.72, 0], [1, 0]]);
      const m = c([[0, [0, 0, 0]], [0.10, [-0.10, 0.10, 0.02]], [0.23, [-0.05, 0.62, -0.02]], [0.31, [-0.03, 0.66, -0.05]], [0.37, [0.12, 0.10, 0.42]], [0.45, [0.13, 0.06, 0.40]], [0.64, [0.02, 0.04, 0.10]], [0.82, [0, 0.03, 0.02]], [1, [0, 0, 0]]]);
      return { alza: [0, 0.09 * a - 0.05 * v, -0.07 * a + 0.13 * v - 0.05 * tira], r: { bacino: [-30 * a + 6 * v, 0, 0], petto: [-14 * a + 9 * v, -16 * a + 12 * v - 6 * tira, 0], collo: [18 * a - 8 * v + 8 * tira, 14 * a - 8 * v, 0], testa: [16 * a - 12 * v + 6 * tira, 8 * a, -10 * v + 12 * tira * Math.sin(u * 60) * 0.5], mandibola: [6 + 30 * morde, 0, 0], stracci: [20 * a - 16 * v, 0, 0], catena: [30 * a - 40 * v, 0, -14 * a] },
        arti: zampe((k) => (k === 'aD' ? { m, polo: [-1, 0.2 + 0.4 * a, -0.5], rolla: c([[0, 0], [0.20, 180], [0.50, 180], [0.80, 0], [1, 0]]), punta: [c([[0, 0], [0.23, -165], [0.31, -185], [0.37, -62], [0.46, -50], [0.64, -24], [0.80, 0], [1, 0]]), 0, 0] } : k === 'aS' ? { m: [0.06 * a, 0.30 * a, 0.02 * a + 0.07 * v], punta: [40 * a, 0, 0] } : null)) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.07 * w]); r.petto = piu(r.petto, [-10 * w, 9 * w, 6 * w]); r.collo = piu(r.collo, [-18 * w, 18 * w, 0]); r.testa = piu(r.testa, [-12 * w, 14 * w, 14 * w]); r.mandibola = piu(r.mandibola, [26 * w, 0, 0]); r.catena = piu(r.catena, [30 * w, 0, -16 * w]); b.arti.aD.m = piu(b.arti.aD.m, [-0.04 * w, 0.10 * w, 0]); return b; }
    function caduta(t) { // si inarca, le zampe cedono, il petto batte; il gancio si alza ancora una volta e ricade per ultimo
      const c = c_(t), su = c([[0, 0], [130, 1], [330, 0.3], [470, 0], [1500, 0]]), g = c([[0, 0], [150, 0], [500, 1], [570, 0.93], [650, 1], [1500, 1]]), z = c([[0, 0], [560, 0], [820, 1], [980, 0.9], [1120, 0], [1180, 0.12], [1240, 0], [1500, 0]]), l = c([[0, 0], [380, 0], [760, 1], [1500, 1]]);
      return { suolo: { y: -0.43, ossa: /^(collo|testa|mandibola|stracci|catena)/ }, alza: [0.03 * g, 0.05 * su - 0.315 * g, -0.05 * su], r: { bacino: [-14 * su + 3 * g, 0, 15 * g], petto: [-8 * su + 1 * g, 6 * g, 5 * g], collo: [-20 * su + 7 * g, 14 * l, 0], testa: [-16 * su + 8 * g, 16 * l, 22 * l], mandibola: [6 + 28 * su + 14 * g, 0, 0], stracci: [0, 0, 0], catena: [20 * su, 0, -40 * g] },
        arti: zampe((k) => (k === 'aD' ? { m: [-0.12 * g, 0.22 * z - 0.18 * g * (1 - z), 0.12 * g], punta: [-80 * g + 30 * z, 0, 0] } : k === 'aS' ? { m: [0.14 * g, 0, 0.10 * g], polo: [1, 0.15, -0.7] } : { m: [(k[1] === 'D' ? -0.10 : 0.12) * g, -0.12 * g, -0.10 * g], polo: [k[1] === 'D' ? -1 : 1, 0.2, 0.7], punta: [62 * g, 0, 0] })) };
    }
    return { cosa: { corpo: 'harkul', base: 'harkul', pelle: { file: 'harkul' }, pezzi: [] }, alto: 1.62, petto: 'petto', basso: true, fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.90, dietro: 0.15 }) };
  })();

  /* ---------- Sodd: scimmione carico. Cammina sulle nocche, si impenna e cala i due pugni insieme; le sacche arrivano sempre dopo il corpo ---------- */
  const sodd = (() => {
    const arti = { aD: ['omeroD', 'gomitoD', 'manoD'], aS: ['omeroS', 'gomitoS', 'manoS'], pD: ['ancaD', 'ginD', 'piedeD'], pS: ['ancaS', 'ginS', 'piedeS'] }, POSTO = { aD: [-0.285, -0.36, 0.27], aS: [0.285, -0.36, 0.27], pD: [-0.205, -0.435, -0.225], pS: [0.205, -0.435, -0.225] };
    const zampe = (f) => Object.fromEntries(Object.keys(arti).map((k) => { const l = k[1] === 'D' ? -1 : 1, v = f(k, l) || {}; return [k, { m: piu(POSTO[k], v.m || [0, 0, 0]), polo: v.polo || (k[0] === 'a' ? [l * 0.9, 0.1, -0.5] : [l * 0.6, 0.1, 1]), punta: v.punta || [0, 0, 0], loc: 0 }]; }));
    const bocca = (a) => ({ labD: [0, -a, 0], labS: [0, a, 0] }), sacche = (x, z) => ({ sacA: [x, 0, z], sacB: [x * 0.8, 0, z * 1.2], sacC: [x * 0.6, 0, z * 0.8] });
    function attesa(ms, seme) { // respiro lento; le sacche si gonfiano una dopo l'altra, la bocca si schiude e fiuta
      const t = ms / 1000 + seme * 2.1, r = Math.sin(t * 1.4), a = Math.max(0, Math.sin(t * 0.7)) ** 4, p = (k) => 0.007 * Math.sin(t * 1.4 - k);
      return { alza: [0.012 * Math.sin(t * 0.6), 0.006 * r, 0], r: { bacino: [0, 0, 1.2 * Math.sin(t * 0.6)], petto: [-1.4 * r, 1.5 * Math.sin(t * 0.5), 0], testa: [3 * r, 11 * Math.sin(t * 0.55), 4 * Math.sin(t * 0.8)], ...bocca(4 + 13 * a), ...sacche(1.5 * Math.sin(t * 1.4 - 0.9), 2 * Math.sin(t * 0.6 - 0.8)), stracci: [0, 0, 2 * Math.sin(t)] }, s: { sacA: [0, p(0.6), 0], sacB: [0, p(1.4), 0], sacC: [0, 0, p(2.2)] }, arti: zampe(() => null) };
    }
    function corri(c, passo) { // nocche destra e piede sinistro insieme; a ogni appoggio il carico sbatte
      const f = ((c % 1) + 1) % 1, w = f * 2 * Math.PI, S = Math.min(0.30, passo * 0.45), g = Math.sin(w), h = Math.cos(2 * w), F = { aD: f, pS: f + 0.06, aS: f + 0.5, pD: f + 0.56 };
      return { alza: [0.022 * g, 0.016 * h, 0], r: { bacino: [2 * h, 5 * g, 5 * g], petto: [-3 * h, -7 * g, -6 * g], testa: [3 * h, 5 * g, 3 * g], ...bocca(7 + 4 * h), ...sacche(7 * Math.cos(2 * w - 1.1), -8 * Math.sin(w - 0.8)), stracci: [8, 0, -5 * g] }, arti: zampe((k) => { const z = zampa(F[k], S, k[0] === 'a' ? 0.10 : 0.07, 0.58); return { m: [0, z[0], z[1]], punta: [z[0] * (k[0] === 'a' ? -200 : 260), 0, 0] }; }) };
    }
    function colpo(u) { // si impenna coi pugni sopra la testa e la bocca spalancata, poi cala tutto il peso: urto a 0,37, le sacche arrivano dopo
      const c = c_(u), a = c([[0, 0], [0.24, 1], [0.31, 1.06], [0.37, 0], [1, 0]]), v = c([[0, 0], [0.31, 0], [0.37, 1], [0.60, 0.95], [0.84, 0], [1, 0]]), sb = c([[0, 0], [0.37, 0], [0.41, 1], [0.48, -0.5], [0.56, 0.3], [0.66, 0], [1, 0]]), ur = c([[0, 4], [0.22, 34], [0.33, 38], [0.38, 8], [0.50, 22], [0.70, 10], [1, 4]]);
      const m = c([[0, [0, 0, 0]], [0.11, [0.03, 0.16, 0.05]], [0.23, [-0.05, 0.72, 0.02]], [0.31, [-0.08, 0.76, -0.06]], [0.345, [-0.10, 0.44, 0.24]], [0.37, [-0.11, 0.0, 0.25]], [0.41, [-0.11, 0.02, 0.25]], [0.46, [-0.11, 0, 0.25]], [0.62, [-0.10, 0, 0.23]], [0.74, [-0.03, 0.07, 0.10]], [0.86, [0, 0, 0]], [1, [0, 0, 0]]]);
      return { alza: [0, 0.10 * a - 0.035 * v - 0.010 * sb, -0.08 * a + 0.09 * v], r: { bacino: [-34 * a + 6 * v, 0, 0], petto: [-14 * a + 12 * v, 0, 0], testa: [20 * a - 12 * v, 0, 5 * sb], ...bocca(ur), ...sacche(-12 * a + 20 * sb, 5 * sb), stracci: [24 * a - 14 * v, 0, 0] }, arti: zampe((k, l) => (k[0] === 'a' ? { m: [l * m[0], m[1], m[2]], polo: [l, 0.1 - 0.2 * a, -0.4 + 0.3 * a], punta: [-110 * Math.min(1, a), 0, 0] } : { m: [l * 0.02 * a, 0, 0] })) };
    }
    function urto(w, ora, seme) { const b = attesa(ora, seme), r = b.r; b.alza = piu(b.alza, [0, -0.02 * w, -0.05 * w]); r.petto = piu(r.petto, [-7 * w, 8 * w, 6 * w]); r.testa = piu(r.testa, [-14 * w, 20 * w, 12 * w]); r.labD = piu(r.labD, [0, -24 * w, 0]); r.labS = piu(r.labS, [0, 24 * w, 0]); for (const k of ['sacA', 'sacB', 'sacC']) r[k] = piu(r[k], [18 * w * Math.sin(w * 4), 0, 10 * w]); return b; }
    function caduta(t) { // barcolla, i gomiti cedono, crolla sul petto; il carico gli rotola addosso e si affloscia di lato
      const c = c_(t), su = c([[0, 0], [160, 1], [380, 0.2], [520, 0], [1500, 0]]), g = c([[0, 0], [200, 0], [560, 1], [630, 0.94], [710, 1], [1500, 1]]), k_ = c([[0, 0], [540, 0], [800, 1], [900, 0.86], [1020, 1], [1500, 1]]), e = c([[0, 0], [600, 0], [1300, 1], [1500, 1]]);
      return { alza: [0.02 * su, 0.03 * su - 0.245 * g, -0.05 * su + 0.02 * g], r: { bacino: [-8 * su + 2 * g, 0, 6 * g], petto: [-10 * su + 5 * g, 8 * su, 6 * g], testa: [-20 * su + 14 * g, 18 * g, 20 * g], ...bocca(6 + 28 * su + 16 * g), sacA: [6 * k_, 0, 16 * k_], sacB: [14 * k_, 0, -20 * k_], sacC: [-16 * k_, 0, 0], stracci: [0, 0, 0] }, s: { sacA: [0, -0.05 * e, 0], sacB: [0.02 * e, -0.06 * e, 0.02 * e], sacC: [0, -0.05 * e, 0] },
        arti: zampe((k, l) => (k[0] === 'a' ? { m: [l * 0.14 * g, 0.10 * su * (l > 0 ? 1 : 0) - 0.045 * g, 0.12 * g], polo: [l, 0.25, -0.6], punta: [-50 * g, 0, 0] } : { m: [l * 0.08 * g, 0, -0.07 * g], polo: [l * (0.6 + 0.8 * g), 0.2, 1 - 0.3 * g], punta: [36 * g, l * 20 * g, 0] })) };
    }
    return { cosa: { corpo: 'sodd', base: 'sodd', pelle: { file: 'sodd' }, pezzi: [] }, alto: 1.62, petto: 'petto', fa: fabbrica({ arti, attesa, corri, colpo, urto, caduta, falcata: 0.72 }) };
  })();

  const API = { BESTIE: { sodd, harkul, marchak, ombrell, sivane, dovren, isvar, pellun, moroth, sarvik, dolven, lurr, aelwyn, mirak, nuvren, ghel, isaule, kordath, dolgrim, vesk, tilmar, aurgon, bardel, yune, karth, menulor, nereth, tuul, vask, emmerac, zhurak, ael, vorgul, ithrenn, veth, oroc, lisaeu, kyrmund, gaul, ymrik, seloth, vhaalor, illyr, tsu, valkor, yhuun, tsathoggua }, piega, unisci, fabbrica };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_BESTIE3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
