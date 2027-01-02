/* Il Baratro — come si vede un colpo nello scontro: che cosa parte (lama, punta, mazza, artigli, freccia, giavellotto, magia),
   quanto ci mette ad arrivare e che cosa fa quando arriva.
   La prima parte è pura (la usano anche il motore degli eventi, il tabellone e i test); la seconda disegna sul telo di js/vfx.js.
   Nessuna regola di gioco passa di qui: tiri e danni sono già decisi. */
(function (root) {
  'use strict';
  const fra = (v, a, b) => Math.max(a, Math.min(b, v));
  const ELEMENTI = {
    fuoco: { chiaro: '#fff0c4', medio: '#f0893a', scuro: '#7d2410' },
    freddo: { chiaro: '#f3fbff', medio: '#a3c8d9', scuro: '#41606f' },
    fulmine: { chiaro: '#ffffff', medio: '#c3cfff', scuro: '#59639e' },
    acido: { chiaro: '#f0f5b8', medio: '#a7b044', scuro: '#4c551d' },
    veleno: { chiaro: '#dfe8b0', medio: '#7f9142', scuro: '#36411a' },
    necrotico: { chiaro: '#cfc4ae', medio: '#5a4d5e', scuro: '#141016' },
    radioso: { chiaro: '#fffdf0', medio: '#f1d999', scuro: '#a87f34' },
    psichico: { chiaro: '#f7e8f2', medio: '#b98aa9', scuro: '#553049' },
    forza: { chiaro: '#f6f1ff', medio: '#b0a5cc', scuro: '#4e4569' },
    tuono: { chiaro: '#f5efe2', medio: '#b3ab9b', scuro: '#59524a' }
  };
  const FISICI = { tagliente: 'taglio', perforante: 'punta', contundente: 'botta' };
  /* armi che volano: ognuna ha la sua forma. Il pugnale e la lancia volano solo se il bersaglio non è accanto */
  const VOLA = { arco_corto: 'freccia', arco_lungo: 'freccia', balestra_leggera: 'dardo', balestra_pesante: 'dardo', giavellotto: 'asta', lancia: 'asta', pugnale: 'lama',
    arco_composito: 'freccia', balestra_mano: 'dardo', tridente: 'asta', ascia_lancio: 'lama', fionda: 'scheggia' };
  /* magie che non sono un globo del loro elemento */
  const MAGIE = { raggio_gelo: 'raggio', disintegrazione: 'raggio', fiamma_sacra: 'dallalto', arma_spirituale: 'dallalto', beffa_crudele: 'onde', tocco_gelido: 'onde', blocca_persone: 'onde', sonno: 'onde', silenzio: 'onde' };
  /* celle al secondo: una freccia è un lampo, un giavellotto si segue con gli occhi */
  const VOLO = { freccia: 58, dardo: 48, asta: 88, lama: 78, scheggia: 82, globo: 84, onde: 80 };
  const FISSO = { raggio: 170, dallalto: 260, folgore: 110 };
  /* quanto prima dell'impatto deve partire il segno di un colpo ravvicinato, perché lama e bersaglio si incontrino */
  const SEGNO_MS = 85;

  /* che cosa si vede. e: evento del motore; attacco: scheda dell'attacco; arma: id dell'arma base; magia: scheda dell'incantesimo */
  function aspetto({ tipoDanno, attacco, arma, magia, dist = 1, addosso = false }) {
    const danno = tipoDanno || (magia && magia.dannoTipo) || (attacco && attacco.tipoDanno) || null;
    const elem = ELEMENTI[danno] ? danno : null;
    if (addosso) return { come: 'addosso', ...(elem ? { elem } : { segno: FISICI[danno] || 'botta' }), dist };
    if (magia) {
      if (danno === 'fulmine') return { come: 'volo', cosa: 'folgore', elem, dist };
      return { come: 'volo', cosa: MAGIE[magia.id] || 'globo', elem: elem || 'forza', dist };
    }
    const vola = VOLA[arma];
    const lontano = Boolean(attacco && attacco.gittata) && (dist > 1 || attacco.tipo === 'distanza');
    if (lontano || (vola && dist > 1)) return elem ? { come: 'volo', cosa: elem === 'psichico' || elem === 'tuono' ? 'onde' : 'globo', elem, dist } : { come: 'volo', cosa: vola || 'scheggia', dist };
    const nome = String((attacco && attacco.nome) || '').toLowerCase();
    const segno = /fauci|morso|zanne/.test(nome) ? 'morso' : /man[oi]\b|dita|artigli|unghie/.test(nome) ? 'artigli' : FISICI[danno] || 'botta';
    return { come: 'mischia', segno, ...(elem ? { elem } : {}), dist };
  }

  /* quanto vola, in millisecondi; zero per chi colpisce da vicino */
  function voloMs(c) {
    if (!c || c.come !== 'volo') return 0;
    if (FISSO[c.cosa]) return FISSO[c.cosa];
    return Math.round(fra((VOLO[c.cosa] || 80) * (c.dist || 1), 130, 620));
  }
  /* quanto prima dell'arrivo comincia il disegno */
  const anticipo = (c) => (!c ? 0 : c.come === 'volo' ? voloMs(c) : c.come === 'mischia' ? SEGNO_MS : 0);
  /* il gesto di chi colpisce (js/gesti4.js) */
  function gesto(c, crit) {
    if (!c || c.come === 'addosso') return null;
    if (c.come === 'mischia') return crit ? 'colpaccio' : { punta: 'stoccata', botta: 'calata' }[c.segno] || 'affondo';
    if (['asta', 'lama', 'scheggia'].includes(c.cosa)) return 'lancio';
    return ['freccia', 'dardo'].includes(c.cosa) ? 'tiro' : 'magia';
  }

  /* ---------- disegno ---------- */
  const TAU = Math.PI * 2;
  const V = () => root.SQ_VFX;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const tinta = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const suona = (k, v) => { try { root.SQ_SFX && root.SQ_SFX.play(k, v); } catch (e) { /* senza audio si gioca lo stesso */ } };
  /* aloni già pronti, uno per colore: sui telefoni costano molto meno di un gradiente nuovo a ogni fotogramma */
  const aloni = new Map();
  const alone = (chiave, tappe) => {
    if (!aloni.has(chiave)) {
      const c = document.createElement('canvas'), g = c.getContext('2d'), s = (c.width = c.height = 96, g.createRadialGradient(48, 48, 0, 48, 48, 48));
      for (const [q, col, al] of tappe) s.addColorStop(q, tinta(col, al));
      g.fillStyle = s; g.fillRect(0, 0, 96, 96); aloni.set(chiave, c);
    }
    return aloni.get(chiave);
  };
  const stendi = (g, c, x, y, r, a) => { const prima = g.globalAlpha; g.globalAlpha = prima * a; g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = prima; };
  const luce = (g, x, y, r, col, a) => stendi(g, alone(col, [[0, col, 1], [0.45, col, 0.42], [1, col, 0]]), x, y, r, a);
  /* fuoco, luce, forza: un cuore solo che sfuma dal chiaro allo scuro. Strati sommati si bruciavano in macchie bianche */
  const cuore = (g, x, y, r, e, a = 1) => stendi(g, alone(e.chiaro + e.medio + e.scuro, [[0, e.chiaro, 1], [0.2, e.chiaro, 0.92], [0.42, e.medio, 0.85], [0.7, e.scuro, 0.42], [1, e.scuro, 0]]), x, y, r, a);
  /* vampata: lingue di fiamma (o sbuffi di fumo) ritagliate da un rumore, coi bordi strappati. Quattro forme per colore, preparate una volta sola */
  const casuale = (x, y, n) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };
  const nebbia = (x, y, n) => {
    let somma = 0, peso = 0.5;
    for (let o = 0; o < 4; o++) {
      const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, u = fx * fx * (3 - 2 * fx), w = fy * fy * (3 - 2 * fy);
      somma += peso * ((casuale(X, Y, n) * (1 - u) + casuale(X + 1, Y, n) * u) * (1 - w) + (casuale(X, Y + 1, n) * (1 - u) + casuale(X + 1, Y + 1, n) * u) * w);
      x *= 2.03; y *= 2.03; peso *= 0.5;
    }
    return somma;
  };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const vampa = (g, n, x, y, r, e, giro, a = 1) => {
    n = Math.abs(Math.floor(n)) % 4; const chiave = 'v' + n + e.chiaro + e.medio + e.scuro, L = 112;
    if (!aloni.has(chiave)) {
      const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = c.height = L;
      const im = q.createImageData(L, L), col = [e.scuro, e.medio, e.chiaro].map(rgb), alta = !e.fumo;
      for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) {
        const X = i / L * 2 - 1, Y = j / L * 2 - 1, storto = nebbia(X * 2 + 9, Y * 2 + 5, n) - 0.47;
        const largo = alta ? 0.78 * (0.42 + 0.58 * Math.min(1, (Y + 1) / 1.25)) : 0.85, dx = (X + storto * (alta ? 0.9 * (1 - Y) * 0.5 : 0.5)) / largo, dy = (Y - (alta ? 0.18 : 0)) / 0.82;
        const nb = nebbia(X * 3.1 + storto * 2 + 20, Y * (alta ? 1.7 : 3) + 20, n + 7), v = (1 - dx * dx - dy * dy) * 0.95 + (nb - 0.47) * 2.1 - 0.12;
        if (v <= 0) continue;
        const m = Math.min(1, v * 1.15) * 2, z = Math.min(1, Math.floor(m)), f = m - z, k = (j * L + i) * 4, orlo = Math.max(0, Math.min(1, Math.min(1 - Math.abs(X), 1 - Math.abs(Y)) * 7));
        for (let h = 0; h < 3; h++) im.data[k + h] = col[z][h] * (1 - f) + col[z + 1][h] * f;
        im.data[k + 3] = 255 * Math.min(1, v * 3.2) * orlo;
      }
      q.putImageData(im, 0, 0); aloni.set(chiave, c);
    }
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(giro); g.drawImage(aloni.get(chiave), -r * 1.3, -r * 1.3, r * 2.6, r * 2.6); g.restore();
  };
  const forma = (g, punti, col) => { g.fillStyle = col; g.beginPath(); punti.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const tratto = (g, x0, y0, x1, y1, l, col) => { g.strokeStyle = col; g.lineWidth = l; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };

  /* le cose che volano, disegnate con la punta in 0,0 e la coda verso le x negative */
  const COSE = {
    freccia(g) {
      tratto(g, -42, 0, -6, 0, 3.6, '#120d09'); tratto(g, -42, 0, -6, 0, 2, '#9b7b52'); tratto(g, -40, -0.6, -8, -0.6, 0.7, '#dcc296');
      forma(g, [[1, 0], [-9, -4], [-6.5, 0], [-9, 4]], '#120d09'); forma(g, [[0, 0], [-7.5, -2.6], [-5.5, 0], [-7.5, 2.6]], '#c9c6bf');
      for (const s of [-1, 1]) forma(g, [[-31, 0], [-37, 5 * s], [-46, 5 * s], [-41, 0]], s < 0 ? '#d9cfbb' : '#8d8370');
    },
    dardo(g) {
      tratto(g, -26, 0, -5, 0, 5, '#120d09'); tratto(g, -26, 0, -5, 0, 3.2, '#7e6040');
      forma(g, [[2, 0], [-9, -4.6], [-9, 4.6]], '#120d09'); forma(g, [[0, 0], [-8, -3], [-8, 3]], '#bdbab3');
      for (const s of [-1, 1]) forma(g, [[-17, 0], [-23, 4.6 * s], [-28, 4.6 * s], [-26, 0]], '#8f2a24');
    },
    /* giavellotto e lancia: un'asta sola, grossa, collo di ferro lungo e punta a piramide */
    asta(g) {
      tratto(g, -88, 0, -28, 0, 7, '#120d09'); tratto(g, -87, 0, -28, 0, 4.8, '#6f5236'); tratto(g, -86, -1.3, -30, -1.3, 1.1, '#b8935f');
      for (const x of [-58, -53, -48]) tratto(g, x, -2.6, x, 2.6, 2, '#2d2017');
      tratto(g, -30, 0, -8, 0, 5.2, '#120d09'); tratto(g, -30, 0, -8, 0, 3, '#8e8b86');
      forma(g, [[3, 0], [-12, -5.6], [-12, 5.6]], '#120d09'); forma(g, [[0, 0], [-10.5, -3.8], [-10.5, 0]], '#dedbd4'); forma(g, [[0, 0], [-10.5, 3.8], [-10.5, 0]], '#7c7974');
    },
    lama(g) {
      g.translate(-13, 0);
      forma(g, [[17, 0], [3, -4.6], [-4, -4], [-4, 4], [3, 4.6]], '#120d09'); forma(g, [[15, 0], [3, -3], [-3, -2.6], [-3, 0]], '#e6e2da'); forma(g, [[15, 0], [3, 3], [-3, 2.6], [-3, 0]], '#8a8781');
      tratto(g, -4, -5.5, -4, 5.5, 3, '#4a3826'); tratto(g, -6, 0, -13, 0, 4, '#1a120c'); tratto(g, -6, 0, -13, 0, 2.2, '#5e4530');
    },
    scheggia(g, t) {
      for (let i = 0; i < 5; i++) { g.save(); g.translate(-i * 9, Math.sin(i * 2.3) * 7); g.rotate(t / 70 + i); forma(g, [[7, 0], [-4, -3.6], [-6, 3]], '#120d09'); forma(g, [[5.4, 0], [-3, -2.4], [-4.4, 1.8]], i % 2 ? '#e0d6c0' : '#a79a80'); g.restore(); }
    },
    globo(g, t, e, c) {
      g.globalCompositeOperation = 'lighter';
      if (c.elem === 'freddo') {
        luce(g, -8, 0, 26, e.medio, 0.5); g.globalCompositeOperation = 'source-over';
        for (const [y, l, a] of [[0, 34, 1], [-5, 20, 0.8], [5, 23, 0.8]]) forma(g, [[2 - Math.abs(y), y], [-l * 0.4, y - 3.6], [-l, y], [-l * 0.4, y + 3.6]], tinta(y ? e.medio : e.chiaro, a));
        return;
      }
      if (c.elem === 'necrotico') { // buio con un orlo d'osso: non fa luce, la toglie
        g.globalCompositeOperation = 'source-over'; luce(g, -6, 0, 27, e.scuro, 0.95); luce(g, -6, 0, 13, e.scuro, 1);
        g.strokeStyle = tinta(e.chiaro, 0.75); g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-6, 0, 9 + i * 3.4, t / 90 + i * 2, t / 90 + i * 2 + 2.1); g.stroke(); } return;
      }
      if (c.elem === 'acido' || c.elem === 'veleno') {
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = e.scuro; g.beginPath(); g.ellipse(-8, 0, 13, 8.5, 0, 0, TAU); g.fill(); g.fillStyle = e.medio; g.beginPath(); g.ellipse(-7, -1, 10.5, 6.3, 0, 0, TAU); g.fill(); g.fillStyle = tinta(e.chiaro, 0.9); g.beginPath(); g.ellipse(-3, -3, 3.4, 1.8, 0, 0, TAU); g.fill(); return;
      }
      const v = 1 + 0.1 * Math.sin(t / 21);
      g.globalCompositeOperation = 'source-over';
      luce(g, -10, 0, 46, e.scuro, 0.4);
      for (let i = 5; i > 0; i--) { const X = -6 - i * 7.5 * v, Y = Math.sin(t / 26 + i * 1.7) * i * 0.9, r = 16 - i * 1.7; if (c.elem === 'fuoco') vampa(g, i, X, Y, r, i > 2 ? FIAMMA : VIVA, -Math.PI / 2 + Math.sin(t / 50 + i) * 0.3, 0.8 - i * 0.09); else cuore(g, X, Y, r, e, 0.62 - i * 0.08); } // coda di fiammelle che si assottiglia
      cuore(g, -4, 0, 18 * v, e);
    },
    onde(g, t, e) {
      g.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const r = 10 + i * 8 + (t / 22) % 8; g.strokeStyle = tinta(i % 2 ? e.medio : e.chiaro, 0.85 - i * 0.18); g.lineWidth = 3.6 - i * 0.6; g.beginPath(); g.arc(-r * 0.8 - 4, 0, r, -0.85, 0.85); g.stroke(); }
    }
  };
  /* scia: una particella che resta indietro */
  function scia(c, x, y, k) {
    const e = ELEMENTI[c.elem], P = V().pezzi;
    if (!e) { if (c.cosa === 'asta') return; return; }
    if (c.elem === 'fuoco') { P.brace(x + rnd(-4, 4) * k, y + rnd(-4, 4) * k, Math.random() < 0.4 ? e.chiaro : e.medio, k); if (Math.random() < 0.35) P.fumo(x, y, 'rgba(52,28,15,', 9 * k, 0.5); }
    else if (c.elem === 'necrotico') P.fumo(x, y, 'rgba(16,12,18,', 10 * k, 1);
    else if (c.elem === 'freddo') P.fumo(x, y, 'rgba(190,214,224,', 8 * k, 0.45);
    else P.brace(x + rnd(-3, 3) * k, y + rnd(-3, 3) * k, e.medio, k * 0.8);
  }

  /* un colpo che vola da «da» ad «a». Se manca prosegue oltre il bersaglio; se è parato si ferma sull'armatura e rimbalza */
  function vola(c, da, a, k, esito, fine) {
    const e = ELEMENTI[c.elem], ms = voloMs(c), L = Math.hypot(a.x - da.x, a.y - da.y) || 1;
    const ux = (a.x - da.x) / L, uy = (a.y - da.y) / L;
    if (c.cosa === 'raggio') return raggio(c, da, a, k, esito, ms, fine);
    if (c.cosa === 'folgore') return folgore(da, a, k, e, ms, fine);
    if (c.cosa === 'dallalto') return dallalto(a, k, e, ms, fine);
    const oltre = esito === 'mancato' ? 1 + (70 * k) / L + 0.12 : 1;
    const arco = { asta: 0.17, lama: 0.09, scheggia: 0.1, freccia: 0.035 }[c.cosa] || (c.elem === 'fuoco' || c.elem === 'acido' ? 0.07 : 0.02), alto = Math.min(L * arco, 90 * k);
    const lato = esito === 'mancato' ? 16 * k : 0;
    const dove = (u) => { const p = Math.max(0, u - 1); return [da.x + (a.x - da.x) * u - uy * lato * Math.min(1, u), da.y + (a.y - da.y) * u + ux * lato * Math.min(1, u) - 4 * alto * u * (1 - Math.min(1, u)) + p * L * 0.35]; };
    let arrivato = false;
    V().aggiungi({ ms: ms * oltre, disegna(g, t, dt) {
      const u = t / ms;
      if (!arrivato && u >= 1) { arrivato = true; fine && fine(); }
      const [x, y] = dove(u), [x0, y0] = dove(Math.max(0, u - 0.03)), [x1, y1] = dove(u + 0.01);
      const via = u > 1 ? Math.max(0, 1 - (u - 1) / Math.max(0.01, oltre - 1)) : 1;
      if (e) for (let i = 0; i < Math.min(4, Math.ceil(dt / 14)); i++) scia(c, x - ux * i * 5 * k, y - uy * i * 5 * k, k);
      else { // filo d'aria dietro l'arma
        const [qx, qy] = dove(Math.max(0, u - (c.cosa === 'asta' ? 0.2 : 0.34))), s = g.createLinearGradient(x, y, qx, qy);
        s.addColorStop(0, `rgba(240,230,210,${0.42 * via})`); s.addColorStop(1, 'rgba(240,230,210,0)');
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; tratto(g, x, y, qx, qy, 3.4 * k, s); g.globalCompositeOperation = 'source-over';
      }
      g.globalAlpha = via; g.translate(x, y); g.scale(k, k); g.rotate(Math.atan2(y1 - y0, x1 - x0));
      if (c.cosa === 'lama') { g.translate(-10, 0); g.rotate(t / 34); g.translate(10, 0); }
      const piu = { freccia: 1.3, dardo: 1.35, lama: 1.4 }[c.cosa]; if (piu) g.scale(piu, piu);
      COSE[c.cosa](g, t, e, c);
    } });
    if (esito === 'colpo' && ['freccia', 'dardo', 'asta'].includes(c.cosa)) V().aggiungi({ dopo: ms, ms: 520, disegna(g, t) { // resta piantata un attimo e trema
      const ang = Math.atan2(dove(1)[1] - dove(0.96)[1], dove(1)[0] - dove(0.96)[0]);
      g.globalAlpha = t < 330 ? 1 : 1 - (t - 330) / 190; g.translate(a.x + ux * 7 * k, a.y + uy * 7 * k); g.scale(k, k); g.rotate(ang + 0.09 * Math.sin(t / 17) * Math.exp(-t / 120)); COSE[c.cosa](g, t);
    } });
    return ms;
  }
  function raggio(c, da, a, k, esito, ms, fine) {
    const e = ELEMENTI[c.elem], q = esito === 'mancato' ? 1.25 : 1, X = da.x + (a.x - da.x) * q + (q > 1 ? 14 * k : 0), Y = da.y + (a.y - da.y) * q;
    let detto = false;
    V().aggiungi({ ms: ms + 260, disegna(g, t) {
      const u = Math.min(1, t / ms), x = da.x + (X - da.x) * u, y = da.y + (Y - da.y) * u, via = t > ms ? 1 - (t - ms) / 260 : 1;
      if (u === 1 && !detto) { detto = true; fine && fine(); }
      const ang = Math.atan2(Y - da.y, X - da.x), L = Math.hypot(x - da.x, y - da.y);
      g.globalAlpha = 0.34 * via; tratto(g, da.x, da.y, x, y, 11 * k, e.scuro); g.globalAlpha = 0.3 * via; tratto(g, da.x, da.y, x, y, 4 * k, e.medio);
      g.globalAlpha = via; g.translate(da.x, da.y); g.rotate(ang);
      for (let i = 0; i * 15 * k < L; i++) { // un flusso di schegge, non un tubo di luce
        const q = ((i * 15 * k + t * 0.75 * k) % Math.max(1, L)), s = Math.sin(i * 7.3), y0 = s * 5 * k * (0.5 + q / Math.max(1, L)), h = (9 + 7 * Math.abs(Math.sin(i * 3.1))) * k;
        forma(g, [[q + h, y0], [q, y0 - 2.3 * k], [q - h * 0.8, y0], [q, y0 + 2.3 * k]], tinta(i % 3 ? e.medio : e.chiaro, 0.9));
      }
      luce(g, L, 0, 20 * k, e.chiaro, 0.55);
    } });
    return ms;
  }
  function folgore(da, a, k, e, ms, fine) {
    const rami = [0, 1, 2].map((r) => { const n = 9, p = []; for (let i = 0; i <= n; i++) { const u = i / n, s = i && i < n ? (r ? 26 : 15) * k : 0; p.push([da.x + (a.x - da.x) * u + rnd(-s, s), da.y + (a.y - da.y) * u + rnd(-s, s)]); } return p; });
    let detto = false;
    V().aggiungi({ ms: ms + 230, disegna(g, t) {
      if (t >= ms && !detto) { detto = true; fine && fine(); }
      const via = t > ms ? 1 - (t - ms) / 230 : 1, n = Math.ceil(fra(t / ms, 0, 1) * 9), batte = Math.sin(t / 13) > -0.4 ? 1 : 0.35;
      g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
      rami.forEach((p, r) => { for (const [l, col, al] of [[r ? 5 : 13, e.scuro, 0.5], [r ? 1.6 : 5, e.medio, 0.8], [r ? 0.8 : 2, e.chiaro, 1]]) { g.globalAlpha = al * via * batte; g.strokeStyle = col; g.lineWidth = l * k; g.beginPath(); p.slice(0, n + 1).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } });
    } });
    return ms;
  }
  /* luce che cade sul bersaglio */
  function dallalto(a, k, e, ms, fine) {
    let detto = false;
    V().aggiungi({ ms: ms + 420, disegna(g, t) {
      if (t >= ms && !detto) { detto = true; fine && fine(); }
      const u = Math.min(1, t / ms), via = t > ms ? 1 - (t - ms) / 420 : 1, alto = 230 * k, giu = a.y + 34 * k, y = giu - alto + alto * u * u, l = (t > ms ? 34 - 20 * (1 - via) : 13 + 9 * u) * k;
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = via;
      const s = g.createLinearGradient(0, giu - alto, 0, y); s.addColorStop(0, tinta(e.medio, 0)); s.addColorStop(1, tinta(e.medio, 0.75)); forma(g, [[a.x - l * 0.5, giu - alto], [a.x + l * 0.5, giu - alto], [a.x + l, y], [a.x - l, y]], s);
      const c = g.createLinearGradient(0, giu - alto, 0, y); c.addColorStop(0, tinta(e.chiaro, 0)); c.addColorStop(1, tinta(e.chiaro, 0.95)); forma(g, [[a.x - l * 0.14, giu - alto], [a.x + l * 0.14, giu - alto], [a.x + l * 0.36, y], [a.x - l * 0.36, y]], c);
      if (t > ms) { g.save(); g.translate(a.x, giu); g.scale(1, 0.45); luce(g, 0, 0, 62 * k, e.medio, 0.7); g.restore(); }
    } });
    return ms;
  }

  /* segni dei colpi ravvicinati: partono dalla parte di chi colpisce e attraversano il bersaglio */
  const mezzaluna = (g, R, spesso, a0, a1, col) => { // piena al centro, a punta agli estremi
    const n = 18, fuori = [], dentro = [];
    for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u, s = spesso * Math.sin(Math.PI * Math.pow(u, 1.5)); fuori.push([Math.cos(a) * (R + s * 0.35), Math.sin(a) * (R + s * 0.35)]); dentro.unshift([Math.cos(a) * (R - s * 0.65), Math.sin(a) * (R - s * 0.65)]); }
    forma(g, fuori.concat(dentro), col);
  };
  function segna(c, da, a, k, esito, crit) {
    const ang = Math.atan2(a.y - da.y, a.x - da.x), via = esito === 'mancato', verso = Math.cos(ang) < 0 ? -1 : 1, G = k * (crit ? 1.45 : 1), e = ELEMENTI[c.elem];
    const osso = e ? e.chiaro : '#fff6e2', ombra = e ? e.medio : '#c9b793', forza = via ? 0.45 : 1;
    const DISEGNI = {
      taglio(g, t) { // un arco dalla spalla al fianco
        const u = fra(t / 130, 0, 1), f = t > 110 ? 1 - (t - 110) / 190 : 1, testa = -2 + 2.9 * (1 - Math.pow(1 - u, 2)), coda = Math.max(-2, testa - 2.3 * Math.max(0.35, f));
        g.translate(a.x - Math.cos(ang) * 26 * G, a.y - Math.sin(ang) * 26 * G - (via ? 14 * k : 0)); g.scale(verso, 1); g.rotate(verso * Math.sin(ang) * 0.35);
        // la lama lascia un velo che si spegne verso la coda; il filo acceso è solo sul bordo esterno, vicino alla punta
        const velo = (r0, r1, tono, forte) => { const c = g.createRadialGradient(0, 0, r0, 0, 0, r1); c.addColorStop(0, tinta(tono, 0)); c.addColorStop(0.72, tinta(tono, forte)); c.addColorStop(1, tinta(tono, 0)); return c; };
        g.globalCompositeOperation = 'lighter';
        for (const [q, forte] of [[1, 0.16], [0.66, 0.22], [0.36, 0.34]]) { g.globalAlpha = f * forza; mezzaluna(g, 45 * G, 34 * G, testa - (testa - coda) * q, testa, velo(16 * G, 60 * G, ombra, forte)); }
        g.globalAlpha = f * forza; mezzaluna(g, 50 * G, 7 * G, testa - (testa - coda) * 0.7, testa, velo(42 * G, 55 * G, osso, 0.9));
        g.globalAlpha = f * f * forza; mezzaluna(g, 51 * G, 3 * G, testa - (testa - coda) * 0.38, testa, '#fffdf6');
      },
      punta(g, t) { // una stoccata dritta: sottile, attraversa
        const u = fra(t / 90, 0, 1), f = t > 100 ? 1 - (t - 100) / 200 : 1, L = 92 * G;
        g.translate(a.x, a.y - (via ? 16 * k : 0)); g.rotate(ang); const x1 = -L * 0.75 + L * 1.3 * u, x0 = Math.max(-L * 0.75, x1 - L * (0.5 + 0.5 * f));
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * f * forza; forma(g, [[x0, 0], [x1 - 16 * G, -8 * G * f], [x1, 0], [x1 - 16 * G, 8 * G * f]], ombra);
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = f * forza; forma(g, [[x0, 0], [x1 - 12 * G, -3 * G * f], [x1, 0], [x1 - 12 * G, 3 * G * f]], osso);
      },
      botta(g, t) { // calata dall'alto: largo, pesante
        const u = fra(t / 100, 0, 1), f = t > 100 ? 1 - (t - 100) / 200 : 1, testa = -1.9 + 1.75 * u * u, coda = Math.max(-1.9, testa - 1.25 * Math.max(0.3, f));
        g.translate(a.x - verso * 44 * G, a.y + 14 * G); g.scale(verso, 1);
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.42 * f * forza; mezzaluna(g, 54 * G, 44 * G, coda, testa, ombra);
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.8 * f * forza; mezzaluna(g, 60 * G, 15 * G, coda + 0.1, testa, osso);
      },
      artigli(g, t) {
        const f = t > 120 ? 1 - (t - 120) / 200 : 1;
        g.translate(a.x, a.y); g.scale(verso, 1); g.globalAlpha = f * forza;
        for (let i = 0; i < 3; i++) { const u = fra((t - i * 18) / 90, 0, 1); if (!u) continue; const x = -14 + i * 15, y0 = -34, y1 = y0 + 68 * u, q = (y) => (x + 12 - (y - y0) * 0.36) * G; const larga = 4.2 * G; forma(g, [[q(y0), y0 * G], [q((y0 + y1) / 2) + larga, ((y0 + y1) / 2) * G], [q(y1), y1 * G], [q((y0 + y1) / 2) - larga * 0.4, ((y0 + y1) / 2) * G]], e ? e.chiaro : '#a3141c'); }
      },
      morso(g, t) { // due archi che si chiudono come mascelle, con i solchi dei denti: niente dentiera disegnata
        const u = fra(t / 95, 0, 1), f = t > 130 ? 1 - (t - 130) / 180 : 1, apre = 34 * (1 - u * u);
        g.translate(a.x, a.y); g.scale(G, G); g.globalAlpha = f * forza;
        for (const s of [-1, 1]) {
          g.save(); g.translate(0, s * (apre - 22)); g.scale(1.15, s * 0.62); g.globalAlpha = f * forza * 0.9; mezzaluna(g, 34, 10, 0.35, Math.PI - 0.35, osso); g.restore();
          for (const x of [-19, -7, 6, 18]) { const y = s * (apre + 1 - Math.abs(x) * 0.25), h = 15 - Math.abs(x) * 0.2; forma(g, [[x - 2.2, y], [x + 2.2, y], [x + 0.6, y - s * h * u]], e ? e.medio : '#a3141c'); }
        }
      }
    };
    V().aggiungi({ ms: 320, disegna: DISEGNI[c.segno] || DISEGNI.botta });
  }

  /* quello che succede quando il colpo arriva: dipende da che cosa ha colpito, e tutto va dalla parte opposta a chi attacca */
  function scoppia(c, da, a, k, esito, crit) {
    const P = V().pezzi, e = ELEMENTI[c.elem], ang = da ? Math.atan2(a.y - da.y, a.x - da.x) : -Math.PI / 2, q = crit ? 1.5 : 1;
    if (esito === 'mancato') { suona('mancato', 0.8); return; }
    if (esito === 'parata') {
      const x = a.x - Math.cos(ang) * 16 * k, y = a.y - Math.sin(ang) * 12 * k;
      P.impatto(x, y, 22 * k, '#fff3da', 0); P.spruzzo(x, y, 18, ang + Math.PI, 0.9, '#f3e3bd', 8 * k); suona('scudo', 0.8); return;
    }
    if (e) {
      const F = { fuoco: 30, fulmine: 24, radioso: 24 }[c.elem] || 16;
      V().aggiungi({ ms: 380, disegna(g, t) { const u = t / 380, r = (30 + 40 * (1 - Math.pow(1 - u, 3))) * k * q; if (c.elem === 'necrotico') { g.globalAlpha = 1 - u; luce(g, a.x, a.y, r, e.scuro, 0.95); } else { g.globalAlpha = (1 - u) * (1 - u); if (c.elem === 'fuoco') vampa(g, 2, a.x, a.y, r, u < 0.35 ? VIVA : FIAMMA, 0); else cuore(g, a.x, a.y, r, e, 0.9); } } });
      for (let i = 0; i < F * q; i++) P.brace(a.x + rnd(-9, 9) * k, a.y + rnd(-12, 12) * k, Math.random() < 0.4 ? e.chiaro : e.medio, k * 1.5, 3.4 * k);
      if (['fuoco', 'necrotico', 'acido', 'veleno'].includes(c.elem)) for (let i = 0; i < 6; i++) P.fumo(a.x + rnd(-14, 14) * k, a.y + rnd(-14, 14) * k, c.elem === 'fuoco' ? 'rgba(52,28,15,' : c.elem === 'necrotico' ? 'rgba(14,10,16,' : 'rgba(70,78,30,', 17 * k, 0.8);
      if (c.elem === 'freddo') for (let i = 0; i < 9; i++) P.scheggia(a.x, a.y, ang + rnd(-1.2, 1.2), rnd(3, 7) * k, i % 2 ? e.chiaro : e.medio, rnd(4, 9) * k);
      if (c.elem === 'tuono' || c.elem === 'psichico') for (const i of [0, 1, 2]) V().aggiungi({ dopo: i * 70, ms: 360, disegna(g, t) { const u = t / 360; g.globalAlpha = 1 - u; g.strokeStyle = e.medio; g.lineWidth = 5 * k * (1 - u) + 0.6; g.beginPath(); g.ellipse(a.x, a.y, (14 + 58 * u) * k, (10 + 36 * u) * k, 0, 0, TAU); g.stroke(); } });
      suona(c.elem === 'fulmine' || c.elem === 'tuono' ? 'colpo_duro' : 'magia', 0.75);
    }
    if (!e || c.come === 'mischia') {
      P.sangue(a.x, a.y, Math.round((c.segno === 'botta' ? 8 : 15) * q), ang);
      P.spruzzo(a.x, a.y, 9, ang, 0.8, '#e9ddc4', 6 * k);
      if (c.segno === 'botta' || c.cosa === 'asta') { P.anello(a.x, a.y + 40 * k, 46 * k * q, 'rgba(226,214,190,', 6 * k, 20); P.polvere(a.x, a.y + 44 * k, 9); }
      if (!e) suona(c.segno === 'botta' ? 'colpo_duro' : 'colpo_lama', 0.9);
    }
    if (crit) P.impatto(a.x, a.y, 46 * k, e ? e.chiaro : '#fff3da', 20);
    P.scuoti((c.segno === 'botta' ? 0.8 : 0.45) * q);
  }

  /* Un colpo intero. da, a: petto di chi colpisce e di chi riceve, sullo schermo; k: grandezza di una casella rispetto a 80 px.
     Si chiama «anticipo» millisecondi prima dell'impatto. */
  function mostra(c, { da, a, k = 1, esito = 'colpo', crit = false }) {
    if (!c || !V() || !V().aggiungi || !a) return false;
    const fine = () => scoppia(c, da, a, k, esito, crit);
    if (c.come === 'volo' && da) { if (ELEMENTI[c.elem]) suona('magia', 0.5); vola(c, da, a, k, esito, fine); return true; }
    if (c.come === 'mischia' && da) { segna(c, da, a, k, esito, crit); setTimeout(fine, SEGNO_MS); return true; }
    fine();
    return true;
  }

  /* magia ad area: caselle = punti dello schermo dentro la zona. Il fuoco corre dal centro (o da chi lancia) verso l'esterno */
  const ZONE = { fiato_forgia: 'fuoco', palla_fuoco: 'fuoco', muro_fuoco: 'fuoco', mani_brucianti: 'fuoco', onda_tonante: 'tuono', spiriti_guardiani: 'radioso' };
  const VIVA = { chiaro: '#ffe9ae', medio: '#f59a3a', scuro: '#c04a16' }, FUMO = { fumo: true, chiaro: '#3a251a', medio: '#2a1a12', scuro: '#1b110c' };
  const FIAMMA = { chiaro: '#f6a04a', medio: '#d8601f', scuro: '#6d200c' }, BRACE = { chiaro: '#c9551d', medio: '#93300f', scuro: '#3a1208' };
  function zona(elem, centro, caselle, k) {
    const e = ELEMENTI[elem], P = V() && V().pezzi;
    if (!e || !P) return false;
    const lon = (p) => Math.hypot(p.x - centro.x, (p.y - centro.y) * 1.5), max = Math.max(1, ...caselle.map(lon));
    for (const p of caselle) {
      const d = lon(p) / max, dopo = d * 300;
      V().aggiungi({ dopo, ms: 700, disegna(g, t) { // il pavimento si accende e si spegne
        const u = t / 700, f = u < 0.14 ? u / 0.14 : 1 - (u - 0.14) / 0.86;
        g.translate(p.x, p.y); g.scale(1, 0.55); g.globalAlpha = f * 0.75; luce(g, 0, 0, 62 * k, e.scuro, 0.9); luce(g, 0, 0, 34 * k, e.medio, 0.6);
      } });
      if (elem === 'fuoco') for (let i = 0; i < 2; i++) { // vampate piene: nascono chiare, si gonfiano salendo e finiscono in fumo
        const x = p.x + rnd(-26, 26) * k, y = p.y + rnd(-10, 12) * k, r0 = rnd(30, 46) * k, su = rnd(22, 52) * k, n = Math.floor(rnd(0, 40)), giro = rnd(-14, 14) * k, vita = rnd(420, 720);
        V().aggiungi({ dopo: dopo + i * 45, ms: vita, disegna(g, t) {
          const u = t / vita, r = r0 * (0.6 + 1.5 * Math.pow(u, 0.6)), X = x + giro * u, Y = y - su * u - r * 0.4;
          if (u < 0.7) { g.globalAlpha = Math.min(1, u * 8) * (1 - u / 0.7) * 0.95; vampa(g, i + n, X, Y, r, u < 0.13 ? VIVA : u < 0.42 ? FIAMMA : BRACE, giro * 0.012); }
          if (u > 0.3) { g.globalAlpha = 0.32 * Math.sin(Math.PI * (u - 0.3) / 0.7); vampa(g, i + n + 1, X, Y - 6 * k, r * 1.1, FUMO, giro * 0.03 + u * 0.4); }
        } });
      }
      else if (elem === 'radioso') V().aggiungi({ dopo, ms: 700, disegna(g, t) { const f = Math.sin(Math.PI * t / 700), s = g.createLinearGradient(0, p.y - 95 * k, 0, p.y); s.addColorStop(0, tinta(e.medio, 0)); s.addColorStop(1, tinta(e.medio, 0.5)); g.globalAlpha = f; forma(g, [[p.x - 4 * k, p.y - 95 * k], [p.x + 4 * k, p.y - 95 * k], [p.x + 13 * k, p.y], [p.x - 13 * k, p.y]], s); } });
      else V().aggiungi({ dopo, ms: 520, disegna(g, t) { const u = t / 520; g.globalAlpha = (1 - u) * 0.85; g.strokeStyle = e.chiaro; g.lineWidth = 3.4 * k * (1 - u) + 0.4; g.beginPath(); g.ellipse(p.x, p.y, 44 * k * u + 5, 22 * k * u + 3, 0, 0, TAU); g.stroke(); if (t < 40) P.fumo(p.x + rnd(-14, 14) * k, p.y, 'rgba(120,114,104,', 10 * k, 1.2); } });
    }
    if (elem === 'fuoco') V().aggiungi({ ms: 420, disegna(g, t) { const u = t / 420; g.globalAlpha = (1 - u) * (1 - u); const r = (40 + 95 * Math.pow(u, 0.5)) * k; cuore(g, centro.x, centro.y - 18 * k, r, FIAMMA, 0.7); vampa(g, 1, centro.x, centro.y - 18 * k, r * 1.1, VIVA, 0); } });
    P.scuoti(elem === 'radioso' ? 0.3 : 1.3);
    suona(elem === 'radioso' ? 'magia' : 'colpo_duro', 0.9);
    return true;
  }

  /* la magia ad area lanciata lontano: un globo che va dalla mano al centro della zona */
  const lancia = (elem, da, a, k, ms) => { if (!V() || !da || !a) return; const c = { come: 'volo', cosa: 'globo', elem, dist: 1 }, e = ELEMENTI[elem], L = Math.hypot(a.x - da.x, a.y - da.y), alto = Math.min(90 * k, L * 0.16); suona('magia', 0.6);
    V().aggiungi({ ms, disegna(g, t) { const u = t / ms, x = da.x + (a.x - da.x) * u, y = da.y + (a.y - da.y) * u - 4 * alto * u * (1 - u); scia(c, x, y, k * 1.2); g.translate(x, y); g.scale(k * 1.35, k * 1.35); g.rotate(Math.atan2((a.y - da.y) - 4 * alto * (1 - 2 * u), a.x - da.x)); COSE.globo(g, t, e, c); } }); };

  const API = { lancia, ELEMENTI, VOLA, MAGIE, ZONE, SEGNO_MS, aspetto, voloMs, anticipo, gesto, mostra, zona };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_COLPI4 = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
