/* Il Baratro — gli arredi veri dei luoghi a stanze: modelli liberi (Poly Haven, CC0) alleggeriti con scripts/stanze3d.
   Un pacchetto solo (art/stanze/arredi.bin e .webp): tutte le cose delle stanze scoperte diventano una sola mesh con un solo materiale.
   Finché il pacchetto non è arrivato, o se manca, restano le forme a blocchi di js/esplora3d.js. */
(function (root) {
  'use strict';
  const VERSIONE = '20281228a';
  const E3 = () => (typeof module !== 'undefined' ? require('./esplora3d.js') : root.SQ_ESPLORA3D);
  const G = Math.PI / 180;

  /* ogni forma: [pezzo, x, z, quota, giro in gradi, scala, coricato in gradi]. Misure in caselle, dal centro della forma; +z verso chi guarda */
  const RICETTE = {
    sacchi: [['sacco', -0.2, -0.24, 0, 84, 1.05], ['sacco', 0.22, -0.22, 0, 98, 1.05], ['sacco', -0.2, 0.16, 0, 12], ['sacco', 0, -0.22, 0.14, 78, 1.05], ['sacco', -0.2, -0.06, 0.14, 20], ['sacco', -0.02, -0.18, 0.28, 100], ['secchio', 0.26, 0.24, 0, -12, 0.8]],
    registri: [['scaffale', -0.66, -0.26], ['scaffale', 0, -0.26], ['scaffale', 0.66, -0.26], ['libri', -0.66, -0.24, 0.03, 0, 0.66], ['libri', -0.66, -0.24, 0.35, 0, 0.66], ['libri', -0.66, -0.24, 0.67, 0, 0.66], ['libri', 0, -0.24, 0.19, 0, 0.66], ['libri', 0, -0.24, 0.51, 0, 0.66], ['libri', 0.66, -0.24, 0.03, 0, 0.66], ['libri', 0.66, -0.24, 0.19, 0, 0.66], ['libri', 0.66, -0.24, 0.51, 0, 0.66], ['libri', 0.66, -0.24, 0.67, 0, 0.66],
      ['cassetta', -0.3, 0.16, 0, 80, 0.9], ['libri', -0.3, 0.16, 0.18, 8, 0.5], ['libri', 0.34, 0.24, 0, 24, 0.6], ['libri', 0.62, 0.12, 0, -70, 0.5]],
    libreria: [['scaffale', 0, -0.26, 0, 0, 1.1], ['libri', 0, -0.24, 0.04, 0, 0.8], ['libri', 0, -0.24, 0.42, 0, 0.8], ['libri', 0.22, 0.24, 0, 30, 0.5]],
    scrivania: [['tavolo', 0, 0.02, 0, 0, 1.15], ['candela', 0.36, -0.1, 0.32, 0, 0.8], ['libri', 0.12, 0.02, 0.32, 14, 0.45]],
    monete: [['cassa', 0, 0, 0, 12, 0.9]],
    cassa: [['forziere', 0, 0, 0, 10]],
    armadio: [['armadio', 0, -0.2, 0, 0], ['secchio', 0.32, 0.28, 0, 30, 0.72]],
    specchio: [['specchio', 0, -0.2, 0.02, 0, 1, -7]],
    vasca: [['secchio', 0.36, 0.38, 0, 40, 0.7]],
    sedia: [['scranno', 0, 0, 0, 0, 1]],
    copista: [['tavolo', 0, 0.18, 0, 0, 1], ['libri', -0.3, 0.16, 0.28, 6, 0.4], ['candela', 0.36, 0.14, 0.28, 0, 0.8], ['sgabello', 0, -0.22, 0, 20, 0.8]],
    lavandaia: [['tinozza', 0.02, 0.32, 0, 15, 0.66]],
    grata: [['cancello', 0, 0.02, 0.02, 0, 0.98, -16], ['sasso', -0.8, 0.36, 0, 70, 0.6], ['sasso', 0.8, 0.34, 0, 110, 0.55]],
    /* caselle piene senza niente da fare: ripari. Una per stanza, scelta a sorte ma sempre la stessa */
    botti: [['botte', -0.17, -0.18, 0, 20, 0.82], ['botte', 0.25, 0.1, 0, 140, 0.72], ['secchio', -0.24, 0.32, 0, 8, 0.7]],
    casse: [['cassa', 0, -0.12, 0, 6, 1.05], ['cassetta', -0.06, -0.12, 0.34, 78, 0.95], ['lanterna', 0.3, 0.28, 0, 25, 0.75]],
    branda: [['cassa', 0, -0.2, 0, 0, 1.05], ['sgabello', 0.24, 0.26, 0, 40], ['tinozza', -0.22, 0.26, 0, 0, 0.7], ['pentola', -0.12, -0.2, 0.35, 0, 0.7]],
    librone: [['scaffale', 0, -0.2, 0, 0, 1.1], ['libri', 0, -0.18, 0.04, 0, 0.8], ['libri', 0, -0.18, 0.42, 0, 0.8], ['libri', 0.2, 0.3, 0, 30, 0.5], ['sgabello', -0.24, 0.28, 0, 15, 0.8]],
    baule: [['forziere', 0, -0.05, 0, -8, 0.95], ['libri', 0.05, -0.05, 0.5, 20, 0.45]],
    credenza: [['armadio', 0, -0.2, 0, 0, 0.95], ['sgabello', -0.26, 0.28, 0, 25, 0.85], ['secchio', 0.3, 0.28, 0, 30, 0.7]],
    scranni: [['scranno', -0.2, -0.12, 0, 12, 0.85], ['scranno', 0.22, -0.08, 0, -18, 0.85], ['candela', 0, 0.32, 0, 0, 0.8]],
    tini: [['tinozza', -0.14, -0.12, 0, 15, 1.1], ['secchio', 0.3, -0.12, 0, 40, 0.8], ['pentola', 0.2, 0.28, 0, 0, 0.8]],
    massi: [['massi', 0, -0.05, 0, 20, 1.02], ['sasso', -0.2, -0.2, 0.24, 60, 0.9], ['sasso', 0.24, 0.3, 0, 120, 0.7], ['ratto', -0.24, 0.36, 0, 70]]
  };
  /* secondo il pavimento della stanza: un dormitorio non ha le stesse cose di una cava */
  const RIPARI = { paglia: ['branda'], tappeto: ['librone', 'baule'], legno: ['botti', 'credenza'], calce: ['massi', 'scranni'], lastre: ['casse', 'massi'], terra: ['massi', 'sacchi'], brace: ['massi'], piastrelle: ['tini', 'credenza'], mattoni: ['tini', 'casse'], melma: ['botti', 'tini'] }, ALTRI = ['botti', 'casse'];

  function leggi(b) {
    const n = new DataView(b).getUint32(0, true), t = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
    let q = 4 + n;
    const prendi = (T, k) => { const a = new T(b, q, k); q += Math.ceil((k * T.BYTES_PER_ELEMENT) / 4) * 4; return a; };
    return { ...t, pos: prendi(Int16Array, t.v * 3), uv: prendi(Uint16Array, t.v * 2), ind: prendi(Uint16Array, t.i), nor: prendi(Int8Array, t.v * 3), mat: prendi(Uint8Array, t.v) };
  }

  /* che cosa c'è da mettere nelle stanze scoperte: [{forma, x, z}] in coordinate del tabellone. ripari: le caselle piene ancora libere */
  function elenco(mappa, L, l) {
    const X = (x) => x - (mappa.cols - 1) / 2, Z = (y) => y - (mappa.rows - 1) / 2, out = [], prese = new Set();
    const note = (q) => E3().nota(l, mappa.stanze, q.x, q.y);
    for (const p of E3().COSE(L)) {
      const q = p.celle || [p];
      for (const k of q) prese.add(k.x + ',' + k.y);
      if (!RICETTE[p.forma] || !note(q[0]) || (l.coperte || []).includes(p.id)) continue;
      out.push({ forma: p.forma, x: q.reduce((t, k) => t + X(k.x), 0) / q.length, z: q.reduce((t, k) => t + Z(k.y), 0) / q.length });
    }
    let n = 0;
    for (let y = 0; y < mappa.rows; y++) for (let x = 0; x < mappa.cols; x++) {
      if (mappa.celle[y][x] !== 1 || !/[a-z]/.test(mappa.stanze[y][x]) || prese.has(x + ',' + y)) continue;
      const scelte = RIPARI[(L.stanze[mappa.stanze[y][x]] || {}).suolo] || ALTRI, forma = scelte[n++ % scelte.length];
      if (note({ x, y })) out.push({ forma, x: X(x), z: Z(y), riparo: true });
    }
    return out;
  }

  /* una geometria sola, come semplici elenchi di numeri */
  function monta(d, cose) {
    const pose = cose.flatMap((c) => RICETTE[c.forma].map(([nome, x, z, y = 0, giro = 0, s = 1, su = 0]) => ({ p: d.pezzi[nome], x: c.x + x, y, z: c.z + z, giro: giro * G, s, su: su * G })));
    const nv = pose.reduce((t, o) => t + o.p.v, 0), ni = pose.reduce((t, o) => t + o.p.i, 0);
    const g = { pos: new Float32Array(nv * 3), nor: new Float32Array(nv * 3), uv: new Float32Array(nv * 2), materia: new Float32Array(nv), ind: new Uint32Array(ni) };
    let v = 0, i = 0;
    for (const { p, x, y, z, giro, s, su } of pose) {
      const c = Math.cos(giro), n = Math.sin(giro), a = Math.cos(su), b = Math.sin(su);
      const gira = (X, Y, Z) => { const Y2 = Y * a - Z * b, Z2 = Y * b + Z * a; return [X * c + Z2 * n, Y2, -X * n + Z2 * c]; };
      for (let k = 0; k < p.v; k++) {
        const q = (p.v0 + k) * 3, P = gira(d.pos[q] / 12000 * s, d.pos[q + 1] / 12000 * s, d.pos[q + 2] / 12000 * s), N = gira(d.nor[q] / 127, d.nor[q + 1] / 127, d.nor[q + 2] / 127), o = (v + k) * 3;
        g.pos[o] = P[0] + x; g.pos[o + 1] = P[1] + y; g.pos[o + 2] = P[2] + z; g.nor.set(N, o);
        g.uv[(v + k) * 2] = d.uv[(p.v0 + k) * 2] / 65535; g.uv[(v + k) * 2 + 1] = d.uv[(p.v0 + k) * 2 + 1] / 65535; g.materia[v + k] = d.mat[p.v0 + k];
      }
      for (let k = 0; k < p.i; k++) g.ind[i + k] = d.ind[p.i0 + k] + v;
      v += p.v; i += p.i;
    }
    return g;
  }
  function geometria(THREE, d, cose) {
    const m = monta(d, cose), g = new THREE.BufferGeometry(), a = (n, q, k) => g.setAttribute(n, new THREE.BufferAttribute(q, k));
    a('position', m.pos, 3); a('normal', m.nor, 3); a('uv', m.uv, 2); a('materia', m.materia, 1); a('lume', new Float32Array(m.materia.length), 1);
    g.setIndex(new THREE.BufferAttribute(m.ind, 1));
    return g;
  }

  let dati = null, attesa = null;
  const pronti = () => dati;
  /* sul telefono il foglio si dimezza: a quella distanza non si vede, la memoria sì */
  function carica(piccolo) {
    attesa = attesa || Promise.all([
      root.fetch('art/stanze/arredi.bin?v=' + VERSIONE).then((r) => { if (!r.ok) throw new Error('mancano gli arredi delle stanze'); return r.arrayBuffer(); }).then(leggi),
      new Promise((si, no) => { const i = new root.Image(); i.onload = () => si(i); i.onerror = () => no(new Error('manca il foglio degli arredi')); i.src = 'art/stanze/arredi.webp?v=' + VERSIONE; })
    ]).then(([d, im]) => {
      let foglio = im;
      if (piccolo) { foglio = root.document.createElement('canvas'); foglio.width = foglio.height = im.width / 2; foglio.getContext('2d').drawImage(im, 0, 0, im.width / 2, im.width / 2); }
      return (dati = { ...d, foglio });
    }).catch((e) => { attesa = null; throw e; });
    return attesa;
  }

  const API = { RICETTE, leggi, elenco, monta, geometria, carica, pronti };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_ARREDI_STANZE = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
