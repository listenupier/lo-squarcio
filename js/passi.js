/* Il Baratro — il pavimento di un disegno: prospettiva, zona dove si cammina, percorsi. Puro, senza schermo.
   I punti sono in centesimi del disegno [x, y], y dall'alto: il punto dove poggiano i piedi.
   Un «quadro» (js/content/quadri_v2.js) dice: o = orizzonte, u = [y, altezza di una persona di 1,75 m con i piedi lì],
   pav = contorno del pavimento, buchi = ingombri da aggirare. Da questi si ricavano i metri veri. */
(function (root) {
  'use strict';
  const FORMATO = 16 / 9, UOMO = 1.75, FUOCO = 1.4, PASSO = 2; // PASSO: maglia della ricerca, in centesimi

  function dentroPoligono(p, q) {
    let si = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const [xi, yi] = q[i], [xj, yj] = q[j];
      if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) si = !si;
    }
    return si;
  }
  function vicinoSegmento(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l));
    return [a[0] + dx * t, a[1] + dy * t];
  }

  function pavimento(q) {
    const buchi = q.buchi || [], [uy, uh] = q.u, k = uh / (uy - q.o);
    /* altezza di una persona con i piedi a quota y; un filo sopra zero anche oltre l'orizzonte */
    const alta = (y) => Math.max(1, k * (y - q.o));
    const alMetro = (y) => alta(y) / UOMO;
    const mondo = ([x, y]) => { const s = alMetro(y); return [((x - 50) * FORMATO) / s, (FUOCO * 100) / s]; };
    const disegno = ([X, Z]) => { const s = (FUOCO * 100) / Math.max(0.5, Z); return [50 + (X * s) / FORMATO, q.o + (s * UOMO) / k]; };
    const metri = (a, b) => { const A = mondo(a), B = mondo(b); return Math.hypot(A[0] - B[0], A[1] - B[1]); };
    const dentro = (p) => dentroPoligono(p, q.pav) && !buchi.some((b) => dentroPoligono(p, b));
    /* il punto calpestabile più vicino */
    function vicino(p) {
      if (dentro(p)) return p;
      const cx = q.pav.reduce((s, a) => s + a[0], 0) / q.pav.length, cy = q.pav.reduce((s, a) => s + a[1], 0) / q.pav.length;
      let meglio = null, d0 = Infinity;
      for (const giro of [q.pav, ...buchi]) {
        const bx = giro.reduce((s, a) => s + a[0], 0) / giro.length, by = giro.reduce((s, a) => s + a[1], 0) / giro.length;
        giro.forEach((a, i) => {
          const v = vicinoSegmento(p, a, giro[(i + 1) % giro.length]);
          /* un passo dentro il bordo: verso il centro del pavimento, o via dal centro dell'ingombro */
          const verso = giro === q.pav ? [cx - v[0], cy - v[1]] : [v[0] - bx, v[1] - by], l = Math.hypot(...verso) || 1;
          for (const m of [0.6, 1.5, 3]) {
            const w = [v[0] + (verso[0] / l) * m, v[1] + (verso[1] / l) * m], d = Math.hypot(w[0] - p[0], w[1] - p[1]);
            if (d < d0 && dentro(w)) { d0 = d; meglio = w; }
          }
        });
      }
      return meglio || [cx, cy];
    }
    const libero = (a, b) => {
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8);
      for (let i = 1; i < n; i++) if (!dentro([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n])) return false;
      return true;
    };
    /* strada da a a b. Chi arriva da fuori o esce (una porta, il bordo) fa dritto solo quell'ultimo tratto */
    function percorso(a, b) {
      const da = vicino(a), al = vicino(b), testa = da === a ? [] : [a], coda = al === b ? [] : [b];
      return pulisci([...testa, ...(libero(da, al) ? [da, al] : aggira(da, al)), ...coda]);
    }
    const pulisci = (P) => P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 0.05);
    function aggira(a, b) {
      const chiave = (i, j) => i + ',' + j, cella = (p) => [Math.round((p[0] - a[0]) / PASSO), Math.round((p[1] - a[1]) / PASSO)];
      const punto = (i, j) => [a[0] + i * PASSO, a[1] + j * PASSO], fine = cella(b), costo = new Map([['0,0', 0]]), da = new Map(), aperte = [[0, 0, 0]];
      let arrivo = null;
      for (let giri = 0; aperte.length && giri < 6000; giri++) {
        let m = 0; for (let i = 1; i < aperte.length; i++) if (aperte[i][2] < aperte[m][2]) m = i;
        const [i, j] = aperte.splice(m, 1)[0], qui = costo.get(chiave(i, j));
        if (Math.hypot(i - fine[0], j - fine[1]) < 1.6 && libero(punto(i, j), b)) { arrivo = chiave(i, j); break; }
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const n = chiave(i + di, j + dj), p = punto(i + di, j + dj), c = qui + Math.hypot(di, dj);
          if (!dentro(p) || !libero(punto(i, j), p) || c >= (costo.has(n) ? costo.get(n) : Infinity)) continue;
          costo.set(n, c); da.set(n, chiave(i, j)); aperte.push([i + di, j + dj, c + Math.hypot(i + di - fine[0], j + dj - fine[1])]);
        }
      }
      if (!arrivo) return [a, b];
      const P = [b]; for (let c = arrivo; c; c = da.get(c)) { const [i, j] = c.split(',').map(Number); P.unshift(punto(i, j)); }
      /* via gli zigzag della maglia: si tiene solo dove bisogna girare */
      const out = [P[0]]; let i = 0;
      while (i < P.length - 1) { let j = P.length - 1; while (j > i + 1 && !libero(P[i], P[j])) j--; out.push(P[j]); i = j; }
      return out;
    }
    const lunga = (P) => P.slice(1).reduce((s, p, i) => s + metri(P[i], p), 0);
    /* a che punto della strada si è dopo d metri: passo uguale sul pavimento vero, quindi più lento a vedersi in fondo */
    function aMetri(P, d) {
      for (let i = 1; i < P.length; i++) {
        const l = metri(P[i - 1], P[i]);
        if (d <= l || i === P.length - 1) {
          const A = mondo(P[i - 1]), B = mondo(P[i]), t = l ? Math.min(1, d / l) : 1;
          return { p: t >= 1 ? P[i] : disegno([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]), dx: B[0] - A[0], dz: B[1] - A[1], sx: P[i][0] - P[i - 1][0] };
        }
        d -= l;
      }
      return { p: P[P.length - 1], dx: 0, dz: 0, sx: 0 };
    }
    /* il punto a (destra, più in fondo) metri da p, riportato sul pavimento */
    const accanto = (p, destra, fondo) => { const A = mondo(p); return vicino(disegno([A[0] + destra, A[1] + fondo])); };
    return { alta, mondo, disegno, metri, dentro, vicino, percorso, lunga, aMetri, accanto };
  }

  /* gruppo in piedi attorno a un punto, in metri: gente che si ferma a guardare, non una fila. [destra, fondo] */
  const GRUPPO = [[0, 0], [-0.9, 0.35], [0.6, 0.7], [-0.35, 1.15], [-1.75, -0.15], [0.45, 1.6], [-1.35, 1.25], [0.95, -0.25]];
  function posti(pav, centro, n, stretti) {
    const out = [], m = stretti || 1;
    for (let i = 0; i < n; i++) {
      let p = pav.accanto(centro, GRUPPO[i % GRUPPO.length][0] * m, GRUPPO[i % GRUPPO.length][1] * m);
      /* dove il pavimento è stretto due posti cadono insieme: chi arriva dopo si sposta */
      for (let g = 0; g < 14 && out.some((q) => pav.metri(p, q) < 0.42 * m); g++) p = pav.accanto(centro, Math.cos(g * 2.4) * (0.5 + g * 0.16), Math.sin(g * 2.4) * (0.5 + g * 0.16));
      out.push(p);
    }
    return out;
  }
  /* ombra a terra: dove cade la testa, in centesimi del disegno, per una figura alta m metri con la luce in L */
  function ombra(pav, p, luce, m) {
    const P = pav.mondo(p), L = pav.mondo(luce), dx = P[0] - L[0], dz = P[1] - L[1], d = Math.hypot(dx, dz) || 1, l = m * Math.min(1.1, 0.35 + d * 0.16);
    const q = pav.disegno([P[0] + (dx / d) * l, Math.max(0.8, P[1] + (dz / d) * l)]);
    return [q[0] - p[0], q[1] - p[1]];
  }
  /* quanta luce prende chi sta in p. luci: [x, y dei piedi della luce, raggio in metri, forza, calda 0-1] */
  function chiarore(pav, p, luci, base) {
    let b = base === undefined ? 0.8 : base, caldo = 0, prima = null, forte = 0;
    for (const l of luci || []) {
      const f = l[3] / (1 + (pav.metri(p, l) / l[2]) ** 2); b += f; caldo += f * (l[4] || 0);
      if (f > forte) { forte = f; prima = l; }
    }
    return { luce: Math.min(1.1, b), caldo: Math.min(0.24, caldo * 0.4), da: prima, forte };
  }

  const API = { FORMATO, UOMO, pavimento, posti, ombra, chiarore, dentroPoligono };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.SQ_PASSI = API;
})(typeof window !== 'undefined' ? window : globalThis);
