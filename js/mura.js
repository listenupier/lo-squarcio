/* Il Baratro — i muri delle stanze chiuse, pietra per pietra: corsi sfalsati, teste rotte, pilastri agli incroci, costoloni spezzati di volta
   sulla parete di fondo e, fuori, la roccia in cui il luogo è scavato. Solo aspetto. Lo usa js/esplora3d.js.
   Si costruisce solo quello che chi guarda può vedere: la faccia nord di un muro non si vede mai. */
(function (root) {
  'use strict';
  /* una pietra a vista: fronte, sopra, fianchi e smusso. verso = dove guarda la faccia: s, o, e */
  const corso = (c, x, y, z, l, h, sp, t, verso) => c.pietra(x, y, z, l, h, sp, t, verso === 's' ? 0 : verso === 'e' ? Math.PI / 2 : -Math.PI / 2);
  /* riveste di pietre una faccia lunga `l` e alta `h`, al centro in (x,z); k sposta le fughe da una casella all'altra */
  function faccia(c, T, x, z, l, h, verso, r, k, ricco) {
    const righe = Math.max(2, Math.round(h / (ricco ? 0.2 : 0.3))), a = h / righe;
    for (let j = 0; j < righe; j++) {
      const n = Math.max(1, Math.round(l / (ricco ? 0.36 : 0.52) + ((j + k) % 2 ? 0.25 : -0.25))); let da = -l / 2;
      for (let i = 0; i < n; i++) {
        const w = i === n - 1 ? l / 2 - da : (l / n) * (0.78 + r() * 0.44), m = da + w / 2, sp = 0.03 + r() * 0.055, t = r() < 0.5 ? T.PIETRA : T.PIETRA2;
        da += w;
        if (w < 0.05) continue;
        const [X, Z] = verso === 's' ? [x + m, z] : [x, z + m];
        corso(c, X, j * a, Z, w - 0.012, a - 0.01, sp, t, verso);
      }
    }
  }
  /* un muro fra due stanze. q: {x,z,l,p} il pezzo, già in coordinate del tabellone; vista: quali facce si vedono */
  function pezzo(c, T, q, h, r, k, ricco, vista) {
    c.blocco(q.x, 0, q.z, q.l, h - 0.1, q.p, T.PIETRA2, 0, 0);
    if (vista.s) faccia(c, T, q.x, q.z + q.p / 2, q.l, h - 0.1, 's', r, k, ricco);
    if (vista.o) faccia(c, T, q.x - q.l / 2, q.z, q.p, h - 0.1, 'o', r, k, ricco);
    if (vista.e) faccia(c, T, q.x + q.l / 2, q.z, q.p, h - 0.1, 'e', r, k, ricco);
    testa(c, T, q.x, q.z, q.l, q.p, h - 0.1, r);
  }
  /* la cima: pietre di misure diverse, qualcuna manca, qualcuna sporge */
  function testa(c, T, x, z, l, p, y, r) {
    const lungo = l >= p, tot = lungo ? l : p, n = Math.max(1, Math.round(tot / 0.42)); let da = -tot / 2;
    for (let i = 0; i < n; i++) {
      const w = i === n - 1 ? tot / 2 - da : (tot / n) * (0.8 + r() * 0.4), m = da + w / 2, h = r() < 0.14 ? 0.03 : 0.07 + r() * 0.1, largo = (lungo ? p : l) * (0.94 + r() * 0.14);
      da += w;
      c.blocco(x + (lungo ? m : 0), y - 0.01, z + (lungo ? 0 : m), lungo ? w - 0.015 : largo, h, lungo ? largo : w - 0.015, r() < 0.8 ? T.CIMA : T.PIETRA2, (r() - 0.5) * 0.05, 0.035);
    }
  }
  function pilastro(c, T, x, z, h, r) {
    c.blocco(x, 0, z, 0.74, 0.14, 0.74, T.PIETRA2, 0, 0.05); c.blocco(x, 0.14, z, 0.62, h - 0.28, 0.62, T.PIETRA, 0, 0.07);
    c.blocco(x, h * 0.46, z, 0.66, 0.06, 0.66, T.PIETRA2, 0, 0.02); c.blocco(x, h - 0.14, z, 0.78, 0.15, 0.78, T.PIETRA2, (r() - 0.5) * 0.04, 0.05); c.blocco(x, h, z, 0.5, 0.07, 0.5, T.CIMA, r() * 0.3, 0.04);
  }
  /* il costolone di una volta crollata: sale dalla parete e si spezza sopra la stanza. (dx,dz) = verso l'interno */
  function costolone(c, T, x, y, z, dx, dz, r) {
    const n = 4 + Math.floor(r() * 2), R = 1.15;
    for (let k = 0; k < n; k++) { const a = k * 0.2, f = R * (1 - Math.cos(a)), u = R * Math.sin(a), s = 0.17 - k * 0.008; c.blocco(x + dx * (0.1 + f), y + u, z + dz * (0.1 + f), dx ? 0.2 : s, 0.25, dz ? 0.2 : s, k % 2 ? T.PIETRA : T.PIETRA2, 0, 0.035); }
  }
  /* la roccia in cui è scavato: una superficie sola, spezzata, che parte dalla cima del muro e sale verso il buio.
     L'altezza dipende solo dal punto, così due caselle vicine combaciano */
  const caso = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return q - Math.floor(q); };
  function roccia(c, T, mx, mz, dx, dz, alto, passi, scende) {
    const su = 0.5, fuori = [0.1, 0.5, 1, 1.6, 2.4, 3.3].slice(0, passi + 1);
    const P = (a, i) => {
      const f = fuori[i], h = alto - scende * a, x = mx + (dx ? dx * f : a), z = mz + (dz ? dz * f : a), gx = Math.round(x * 2), gz = Math.round(z * 2), q = caso(gx, gz);
      return [x + (i ? (caso(gz, gx) - 0.5) * 0.3 : 0), i ? Math.max(0.1, h - 0.22 + f * 0.24 * (0.4 + q) + (q - 0.5) * 0.55) : h - 0.16, z + (i ? (caso(gx + 9, gz) - 0.5) * 0.3 : 0)];
    };
    for (let i = 0; i < passi; i++) for (const a of [-0.5, 0]) {
      const A = P(a, i), B = P(a + su, i), C = P(a + su, i + 1), D = P(a, i + 1);
      for (const t of (i + a * 2) % 2 ? [[A, B, C], [A, C, D]] : [[A, B, D], [B, C, D]]) {
        const u = [0, 1, 2].map((k) => t[1][k] - t[0][k]), v = [0, 1, 2].map((k) => t[2][k] - t[0][k]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = Math.hypot(...n) || 1, giu = n[1] < 0;
        n = n.map((k) => (giu ? -k : k) / m); const [p, q, r] = giu ? [t[0], t[2], t[1]] : t;
        c.faccia([p, q, r, r], n, i < 2 ? T.PIETRA2 : T.CIMA);
      }
    }
  }
  /* il muro che gira attorno e la roccia dietro. i: numero della casella lungo il lato; h: quanto è alto lì */
  function esterno(c, T, x, z, verso, h, r, i, spesso, ricco, scende = 0) {
    const dx = { o: -1, e: 1 }[verso] || 0, dz = { n: -1, s: 1 }[verso] || 0, mx = x + dx * (0.5 + spesso / 2), mz = z + dz * (0.5 + spesso / 2), l = dx ? spesso : 1, p = dz ? spesso : 1;
    if (verso === 's') { for (let k = 0; k < 2; k++) c.blocco(mx - 0.25 + k * 0.5, 0, mz, 0.48, 0.1 + r() * 0.09, spesso * (0.9 + r() * 0.3), r() < 0.5 ? T.PIETRA : T.PIETRA2, (r() - 0.5) * 0.08, 0.04); return; }
    c.blocco(mx, 0, mz, l, h - 0.1, p, T.PIETRA2, 0, 0);
    faccia(c, T, x + dx * 0.5, z + dz * 0.5, 1, h - 0.1, verso === 'n' ? 's' : verso === 'o' ? 'e' : 'o', r, i, ricco);
    testa(c, T, mx, mz, l, p, h - 0.1, r);
    if (i % 3 === 0 && h > 0.8) {
      c.blocco(x + dx * 0.47, 0, z + dz * 0.47, dx ? 0.16 : 0.3, h + 0.04, dz ? 0.16 : 0.3, T.PIETRA, 0, 0.04); c.blocco(x + dx * 0.44, h - 0.12, z + dz * 0.44, dx ? 0.26 : 0.42, 0.13, dz ? 0.26 : 0.42, T.PIETRA2, 0, 0.04);
      if (h > 1) costolone(c, T, x + dx * 0.5, h, z + dz * 0.5, -dx, -dz, r);
    }
    roccia(c, T, mx, mz, dx, dz, h, ricco ? 5 : 3, scende);
  }
  const API = { faccia, pezzo, testa, pilastro, costolone, esterno };
  if (typeof module !== 'undefined') module.exports = API; else root.SQ_MURA = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
