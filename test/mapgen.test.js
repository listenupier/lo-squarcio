const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SQ_MAPGEN = require('../js/mapgen.js');

function bfsReachable(celle, start) {
  const rows = celle.length;
  const cols = celle[0].length;
  const key = (x, y) => `${x},${y}`;
  const visited = new Set([key(start.x, start.y)]);
  const queue = [{ x: start.x, y: start.y }];
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

  while (queue.length > 0) {
    const cur = queue.shift();
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
      if (celle[ny][nx] !== 0) continue;
      const k = key(nx, ny);
      if (!visited.has(k)) {
        visited.add(k);
        queue.push({ x: nx, y: ny });
      }
    }
  }
  return visited;
}

test('generaStanza è deterministico per stesso strato/seed/dimensioni e rispetta lo schema', () => {
  const a = SQ_MAPGEN.generaStanza({ strato: 3, seed: 4242, cols: 14, rows: 10 });
  const b = SQ_MAPGEN.generaStanza({ strato: 3, seed: 4242, cols: 14, rows: 10 });
  const c = SQ_MAPGEN.generaStanza({ strato: 3, seed: 9999, cols: 14, rows: 10 });

  assert.deepEqual(a, b);
  assert.notDeepEqual(a.celle, c.celle);

  assert.equal(typeof a.id, 'string');
  assert.equal(a.strato, 3);
  assert.equal(a.cols, 14);
  assert.equal(a.rows, 10);
  assert.equal(a.celle.length, 10);
  for (const row of a.celle) {
    assert.equal(row.length, 14);
    for (const v of row) {
      assert.ok(v === 0 || v === 1 || v === 2);
    }
  }
  assert.ok(Array.isArray(a.muri));
  assert.ok(Array.isArray(a.luci));
  assert.ok(a.spawnPg.length >= 4);
  assert.ok(a.spawnMostri.length >= 3);
  assert.equal(typeof a.bioma, 'string');
  assert.ok(a.bioma.length > 0);
});

test('generaStanza garantisce connettività BFS 4-direzionale tra tutti gli spawn su tutti i 12 strati', () => {
  for (let strato = 0; strato < 12; strato++) {
    for (const seed of [1, 77, 1337, 98765]) {
      const m = SQ_MAPGEN.generaStanza({ strato, seed });
      assert.equal(m.cols, 14);
      assert.equal(m.rows, 10);
      assert.ok(m.spawnPg.length >= 4, `strato ${strato} seed ${seed} spawnPg >= 4`);
      assert.ok(m.spawnMostri.length >= 3, `strato ${strato} seed ${seed} spawnMostri >= 3`);

      for (const sp of [...m.spawnPg, ...m.spawnMostri]) {
        assert.equal(m.celle[sp.y][sp.x], 0, `spawn (${sp.x},${sp.y}) deve essere calpestabile`);
      }
      for (const l of m.luci) {
        assert.equal(m.celle[l.y][l.x], 0, `luce (${l.x},${l.y}) deve essere su pavimento calpestabile`);
      }

      const reachable = bfsReachable(m.celle, m.spawnPg[0]);
      for (const sp of [...m.spawnPg, ...m.spawnMostri]) {
        assert.ok(
          reachable.has(`${sp.x},${sp.y}`),
          `spawn (${sp.x},${sp.y}) non raggiungibile su strato ${strato} seed ${seed}`
        );
      }
    }
  }
});

