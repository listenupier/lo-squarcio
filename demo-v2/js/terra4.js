/* Il Baratro — il terreno dello scontro v4, scolpito: lastre di pietra con spigoli veri, voragini che scendono,
   il ciglio rotto davanti a chi guarda. Puro e ripetibile: stessa mappa, stesse pietre. Non cambia le regole:
   le caselle restano quelle di mapgen, le fughe tra le lastre cadono sui loro bordi. */
(function (root) {
  'use strict';
  const FUGA = 0.013, SMUSSO = 0.03, SPESSORE = 0.12, ABISSO = 3;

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

  /* come si divide una casella in lastre: rettangoli [x0,z0,x1,z1] tra 0 e 1 */
  function taglia(rnd) {
    const q = rnd(), c = 0.4 + rnd() * 0.2, d = 0.4 + rnd() * 0.2, gira = rnd() < 0.5;
    const r = q < 0.36 ? [[0, 0, 1, 1]]
      : q < 0.62 ? [[0, 0, 1, c], [0, c, 1, 1]]
        : q < 0.86 ? [[0, 0, 1, c], [0, c, d, 1], [d, c, 1, 1]]
          : [[0, 0, d, c], [d, 0, 1, c], [0, c, 1 - d, 1], [1 - d, c, 1, 1]];
    return gira ? r.map(([a, b, e, f]) => [b, a, f, e]) : r;
  }

  /* giro: da che lato si guarda (0 = da sud, altrimenti da ovest), come in js/scena4.js.
     unito: suolo continuo appena mosso invece delle lastre, per terra, ghiaia e pavimenti fotografici (js/materiali4.js).
     solo: soltanto il campo, perché attorno il terreno lo fa js/luoghi4.js.
     Torna posizioni, normali, tinta per lastra (1 = normale) e triangoli; il centro del campo è 0,0 */
  function scolpisci(mappa, { anello = 5, giro = 0, unito = false, solo = false } = {}) {
    const { cols, rows } = mappa, celle = mappa.celle || [];
    const rnd = semeDa('terra' + (mappa.id || '') + cols + 'x' + rows);
    const pos = [], nor = [], tinta = [], ind = [];
    const vuota = (x, y) => Boolean(celle[y] && celle[y][x] === 2);
    // caselle oltre il campo, dalla parte di chi guarda: 0 = campo, 1 = prima fila fuori
    const davanti = (x, y) => (giro ? -x : y - rows + 1);
    const vertice = (p, n, t) => { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); tinta.push(t); return pos.length / 3 - 1; };
    const faccia = (punti, t) => { // punti in senso antiorario visti da fuori
      const [a, b, c] = punti, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
      const i = punti.map((p) => vertice(p, n.map((k) => k / l), t));
      for (let k = 1; k < i.length - 1; k++) ind.push(i[0], i[k], i[k + 1]);
    };
    const ox = cols / 2, oz = rows / 2;
    function lastra(x0, z0, x1, z1, fondo, mossa) {
      const cima = -rnd() * 0.02 * mossa, pende = () => cima + (rnd() - 0.5) * 0.016 * mossa, t = 0.84 + rnd() * 0.32;
      let f = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]; // antiorario visto dall'alto
      if (rnd() < 0.2 * mossa) { // un angolo saltato
        const k = Math.floor(rnd() * 4), a = f[k], p = f[(k + 3) % 4], q = f[(k + 1) % 4], m = Math.min(0.06 + rnd() * 0.12, 0.3 * Math.min(x1 - x0, z1 - z0));
        const verso = (b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) / l) * m, a[1] + ((b[1] - a[1]) / l) * m]; };
        f = f.slice(0, k).concat([verso(p), verso(q)], f.slice(k + 1));
      }
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      const entra = ([x, z], d) => [x + Math.sign(cx - x) * Math.min(d, Math.abs(cx - x)), z + Math.sign(cz - z) * Math.min(d, Math.abs(cz - z))];
      const sopra = f.map((p) => { const [x, z] = entra(p, SMUSSO); return [x, pende(), z]; });
      const orlo = f.map(([x, z]) => [x, cima - SMUSSO, z]), sotto = f.map(([x, z]) => [x, fondo, z]);
      faccia(sopra, t);
      f.forEach((_, i) => {
        const j = (i + 1) % f.length;
        faccia([orlo[i], orlo[j], sopra[j], sopra[i]], t * 1.12);
        faccia([sotto[i], sotto[j], orlo[j], orlo[i]], fondo < -SPESSORE ? t : t * 0.3); // nelle fughe è buio
      });
    }
    const quota = (x, y) => (solo && (x <= 0 || y <= 0 || x >= cols || y >= rows) ? 0 : -0.018) * semeDa((mappa.id || '') + 'q' + x + ',' + y)(); // stesso angolo, stessa altezza: nessun gradino tra le caselle
    function distesa(x, y, X, Z, fondo) {
      const a = [X, quota(x, y), Z], b = [X, quota(x, y + 1), Z + 1], c = [X + 1, quota(x + 1, y + 1), Z + 1], d = [X + 1, quota(x + 1, y), Z];
      const i = [a, b, c, d].map((p) => vertice(p, [0, 1, 0], 1));
      ind.push(i[0], i[1], i[2], i[0], i[2], i[3]);
      const giu = (p) => [p[0], fondo, p[2]], aperto = (u, v) => vuota(u, v) || (!solo && davanti(u, v) > 0);
      for (const [u, v, p, q] of [[x - 1, y, a, b], [x, y + 1, b, c], [x + 1, y, c, d], [x, y - 1, d, a]]) if (aperto(u, v)) faccia([giu(p), giu(q), q, p], 1);
    }
    if (solo) {
      anello = 0;
      // una buca contro l'orlo del campo: la sua parete da quella parte non è di nessuna casella
      const giu = -ABISSO * 0.8;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (vuota(x, y)) {
        const X = x - ox, Z = y - oz, parete = (a, b) => faccia([[a[0], giu, a[1]], [b[0], giu, b[1]], [b[0], 0, b[1]], [a[0], 0, a[1]]], 1);
        if (y === 0) parete([X, Z], [X + 1, Z]);
        if (y === rows - 1) parete([X + 1, Z + 1], [X, Z + 1]);
        if (x === 0) parete([X, Z + 1], [X, Z]);
        if (x === cols - 1) parete([X + 1, Z], [X + 1, Z + 1]);
      }
    }
    for (let y = -anello; y < rows + anello; y++) for (let x = -anello; x < cols + anello; x++) {
      const fuori = davanti(x, y);
      if (fuori > 1 || vuota(x, y)) continue;
      const orlo = fuori === 1;
      const vicinoAlVuoto = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => vuota(x + a, y + b));
      const fondo = orlo ? -ABISSO : vicinoAlVuoto ? -ABISSO * 0.8 : -SPESSORE;
      const X = x - ox, Z = y - oz;
      if (unito && !orlo) { distesa(x, y, X, Z, vicinoAlVuoto ? fondo : !solo && davanti(x, y) === 0 ? -ABISSO : fondo); continue; }
      for (const [a, b, c, d] of taglia(rnd)) {
        let q = [a + FUGA, b + FUGA, c - FUGA, d - FUGA];
        if (orlo) { // il ciglio è rotto: ogni lastra finisce dove capita, qualcuna è già caduta
          const fin = 0.1 + rnd() * 0.3;
          if (giro) { q = [Math.max(q[0], 1 - fin), q[1], q[2], q[3]]; if (q[2] - q[0] < 0.08) continue; }
          else { q = [q[0], q[1], q[2], Math.min(q[3], fin)]; if (q[3] - q[1] < 0.08) continue; }
        }
        lastra(X + q[0], Z + q[1], X + q[2], Z + q[3], fondo, orlo ? 1.8 : 1);
      }
      if (!orlo) faccia([[X, -SPESSORE + 0.02, Z], [X, -SPESSORE + 0.02, Z + 1], [X + 1, -SPESSORE + 0.02, Z + 1], [X + 1, -SPESSORE + 0.02, Z]], 0.25); // terra nelle fughe
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), tinta: new Float32Array(tinta), ind: new Uint32Array(ind) };
  }

  /* superficie dentro le caselle vuote (acqua, sangue, brace): quota sotto il piano, e per ogni punto quanto dista la riva
     (0 = contro la pietra, 1 = al largo). Caselle vicine fanno un solo specchio, senza righe in mezzo */
  function specchio(mappa, quota, passi = 6) {
    const { cols, rows } = mappa, celle = mappa.celle || [], pos = [], riva = [], ind = [];
    const vuota = (x, y) => Boolean(celle[y] && celle[y][x] === 2);
    const dista = (px, py) => {
      let d = 0.5;
      const cx = Math.floor(px), cy = Math.floor(py);
      for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
        if (!vuota(x, y)) d = Math.min(d, Math.hypot(px - Math.max(x, Math.min(x + 1, px)), py - Math.max(y, Math.min(y + 1, py))));
      }
      return d * 2;
    };
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (!vuota(x, y)) continue;
      const base = pos.length / 3, n = passi + 1;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const px = x + i / passi, py = y + j / passi;
        pos.push(px - cols / 2, quota, py - rows / 2);
        riva.push(dista(px, py));
      }
      for (let j = 0; j < passi; j++) for (let i = 0; i < passi; i++) {
        const a = base + j * n + i;
        ind.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
      }
    }
    return { pos: new Float32Array(pos), riva: new Float32Array(riva), ind: new Uint32Array(ind) };
  }
  function geometriaSpecchio(THREE, mappa, quota, fatto) {
    const d = fatto ? { pos: new Float32Array(fatto.pos), riva: new Float32Array(fatto.riva), ind: new Uint32Array(fatto.ind) } : specchio(mappa, quota), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(d.pos, 3));
    g.setAttribute('riva', new THREE.BufferAttribute(d.riva, 1));
    g.setIndex(new THREE.BufferAttribute(d.ind, 1));
    return g;
  }

  /* terreno attorno al campo, da js/luoghi4.js: si unisce a quello scolpito */
  function unisci(d, a) {
    const n = d.pos.length / 3, tinta = new Float32Array(n + a.pos.length / 3).fill(1), ind = new Uint32Array(d.ind.length + a.ind.length);
    tinta.set(d.tinta); ind.set(d.ind); a.ind.forEach((i, k) => { ind[d.ind.length + k] = i + n; });
    const somma = (x, y) => { const f = new Float32Array(x.length + y.length); f.set(x); f.set(y, x.length); return f; };
    return { pos: somma(d.pos, a.pos), nor: somma(d.nor, a.nor), tinta, ind };
  }

  /* larga, alta: misure in caselle della tela del pavimento (js/arredi3d.js), per ritrovare le ombre di contatto */
  function geometria(THREE, mappa, opz, larga, alta) {
    const d = opz.attorno ? unisci(scolpisci(mappa, { ...opz, solo: true }), opz.attorno) : scolpisci(mappa, opz), g = new THREE.BufferGeometry(), uv = new Float32Array((d.pos.length / 3) * 2);
    for (let i = 0; i < uv.length / 2; i++) { uv[i * 2] = d.pos[i * 3] / larga + 0.5; uv[i * 2 + 1] = 0.5 - d.pos[i * 3 + 2] / alta; }
    g.setAttribute('position', new THREE.BufferAttribute(d.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(d.nor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('tinta', new THREE.BufferAttribute(d.tinta, 1));
    g.setIndex(new THREE.BufferAttribute(d.ind, 1));
    return g;
  }

  const API = { ABISSO, scolpisci, specchio, geometria, geometriaSpecchio, taglia };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_TERRA4 = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
