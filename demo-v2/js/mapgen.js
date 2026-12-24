/* Baratro — Generatore Procedurale Mappe, Parser .dd2vtt e Visibilità */
(function (root) {
  'use strict';

  const BIOMI = [
    'porto', 'magazzino', 'frutteto', 'nebbia',
    'campanile', 'miniera', 'silenzio', 'allagato',
    'prigione', 'archivio', 'fossa', 'abisso'
  ];

  function hashSeed(seed) {
    if (seed === undefined || seed === null) return 1;
    if (typeof seed === 'number' && Number.isFinite(seed)) return seed >>> 0;
    const str = String(seed);
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clampStrato(strato) {
    const n = Number.isFinite(strato) ? (strato | 0) : 0;
    return Math.max(0, Math.min(11, n));
  }

  function calcolaSpawn(celle, cols, rows) {
    const midX = Math.floor(cols / 2);
    const spawnPg = [];
    const spawnMostri = [];

    // Partenza sfalsata: una fila sì e una no si sta un passo avanti, così sul tabellone nessuno copre chi ha dietro.
    // Vale allo stesso modo per le due parti: la distanza fra i due schieramenti resta pari.
    for (let i = 0; i < rows && spawnPg.length < 4; i++) {
      const c = { x: i % 2, y: rows - 1 - i };
      if (celle[c.y][c.x] === 0) spawnPg.push(c);
    }
    for (let i = 0; i < rows && spawnMostri.length < 3; i++) {
      const c = { x: cols - 1 - (i % 2), y: i };
      if (celle[c.y][c.x] === 0) spawnMostri.push(c);
    }
    const presa = (lista, x, y) => lista.some(p => p.x === x && p.y === y);

    // Se non bastano. PG: lato sinistro, dal basso verso l'alto
    for (let x = 0; x < midX && spawnPg.length < 4; x++) {
      for (let y = rows - 1; y >= 0 && spawnPg.length < 4; y--) {
        if (celle[y][x] === 0 && !presa(spawnPg, x, y)) spawnPg.push({ x, y });
      }
    }
    // Fallback se lato sinistro non ha abbastanza celle libere
    for (let y = rows - 1; y >= 0 && spawnPg.length < 4; y--) {
      for (let x = 0; x < cols && spawnPg.length < 4; x++) {
        if (celle[y][x] === 0 && !presa(spawnPg, x, y)) {
          spawnPg.push({ x, y });
        }
      }
    }

    // Mostri: lato destro, dall'alto verso il basso
    for (let x = cols - 1; x >= midX && spawnMostri.length < 3; x--) {
      for (let y = 0; y < rows && spawnMostri.length < 3; y++) {
        if (celle[y][x] === 0 && !presa(spawnMostri, x, y)) spawnMostri.push({ x, y });
      }
    }
    for (let y = 0; y < rows && spawnMostri.length < 3; y++) {
      for (let x = cols - 1; x >= 0 && spawnMostri.length < 3; x--) {
        if (celle[y][x] === 0 && !presa(spawnMostri, x, y)) {
          spawnMostri.push({ x, y });
        }
      }
    }

    return { spawnPg, spawnMostri };
  }

  function bfs(celle, start) {
    const rows = celle.length;
    const cols = celle[0].length;
    const visited = new Set([`${start.x},${start.y}`]);
    const queue = [start];
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (queue.length > 0) {
      const cur = queue.shift();
      for (const [dx, dy] of dirs) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
        if (celle[ny][nx] !== 0) continue;
        const k = `${nx},${ny}`;
        if (!visited.has(k)) {
          visited.add(k);
          queue.push({ x: nx, y: ny });
        }
      }
    }
    return visited;
  }

  function assicuraConnettivita(celle, spawnPg, spawnMostri) {
    const all = [...spawnPg, ...spawnMostri];
    for (const sp of all) {
      celle[sp.y][sp.x] = 0;
    }
    const anchor = spawnPg[0];
    let visited = bfs(celle, anchor);

    for (const sp of all) {
      if (visited.has(`${sp.x},${sp.y}`)) continue;
      // Scava corridoio a L verso anchor
      let cx = sp.x;
      let cy = sp.y;
      while (cx !== anchor.x) {
        cx += cx < anchor.x ? 1 : -1;
        celle[cy][cx] = 0;
      }
      while (cy !== anchor.y) {
        cy += cy < anchor.y ? 1 : -1;
        celle[cy][cx] = 0;
      }
      visited = bfs(celle, anchor);
    }
  }

  /* Oggetto da usare nello scontro (js/dnd5e/stanza5e.js): occupa due caselle di muro affiancate, e «mira» è il centro della zona 3x3 dove colpisce.
     Solo negli strati che hanno il modello giusto. Se due muri affiancati non ci sono, ne alza uno accanto a un altro, senza chiudere passaggi. */
  const OGGETTO_DI = { 0: 'argano', 1: 'bilancia', 2: 'tronco_caduto', 3: 'cresta', 4: 'tetto_sommerso', 5: 'frana', 6: 'banco_fasce', 7: 'barca', 8: 'muro_cella', 9: 'scaffale_doppio', 10: 'cumulo_grande', 11: 'mascella' };
  function mettiOggetto(celle, strato, spawnPg, spawnMostri, rng) {
    const tipo = OGGETTO_DI[strato], rows = celle.length, cols = celle[0].length;
    if (!tipo) return [];
    const presa = new Set([...spawnPg, ...spawnMostri].map((c) => `${c.x},${c.y}`));
    const val = (x, y) => (celle[y] ? celle[y][x] : undefined);
    const raggiunte = bfs(celle, spawnPg[0]);
    const mira = (a, b) => {
      let meglio = null;
      for (let y = 1; y < rows - 1; y++) for (let x = 2; x < cols - 2; x++) {
        const d = Math.min(...[a, b].map((q) => Math.max(Math.abs(q.x - x), Math.abs(q.y - y))));
        if (d < 2 || d > 3) continue; // chi usa l'oggetto può starne fuori
        let n = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (val(x + i, y + j) === 0) n += 1;
        const v = n - Math.abs(x - (cols - 1) / 2) * 0.4;
        if (val(x, y) === 0 && n >= 6 && (!meglio || v > meglio.v)) meglio = { x, y, v };
      }
      return meglio && { x: meglio.x, y: meglio.y };
    };
    const coppie = [];
    for (let y = 1; y < rows - 1; y++) for (let x = 2; x < cols - 2; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const a = { x, y }, b = { x: x + dx, y: y + dy };
      if (b.x >= cols - 2 || b.y >= rows - 1 || presa.has(`${a.x},${a.y}`) || presa.has(`${b.x},${b.y}`)) continue;
      const muri = (val(a.x, a.y) === 1) + (val(b.x, b.y) === 1);
      coppie.push({ a, b, voto: muri * 2 + rng() - Math.abs(x - cols / 2) * 0.2 });
    }
    for (const { a, b } of coppie.sort((p, q) => q.voto - p.voto)) {
      const prima = [val(a.x, a.y), val(b.x, b.y)];
      celle[a.y][a.x] = 1;
      celle[b.y][b.x] = 1;
      const m = mira(a, b);
      const viste = m && bfs(celle, spawnPg[0]);
      // nessuna casella deve restare tagliata fuori, a parte le due occupate
      const tolte = [a, b].filter((q) => raggiunte.has(`${q.x},${q.y}`)).length;
      if (m && viste.size === raggiunte.size - tolte && viste.has(`${m.x},${m.y}`)) return [{ id: 'og1', tipo, celle: [a, b], mira: m }];
      celle[a.y][a.x] = prima[0];
      celle[b.y][b.x] = prima[1];
    }
    return [];
  }

  // Caselle ingombre (funi, macerie): attraversarle costa due passi. A chiazze di una o due, mai dove si comincia
  function ingombra(celle, spawnPg, spawnMostri, rng) {
    const rows = celle.length, cols = celle[0].length, out = new Set();
    const presa = new Set([...spawnPg, ...spawnMostri].map((c) => `${c.x},${c.y}`));
    const metti = (x, y) => { const k = `${x},${y}`; if (celle[y] && celle[y][x] === 0 && !presa.has(k)) out.add(k); };
    for (let y = 0; y < rows; y++) for (let x = 2; x < cols - 2; x++) {
      if (rng() >= 0.07) continue;
      metti(x, y);
      if (rng() < 0.6) metti(x + (rng() < 0.5 ? 1 : 0), y + (rng() < 0.5 ? 1 : 0));
    }
    return [...out];
  }

  function estraiMuriDaCelle(celle, cols, rows) {
    const muri = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (celle[y][x] !== 1) continue;
        if (y === 0 || celle[y - 1][x] !== 1) muri.push([{ x, y }, { x: x + 1, y }]);
        if (y === rows - 1 || celle[y + 1][x] !== 1) muri.push([{ x, y: y + 1 }, { x: x + 1, y: y + 1 }]);
        if (x === 0 || celle[y][x - 1] !== 1) muri.push([{ x, y }, { x, y: y + 1 }]);
        if (x === cols - 1 || celle[y][x + 1] !== 1) muri.push([{ x: x + 1, y }, { x: x + 1, y: y + 1 }]);
      }
    }
    return muri;
  }

  function generaStanza(opts = {}) {
    const s = clampStrato(opts.strato);
    const seedNum = hashSeed(opts.seed);
    const cols = Math.max(6, (opts.cols | 0) || 14);
    const rows = Math.max(5, (opts.rows | 0) || 10);
    const bioma = opts.bioma || BIOMI[s];
    const rng = mulberry32((seedNum ^ ((s + 1) * 0x9e3779b1)) >>> 0);

    const celle = Array.from({ length: rows }, () => Array(cols).fill(0));
    const wallChance = 0.12 + (s % 4) * 0.02;
    const hazardChance = (s === 0 || s === 7 || s === 10 || s === 11) ? 0.10 : 0.04;

    for (let y = 1; y < rows - 1; y++) {
      for (let x = 2; x < cols - 2; x++) {
        const r = rng();
        if (r < wallChance) {
          celle[y][x] = 1;
        } else if (r < wallChance + hazardChance) {
          celle[y][x] = 2;
        }
      }
    }

    // Assicura celle spawn pulite ai bordi
    for (let y = rows - 2; y < rows; y++) {
      celle[y][0] = 0;
      celle[y][1] = 0;
    }
    for (let y = 0; y < 2; y++) {
      celle[y][cols - 1] = 0;
      celle[y][cols - 2] = 0;
    }

    const { spawnPg, spawnMostri } = calcolaSpawn(celle, cols, rows);
    assicuraConnettivita(celle, spawnPg, spawnMostri);

    // con un seme a parte: le altre estrazioni della stanza restano quelle di sempre
    const rngExtra = mulberry32((seedNum ^ ((s + 7) * 0x85ebca6b)) >>> 0);
    const oggetti = mettiOggetto(celle, s, spawnPg, spawnMostri, rngExtra);
    const difficile = ingombra(celle, spawnPg, spawnMostri, rngExtra);

    const muri = estraiMuriDaCelle(celle, cols, rows);
    const numLuci = s >= 8 ? 1 : (s >= 4 ? 2 : 3);
    const floorTiles = [];
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        if (celle[y][x] === 0) floorTiles.push({ x, y });
      }
    }
    if (floorTiles.length === 0) {
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (celle[y][x] === 0) floorTiles.push({ x, y });
        }
      }
    }
    const luci = [];
    for (let i = 0; i < numLuci; i++) {
      let lx = Math.floor(rng() * (cols - 2)) + 1;
      let ly = Math.floor(rng() * (rows - 2)) + 1;
      if (celle[ly][lx] !== 0 && floorTiles.length > 0) {
        const picked = floorTiles[Math.floor(rng() * floorTiles.length)];
        lx = picked.x;
        ly = picked.y;
      }
      const rc = s >= 8 ? 2 : 3;
      const rp = s >= 8 ? 4 : 6;
      luci.push({ x: lx, y: ly, raggioChiara: rc, raggioPenombra: rp });
    }

    return {
      id: `stanza-${s}-${seedNum}`,
      strato: s,
      cols,
      rows,
      celle,
      muri,
      luci,
      spawnPg,
      spawnMostri,
      difficile,
      oggetti,
      bioma
    };
  }

  function parseDD2VTT(jsonObj, meta = {}) {
    const mapSize = jsonObj && jsonObj.resolution && jsonObj.resolution.map_size;
    const cols = Math.max(6, ((mapSize && mapSize.x) | 0) || meta.cols || 14);
    const rows = Math.max(5, ((mapSize && mapSize.y) | 0) || meta.rows || 10);
    const celle = Array.from({ length: rows }, () => Array(cols).fill(0));

    const muri = [];
    const polylines = (jsonObj && Array.isArray(jsonObj.line_of_sight)) ? jsonObj.line_of_sight : [];
    for (const poly of polylines) {
      if (!Array.isArray(poly) || poly.length < 2) continue;
      for (let i = 0; i < poly.length - 1; i++) {
        muri.push([
          { x: poly[i].x, y: poly[i].y },
          { x: poly[i + 1].x, y: poly[i + 1].y }
        ]);
      }
    }

    const rawLights = (jsonObj && Array.isArray(jsonObj.lights)) ? jsonObj.lights : [];
    const luci = rawLights.map(l => {
      const pos = l.position || l;
      const range = Number.isFinite(l.range) ? l.range : 4;
      const raggioChiara = Number.isFinite(l.raggioChiara)
        ? l.raggioChiara
        : Math.max(1, Math.round(range * 0.5));
      const raggioPenombra = Number.isFinite(l.raggioPenombra)
        ? l.raggioPenombra
        : Math.max(raggioChiara + 1, Math.round(range));
      return { x: pos.x, y: pos.y, raggioChiara, raggioPenombra };
    });

    const { spawnPg, spawnMostri } = calcolaSpawn(celle, cols, rows);
    const strato = clampStrato(meta.strato ?? 0);

    return {
      id: meta.id || 'dd2vtt',
      strato,
      cols,
      rows,
      celle,
      muri,
      luci,
      spawnPg,
      spawnMostri,
      bioma: meta.bioma || BIOMI[strato]
    };
  }

  function orient(ax, ay, bx, by, cx, cy) {
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  }

  function onSegment(ax, ay, bx, by, px, py) {
    return (
      px >= Math.min(ax, bx) - 1e-9 &&
      px <= Math.max(ax, bx) + 1e-9 &&
      py >= Math.min(ay, by) - 1e-9 &&
      py <= Math.max(ay, by) + 1e-9
    );
  }

  function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
    const o1 = orient(ax, ay, bx, by, cx, cy);
    const o2 = orient(ax, ay, bx, by, dx, dy);
    const o3 = orient(cx, cy, dx, dy, ax, ay);
    const o4 = orient(cx, cy, dx, dy, bx, by);

    if (((o1 > 1e-9 && o2 < -1e-9) || (o1 < -1e-9 && o2 > 1e-9)) &&
        ((o3 > 1e-9 && o4 < -1e-9) || (o3 < -1e-9 && o4 > 1e-9))) {
      return true;
    }
    if (Math.abs(o1) <= 1e-9 && onSegment(ax, ay, bx, by, cx, cy)) return true;
    if (Math.abs(o2) <= 1e-9 && onSegment(ax, ay, bx, by, dx, dy)) return true;
    if (Math.abs(o3) <= 1e-9 && onSegment(cx, cy, dx, dy, ax, ay)) return true;
    if (Math.abs(o4) <= 1e-9 && onSegment(cx, cy, dx, dy, bx, by)) return true;
    return false;
  }

  function hasLineOfSight(lx, ly, tx, ty, cx, cy, celle, cols, rows, muri) {
    const dist = Math.hypot(tx - lx, ty - ly);
    if (dist < 1e-6) return true;

    // Controllo celle muro lungo il raggio
    const steps = Math.max(2, Math.ceil(dist * 4));
    const startGx = Math.floor(lx);
    const startGy = Math.floor(ly);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const gx = Math.floor(lx + (tx - lx) * t);
      const gy = Math.floor(ly + (ty - ly) * t);
      if (gx < 0 || gx >= cols || gy < 0 || gy >= rows) return false;
      if ((gx !== cx || gy !== cy) && (gx !== startGx || gy !== startGy)) {
        if (celle[gy][gx] === 1) return false;
      }
    }

    // Controllo segmenti muro
    for (let i = 0; i < muri.length; i++) {
      const seg = muri[i];
      if (segmentsIntersect(lx, ly, tx, ty, seg[0].x, seg[0].y, seg[1].x, seg[1].y)) {
        return false;
      }
    }
    return true;
  }

  function calcolaVisibilita(mappa, originiLuce) {
    const cols = mappa.cols;
    const rows = mappa.rows;
    const celle = mappa.celle;
    const muri = mappa.muri || [];
    const luci = originiLuce || mappa.luci || [];
    const out = new Uint8Array(cols * rows);

    for (const l of luci) {
      const lx = Number.isInteger(l.x) ? l.x + 0.5 : l.x;
      const ly = Number.isInteger(l.y) ? l.y + 0.5 : l.y;
      const rc = l.raggioChiara ?? 2;
      const rp = l.raggioPenombra ?? Math.max(rc, 4);

      const minX = Math.max(0, Math.floor(lx - rp));
      const maxX = Math.min(cols - 1, Math.ceil(lx + rp));
      const minY = Math.max(0, Math.floor(ly - rp));
      const maxY = Math.min(rows - 1, Math.ceil(ly + rp));

      for (let cy = minY; cy <= maxY; cy++) {
        for (let cx = minX; cx <= maxX; cx++) {
          const tx = cx + 0.5;
          const ty = cy + 0.5;
          const dist = Math.hypot(tx - lx, ty - ly);
          if (dist > rp + 1e-6) continue;

          const lvl = dist <= rc + 1e-6 ? 2 : 1;
          const idx = cy * cols + cx;
          if (lvl <= out[idx]) continue;

          if (hasLineOfSight(lx, ly, tx, ty, cx, cy, celle, cols, rows, muri)) {
            out[idx] = lvl;
          }
        }
      }
    }
    return out;
  }

  function scegliMappa(manifest, strato = 0, seed = 1) {
    const s = clampStrato(strato);
    const list = manifest && Array.isArray(manifest.strati)
      ? manifest.strati.filter(e => e.strato === s)
      : [];

    if (list.length === 0) {
      return generaStanza({ strato: s, seed });
    }

    const rng = mulberry32(hashSeed(seed));
    const entry = list[Math.floor(rng() * list.length)];
    if (entry.dd2vtt) {
      return parseDD2VTT(entry.dd2vtt, entry);
    }
    return generaStanza({
      strato: s,
      seed,
      cols: entry.cols,
      rows: entry.rows,
      bioma: entry.bioma
    });
  }

  const SQ_MAPGEN = {
    generaStanza,
    parseDD2VTT,
    calcolaVisibilita,
    scegliMappa
  };

  if (typeof module !== 'undefined') module.exports = SQ_MAPGEN;
  else root.SQ_MAPGEN = SQ_MAPGEN;
})(typeof globalThis !== 'undefined' ? globalThis : this);
