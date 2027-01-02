/* Il Baratro — i luoghi all'aperto: al posto dei muri di pietra siepi, rocce, balaustre, case, acqua e nebbia, e fuori il mondo continua.
   Solo aspetto: le caselle di muro restano muro per le regole. Lo usa js/esplora3d.js; l'acqua e la nebbia le stende js/board3d.js. */
(function (root) {
  'use strict';
  /* luogo -> stanza -> che cosa c'è attorno. Chi non è qui resta una stanza coi muri */
  const APERTI = {
    c01_aldrenn: { b: 'strada', p: 'strada' }, c01_ritorno: { b: 'strada', p: 'strada' },
    c03_sera: { m: 'porto' }, c03_buio: { m: 'porto' },
    c04_mattina: { p: 'strada', o: 'strada', m: 'strada', v: 'strada' }, c04_dogana: { a: 'strada' },
    c05_padiglione: { o: 'frutteto' }, c05_frutteto: { m: 'frutteto', g: 'frutteto', f: 'frutteto', v: 'frutteto', c: 'frutteto' },
    c07_gallerie: { i: 'grotta', f: 'grotta', p: 'grotta', o: 'grotta' }, c07_archivio: { c: 'grotta', g: 'grotta' },
    c08_nicchia: { v: 'alto' }, c08_galleria: { f: 'alto', d: 'alto' },
    c09_passerelle: { p: 'porto' }, c09_campane: { d: 'porto', f: 'alto' }
  };
  const ANELLO = 5; // caselle di mondo attorno al luogo
  const LIQUIDO = { porto: 'acqua', alto: 'nebbia' };
  const idDi = (mappa) => String(mappa.id || '').replace(/^luogo-/, '');
  const di = (mappa) => APERTI[idDi(mappa)] || {};
  const cella = (s, x, y) => (s[y] || [])[x];
  const eStanza = (k) => /[a-z]/.test(k || '');

  /* che cosa sta in una casella di muro: il nome dell'ambiente, o null se è il muro di una stanza chiusa.
     Le stanze non ancora viste non si tradiscono: contano solo quelle scoperte, più il fatto che di là ci sia un muro */
  function bordo(mappa, x, y) {
    const A = di(mappa); let tipo = null;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const k = cella(mappa.stanze, x + i, y + j);
      if (!eStanza(k)) continue;
      if (!A[k]) return null;
      if (!tipo || !(i && j)) tipo = A[k];
    }
    return tipo;
  }
  /* ambiente di una casella del giro di fuori (o del margine): quello della stanza scoperta più vicina sul bordo */
  function fuori(mappa, l, x, y) {
    const A = di(mappa), cx = Math.max(0, Math.min(mappa.cols - 1, x)), cy = Math.max(0, Math.min(mappa.rows - 1, y)), k = cella(mappa.stanze, cx, cy);
    if (eStanza(k)) return l.scoperte.includes(k) ? A[k] || null : null;
    for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) { const q = cella(mappa.stanze, cx + i, cy + j); if (eStanza(q) && l.scoperte.includes(q) && A[q]) return bordo(mappa, cx, cy) || null; }
    return null;
  }

  /* si costruisce come se si fosse davanti al bordo nord: a = lungo il bordo, f = quanto in fuori */
  function voltato(c, x, z, verso, ricco = true) {
    let n = 0; // sul telefono una foglia su due, più grande: la chioma resta piena e pesa la metà
    const P = { n: (a, f) => [x + a, z - f], s: (a, f) => [x + a, z + f], o: (a, f) => [x - f, z + a], e: (a, f) => [x + f, z + a] }[verso], g = verso === 'o' || verso === 'e' ? Math.PI / 2 : 0;
    const q = ([a, y, f]) => { const [X, Z] = P(a, f); return [X, y, Z]; };
    return {
      blocco: (a, y, f, l, h, p, t, r = 0, s = 0.03) => { const [X, Z] = P(a, f); c.blocco(X, y, Z, l, h, p, t, g + r, s); },
      ramo: (da, a, ra, rb, t) => c.ramo(q(da), q(a), ra, rb, t),
      palla: (a, y, f, r, t, alta) => { const [X, Z] = P(a, f); c.palla(X, y, Z, r, t, alta); },
      foglia: (a, y, f, l, giro, cade, t) => { if (!ricco && n++ % 2) return; const [X, Z] = P(a, f); c.foglia(X, y, Z, ricco ? l : l * 1.35, giro, cade, t); },
      acceso: (n, fa) => { const era = c.acceso; c.acceso = n; fa(); c.acceso = era; }
    };
  }

  function albero(v, T, a, f, h, r, spoglio) {
    const s = h * 0.055, cx = a + (r() - 0.5) * 0.3, cf = f + (r() - 0.5) * 0.2;
    v.ramo([a, 0, f], [cx, h * 0.5, cf], s * 1.5, s, T.LEGNO2);
    for (let k = 0; k < 3; k++) { const q = r() * 6.3; v.ramo([a, 0.1, f], [a + Math.cos(q) * s * 4, 0, f + Math.sin(q) * s * 4], s * 0.9, s * 0.3, T.LEGNO2); }
    for (let k = 0; k < 5; k++) {
      const q = k * 1.26 + r(), l = h * (0.24 + r() * 0.16), b = [cx + Math.cos(q) * l, h * (0.72 + r() * 0.26), cf + Math.sin(q) * l];
      v.ramo([cx, h * (0.4 + k * 0.02), cf], b, s * 0.75, s * 0.25, T.LEGNO2);
      for (let j = 0; j < (spoglio ? 3 : 8); j++) v.foglia(b[0] + (r() - 0.5) * h * 0.3, b[1] + (r() - 0.35) * h * 0.18, b[2] + (r() - 0.5) * h * 0.3, h * (0.1 + r() * 0.08), r() * 6.3, h * (0.05 - r() * 0.02), r() < 0.14 ? T.BUCCIA : T.FOGLIA);
    }
  }
  const ciuffo = (v, T, a, f, r, n = 7, h = 0.2) => { for (let k = 0; k < n; k++) v.foglia(a + (r() - 0.5) * 0.3, 0.02, f + (r() - 0.5) * 0.24, h * (0.6 + r() * 0.7), r() * 6.3, -h * (0.5 + r() * 0.6), T.FOGLIA); };
  const masso = (v, T, a, y, f, q, r, t) => v.palla(a, y, f, q, t === undefined ? (r() < 0.6 ? T.PIETRA2 : T.PIETRA) : t, 0.62 + r() * 0.4);
  /* roccia spaccata: un blocco storto con lo smusso largo */
  const scheggia = (v, T, a, f, l, h, r) => v.blocco(a, 0, f, l, h, l * (0.7 + r() * 0.5), r() < 0.55 ? T.PIETRA2 : T.PIETRA, r() * 1.5, l * 0.3);

  /* il confine fra due spazi aperti: una casella, al centro in (0,0) */
  const CONFINI = {
    frutteto(v, T, r) {
      for (let k = 0; k < 2; k++) masso(v, T, (r() - 0.5) * 0.7, 0.04, (r() - 0.5) * 0.5, 0.12 + r() * 0.1, r);
      for (let k = 0; k < 3; k++) v.ramo([-0.3 + k * 0.3, 0, (r() - 0.5) * 0.3], [-0.34 + k * 0.34 + (r() - 0.5) * 0.2, 0.5, (r() - 0.5) * 0.3], 0.04, 0.02, T.LEGNO2);
      for (let k = 0; k < 42; k++) { const y = 0.1 + Math.pow(r(), 0.7) * 0.55, m = 0.52 - y * 0.25; v.foglia((r() - 0.5) * 2 * m, y, (r() - 0.5) * 1.5 * m, 0.14 + r() * 0.1, r() * 6.3, 0.04 - r() * 0.05, r() < 0.06 ? T.BUCCIA : T.FOGLIA); }
    },
    strada(v, T, r) {
      v.blocco(0, 0, 0, 1, 0.12, 0.5, T.PIETRA2, 0, 0.03); v.blocco(0, 0.12, 0, 0.34, 0.5, 0.34, T.PIETRA, 0, 0.04); v.blocco(0, 0.6, 0, 0.44, 0.1, 0.44, T.OSSO, 0, 0.04);
      for (const g of [-1, 1]) for (const f of [0.24, 0.4]) v.blocco(g * f, 0.12, 0, 0.09, 0.28, 0.11, T.PIETRA, 0, 0.03);
      for (const g of [-1, 1]) v.blocco(g * 0.34, 0.4, 0, 0.34, 0.08, 0.26, T.PIETRA, 0, 0.03);
      if (r() < 0.4) v.palla(0, 0.78, 0, 0.13, T.PIETRA2, 1);
    },
    porto(v, T, r) {
      for (const g of [-0.3, 0.3]) { v.ramo([g, 0, 0], [g + (r() - 0.5) * 0.05, 0.55 + r() * 0.15, 0], 0.09, 0.08, T.LEGNO2); v.ramo([g, 0.42, 0], [g, 0.5, 0], 0.1, 0.1, T.TELA); }
      for (const y of [0.2, 0.44]) v.ramo([-0.5, y, 0], [0.5, y - 0.03, 0], 0.03, 0.03, T.TELA);
    },
    grotta(v, T, r) {
      for (let k = 0; k < 4; k++) scheggia(v, T, (r() - 0.5) * 0.6, (r() - 0.5) * 0.35, 0.4 + r() * 0.3, 0.34 + r() * 0.5, r);
      for (let k = 0; k < 2; k++) masso(v, T, (r() - 0.5) * 0.8, 0.03, (r() - 0.5) * 0.7, 0.07 + r() * 0.08, r);
      if (r() < 0.35) v.acceso(70, () => { for (let k = 0; k < 3; k++) { const a = (r() - 0.5) * 0.3; v.ramo([a, 0.3, 0.2], [a * 1.8, 0.62 + r() * 0.25, 0.26], 0.05, 0.006, T.CARTA); } });
    },
    alto(v, T, r) { CONFINI.strada(v, T, r); }
  };
  /* il giro attorno: una casella di bordo, (0,0) sul filo della casella, f cresce verso l'esterno. d = il lato di chi guarda: lì niente di alto */
  const CINTE = {
    frutteto(v, T, r, d, i) {
      for (let k = 0; k < 3; k++) masso(v, T, -0.36 + k * 0.34 + (r() - 0.5) * 0.1, 0.02, 0.14 + r() * 0.08, 0.13 + r() * 0.07, r);
      for (let k = 0; k < (d ? 3 : 2); k++) ciuffo(v, T, (r() - 0.5) * 0.9, 0.4 + r() * (d ? 1.2 : 0.5), r);
      if (d) { if (i % 3 === 1) masso(v, T, 0, 0, 1.3, 0.3, r); return; }
      if (i % 2 === 0) albero(v, T, (r() - 0.5) * 0.4, 0.85 + r() * 0.3, 1.5 + r() * 0.5, r, r() < 0.3);
      else albero(v, T, (r() - 0.5) * 0.5, 2.1 + r() * 0.6, 2 + r() * 0.6, r, r() < 0.5);
    },
    strada(v, T, r, d, i) {
      v.blocco(0, 0, 0.16, 1, 0.1, 0.3, T.PIETRA2, 0, 0.03); // cordolo
      if (d) { if (i % 3 === 0) { v.blocco(0, 0, 0.2, 0.2, 0.34, 0.2, T.PIETRA, 0, 0.06); } if (i % 3 !== 2) v.ramo([-0.5, 0.2, 0.2], [0.5, 0.2, 0.2], 0.02, 0.02, T.FERRO); return; }
      const casa = Math.floor(i / 3), h = 1.55 + ((casa * 37) % 5) * 0.17, muro = [T.CUOIO, T.TELA, T.PIETRA, T.STOFFA][casa % 4], F = 0.72;
      v.blocco(0, 0, F + 0.25, 1, h, 0.9, muro, 0, 0);
      v.blocco(0, 0, F - 0.22, 1, 0.24, 0.1, T.PIETRA2, 0, 0.02); v.blocco(0, h * 0.52, F - 0.23, 1, 0.07, 0.1, T.LEGNO2, 0, 0.01);
      if (i % 3 === 0) v.blocco(-0.46, 0, F - 0.24, 0.1, h, 0.1, T.LEGNO2, 0, 0.01);
      const viva = r() < 0.6, finestra = (y, a) => {
        v.blocco(0, y - 0.05, F - 0.26, 0.5, 0.05, 0.14, T.PIETRA, 0, 0.01);
        v.acceso(viva ? 170 : 0, () => { for (const g of [-0.1, 0.1]) v.blocco(g, y, F - 0.215, 0.17, a, 0.04, viva ? T.CARTA : T.NERO, 0, 0.004); });
        for (const g of [-1, 1]) v.blocco(g * 0.3, y, F - 0.24, 0.18, a, 0.04, T.LEGNO, 0, 0.01);
      };
      if (i % 3 === 1) { v.blocco(0, 0, F - 0.22, 0.56, h * 0.47, 0.08, T.LEGNO2, 0, 0.01); v.blocco(0, 0, F - 0.25, 0.4, h * 0.42, 0.07, T.LEGNO, 0, 0.01); v.palla(0.13, 0.34, F - 0.3, 0.03, T.BRONZO); v.blocco(0, 0, F - 0.36, 0.7, 0.09, 0.26, T.PIETRA, 0, 0.02); } else finestra(h * 0.2, h * 0.24);
      finestra(h * 0.63, h * 0.22);
      for (let k = 0; k < 4; k++) v.blocco(0, h + k * 0.13, F + 0.12 + k * 0.2, 1, 0.14, 0.5 + (k ? 0 : 0.1), k % 2 ? T.NERO : T.LEGNO2, 0, 0.03); // le falde del tetto, a scaglioni
      if (i % 3 === 2 && casa % 2) { v.blocco(0.1, h + 0.3, F + 0.6, 0.26, 0.6, 0.26, T.PIETRA2, 0, 0.03); }
    },
    porto(v, T, r, d, i) {
      v.blocco(0, 0, 0.14, 1, 0.13, 0.28, T.LEGNO2, 0, 0.03); v.blocco(0, 0, 0.36, 1, 0.07, 0.18, T.LEGNO, 0, 0.02);
      if (i % 2 === 0) { v.ramo([0, 0, 0.16], [0, 0.42, 0.16], 0.1, 0.085, T.LEGNO2); v.ramo([0, 0.28, 0.16], [0, 0.35, 0.16], 0.11, 0.11, T.TELA); v.ramo([0, 0.32, 0.2], [0.3, 0.05, 1.2], 0.02, 0.02, T.TELA); }
      if (d || i % 4 !== 1) return;
      // una barca ormeggiata: scafo a doghe, albero, catena che sale nel buio
      const F = 1.35, l = 1.25;
      for (let k = 0; k < 3; k++) for (const g of [-1, 1]) for (const e of [-1, 1]) v.ramo([0, 0.1 + k * 0.1, F + g * (0.28 + k * 0.05)], [e * l * (0.72 + k * 0.08), 0.14 + k * 0.13, F], 0.055, 0.05, k % 2 ? T.LEGNO : T.LEGNO2);
      v.blocco(0, 0.06, F, l * 0.9, 0.05, 0.42, T.LEGNO2, 0, 0.02); for (const g of [-0.35, 0.3]) v.blocco(g, 0.26, F, 0.13, 0.04, 0.62, T.LEGNO, 0, 0.01);
      v.ramo([0, 0.1, F], [0.05, 2.1, F], 0.05, 0.03, T.LEGNO2); v.ramo([-0.5, 1.6, F], [0.55, 1.75, F], 0.03, 0.025, T.LEGNO2);
      for (let k = 0; k < 5; k++) v.blocco(-0.4 + k * 0.2, 1.1 + Math.abs(k - 2) * 0.1, F + 0.02, 0.19, 0.5, 0.03, T.TELA, 0.1 * (k - 2), 0.005);
      v.acceso(255, () => v.palla(l * 0.8, 0.55, F, 0.07, T.CARTA)); v.ramo([l * 0.8, 0.2, F], [l * 0.8, 0.5, F], 0.02, 0.02, T.FERRO);
    },
    grotta(v, T, r, d, i) {
      const file = d ? [[0.3, 0.22], [0.9, 0.3]] : [[0.35, 0.85], [1, 1.5], [1.8, 2.1]];
      for (const [f, h] of file) for (let k = 0; k < 2; k++) scheggia(v, T, -0.25 + k * 0.5 + (r() - 0.5) * 0.2, f + (r() - 0.5) * 0.2, 0.55 + r() * 0.3, h * (0.65 + r() * 0.6), r);
      masso(v, T, (r() - 0.5) * 0.6, 0.02, 0.05, 0.1 + r() * 0.06, r);
      if (!d && i % 4 === 2) v.acceso(90, () => { for (let k = 0; k < 4; k++) { const a = (r() - 0.5) * 0.35; v.ramo([a, 0.5, 0.1], [a * 2, 1 + r() * 0.35, -0.02], 0.06, 0.008, T.CARTA); } });
    },
    alto(v, T, r, d, i) {
      const h = d ? 0.16 : 0.42;
      v.blocco(0, 0, 0.16, 1, 0.12, 0.32, T.PIETRA2, 0, 0.03); v.blocco(0, h, 0.16, 1, 0.08, 0.26, T.PIETRA, 0, 0.03);
      if (d) return;
      for (const a of [-0.34, 0, 0.34]) { v.ramo([a, 0.12, 0.16], [a, 0.28, 0.16], 0.07, 0.045, T.PIETRA); v.ramo([a, 0.28, 0.16], [a, h, 0.16], 0.045, 0.065, T.PIETRA); }
      if (i % 3 === 0) { v.blocco(-0.48, 0, 0.16, 0.26, 0.72, 0.34, T.PIETRA, 0, 0.05); v.palla(-0.48, 0.84, 0.16, 0.14, T.PIETRA2); }
      if (i % 5 === 2) { const q = 1.6 + r(); v.blocco(0, 0, q, 0.5, 1.2 + r() * 1.2, 0.5, T.PIETRA2, r(), 0.1); } // guglie che escono dalla nebbia
    }
  };
  /* tutto il giro di fuori del lato `verso` nella casella (x,y); torna false se lì c'è il muro di una stanza chiusa */
  function cinta(c, T, mappa, l, x, y, verso, r, ricco) {
    const tipo = fuori(mappa, l, x, y); if (!tipo) return false;
    const X = x - (mappa.cols - 1) / 2, Z = y - (mappa.rows - 1) / 2, m = { n: [X, Z - 0.5], s: [X, Z + 0.5], o: [X - 0.5, Z], e: [X + 0.5, Z] }[verso];
    CINTE[tipo](voltato(c, m[0], m[1], verso, ricco), T, r, verso === 's', verso === 'n' || verso === 's' ? x : y);
    return true;
  }
  function confine(c, T, mappa, x, y, r, ricco) {
    const tipo = bordo(mappa, x, y); if (!tipo) return false;
    const muro = (i, j) => { const k = cella(mappa.stanze, x + i, y + j); return k === undefined || !eStanza(k); };
    const inPiedi = !(muro(-1, 0) || muro(1, 0)) && (muro(0, -1) || muro(0, 1));
    CONFINI[tipo](voltato(c, x - (mappa.cols - 1) / 2, y - (mappa.rows - 1) / 2, inPiedi ? 'e' : 's', ricco), T, r);
    return true;
  }

  /* il velo attorno: 0 dove il mondo si vede, 1 dove è buio. Un valore per ogni angolo di casella, così sfuma */
  function velo(mappa, l) {
    const { cols, rows } = mappa, R = ANELLO, w = cols + 2 * R + 1, h = rows + 2 * R + 1, a = new Float32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = i - R, y = j - R; let n = 0;
      for (const [p, q] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const dentro = x + p >= 0 && x + p < cols && y + q >= 0 && y + q < rows; if (!dentro && !fuori(mappa, l, x + p, y + q)) n = 1; }
      const d = Math.hypot(Math.max(0, -x, x - cols), Math.max(0, -y, y - rows)) / R;
      a[j * w + i] = Math.max(n, Math.min(1, Math.pow(d, 1.5) * 1.02));
    }
    return { a, w, h, R };
  }
  /* la distesa d'acqua o di nebbia fuori dal luogo: {tipo, pos, riva, ind}, o niente */
  function distese(mappa, l) {
    const { cols, rows } = mappa, out = {};
    for (let y = -ANELLO; y < rows + ANELLO; y++) for (let x = -ANELLO; x < cols + ANELLO; x++) {
      if (x >= 0 && x < cols && y >= 0 && y < rows) continue;
      const t = LIQUIDO[fuori(mappa, l, x, y)]; if (!t) continue;
      const d = out[t] || (out[t] = { pos: [], riva: [], ind: [] }), v = d.riva.length;
      for (const [i, j] of [[0, 1], [1, 1], [1, 0], [0, 0]]) { const X = x + i, Y = y + j; d.pos.push(X - cols / 2, 0.03, Y - rows / 2); d.riva.push(Math.min(1, Math.hypot(Math.max(0, -X, X - cols), Math.max(0, -Y, Y - rows)))); }
      d.ind.push(v, v + 1, v + 2, v, v + 2, v + 3);
    }
    return out;
  }
  const aperto = (mappa) => Boolean(APERTI[idDi(mappa)]);
  /* quanto è chiuso quello che si vede: 1 cantina, 0 tutto all'aperto. Decide quanta luna entra */
  function chiuso(mappa, l) { const A = di(mappa), n = l.scoperte.length; return n ? l.scoperte.filter((k) => !A[k]).length / n : 1; }
  const API = { chiuso, APERTI, ANELLO, di, aperto, bordo, fuori, cinta, confine, velo, distese };
  if (typeof module !== 'undefined') module.exports = API; else root.SQ_ESTERNI = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
