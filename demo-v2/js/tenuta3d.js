/* Il Baratro — come i corpi 3D tengono le armi che non sono spade e asce: arco nella sinistra con la corda che si tende,
   balestra a due mani, lance e bastoni in piedi accanto al corpo, armi da lancio che lasciano la mano.
   Le pose sono scritte come in js/colpi3d.js; chi le usa è js/corpo3d.js, i pezzi li mette in scena js/board3d.js. */
(function (root) {
  'use strict';
  /* corda = a che altezza (metri dall'impugnatura) è legata ai flettenti */
  const ARCHI = { arco_corto: 0.48, arco_lungo: 0.76, arco_composito: 0.42 };
  const ASTE = new Set(['bastone', 'lancia', 'giavellotto', 'tridente', 'picca', 'alabarda', 'falce_guerra']);
  const tenuta = (id) => (ARCHI[id] ? 'arco' : ASTE.has(id) ? 'asta' : id === 'balestra_leggera' || id === 'balestra_pesante' ? 'balestra' : id === 'balestra_mano' ? 'pistola' : id === 'frusta' || id === 'falcetto' ? 'fianco' : '');
  const mix = (a, b, w) => (a ? a.map((v, i) => v * (1 - w) + b[i] * w) : b.slice());

  /* la guardia: la posa da fermo o in corsa, corretta per ciò che tiene in mano */
  function guardia(p, come, corre = 0) {
    if (come === 'asta') { // in piedi e un po' in fuori: dall'alto, inclinata in avanti, sparirebbe; in corsa si abbassa
      const m = p.manoD || {};
      return { ...p, manoD: { ...m, a: mix(m.a, [-0.44, -0.58, 0.36], 1 - 0.35 * corre), arma: [-0.20 + 0.28 * corre, 0.96 - 0.24 * corre, -0.18 + 0.88 * corre], filo: [0, -0.2 - 0.4 * corre, 0.97], gomito: [-0.85, -0.35, -0.5] } };
    }
    if (come === 'arco') { // l'arco sta diritto nella sinistra, aperto verso l'esterno perché dall'alto se ne veda la curva
      const m = p.manoS || {};
      return { ...p, manoS: { ...m, a: mix(m.a, [0.46, -0.64, 0.32], 1 - 0.6 * corre), ...LENTO, gomito: [0.8, -0.3, -0.55] } };
    }
    if (come === 'balestra') return { ...p, manoD: { ...(p.manoD || {}), a: [-0.02, -0.62, 0.42], arma: [0.52, 0.10 - 0.1 * corre, 0.85], filo: [0, -1, 0], gomito: [-0.8, -0.5, -0.3] } };
    if (come === 'pistola') return { ...p, manoD: { ...(p.manoD || {}), arma: [0.20, -0.42, 0.88], filo: [0, -0.90, -0.43] } };
    if (come === 'fianco') return { ...p, manoD: { ...(p.manoD || {}), arma: [-0.22, -0.42, 0.88], filo: [0, -0.90, -0.43] } }; // cose curve o molli: lungo il fianco, non davanti alla cintura
    return p;
  }
  const LENTO = { arma: [0.44, 0.88, -0.16], filo: [0.36, 0, 0.93] };
  /* chi ha l'arco lo tiene per il verso giusto anche nelle mosse che non ne sanno niente (parata, colpo preso) */
  const completa = (p, come) => (come === 'arco' && p.manoS && !p.manoS.arma ? { ...p, manoS: { ...p.manoS, ...LENTO } } : p);
  /* quale tiro fa chi colpisce da lontano */
  const tiro = (fam) => (fam === 'arco' ? 'arco' : fam === 'balestra' ? 'mira' : 'lancio');

  /* un bastone lungo in mano a uno gnomo toccherebbe terra: la mano lo impugna più in basso. coda = metri sotto la mano, metri = statura */
  const scorre = (coda, metri) => Math.max(0, coda - metri * 0.40);

  /* ---------- corda e freccia ---------- */
  /* i punti della corda nel modello: [indice, quanto seguono la mano] */
  function corda(pos, id) {
    const Y = ARCHI[id], q = [];
    let zc = 0, n = 0;
    for (let i = 0; i < pos.length; i += 3) if (Math.abs(pos[i]) < 0.0125 && Math.abs(pos[i + 1]) < 0.06 && pos[i + 2] < -0.09) { zc += pos[i + 2]; n++; }
    zc /= n || 1; // la corda è dritta: chi non sta su questa linea è legno
    if (Y && n) for (let i = 0; i < pos.length; i += 3) if (Math.abs(pos[i]) < 0.0125 && Math.abs(pos[i + 1]) < Y * 0.85 && Math.abs(pos[i + 2] - zc) < 0.02) q.push([i, 1 - Math.max(0, Math.abs(pos[i + 1]) - 0.03) / Y]);
    return q;
  }
  /* sposta la corda: d = [x, y, z] in metri, nel sistema dell'arco */
  function tendi(pos, ferma, punti, d) { for (const [i, w] of punti) for (let k = 0; k < 3; k++) pos[i + k] = ferma[i + k] + d[k] * w; }

  /* freccia lungo +Y, la cocca nell'origine, in metri. [posizioni, colori] a triangoli sciolti */
  function freccia(lunga = 0.74) {
    const pos = [], col = [], tri = (a, b, c, t) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) col.push(...t); }, r = 0.0055, L = [0.30, 0.21, 0.13], F = [0.42, 0.42, 0.44], P = [0.52, 0.47, 0.38];
    const c = (k, y, q) => [Math.cos(k * Math.PI / 2.5) * q, y, Math.sin(k * Math.PI / 2.5) * q];
    for (let k = 0; k < 5; k++) {
      tri(c(k, 0, r), c(k, lunga, r), c(k + 1, 0, r), L); tri(c(k + 1, 0, r), c(k, lunga, r), c(k + 1, lunga, r), L);
      tri(c(k, lunga, 0.013), [0, lunga + 0.055, 0], c(k + 1, lunga, 0.013), F); tri(c(k, lunga, 0.013), c(k + 1, lunga, 0.013), [0, lunga - 0.01, 0], F);
    }
    for (let k = 0; k < 3; k++) { const a = k * 2.094, x = Math.cos(a), z = Math.sin(a), q = (o, y) => [x * o, y, z * o]; tri(q(r, 0.03), q(0.026, 0.02), q(0.026, 0.085), P); tri(q(r, 0.03), q(0.026, 0.085), q(r, 0.13), P); }
    return [new Float32Array(pos), new Float32Array(col)];
  }
  /* matrice 4x4 (16 numeri in colonna) della freccia: parte da a, punta verso b; s = scala da metri a modello */
  function matriceFreccia(a, b, s, fuori) {
    const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d) || 1, y = d.map((v) => v / l), x0 = Math.abs(y[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], p = x0[0] * y[0] + x0[1] * y[1], x1 = x0.map((v, i) => v - y[i] * p), lx = Math.hypot(...x1), x = x1.map((v) => v / lx), z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    [x, y, z].forEach((c, k) => { for (let i = 0; i < 3; i++) fuori[k * 4 + i] = c[i] * s; fuori[k * 4 + 3] = 0; }); for (let i = 0; i < 3; i++) fuori[12 + i] = a[i]; fuori[15] = 1;
    return fuori;
  }

  const API = { ARCHI, ASTE, tenuta, guardia, completa, tiro, scorre, corda, tendi, freccia, matriceFreccia };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_TENUTA3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
