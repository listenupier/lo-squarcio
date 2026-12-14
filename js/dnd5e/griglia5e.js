/* Baratro D&D 5e — Griglia tattica: distanze, movimento, portata e linea di vista (quadretto = 1,5 m, diagonale = 1) */
(function (root) {
  'use strict';

  const TAGLIE = ['minuscola', 'piccola', 'media', 'grande', 'enorme', 'mastodontica'];
  const DIREZIONI = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

  const chiave = (x, y) => `${x},${y}`;

  function distanza(a, b) {
    return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  }

  function libera(mappa, x, y) {
    return x >= 0 && y >= 0 && x < mappa.cols && y < mappa.rows && mappa.celle[y][x] === 0;
  }

  function indiceTaglia(t) {
    const i = TAGLIE.indexOf(t || 'media');
    return i < 0 ? 2 : i;
  }

  function raggiungibili(mappa, creature, attore, passi) {
    const occupanti = new Map();
    for (const c of creature) {
      if (c.id === attore.id || c.stato === 'morto') continue;
      occupanti.set(chiave(c.x, c.y), c);
    }
    const tAtt = indiceTaglia(attore.taglia);
    const best = new Map([[chiave(attore.x, attore.y), { costo: 0, da: null }]]);
    const coda = [{ x: attore.x, y: attore.y, costo: 0 }];
    while (coda.length) {
      coda.sort((p, q) => p.costo - q.costo);
      const cur = coda.shift();
      if (cur.costo > best.get(chiave(cur.x, cur.y)).costo) continue;
      for (const [dx, dy] of DIREZIONI) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (!libera(mappa, nx, ny)) continue;
        const k = chiave(nx, ny);
        const occ = occupanti.get(k);
        // 5.2: si attraversano alleati, creature incapacitate e creature di 2 taglie diverse; mai ci si ferma sopra
        if (occ && occ.lato !== attore.lato && occ.stato === 'attivo' && Math.abs(indiceTaglia(occ.taglia) - tAtt) < 2) continue;
        // 5.2: attraversare lo spazio di un'altra creatura è terreno difficile
        const passo = (mappa.difficile && mappa.difficile.has(k)) || occ ? 2 : 1;
        const costo = cur.costo + passo;
        if (costo > passi) continue;
        const prev = best.get(k);
        if (prev && prev.costo <= costo) continue;
        best.set(k, { costo, da: chiave(cur.x, cur.y) });
        coda.push({ x: nx, y: ny, costo });
      }
    }
    const out = new Map();
    for (const [k, v] of best) {
      if (v.da === null) continue;
      if (occupanti.has(k)) continue; // si attraversa, non ci si ferma
      out.set(k, v);
    }
    // conserva i nodi intermedi (anche quelli occupati) per ricostruire i percorsi
    Object.defineProperty(out, 'tutti', { value: best, enumerable: false });
    return out;
  }

  function percorso(raggiunte, dest) {
    const tutti = raggiunte.tutti || raggiunte;
    let k = chiave(dest.x, dest.y);
    if (!raggiunte.has(k)) return [];
    const passi = [];
    while (k && tutti.get(k) && tutti.get(k).da !== null) {
      const [x, y] = k.split(',').map(Number);
      passi.unshift({ x, y });
      k = tutti.get(k).da;
    }
    return passi;
  }

  function inPortata(att, bers, portata) {
    return distanza(att, bers) <= portata;
  }

  function lineaDiVista(mappa, a, b) {
    const ax = a.x + 0.5;
    const ay = a.y + 0.5;
    const bx = b.x + 0.5;
    const by = b.y + 0.5;
    const lung = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    const n = Math.max(1, Math.ceil(lung / 0.25));
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const cx = Math.floor(ax + (bx - ax) * t);
      const cy = Math.floor(ay + (by - ay) * t);
      if ((cx === a.x && cy === a.y) || (cx === b.x && cy === b.y)) continue;
      if (!libera(mappa, cx, cy)) return false;
    }
    return true;
  }

  const SQ_GRIGLIA5E = { TAGLIE, chiave, distanza, libera, raggiungibili, percorso, inPortata, lineaDiVista };

  if (typeof module !== 'undefined') module.exports = SQ_GRIGLIA5E;
  else root.SQ_GRIGLIA5E = SQ_GRIGLIA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
