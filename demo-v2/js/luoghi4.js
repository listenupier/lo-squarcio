/* Il Baratro — la forma dei luoghi dello scontro: che cosa c'è attorno al campo e che cosa ci cresce sopra. Molo sull'acqua, gola nella
   nebbia, dune d'ossa, gradoni… Solo figura: il campo resta piano e le caselle sono quelle di mapgen. Puro e ripetibile, come terra4.
   Si vede insieme ai materiali fotografici (js/materiali4.js). */
(function (root) {
  'use strict';
  const PASSO = 0.25, LARGO = 4.75, AVANTI = 2.5; // maglia del terreno attorno, quanto si allarga, quanto viene verso chi guarda (in caselle)
  const stringi = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const caso = (x, y, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function nube(x, y, s) { // rumore morbido tra 0 e 1
    const i = Math.floor(x), j = Math.floor(y), u = stringi(0, 1, x - i), v = stringi(0, 1, y - j);
    return (caso(i, j, s) * (1 - u) + caso(i + 1, j, s) * u) * (1 - v) + (caso(i, j + 1, s) * (1 - u) + caso(i + 1, j + 1, s) * u) * v;
  }
  /* gradini di altezza a, uno ogni l caselle, con lo spigolo quasi vivo */
  const scale = (d, l, a, quanti) => { let h = 0; for (let k = 0; k < quanti; k++) h += a * stringi(0, 0.16, d - 0.55 - k * l); return h; };

  /* alza(p): quota del terreno. p = { d: distanza dal campo, dietro, lato, davanti (quanta parte della distanza va in quel verso, 0..1), sinistra, angolo: 0..1; n, m: rumore largo e fine; b: sorte del tratto di due caselle }
     specchio: liquido attorno (nome in scena4.liquido) e sua quota. semina: [cosa, quanti, dove] con dove = fuori | riva | orlo (dove il terreno sta per cadere) | acqua | campo */
  const FORME = [
    { nome: 'molo sull\'acqua', alza: (p) => (p.dietro > 0.6 ? 0 : -1.1 * stringi(0.4, 0.6, p.d)), specchio: ['acqua', -0.42], semina: [['palo', 30, 'orlo'], ['asse', 10, 'acqua']] },
    { nome: 'fossa a gradoni', alza: (p) => (p.davanti > 0.5 ? -1.6 * stringi(0.3, 0.9, p.d + p.n * 0.3) : scale(p.d + 0.38, 0.9, 0.42, 4)), semina: [['sasso', 60, 'fuori'], ['cero', 22, 'fuori']] },
    { nome: 'zolla del frutteto', alza: (p) => (p.dietro > 0.6 ? stringi(0.1, 2, p.d) * 0.7 * (0.3 + p.n) : -1.9 * stringi(0.3, 1.1, p.d - 0.7 * p.n)) + 0.16 * p.m * stringi(0, 0.5, p.d), semina: [['erba', 260, 'fuori'], ['erba', 120, 'campo'], ['radice', 34, 'fuori'], ['canna', 60, 'fuori']] },
    { nome: 'cengia sulla gola', alza: (p) => (p.sinistra > 0.6 ? 2.4 * stringi(0.25, 1.3, p.d + 0.5 * (p.n - 0.5)) + 0.3 * p.m * stringi(0.2, 0.8, p.d) : 0.16 * p.m * stringi(0, 0.5, p.d) - 2.2 * stringi(0.2, 0.9, p.d - 0.75 * p.n)), specchio: ['nebbia', -0.5], semina: [['sasso', 90, 'fuori'], ['sterpo', 60, 'fuori'], ['sterpo', 26, 'campo']] },
    { nome: 'zattere di tetti', alza: (p) => -0.6 * stringi(0.05, 0.3, p.d - 0.9 * Math.round(p.b * 1.3)), specchio: ['acqua', -0.1], semina: [['canna', 50, 'riva'], ['alga', 90, 'campo'], ['asse', 26, 'acqua']] },
    { nome: 'cava a gradoni', alza: (p) => (p.davanti > 0.5 ? -1.8 * stringi(0.3, 1, p.d + p.n * 0.4) : scale(p.d + 0.3 + 0.7 * (p.n - 0.5), 0.75, 0.38, 4) + 0.14 * p.m * stringi(0, 0.5, p.d)), semina: [['cristallo', 120, 'fuori'], ['sasso', 90, 'fuori'], ['scheggia', 70, 'campo']] },
    { nome: 'gradinate della sala', alza: (p) => (p.davanti > 0.5 ? -1.2 * stringi(0.5, 0.9, p.d) : scale(p.d + 0.3 + 0.8 * p.angolo, 0.62, 0.2, 6)), semina: [['cero', 90, 'fuori'], ['cero', 14, 'campo'], ['cera', 34, 'campo'], ['cera', 30, 'fuori']] },
    { nome: 'spiaggia sul lago', alza: (p) => -0.5 * stringi(0, 2.4, p.d + 0.7 * (p.n - 0.4)) * (p.dietro > 0.6 ? 0.8 : 1) - 0.02 * p.m, specchio: ['acqua', -0.09], semina: [['stalagmite', 26, 'fuori'], ['fungo', 90, 'riva'], ['fungo', 22, 'campo'], ['conchiglia', 60, 'campo'], ['conchiglia', 60, 'fuori']] },
    { nome: 'ballatoio nel vuoto', alza: (p) => (p.dietro > 0.6 ? -2.4 * stringi(0.55, 0.62, p.d) * (1 - stringi(1.35, 1.42, p.d)) : -2.4 * stringi(0.45, 0.52, p.d - 1.1 * Math.round(p.b * 1.1))), semina: [['sbarra', 90, 'orlo'], ['catena', 16, 'orlo']] },
    { nome: 'corridoio tra gli scaffali', alza: (p) => (p.davanti > 0.5 ? -0.3 : 0.75) * stringi(0.05, 2, p.d + 0.6 * (p.n - 0.5)) * (0.4 + p.n), semina: [['foglio', 300, 'fuori'], ['foglio', 170, 'campo'], ['libro', 110, 'fuori'], ['libro', 16, 'campo']] },
    { nome: 'conca d\'ossa', alza: (p) => stringi(0, 2, p.d) * (p.davanti > 0.5 ? -0.3 : 1.5) * (0.35 + 0.9 * p.n) + 0.1 * p.m * stringi(0, 0.5, p.d), semina: [['costola', 54, 'fuori'], ['osso', 190, 'fuori'], ['osso', 50, 'campo'], ['sterpo', 40, 'fuori']] },
    { nome: 'orlo della bocca', alza: (p) => 0.35 * p.m * stringi(0, 0.5, p.d) - 1.7 * stringi(0.25, 0.7, p.d - 0.95 * p.n) * (p.dietro > 0.6 ? stringi(0.35, 0.6, p.n) : 1), specchio: ['brace', -0.55], semina: [['dente', 130, 'fuori'], ['scheggia', 40, 'campo']] }
  ];

  /* guardo: 0 da sud, altrimenti da ovest (come giro in terra4). Torna { quota(x, z), distanza(x, z), specchio } */
  function forma(strato, mappa, giro = 0) {
    const f = FORME[strato] || FORME[0], mx = mappa.cols / 2, mz = mappa.rows / 2, s = strato + 1;
    const distanza = (x, z) => Math.hypot(Math.max(Math.abs(x) - mx, 0), Math.max(Math.abs(z) - mz, 0));
    const quota = (x, z) => {
      const d = distanza(x, z);
      if (d <= 0) return 0;
      const ex = Math.sign(x) * Math.max(Math.abs(x) - mx, 0) / d, ez = Math.sign(z) * Math.max(Math.abs(z) - mz, 0) / d;
      const via = giro ? ex : -ez; // verso il fondo della scena
      const h = f.alza({ d, dietro: via, davanti: -via, lato: Math.abs(giro ? ez : ex), sinistra: giro ? -ez : -ex, angolo: Math.min(Math.abs(ex), Math.abs(ez)) * 1.4, b: caso(Math.floor((Math.abs(ex) > Math.abs(ez) ? z : x) / 2 + 50), Math.sign(ex) * 2 + Math.sign(ez), s), n: nube(x * 0.75 + 40, z * 0.75 + 40, s) * 0.7 + nube(x * 1.7 + 9, z * 1.7 + 9, s) * 0.3, m: nube(x * 2.6 + 70, z * 2.6 + 70, s) });
      return h * stringi(0, PASSO, d); // al bordo del campo si parte sempre da zero
    };
    return { quota, distanza, specchio: f.specchio ? { tipo: f.specchio[0], quota: f.specchio[1] } : null, nome: f.nome };
  }

  /* maglia attorno al campo: terreno e, se c'è, il liquido con la riva già misurata */
  function attorno(strato, mappa, giro = 0) {
    const F = forma(strato, mappa, giro), mx = mappa.cols / 2, mz = mappa.rows / 2, e = 0.06;
    const x0 = giro ? -mx - AVANTI : -mx - LARGO, z1 = giro ? mz + LARGO : mz + AVANTI, x1 = mx + LARGO, z0 = -mz - LARGO;
    const nx = Math.round((x1 - x0) / PASSO), nz = Math.round((z1 - z0) / PASSO), pos = [], nor = [], ind = [], acqua = { pos: [], riva: [], ind: [] };
    const id = new Map(), ida = new Map();
    const punto = (i, j) => {
      const k = i * 1000 + j;
      if (!id.has(k)) {
        const x = x0 + i * PASSO, z = z0 + j * PASSO, a = F.quota(x - e, z) - F.quota(x + e, z), b = F.quota(x, z - e) - F.quota(x, z + e), l = Math.hypot(a, 2 * e, b);
        id.set(k, pos.length / 3); pos.push(x, F.quota(x, z), z); nor.push(a / l, 2 * e / l, b / l);
      }
      return id.get(k);
    };
    const onda = (i, j) => {
      const k = i * 1000 + j;
      if (!ida.has(k)) { const x = x0 + i * PASSO, z = z0 + j * PASSO; ida.set(k, acqua.riva.length); acqua.pos.push(x, F.specchio.quota, z); acqua.riva.push(Math.max(0, Math.min(1, (F.specchio.quota - F.quota(x, z)) / 0.5))); }
      return ida.get(k);
    };
    const quadro = (f, i, j, fuori) => { const a = f(i, j), b = f(i, j + 1), c = f(i + 1, j + 1), d = f(i + 1, j); fuori.push(a, b, c, a, c, d); };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = x0 + (i + 0.5) * PASSO, z = z0 + (j + 0.5) * PASSO;
      if (F.distanza(x, z) === 0 || F.distanza(x, z) > LARGO) continue;
      quadro(punto, i, j, ind);
      if (F.specchio && Math.min(...[[0, 0], [0, 1], [1, 1], [1, 0]].map(([a, b]) => F.quota(x0 + (i + a) * PASSO, z0 + (j + b) * PASSO))) < F.specchio.quota) quadro(onda, i, j, acqua.ind);
    }
    return { pos, nor, ind, acqua: acqua.ind.length ? acqua : null, forma: F };
  }

  /* ---------- quel che cresce o giace: pezzi semplici, tutti in una maglia sola ---------- */
  /* materia come in luce4: 0 legno, 1 corda e tela, 2 pietra, 3 ferro, 4 osso e carta, 6 verde; il grigio è quello che per quella materia vuol dire «luce piena» */
  const GRIGIO = [0.3, 0.42, 0.37, 0.24, 0.42, 0.32, 0.3];
  function officina() {
    const pos = [], nor = [], col = [], lume = [], materia = [], ind = [];
    const v = (p, n, m, a, l) => { const g = GRIGIO[m] * a; pos.push(...p); nor.push(...n); col.push(g, g, g); lume.push(l); materia.push(m); return lume.length - 1; };
    const via = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], incrocio = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const uno = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };
    /* canna, osso, radice: tubo lungo una serie di punti [x, y, z, raggio] */
    function tubo(punti, lati, m, l = 0, base = 0.45) {
      const giri = punti.map((p, k) => {
        const d = uno(via(punti[Math.min(k + 1, punti.length - 1)], punti[Math.max(k - 1, 0)])), u = uno(incrocio(d, Math.abs(d[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])), w = incrocio(d, u);
        return Array.from({ length: lati }, (_, i) => { const a = (i / lati) * 6.2832, n = u.map((x, q) => x * Math.cos(a) + w[q] * Math.sin(a)); return v([0, 1, 2].map((q) => p[q] + n[q] * p[3]), n, m, k ? 1 : base, l * (k / (punti.length - 1))); });
      });
      for (let k = 1; k < giri.length; k++) for (let i = 0; i < lati; i++) { const j = (i + 1) % lati; ind.push(giri[k - 1][i], giri[k][i], giri[k][j], giri[k - 1][i], giri[k][j], giri[k - 1][j]); }
    }
    /* faccia piana, vista da tutt'e due i lati */
    function faccia(punti, m, ombre, l = 0, su) { const n = su || uno(incrocio(via(punti[1], punti[0]), via(punti[2], punti[0]))), i = punti.map((p, k) => v(p, n[1] < 0 && !su ? n.map((x) => -x) : n, m, ombre[k] ?? 1, l)); for (let k = 1; k < i.length - 1; k++) ind.push(i[0], i[k], i[k + 1]); }
    /* sasso, cristallo, dente: base di lati, punta spostata, facce piatte */
    function punta(x, y, z, r, h, lati, m, rnd, piega = 0.3, l = 0) {
      const g = rnd() * 6.28, c = [x + (rnd() - 0.5) * h * piega, y + h, z + (rnd() - 0.5) * h * piega], b = Array.from({ length: lati }, (_, i) => { const a = g + (i / lati) * 6.2832, q = r * (0.75 + rnd() * 0.5); return [x + Math.cos(a) * q, y - 0.04, z + Math.sin(a) * q]; });
      b.forEach((p, i) => { const q = b[(i + 1) % lati], n = uno(incrocio(via(q, c), via(p, c))); faccia([c, q, p], m, [1.05, 0.5, 0.5], l, n[1] < 0 ? n.map((k) => -k) : n); });
    }
    function scatola(x, y, z, lx, ly, lz, a, m, ombra = 1, pende = 0) {
      const c = Math.cos(a), s = Math.sin(a), p = (i, j, k) => { const u = i * lx / 2, w = k * lz / 2; return [x + u * c + w * s, y + (j ? ly : 0) + u * pende, z + w * c - u * s]; };
      faccia([p(-1, 1, -1), p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1)], m, [ombra, ombra, ombra, ombra], 0, [0, 1, 0]);
      for (const [i, k, i2, k2, n] of [[-1, 1, 1, 1, [s, 0, c]], [1, 1, 1, -1, [c, 0, -s]], [1, -1, -1, -1, [-s, 0, -c]], [-1, -1, -1, 1, [-c, 0, s]]]) faccia([p(i, 0, k), p(i2, 0, k2), p(i2, 1, k2), p(i, 1, k)], m, [0.5, 0.5, 0.9, 0.9], 0, n);
    }
    return { tubo, faccia, punta, scatola, dati: () => ({ pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), lume: new Float32Array(lume), materia: new Float32Array(materia), ind: new Uint32Array(ind) }) };
  }
  const ciuffo = (o, x, y, z, r, k, fili, alto, m, largo = 0.018) => {
    for (let i = 0; i < fili; i++) {
      const a = r() * 6.28, h = alto * (0.6 + r() * 0.6) * k, px = x + (r() - 0.5) * 0.12 * k, pz = z + (r() - 0.5) * 0.12 * k, q = 0.25 + r() * 0.5, c = Math.cos(a), s = Math.sin(a), w = largo * k;
      o.faccia([[px - s * w, y - 0.02, pz + c * w], [px + s * w, y - 0.02, pz - c * w], [px + c * h * q * 0.4 + s * w * 0.7, y + h * 0.6, pz + s * h * q * 0.4 - c * w * 0.7], [px + c * h * q, y + h, pz + s * h * q]], m, [0.35, 0.35, 0.9, 1.15], 0, [c * 0.3, 0.9, s * 0.3]);
    }
  };
  /* cosa: come si costruisce in (x, y, z) con caso r e misura k */
  const COSE = {
    erba: (o, x, y, z, r, k) => ciuffo(o, x, y, z, r, k, 7, 0.17, 6),
    sterpo: (o, x, y, z, r, k) => ciuffo(o, x, y, z, r, k, 6, 0.2, 1, 0.009),
    alga: (o, x, y, z, r, k) => ciuffo(o, x, y, z, r, k, 6, 0.07, 6, 0.024),
    canna: (o, x, y, z, r, k) => { for (let i = 0; i < 4; i++) { const px = x + (r() - 0.5) * 0.2, pz = z + (r() - 0.5) * 0.2, h = (0.45 + r() * 0.4) * k, a = r() * 0.16 - 0.08; o.tubo([[px, y - 0.05, pz, 0.011], [px + a * 0.4, y + h * 0.6, pz, 0.009], [px + a, y + h, pz + a, 0.004]], 3, 6); if (r() < 0.5) o.tubo([[px + a * 0.8, y + h * 0.8, pz + a * 0.7, 0.02], [px + a, y + h * 1.05, pz + a, 0.016]], 4, 0, 0, 1); } },
    radice: (o, x, y, z, r, k) => { const a = r() * 6.28, l = (0.9 + r() * 0.9) * k, g = 0.045 * k; o.tubo(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [x + Math.cos(a + t * 0.7) * l * (t - 0.5), y - 0.05 + Math.sin(t * 3.14) * 0.2 * k * (0.7 + 0.5 * r()), z + Math.sin(a + t * 0.7) * l * (t - 0.5), g * (1.15 - t * 0.7)]; }), 6, 0); },
    sasso: (o, x, y, z, r, k) => { const g = (0.05 + r() * 0.12) * k; o.punta(x, y, z, g, g * 1.1, 5, 2, r, 0.9); },
    scheggia: (o, x, y, z, r, k) => { const g = (0.022 + r() * 0.03) * k; o.punta(x, y, z, g, g * 1.2, 4, r() < 0.5 ? 2 : 4, r, 1.2); },
    stalagmite: (o, x, y, z, r, k) => { for (let i = 0; i < 3; i++) o.punta(x + (r() - 0.5) * 0.4, y, z + (r() - 0.5) * 0.4, (0.06 + r() * 0.08) * k, (0.25 + r() * 0.7) * k, 7, 2, r, 0.12); },
    dente: (o, x, y, z, r, k) => o.punta(x, y, z, (0.06 + r() * 0.09) * k, (0.2 + r() * 0.5) * k, 5, r() < 0.35 ? 4 : 2, r, 0.7),
    cristallo: (o, x, y, z, r, k) => { for (let i = 0; i < 4; i++) o.punta(x + (r() - 0.5) * 0.22, y, z + (r() - 0.5) * 0.22, (0.025 + r() * 0.035) * k, (0.14 + r() * r() * 0.9) * k, 5, 4, r, 0.6, 0.12); },
    fungo: (o, x, y, z, r, k) => { for (let i = 0; i < 3; i++) { const px = x + (r() - 0.5) * 0.2, pz = z + (r() - 0.5) * 0.2, h = (0.05 + r() * 0.08) * k; o.tubo([[px, y - 0.02, pz, 0.008 * k], [px, y + h, pz, 0.007 * k]], 4, 4); o.tubo([[px, y + h - 0.012 * k, pz, 0.036 * k], [px, y + h + 0.008 * k, pz, 0.028 * k], [px, y + h + 0.02 * k, pz, 0.002]], 6, 4, 0.8, 0.9); } },
    cero: (o, x, y, z, r, k) => { for (let i = 0; i < 4; i++) { const px = x + (r() - 0.5) * 0.2, pz = z + (r() - 0.5) * 0.2, h = (0.05 + r() * 0.13) * k, acceso = r() < 0.5; o.tubo([[px, y - 0.01, pz, 0.028 * k], [px, y + h, pz, 0.021 * k], [px, y + h + 0.002, pz, 0.001]], 6, 4, 0, 0.7); if (acceso) o.tubo([[px, y + h, pz, 0.009], [px, y + h + 0.025, pz, 0.011], [px, y + h + 0.07, pz, 0.001]], 4, 4, 1.4, 1); } },
    palo: (o, x, y, z, r, k) => { const h = 0.35 + r() * 0.35; o.tubo([[x, -1, z, 0.075 * k], [x + 0.02, h * 0.5, z, 0.07 * k], [x + 0.03, h, z, 0.066 * k], [x + 0.03, h + 0.01, z, 0.002]], 8, 0, 0, 0.2); o.tubo([[x + 0.02, h * 0.45, z, 0.082 * k], [x + 0.02, h * 0.45 + 0.07, z, 0.082 * k]], 8, 1, 0, 0.8); },
    asse: (o, x, y, z, r, k) => o.scatola(x, y - 0.012, z, (0.5 + r() * 0.6) * k, 0.035, 0.11, r() * 6.28, 0, 0.8, (r() - 0.5) * 0.06),
    sbarra: (o, x, y, z, r) => { const h = 0.5 + r() * 0.12, a = (r() - 0.5) * (r() < 0.2 ? 0.5 : 0.04); o.tubo([[x, y - 0.3, z, 0.02], [x + a * 0.5, y + h * 0.6, z, 0.019], [x + a, y + h, z, 0.016], [x + a, y + h + 0.09, z, 0.001]], 5, 3); },
    foglio: (o, x, y, z, r, k) => { const a = r() * 6.28, c = Math.cos(a), s = Math.sin(a), m = 0.7 + r() * 0.5, w = 0.1 * k * m, l = 0.14 * k * m, t = 0.012 + r() * 0.03, p = (u, q, h) => [x + u * c + q * s, y + h, z + q * c - u * s]; const v = 0.5 + r() * 0.6; o.faccia([p(-w, -l, 0.008), p(-w, l, t), p(w, l, 0.01), p(w, -l, t * 0.6)], 4, [0.95 * v, 1.15 * v, 1 * v, 0.75 * v], 0, [0, 1, 0]); },
    libro: (o, x, y, z, r, k) => { let h = y; const a = r() * 6.28; for (let i = 0; i < 1 + Math.floor(r() * 5); i++) { const t = 0.035 + r() * 0.025; o.scatola(x, h, z, 0.2 * k, t, 0.27 * k, a + (r() - 0.5) * 0.7, r() < 0.6 ? 1 : 0, 0.55 + r() * 0.5); h += t; } },
    cera: (o, x, y, z, r, k) => { const g = r() * 6.28, n = 9, b = Array.from({ length: n }, (_, i) => { const a = g + (i / n) * 6.2832, q = (0.09 + r() * 0.1) * k; return [x + Math.cos(a) * q, y + 0.004, z + Math.sin(a) * q]; }); for (let i = 0; i < n; i++) o.faccia([[x, y + 0.016, z], b[(i + 1) % n], b[i]], 4, [1.15, 0.9, 0.9], 0, [0, 1, 0]); },
    conchiglia: (o, x, y, z, r, k) => { const g = (0.018 + r() * 0.022) * k; o.punta(x, y + 0.02, z, g, g * 0.7, 6, 4, r, 0.8); },
    catena: (o, x, y, z, r) => { for (let i = 0; i < 16; i++) { const h = y - 0.1 + i * 0.13; if (i % 2) o.scatola(x, h, z, 0.075, 0.12, 0.02, 0.5, 3, 0.9); else o.scatola(x, h, z, 0.02, 0.12, 0.075, 0.5, 3, 0.9); } },
    osso: (o, x, y, z, r, k) => { const a = r() * 6.28, l = (0.08 + r() * 0.12) * k, c = Math.cos(a) * l, s = Math.sin(a) * l; if (r() < 0.25) { o.tubo([[x, y - 0.02, z, 0.03 * k], [x, y + 0.03, z, 0.055 * k], [x + 0.01, y + 0.075 * k, z, 0.045 * k], [x + 0.01, y + 0.1 * k, z, 0.004]], 7, 4); return; } o.tubo([[x - c, y + 0.012, z - s, 0.02 * k], [x - c * 0.7, y + 0.016, z - s * 0.7, 0.011 * k], [x + c * 0.7, y + 0.016, z + s * 0.7, 0.011 * k], [x + c, y + 0.014, z + s, 0.021 * k]], 5, 4, 0, 1); },
    costola: (o, x, y, z, r, k) => { const a = r() * 6.28, c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 3; i++) { const px = x - s * i * 0.17, pz = z + c * i * 0.17, h = (0.4 + r() * 0.35) * k; o.tubo([0, 0.3, 0.6, 0.85, 1].map((t) => [px + c * Math.sin(t * 2.3) * h * 0.45, y - 0.05 + Math.sin(t * 1.75) * h, pz + s * Math.sin(t * 2.3) * h * 0.45, 0.026 * (1.1 - t * 0.75) * k]), 5, 4); } }
  };
  const STESI = new Set(['foglio', 'cera']);
  /* mappa.celle: 0 libera. Nel campo solo cose basse, agli angoli delle caselle libere */
  function semina(strato, mappa, giro = 0, densita = 1) {
    const F = forma(strato, mappa, giro), o = officina(), { cols, rows } = mappa, celle = mappa.celle || [], sp = F.specchio;
    let seme = 0;
    const r = () => caso(++seme, strato * 97 + cols * 13 + rows, 77 + String(mappa.id || '').length);
    for (const [cosa, quanti, dove] of (FORME[strato] || FORME[0]).semina) {
      let fatti = 0;
      const n = Math.round(quanti * densita);
      for (let prova = 0; prova < n * 14 && fatti < n; prova++) {
        let x = (r() - 0.5) * (cols + (dove === 'campo' ? 0 : 7)), z = (r() - 0.5) * (rows + (dove === 'campo' ? 0 : 7)), k = 0.75 + r() * 0.6;
        const d = F.distanza(x, z);
        let y = 0;
        if (dove === 'campo') {
          const cx = Math.floor(x + cols / 2), cz = Math.floor(z + rows / 2);
          if (!celle[cz] || celle[cz][cx] !== 0) continue;
          if (STESI.has(cosa)) { k *= 0.85; COSE[cosa](o, x, 0, z, r, k); fatti++; continue; } // sta piatto: può stare ovunque
          x = cx - cols / 2 + 0.5 + (r() < 0.5 ? -1 : 1) * (0.34 + r() * 0.12); z = cz - rows / 2 + 0.5 + (r() < 0.5 ? -1 : 1) * (0.34 + r() * 0.12); k *= 0.75;
        } else {
          if (d < 0.18 || (giro ? x < -cols / 2 - 0.9 : z > rows / 2 + 0.9)) continue;
          y = F.quota(x, z);
          const sotto = sp ? sp.quota - y : -9;
          if (dove === 'fuori' && (sotto > 0.02 || y < -0.75)) continue;
          if (dove === 'riva' && (sotto > (sp ? 0.16 : 0) || sotto < -0.5 || (sotto < -0.12 && F.quota(x * 1.05, z * 1.05) > (sp ? sp.quota : 0)))) continue;
          if (dove === 'orlo') { const c = 0.14; if (y < -0.12 || y > 0.3 || Math.min(F.quota(x + c, z), F.quota(x - c, z), F.quota(x, z + c), F.quota(x, z - c)) > y - 0.3) continue; }
          if (dove === 'acqua') { if (sotto < 0.12) continue; y = sp.quota; }
        }
        COSE[cosa](o, x, y, z, r, k);
        fatti++;
      }
    }
    return o.dati();
  }

  const API = { FORME, LARGO, forma, attorno, semina, COSE };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_LUOGHI4 = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
