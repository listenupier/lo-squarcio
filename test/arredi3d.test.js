const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const A = require('../js/arredi3d.js');
const B = require('../js/board3d.js');
const MAP = require('../js/mapgen.js');

const FINTI = ['blocco', 'blocco2', 'minuto', 'pozza', 'fondo', 'bordo', 'luce'].flatMap((uso) => [1, 2].map((k) => ({ n: uso + k, uso, peso: 1, base: uso === 'fondo' ? 2.5 : 1 })));
const cella = (m, p) => ({ x: Math.round(p.x + (m.cols - 1) / 2), y: Math.round(p.z + (m.rows - 1) / 2) });

test('disponi: stessa mappa, stessi arredi (ogni telefono vede la stessa stanza)', () => {
  const m = MAP.generaStanza({ strato: 2, seed: 7, cols: 10, rows: 8 });
  assert.deepEqual(A.disponi(m, FINTI), A.disponi(m, FINTI));
});

test('disponi: ogni casella piena ha il suo arredo e nessun arredo alto sta su una casella calpestabile', () => {
  for (let strato = 0; strato < 12; strato++) for (const seed of [1, 9, 42]) {
    const m = MAP.generaStanza({ strato, seed, cols: 10, rows: 8 });
    const coperte = new Map();
    const segna = (x, y) => { const k = x + ',' + y; coperte.set(k, (coperte.get(k) || 0) + 1); };
    for (const p of A.disponi(m, FINTI)) {
      if (p.uso === 'blocco') { const c = cella(m, p); segna(c.x, c.y); }
      if (p.uso === 'blocco2') {
        const oriz = p.r === 0;
        for (const s of [-0.5, 0.5]) { const c = cella(m, { x: p.x + (oriz ? s : 0), z: p.z + (oriz ? 0 : s) }); segna(c.x, c.y); }
      }
      if (p.uso === 'fondo' || p.uso === 'bordo') {
        assert.ok(Math.abs(p.x) > m.cols / 2 || Math.abs(p.z) > m.rows / 2, 'lo scenario resta fuori dal campo');
      }
      if (p.uso === 'minuto' || p.uso === 'luce') { const c = cella(m, p); assert.equal(m.celle[c.y][c.x], 0); }
      if (p.uso === 'pozza') { const c = cella(m, p); assert.equal(m.celle[c.y][c.x], 2); }
    }
    for (let y = 0; y < m.rows; y++) for (let x = 0; x < m.cols; x++) {
      assert.equal(coperte.get(x + ',' + y) || 0, m.celle[y][x] === 1 ? 1 : 0, `strato ${strato} seed ${seed} casella ${x},${y}`);
    }
  }
});

test('disponi: lo scenario alto sta solo dietro (nord e ovest), mai fra la camera e il campo', () => {
  const m = MAP.generaStanza({ strato: 0, seed: 3, cols: 10, rows: 8 });
  for (const p of A.disponi(m, FINTI)) if (p.uso === 'fondo') assert.ok(p.x < -m.cols / 2 || p.z < -m.rows / 2);
});

test('disponi: con densità bassa (telefoni modesti) i pezzi diminuiscono, le coperture no', () => {
  const m = MAP.generaStanza({ strato: 5, seed: 3, cols: 10, rows: 8 });
  const conta = (d, f) => A.disponi(m, FINTI, { densita: d }).filter(f).length;
  assert.ok(conta(0.6, () => true) < conta(1, () => true));
  const piene = m.celle.flat().filter((v) => v === 1).length;
  const caselle = A.disponi(m, FINTI, { densita: 0.6 }).reduce((t, p) => t + (p.uso === 'blocco' ? 1 : p.uso === 'blocco2' ? 2 : 0), 0);
  assert.equal(caselle, piene);
});

test('limitaPanIso: la mappa che entra resta centrata, quella grande si sposta solo fino al bordo', () => {
  const c = B.limitaPanIso(4, -3, 10, 8, 20, 20);
  assert.ok(Math.abs(c.panX) < 1e-9 && Math.abs(c.panZ) < 1e-9);
  const l = B.limitaPanIso(50, -50, 10, 8, 3, 3);
  assert.ok(l.panX > 0 && l.panX < 6);
});

for (let s = 0; s < 12; s++) {
  test(`arredi dello strato ${s + 1}: file valido, tutti gli usi presenti, leggero`, () => {
    const f = path.join(__dirname, '..', 'art', 'arredi', `strato_${String(s + 1).padStart(2, '0')}.js`);
    assert.ok(fs.statSync(f).size < 1.7e6, 'troppo pesante per il telefono');
    delete globalThis.SQ_ARREDI_DATI;
    delete require.cache[f];
    require(f);
    const d = globalThis.SQ_ARREDI_DATI[s];
    assert.ok(d.atlante.startsWith('data:image/webp') && d.pavimento.startsWith('data:image/webp'));
    const usi = new Set(d.modelli.map((m) => m.uso));
    for (const u of ['blocco', 'blocco2', 'minuto', 'pozza', 'fondo', 'bordo', 'luce']) assert.ok(usi.has(u), u);
    for (const m of A.sciogli(d)) {
      assert.equal(m.pos.length, m.v * 3);
      assert.equal(m.ind.length, m.i);
      assert.ok(m.ind.every((i) => i < m.v), m.n);
      if (m.uso === 'minuto') assert.ok(m.alt <= 0.3, `${m.n}: a terra deve restare basso`);
      if (m.uso === 'blocco' || m.uso === 'blocco2') assert.ok(m.alt >= 0.6 && m.alt <= 1.9, `${m.n}: ${m.alt}`);
    }
  });
}

test('v4: i pezzi nelle caselle pericolose stanno alla quota dell\'acqua, e sopra una voragine non ce ne sono', () => {
  const A = require('../js/arredi3d.js'), S = require('../js/scena4.js');
  const modelli = [{ uso: 'pozza' }, { uso: 'blocco' }], mappa = { id: 'p', cols: 6, rows: 6, celle: Array.from({ length: 6 }, () => Array(6).fill(2)) };
  const pozze = (specchio) => A.disponi(mappa, modelli, { vista: 'sud', specchio }).filter((p) => p.uso === 'pozza');
  const q = S.liquido('acqua').quota;
  assert.ok(pozze(q).length > 5 && pozze(q).every((p) => p.y === q));
  assert.equal(pozze(null).length, 0);
  assert.ok(pozze(undefined).every((p) => p.y === 0));
  for (let s = 0; s < 12; s++) assert.equal(S.liquido(A.ambiente(s).pericolo) === null, A.ambiente(s).pericolo === 'voragine');
});
