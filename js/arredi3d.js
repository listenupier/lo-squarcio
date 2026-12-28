/* Il Baratro — Arredi 3D del tabellone: dove stanno, come si fondono in una sola mesh, com'è il pavimento.
   I modelli sono originali, fatti con scripts/arredi3d (Blender) e salvati in art/arredi/strato_NN.js.
   Gli arredi non cambiano le regole: le caselle piene restano quelle di mapgen, qui si decide solo che aspetto hanno. */
(function (root) {
  'use strict';

  const VERSIONE = '20261228a';
  const stile = () => root.SQ_STILE3D || (typeof require !== 'undefined' ? require('./stile3d.js') : null);
  const ANELLO = 6; // caselle di scenario disegnate attorno al tabellone
  /* luce e materia di ogni strato: pietra quasi neutra, un solo accento spento per strato */
  const AMBIENTI = [
    { tinta: 0xfff6ea, sole: 0xf2e6d6, luce: 0xffa257, pericolo: 'voragine', colore: '#0a0908' },
    { tinta: 0xf7f5e4, sole: 0xeeead2, luce: 0xf0d48a, pericolo: 'voragine', colore: '#0a0a08' },
    { tinta: 0xeef4e6, sole: 0xdde6d2, luce: 0xb9d89a, pericolo: 'acqua', colore: '#12170f' },
    { tinta: 0xf4f3f4, sole: 0xe6e5e8, luce: 0xe9e4da, pericolo: 'voragine', colore: '#1b1b1d', nebbia: 0x7c7c82, foschia: 0.62 },
    { tinta: 0xe9eeec, sole: 0xd3dbd8, luce: 0xf0c987, pericolo: 'acqua', colore: '#0b1011', nebbia: 0x3d4745, foschia: 0.4 },
    { tinta: 0xfaf0e6, sole: 0xe8dccf, luce: 0xff8a3c, pericolo: 'voragine', colore: '#0a0807' },
    { tinta: 0xf1edf5, sole: 0xe2dce8, luce: 0xcfc3e6, pericolo: 'voragine', colore: '#0b0a0d', nebbia: 0x3a3640, foschia: 0.3 },
    { tinta: 0xe8f2ea, sole: 0xcfe0d4, luce: 0x7fd6b0, pericolo: 'acqua', colore: '#08110d', nebbia: 0x34473d, foschia: 0.42 },
    { tinta: 0xf8ebea, sole: 0xe8d4d2, luce: 0xff7a5c, pericolo: 'sangue', colore: '#1f0709' },
    { tinta: 0xf8f4e6, sole: 0xebe4cf, luce: 0xf2d79a, pericolo: 'voragine', colore: '#0a0a08' },
    { tinta: 0xf2f3e2, sole: 0xdfe0c6, luce: 0xcdd68a, pericolo: 'acqua', colore: '#14150c', nebbia: 0x3b3d2a, foschia: 0.32 },
    { tinta: 0xfbe9e4, sole: 0xeccfc6, luce: 0xff5a3a, pericolo: 'brace', colore: '#1a0505', nebbia: 0x5a1712, foschia: 0.45 }
  ];
  const strato = (s) => Math.max(0, Math.min(11, s | 0));

  function semeDa(testo) {
    let h = 2166136261;
    for (const ch of String(testo)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Dove va ogni pezzo. Pura e ripetibile: stessa mappa, stessi arredi.
     modelli: [{n, uso, peso, base}]; ritorna [{m, x, z, r, s}] in coordinate del tabellone (centro = 0,0). */
  function disponi(mappa, modelli, opz = {}) {
    const cols = mappa.cols, rows = mappa.rows, celle = mappa.celle || [];
    const rnd = semeDa((mappa.id || 'mappa') + ':' + cols + 'x' + rows);
    const densita = opz.densita ?? 1;
    const per = {};
    (modelli || []).forEach((m, i) => { (per[m.uso] = per[m.uso] || []).push({ ...m, i }); });
    // un argano o una bilancia che si possono usare devono essere gli unici in campo: gli altri non si mettono a caso
    const unici = new Set((mappa.oggetti || []).map((o) => o.tipo));
    const suMisura = {};
    for (const n of unici) { suMisura[n] = (per.blocco2 || []).find((m) => m.n === n); if ((per.blocco2 || []).length > 1) per.blocco2 = per.blocco2.filter((m) => m.n !== n); }
    const ultimi = {};
    const pesca = (uso) => { // a peso, evitando due pezzi uguali di fila
      let l = per[uso];
      if (!l || !l.length) return null;
      if (l.length > 1) l = l.filter((m) => m.i !== ultimi[uso]);
      let q = rnd() * l.reduce((t, m) => t + (m.peso || 1), 0);
      const m = l.find((x) => (q -= x.peso || 1) <= 0) || l[l.length - 1];
      ultimi[uso] = m.i;
      return m;
    };
    const out = [];
    const metti = (m, x, z, r = 0, s = 1, y = 0) => { if (m && y !== null) out.push({ m: m.i, uso: m.uso, x, z, r, s, y }); };
    const X = (x) => x - (cols - 1) / 2, Z = (y) => y - (rows - 1) / 2;
    const cella = (x, y) => (celle[y] ? celle[y][x] : undefined);

    // 1. caselle piene: coppie affiancate con un pezzo lungo, le altre con un pezzo singolo
    const fatte = new Set();
    for (const o of mappa.oggetti || []) {
      const [a, b] = o.celle, oriz = a.y === b.y;
      fatte.add(a.x + ',' + a.y).add(b.x + ',' + b.y);
      metti(suMisura[o.tipo] || pesca('blocco2'), (X(a.x) + X(b.x)) / 2, (Z(a.y) + Z(b.y)) / 2, oriz ? 0 : Math.PI / 2);
    }
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (cella(x, y) !== 1 || fatte.has(x + ',' + y)) continue;
      const libera = (a, b) => cella(a, b) === 1 && !fatte.has(a + ',' + b);
      if (per.blocco2 && rnd() < 0.8 && (libera(x + 1, y) || libera(x, y + 1))) {
        const oriz = libera(x + 1, y);
        fatte.add(x + ',' + y).add((oriz ? x + 1 : x) + ',' + (oriz ? y : y + 1));
        metti(pesca('blocco2'), X(x) + (oriz ? 0.5 : 0), Z(y) + (oriz ? 0 : 0.5), oriz ? 0 : Math.PI / 2);
        continue;
      }
      fatte.add(x + ',' + y);
      metti(pesca('blocco'), X(x), Z(y), Math.floor(rnd() * 2) * Math.PI / 2 + (rnd() - 0.5) * 0.12);
    }
    // 2. caselle pericolose e a terra: solo pezzi bassi, verso gli angoli, mai a coprire la casella
    const luci = new Set((mappa.luci || []).map((l) => Math.floor(l.x) + ',' + Math.floor(l.y)));
    const ingombre = mappa.difficile ? new Set(mappa.difficile) : null;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = cella(x, y);
      if (c === 2 && rnd() < 0.6) metti(pesca('pozza'), X(x) + (rnd() - 0.5) * 0.2, Z(y) + (rnd() - 0.5) * 0.2, rnd() * 6.283, 0.85 + rnd() * 0.2, opz.specchio); // specchio: quota del liquido; null = sotto c'è il vuoto, niente può starci
      if (c !== 0) continue;
      // v4: il lampione sta nell'angolo lontano della casella, così non copre chi ci sale
      if (luci.has(x + ',' + y)) { const q = opz.vista ? -0.33 : 0; metti(pesca('luce'), X(x) + q, Z(y) + q, 0); continue; }
      // dove la mappa ha caselle ingombre i pezzi a terra stanno solo lì: si vede dove il passo costa doppio
      if (ingombre) {
        if (ingombre.has(x + ',' + y)) for (const [dx, dz] of [[-0.2, -0.17], [0.2, 0.18]]) metti(pesca('minuto'), X(x) + dx, Z(y) + dz, rnd() * 6.283, 1.05 + rnd() * 0.3);
        continue;
      }
      if (rnd() < (opz.vista ? 0.2 : 0.42) * densita) {
        const a = Math.floor(rnd() * 4), k = opz.vista ? 0.3 : 0.2;
        metti(pesca('minuto'), X(x) + (a % 2 ? k : -k), Z(y) + (a > 1 ? k : -k), rnd() * 6.283, 0.75 + rnd() * 0.35);
      }
    }
    // 3. scenario: alto dietro (nord e ovest, lontano dalla camera), basso davanti (sud ed est)
    const mx = cols / 2, mz = rows / 2;
    const fila = (uso, da, a, dist, passo, posa) => {
      for (let q = da; q < a;) {
        const m = pesca(uso);
        if (!m) return;
        const b = (m.base || 1) * (0.94 + rnd() * 0.16);
        posa(m, q + b / 2, dist + rnd() * 0.5, b / (m.base || 1));
        q += b + passo * (0.4 + rnd());
      }
    };
    if (opz.vista) { // telecamera v4: alto sul lato lontano, basso ai fianchi, niente davanti a chi guarda
      const ov = opz.vista === 'ovest', L = ov ? mz : mx, P = ov ? mx : mz;
      const su = (q, d) => (ov ? [d, q] : [q, -d]);
      const r0 = ov ? Math.PI / 2 : 0;
      for (const [dist, passo, s0] of [[0.95, 0.35, 1], [3.2, 0.7, 1.15]]) {
        fila('fondo', -L - 2.5, L + 2.5, dist, passo / densita, (m, q, d, s) => metti(m, ...su(q, P + d + 0.3), r0 + (rnd() - 0.5) * 0.12, s * s0));
        for (const lato of [-1, 1]) fila('bordo', -P, P - 1, dist, 0.9 / densita, (m, q, d, s) => metti(m, ...su(lato * (L + d + 0.45), q), rnd() * 6.283, s * s0));
      }
      return out;
    }
    fila('fondo', -mx - 0.5, mx + 1.5, 0.95, 0.35 / densita, (m, q, d, s) => metti(m, q, -mz - d - 0.3, (rnd() - 0.5) * 0.12, s));
    fila('fondo', -mz - 0.2, mz + 1.5, 0.95, 0.35 / densita, (m, q, d, s) => metti(m, -mx - d - 0.3, q, Math.PI / 2 + (rnd() - 0.5) * 0.12, s));
    fila('bordo', -mx, mx + 1, 0.95, 0.9 / densita, (m, q, d, s) => metti(m, q, mz + d + 0.35, rnd() * 6.283, s));
    fila('bordo', -mz, mz + 1, 0.95, 0.9 / densita, (m, q, d, s) => metti(m, mx + d + 0.35, q, rnd() * 6.283, s));
    if (densita >= 1) {
      fila('fondo', -mx - 3, mx + 3, 3.4, 0.7, (m, q, d, s) => metti(m, q, -mz - d - 0.3, (rnd() - 0.5) * 0.3, s * 1.15));
      fila('fondo', -mz - 1, mz + 3, 3.4, 0.7, (m, q, d, s) => metti(m, -mx - d - 0.3, q, Math.PI / 2 + (rnd() - 0.5) * 0.3, s * 1.15));
      fila('bordo', -mx, mx + 3, 2.9, 1.2, (m, q, d, s) => metti(m, q, mz + d, rnd() * 6.283, s * 1.15));
      fila('bordo', -mz, mz + 3, 2.9, 1.2, (m, q, d, s) => metti(m, mx + d, q, rnd() * 6.283, s * 1.15));
    }
    return out;
  }

  /* ---------- caricamento ---------- */
  const pronti = {}, attese = {};
  /* geometria stretta con meshoptimizer (lib/meshopt_decoder.js, 1.3.0): le uniche righe che lo conoscono sono queste due funzioni.
     Un vertice stretto: posizione Int16×3, atlante Uint16×2, normale Int8×3, lume Uint8, due byte vuoti */
  const PASSO_VERTICE = 16;
  const meshopt = () => (typeof module !== 'undefined' && module.exports ? require('../lib/meshopt_decoder.js') : root.MeshoptDecoder);
  const pronto3d = () => (meshopt() ? meshopt().ready : Promise.resolve());
  function apriStretto(m, u8, o) {
    const D = meshopt(), b = new Uint8Array(m.v * PASSO_VERTICE), ind = new Uint16Array(m.i), vista = new DataView(b.buffer);
    D.decodeVertexBuffer(b, m.v, PASSO_VERTICE, u8.subarray(o, o + m.cv));
    D.decodeIndexBuffer(new Uint8Array(ind.buffer), m.i, 2, u8.subarray(o + m.cv, o + m.cv + m.ci));
    const pos = new Int16Array(m.v * 3), uv = new Uint16Array(m.v * 2), nor = new Int8Array(m.v * 3), lume = new Uint8Array(m.v);
    for (let i = 0; i < m.v; i++) {
      const q = i * PASSO_VERTICE;
      for (let k = 0; k < 3; k++) { pos[i * 3 + k] = vista.getInt16(q + k * 2, true); nor[i * 3 + k] = vista.getInt8(q + 10 + k); }
      uv[i * 2] = vista.getUint16(q + 6, true); uv[i * 2 + 1] = vista.getUint16(q + 8, true); lume[i] = b[q + 13];
    }
    return { pos, uv, nor, lume, ind };
  }
  /* base64 → dati di ogni modello. I file stretti (dati.forma) vogliono prima `await pronto3d()` */
  function sciogli(dati) {
    const bin = root.atob(dati.geo), buf = new ArrayBuffer(bin.length), u8 = new Uint8Array(buf);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    let o = 0;
    if (dati.forma) return dati.modelli.map((m) => { const r = apriStretto(m, u8, o); o += m.cv + m.ci; return { ...m, ...r }; });
    const presi = (T, n) => { const v = new T(buf, o, n); o += v.byteLength; return v; };
    const allinea = () => { o += (4 - (o % 4)) % 4; };
    return dati.modelli.map((m) => {
      const pos = presi(Int16Array, m.v * 3), uv = presi(Uint16Array, m.v * 2), nor = presi(Int8Array, m.v * 3), lume = presi(Uint8Array, m.v);
      allinea();
      const ind = presi(Uint16Array, m.i);
      allinea();
      return { ...m, pos, uv, nor, lume, ind };
    });
  }
  /* arredi ricchi (strato_NNr.js): il lume di ogni vertice dice anche di che cosa è fatto, 16 per il numero della materia di js/luce4.js */
  const conMateria = (m) => ({ ...m, materia: Uint8Array.from(m.lume, (l) => (l > 127 ? 4 : l >> 4)), lume: Uint8Array.from(m.lume, (l) => (l > 127 ? 255 : 0)) });
  const immagine = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  /* veste: '' = arredi di sempre, 'v4' = quelli rifatti sulle tavole v4, 'r' = quelli ricchi di scripts/arredi3d (cuoci.py --ricco) */
  function carica(idx, veste = '') {
    const s = strato(idx) + veste;
    if (attese[s]) return attese[s];
    attese[s] = new Promise((ok, no) => {
      if (root.SQ_ARREDI_DATI && root.SQ_ARREDI_DATI[s]) { ok(); return; }
      const el = document.createElement('script');
      el.src = 'art/arredi/strato_' + String(strato(idx) + 1).padStart(2, '0') + veste + '.js?v=' + VERSIONE + (veste ? '-' + (root.SQ_ASSET4 || { versione: 0 }).versione : ''); // l'importatore rifà i file v4: cambia l'indirizzo, o resta in memoria quello vecchio
      el.onload = ok;
      el.onerror = () => no(new Error('arredi non trovati'));
      document.head.appendChild(el);
    }).then(async () => {
      const d = root.SQ_ARREDI_DATI[s];
      const [atlante, pavimento] = await Promise.all([immagine(d.atlante), d.pavimento ? immagine(d.pavimento) : null, pronto3d()]);
      pronti[s] = { modelli: d.materia ? sciogli(d).map(conMateria) : sciogli(d), atlante, pavimento };
      delete root.SQ_ARREDI_DATI[s]; // il testo in base64 non serve più
      return pronti[s];
    });
    attese[s].catch(() => { delete attese[s]; });
    return attese[s];
  }

  /* ---------- geometria: tutti i pezzi in una mesh sola (un disegno solo per la scheda video) ---------- */
  function fondi(THREE, modelli, posti) {
    let nv = 0, ni = 0;
    for (const p of posti) { nv += modelli[p.m].v; ni += modelli[p.m].i; }
    const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 3), uv = new Uint16Array(nv * 2), lume = new Uint8Array(nv), ind = new Uint32Array(ni), lis = new Int8Array(nv * 3);
    const materia = posti.length && posti.every((p) => modelli[p.m].materia) ? new Float32Array(nv) : null;
    let v = 0, k = 0;
    const pezzi = [];
    for (const p of posti) {
      const m = modelli[p.m], L = stile().lisce(m), c = Math.cos(p.r), s = Math.sin(p.r), q = p.s / 2000;
      for (let i = 0; i < m.v; i++) {
        const a = m.pos[i * 3], b = m.pos[i * 3 + 2], na = m.nor[i * 3], nb = m.nor[i * 3 + 2], j = (v + i) * 3;
        pos[j] = p.x + (a * c + b * s) * q; pos[j + 1] = m.pos[i * 3 + 1] * q + (p.y || 0); pos[j + 2] = p.z + (b * c - a * s) * q;
        nor[j] = na * c + nb * s; nor[j + 1] = m.nor[i * 3 + 1]; nor[j + 2] = nb * c - na * s;
        lis[j] = L[i * 3] * c + L[i * 3 + 2] * s; lis[j + 1] = L[i * 3 + 1]; lis[j + 2] = L[i * 3 + 2] * c - L[i * 3] * s;
      }
      uv.set(m.uv, v * 2); lume.set(m.lume, v);
      if (materia) materia.set(m.materia, v);
      for (let i = 0; i < m.i; i++) ind[k + i] = m.ind[i] + v;
      pezzi.push({ n: m.n, da: v, v: m.v });
      v += m.v; k += m.i;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true));
    g.setAttribute('liscia', new THREE.BufferAttribute(lis, 3, true));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
    g.setAttribute('lume', new THREE.BufferAttribute(lume, 1, true));
    if (materia) g.setAttribute('materia', new THREE.BufferAttribute(materia, 1));
    g.setIndex(new THREE.BufferAttribute(ind, 1));
    g.userData.pezzi = pezzi;
    return g;
  }

  /* buio sfumato: ogni materiale legge quanto è illuminata la sua casella; fuori dal tabellone si spegne con la distanza */
  function conBuio(mat, buio, cols, rows, opz = {}) {
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uBuio = { value: buio };
      sh.uniforms.uMisura = { value: [cols, rows] };
      Object.assign(sh.uniforms, stile().uniformi(opz.strato));
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vCasella;varying float vLume;' + (opz.lume ? 'attribute float lume;' : ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCasella=(modelMatrix*vec4(position,1.)).xz;vLume=' + (opz.lume ? 'lume' : '0.') + ';');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uBuio;uniform vec2 uMisura;varying vec2 vCasella;varying float vLume;' + stile().GLSL)
        .replace('#include <output_fragment>', `
          vec2 qC=vCasella/uMisura+.5;vec2 qD=clamp(qC,vec2(.5)/uMisura,1.-vec2(.5)/uMisura);
          float fuori=length((qC-clamp(qC,0.,1.))*uMisura);
          float chiaro=1.-texture2D(uBuio,qD).r;
          chiaro=mix(chiaro,max(chiaro*.7,.3),step(.02,fuori));
          // quanta luce arriva, ridotta a tre gradini netti; poi il valore sceglie la tinta nella rampa dello strato
          float tono=chiarore(diffuseColor.rgb),arriva=chiarore(outgoingLight)/max(tono,.02)*chiaro;
          float passo=.42+.33*gradino(.5,arriva)+.42*gradino(1.25,arriva);
          vec3 piatto=tinta(tono*passo*1.25);
          outgoingLight=mix(piatto,diffuseColor.rgb*passo,.18);
          outgoingLight=mix(outgoingLight,uBagliore*(.75+.35*tono),vLume);
          // carta ritagliata: il fondo (nord e ovest) sbiadisce nella foschia, il primo piano (sud ed est) va in ombra
          float via=smoothstep(.2,${(ANELLO - 0.5).toFixed(1)},fuori),dietro=step(vCasella.x+vCasella.y,0.);
          outgoingLight=mix(outgoingLight,mix(uScuro*.7,mix(uMedio,uBagliore,.42),dietro),via*mix(.9,.8,dietro));
          outgoingLight+=grana(gl_FragCoord.xy)*.03;
          ${opz.sfuma ? `diffuseColor.a*=1.-smoothstep(${(ANELLO - 2.2).toFixed(1)},${(ANELLO - 0.1).toFixed(1)},fuori);` : ''}
          #include <output_fragment>`);
    };
    mat.customProgramCacheKey = () => 'baratro' + (opz.lume ? 'L' : '') + (opz.sfuma ? 'S' : '');
    return mat;
  }

  /* ---------- pavimento: mattone cotto in Blender + pozze, ombre di contatto, toni e bordo del campo ---------- */
  function dipingiPavimento(mappa, pavimento, idx, px, tono, opz = {}) {
    const amb = AMBIENTI[strato(idx)], cols = mappa.cols, rows = mappa.rows, celle = mappa.celle || [];
    const W = (cols + ANELLO * 2) * px, H = (rows + ANELLO * 2) * px, O = ANELLO * px;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    if (pavimento) {
      for (let y = -((4 - (ANELLO % 4)) % 4); y < rows + ANELLO * 2; y += 4) for (let x = -((4 - (ANELLO % 4)) % 4); x < cols + ANELLO * 2; x += 4) g.drawImage(pavimento, x * px, y * px, 4 * px, 4 * px);
    } else { g.fillStyle = '#2c2c2e'; g.fillRect(0, 0, W, H); }
    const rnd = semeDa('pav' + (mappa.id || ''));
    const e = (x, y, v) => Boolean(celle[y] && celle[y][x] === v);
    // toni diversi da casella a casella: si contano a colpo d'occhio
    if (!opz.nudo) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const t = tono(mappa.id, x, y) - 1 + ((x + y) % 2 ? 0.05 : -0.05);
      g.fillStyle = t > 0 ? `rgba(255,252,246,${(t * 0.45).toFixed(3)})` : `rgba(0,0,0,${(-t * 1.3).toFixed(3)})`;
      g.fillRect(O + x * px, O + y * px, px, px);
    }
    // caselle pericolose: una sola macchia dai bordi irregolari per le caselle vicine
    const macchia = (allarga) => {
      const r = semeDa('m' + (mappa.id || ''));
      g.beginPath();
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        if (!e(x, y, 2)) continue;
        const cx = O + (x + 0.5) * px, cy = O + (y + 0.5) * px, N = 22, R = px * (0.5 + allarga);
        for (let i = 0; i <= N; i++) {
          const a = (i % N) / N * 6.283, sq = Math.min(1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), 1.22);
          const k = i === N ? 1 : 0.86 + r() * 0.12, X = cx + Math.cos(a) * R * sq * (i === 0 || i === N ? 0.92 : k), Y = cy + Math.sin(a) * R * sq * (i === 0 || i === N ? 0.92 : k);
          if (i) g.lineTo(X, Y); else g.moveTo(X, Y);
        }
        for (const [dx, dy] of [[1, 0], [0, 1]]) if (e(x + dx, y + dy, 2)) g.rect(cx - px * (dx ? 0 : 0.36), cy - px * (dy ? 0 : 0.36), px * (dx ? 1 : 0.72), px * (dy ? 1 : 0.72));
      }
    };
    if (celle.some((r) => r.includes(2))) {
      g.fillStyle = 'rgba(0,0,0,.55)'; macchia(0.06); g.fill();
      g.lineWidth = Math.max(1.5, px * 0.05); g.strokeStyle = 'rgba(206,200,190,.5)'; macchia(0); g.stroke();
      g.fillStyle = amb.colore; macchia(0); g.fill();
      g.save(); macchia(0); g.clip();
      const V = amb.pericolo;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        if (!e(x, y, 2)) continue;
        const X = O + x * px, Y = O + y * px;
        if (V === 'voragine' || V === 'brace') { // pareti che scendono: tratteggio su nord e ovest, nero al centro
          if (V === 'brace') { const q = g.createRadialGradient(X + px * 0.55, Y + px * 0.6, 0, X + px * 0.55, Y + px * 0.6, px * 0.75); q.addColorStop(0, 'rgba(214,58,30,.85)'); q.addColorStop(0.5, 'rgba(120,20,16,.6)'); q.addColorStop(1, 'rgba(20,4,4,0)'); g.fillStyle = q; g.fillRect(X, Y, px, px); }
          g.strokeStyle = 'rgba(190,184,174,.34)'; g.lineWidth = Math.max(1, px * 0.022);
          for (let i = 0; i < 11; i++) {
            const q = (i + rnd() * 0.6) / 11 * px;
            if (!e(x, y - 1, 2)) { g.beginPath(); g.moveTo(X + q, Y); g.lineTo(X + q + px * 0.02, Y + px * (0.16 + rnd() * 0.24)); g.stroke(); }
            if (!e(x - 1, y, 2)) { g.beginPath(); g.moveTo(X, Y + q); g.lineTo(X + px * (0.14 + rnd() * 0.2), Y + q + px * 0.02); g.stroke(); }
          }
        } else { // liquido: increspature chiare e un riflesso
          const col = V === 'sangue' ? '196,60,60' : '196,210,200';
          g.lineWidth = Math.max(1, px * 0.022);
          for (let i = 0; i < 6; i++) {
            const cx = X + rnd() * px, cy = Y + rnd() * px, L = px * (0.12 + rnd() * 0.3);
            g.strokeStyle = `rgba(${col},${(0.16 + rnd() * 0.26).toFixed(2)})`;
            g.beginPath(); g.moveTo(cx - L / 2, cy); g.quadraticCurveTo(cx, cy - px * 0.05, cx + L / 2, cy); g.stroke();
          }
        }
      }
      g.restore();
    }
    // ombra di contatto sotto le caselle piene: si legge «qui non si passa» anche dall'alto
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (!e(x, y, 1)) continue;
      const X = O + (x + 0.5) * px, Y = O + (y + 0.5) * px, q = g.createRadialGradient(X, Y, px * 0.35, X, Y, px * 0.85);
      q.addColorStop(0, 'rgba(0,0,0,.85)'); q.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = q; g.fillRect(X - px, Y - px, px * 2, px * 2);
    }
    if (opz.nudo) return c;
    // bordo del campo: solco scuro e filo d'osso, con gli angoli marcati
    g.strokeStyle = 'rgba(0,0,0,.8)'; g.lineWidth = px * 0.14; g.strokeRect(O - px * 0.06, O - px * 0.06, cols * px + px * 0.12, rows * px + px * 0.12);
    g.strokeStyle = 'rgba(214,207,196,.42)'; g.lineWidth = Math.max(1, px * 0.03); g.strokeRect(O - px * 0.05, O - px * 0.05, cols * px + px * 0.1, rows * px + px * 0.1);
    g.strokeStyle = 'rgba(239,234,226,.85)'; g.lineWidth = Math.max(2, px * 0.055);
    for (const [ax, ay, sx, sy] of [[0, 0, 1, 1], [cols, 0, -1, 1], [0, rows, 1, -1], [cols, rows, -1, -1]]) {
      const X = O + ax * px - sx * px * 0.05, Y = O + ay * px - sy * px * 0.05;
      g.beginPath(); g.moveTo(X + sx * px * 0.45, Y); g.lineTo(X, Y); g.lineTo(X, Y + sy * px * 0.45); g.stroke();
    }
    return c;
  }

  const SQ_ARREDI3D = { ANELLO, AMBIENTI, ambiente: (s) => AMBIENTI[strato(s)], disponi, sciogli, conMateria, pronto3d, PASSO_VERTICE, carica, pronto: (s, veste = '') => pronti[strato(s) + veste] || null, fondi, conBuio, dipingiPavimento };
  if (typeof module !== 'undefined') module.exports = SQ_ARREDI3D;
  else root.SQ_ARREDI3D = SQ_ARREDI3D;
})(typeof globalThis !== 'undefined' ? globalThis : this);
