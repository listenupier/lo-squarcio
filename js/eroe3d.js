/* Il Baratro — personaggi in 3D per lo scontro v4 (solo con ?eroe=3d: di norma si vedono le figure dipinte). I modelli, gli scheletri e i movimenti
   escono da Blender con scripts/eroi3d e scripts/borin3d/fai_borin.py; qui si leggono, si mescolano e si piegano i vertici.
   Le ossa si calcolano sul processore: sono duemila punti, e così sagoma, ombra e trasparenza usano la stessa forma. */
(function (root) {
  'use strict';
  const VERSIONE = '20261225c';
  const CHI = Object.fromEntries(['borin', 'maren', 'pip', 'lyra', 'vesper', 'harkul', 'sodd', 'veyrn'].map((c) => [c, `art/scontro/${c}3d.js`]));
  const pronti = {}, attese = {};

  function sciogli(d) {
    const leggi = (t, T) => { const b = root.atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
    const mat = leggi(d.mat, Int16Array);
    return { ...d, pos: Float32Array.from(leggi(d.pos, Int16Array), (v) => v / 20000), nor: Float32Array.from(leggi(d.nor, Int8Array), (v) => v / 127), uv: leggi(d.uv, Uint16Array), quali: leggi(d.quali, Uint8Array), pesi: Float32Array.from(leggi(d.pesi, Uint8Array), (v) => v / 255), ind: leggi(d.ind, Uint16Array), mat: Float32Array.from(mat, (v) => v / 8000) };
  }
  function carica(chi) {
    if (attese[chi]) return attese[chi];
    attese[chi] = new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = CHI[chi] + '?v=' + VERSIONE;
      s.onload = ok; s.onerror = () => no(new Error('eroe 3D non trovato'));
      document.head.appendChild(s);
    }).then(() => new Promise((ok, no) => {
      const d = root.SQ_EROI3D_DATI[chi], i = new Image();
      i.onload = () => { pronti[chi] = { ...sciogli(d), immagine: i }; delete root.SQ_EROI3D_DATI[chi]; ok(pronti[chi]); };
      i.onerror = no;
      i.src = d.pelle;
    }));
    attese[chi].catch(() => { delete attese[chi]; });
    return attese[chi];
  }

  function geometria(THREE, d) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(d.pos.slice(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(d.nor.slice(), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(d.uv, 2, true));
    g.setIndex(new THREE.BufferAttribute(d.ind, 1));
    g.userData.altezza = d.alto;
    return g;
  }

  /* somma in fuori le ossa del movimento nome al tempo t (0..1), con quel peso */
  function campiona(d, nome, t, peso, fuori) {
    const m = d.moti[nome], n = d.ossa * 12;
    const x = m.gira ? ((t % 1) + 1) % 1 * m.n : Math.max(0, Math.min(1, t)) * (m.n - 1);
    const a = Math.floor(x), f = x - a, i = (m.da + Math.min(a, m.n - 1)) * n, j = (m.da + (m.gira ? (a + 1) % m.n : Math.min(a + 1, m.n - 1))) * n;
    for (let k = 0; k < n; k++) fuori[k] += peso * (d.mat[i + k] * (1 - f) + d.mat[j + k] * f);
    return fuori;
  }
  /* mosse: [[nome, t, peso], ...] con pesi che sommano a 1 */
  function piega(d, mosse, pos, nor, M) {
    M.fill(0);
    for (const [nome, t, peso] of mosse) if (peso > 0) campiona(d, nome, t, peso, M);
    for (let v = 0; v < d.v; v++) {
      const i = v * 3, x = d.pos[i], y = d.pos[i + 1], z = d.pos[i + 2], a = d.nor[i], b = d.nor[i + 1], c = d.nor[i + 2];
      let X = 0, Y = 0, Z = 0, A = 0, B = 0, C = 0;
      for (let k = 0; k < 3; k++) {
        const w = d.pesi[i + k];
        if (!w) continue;
        const m = d.quali[i + k] * 12;
        X += w * (M[m] * x + M[m + 1] * y + M[m + 2] * z + M[m + 3]);
        Y += w * (M[m + 4] * x + M[m + 5] * y + M[m + 6] * z + M[m + 7]);
        Z += w * (M[m + 8] * x + M[m + 9] * y + M[m + 10] * z + M[m + 11]);
        A += w * (M[m] * a + M[m + 1] * b + M[m + 2] * c);
        B += w * (M[m + 4] * a + M[m + 5] * b + M[m + 6] * c);
        C += w * (M[m + 8] * a + M[m + 9] * b + M[m + 10] * c);
      }
      pos[i] = X; pos[i + 1] = Y; pos[i + 2] = Z; nor[i] = A; nor[i + 1] = B; nor[i + 2] = C;
    }
  }
  /* quale movimento del modello corrisponde a ogni gesto di js/gesti4.js */
  const MOSSA = { affondo: 'attacca', tiro: 'attacca', magia: 'potere', contraccolpo: 'colpito', scarto: 'colpito', parata: 'attacca', colpaccio: 'attacca', disimpegno: 'colpito', potere: 'potere', furia: 'potere' };
  /* la parata tiene l'ascia alzata davanti a sé: è la carica dell'attacco, senza il colpo */
  const TEMPO = { parata: (t) => 0.26 * Math.sin(Math.PI * Math.min(1, t * 1.1)) };
  /* riposo o cammino di fondo, e sopra il gesto in corso che entra ed esce sfumando */
  function mosse(ms, passi, gesto) {
    const fondo = passi === null ? ['riposo', ms / 3200, 1] : ['cammina', passi, 1];
    const nome = gesto && MOSSA[gesto.nome];
    if (!nome || gesto.t <= 0 || gesto.t >= 1) return [fondo];
    const w = Math.min(1, gesto.t / 0.1, (1 - gesto.t) / 0.18);
    fondo[2] = 1 - w;
    return [fondo, [nome, TEMPO[gesto.nome] ? TEMPO[gesto.nome](gesto.t) : gesto.t, w]];
  }

  const API = { CHI, sciogli, carica, pronto: (c) => pronti[c] || null, geometria, campiona, piega, mosse, MOSSA };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_EROE3D = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