test('parseDD2VTT converte formato Universal VTT in MappaTattica valida', () => {
  const dd2vtt = {
    format: 0.3,
    resolution: {
      map_origin: { x: 0, y: 0 },
      map_size: { x: 12, y: 8 },
      pixels_per_grid: 70
    },
    line_of_sight: [
      [{ x: 4, y: 1 }, { x: 4, y: 5 }, { x: 7, y: 5 }]
    ],
    lights: [
      { position: { x: 2.5, y: 3.5 }, range: 4, intensity: 1, color: 'ffffaa' }
    ]
  };

  const m = SQ_MAPGEN.parseDD2VTT(dd2vtt, { id: 'cripta-test', strato: 5, bioma: 'miniera' });
  assert.equal(m.id, 'cripta-test');
  assert.equal(m.strato, 5);
  assert.equal(m.bioma, 'miniera');
  assert.equal(m.cols, 12);
  assert.equal(m.rows, 8);
  assert.equal(m.celle.length, 8);
  assert.equal(m.celle[0].length, 12);
  assert.ok(m.celle.every(r => r.every(c => c === 0)));

  assert.equal(m.muri.length, 2);
  assert.deepEqual(m.muri[0], [{ x: 4, y: 1 }, { x: 4, y: 5 }]);
  assert.deepEqual(m.muri[1], [{ x: 4, y: 5 }, { x: 7, y: 5 }]);

  assert.equal(m.luci.length, 1);
  assert.equal(m.luci[0].x, 2.5);
  assert.equal(m.luci[0].y, 3.5);
  assert.ok(m.luci[0].raggioChiara > 0);
  assert.ok(m.luci[0].raggioPenombra >= m.luci[0].raggioChiara);

  assert.ok(m.spawnPg.length >= 4);
  assert.ok(m.spawnMostri.length >= 3);
  for (const sp of m.spawnPg) {
    assert.equal(m.celle[sp.y][sp.x], 0);
    assert.ok(sp.x < m.cols / 2);
  }
  for (const sm of m.spawnMostri) {
    assert.equal(m.celle[sm.y][sm.x], 0);
    assert.ok(sm.x >= m.cols / 2);
  }
});

test('calcolaVisibilita gestisce falloff 2->1->0 e blocco dietro celle muro e segmenti muri', () => {
  const celle = Array.from({ length: 7 }, () => Array(9).fill(0));
  celle[3][4] = 1; // muro a colonna 4, riga 3

  const mappa = {
    cols: 9,
    rows: 7,
    celle,
    muri: [
      [{ x: 2, y: 0 }, { x: 2, y: 7 }] // muro verticale tra col 1 e col 2
    ],
    luci: [{ x: 3, y: 3, raggioChiara: 2, raggioPenombra: 4 }]
  };

  const vis = SQ_MAPGEN.calcolaVisibilita(mappa, mappa.luci);
  assert.ok(vis instanceof Uint8Array);
  assert.equal(vis.length, 9 * 7);

  const at = (x, y) => vis[y * mappa.cols + x];
  // Origine luce: chiara (2)
  assert.equal(at(3, 3), 2);
  // Entro raggioChiara (dist 1) senza ostacoli: chiara (2)
  assert.equal(at(3, 2), 2);
  // Entro raggioPenombra (dist 3) verso il basso senza ostacoli: penombra (1)
  assert.equal(at(3, 6), 1);
  // Oltre raggioPenombra (dist 5): buio (0)
  assert.equal(at(8, 3), 0);
  // Dietro cella muro (4,3) -> (5,3) deve essere buio (0)
  assert.equal(at(5, 3), 0);
  // Dietro segmento muro x=2 -> (1,3) deve essere buio (0)
  assert.equal(at(1, 3), 0);
});

