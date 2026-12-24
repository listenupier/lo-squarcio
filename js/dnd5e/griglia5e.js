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

  // caselle ingombre: elenco di chiavi «x,y» nella mappa (nei test può essere un Set)
  function difficile(mappa, k) {
    const d = mappa.difficile;
    return Boolean(d && (Array.isArray(d) ? d.includes(k) : d.has(k)));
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
        if (occ && occ.lato !== attore.lato && occ.stato === 'attivo' && Math.abs(indiceTaglia(occ.taglia) - tAtt) < 2 &&
          !(attore.agile && indiceTaglia(occ.taglia) > tAtt)) continue; // l'halfling passa tra le gambe di chi è più grande
        // 5.2: attraversare lo spazio di un'altra creatura è terreno difficile
        const passo = (!attore.passoLieve && difficile(mappa, k)) || occ ? 2 : 1;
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

  // un punto dentro il cono che parte da c e guarda la cella: lunghezza in caselle, apertura come coseno
  function inCono(c, cella, o, lung = 3, apertura = 0.7) {
    if (distanza(o, c) > lung || (o.x === c.x && o.y === c.y)) return false;
    const vx = cella.x - c.x, vy = cella.y - c.y, ox = o.x - c.x, oy = o.y - c.y;
    return (ox * vx + oy * vy) / ((Math.hypot(ox, oy) || 1) * (Math.hypot(vx, vy) || 1)) >= apertura;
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

  function cellaPiena(mappa, x, y, extra) {
    if (x < 0 || y < 0 || x >= mappa.cols || y >= mappa.rows) return true;
    if (mappa.celle[y][x] !== 0) return true;
    return Boolean(extra && extra.has(chiave(x, y)));
  }

  // Un punto dentro una casella piena blocca; sul bordo blocca solo se le caselle dei due lati sono piene
  function dentroOstacolo(mappa, px, py, extra) {
    const cx = Math.floor(px);
    const cy = Math.floor(py);
    const sx = px === cx;
    const sy = py === cy;
    const p = (x, y) => cellaPiena(mappa, x, y, extra);
    if (!sx && !sy) return p(cx, cy);
    if (sx && !sy) return p(cx - 1, cy) && p(cx, cy);
    if (!sx && sy) return p(cx, cy - 1) && p(cx, cy);
    return (p(cx - 1, cy - 1) && p(cx, cy)) || (p(cx, cy - 1) && p(cx - 1, cy));
  }

  function segmentoBloccato(mappa, ax, ay, bx, by, escluse, extra) {
    const lung = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    const n = Math.max(2, Math.ceil(lung / 0.05));
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const px = ax + (bx - ax) * t;
      const py = ay + (by - ay) * t;
      const k = chiave(Math.floor(px), Math.floor(py));
      if (escluse.has(k)) continue;
      if (dentroOstacolo(mappa, px, py, extra)) return true;
    }
    return false;
  }

  const LIVELLI_COPERTURA = [
    { livello: 0, nome: 'nessuna', bonusCa: 0 },
    { livello: 1, nome: 'mezza', bonusCa: 2 },
    { livello: 2, nome: 'tre quarti', bonusCa: 5 },
    { livello: 3, nome: 'totale', bonusCa: 0 }
  ];

  // 5.2 su griglia: dall'angolo migliore del quadretto dell'attaccante si tirano le linee ai 4 angoli del bersaglio.
  // 1-2 linee bloccate dai muri = mezza, 3-4 = tre quarti, tutto bloccato = totale. Una creatura in mezzo dà almeno mezza.
  // nebbia di Dolmor (strati5e.js): conta solo tra due creature avversarie, non per le caselle
  function nellaNebbia(mappa, att, bers) {
    if (!mappa.nebbia || !att.lato || !bers.lato || att.lato === bers.lato || distanza(att, bers) <= mappa.nebbia) return false;
    return !((mappa.segnalati || {})[att.lato === 'pg' ? 'pg' : 'altri'] || []).includes(bers.id);
  }
  function copertura(mappa, creature, att, bers) {
    if (nellaNebbia(mappa, att, bers)) return { ...LIVELLI_COPERTURA[3] };
    const escluse = new Set([chiave(att.x, att.y), chiave(bers.x, bers.y)]);
    const angoli = (c) => [[c.x, c.y], [c.x + 1, c.y], [c.x, c.y + 1], [c.x + 1, c.y + 1]];
    let minimo = 4;
    for (const [ax, ay] of angoli(att)) {
      let bloccate = 0;
      for (const [bx, by] of angoli(bers)) {
        if (segmentoBloccato(mappa, ax, ay, bx, by, escluse, null)) bloccate++;
      }
      minimo = Math.min(minimo, bloccate);
      if (minimo === 0) break;
    }
    let livello = minimo === 0 ? 0 : minimo <= 2 ? 1 : 2;
    if (minimo === 4 && !lineaDiVista(mappa, att, bers)) livello = 3;
    if (livello < 1) {
      const occupate = new Set((creature || [])
        .filter((c) => c.stato !== 'morto' && c.id !== att.id && c.id !== bers.id)
        .map((c) => chiave(c.x, c.y)));
      if (occupate.size && segmentoBloccato(mappa, att.x + 0.5, att.y + 0.5, bers.x + 0.5, bers.y + 0.5, escluse, occupate)) livello = 1;
    }
    return { ...LIVELLI_COPERTURA[livello] };
  }

  const SQ_GRIGLIA5E = { TAGLIE, chiave, distanza, libera, difficile, raggiungibili, percorso, inCono, inPortata, lineaDiVista, copertura };

  if (typeof module !== 'undefined') module.exports = SQ_GRIGLIA5E;
  else root.SQ_GRIGLIA5E = SQ_GRIGLIA5E;
})(typeof globalThis !== 'undefined' ? globalThis : this);
