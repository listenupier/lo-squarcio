/* Il Baratro — i luoghi a stanze visti dall'alto: muri di pietra, porte, cose da esaminare e il nero sopra le stanze non ancora scoperte.
   Regole in js/dnd5e/esplora5e.js, luoghi in js/content/esplora_v2.js. Qui solo geometria, tutta fatta di blocchi e colorata da una tela piccola:
   niente file da scaricare. La chiama js/board3d.js quando la mappa ha «stanze». */
(function (root) {
  'use strict';
  const ALTO = 0.62;          // muri più bassi delle figure: dall'alto non coprono la fila dietro
  const SPESSO = 0.56;       // i muri fra due stanze: più sottili della casella, così il pavimento arriva fino al muro e la soglia unisce
  const PARETE = 1.2;         // la parete di fondo: non ha nessuno dietro, può salire
  const EST = () => (typeof module !== 'undefined' ? require('./esterni.js') : root.SQ_ESTERNI);
  const MURA = () => (typeof module !== 'undefined' ? require('./mura.js') : root.SQ_MURA);
  const RICCO = () => typeof module !== 'undefined' || !root.matchMedia || !root.matchMedia('(max-height:520px),(max-width:700px)').matches; // sul telefono meno pietre, più grandi
  const FUORI = 0.3;          // spessore del muro che gira attorno al luogo
  const LUOGHI = () => (typeof module !== 'undefined' ? require('./content/esplora_v2.js') : root.SQ_ESPLORA_V2).LUOGHI;

  /* campioni della tela, 5 per riga: [colore, grana, venature] */
  const TINTE = ['#8a857c', '#6d6860', '#5a4632', '#3f3125', '#47484c', '#9a8b6c', '#b8a988', '#1d3136', '#7a3b2c', '#2a2420', '#c9bfa6', '#746a58', '#100f12', '#c6b29e', '#4c5a2a', '#8c3524', '#a07a36'];
  const [PIETRA, PIETRA2, LEGNO, LEGNO2, FERRO, TELA, CARTA, ACQUA, CUOIO, NERO, OSSO, STOFFA, CIMA, FELTRO, FOGLIA, BUCCIA, BRONZO] = TINTE.map((_, i) => i);
  const LATO = 5;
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
    /* una pietra murata: sporge di `sp` da una faccia che guarda a sud (giro r la volta). Solo quello che si vede: 24 vertici invece di 36 */
    function pietra(x, y, z, l, h, sp, t, r) {
      const c = Math.cos(r), n = Math.sin(r), L = l / 2, a = Math.min(0.028, sp * 0.8, L, h / 2), P = (u, b, d) => [x + u * c + d * n, b, z - u * n + d * c], N = (u, b, d) => [u * c + d * n, b, -u * n + d * c], k = Math.SQRT1_2;
      const A = [-L, y], B = [L, y + h], f = (u, v) => P(u, v, sp), b = (u, v) => P(u, v, 0);
      faccia([f(A[0] + a, A[1] + a), f(B[0] - a, A[1] + a), f(B[0] - a, B[1] - a), f(A[0] + a, B[1] - a)], N(0, 0, 1), t);
      faccia([f(A[0] + a, B[1] - a), f(B[0] - a, B[1] - a), b(B[0], B[1]), b(A[0], B[1])], N(0, k, k), t);
      faccia([b(A[0], A[1]), f(A[0] + a, A[1] + a), f(A[0] + a, B[1] - a), b(A[0], B[1])], N(-k, 0, k), t);
      faccia([f(B[0] - a, A[1] + a), b(B[0], A[1]), b(B[0], B[1]), f(B[0] - a, B[1] - a)], N(k, 0, k), t);
    }
    /* un ramo che si assottiglia da (a) a (b), tondo, e una palla: per le cose cresciute e non costruite */
    const punti = (lista, t, passo) => { // lista di anelli [punto, normale]; normali morbide
      const v = pos.length / 3, u0 = ((t % LATO) + 0.1) / LATO, v0 = (Math.floor(t / LATO) + 0.1) / LATO, q = 0.8 / LATO, righe = lista.length / (passo + 1);
      lista.forEach(([p, n], i) => { lume.push(C.acceso); pos.push(...p); nor.push(...n); uv.push(u0 + q * (i % (passo + 1)) / passo, 1 - (v0 + q * Math.floor(i / (passo + 1)) / Math.max(1, righe - 1))); });
      for (let k = 0; k < righe - 1; k++) for (let j = 0; j < passo; j++) { const w = v + k * (passo + 1) + j; ind.push(w, w + 1, w + passo + 2, w, w + passo + 2, w + passo + 1); }
    };
    function ramo(a, b, ra, rb, t) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], m = Math.hypot(...d) || 1, w = d.map((k) => k / m), e = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const X = [w[1] * e[2] - w[2] * e[1], w[2] * e[0] - w[0] * e[2], w[0] * e[1] - w[1] * e[0]], l = Math.hypot(...X), x = X.map((k) => k / l), z = [w[1] * x[2] - w[2] * x[1], w[2] * x[0] - w[0] * x[2], w[0] * x[1] - w[1] * x[0]], out = [];
      for (const [p, r] of [[a, ra], [b, rb]]) for (let k = 0; k <= 7; k++) { const q = k / 7 * Math.PI * 2, n = [0, 1, 2].map((i) => x[i] * Math.cos(q) + z[i] * Math.sin(q)); out.push([p.map((o, i) => o + n[i] * r), n]); }
      punti(out, t, 7);
    }
    function palla(x, y, z, r, t, alta = 1) {
      const out = [];
      for (let i = 0; i <= 6; i++) for (let k = 0; k <= 9; k++) { const f = Math.PI * (1 - i / 6), q = -k / 9 * Math.PI * 2, n = [Math.sin(f) * Math.cos(q), Math.cos(f), Math.sin(f) * Math.sin(q)]; out.push([[x + n[0] * r, y + n[1] * r * alta, z + n[2] * r], n]); }
      punti(out, t, 9);
    }
    /* una foglia a punta, vista da sopra e da sotto; il lume la fa più chiara o più scura */
    function foglia(x, y, z, l, giro, cade, t) {
      const c = Math.cos(giro), n = Math.sin(giro), P = (a, b, h) => [x + a * c - b * n, y + h, z + a * n + b * c];
      const p = [P(0, 0, 0), P(l * 0.5, -l * 0.26, -cade * 0.3), P(l, 0, -cade), P(l * 0.5, l * 0.26, -cade * 0.3)], m = Math.hypot(cade, l), w = [c * cade / m, l / m, n * cade / m];
      faccia([p[3], p[2], p[1], p[0]], w, t); faccia(p, w.map((k) => -k), t);
    }
    return Object.assign(C, { blocco, pietra, faccia, ramo, palla, foglia, pos, nor, uv, ind, lume });
  }

  /* tutto ciò che in un luogo ha un posto suo. corpi: le persone con una figura vera (js/ui.js), che qui non si costruiscono */
  const COSE = (L) => [...(L.punti || []), ...(L.scelte || []), ...ENIGMI(L), ...(L.persone || []), ...(L.paure || []), ...(L.arredi || []), L.meta, L.rito, L.botola].filter(Boolean);
  const FERME = (L) => [...(L.arredi || []), ...(L.punti || []), ...(L.scelte || []), ...ENIGMI(L), ...(L.persone || []), L.meta, L.rito].filter((p) => p && !p.aspetto && p.forma !== '');
  const ENIGMI = (L) => (L.enigmi || []).filter((q) => q.forma); // quelli senza forma stanno su una porta
  const borsa = (c, x, y, z) => { c.blocco(x, y, z, 0.2, 0.15, 0.18, CUOIO, 0.3, 0.06); c.blocco(x, y + 0.14, z, 0.09, 0.05, 0.09, TELA, 0.3, 0.02); };
  const mucchio = (c, x, y, z, r) => { for (let k = 0; k < 9; k++) c.blocco(x + 0.06 + (r() - 0.5) * 0.34, y + (k > 5 ? 0.02 : 0), z + 0.08 + (r() - 0.5) * 0.3, 0.075, 0.022, 0.075, OSSO, r() * 3, 0.01); };
  /* ---- Le cose ----  c = cantiere, (x,z) centro, r = dado, l = quante caselle prende in larghezza */
  const FORME = {
    /* i rompicapo: lo scolo con il suo canale di pietra, il banco con la cassetta di ferro */
    scolo(c, x, z) {
      c.blocco(x, 0, z, 0.96, 0.16, 0.96, PIETRA2); for (const k of [-0.36, 0.36]) c.blocco(x + k, 0.16, z, 0.2, 0.2, 0.94, PIETRA);
      c.blocco(x, 0.16, z - 0.38, 0.52, 0.34, 0.18, PIETRA); c.blocco(x, 0.16, z + 0.05, 0.5, 0.05, 0.66, ACQUA, 0, 0);
      for (const k of [-0.16, 0, 0.16]) c.blocco(x + k, 0.24, z + 0.2, 0.05, 0.05, 0.42, FERRO, 0, 0.01);
      c.blocco(x, 0.42, z - 0.28, 0.2, 0.2, 0.1, FERRO, 0, 0.04);
    },
    banco(c, x, z) {
      for (const k of [-0.34, 0.34]) c.blocco(x + k, 0, z, 0.14, 0.42, 0.6, LEGNO2); c.blocco(x, 0.42, z, 0.94, 0.08, 0.72, LEGNO);
      c.blocco(x, 0.5, z - 0.06, 0.5, 0.26, 0.38, FERRO, 0, 0.04); for (const k of [-0.13, 0, 0.13]) c.blocco(x + k, 0.56, z + 0.13, 0.09, 0.13, 0.06, CARTA, 0, 0.03);
      c.blocco(x + 0.34, 0.5, z + 0.18, 0.18, 0.04, 0.24, CARTA, 0.3, 0.01);
    },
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
    /* capitolo 1: la sala, la via, le cantine */
    scrivania(c, x, z) { for (const k of [-0.36, 0.36]) c.blocco(x + k, 0, z, 0.16, 0.36, 0.6, LEGNO2); c.blocco(x, 0.36, z, 0.98, 0.07, 0.72, LEGNO); borsa(c, x - 0.2, 0.43, z + 0.05); c.blocco(x + 0.2, 0.43, z + 0.08, 0.28, 0.015, 0.36, CARTA, 0.15, 0); },
    libreria(c, x, z, r) { FORME.registri(c, x, z, r, 1); },
    monete(c, x, z, r) { c.blocco(x, 0, z, 0.62, 0.34, 0.62, LEGNO, 0, 0.04); mucchio(c, x, 0.34, z, r); borsa(c, x - 0.14, 0.34, z - 0.12); },
    lampione(c, x, z) {
      c.blocco(x, 0, z, 0.36, 0.12, 0.36, PIETRA2, 0, 0.03); c.blocco(x, 0.12, z, 0.09, 1.02, 0.09, FERRO, 0, 0.02); c.blocco(x, 1.08, z, 0.26, 0.05, 0.26, FERRO, 0, 0.02);
      const a = c.acceso; c.acceso = c.spento ? 0 : 255; c.blocco(x, 1.13, z, 0.19, 0.24, 0.19, CARTA, 0, 0.03); c.acceso = a; c.blocco(x, 1.37, z, 0.27, 0.06, 0.27, FERRO, 0, 0.03); c.blocco(x, 1.43, z, 0.08, 0.08, 0.08, FERRO, 0, 0.03);
    },
    portale(c, x, z) {
      for (const k of [-0.42, 0.42]) c.blocco(x + 0.24, 0, z + k, 0.4, 1.06, 0.16, PIETRA2, 0, 0.03); c.blocco(x + 0.24, 1.02, z, 0.44, 0.18, 1, PIETRA, 0, 0.04);
      c.blocco(x + 0.3, 0, z, 0.12, 1.02, 0.7, LEGNO2, 0, 0.02); for (const h of [0.22, 0.72]) c.blocco(x + 0.23, h, z, 0.05, 0.08, 0.68, FERRO, 0, 0.01); c.blocco(x + 0.21, 0.5, z + 0.22, 0.06, 0.09, 0.09, FERRO, 0, 0.02); c.blocco(x - 0.1, 0, z, 0.34, 0.07, 0.86, PIETRA, 0, 0.02);
    },
    /* i gradini salgono verso il fondo della stanza */
    scale(c, x, z) { for (let k = 0; k < 9; k++) c.blocco(x, 0, z + 1.32 - k * 0.33, 0.94, 0.1 + k * 0.1, 0.34, k % 2 ? PIETRA : PIETRA2, 0, 0.025); c.blocco(x - 0.44, 0, z, 0.1, 1.06, 2.96, PIETRA2, 0, 0.03); },
    gancio(c, x, z) {
      for (const k of [-0.4, 0.4]) c.blocco(x + k, 0, z - 0.26, 0.1, 1.24, 0.1, LEGNO2, 0, 0.02); c.blocco(x, 1.2, z - 0.26, 0.98, 0.1, 0.14, LEGNO, 0, 0.02);
      for (const [k, h] of [[-0.18, 0.4], [0.14, 0.62]]) { for (let y = 1.16; y > h + 0.14; y -= 0.1) c.blocco(x + k, y, z - 0.24, 0.045, 0.08, 0.03, FERRO, y * 9, 0.01); c.blocco(x + k, h, z - 0.24, 0.045, 0.16, 0.045, FERRO, 0, 0.01); c.blocco(x + k, h - 0.02, z - 0.17, 0.045, 0.05, 0.18, FERRO, 0, 0.01); c.blocco(x + k, h, z - 0.09, 0.045, 0.1, 0.04, FERRO, 0, 0.01); }
    },
    pilastro(c, x, z) { c.blocco(x, 0, z, 0.86, 0.12, 0.86, PIETRA2, 0, 0.03); c.blocco(x, 0.12, z, 0.6, 1.02, 0.6, PIETRA, 0, 0.05); c.blocco(x, 1.14, z, 0.8, 0.14, 0.8, PIETRA2, 0, 0.04); for (const [k, h] of [[-0.18, 0.7], [-0.1, 0.72], [-0.02, 0.69]]) c.blocco(x + k, h, z + 0.3, 0.025, 0.18, 0.015, NERO, 0, 0); c.blocco(x + 0.14, 0.72, z + 0.3, 0.14, 0.14, 0.015, NERO, 0.7, 0); },
    pietra(c, x, z, r) { for (let h = 0, i = 0; h < 0.78; h += 0.26, i++) for (let k = -0.33 + (i % 2) * 0.16; k < 0.44; k += 0.33) c.blocco(x + k, h, z - 0.3, 0.31, 0.25, 0.26, r() < 0.5 ? PIETRA : PIETRA2, 0, 0.03); c.blocco(x + 0.02, 0.27, z - 0.16, 0.3, 0.23, 0.3, OSSO, 0.12, 0.04); c.blocco(x + 0.2, 0, z + 0.2, 0.22, 0.12, 0.18, PIETRA, 0.5, 0.04); },
    canaletta(c, x, z) { c.blocco(x, 0, z - 0.3, 0.94, 0.62, 0.3, PIETRA2, 0, 0.04); c.blocco(x, 0.06, z - 0.14, 0.42, 0.3, 0.06, NERO, 0, 0); for (const k of [-0.13, 0, 0.13]) c.blocco(x + k, 0.05, z - 0.1, 0.035, 0.32, 0.035, FERRO, 0, 0.01); for (const k of [-0.3, 0.3]) c.blocco(x + k, 0, z + 0.16, 0.14, 0.12, 0.66, PIETRA, 0, 0.02); c.blocco(x, 0, z + 0.16, 0.46, 0.05, 0.66, ACQUA, 0, 0); },
    cassa_nera(c, x, z) {
      for (const k of [-0.36, 0.36]) c.blocco(x + k, 0, z, 0.12, 0.34, 0.56, LEGNO2); c.blocco(x, 0.34, z, 0.96, 0.06, 0.66, LEGNO);
      c.blocco(x, 0.4, z, 0.7, 0.3, 0.44, LEGNO2, 0, 0.03); c.blocco(x, 0.7, z, 0.74, 0.08, 0.48, NERO, 0, 0.03); c.blocco(x, 0.58, z + 0.22, 0.74, 0.1, 0.05, NERO, 0, 0.02);
      const a = c.acceso; c.acceso = 200; for (const k of [-0.24, -0.08, 0.08, 0.24]) c.blocco(x + k, 0.78, z + 0.04, 0.07, 0.02, 0.09, OSSO, k * 3, 0); c.acceso = a;
    },
    /* capitolo 5: un albero innestato, con le strisce di lino e i frutti che maturano; la gabbia; l'argano */
    albero(c, x, z, r) {
      const volta = r() * 6, su = (q, d, y) => [x + Math.cos(q) * d, y, z + Math.sin(q) * d];
      for (let k = 0; k < 5; k++) { const q = volta + k * 1.257; c.ramo(su(q + 0.2, 0.36 + r() * 0.08, 0), su(q, 0.08, 0.2), 0.03, 0.09, LEGNO2); } // radici
      let a = [x, 0, z]; const nodi = [a];
      for (let k = 1; k <= 4; k++) { const b = su(volta + k * 1.3, 0.05 + 0.02 * k, k * 0.21); c.ramo(a, b, 0.17 - k * 0.02, 0.15 - k * 0.02, LEGNO2); a = b; nodi.push(b); }
      c.palla(nodi[2][0], nodi[2][1], nodi[2][2], 0.155, TELA, 0.5); // la fascia di lino sull'innesto
      for (let k = 0; k < 6; k++) {
        const q = volta + k * 1.047, l = 0.3 + r() * 0.12, h = 0.98 + (k % 3) * 0.13, b = su(q, l * 0.55, h - 0.02), e = su(q + (r() - 0.5) * 0.7, l, h + 0.05);
        c.ramo(a, b, 0.075, 0.045, LEGNO2); c.ramo(b, e, 0.045, 0.015, LEGNO2);
        for (let j = 0; j < 15; j++) { const o = j < 5 ? b : e; c.foglia(o[0] + (r() - 0.5) * 0.26, o[1] + (r() - 0.3) * 0.2, o[2] + (r() - 0.5) * 0.26, 0.13 + r() * 0.09, r() * 6.3, 0.02 + r() * 0.09, FOGLIA); }
        if (k % 2) { c.ramo(e, [e[0], e[1] - 0.12, e[2]], 0.012, 0.012, LEGNO2); c.palla(e[0], e[1] - 0.22, e[2], 0.105, BUCCIA, 1.2); }
      }
    },
    gabbia(c, x, z) {
      c.blocco(x, 0.05, z, 0.8, 0.05, 0.8, FERRO, 0, 0.01);
      const R = 0.36, giro = (y, r) => { for (let k = 0; k < 10; k++) { const p = (j) => [x + Math.cos(j * 0.6283) * r, y, z + Math.sin(j * 0.6283) * r]; c.ramo(p(k), p(k + 1), 0.022, 0.022, FERRO); } };
      giro(0.14, R); giro(0.52, R); giro(0.86, R);
      for (let k = 0; k < 10; k++) { const q = k * 0.6283, p = (d, y) => [x + Math.cos(q) * d, y, z + Math.sin(q) * d]; c.ramo(p(R, 0.08), p(R, 0.86), 0.018, 0.018, FERRO); c.ramo(p(R, 0.86), p(0.04, 1.14), 0.018, 0.014, FERRO); }
      for (let y = 1.14; y < 1.5; y += 0.09) c.palla(x, y, z, 0.032, FERRO, 1.3);
    },
    /* capitolo 7: il ripiano con le schegge accese, la fessura che respira, la parete incisa con le vene calde */
    schegge(c, x, z, r) {
      c.blocco(x, 0, z - 0.12, 0.92, 0.1, 0.5, PIETRA2, 0, 0.03); for (const k of [-0.43, 0.43]) c.blocco(x + k, 0.1, z - 0.12, 0.08, 1.02, 0.46, PIETRA, 0, 0.02); c.blocco(x, 0.1, z - 0.32, 0.8, 1, 0.07, PIETRA2, 0, 0.01);
      for (const h of [0.4, 0.74, 1.08]) c.blocco(x, h, z - 0.12, 0.92, 0.05, 0.46, PIETRA, 0, 0.02);
      const era = c.acceso;
      for (const h of [0.1, 0.45, 0.79, 1.13]) for (let k = -0.32; k < 0.36; k += 0.13) { if (r() < 0.16) continue; const X = x + k + (r() - 0.5) * 0.03, a = 0.12 + r() * 0.13, Z = z - 0.08 + (r() - 0.5) * 0.12; c.acceso = r() < 0.4 ? 90 + r() * 110 : 0; c.ramo([X, h, Z], [X + (r() - 0.5) * 0.05, h + a, Z - 0.02], 0.042, 0.008, OSSO); }
      c.acceso = era;
    },
    fumarola(c, x, z, r) {
      const era = c.acceso; c.acceso = 190; c.blocco(x, 0.01, z, 0.3, 0.04, 0.16, BUCCIA, 0.5, 0); c.acceso = era;
      for (let k = 0; k < 11; k++) { const q = k * 0.571 + r() * 0.2, d = 0.27 + r() * 0.08; c.ramo([x + Math.cos(q) * (d + 0.08), 0, z + Math.sin(q) * (d + 0.08)], [x + Math.cos(q) * d * 0.62, 0.2 + r() * 0.28, z + Math.sin(q) * d * 0.62], 0.13, 0.05, k % 3 ? PIETRA2 : PIETRA); }
    },
    parete(c, x, z, r) {
      for (let k = 0; k < 7; k++) { const X = x - 0.39 + k * 0.13, h = 0.95 + r() * 0.4; c.ramo([X, 0, z - 0.18 + r() * 0.06], [X + (r() - 0.5) * 0.08, h, z - 0.26], 0.17, 0.1, k % 2 ? PIETRA : PIETRA2); }
      const era = c.acceso; c.acceso = 170;
      for (let k = 0; k < 3; k++) { let a = [x - 0.3 + k * 0.28, 0.12 + r() * 0.1, z + 0.02]; for (let j = 0; j < 4; j++) { const b = [a[0] + (r() - 0.5) * 0.2, a[1] + 0.2, z + 0.02 - (j + 1) * 0.03]; c.ramo(a, b, 0.018, 0.013, BUCCIA); a = b; } }
      c.acceso = era;
    },
    /* capitolo 8: il leggio con il libro aperto, la sedia voltata, la ringhiera sulla nebbia */
    leggio(c, x, z) {
      for (const q of [0.5, 2.6, 4.7]) c.ramo([x, 0.16, z - 0.04], [x + Math.cos(q) * 0.3, 0.02, z - 0.04 + Math.sin(q) * 0.3], 0.045, 0.035, LEGNO2);
      c.ramo([x, 0.08, z - 0.04], [x, 0.7, z - 0.04], 0.06, 0.045, LEGNO2); c.palla(x, 0.34, z - 0.04, 0.085, LEGNO, 0.8); c.palla(x, 0.68, z - 0.04, 0.075, LEGNO, 0.8);
      for (let k = 0; k < 5; k++) c.blocco(x, 0.68 + k * 0.045, z + 0.2 - k * 0.1, 0.74, 0.05, 0.12, LEGNO, 0, 0.012);
      const era = c.acceso; c.acceso = 70;
      for (const g of [-1, 1]) for (let k = 0; k < 4; k++) c.blocco(x + g * 0.165, 0.74 + k * 0.045, z + 0.16 - k * 0.1, 0.31, 0.045, 0.115, CARTA, 0, 0.012);
      c.acceso = era; c.blocco(x, 0.7, z + 0.27, 0.76, 0.07, 0.05, LEGNO2, 0, 0.015); c.ramo([x + 0.02, 0.9, z - 0.16], [x + 0.03, 0.56, z + 0.3], 0.014, 0.012, STOFFA);
    },
    sedia_vuota(c, x, z, r) {
      const g = z < 0 ? 1 : -1; // guarda sempre il muro
      for (const a of [-0.2, 0.2]) for (const b of [-0.18, 0.18]) c.ramo([x + a, 0, z + b], [x + a * 0.92, 0.4, z + b * 0.92], 0.034, 0.04, LEGNO2);
      c.blocco(x, 0.39, z, 0.5, 0.055, 0.46, LEGNO, 0, 0.02); c.blocco(x, 0.44, z, 0.38, 0.045, 0.34, STOFFA, r() * 0.2, 0.02);
      for (const a of [-0.2, 0.2]) c.ramo([x + a, 0.42, z + g * 0.2], [x + a, 0.98, z + g * 0.26], 0.036, 0.028, LEGNO2);
      for (const h of [0.62, 0.78, 0.93]) c.ramo([x - 0.2, h, z + g * (0.2 + (h - 0.42) * 0.1)], [x + 0.2, h, z + g * (0.2 + (h - 0.42) * 0.1)], 0.026, 0.026, LEGNO);
    },
    parapetto(c, x, z) {
      c.blocco(x, 0, z + 0.3, 1, 0.09, 0.3, PIETRA2, 0, 0.03);
      for (let k = 0; k < 7; k++) { const X = x - 0.45 + k * 0.15; c.ramo([X, 0.08, z + 0.32], [X, 0.72, z + 0.32], 0.02, 0.016, FERRO); if (k % 3 === 0) { c.ramo([X, 0.08, z + 0.32], [X, 0.8, z + 0.32], 0.04, 0.034, FERRO); c.palla(X, 0.85, z + 0.32, 0.06, FERRO); } }
      for (const h of [0.24, 0.72]) c.ramo([x - 0.5, h, z + 0.32], [x + 0.5, h, z + 0.32], 0.028, 0.028, FERRO);
      c.ramo([x - 0.12, 0.76, z + 0.36], [x + 0.2, 0.5, z + 0.4], 0.035, 0.03, TELA); c.ramo([x + 0.2, 0.5, z + 0.4], [x + 0.16, 0.12, z + 0.42], 0.03, 0.022, TELA);
    },
    /* capitolo 9: la campana nel suo castello, la campanella del pontile, la ruota con chi c'è legato, le assi, la nicchia di un santo */
    campana(c, x, z, r, l) {
      for (const g of [-1, 1]) { c.ramo([x + g * 0.44, 0, z + 0.26], [x + g * 0.4, 1.3, z - 0.02], 0.06, 0.05, LEGNO2); c.ramo([x + g * 0.44, 0, z - 0.32], [x + g * 0.4, 1.3, z - 0.04], 0.06, 0.05, LEGNO2); }
      c.ramo([x - 0.54, 1.3, z - 0.03], [x + 0.54, 1.3, z - 0.03], 0.07, 0.07, LEGNO);
      const giri = [[1.2, 0.1], [1.1, 0.2], [0.85, 0.24], [0.6, 0.29], [0.44, 0.38], [0.38, 0.4]];
      for (let k = 0; k < giri.length - 1; k++) c.ramo([x, giri[k][0], z - 0.03], [x, giri[k + 1][0], z - 0.03], giri[k][1], giri[k + 1][1], BRONZO);
      c.palla(x, 1.19, z - 0.03, 0.1, BRONZO, 0.6); for (const h of [0.46, 0.83, 1.05]) c.ramo([x, h, z - 0.03], [x, h + 0.025, z - 0.03], h < 0.5 ? 0.385 : h < 1 ? 0.255 : 0.225, h < 0.5 ? 0.375 : h < 1 ? 0.25 : 0.22, LEGNO2);
      c.palla(x, 0.36, z - 0.03, 0.09, FERRO); c.ramo([x + 0.06, 0.34, z], [x + 0.2, 0.02, z + 0.3], 0.02, 0.02, TELA);
    },
    campanella(c, x, z) {
      c.blocco(x - 0.2, 0, z - 0.1, 0.3, 0.09, 0.3, PIETRA2, 0, 0.03); c.ramo([x - 0.2, 0.05, z - 0.1], [x - 0.2, 1.18, z - 0.1], 0.05, 0.04, LEGNO2); c.ramo([x - 0.24, 1.14, z - 0.1], [x + 0.26, 1.14, z - 0.1], 0.04, 0.035, LEGNO); c.ramo([x - 0.19, 0.86, z - 0.1], [x + 0.06, 1.12, z - 0.1], 0.028, 0.028, LEGNO2);
      const era = c.acceso; c.acceso = 60; for (const [a, b, p, q] of [[1.06, 0.94, 0.05, 0.12], [0.94, 0.76, 0.12, 0.14], [0.76, 0.68, 0.14, 0.2]]) c.ramo([x + 0.16, a, z - 0.1], [x + 0.16, b, z - 0.1], p, q, BRONZO); c.acceso = era;
      c.palla(x + 0.16, 0.67, z - 0.1, 0.045, FERRO); c.ramo([x + 0.16, 0.64, z - 0.1], [x + 0.2, 0.16, z + 0.04], 0.016, 0.022, TELA); c.palla(x + 0.2, 0.15, z + 0.04, 0.04, STOFFA);
    },
    ruota(c, x, z) {
      const cy = 0.74, R = 0.62, Z = z - 0.06;
      for (const g of [-1, 1]) { c.ramo([x - 0.3, 0, Z + g * 0.2], [x, cy, Z + g * 0.16], 0.05, 0.045, LEGNO2); c.ramo([x + 0.3, 0, Z + g * 0.2], [x, cy, Z + g * 0.16], 0.05, 0.045, LEGNO2); }
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, b = (k + 1) / 14 * Math.PI * 2; c.ramo([x + Math.cos(a) * R, cy + Math.sin(a) * R, Z], [x + Math.cos(b) * R, cy + Math.sin(b) * R, Z], 0.05, 0.05, k % 2 ? LEGNO : LEGNO2); }
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4 + 0.2; c.ramo([x - Math.cos(a) * R, cy - Math.sin(a) * R, Z], [x + Math.cos(a) * R, cy + Math.sin(a) * R, Z], 0.028, 0.028, LEGNO2); }
      c.ramo([x, cy, Z - 0.22], [x, cy, Z + 0.24], 0.07, 0.07, FERRO);
      c.palla(x + 0.03, cy + 0.36, Z + 0.1, 0.1, OSSO, 1.15); c.ramo([x + 0.02, cy + 0.24, Z + 0.1], [x - 0.03, cy - 0.14, Z + 0.1], 0.12, 0.1, TELA); // chi è legato ai raggi
      for (const g of [-1, 1]) { c.ramo([x, cy + 0.2, Z + 0.1], [x + g * 0.4, cy + 0.34, Z + 0.08], 0.045, 0.032, OSSO); c.ramo([x - 0.03, cy - 0.12, Z + 0.1], [x + g * 0.26, cy - 0.48, Z + 0.08], 0.055, 0.035, OSSO); c.ramo([x + g * 0.37, cy + 0.27, Z + 0.06], [x + g * 0.4, cy + 0.4, Z + 0.12], 0.055, 0.055, CUOIO); }
    },
    passerella(c, x, z, r, l) {
      const w = l || 1; c.blocco(x, 0.01, z, w * 0.96, 0.02, 0.9, NERO, 0, 0);
      for (const g of [-1, 1]) for (const b of [-0.4, 0.4]) { c.ramo([x + g * (w / 2 - 0.08), 0, z + b], [x + g * (w / 2 - 0.08), 0.62 + r() * 0.12, z + b], 0.055, 0.045, LEGNO2); }
      for (let k = 0; k < 3 * w; k++) if (k % 3 !== 1) c.blocco(x - w / 2 + 0.2 + k * 0.33, 0.06, z + (r() - 0.5) * 0.1, 0.24, 0.05, 0.82 - r() * 0.3, k % 2 ? LEGNO : LEGNO2, (r() - 0.5) * 0.2, 0.012);
      for (const b of [-0.4, 0.4]) c.ramo([x - w / 2 + 0.08, 0.56, z + b], [x + w / 2 - 0.08, 0.5, z + b], 0.022, 0.022, TELA);
    },
    nicchia(c, x, z, r) {
      c.blocco(x, 0, z - 0.28, 0.92, 1.24, 0.3, PIETRA, 0, 0.05); c.blocco(x, 0.4, z - 0.12, 0.56, 0.7, 0.04, NERO, 0, 0); c.blocco(x, 0.28, z - 0.02, 0.8, 0.1, 0.36, PIETRA2, 0, 0.03);
      c.ramo([x, 0.38, z - 0.08], [x, 0.78, z - 0.08], 0.13, 0.08, CARTA); c.palla(x, 0.86, z - 0.08, 0.08, OSSO, 1.15); for (const g of [-1, 1]) c.ramo([x + g * 0.07, 0.72, z - 0.06], [x + g * 0.17, 0.52, z + 0.04], 0.035, 0.026, OSSO);
      const era = c.acceso; for (const g of [-0.28, 0.27]) { const h = 0.1 + r() * 0.12; c.ramo([x + g, 0.38, z + 0.06], [x + g, 0.38 + h, z + 0.06], 0.035, 0.03, CARTA); c.acceso = c.spento ? 0 : 255; c.palla(x + g, 0.43 + h, z + 0.06, 0.028, CARTA, 1.7); c.acceso = era; }
    },
    argano(c, x, z) {
      for (const k of [-0.34, 0.34]) { c.blocco(x + k, 0, z, 0.12, 0.72, 0.5, LEGNO2, 0, 0.03); c.blocco(x + k, 0, z, 0.18, 0.1, 0.74, LEGNO, 0, 0.03); }
      c.blocco(x, 0.44, z - 0.14, 0.62, 0.28, 0.28, LEGNO, 0, 0.1); for (let k = -0.24; k < 0.28; k += 0.08) c.blocco(x + k, 0.42, z - 0.14, 0.05, 0.33, 0.33, FERRO, 0, 0.12);
      c.blocco(x + 0.45, 0.54, z - 0.14, 0.14, 0.07, 0.07, FERRO, 0, 0.01); c.blocco(x + 0.5, 0.3, z - 0.14, 0.05, 0.32, 0.07, FERRO, 0, 0.01); c.blocco(x + 0.44, 0.3, z + 0.02, 0.07, 0.08, 0.28, LEGNO, 0, 0.03);
    },
    botola(c, x, z) { c.blocco(x, 0, z, 0.86, 0.035, 0.86, FERRO, 0, 0.01); for (const k of [-0.27, 0, 0.27]) c.blocco(x + k, 0.03, z, 0.24, 0.025, 0.74, LEGNO, 0, 0.01); c.blocco(x + 0.27, 0.055, z + 0.2, 0.12, 0.03, 0.05, FERRO, 0, 0.01); }
  };

  /* quando ci sono i modelli veri (js/arredi-stanze.js) di queste forme restano solo le parti che i modelli non hanno: persone, tela, pietra */
  const RESTI = {
    sedia(c, x, z) { c.blocco(x, 0.4, z + 0.02, 0.26, 0.34, 0.2, NERO, 0, 0.09); c.blocco(x, 0.71, z, 0.18, 0.2, 0.18, OSSO, 0, 0.07); c.blocco(x, 0.86, z - 0.03, 0.2, 0.07, 0.17, CARTA, 0, 0.03); c.blocco(x, 0.36, z + 0.14, 0.26, 0.12, 0.24, NERO, 0, 0.05); c.blocco(x, 0.02, z + 0.24, 0.24, 0.36, 0.1, NERO, 0, 0.04); },
    copista(c, x, z) { c.blocco(x, 0.16, z - 0.2, 0.42, 0.4, 0.3, CUOIO, 0, 0.12); c.blocco(x, 0.55, z - 0.14, 0.22, 0.23, 0.22, OSSO, 0, 0.09); c.blocco(x, 0.71, z - 0.18, 0.25, 0.1, 0.22, NERO, 0, 0.05); },
    grata(c, x, z, r, l) { const w = l * 0.98; c.blocco(x, 0.004, z, w, 0.012, 0.8, NERO, 0, 0); for (const k of [-w / 2 + 0.07, w / 2 - 0.07]) c.blocco(x + k, 0, z, 0.16, 0.5, 0.98, PIETRA2); c.blocco(x, 0.5, z - 0.38, w, 0.16, 0.2, PIETRA); },
    scrivania(c, x, z) { borsa(c, x - 0.24, 0.32, z + 0.08); }, monete(c, x, z, r) { mucchio(c, x, 0.31, z, r); },
    vasca: FORME.vasca, lavandaia: FORME.lavandaia
  };
  const VERI = () => { const V = typeof module !== 'undefined' ? null : root.SQ_ARREDI_STANZE; return V && V.pronti() ? V : null; };

  const camera = (stanze, x, y) => (stanze[y] || [])[x];
  const eStanza = (k) => /[a-z]/.test(k || '');
  /* firma: quando cambia, la mappa va ridisegnata (una porta aperta, una stanza scoperta) */
  const firma = (l) => (l ? l.scoperte.join('') + '|' + l.porte.map((p) => (p.aperta ? 1 : p.vista ? 2 : 0)).join('') + '|' + (l.coperte || []).join() + '|' + (l.buie || []).join('') + '|' + (l.tolte || []).join('') + '|' + (l.fuochi || []).concat(l.gonfi || []).map((f) => f.x + ',' + f.y).join(' ') + '|' + (l.sommerse || []).join('') : '');
  const nota = (l, stanze, x, y) => {
    const k = camera(stanze, x, y);
    if (eStanza(k)) return l.scoperte.includes(k);
    for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (eStanza(camera(stanze, i, j)) && l.scoperte.includes(camera(stanze, i, j))) return true;
    return false;
  };

  /* la mappa come la deve vedere chi mette casse e lampioni: 3 = qui non mettere niente */
  function perArredi(mappa, l) {
    const L = LUOGHI()[mappa.id.replace(/^luogo-/, '')], tolte = new Set();
    for (const p of COSE(L)) for (const q of p.celle || [p]) tolte.add(q.x + ',' + q.y);
    const libera = (x, y) => eStanza(camera(mappa.stanze, x, y)) && l.scoperte.includes(camera(mappa.stanze, x, y)) && !tolte.has(x + ',' + y);
    return { ...mappa, celle: mappa.celle.map((r, y) => r.map((v, x) => (libera(x, y) && !(v === 1 && VERI()) ? v : 3))), luci: (L.luci || []).filter((q) => libera(q.x, q.y)) };
  }

  /* di che cosa è fatto il muro in una casella: un braccio verso ogni vicino che è muro o porta. Misure dal centro della casella */
  const eMuro = (k) => k === '#' || /\d/.test(k || '');
  function pezziMuro(stanze, x, y) {
    const v = (a, b) => (camera(stanze, x + a, y + b) === undefined ? true : eMuro(camera(stanze, x + a, y + b))), o = v(-1, 0), e = v(1, 0), n = v(0, -1), s = v(0, 1), m = SPESSO / 2, out = [];
    const da = o ? -0.5 : -m, a = e ? 0.5 : m, su = n ? -0.5 : -m, giu = s ? 0.5 : m;
    if (o || e || !(n || s)) out.push({ x: (da + a) / 2, z: 0, l: a - da, p: SPESSO });
    if (n || s) { if (o || e) { if (n) out.push({ x: 0, z: (-0.5 - m) / 2, l: SPESSO, p: 0.5 - m }); if (s) out.push({ x: 0, z: (0.5 + m) / 2, l: SPESSO, p: 0.5 - m }); } else out.push({ x: 0, z: (su + giu) / 2, l: SPESSO, p: giu - su }); }
    return out;
  }

  /* una lanterna per stanza, appesa al muro di fondo e lontana dalle cose. Luce vera solo alle ultime scoperte: di più il telefono non regge */
  const LUMI = (typeof module === 'undefined' && root.SQ_LUCE4 && root.SQ_LUCE4.LAMPADE) || 4;
  function lanterna(mappa, L, k) {
    const { cols, rows, stanze, celle } = mappa, qui = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (camera(stanze, x, y) === k) qui.push({ x, y });
    const alta = Math.min(...qui.map((q) => q.y)), mx = qui.reduce((t, q) => t + q.x, 0) / qui.length;
    const cose = new Set(COSE(L).filter((p) => p !== L.botola).flatMap((p) => p.celle || [p]).map((q) => q.x + ',' + q.y));
    return qui.filter((q) => q.y === alta && !celle[q.y][q.x] && !cose.has(q.x + ',' + q.y) && !/\d/.test(camera(stanze, q.x, q.y - 1) || '')).sort((a, b) => Math.abs(a.x - mx) - Math.abs(b.x - mx))[0] || null;
  }
  /* la parte di mappa da inquadrare: le stanze scoperte coi loro muri. Cresce man mano che si aprono le porte */
  function quadro(mappa, l) {
    let a = 99, b = 99, c = 0, d = 0;
    for (let y = 0; y < mappa.rows; y++) for (let x = 0; x < mappa.cols; x++) if (nota(l, mappa.stanze, x, y)) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + 1); d = Math.max(d, y + 1); }
    return { cols: Math.max(8, c - a), rows: Math.max(6, d - b + 0.7), x: (a + c - mappa.cols) / 2, z: (b + d - 0.7 - mappa.rows) / 2 }; // un po' di posto in fondo per le teste
  }

  function costruisci(mappa, l, veri = VERI(), ricco = RICCO()) {
    const L = LUOGHI()[mappa.id.replace(/^luogo-/, '')], c = cantiere(), r = dado(mappa.id), { cols, rows, stanze } = mappa;
    const X = (x) => x - (cols - 1) / 2, Z = (y) => y - (rows - 1) / 2;
    // muri: un corpo per casella e le pietre di testa, una diversa dall'altra
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const sale = [r(), r(), r(), r(), r()];
      if (camera(stanze, x, y) !== '#' || !nota(l, stanze, x, y)) continue;
      if (EST().confine(c, TINTA, mappa, x, y, dado(mappa.id + 'aperto' + x + ',' + y), ricco)) continue;
      const M = MURA(), rm = dado(mappa.id + 'muro' + x + ',' + y), eM = (a, b) => { const k = camera(stanze, x + a, y + b); return k === undefined || eMuro(k); }, ow = eM(-1, 0) || eM(1, 0), ns = eM(0, -1) || eM(0, 1);
      for (const q of pezziMuro(stanze, x, y)) M.pezzo(c, TINTA, { x: X(x) + q.x, z: Z(y) + q.z, l: q.l, p: q.p }, ALTO + sale[0] * 0.05, rm, x + y, ricco, { s: !eM(0, 1) || q.p < SPESSO + 0.01 && q.z <= 0 && q.l > SPESSO, o: !eM(-1, 0), e: !eM(1, 0) });
      if (ow && ns && x > 0 && x < cols - 1 && y > 0 && y < rows - 1) M.pilastro(c, TINTA, X(x), Z(y), ALTO + 0.3, rm);
    }
    // il muro attorno: basso dalla parte di chi guarda
    const giro = (x, y, verso, h) => {
      const rm = dado(mappa.id + verso + x + ',' + y); r(); r();
      if (nota(l, stanze, x, y) && !EST().cinta(c, TINTA, mappa, l, x, y, verso, rm, ricco)) MURA().esterno(c, TINTA, X(x), Z(y), verso, h, rm, verso === 'n' || verso === 's' ? x : y, FUORI, ricco, verso === 'n' ? 0 : (PARETE - 0.5) / Math.max(1, rows - 1));
    };
    const fianco = (y) => PARETE - (PARETE - 0.5) * (y / Math.max(1, rows - 1)); // i fianchi scendono verso chi guarda, come in uno spaccato
    for (let x = 0; x < cols; x++) { giro(x, 0, 'n', PARETE); giro(x, rows - 1, 's', 0.16); }
    for (let y = 0; y < rows; y++) { giro(0, y, 'o', fianco(y)); giro(cols - 1, y, 'e', fianco(y)); }
    // porte: chiusa sbarra il vano, aperta sta contro lo stipite
    for (const p of l.porte) {
      if (!p.vista) continue;
      const x = X(p.x), z = Z(p.y), gira = p.coricata ? 0 : Math.PI / 2;
      const su = (a, b) => (p.coricata ? [x + a, z + b] : [x + b, z + a]);
      for (const k of [-0.45, 0.45]) { const [a, b] = su(k, 0); c.blocco(a, 0, b, 0.12, ALTO + 0.1, 0.5, LEGNO2, gira); }
      if (p.aperta) { const [a, b] = su(-0.36, 0.42); c.blocco(a, 0, b, 0.07, ALTO, 0.8, LEGNO, gira); continue; }
      for (const k of [-0.27, 0, 0.27]) { const [a, b] = su(k, 0); c.blocco(a, 0, b, 0.26, ALTO, 0.14, LEGNO, gira, 0.02); }
      for (const h of [0.12, 0.42]) { const [a, b] = su(0, 0); c.blocco(a, h, b, 0.8, 0.07, 0.19, FERRO, gira, 0.01); }
      if (p.serrata) { for (const lato of [-0.13, 0.13]) { const [m, q] = su(0, lato); c.blocco(m, 0.24, q, 0.4, 0.36, 0.08, FERRO, gira, 0.03); const [w, y] = su(0, lato * 1.4); c.blocco(w, 0.36, y, 0.16, 0.12, 0.08, CARTA, gira, 0.03); } }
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
    /* sotto il tappeto dipinto c'è un feltro vero: senza, si vedrebbero le pietre della foto del pavimento */
    for (const k of l.scoperte) if ((SUOLI[(L.stanze[k] || {}).suolo] || {}).stuoia) {
      const t = tappeto(mappa, k);
      c.blocco(t.x, 0, t.z, t.w, 0.007, t.h, FELTRO, 0, 0);
    }
    /* i ganci agli angoli dei piatti (l'ottone è dipinto a terra, in dipingiSuoli) */
    for (const q of piatti(L)) if (nota(l, stanze, q.x, q.y)) for (const i of [0.07, q.w - 0.07]) for (const j of [0.09, q.h - 0.09]) {
      const x = X(q.x) - 0.5 + i, z = Z(q.y) - 0.5 + j;
      c.blocco(x, 0, z, 0.16, 0.1, 0.16, FERRO, 0, 0.03); c.blocco(x, 0.08, z, 0.06, 0.34, 0.06, FERRO, 0.4, 0.02); c.blocco(x, 0.38, z, 0.13, 0.07, 0.13, FERRO, 0, 0.03);
    }
    for (const p of FERME(L)) { c.spento = (l.buie || []).includes(camera(stanze, p.x, p.y)); metti(p, p.forma || p.id); }
    for (const p of L.paure || []) metti(p, (l.coperte || []).includes(p.id) ? 'coperto' : p.forma);
    if (L.botola) metti(L.botola, 'botola');
    vestiMuri(c, mappa, L, l);
    for (const k of l.scoperte.filter((z) => !(l.tolte || []).includes(z)).slice(-LUMI)) {
      const q = lanterna(mappa, L, k);
      if (!q) continue;
      const x = X(q.x), z = Z(q.y) - 0.5 - (q.y ? (1 - SPESSO) / 2 : 0);
      if (q.y ? EST().bordo(mappa, q.x, q.y - 1) : EST().fuori(mappa, l, q.x, 0)) c.ramo([x, 0, z + 0.06], [x, 0.56, z + 0.06], 0.045, 0.035, LEGNO2);
      c.blocco(x, 0.3, z + 0.05, 0.1, 0.24, 0.08, FERRO, 0, 0.01); c.blocco(x, 0.5, z + 0.14, 0.05, 0.05, 0.22, FERRO, 0, 0.01);
      c.blocco(x, 0.5, z + 0.2, 0.2, 0.05, 0.2, FERRO, 0, 0.02);
      c.acceso = (l.buie || []).includes(k) ? 0 : 255; c.blocco(x, 0.55, z + 0.2, 0.13, 0.17, 0.13, CARTA, 0, 0.03); c.acceso = 0;
      c.blocco(x, 0.72, z + 0.2, 0.19, 0.05, 0.19, FERRO, 0, 0.03);
    }
    return c;
  }
  /* le pareti delle stanze scoperte (js/veste-stanze.js). Mai davanti alla lanterna, a una porta o a una cosa da toccare */
  const TINTA = { PIETRA, PIETRA2, LEGNO, LEGNO2, FERRO, TELA, CARTA, ACQUA, CUOIO, NERO, OSSO, STOFFA, FELTRO, FOGLIA, CIMA, BUCCIA, BRONZO };
  function vestiMuri(c, mappa, L, l) {
    const V = typeof module !== 'undefined' ? require('./veste-stanze.js') : root.SQ_VESTE_STANZE, { stanze, celle, cols, rows } = mappa, rientro = (1 - SPESSO) / 2;
    if (!V) return;
    const cose = new Set(COSE(L).flatMap((p) => p.celle || [p]).map((q) => q.x + ',' + q.y));
    for (const k of l.scoperte) {
      const S = V.VESTI[(L.stanze[k] || {}).suolo], lume = S && lanterna(mappa, L, k), r = dado(mappa.id + 'muri' + k), luce = !(l.buie || []).includes(k);
      let n = Math.floor(r() * 4);
      c.acceso = luce ? 11 : 0; // un filo di luce sua: la parete di fondo è la più lontana dalle lanterne
      if (S) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        if (camera(stanze, x, y) !== k || celle[y][x] || cose.has(x + ',' + y)) continue;
        const X = x - (cols - 1) / 2, su = camera(stanze, x, y - 1), Zm = y - (rows - 1) / 2 - 0.5 - (y ? rientro : 0);
        if ((y === 0 ? !EST().fuori(mappa, l, x, 0) : su === '#' && !EST().bordo(mappa, x, y - 1)) && !(lume && lume.x === x && lume.y === y)) {
          V.PEZZI[S.muro[n++ % S.muro.length]](c, TINTA, { x: X, z: Zm, h: y ? ALTO : PARETE - 0.1, r, luce });
          if (r() < 0.4) V.PIEDI[S.terra](c, TINTA, X, Zm + 0.1, r);
        }
        // i fianchi: lo stesso pezzo girato, uno sì e uno no
        for (const g of [-1, 1]) if ((x + g < 0 || x + g >= cols ? !EST().fuori(mappa, l, x, y) : camera(stanze, x + g, y) === '#' && !EST().bordo(mappa, x + g, y)) && ((x + y) % 2 || S.fianco === 'pannelli')) {
          const fuori = x + g < 0 || x + g >= cols, xm = X + g * (0.5 + (fuori ? 0 : rientro)), da = c.pos.length;
          V.PEZZI[S.fianco](c, TINTA, { x: 0, z: 0, h: ALTO, r, luce });
          for (let i = da; i < c.pos.length; i += 3) { // da «davanti al muro di fondo» a «davanti al fianco»
            const a = c.pos[i], b = c.pos[i + 2], m = c.nor[i], q = c.nor[i + 2];
            c.pos[i] = xm - g * b; c.pos[i + 2] = y - (rows - 1) / 2 + g * a; c.nor[i] = -g * q; c.nor[i + 2] = g * m;
          }
        }
      }
    }
    c.acceso = 0;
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
    const E = EST(), ap = E.aperto(mappa), A = ap ? E.ANELLO : 0, fx = ap ? A : f;
    piano(-mx - M, -mz - M, mx + M, -mz - fx, basso); piano(-mx - M, mz + fx, mx + M, mz + M, basso);
    piano(-mx - M, -mz - fx, -mx - fx, mz + fx, basso); piano(mx + fx, -mz - fx, mx + M, mz + fx, basso);
    const tinte = new Array(pos.length / 3).fill(1);
    if (ap) { // all'aperto il nero si dirada: dove il mondo si vede, sfuma in lontananza
      const V = E.velo(mappa, l), bordo = (i, j) => { const x = i - A, y = j - A; return [x === 0 && y >= 0 && y <= rows && V.a[j * V.w + i] >= 1 ? -mx - f : x === cols && y >= 0 && y <= rows && V.a[j * V.w + i] >= 1 ? mx + f : x - mx, y === 0 && x >= 0 && x <= cols && V.a[j * V.w + i] >= 1 ? -mz - f : y === rows && x >= 0 && x <= cols && V.a[j * V.w + i] >= 1 ? mz + f : y - mz]; };
      for (let j = 0; j < V.h - 1; j++) for (let i = 0; i < V.w - 1; i++) {
        if (i >= A && i < A + cols && j >= A && j < A + rows) continue;
        const v = pos.length / 3; for (const [p, q] of [[0, 1], [1, 1], [1, 0], [0, 0]]) { const [x, z] = bordo(i + p, j + q); pos.push(x, 0.045, z); tinte.push(V.a[(j + q) * V.w + i + p]); }
        ind.push(v, v + 1, v + 2, v, v + 2, v + 3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(tinte.flatMap((a) => [1, 1, 1, a]), 4));
    g.setIndex(ind);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x050506, vertexColors: true, transparent: ap, depthWrite: !ap }));
    m.frustumCulled = false;
    m.renderOrder = -1;
    return m;
  }

  /* ---- I pavimenti: una tela sola per tutto il luogo, stesa sopra la pietra. Grigio medio = lascia com'è, più chiaro schiarisce, più scuro scurisce,
     così luce, ombre e buio restano quelli della scena. Una stanza ha «suolo» in js/content/esplora_v2.js ---- */
  const SUOLI = {
    /* pietre di strada bagnate: file sfalsate, una diversa dall'altra, e qualche pozza che prende la luce */
    selciato: { base: '#7f8794', segna(g, r, w, h, u) {
      const a = u / 4.5; for (let y = 0, i = 0; y < h; y += a, i++) for (let x = -(i % 2) * a * 0.6; x < w;) { const b = a * (0.9 + r() * 0.7); g.fillStyle = r() < 0.55 ? `rgba(14,18,28,${0.08 + r() * 0.36})` : `rgba(214,226,246,${r() * 0.26})`; g.fillRect(x, y, b, a); g.strokeStyle = 'rgba(8,10,16,.8)'; g.lineWidth = u * 0.03; g.strokeRect(x, y, b, a); x += b; }
      for (let k = 0; k < (w * h) / (u * u) / 5; k++) { g.fillStyle = 'rgba(190,206,232,.16)'; macchia(g, r() * w, r() * h, u * (0.2 + r() * 0.5)); } } },
    paglia: { base: '#8391a6', segna(g, r, w, h, u) { for (let k = 0; k < (w * h) / (u * u) * 26; k++) { const x = r() * w, y = r() * h, a = r() * 6.3, d = u * (0.1 + r() * 0.2), v = Math.pow(Math.abs(x / w - 0.5) + Math.abs(y / h - 0.5), 1.4); if (r() > v) continue; riga(g, x, y, x + Math.cos(a) * d, y + Math.sin(a) * d, `rgba(255,214,120,${0.5 + r() * 0.5})`, u * 0.035); } } },
    /* la piazzetta: lastroni larghi, consumati al centro dal passaggio */
    lastre: { base: '#9a968a', segna(g, r, w, h, u) { for (let y = 0; y < h; y += u) for (let x = 0; x < w; x += u * 1.5) { g.fillStyle = r() < 0.5 ? `rgba(26,22,16,${0.05 + r() * 0.3})` : `rgba(255,244,214,${r() * 0.2})`; g.fillRect(x, y, u * 1.5, u); g.strokeStyle = 'rgba(12,10,8,.8)'; g.lineWidth = u * 0.045; g.strokeRect(x, y, u * 1.5, u); if (r() < 0.3) riga(g, x + r() * u, y, x + r() * u * 1.4, y + u, 'rgba(14,10,8,.6)', u * 0.025); } g.fillStyle = 'rgba(255,240,206,.12)'; macchia(g, w / 2, h / 2, w * 0.36); } },
    /* calce lavata e rilavata: chiara, a chiazze, con quello che non è venuto via */
    calce: { base: '#b9b2a4', segna(g, r, w, h, u) { for (let k = 0; k < (w * h) / (u * u) * 7; k++) { g.fillStyle = r() < 0.5 ? `rgba(60,48,40,${r() * 0.26})` : `rgba(255,250,236,${r() * 0.3})`; macchia(g, r() * w, r() * h, u * (0.2 + r() * 0.5)); } for (let k = 0; k < w / u * 1.6; k++) { g.fillStyle = `rgba(122,16,14,${0.16 + r() * 0.3})`; macchia(g, r() * w, h / 2 + (r() - 0.5) * u * 0.9, u * (0.08 + r() * 0.3)); } for (let y = u; y < h; y += u) riga(g, 0, y, w, y, 'rgba(40,30,26,.5)', u * 0.03); } },
    mattoni: { base: '#b0705a', segna(g, r, w, h, u) {
      const a = u / 4, b = u / 2;
      for (let y = 0, i = 0; y < h; y += a, i++) for (let x = -(i % 2) * b / 2; x < w; x += b) { g.fillStyle = r() < 0.5 ? `rgba(40,14,8,${r() * 0.35})` : `rgba(255,190,150,${r() * 0.2})`; g.fillRect(x, y, b, a); g.strokeStyle = 'rgba(20,10,8,.75)'; g.lineWidth = u * 0.03; g.strokeRect(x, y, b, a); }
      // lo scolo in mezzo: è lì che gocciolano i ganci
      g.fillStyle = 'rgba(14,10,10,.8)'; g.fillRect(0, h / 2 - u * 0.09, w, u * 0.18); g.fillStyle = 'rgba(150,20,16,.4)'; for (let k = 0; k < w / u * 3; k++) { const q = u * (0.06 + r() * 0.2); macchia(g, r() * w, h / 2 + (r() - 0.5) * u * 0.7, q); } } },
    terra: { base: '#94805c', segna(g, r, w, h, u) { for (let k = 0; k < (w * h) / (u * u) * 40; k++) { g.fillStyle = r() < 0.55 ? `rgba(40,26,10,${r() * 0.35})` : `rgba(255,226,160,${r() * 0.28})`; macchia(g, r() * w, r() * h, u * (0.03 + r() * 0.13)); } for (const k of [0.3, 0.38]) riga(g, 0, h * (k + 0.3), w, h * k, 'rgba(30,18,8,.55)', u * 0.06); } },
    tappeto: { base: '#8a5a38', segna(g, r, w, h, u) {
      for (let y = 0; y < h; y += u / 4) { g.fillStyle = `rgba(${r() < 0.5 ? '30,12,4' : '255,196,130'},${r() * 0.24})`; g.fillRect(0, y, w, u / 4); riga(g, 0, y, w, y, 'rgba(18,8,4,.8)', u * 0.025); for (let x = r() * u * 2; x < w; x += u * (1.4 + r())) riga(g, x, y, x, y + u / 4, 'rgba(18,8,4,.8)', u * 0.025); }
      const m = u * 1.12; g.fillStyle = '#5c1f28'; g.fillRect(m, m * 1.35, w - m * 2, h - m * 2.4); for (const [k, c] of [[0.1, '#a98447'], [0.2, '#5a0c18']]) { g.strokeStyle = c; g.lineWidth = u * 0.05; g.strokeRect(m + u * k, m * 1.35 + u * k, w - m * 2 - u * k * 2, h - m * 2.4 - u * k * 2); } }, stuoia: true },
    /* assi di taverna: larghe, scure, lisciate dai passi */
    legno: { base: '#8a6a48', segna(g, r, w, h, u) { const a = u / 3; for (let y = 0; y < h; y += a) { g.fillStyle = `rgba(${r() < 0.6 ? '34,18,8' : '255,206,146'},${r() * 0.26})`; g.fillRect(0, y, w, a); riga(g, 0, y, w, y, 'rgba(16,8,4,.85)', u * 0.03); for (let x = r() * u * 3; x < w; x += u * (1.8 + r() * 1.6)) riga(g, x, y, x, y + a, 'rgba(16,8,4,.85)', u * 0.03); } for (let k = 0; k < (w * h) / (u * u) / 3; k++) { g.fillStyle = `rgba(30,12,6,${0.1 + r() * 0.2})`; macchia(g, r() * w, r() * h, u * (0.12 + r() * 0.3)); } } },
    piastrelle: { base: '#8fc0ac', segna(g, r, w, h, u) { const a = u / 3; for (let y = 0; y < h; y += a) for (let x = 0; x < w; x += a) { g.fillStyle = (Math.round(x / a) + Math.round(y / a)) % 2 ? 'rgba(20,60,58,.5)' : `rgba(240,255,246,${0.1 + r() * 0.3})`; g.fillRect(x, y, a, a); g.strokeStyle = 'rgba(10,30,30,.6)'; g.lineWidth = u * 0.02; g.strokeRect(x, y, a, a); } for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(16,58,72,.45)'; macchia(g, r() * w, r() * h, u * (0.3 + r() * 0.5)); } } },
    /* roccia scura con le vene accese: il calore sta sotto, e si vede dalle crepe */
    brace: { base: '#5b5452', segna(g, r, w, h, u) {
      for (let k = 0; k < (w * h) / (u * u) * 7; k++) { g.fillStyle = r() < 0.6 ? `rgba(8,6,8,${0.12 + r() * 0.4})` : `rgba(210,180,160,${r() * 0.16})`; macchia(g, r() * w, r() * h, u * (0.12 + r() * 0.4)); }
      for (let k = 0; k < (w + h) / u * 0.9; k++) { let x = r() * w, y = r() * h, q = r() * 6.3; for (let i = 0; i < 9; i++) { q += (r() - 0.5) * 1.3; const X = x + Math.cos(q) * u * 0.3, Y = y + Math.sin(q) * u * 0.3; riga(g, x, y, X, Y, 'rgba(255,70,20,.16)', u * 0.2); riga(g, x, y, X, Y, 'rgba(255,96,30,.6)', u * 0.06); riga(g, x, y, X, Y, 'rgba(255,214,130,.85)', u * 0.018); x = X; y = Y; } } } },
    assi: { base: '#3a4440', segna(g, r, w, h, u) { // tavole sopra l'acqua: tra una e l'altra si vede il nero
      g.fillStyle = '#060b0e'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < (w * h) / (u * u) * 2; k++) { g.strokeStyle = `rgba(120,170,176,${0.1 + r() * 0.25})`; g.lineWidth = u * 0.02; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.quadraticCurveTo(x + u * 0.15, y - u * 0.05, x + u * 0.34, y); g.stroke(); }
      const a = u / 3; for (let y = 0; y < h; y += a) for (let x = -r() * u * 2; x < w; ) { const l = u * (1.6 + r() * 1.5), s = r() * 0.07 * u; g.fillStyle = ['#8f7f68', '#7b6d5b', '#a08c70', '#6c6255'][Math.floor(r() * 4)]; g.fillRect(x + u * 0.03, y + s, l - u * 0.06, a * 0.82); for (let k = 0; k < 4; k++) riga(g, x + r() * l, y + s + r() * a * 0.8, x + r() * l, y + s + r() * a * 0.8, 'rgba(24,16,10,.4)', u * 0.018); g.fillStyle = 'rgba(12,8,6,.8)'; g.fillRect(x + u * 0.08, y + s + a * 0.34, u * 0.035, u * 0.035); g.fillRect(x + l - u * 0.12, y + s + a * 0.34, u * 0.035, u * 0.035); x += l; }
    } },
    melma: { base: '#4c6250', segna(g, r, w, h, u) { for (let k = 0; k < (w * h) / (u * u) * 9; k++) { g.fillStyle = r() < 0.6 ? `rgba(6,12,8,${0.2 + r() * 0.5})` : `rgba(150,190,96,${r() * 0.34})`; macchia(g, r() * w, r() * h, u * (0.1 + r() * 0.42)); } for (let k = 0; k < 9; k++) { let x = r() * w, y = 0; for (let i = 0; i < 9; i++) { const X = x + (r() - 0.5) * u * 0.4, Y = y + h / 9 * (0.6 + r() * 0.8); riga(g, x, y, X, Y, 'rgba(120,10,10,.55)', u * (0.05 + r() * 0.05)); x = X; y = Y; } } } }
  };
  function riga(g, x, y, X, Y, c, s) { g.strokeStyle = c; g.lineWidth = s; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); }
  function macchia(g, x, y, q) { g.beginPath(); g.ellipse(x, y, q, q * 0.7, x, 0, 6.3); g.fill(); }
  /* da dove a dove va ogni stanza scoperta */
  function misure(mappa, k) {
    let a = 99, b = 99, c = 0, d = 0;
    for (let y = 0; y < mappa.rows; y++) for (let x = 0; x < mappa.cols; x++) if (camera(mappa.stanze, x, y) === k) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + 1); d = Math.max(d, y + 1); }
    return { x: a, y: b, l: c - a, h: d - b };
  }
  /* di chi è un quarto di casella di muro o di porta: della stanza che ha accanto. '' = di una stanza che non avete ancora visto */
  function padrone(stanze, l, x, y, sx, sy) {
    const letti = [camera(stanze, x + sx, y), camera(stanze, x, y + sy), camera(stanze, x + sx, y + sy)].filter(eStanza);
    return letti.find((k) => l.scoperte.includes(k)) && !(letti[0] && !l.scoperte.includes(letti[0])) ? letti.find((k) => l.scoperte.includes(k)) : letti.length ? '' : null;
  }
  /* i piatti di una bilancia, larghi quanto le caselle che pesano */
  const piatti = (L) => (L.passi || []).flatMap((p) => p.piatti || []).map((q) => { const xs = q.celle.map((k) => k.x), ys = q.celle.map((k) => k.y), x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) - x + 1, h: Math.max(...ys) - y + 1 }; });
  function dipingiPiatto(g, q, u) {
    const m = u * 0.05, w = q.w * u - 2 * m, h = q.h * u - 2 * m, r = dado('piatto' + q.x), cx = w / 2, cy = h / 2;
    g.save(); g.translate(q.x * u + m, q.y * u + m); g.beginPath(); g.rect(0, 0, w, h); g.clip();
    const s = g.createLinearGradient(0, 0, w, h); for (const [k, c] of [[0, '#8a5f1c'], [0.3, '#e0ab49'], [0.5, '#b57f2b'], [0.72, '#f0c063'], [1, '#7d5417']]) s.addColorStop(k, c);
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 16; k++) { g.fillStyle = `rgba(28,64,48,${0.08 + r() * 0.2})`; macchia(g, r() * w, r() * h, u * (0.05 + r() * 0.22)); } // verderame
    for (let k = 0; k < 40; k++) { const x = r() * w, y = r() * h; riga(g, x, y, x + (r() - 0.5) * u * 0.7, y + (r() - 0.5) * u * 0.3, `rgba(${r() < 0.5 ? '50,30,6' : '255,232,170'},.28)`, u * 0.012); }
    g.strokeStyle = 'rgba(52,30,6,.75)'; for (const k of [0.92, 0.84, 0.3]) { g.lineWidth = u * 0.035; g.beginPath(); g.ellipse(cx, cy, cx * k, cy * k, 0, 0, 6.3); g.stroke(); }
    for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, c = Math.cos(a), d = Math.sin(a); riga(g, cx + c * cx * 0.84, cy + d * cy * 0.84, cx + c * cx * 0.74, cy + d * cy * 0.74, 'rgba(52,30,6,.7)', u * 0.03); }
    g.lineWidth = u * 0.14; g.strokeStyle = 'rgba(44,25,5,.85)'; g.strokeRect(0, 0, w, h); g.restore();
  }
  function dipingiSuoli(g, mappa, l, u) {
    const L = LUOGHI()[mappa.id.replace(/^luogo-/, '')], { stanze, cols, rows } = mappa, muri = [];
    g.fillStyle = '#000'; g.fillRect(0, 0, cols * u, rows * u);
    g.fillStyle = '#1d1d22'; g.fillRect(0, rows * u, cols * u, u); // ultima riga: la cima dei muri, scura, così si staccano le stanze
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (camera(stanze, x, y) === '#' && nota(l, stanze, x, y)) for (const q of pezziMuro(stanze, x, y)) muri.push([(x + 0.5 + q.x - q.l / 2) * u, (y + 0.5 + q.z - q.p / 2) * u, q.l * u, q.p * u]);
    for (const k of l.scoperte) {
      const S = SUOLI[(L.stanze[k] || {}).suolo] || SUOLI.paglia, m = misure(mappa, k), X = m.x - 0.5, Y = m.y - 0.5, w = (m.l + 1) * u, h = (m.h + 1) * u;
      g.save(); g.translate(X * u, Y * u); g.beginPath();
      for (let y = m.y - 1; y <= m.y + m.h; y++) for (let x = m.x - 1; x <= m.x + m.l; x++) {
        const c = camera(stanze, x, y);
        if (c === k) g.rect((x - X) * u, (y - Y) * u, u, u);
        else if (eMuro(c)) for (const sx of [-1, 1]) for (const sy of [-1, 1]) if (padrone(stanze, l, x, y, sx, sy) === k) g.rect((x - X + (sx > 0 ? 0.5 : 0)) * u, (y - Y + (sy > 0 ? 0.5 : 0)) * u, u / 2, u / 2);
      }
      g.clip(); g.fillStyle = S.base; g.fillRect(0, 0, w, h); S.segna(g, dado(mappa.id + k), w, h, u);
      // ombra ai piedi dei muri: quelli interni e quello che gira attorno al luogo
      g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = u * 0.36; g.fillStyle = '#000';
      for (const q of muri) g.fillRect(q[0] - X * u, q[1] - Y * u, q[2], q[3]);
      if (!EST().di(mappa)[k]) for (const q of [[-u, -u, (cols + 2) * u, u], [-u, rows * u, (cols + 2) * u, u], [-u, 0, u, rows * u], [cols * u, 0, u, rows * u]]) g.fillRect(q[0] - X * u, q[1] - Y * u, q[2], q[3]);
      g.shadowBlur = 0; g.shadowColor = 'transparent';
      if ((l.buie || []).includes(k)) { g.fillStyle = 'rgba(6,8,16,.74)'; g.fillRect(0, 0, w, h); }
      else if (L.corno) for (const q of (L.arredi || []).filter((o) => o.forma === 'lampione' && camera(stanze, o.x, o.y) === k)) { // fin dove una lampada tiene lontano il richiamo
        const cx = (q.x + 0.5 - X) * u, cy = (q.y + 0.5 - Y) * u, a = g.createRadialGradient(cx, cy, u * 0.2, cx, cy, u * 1.9);
        a.addColorStop(0, 'rgba(255,214,130,.85)'); a.addColorStop(0.7, 'rgba(255,186,90,.5)'); a.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = a; g.fillRect(cx - u * 1.5, cy - u * 1.5, u * 3, u * 3);
        g.strokeStyle = 'rgba(255,226,160,.95)'; g.lineWidth = u * 0.07; g.setLineDash([u * 0.16, u * 0.12]); g.strokeRect(cx - u * 1.46, cy - u * 1.46, u * 2.92, u * 2.92); g.setLineDash([]);
      }
      g.restore();
    }
    for (const q of piatti(L)) if (nota(l, stanze, q.x, q.y)) dipingiPiatto(g, q, u);
    // le soglie: una lastra consumata che tiene insieme i due pavimenti. Da chiusa si vede solo la metà vostra
    for (const p of l.porte) if (p.vista) {
      g.save(); g.translate((p.x + 0.5) * u, (p.y + 0.5) * u); if (!p.coricata) g.rotate(Math.PI / 2);
      g.fillStyle = p.aperta ? '#a39a88' : '#4c4842'; g.fillRect(-u * 0.4, -u * 0.24, u * 0.8, u * 0.48);
      g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = u * 0.03; g.strokeRect(-u * 0.4, -u * 0.24, u * 0.8, u * 0.48); riga(g, -u * 0.12, -u * 0.24, -u * 0.05, u * 0.24, 'rgba(0,0,0,.5)', u * 0.025);
      g.fillStyle = 'rgba(255,250,235,.22)'; macchia(g, 0, 0, u * 0.2); g.restore();
    }
  }
  const tappeto = (mappa, k) => { const m = misure(mappa, k); return { w: m.l - 1.24, h: m.h - 1.688, x: m.x + m.l / 2 - mappa.cols / 2, z: m.y + m.h / 2 - mappa.rows / 2 + 0.156 }; };
  function suoli(THREE, mappa, l, u) {
    const { cols, rows, stanze } = mappa, c = root.document.createElement('canvas'), pos = [], uv = [], ind = [], righe = rows + 1;
    c.width = cols * u; c.height = righe * u;
    dipingiSuoli(c.getContext('2d'), mappa, l, u);
    const piano = (x, y, w, p, h, cima) => { const v = pos.length / 3; for (const [a, b] of [[0, 1], [1, 1], [1, 0], [0, 0]]) { pos.push(x + a * w - cols / 2, h, y + b * p - rows / 2); uv.push(cima ? 0.5 : (x + a * w) / cols, 1 - (cima ? rows + 0.5 : y + b * p) / righe); } ind.push(v, v + 1, v + 2, v, v + 2, v + 3); };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (!nota(l, stanze, x, y)) continue;
      piano(x, y, 1, 1, 0.012);
    }
    const g = new THREE.BufferGeometry(), tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor }));
    m.frustumCulled = false; m.renderOrder = -1.5;
    /* i tappeti si tingono dopo il loro feltro, che è un pezzo della stanza */
    const L = LUOGHI()[mappa.id.replace(/^luogo-/, '')], p2 = [], u2 = [], i2 = [];
    for (const k of l.scoperte) if ((SUOLI[(L.stanze[k] || {}).suolo] || {}).stuoia) {
      const t = tappeto(mappa, k), v = p2.length / 3;
      for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const x = t.x + a * t.w / 2, z = t.z + b * t.h / 2; p2.push(x, 0.022, z); u2.push((x + cols / 2) / cols, 1 - (z + rows / 2) / righe); }
      i2.push(v, v + 1, v + 2, v, v + 2, v + 3);
    }
    if (p2.length) {
      const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute(u2, 2)); h.setIndex(i2);
      const q = new THREE.Mesh(h, m.material); q.frustumCulled = false; q.renderOrder = -0.9; m.add(q); // subito dopo il feltro: più tardi tingerebbe di rosso anche i bordi del movimento
    }
    return m;
  }

  /* ---- I segni: un gettone sopra ogni cosa che si può toccare, e il nome sopra ogni stanza scoperta ---- */
  const GLIFI = {
    roba: 'M9 12h14l3 15H6zM12 12V9a4 4 0 0 1 8 0v3', varco: 'M13 4l-3 9 4 5-3 10M20 4l-3 9 4 5-3 10',
    enigma: 'M6 12h7a3.6 3.6 0 1 1 6 0h7v7a3.6 3.6 0 1 0 0 6v3H6z',
    porta: 'M8 27V6h13v21M4 27h24M17.5 17v2', sbarrata: 'M8 27V6h13v21M4 27h24M5 11l20 5M5 21l20-5', punto: 'M14 5a8.5 8.5 0 1 0 .01 0M20.5 20.5L27 27', persona: 'M5 6h22v15H15l-6 6v-6H5zM11 13.5h.1M16 13.5h.1M21 13.5h.1',
    paura: 'M3 16C9 7 23 7 29 16 23 25 9 25 3 16zM16 12a4 4 0 1 0 .01 0', scelta: 'M16 28V17M16 17L7 7M16 17l9-10M7 14V7h7M25 14V7h-7', meta: 'M16 4v17M9 14l7 8 7-8M6 28h20', botola: 'M16 27V10M9 17l7-8 7 8M6 5h20', lanterna: 'M11 11h10v14H11zM9 25h14M11 11l5-5 5 5M16 6V3M16 21v-5', fuoco: 'M16 4c1 6 8 8 8 15a8 8 0 0 1-16 0c0-4 3-5 4-9 3 2 4 4 4 6 1-3 1-7 0-12z', acqua: 'M16 4c5 7 8 11 8 15a8 8 0 0 1-16 0c0-4 3-8 8-15z'
  };
  const TINTA_SEGNO = { roba: '#f2a6c8', varco: '#b8e07a', enigma: '#c9a2f5', porta: '#f4ecd0', sbarrata: '#f4ecd0', punto: '#f0bd62', scelta: '#f0bd62', persona: '#9fdca0', paura: '#8fc2f2', meta: '#ffffff', botola: '#ff5a50', lanterna: '#ffd27a', fuoco: '#ff8a3c', acqua: '#7fd0e6' };
  /* che segno va su ogni cosa: tipo, posto, forte (in evidenza) */
  function gettoni(l) {
    const mezzo = (q) => ({ x: q.reduce((t, k) => t + k.x, 0) / q.length, y: q.reduce((t, k) => t + k.y, 0) / q.length });
    const out = l.cose.filter((o) => GLIFI[o.tipo]).map((o) => ({ id: o.id, tipo: o.tipo, forte: Boolean(o.segnato), corpo: Boolean(o.corpo), ...mezzo(o.celle) }));
    for (const p of l.paure || []) out.push({ id: 'paura' + p.id, tipo: 'paura', forte: false, x: p.x, y: p.y });
    for (const p of l.porte) if (p.vista && !p.aperta && !p.serrata) out.push({ id: 'porta' + p.id, tipo: p.sbarrata ? 'sbarrata' : 'porta', forte: Boolean(p.segnata), x: p.x, y: p.y });
    if (l.botola && l.botola.acceso) out.push({ id: 'botola', tipo: 'botola', forte: true, x: l.botola.x, y: l.botola.y });
    return out;
  }
  const alzata = { roba: 0.5, varco: 0.9, enigma: 1.08, porta: 1.08, sbarrata: 1.08, punto: 1.05, scelta: 0.8, persona: 1.45, paura: 1.5, meta: 1.05, botola: 0.6 };
  /* la punta sopra chi tocca copre il segno (porta, parola, prova) che sta subito dietro di lui: lì basta l'anello */
  const puntaLibera = (q, l) => !l || !gettoni(l).some((g) => Math.abs(g.x - q.x) <= 0.6 && q.y - g.y >= 0.5 && q.y - g.y <= 2);
  function figurina(THREE, w, h, disegna) {
    const c = root.document.createElement('canvas'); c.width = w; c.height = h; disegna(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c); t.anisotropy = 2;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    return s;
  }
  function gettone(THREE, o) {
    const s = figurina(THREE, 128, 128, (g) => {
      g.translate(64, 64);
      const tinta = TINTA_SEGNO[o.tipo];
      g.beginPath(); g.arc(0, 0, 52, 0, 6.3); g.fillStyle = o.forte ? tinta : 'rgba(10,9,10,.92)'; g.fill(); g.lineWidth = 6; g.strokeStyle = tinta; g.stroke();
      g.strokeStyle = o.forte ? '#120d0a' : tinta; g.lineWidth = 2.9; g.lineCap = g.lineJoin = 'round'; g.scale(2.15, 2.15); g.translate(-16, -16.5); g.stroke(new root.Path2D(GLIFI[o.tipo]));
    });
    const q = o.corpo ? 0.5 : o.forte ? 0.74 : 0.6;
    s.scale.set(q, q, 1); s.renderOrder = 6;
    s.position.y = o.corpo ? 1.92 : alzata[o.tipo] || 1; // sopra la testa di chi ha una figura vera
    return s;
  }
  /* il nome sta sul muro di fondo, nel tratto più lungo senza porte: così non copre nessuno */
  function posaNome(mappa, k) {
    const m = misure(mappa, k); let meglio = { l: 0 }, da = m.x;
    for (let x = m.x; x <= m.x + m.l; x++) if (x === m.x + m.l || /\d/.test(camera(mappa.stanze, x, m.y - 1) || '')) { if (x - da > meglio.l) meglio = { l: x - da, x: da }; da = x + 1; }
    return { x: meglio.x + meglio.l / 2, y: m.y, l: meglio.l };
  }
  /* tetto: quanto in alto può stare un nome sullo schermo (1 = bordo). Sul telefono lì sopra c'è la riga dell'obiettivo: il nome scende lungo la sua stanza, e se non c'è posto non si vede.
     ingombri: chi e che cosa non va coperto, [{x, z, da, a}] in coordinate del tabellone. Il nome si sposta di lato o più giù finché li lascia liberi */
  const libero = (posti, urti) => { let meglio = null, n = Infinity; for (const p of posti) { const q = urti(p); if (q < n) { meglio = p; n = q; } if (!n) break; } return meglio; };
  function ingombri(mappa, pedine, l) {
    const P = (q, da, a) => ({ x: q.x - (mappa.cols - 1) / 2, z: q.y - (mappa.rows - 1) / 2, da, a });
    return [...pedine.map((q) => P(q, 0, 1.25)), ...gettoni(l).map((q) => { const y = q.corpo ? 1.92 : alzata[q.tipo] || 1; return P(q, q.corpo ? 0 : y - 0.3, y + 0.3); })];
  }
  function nomi(THREE, mappa, l, tetto = () => 0.94, roba = () => [], bordo = () => -1, sponda = () => 1) {
    const v = new THREE.Vector3(), lato = new THREE.Vector3();
    const L = LUOGHI()[mappa.id.replace(/^luogo-/, '')];
    return l.scoperte.map((k) => {
      const testo = (L.stanze[k] || {}).nome || '', p = posaNome(mappa, k), alto = 72, font = `600 48px "Playfair Display", Georgia, serif`;
      const misura = root.document.createElement('canvas').getContext('2d'); misura.font = font;
      const w = Math.ceil(misura.measureText(testo).width) + 36, s = figurina(THREE, w, alto, (g) => { g.fillStyle = 'rgba(8,7,8,.82)'; g.fillRect(0, 0, w, alto); g.font = font; g.textBaseline = 'middle'; g.fillStyle = '#f3ead2'; g.fillText(testo, 18, alto / 2 + 2); });
      const h = Math.min(0.46, ((p.l + 0.9) * alto) / w);
      s.scale.set((h * w) / alto, h, 1); s.renderOrder = 5; s.userData.stanza = k;
      s.position.set(p.x - mappa.cols / 2, ALTO + 0.42, p.y - mappa.rows / 2 - 0.45);
      const nord = s.position.z, st = misure(mappa, k), giu = st.h, W = (h * w) / alto, X0 = s.position.x;
      const lasco = Math.max(0, (st.l + 0.6 - W) / 2), mezzo = st.x + st.l / 2 - mappa.cols / 2, passi = [];
      for (let q = -lasco; q < lasco; q += 0.4) passi.push(mezzo + q);
      passi.push(mezzo + lasco); passi.sort((p, q) => Math.abs(p - X0) - Math.abs(q - X0)); passi.unshift(X0);
      s.onBeforeRender = (r, sc, cam) => {
        const posti = [], schermo = (x, y, z) => { v.set(x, y, z).project(cam); return [v.x, v.y]; };
        for (let d = 0; d <= giu; d = d ? d + 0.25 : 1.6) { const y = s.position.y - Math.min(d, 1) * 0.5; if (schermo(X0, y, nord + d)[1] <= tetto()) for (const x of passi) posti.push({ x, y, z: nord + d }); }
        lato.setFromMatrixColumn(cam.matrixWorld, 0);
        const cose = roba().map((o) => { const g = schermo(o.x - lato.x * 0.34, o.da, o.z - lato.z * 0.34), u = schermo(o.x + lato.x * 0.34, o.a, o.z + lato.z * 0.34); return [Math.min(g[0], u[0]), Math.min(g[1], u[1]), Math.max(g[0], u[0]), Math.max(g[1], u[1])]; });
        const p = libero(posti, (q) => { const c = schermo(q.x, q.y, q.z), e = schermo(q.x + lato.x * W / 2, q.y + lato.y * W / 2, q.z + lato.z * W / 2), mx = Math.abs(e[0] - c[0]), my = mx * h / W * cam.projectionMatrix.elements[5] / cam.projectionMatrix.elements[0]; return cose.filter((o) => o[0] < c[0] + mx && o[2] > c[0] - mx && o[1] < c[1] + my && o[3] > c[1] - my).length + (c[0] - mx < bordo()) + (c[0] + mx > sponda()); }); // bordo: a sinistra, sul telefono, ci sono i volti del gruppo
        s.material.opacity = p ? 1 : 0;
        if (p) { const M = s.matrixWorld.elements; M[12] = p.x; M[13] = p.y; M[14] = p.z; }
      };
      return s;
    });
  }

  /* il fuoco: tre lingue per casella e un alone per terra. Restano ferme: a riposo la mappa non si ridisegna di continuo */
  let lingua = null;
  /* i frutti gonfi per terra: uno grande e due piccoli, tesi, con le vene e un po' di luce dentro */
  let buccia = null;
  function gonfi(THREE, mappa, l, g) {
    if (!(l.gonfi || []).length) return;
    if (!buccia) {
      const c = root.document.createElement('canvas'), r = dado('buccia'); c.width = c.height = 256; const q = c.getContext('2d'), s = q.createLinearGradient(0, 0, 0, 256);
      for (const [k, t] of [[0, '#2a0f10'], [0.35, '#5e1c1c'], [0.7, '#7d3a22'], [1, '#2c1018']]) s.addColorStop(k, t); q.fillStyle = s; q.fillRect(0, 0, 256, 256);
      for (let k = 0; k < 34; k++) { let x = r() * 256, y = r() * 60; q.strokeStyle = r() < 0.7 ? 'rgba(18,2,8,.7)' : 'rgba(226,150,96,.55)'; q.lineWidth = 1 + r() * 2.4; q.beginPath(); q.moveTo(x, y); for (let j = 0; j < 7; j++) { x += (r() - 0.5) * 34; y += 26 + r() * 12; q.lineTo(x, y); } q.stroke(); }
      q.strokeStyle = 'rgba(30,2,8,.9)'; q.lineWidth = 7; q.beginPath(); q.moveTo(92, 150); q.quadraticCurveTo(128, 176, 168, 146); q.stroke(); // la piega che sembra una bocca
      buccia = new THREE.CanvasTexture(c); buccia.colorSpace = THREE.SRGBColorSpace || '';
    }
    for (const f of l.gonfi) {
      const r = dado('frutto' + f.x + ',' + f.y), x = f.x - (mappa.cols - 1) / 2, z = f.y - (mappa.rows - 1) / 2;
      const alone = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: macchiaDiLuce(THREE), color: 0x9a2f1c, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
      alone.rotation.x = -Math.PI / 2; alone.position.set(x, 0.03, z); g.add(alone);
      for (const [dx, dz, m] of [[0, 0, 0.25], [-0.27, 0.2, 0.13], [0.26, 0.22, 0.1]]) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(m, 18, 14), new THREE.MeshStandardMaterial({ map: buccia, emissive: 0xffffff, emissiveMap: buccia, emissiveIntensity: 0.12, roughness: 0.38 }));
        p.scale.y = 1.12; p.position.set(x + dx, m * 0.95, z + dz); p.rotation.set((r() - 0.5) * 0.5, r() * 1.2 - 2.1, (r() - 0.5) * 0.5); g.add(p);
      }
    }
  }
  /* le stanze allagate: un velo d'acqua scura alto fino al ginocchio, con le increspature chiare. Un piano solo per tutte */
  let onda = null;
  function allaga(THREE, mappa, l, g) {
    const { cols, rows, stanze } = mappa, giu = (l.sommerse || []).filter((k) => l.scoperte.includes(k)), pos = [], uv = [], ind = [];
    if (!giu.length) return;
    if (!onda) {
      const c = root.document.createElement('canvas'), r = dado('onda'); c.width = c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#0d2a33'; q.fillRect(0, 0, 256, 256);
      for (let k = 0; k < 26; k++) { q.fillStyle = `rgba(3,10,14,${0.15 + r() * 0.3})`; const x = r() * 256, y = r() * 256, a = 20 + r() * 40; for (const i of [-256, 0, 256]) for (const j of [-256, 0, 256]) { q.beginPath(); q.ellipse(x + i, y + j, a, a * 0.4, 0, 0, 6.3); q.fill(); } }
      for (let k = 0; k < 60; k++) { const x = r() * 256, y = r() * 256, a = 10 + r() * 30; q.strokeStyle = `rgba(150,214,220,${0.18 + r() * 0.5})`; q.lineWidth = 1 + r() * 1.8; for (const i of [-256, 0, 256]) for (const j of [-256, 0, 256]) { q.beginPath(); q.moveTo(x + i - a, y + j); q.quadraticCurveTo(x + i - a / 2, y + j - 6, x + i, y + j); q.quadraticCurveTo(x + i + a / 2, y + j + 6, x + i + a, y + j); q.stroke(); } }
      onda = new THREE.CanvasTexture(c); onda.wrapS = onda.wrapT = THREE.RepeatWrapping; onda.colorSpace = THREE.SRGBColorSpace || '';
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (giu.includes(camera(stanze, x, y))) {
      const m = (a, b) => eMuro(camera(stanze, x + a, y + b)) ? 0.36 : 0, v = pos.length / 3, x0 = x - m(-1, 0), x1 = x + 1 + m(1, 0), y0 = y - m(0, -1), y1 = y + 1 + m(0, 1);
      for (const [a, b] of [[x0, y1], [x1, y1], [x1, y0], [x0, y0]]) { pos.push(a - cols / 2, 0.2, b - rows / 2); uv.push(a / 3, b / 3); }
      ind.push(v, v + 1, v + 2, v, v + 2, v + 3);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: onda, transparent: true, opacity: 0.66, depthWrite: false, toneMapped: false })); m.renderOrder = 1; m.frustumCulled = false; g.add(m);
  }
  function fuochi(THREE, mappa, l) {
    const g = new THREE.Group();
    gonfi(THREE, mappa, l, g);
    allaga(THREE, mappa, l, g);
    for (const f of l.fuochi || []) {
      const r = dado('fuoco' + f.x + ',' + f.y), x = f.x - (mappa.cols - 1) / 2, z = f.y - (mappa.rows - 1) / 2;
      const alone = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: macchiaDiLuce(THREE), color: 0xff6a1c, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
      alone.rotation.x = -Math.PI / 2; alone.position.set(x, 0.03, z); g.add(alone);
      for (const [dx, dz, h] of [[-0.24, -0.12, 0.8], [0.22, -0.05, 0.95], [0, 0.2, 0.7]]) {
        const s = figurina(THREE, 64, 96, (c) => fiamma(c, r)), q = h * (0.85 + r() * 0.35);
        s.material.depthTest = true; s.material.blending = THREE.AdditiveBlending;
        s.scale.set(q * 0.72, q, 1); s.position.set(x + dx, q / 2, z + dz); s.renderOrder = 3; g.add(s);
      }
    }
    return g;
  }
  function macchiaDiLuce(THREE) {
    if (!lingua) { lingua = root.document.createElement('canvas'); lingua.width = lingua.height = 64; const c = lingua.getContext('2d'), s = c.createRadialGradient(32, 32, 2, 32, 32, 32); s.addColorStop(0, '#fff'); s.addColorStop(0.35, '#888'); s.addColorStop(1, '#000'); c.fillStyle = s; c.fillRect(0, 0, 64, 64); }
    return new THREE.CanvasTexture(lingua);
  }
  function fiamma(c, r) {
    for (const [w, h, col] of [[26, 88, 'rgba(255,70,10,.75)'], [18, 64, 'rgba(255,150,30,.85)'], [7, 30, 'rgba(255,214,130,.8)']]) {
      const p = 32 + (r() - 0.5) * 14, y = 94;
      c.fillStyle = col; c.beginPath(); c.moveTo(32 - w, y - w * 0.6); c.quadraticCurveTo(32 - w, y - h * 0.5, p, y - h); c.quadraticCurveTo(32 + w * 0.6, y - h * 0.55, 32 + w, y - w * 0.6); c.quadraticCurveTo(32 + w * 0.7, y, 32, y); c.quadraticCurveTo(32 - w * 0.7, y, 32 - w, y - w * 0.6); c.fill();
    }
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
    const out = l.cose.map((o) => ({ id: o.id, celle: o.celle, colore: { enigma: 0xc9a2f5, roba: 0xf2a6c8, varco: 0xb8e07a }[o.tipo] || 0xe6b35c, forte: o.segnato }));
    for (const p of l.paure || []) out.push({ id: 'paura' + p.id, celle: [{ x: p.x, y: p.y }], colore: 0x7fb2e6, forte: true });
    for (const p of l.porte) if (p.vista && !p.aperta && !p.serrata) out.push({ id: 'porta' + p.id, celle: [{ x: p.x, y: p.y }], colore: 0xe9e2c8, forte: false });
    if (l.botola) out.push({ id: 'botola', celle: [{ x: l.botola.x, y: l.botola.y }], colore: 0xff4a4a, forte: l.botola.acceso });
    return out.filter((o) => o.id !== 'botola' || o.forte);
  }

  const SQ_ESPLORA3D = { COSE, RESTI, TINTA_SEGNO, fuochi, SUOLI, GLIFI, dipingiSuoli, suoli, gettoni, gettone, nomi, libero, ingombri, puntaLibera, posaNome, misure, velo, segnali, quadro, lanterna, ALTO, FORME, TINTE, tela, firma, nota, perArredi, costruisci, geometria, coperchi, INCLINA: (14 * Math.PI) / 180 };
  if (typeof module !== 'undefined') module.exports = SQ_ESPLORA3D;
  else root.SQ_ESPLORA3D = SQ_ESPLORA3D;
})(typeof globalThis !== 'undefined' ? globalThis : this);