test('data/maps/manifest.json e scegliMappa coprono i 12 strati e fonti esterne', () => {
  const manifestPath = path.join(__dirname, '..', 'data', 'maps', 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  assert.equal(manifest.strati.length, 12);
  for (let s = 0; s < 12; s++) {
    assert.ok(manifest.strati.some(e => e.strato === s), `manca strato ${s} nel manifest`);
  }

  for (const src of ['watabou', 'dyson_logos', '2minutetabletop', 'opengameart_cc0']) {
    assert.ok(manifest.fonti[src], `manca fonte ${src} nel manifest`);
  }

  const m0 = SQ_MAPGEN.scegliMappa(manifest, 0, 123);
  const m11 = SQ_MAPGEN.scegliMappa(manifest, 11, 123);
  assert.equal(m0.strato, 0);
  assert.equal(m11.strato, 11);
  assert.ok(m0.spawnPg.length >= 4);
  assert.ok(m11.spawnMostri.length >= 3);

  const fallback = SQ_MAPGEN.scegliMappa(null, 4, 555);
  assert.equal(fallback.strato, 4);
  assert.equal(fallback.cols, 14);
  assert.equal(fallback.rows, 10);
});

test('export browser IIFE popola globalThis.SQ_MAPGEN quando module non è definito', () => {
  const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'mapgen.js'), 'utf8');
  const sandbox = { globalThis: {} };
  vm.runInNewContext(code, sandbox);
  assert.ok(sandbox.globalThis.SQ_MAPGEN);
  assert.equal(typeof sandbox.globalThis.SQ_MAPGEN.generaStanza, 'function');
  assert.equal(typeof sandbox.globalThis.SQ_MAPGEN.parseDD2VTT, 'function');
  assert.equal(typeof sandbox.globalThis.SQ_MAPGEN.calcolaVisibilita, 'function');
  assert.equal(typeof sandbox.globalThis.SQ_MAPGEN.scegliMappa, 'function');
});

test('partenza: eroi e nemici sfalsati su due colonne, ai due lati, nessuno in fila dietro un compagno', () => {
  for (let strato = 0; strato < 12; strato++) for (let seed = 1; seed <= 20; seed++) {
    const m = SQ_MAPGEN.generaStanza({ strato, seed, cols: 10, rows: 8 });
    assert.deepEqual(m.spawnPg, [{ x: 0, y: 7 }, { x: 1, y: 6 }, { x: 0, y: 5 }, { x: 1, y: 4 }]);
    assert.deepEqual(m.spawnMostri, [{ x: 9, y: 0 }, { x: 8, y: 1 }, { x: 9, y: 2 }]);
  }
});

test('impianti: ogni pianta e ogni partenza danno una stanza giocabile, varia, con gli schieramenti lontani uguale', () => {
  const { IMPIANTI, PARTENZE } = SQ_MAPGEN;
  const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  for (const [cols, rows] of [[12, 9], [14, 9]]) for (const impianto of IMPIANTI) for (const partenza of PARTENZE) for (let seed = 1; seed <= 12; seed++) {
    const m = SQ_MAPGEN.generaStanza({ strato: seed % 12, seed, cols, rows, impianto, partenza }), nome = `${impianto} ${partenza} ${seed}`;
    const spawn = [...m.spawnPg, ...m.spawnMostri], via = bfsReachable(m.celle, m.spawnPg[0]);
    assert.ok(m.spawnPg.length === 4 && m.spawnMostri.length === 3, nome);
    for (const c of spawn) assert.ok(via.has(`${c.x},${c.y}`), nome + ' partenza chiusa');
    const libere = m.celle.flat().filter((c) => c === 0).length;
    assert.ok(libere >= cols * rows * 0.6, `${nome}: solo ${libere} caselle libere`);
    // tutto quello che si può calpestare si può anche raggiungere, a parte ciò che chiude l'oggetto da usare
    assert.ok(via.size >= libere - 2, `${nome}: ${libere - via.size} caselle chiuse`);
    const vicini = Math.min(...m.spawnPg.flatMap((a) => m.spawnMostri.map((b) => dist(a, b))));
    assert.ok(vicini >= 5, `${nome}: schieramenti a ${vicini}`);
  }
  // in ogni strato, dieci stanze di fila non si somigliano tutte
  for (let strato = 0; strato < 12; strato++) {
    const visti = new Set(), da = new Set();
    for (let seed = 1; seed <= 40; seed++) { const m = SQ_MAPGEN.generaStanza({ strato, seed, cols: 12, rows: 9 }); visti.add(m.impianto); da.add(m.partenza); }
    assert.ok(visti.size >= 4 && da.size >= 3, `strato ${strato}: ${[...visti]} da ${[...da]}`);
  }
});
