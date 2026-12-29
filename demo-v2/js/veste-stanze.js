/* Il Baratro — le pareti delle stanze: che cosa c'è appeso, appoggiato o cresciuto sul muro, secondo il pavimento della stanza («suolo»).
   Solo aspetto: sta nella rientranza fra la casella e il muro, non occupa caselle e nessuna regola la conosce. La chiama js/esplora3d.js. */
(function (root) {
  'use strict';
  /* c = il cantiere di esplora3d.js; T = i numeri delle tinte; q = {x, z: faccia del muro, f: quanto spazio c'è davanti, h: altezza del muro, r: dado, luce} */
  const PEZZI = {
    mensola(c, T, q) {
      const y = q.h * 0.5, z = q.z + 0.08;
      c.blocco(q.x, y, z, 0.78, 0.035, 0.15, T.LEGNO, 0, 0.01);
      for (const g of [-0.3, 0.3]) c.blocco(q.x + g, y - 0.08, z - 0.03, 0.04, 0.08, 0.09, T.LEGNO2, 0, 0.01);
      for (let k = 0; k < 6; k++) {
        const x = q.x - 0.31 + k * 0.125, a = 0.08 + q.r() * 0.08, t = [T.FOGLIA, T.BUCCIA, T.OSSO, T.BRONZO, T.ACQUA][Math.floor(q.r() * 5)];
        if (q.r() < 0.18) continue;
        c.ramo([x, y + 0.035, z], [x, y + 0.035 + a, z], 0.04, 0.036, t); c.ramo([x, y + 0.035 + a, z], [x, y + 0.08 + a, z], 0.018, 0.014, t);
      }
    },
    libri(c, T, q) {
      for (const y of [0.1, q.h * 0.56]) {
        c.blocco(q.x, y, q.z + 0.08, 0.84, 0.03, 0.15, T.LEGNO2, 0, 0.01);
        for (let x = -0.39; x < 0.36;) { const l = 0.035 + q.r() * 0.035, a = 0.11 + q.r() * 0.08; if (q.r() > 0.12) c.blocco(q.x + x + l / 2, y + 0.03, q.z + 0.075, l * 0.92, a, 0.11, [T.CUOIO, T.BUCCIA, T.FOGLIA, T.STOFFA, T.LEGNO][Math.floor(q.r() * 5)], 0, 0.008); x += l; }
      }
      for (const g of [-0.43, 0.43]) c.blocco(q.x + g, 0, q.z + 0.08, 0.04, q.h * 0.92, 0.16, T.LEGNO, 0, 0.01);
    },
    pannelli(c, T, q) {
      const a = q.h * 0.62;
      for (const g of [-0.25, 0.25]) { c.blocco(q.x + g, 0, q.z + 0.015, 0.48, a, 0.03, T.LEGNO2, 0, 0.01); c.blocco(q.x + g, 0.09, q.z + 0.035, 0.34, a - 0.17, 0.02, T.LEGNO, 0, 0.012); }
      c.blocco(q.x, a, q.z + 0.03, 1, 0.045, 0.07, T.LEGNO, 0, 0.012); c.blocco(q.x, 0, q.z + 0.03, 1, 0.05, 0.06, T.LEGNO, 0, 0.01);
    },
    quadro(c, T, q) {
      PEZZI.pannelli(c, T, q);
      const y = q.h * 0.42, a = q.h * 0.5, l = 0.3 + q.r() * 0.2;
      c.blocco(q.x, y, q.z + 0.06, l, a, 0.04, T.BRONZO, 0, 0.015); c.blocco(q.x, y + 0.04, q.z + 0.075, l - 0.09, a - 0.08, 0.02, T.NERO, 0, 0.005);
      c.palla(q.x, y + a * 0.56, q.z + 0.086, 0.045, T.FELTRO, 1.2); c.blocco(q.x, y + 0.05, q.z + 0.083, l * 0.4, a * 0.3, 0.014, T.CUOIO, 0, 0.007);
    },
    stendardo(c, T, q) {
      const y = q.h * 0.96, giu = 0.12 + q.r() * 0.08, tinta = q.r() < 0.6 ? T.BUCCIA : T.ACQUA;
      c.ramo([q.x - 0.26, y, q.z + 0.07], [q.x + 0.26, y, q.z + 0.07], 0.02, 0.02, T.LEGNO2); for (const g of [-0.27, 0.27]) c.palla(q.x + g, y, q.z + 0.07, 0.034, T.BRONZO);
      for (let k = 0; k < 4; k++) { const b = giu + (k === 1 || k === 2 ? 0.09 : 0) + q.r() * 0.03; c.blocco(q.x - 0.165 + k * 0.11, b, q.z + 0.055 + (k % 2) * 0.012, 0.108, y - b, 0.02, tinta, 0, 0.004); }
      c.ramo([q.x, y - 0.3, q.z + 0.085], [q.x, y - 0.1, q.z + 0.085], 0.018, 0.018, T.BRONZO); c.ramo([q.x - 0.08, y - 0.16, q.z + 0.085], [q.x + 0.08, y - 0.16, q.z + 0.085], 0.016, 0.016, T.BRONZO);
    },
    finestra(c, T, q) {
      const y = q.h * 0.26, a = q.h * 0.56, era = c.acceso;
      c.blocco(q.x, y - 0.05, q.z + 0.04, 0.56, 0.05, 0.12, T.PIETRA, 0, 0.015); c.blocco(q.x, y, q.z + 0.01, 0.44, a, 0.03, T.LEGNO2, 0, 0.01);
      c.acceso = q.luce ? 150 : 0; for (const g of [-0.1, 0.1]) for (const b of [0.03, a / 2 + 0.01]) c.blocco(q.x + g, y + b, q.z + 0.02, 0.17, a / 2 - 0.045, 0.024, q.luce ? T.TELA : T.NERO, 0, 0.004); c.acceso = era;
      for (const g of [-1, 1]) { c.blocco(q.x + g * 0.31, y, q.z + 0.06, 0.19, a, 0.03, T.FOGLIA, g * 0.5, 0.01); c.blocco(q.x + g * 0.31, y + a * 0.45, q.z + 0.078, 0.17, 0.03, 0.02, T.FERRO, g * 0.5, 0.004); }
      c.blocco(q.x, y + a, q.z + 0.05, 0.6, 0.05, 0.13, T.LEGNO, 0, 0.015);
    },
    pilastro(c, T, q) {
      c.blocco(q.x, 0, q.z + 0.06, 0.34, 0.1, 0.18, T.PIETRA, 0, 0.03); c.blocco(q.x, 0.1, q.z + 0.045, 0.22, q.h - 0.16, 0.12, T.PIETRA, 0, 0.03); c.blocco(q.x, q.h - 0.08, q.z + 0.06, 0.34, 0.09, 0.18, T.PIETRA, 0, 0.03);
    },
    catene(c, T, q) {
      c.blocco(q.x, q.h * 0.78, q.z + 0.03, 0.62, 0.06, 0.06, T.FERRO, 0, 0.015);
      for (const g of [-0.22, 0.02, 0.23]) {
        const giu = 0.08 + q.r() * 0.2; let y = q.h * 0.78;
        for (let k = 0; y > giu; k++) { c.blocco(q.x + g, y - 0.055, q.z + 0.07, k % 2 ? 0.05 : 0.02, 0.06, k % 2 ? 0.02 : 0.05, T.FERRO, 0, 0.008); y -= 0.05; }
        c.ramo([q.x + g - 0.05, y, q.z + 0.07], [q.x + g + 0.05, y, q.z + 0.07], 0.022, 0.022, T.FERRO);
      }
    },
    ganci(c, T, q) {
      const y = q.h * 0.9;
      c.ramo([q.x - 0.44, y, q.z + 0.09], [q.x + 0.44, y, q.z + 0.09], 0.024, 0.024, T.FERRO);
      for (const g of [-0.3, 0, 0.3]) {
        const giu = 0.08 + q.r() * 0.08; c.ramo([q.x + g, y, q.z + 0.09], [q.x + g, y - giu, q.z + 0.09], 0.014, 0.014, T.FERRO);
        if (q.r() < 0.7) { c.palla(q.x + g, y - giu - 0.11, q.z + 0.09, 0.075, q.r() < 0.5 ? T.CUOIO : T.BUCCIA, 1.7); c.ramo([q.x + g, y - giu - 0.22, q.z + 0.09], [q.x + g, y - giu - 0.29, q.z + 0.09], 0.02, 0.014, T.OSSO); }
        else c.ramo([q.x + g, y - giu, q.z + 0.09], [q.x + g + 0.05, y - giu - 0.05, q.z + 0.11], 0.016, 0.01, T.FERRO);
      }
    },
    pentole(c, T, q) {
      const y = q.h * 0.86;
      c.ramo([q.x - 0.42, y, q.z + 0.06], [q.x + 0.42, y, q.z + 0.06], 0.018, 0.018, T.FERRO);
      for (const [g, r] of [[-0.3, 0.1], [-0.04, 0.075], [0.18, 0.06], [0.35, 0.05]]) { c.ramo([q.x + g, y, q.z + 0.08], [q.x + g, y - 0.16, q.z + 0.08], 0.014, 0.014, T.FERRO); c.ramo([q.x + g, y - 0.16 - r, q.z + 0.05], [q.x + g, y - 0.16 - r, q.z + 0.1], r, r * 0.92, T.BRONZO); c.palla(q.x + g, y - 0.16 - r, q.z + 0.1, r * 0.9, q.r() < 0.5 ? T.BRONZO : T.FERRO, 1); }
    },
    rete(c, T, q) {
      const a = q.h * 0.94, P = (u, v) => [q.x - 0.42 + u * 0.84, a - v * (a - 0.1) - Math.sin(u * Math.PI) * 0.1, q.z + 0.05 + Math.sin(u * 9 + v * 5) * 0.02 + v * 0.06];
      for (let k = 0; k <= 5; k++) for (let j = 0; j < 4; j++) { if (k < 5) c.ramo(P(k / 5, j / 4), P((k + 1) / 5, (j + 1) / 4), 0.011, 0.011, T.TELA); if (k > 0) c.ramo(P(k / 5, j / 4), P((k - 1) / 5, (j + 1) / 4), 0.011, 0.011, T.TELA); }
      for (const u of [0, 0.5, 1]) c.palla(...P(u, 0), 0.04, T.BUCCIA);
    },
    corde(c, T, q) {
      for (const [g, r] of [[-0.24, 0.13], [0.2, 0.1]]) {
        const y = q.h * 0.56; c.blocco(q.x + g, y + r - 0.01, q.z + 0.05, 0.04, 0.05, 0.12, T.LEGNO2, 0, 0.01);
        for (const d of [0, 0.032]) for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, b = (k + 1) / 10 * Math.PI * 2, R = r + d; c.ramo([q.x + g + Math.cos(a) * R * 0.8, y + Math.sin(a) * R, q.z + 0.06 + d], [q.x + g + Math.cos(b) * R * 0.8, y + Math.sin(b) * R, q.z + 0.06 + d], 0.018, 0.018, T.TELA); }
      }
    },
    edera(c, T, q) {
      for (let k = 0; k < 4; k++) {
        let p = [q.x - 0.4 + k * 0.26 + q.r() * 0.08, 0, q.z + 0.03];
        for (let j = 0; j < 4; j++) { const n = [p[0] + (q.r() - 0.5) * 0.2, p[1] + q.h * 0.25, q.z + 0.03]; c.ramo(p, n, 0.018, 0.014, T.LEGNO2); for (let f = 0; f < 3; f++) c.foglia(n[0] + (q.r() - 0.5) * 0.14, n[1] - q.r() * 0.1, n[2] + 0.03, 0.09 + q.r() * 0.06, 0.4 + q.r() * 2.3, 0.05, T.FOGLIA); p = n; }
      }
    },
    radici(c, T, q) {
      for (let k = 0; k < 4; k++) {
        let p = [q.x - 0.38 + k * 0.25, q.h, q.z + 0.02], s = 0.045;
        for (let j = 0; j < 4; j++) { const n = [p[0] + (q.r() - 0.5) * 0.24, p[1] - q.h * 0.25, q.z + 0.04 + j * 0.025]; c.ramo(p, n, s, s * 0.75, T.LEGNO2); s *= 0.75; p = n; }
      }
    },
    puntelli(c, T, q) {
      for (const g of [-0.42, 0.42]) c.blocco(q.x + g, 0, q.z + 0.07, 0.11, q.h - 0.02, 0.12, T.LEGNO2, 0, 0.02);
      c.blocco(q.x, q.h - 0.03, q.z + 0.08, 1.02, 0.11, 0.14, T.LEGNO, 0, 0.025); for (const g of [-1, 1]) c.ramo([q.x + g * 0.4, q.h - 0.2, q.z + 0.08], [q.x + g * 0.22, q.h - 0.02, q.z + 0.08], 0.032, 0.032, T.LEGNO2);
    },
    attrezzi(c, T, q) {
      for (const [g, m] of [[-0.24, 0], [0.02, 1], [0.26, 2]]) {
        const x = q.x + g, a = q.h * 0.92, y = m === 0 ? a : a * 0.9; c.ramo([x + 0.05, 0.02, q.z + 0.15], [x, y, q.z + 0.03], 0.018, 0.018, T.LEGNO);
        if (m === 0) c.ramo([x - 0.13, y - 0.03, q.z + 0.05], [x + 0.13, y - 0.03, q.z + 0.05], 0.022, 0.012, T.FERRO); else if (m === 1) c.blocco(x, y - 0.13, q.z + 0.05, 0.13, 0.16, 0.03, T.FERRO, 0, 0.01); else for (const e of [-0.05, 0, 0.05]) { c.ramo([x + e, y - 0.02, q.z + 0.04], [x + e, y + 0.09, q.z + 0.04], 0.01, 0.006, T.FERRO); c.ramo([x - 0.05, y - 0.02, q.z + 0.04], [x + 0.05, y - 0.02, q.z + 0.04], 0.01, 0.01, T.FERRO); }
      }
    },
    schegge(c, T, q) {
      const era = c.acceso;
      for (let k = 0; k < 7; k++) { const x = q.x - 0.38 + k * 0.125, a = 0.12 + q.r() * q.h * 0.6; c.acceso = q.luce && k % 3 === 1 ? 110 : 0; c.ramo([x, 0, q.z + 0.05], [x + (q.r() - 0.5) * 0.16, a, q.z + 0.1], 0.06, 0.008, k % 3 === 1 ? T.BUCCIA : T.PIETRA2); }
      c.acceso = era;
    },
    nicchia(c, T, q) {
      const y = q.h * 0.3, era = c.acceso;
      c.blocco(q.x, y, q.z + 0.012, 0.42, q.h * 0.5, 0.024, T.NERO, 0, 0.01); for (const g of [-0.24, 0.24]) c.blocco(q.x + g, y, q.z + 0.03, 0.07, q.h * 0.5, 0.08, T.PIETRA, 0, 0.02);
      c.blocco(q.x, y + q.h * 0.5, q.z + 0.03, 0.56, 0.07, 0.1, T.PIETRA, 0, 0.025); c.blocco(q.x, y - 0.06, q.z + 0.06, 0.56, 0.06, 0.16, T.PIETRA, 0, 0.02);
      for (const [g, a] of [[-0.12, 0.1], [0.01, 0.16], [0.12, 0.07]]) { c.ramo([q.x + g, y, q.z + 0.07], [q.x + g, y + a, q.z + 0.07], 0.028, 0.024, T.OSSO); if (q.luce) { c.acceso = 255; c.palla(q.x + g, y + a + 0.03, q.z + 0.07, 0.016, T.CARTA, 1.8); c.acceso = era; } }
    },
    tubo(c, T, q) {
      const y = q.h * 0.66; c.ramo([q.x - 0.5, y, q.z + 0.08], [q.x + 0.5, y, q.z + 0.08], 0.05, 0.05, T.FERRO);
      for (const g of [-0.34, 0.34]) c.ramo([q.x + g - 0.03, y, q.z + 0.08], [q.x + g + 0.03, y, q.z + 0.08], 0.072, 0.072, T.BRONZO);
      c.ramo([q.x + 0.06, y, q.z + 0.08], [q.x + 0.06, 0.04, q.z + 0.12], 0.034, 0.034, T.FERRO); for (let k = 0; k < 4; k++) c.palla(q.x - 0.3 + q.r() * 0.6, y - 0.05, q.z + 0.1, 0.03, T.FOGLIA, 0.7);
    },
    crepa(c, T, q) {
      let p = [q.x - 0.2 + q.r() * 0.3, q.h * 0.95, q.z + 0.004];
      for (let k = 0; k < 5; k++) { const n = [p[0] + (q.r() - 0.45) * 0.24, p[1] - q.h * 0.17, p[2]]; c.ramo(p, n, 0.016, 0.012, T.NERO); p = n; }
      for (let k = 0; k < 5; k++) c.blocco(p[0] + (q.r() - 0.5) * 0.5, 0, q.z + 0.06 + q.r() * 0.1, 0.06 + q.r() * 0.09, 0.03 + q.r() * 0.06, 0.06 + q.r() * 0.06, T.OSSO, q.r() * 3, 0.015);
    }
  };
  /* ai piedi del muro: poca roba, mai alta */
  const PIEDI = {
    sassi(c, T, x, z, r) { for (let k = 0; k < 3; k++) c.blocco(x + (r() - 0.5) * 0.5, 0, z + r() * 0.1, 0.05 + r() * 0.1, 0.03 + r() * 0.06, 0.05 + r() * 0.07, r() < 0.5 ? T.PIETRA : T.PIETRA2, r() * 3, 0.02); },
    carte(c, T, x, z, r) { for (let k = 0; k < 4; k++) c.blocco(x + (r() - 0.5) * 0.6, 0.014 + k * 0.002, z + r() * 0.12, 0.09, 0.004, 0.12, T.CARTA, r() * 3, 0); },
    erba(c, T, x, z, r) { for (let k = 0; k < 9; k++) c.foglia(x + (r() - 0.5) * 0.4, 0.02 + r() * 0.05, z + r() * 0.1, 0.1 + r() * 0.08, r() * 6.3, 0.01 - r() * 0.07, T.FOGLIA); },
    fiaschi(c, T, x, z, r) { for (let k = 0; k < 2; k++) { const X = x + (r() - 0.5) * 0.5, Z = z + 0.03 + r() * 0.06, t = r() < 0.5 ? T.FOGLIA : T.BRONZO; c.ramo([X, 0, Z], [X, 0.11, Z], 0.042, 0.038, t); c.ramo([X, 0.11, Z], [X, 0.18, Z], 0.018, 0.014, t); } },
    ossa(c, T, x, z, r) { for (let k = 0; k < 3; k++) { const X = x + (r() - 0.5) * 0.5, Z = z + r() * 0.1, a = r() * 6.3; c.ramo([X, 0.02, Z], [X + Math.cos(a) * 0.13, 0.02, Z + Math.sin(a) * 0.05], 0.016, 0.016, T.OSSO); } }
  };
  /* per ogni pavimento: che cosa va sul muro di fondo, che cosa sui fianchi, che cosa per terra */
  const VESTI = {
    legno: { muro: ['mensola', 'pannelli', 'finestra', 'pannelli'], fianco: 'pannelli', terra: 'fiaschi' },
    tappeto: { muro: ['libri', 'quadro', 'pannelli', 'quadro'], fianco: 'pannelli', terra: 'carte' },
    selciato: { muro: ['finestra', 'pilastro', 'stendardo', 'finestra'], fianco: 'pilastro', terra: 'sassi' },
    lastre: { muro: ['stendardo', 'pilastro', 'catene', 'pilastro'], fianco: 'pilastro', terra: 'sassi' },
    calce: { muro: ['nicchia', 'crepa', 'pilastro', 'crepa'], fianco: 'crepa', terra: 'sassi' },
    piastrelle: { muro: ['mensola', 'pentole', 'tubo', 'mensola'], fianco: 'tubo', terra: 'fiaschi' },
    mattoni: { muro: ['ganci', 'catene', 'ganci', 'pilastro'], fianco: 'catene', terra: 'ossa' },
    melma: { muro: ['rete', 'tubo', 'edera', 'corde'], fianco: 'edera', terra: 'erba' },
    terra: { muro: ['puntelli', 'attrezzi', 'radici', 'puntelli'], fianco: 'radici', terra: 'erba' },
    paglia: { muro: ['catene', 'crepa', 'radici', 'catene'], fianco: 'crepa', terra: 'ossa' },
    brace: { muro: ['schegge', 'crepa', 'schegge', 'puntelli'], fianco: 'schegge', terra: 'sassi' },
    assi: { muro: ['corde', 'rete', 'finestra', 'corde'], fianco: 'corde', terra: 'fiaschi' }
  };

  const API = { PEZZI, PIEDI, VESTI };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_VESTE_STANZE = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
