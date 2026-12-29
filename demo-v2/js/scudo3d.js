/* Scudo e seconda arma nella mano sinistra dei corpi 3D: forma dello scudo, dove sta sull'avambraccio e come si tiene il braccio.
   Le immagini vengono da scripts/personaggi3d/scudi.py. Le regole non cambiano: qui si vede soltanto. */
(function (root) {
  'use strict';
  const VERSIONE = '20281231a', RAGGIO = 0.33, GOCCIA = new Set(['paladino', 'chierico']);
  /* lo scudo segue il peso dell'armatura: piccolo di ferro con le leggere, alto e squadrato con le pesanti; paladini e chierici tengono quello col segno */
  const LEGGERE = new Set(['armatura_cuoio', 'cuoio_borchiato', 'corteccia_corvenne']), PESANTI = new Set(['cotta_maglia', 'corazza_strisce', 'armatura_piastre', 'piastre_concilio']);
  const forma = (classe, armatura) => (GOCCIA.has(classe) ? 'goccia' : PESANTI.has(armatura) ? 'torre' : LEGGERE.has(armatura) ? 'brocchiero' : 'tondo');
  function bordo(f, a) { // a = 0 in alto; lo stesso conto sta in scudi.py
    if (f === 'tondo') return 0.97;
    if (f === 'brocchiero') return 0.66;
    const c = Math.cos(a), s = Math.abs(Math.sin(a));
    if (f === 'torre') return Math.min(0.97 / Math.max(Math.abs(c), 1e-3), 0.62 / Math.max(s, 1e-3), 1.06);
    return c > 0 ? Math.min(0.80 / Math.max(c, 1e-3), 0.74 / Math.max(s, 1e-3), 0.92) : 0.74 + 0.23 * Math.pow(-c, 2.2);
  }
  const BOCCIA = { tondo: 0.2, brocchiero: 0.3, torre: 0.2 };
  /* raggio 1, faccia verso +z, alto verso +y; davanti e dietro sono due gusci, l'orlo li unisce */
  function geometria(f) {
    const G = 40, A = 7, pos = [], nor = [], uv = [], ind = [], gonfio = (r) => 0.24 * (1 - r * r);
    for (const lato of [1, -1]) for (let i = 0; i <= A; i++) for (let j = 0; j <= G; j++) {
      const a = j / G * Math.PI * 2, q = i / A, r = q * bordo(f, a), x = Math.sin(a) * r, y = Math.cos(a) * r, boccia = lato > 0 && BOCCIA[f] && r < BOCCIA[f] ? BOCCIA[f] / 2 * Math.sqrt(1 - (r / BOCCIA[f]) ** 2) : 0;
      pos.push(x, y, gonfio(q) + boccia - (lato > 0 ? 0 : 0.055));
      const n = [0.48 * x, 0.48 * y, 1], l = Math.hypot(...n) * lato; nor.push(n[0] / l, n[1] / l, n[2] / l);
      uv.push((x + 1) / 4 + (lato > 0 ? 0 : 0.5), (1 - y) / 2);
    }
    const W = G + 1, N = W * (A + 1);
    for (let i = 0; i < A; i++) for (let j = 0; j < G; j++) {
      const a = i * W + j, b = a + W; ind.push(a, b + 1, b); if (i) ind.push(a, a + 1, b + 1);
      ind.push(N + a, N + b, N + b + 1); if (i) ind.push(N + a, N + b + 1, N + a + 1);
    }
    for (let j = 0; j < G; j++) { const a = A * W + j; ind.push(a, a + 1, N + a + 1, a, N + a + 1, N + a); }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), uv: new Float32Array(uv), ind: new Uint16Array(ind) };
  }
  const attese = {};
  function carica(f) {
    if (!attese[f]) {
      attese[f] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok({ forma: f, immagine: root.SQ_CORPO3D ? root.SQ_CORPO3D.perTelefono(i) : i }); i.onerror = no; i.src = 'art/persona3d/scudi/' + f + '.webp?v=' + VERSIONE; });
      attese[f].catch(() => { delete attese[f]; });
    }
    return attese[f];
  }
  const meno = (a, b) => a.map((v, i) => v - b[i]), piu = (a, b) => a.map((v, i) => v + b[i]), per = (a, k) => a.map((v) => v * k), punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const croce = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uno = (a) => per(a, 1 / (Math.hypot(...a) || 1));
  const gira = (q, v) => { const u = [q[0], q[1], q[2]], t = per(croce(u, v), 2); return piu(piu(v, per(t, q[3])), croce(u, t)); };
  /* il braccio che porta qualcosa: mano dal centro della spalla in lunghezze di braccio, come le altre pose */
  const GUARDIA = { scudo: { a: [0.08, -0.40, 0.64], gomito: [0.9, -0.5, -0.05] }, lama: { a: [0.20, -0.60, 0.56], gomito: [0.8, -0.4, -0.5], arma: [-0.42, 0.34, 0.84], filo: [0.1, -0.9, 0.3] } };
  const PARATA = { a: [-0.06, 0.24, 0.72], gomito: [0.95, -0.30, 0.15] };
  /* cosa: 'scudo' o 'lama'; tipo: che cosa sta facendo il corpo; t: a che punto è il gesto; corre 0..1 */
  function tieni(p, cosa, tipo, t, corre) {
    if (!cosa) return p;
    const G = GUARDIA[cosa], m = p.manoS || {}, mix = (a, b, w) => (a ? a.map((v, i) => v * (1 - w) + b[i] * w) : b), salto = (a, b, u) => { const k = Math.max(0, Math.min(1, (u - a) / (b - a))); return k * k * (3 - 2 * k); };
    const w = tipo === 'preso' ? 0.45 : tipo === 'colpo' ? 0.8 : 1 - 0.22 * (corre || 0), su = tipo === 'para' && cosa === 'scudo' ? salto(0, 0.17, t) * (1 - salto(0.62, 1, t)) : 0;
    const manoS = { ...m, a: mix(mix(m.a, G.a, w), PARATA.a, su), gomito: mix(mix(m.gomito, G.gomito, w), PARATA.gomito, su) };
    if (G.arma) { manoS.arma = mix(m.arma, G.arma, 1); manoS.filo = G.filo; }
    const q = { ...p, manoS };
    if (cosa === 'scudo' && (tipo === '' || tipo === 'para')) { // la destra tiene l'arma di fianco, pronta, fuori dallo scudo
      const D = p.manoD || {}, k = 1 - 0.5 * (corre || 0);
      q.manoD = { ...D, a: mix(D.a, [-0.34, -0.66, 0.16], k), arma: mix(D.arma, [-0.30, 0.30, 0.90], tipo === 'para' ? 1 : k), filo: mix(D.filo, [0.1, -0.9, 0.3], k) };
    }
    delete q.asta; // la sinistra è occupata: non corre sul manico dell'altra arma
    return q;
  }
  /* 16 numeri in colonna per la matrice dell'oggetto. Lo scudo sta di piatto sull'avambraccio e il polso lo gira perché guardi sempre avanti, un po' a sinistra */
  function matrice(sk, chi, fuori) {
    const r = Math.min(RAGGIO / chi.metri, 0.235), g = sk.P.avambS, l = meno(sk.P.manoS, g), u = uno(l), togli = (v, a) => meno(v, per(a, punto(v, a)));
    const n = uno(togli(gira(sk.R.busto, [0.42, 0.10, 0.90]), u)), y = uno(togli(gira(sk.R.busto, [0, 1, 0]), n)), t = piu(piu(g, per(l, 0.62)), per(n, 0.035));
    [...per(croce(y, n), r), 0, ...per(y, r), 0, ...per(n, r), 0, ...t, 1].forEach((v, i) => { fuori[i] = v; });
    return fuori;
  }
  const API = { forma, bordo, geometria, carica, tieni, matrice, GUARDIA };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_SCUDO3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
