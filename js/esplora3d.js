/* Il Baratro — i luoghi a stanze visti dall'alto: muri di pietra, porte, cose da esaminare e il nero sopra le stanze non ancora scoperte.
   Regole in js/dnd5e/esplora5e.js, luoghi in js/content/esplora_v2.js. Qui solo geometria, tutta fatta di blocchi e colorata da una tela piccola:
   niente file da scaricare. La chiama js/board3d.js quando la mappa ha «stanze». */
(function (root) {
  'use strict';
  const ALTO = 0.62;          // muri più bassi delle figure: dall'alto non coprono la fila dietro
  const FUORI = 0.3;          // spessore del muro che gira attorno al luogo
  const LUOGHI = () => (typeof module !== 'undefined' ? require('./content/esplora_v2.js') : root.SQ_ESPLORA_V2).LUOGHI;

  /* campioni della tela, 4 per riga: [colore, grana, venature] */
  const TINTE = ['#8a857c', '#6d6860', '#5a4632', '#3f3125', '#47484c', '#9a8b6c', '#b8a988', '#1d3136', '#7a3b2c', '#2a2420', '#c9bfa6', '#746a58'];
  const [PIETRA, PIETRA2, LEGNO, LEGNO2, FERRO, TELA, CARTA, ACQUA, CUOIO, NERO, OSSO, STOFFA] = TINTE.map((_, i) => i);
  const LATO = 4;
  function dado(testo) {
    let h = 2166136261;
    for (const c of String(testo)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function tela(px = 128) {
    const c = root.document.createElement('canvas');
    c.width = c.height = px * LATO;
    const g = c.getContext('2d'), r = dado('tela');
    TINTE.forEach((col, i) => {
      const x = (i % LATO) * px, y = Math.floor(i / LATO) * px;
      g.fillStyle = col; g.fillRect(x, y, px, px);
      const legno = i === LEGNO || i === LEGNO2;
      for (let k = 0; k < (legno ? 60 : 420); k++) {
        g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${0.05 + r() * 0.13})` : `rgba(255,240,215,${0.03 + r() * 0.08})`;
        if (legno) g.fillRect(x, y + r() * px, px, 1 + r() * 2); else { const q = 1 + r() * px * 0.05; g.fillRect(x + r() * (px - q), y + r() * (px - q), q, q); }
      }
    });
    return c;
  }

  /* ---- Costruttore di blocchi: spigoli smussati in alto, così la luce li disegna ---- */
  function cantiere() {
    const pos = [], nor = [], uv = [], ind = [], lume = [], C = { acceso: 0 };
    const faccia = (p, n, t) => {
      const v = pos.length / 3, u0 = ((t % LATO) + 0.06) / LATO, v0 = (Math.floor(t / LATO) + 0.06) / LATO, q = 0.88 / LATO;
      p.forEach((a, i) => { lume.push(C.acceso); pos.push(...a); nor.push(...n); uv.push(u0 + (i === 1 || i === 2 ? q : 0), 1 - (v0 + (i > 1 ? q : 0))); });
      ind.push(v, v + 1, v + 2, v, v + 2, v + 3);
    };
    /* centro (x,z), base y, misure l×h×p, giro r attorno a y, smusso s */
    function blocco(x, y, z, l, h, p, t, r = 0, s = 0.03) {
      const c = Math.cos(r), n = Math.sin(r), P = (a, b, d) => [x + a * c + d * n, b, z - a * n + d * c], N = (a, b, d) => [a * c + d * n, b, -a * n + d * c];
      const L = l / 2, D = p / 2, a = Math.min(s, L, D, h), H = y + h, k = Math.SQRT1_2;
      faccia([P(-L + a, H, D - a), P(L - a, H, D - a), P(L - a, H, -D + a), P(-L + a, H, -D + a)], [0, 1, 0], t);
      const lati = [[[-L, D], [L, D], [-L + a, D - a], [L - a, D - a], [0, 1]], [[L, D], [L, -D], [L - a, D - a], [L - a, -D + a], [1, 0]], [[L, -D], [-L, -D], [L - a, -D + a], [-L + a, -D + a], [0, -1]], [[-L, -D], [-L, D], [-L + a, -D + a], [-L + a, D - a], [-1, 0]]];
      for (const [A, B, C, E, m] of lati) {
        faccia([P(A[0], y, A[1]), P(B[0], y, B[1]), P(B[0], H - a, B[1]), P(A[0], H - a, A[1])], N(m[0], 0, m[1]), t);
        if (a > 0) faccia([P(A[0], H - a, A[1]), P(B[0], H - a, B[1]), P(E[0], H, E[1]), P(C[0], H, C[1])], N(m[0] * k, k, m[1] * k), t);
      }
    }
    return Object.assign(C, { blocco, pos, nor, uv, ind, lume });
  }

  /* ---- Le cose ----  c = cantiere, (x,z) centro, r = dado, l = quante caselle prende in larghezza */
  const FORME = {
    sacchi(c, x, z, r) {
      for (const [a, b, h, t] of [[-0.2, -0.18, 0, TELA], [0.2, -0.2, 0, STOFFA], [0, 0.2, 0, TELA], [-0.05, -0.08, 0.28, STOFFA]]) { c.blocco(x + a, h, z + b, 0.42, 0.28, 0.36, t, (r() - 0.5) * 0.7, 0.11); c.blocco(x + a, h + 0.27, z + b, 0.1, 0.08, 0.1, CUOIO, r(), 0.03); }
    },
    uomo(c, x, z) { c.blocco(x, 0, z, 0.86, 0.26, 0.42, TELA, 0.25, 0.12); c.blocco(x + 0.36, 0.05, z - 0.1, 0.22, 0.24, 0.22, OSSO, 0.25, 0.09); for (const k of [-0.25, -0.05, 0.15]) c.blocco(x + k, 0.25, z, 0.03, 0.03, 0.34, CUOIO, 0.25, 0); },
    ganciera(c, x, z) {
      for (const k of [-0.4, 0.4]) c.blocco(x + k, 0, z - 0.2, 0.1, 0.74, 0.1, LEGNO2);
      c.blocco(x, 0.62, z - 0.2, 0.94, 0.1, 0.1, LEGNO);
      for (const k of [-0.26, -0.02, 0.22]) { c.blocco(x + k, 0.3, z - 0.12, 0.04, 0.34, 0.04, FERRO, 0, 0.01); c.blocco(x + k, 0.28, z - 0.04, 0.04, 0.05, 0.18, FERRO, 0, 0.01); }
    },
    registri(c, x, z, r, l) {
      const w = l * 0.96;
      c.blocco(x, 0, z - 0.3, w, 0.8, 0.1, LEGNO2);
      for (const h of [0.02, 0.38, 0.74]) c.blocco(x, h, z - 0.08, w, 0.05, 0.5, LEGNO);
      for (const h of [0.07, 0.43]) for (let k = -w / 2 + 0.1; k < w / 2 - 0.08; k += 0.1 + r() * 0.05) c.blocco(x + k, h, z - 0.08, 0.08, 0.2 + r() * 0.08, 0.34, [CUOIO, CARTA, STOFFA, LEGNO][Math.floor(r() * 4)], 0, 0.01);
      for (let k = -w / 2 + 0.2; k < w / 2 - 0.1; k += 0.34 + r() * 0.2) c.blocco(x + k, 0.79, z - 0.08, 0.24, 0.05 + r() * 0.07, 0.3, r() < 0.5 ? CARTA : CUOIO, (r() - 0.5) * 0.8, 0.01);
    },
    cassa(c, x, z) { c.blocco(x, 0, z, 0.8, 0.4, 0.54, LEGNO, 0.12); c.blocco(x, 0.4, z, 0.86, 0.1, 0.6, LEGNO2, 0.12); for (const k of [-0.28, 0.28]) c.blocco(x + k, 0, z - k * 0.12, 0.07, 0.52, 0.63, FERRO, 0.12, 0.01); },
    vasca(c, x, z) {
      c.blocco(x, 0, z, 0.98, 0.1, 0.98, PIETRA2);
      for (const [a, b, w, d] of [[0, -0.42, 0.98, 0.14], [0, 0.42, 0.98, 0.14], [-0.42, 0, 0.14, 0.72], [0.42, 0, 0.14, 0.72]]) c.blocco(x + a, 0.1, z + b, w, 0.32, d, PIETRA);
      c.blocco(x, 0.1, z, 0.72, 0.24, 0.72, ACQUA, 0, 0);
    },
    armadio(c, x, z) { c.blocco(x, 0, z - 0.1, 0.86, 0.86, 0.56, LEGNO2); for (const k of [-0.21, 0.21]) c.blocco(x + k, 0.05, z + 0.2, 0.39, 0.76, 0.05, LEGNO, 0, 0.02); c.blocco(x + 0.04, 0.4, z + 0.24, 0.04, 0.1, 0.04, FERRO, 0, 0.01); },
    sedia(c, x, z) {
      c.blocco(x, 0.24, z, 0.56, 0.07, 0.5, FERRO); c.blocco(x, 0.3, z - 0.24, 0.56, 0.56, 0.06, FERRO);
      for (const a of [-0.25, 0.25]) { c.blocco(x + a, 0.42, z, 0.07, 0.05, 0.5, FERRO); for (const b of [-0.21, 0.21]) c.blocco(x + a, 0, z + b, 0.06, 0.42, 0.06, FERRO, 0, 0.01); }
      c.blocco(x, 0.3, z - 0.02, 0.36, 0.36, 0.3, NERO, 0, 0.1); c.blocco(x, 0.64, z - 0.05, 0.22, 0.22, 0.22, OSSO, 0, 0.08); c.blocco(x, 0.8, z - 0.09, 0.24, 0.08, 0.2, CARTA, 0, 0.04);
      c.blocco(x, 0.2, z + 0.24, 0.36, 0.14, 0.26, NERO, 0, 0.06);
    },
    grata(c, x, z, r, l) {
      const w = l * 0.98;
      c.blocco(x, 0.004, z, w, 0.012, 0.8, NERO, 0, 0);
      for (const k of [-w / 2 + 0.07, w / 2 - 0.07]) c.blocco(x + k, 0, z, 0.16, 0.5, 0.98, PIETRA2);
      c.blocco(x, 0.5, z - 0.38, w, 0.16, 0.2, PIETRA);
      for (let k = -w / 2 + 0.28; k < w / 2 - 0.2; k += 0.22) c.blocco(x + k, 0.3 - k * 0.05, z - 0.05, 0.05, 0.05, 0.72, FERRO, 0.06, 0.01);
      for (const k of [-0.24, 0.12]) c.blocco(x, 0.32, z + k, w - 0.36, 0.05, 0.06, FERRO, 0.05, 0.01);
    },
    /* un corpo avvolto nella tela, appeso per i piedi a una trave */
    appeso(c, x, z) {
      c.blocco(x, 1.02, z, 0.9, 0.09, 0.1, LEGNO2); for (const k of [-0.42, 0.42]) c.blocco(x + k, 0, z, 0.09, 1.04, 0.09, LEGNO2);
      c.blocco(x, 0.86, z, 0.04, 0.18, 0.04, CUOIO, 0, 0); c.blocco(x, 0.62, z, 0.2, 0.26, 0.18, TELA, 0.2, 0.06); c.blocco(x, 0.32, z, 0.34, 0.34, 0.26, TELA, 0.2, 0.1);
      c.blocco(x + 0.02, 0.14, z + 0.02, 0.19, 0.2, 0.19, OSSO, 0.2, 0.08); for (const h of [0.42, 0.62]) c.blocco(x, h, z, 0.37, 0.03, 0.29, CUOIO, 0.2, 0);
    },
    specchio(c, x, z) {
      c.blocco(x, 0.02, z - 0.2, 0.72, 1, 0.08, LEGNO2, 0, 0.03); c.blocco(x, 0.1, z - 0.15, 0.56, 0.82, 0.03, ACQUA, 0, 0);
      for (const k of [-0.34, 0.34]) c.blocco(x + k, 0, z - 0.1, 0.09, 0.1, 0.4, LEGNO);
    },
    coperto(c, x, z) { c.blocco(x, 0.02, z - 0.16, 0.8, 1, 0.24, STOFFA, 0, 0.09); c.blocco(x, 0, z - 0.1, 0.92, 0.12, 0.42, STOFFA, 0.05, 0.05); },
    /* due persone sedute, ferme come chi ha smesso di aspettare */
    copista(c, x, z) {
      c.blocco(x, 0, z + 0.16, 0.84, 0.34, 0.34, LEGNO); c.blocco(x - 0.08, 0.34, z + 0.16, 0.4, 0.05, 0.26, CARTA, 0.1, 0.01); c.blocco(x + 0.26, 0.34, z + 0.14, 0.09, 0.12, 0.09, NERO, 0, 0.02);
      c.blocco(x, 0.1, z - 0.2, 0.42, 0.42, 0.3, CUOIO, 0, 0.12); c.blocco(x, 0.52, z - 0.14, 0.22, 0.23, 0.22, OSSO, 0, 0.09); c.blocco(x, 0.68, z - 0.18, 0.25, 0.1, 0.22, NERO, 0, 0.05); c.blocco(x + 0.2, 0.36, z, 0.09, 0.08, 0.34, CUOIO, 0.3, 0.03);
    },
    lavandaia(c, x, z) {
      c.blocco(x, 0, z, 0.56, 0.4, 0.5, STOFFA, 0.1, 0.14); c.blocco(x, 0.36, z - 0.04, 0.4, 0.34, 0.28, TELA, 0.1, 0.12); c.blocco(x, 0.68, z, 0.22, 0.22, 0.22, OSSO, 0, 0.09); c.blocco(x, 0.8, z - 0.03, 0.26, 0.12, 0.26, CARTA, 0, 0.06);
      c.blocco(x, 0.34, z + 0.28, 0.34, 0.07, 0.1, CARTA, 0.3, 0.03);
    },
    botola(c, x, z) { c.blocco(x, 0, z, 0.86, 0.035, 0.86, FERRO, 0, 0.01); for (const k of [-0.27, 0, 0.27]) c.blocco(x + k, 0.03, z, 0.24, 0.025, 0.74, LEGNO, 0, 0.01); c.blocco(x + 0.27, 0.055, z + 0.2, 0.12, 0.03, 0.05, FERRO, 0, 0.01); }
  };

  /* quando ci sono i modelli veri (js/arredi-stanze.js) di queste forme restano solo le parti che i modelli non hanno: persone, tela, pietra */
  const RESTI = {
    sedia(c, x, z) { c.blocco(x, 0.4, z + 0.02, 0.26, 0.34, 0.2, NERO, 0, 0.09); c.blocco(x, 0.71, z, 0.18, 0.2, 0.18, OSSO, 0, 0.07); c.blocco(x, 0.86, z - 0.03, 0.2, 0.07, 0.17, CARTA, 0, 0.03); c.blocco(x, 0.36, z + 0.14, 0.26, 0.12, 0.24, NERO, 0, 0.05); c.blocco(x, 0.02, z + 0.24, 0.24, 0.36, 0.1, NERO, 0, 0.04); },
    copista(c, x, z) { c.blocco(x, 0.16, z - 0.2, 0.42, 0.4, 0.3, CUOIO, 0, 0.12); c.blocco(x, 0.55, z - 0.14, 0.22, 0.23, 0.22, OSSO, 0, 0.09); c.blocco(x, 0.71, z - 0.18, 0.25, 0.1, 0.22, NERO, 0, 0.05); },
    grata(c, x, z, r, l) { const w = l * 0.98; c.blocco(x, 0.004, z, w, 0.012, 0.8, NERO, 0, 0); for (const k of [-w / 2 + 0.07, w / 2 - 0.07]) c.blocco(x + k, 0, z, 0.16, 0.5, 0.98, PIETRA2); c.blocco(x, 0.5, z - 0.38, w, 0.16, 0.2, PIETRA); },
    vasca: FORME.vasca, lavandaia: FORME.lavandaia
  };
  const VERI = () => { const V = typeof module !== 'undefined' ? null : root.SQ_ARREDI_STANZE; return V && V.pronti() ? V : null; };

  const camera = (stanze, x, y) => (stanze[y] || [])[x];
  const eStanza = (k) => /[a-z]/.test(k || '');
  /* firma: quando cambia, la mappa va ridisegnata (una porta aperta, una stanza scoperta) */
  const firma = (l) => (l ? l.scoperte.join('') + '|' + l.porte.map((p) => (p.aperta ? 1 : p.vista ? 2 : 0)).join('') + '|' + (l.coperte || []).join() : '');
  const nota = (l, stanze, x, y) => {
    const k = camera(stanze, x, y);
    if (eStanza(k)) return l.scoperte.includes(k);
    for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (eStanza(camera(stanze, i, j)) && l.scoperte.includes(camera(stanze, i, j))) return true;
    return false;
  };

  /* la mappa come la deve vedere chi mette casse e lampioni: 3 = qui non mettere niente */
  function perArredi(mappa, l) {
    const L = LUOGHI()[mappa.id.replace(/^luogo-/, '')], tolte = new Set();
    for (const p of [...L.punti, ...(L.scelte || []), ...(L.persone || []), ...(L.paure || []), L.meta, L.botola].filter(Boolean)) for (const q of p.celle || [p]) tolte.add(q.x + ',' + q.y);
    const libera = (x, y) => eStanza(camera(mappa.stanze, x, y)) && l.scoperte.includes(camera(mappa.stanze, x, y)) && !tolte.has(x + ',' + y);
    return { ...mappa, celle: mappa.celle.map((r, y) => r.map((v, x) => (libera(x, y) && !(v === 1 && VERI()) ? v : 3))), luci: (L.luci || []).filter((q) => libera(q.x, q.y)) };
  }

  /* una lanterna per stanza, appesa al muro di fondo e lontana dalle cose. Luce vera solo alle ultime scoperte: di più il telefono non regge */
  const LUMI = 4;
  function lanterna(mappa, L, k) {
    const { cols, rows, stanze, celle } = mappa, qui = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (camera(stanze, x, y) === k) qui.push({ x, y });
    const alta = Math.min(...qui.map((q) => q.y)), mx = qui.reduce((t, q) => t + q.x, 0) / qui.length;
    const cose = new Set([...L.punti, ...(L.scelte || []), ...(L.persone || []), ...(L.paure || []), L.meta].filter(Boolean).flatMap((p) => p.celle || [p]).map((q) => q.x + ',' + q.y));
    return qui.filter((q) => q.y === alta && !celle[q.y][q.x] && !cose.has(q.x + ',' + q.y) && !/\d/.test(camera(stanze, q.x, q.y - 1) || '')).sort((a, b) => Math.abs(a.x - mx) - Math.abs(b.x - mx))[0] || null;
  }
  /* la parte di mappa da inquadrare: le stanze scoperte coi loro muri. Cresce man mano che si aprono le porte */
  function quadro(mappa, l) {
    let a = 99, b = 99, c = 0, d = 0;
    for (let y = 0; y < mappa.rows; y++) for (let x = 0; x < mappa.cols; x++) if (nota(l, mappa.stanze, x, y)) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + 1); d = Math.max(d, y + 1); }
    return { cols: Math.max(8, c - a), rows: Math.max(6, d - b + 0.7), x: (a + c - mappa.cols) / 2, z: (b + d - 0.7 - mappa.rows) / 2 }; // un po' di posto in fondo per le teste
  }

  function costruisci(mappa, l, veri = VERI()) {
    const L = LUOGHI()[mappa.id.replace(/^luogo-/, '')], c = cantiere(), r = dado(mappa.id), { cols, rows, stanze } = mappa;
    const X = (x) => x - (cols - 1) / 2, Z = (y) => y - (rows - 1) / 2;
    // muri: un corpo per casella e le pietre di testa, una diversa dall'altra
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const sale = [r(), r(), r(), r(), r()];
      if (camera(stanze, x, y) !== '#' || !nota(l, stanze, x, y)) continue;
      c.blocco(X(x), 0, Z(y), 1, ALTO - 0.1, 1, PIETRA2, 0, 0);
      const t = 0.35 + sale[0] * 0.3, lungo = sale[1] < 0.5;
      for (const [q, da, a] of [[2, -0.5, -0.5 + t], [3, -0.5 + t, 0.5]]) {
        const m = (da + a) / 2, w = a - da - 0.025, h = 0.09 + sale[q] * 0.06;
        if (lungo) c.blocco(X(x) + m, ALTO - 0.1, Z(y), w, h, 0.975, sale[q] < 0.7 ? PIETRA : PIETRA2, 0, 0.035);
        else c.blocco(X(x), ALTO - 0.1, Z(y) + m, 0.975, h, w, sale[q] < 0.7 ? PIETRA : PIETRA2, 0, 0.035);
      }
    }
    // il muro attorno: basso dalla parte di chi guarda
    const giro = (x, y, mx, mz, largo, fondo, alto) => { if (nota(l, stanze, x, y)) c.blocco(mx, 0, mz, largo, alto * (0.94 + r() * 0.12), fondo, r() < 0.7 ? PIETRA : PIETRA2, 0, 0.035); };
    for (let x = 0; x < cols; x++) { giro(x, 0, X(x), Z(0) - 0.5 - FUORI / 2, 0.985, FUORI, ALTO + 0.25); giro(x, rows - 1, X(x), Z(rows - 1) + 0.5 + FUORI / 2, 0.985, FUORI, 0.16); }
    for (let y = 0; y < rows; y++) { giro(0, y, X(0) - 0.5 - FUORI / 2, Z(y), FUORI, 0.985, ALTO); giro(cols - 1, y, X(cols - 1) + 0.5 + FUORI / 2, Z(y), FUORI, 0.985, ALTO); }
    // porte: chiusa sbarra il vano, aperta sta contro lo stipite
    for (const p of l.porte) {
      if (!p.vista) continue;
      const x = X(p.x), z = Z(p.y), gira = p.coricata ? 0 : Math.PI / 2;
      const su = (a, b) => (p.coricata ? [x + a, z + b] : [x + b, z + a]);
      for (const k of [-0.45, 0.45]) { const [a, b] = su(k, 0); c.blocco(a, 0, b, 0.12, ALTO + 0.1, 0.5, LEGNO2, gira); }
      if (p.aperta) { const [a, b] = su(-0.36, 0.42); c.blocco(a, 0, b, 0.07, ALTO, 0.8, LEGNO, gira); continue; }
      for (const k of [-0.27, 0, 0.27]) { const [a, b] = su(k, 0); c.blocco(a, 0, b, 0.26, ALTO, 0.14, LEGNO, gira, 0.02); }
      for (const h of [0.12, 0.42]) { const [a, b] = su(0, 0); c.blocco(a, h, b, 0.8, 0.07, 0.19, FERRO, gira, 0.01); }
      if (p.sbarrata) for (const h of [0.26, 0.6]) { const [m, q] = su(0, 0.13); c.blocco(m, h, q, 1.02, 0.12, 0.1, LEGNO2, gira, 0.03); }
      const [a, b] = su(0.27, 0); c.blocco(a, 0.28, b, 0.08, 0.08, 0.26, FERRO, gira, 0.02);
    }
    const metti = (o, forma) => {
      const q = o.celle || [o];
      if (!nota(l, stanze, q[0].x, q[0].y)) return;
      const x = q.reduce((t, k) => t + X(k.x), 0) / q.length, z = q.reduce((t, k) => t + Z(k.y), 0) / q.length;
      const disegna = veri && veri.RICETTE[forma] ? RESTI[forma] : FORME[forma] || FORME.cassa;
      if (disegna) disegna(c, x, z, dado(mappa.id + (o.id || forma)), q.length);
    };
    for (const p of [...L.punti, ...(L.scelte || []), ...(L.persone || []), L.meta].filter(Boolean)) metti(p, p.forma || p.id);
    for (const p of L.paure || []) metti(p, (l.coperte || []).includes(p.id) ? 'coperto' : p.forma);
    metti(L.botola, 'botola');
    for (const k of l.scoperte.slice(-LUMI)) {
      const q = lanterna(mappa, L, k);
      if (!q) continue;
      const x = X(q.x), z = Z(q.y) - 0.5;
      c.blocco(x, 0.3, z + 0.05, 0.1, 0.24, 0.08, FERRO, 0, 0.01); c.blocco(x, 0.5, z + 0.14, 0.05, 0.05, 0.22, FERRO, 0, 0.01);
      c.blocco(x, 0.5, z + 0.2, 0.2, 0.05, 0.2, FERRO, 0, 0.02);
      c.acceso = 255; c.blocco(x, 0.55, z + 0.2, 0.13, 0.17, 0.13, CARTA, 0, 0.03); c.acceso = 0;
      c.blocco(x, 0.72, z + 0.2, 0.19, 0.05, 0.19, FERRO, 0, 0.03);
    }
    return c;
  }
  function geometria(THREE, mappa, l) {
    const c = costruisci(mappa, l), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(c.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(c.nor, 3));
    g.setAttribute('liscia', new THREE.Float32BufferAttribute(c.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(c.uv, 2));
    g.setAttribute('lume', new THREE.BufferAttribute(new Uint8Array(c.lume), 1, true));
    g.setIndex(c.ind);
    return g;
  }
  /* il nero: le caselle non scoperte e tutto quello che sta fuori dal luogo. Un piatto alto quanto i muri, senza luce */
  function coperchi(THREE, mappa, l) {
    const { cols, rows, stanze } = mappa, pos = [], ind = [], M = 14;
    const piano = (x0, z0, x1, z1, y) => { const v = pos.length / 3; pos.push(x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0); ind.push(v, v + 1, v + 2, v, v + 2, v + 3); };
    const mx = cols / 2, mz = rows / 2, f = FUORI, basso = 0.03;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (!nota(l, stanze, x, y)) {
      // sul bordo il nero copre anche il muro di fuori
      piano(x - mx - (x ? 0 : f), y - mz - (y ? 0 : f), x + 1 - mx + (x === cols - 1 ? f : 0), y + 1 - mz + (y === rows - 1 ? f : 0), basso);
    }
    piano(-mx - M, -mz - M, mx + M, -mz - f, basso); piano(-mx - M, mz + f, mx + M, mz + M, basso);
    piano(-mx - M, -mz - f, -mx - f, mz + f, basso); piano(mx + f, -mz - f, mx + M, mz + f, basso);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(ind);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x050506 }));
    m.frustumCulled = false;
    m.renderOrder = -1;
    return m;
  }

  /* il nero che se ne va: solo sulle caselle scoperte adesso */
  function velo(THREE, mappa, prima, dopo) {
    const { cols, rows, stanze } = mappa, pos = [], ind = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (nota(prima, stanze, x, y) || !nota(dopo, stanze, x, y)) continue;
      const v = pos.length / 3, a = x - cols / 2, b = y - rows / 2, h = ALTO + 0.06;
      pos.push(a, h, b + 1, a + 1, h, b + 1, a + 1, h, b, a, h, b);
      ind.push(v, v + 1, v + 2, v, v + 2, v + 3);
    }
    if (!ind.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(ind);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x050506, transparent: true, depthWrite: false }));
    m.renderOrder = 5;
    return m;
  }
  /* che cosa si può toccare: ottone le cose, osso le porte chiuse, azzurro ciò che fa paura, rosso la botola quando sta per aprirsi */
  function segnali(l) {
    const out = l.cose.map((o) => ({ id: o.id, celle: o.celle, colore: 0xe6b35c, forte: o.segnato }));
    for (const p of l.paure || []) out.push({ id: 'paura' + p.id, celle: [{ x: p.x, y: p.y }], colore: 0x7fb2e6, forte: true });
    for (const p of l.porte) if (p.vista && !p.aperta) out.push({ id: 'porta' + p.id, celle: [{ x: p.x, y: p.y }], colore: 0xe9e2c8, forte: false });
    if (l.botola) out.push({ id: 'botola', celle: [{ x: l.botola.x, y: l.botola.y }], colore: 0xff4a4a, forte: l.botola.acceso });
    return out.filter((o) => o.id !== 'botola' || o.forte);
  }

  const SQ_ESPLORA3D = { RESTI, velo, segnali, quadro, lanterna, ALTO, FORME, TINTE, tela, firma, nota, perArredi, costruisci, geometria, coperchi, INCLINA: (14 * Math.PI) / 180 };
  if (typeof module !== 'undefined') module.exports = SQ_ESPLORA3D;
  else root.SQ_ESPLORA3D = SQ_ESPLORA3D;
})(typeof globalThis !== 'undefined' ? globalThis : this);
