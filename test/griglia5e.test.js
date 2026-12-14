const test = require('node:test');
const assert = require('node:assert/strict');

const G = require('../js/dnd5e/griglia5e.js');

// 5x5, muro in (2,1)
function mappa5() {
  const celle = Array.from({ length: 5 }, () => Array(5).fill(0));
  celle[1][2] = 1;
  return { cols: 5, rows: 5, celle };
}
const cr = (id, lato, x, y, extra = {}) => ({ id, lato, x, y, taglia: 'media', stato: 'attivo', ...extra });

test('distanza Chebyshev: la diagonale vale 1', () => {
  assert.equal(G.distanza({ x: 0, y: 0 }, { x: 3, y: 2 }), 3);
  assert.equal(G.distanza({ x: 2, y: 2 }, { x: 3, y: 3 }), 1);
});

test('libera: muri e fuori mappa non sono liberi', () => {
  const m = mappa5();
  assert.equal(G.libera(m, 0, 0), true);
  assert.equal(G.libera(m, 2, 1), false);
  assert.equal(G.libera(m, -1, 0), false);
  assert.equal(G.libera(m, 5, 0), false);
});

test('raggiungibili: 2 passi da (0,0), muro escluso, partenza esclusa', () => {
  const m = mappa5();
  const a = cr('a', 'pg', 0, 0);
  const r = G.raggiungibili(m, [a], a, 2);
  assert.ok(r.has('2,2'));
  assert.ok(!r.has('2,1'));
  assert.ok(!r.has('0,0'));
  assert.ok(!r.has('3,0'));
  for (const k of r.keys()) {
    const [x, y] = k.split(',').map(Number);
    assert.ok(G.libera(m, x, y), `casella non libera ${k}`);
  }
});

test('alleato attraversabile ma non come destinazione', () => {
  const m = { cols: 3, rows: 1, celle: [[0, 0, 0]] };
  const a = cr('a', 'pg', 0, 0);
  const b = cr('b', 'pg', 1, 0);
  // attraversare una creatura è terreno difficile (5.2): 2 + 1
  assert.ok(!G.raggiungibili(m, [a, b], a, 2).has('2,0'));
  const r = G.raggiungibili(m, [a, b], a, 3);
  assert.ok(!r.has('1,0'));
  assert.equal(r.get('2,0').costo, 3);
  assert.deepEqual(G.percorso(r, { x: 2, y: 0 }), [{ x: 1, y: 0 }, { x: 2, y: 0 }]);
});

test('nemico medio blocca; minuscolo e privo di sensi si attraversano; i morti non occupano', () => {
  const m = { cols: 3, rows: 1, celle: [[0, 0, 0]] };
  const a = cr('a', 'pg', 0, 0);
  const n = cr('n', 'mostri', 1, 0);
  assert.ok(!G.raggiungibili(m, [a, n], a, 3).has('2,0'));
  const topo = cr('t', 'mostri', 1, 0, { taglia: 'minuscola' });
  assert.ok(G.raggiungibili(m, [a, topo], a, 3).has('2,0'));
  const aTerra = cr('p', 'mostri', 1, 0, { stato: 'privo_di_sensi' });
  const rt = G.raggiungibili(m, [a, aTerra], a, 3);
  assert.ok(rt.has('2,0'));
  assert.ok(!rt.has('1,0'));
  const morto = cr('m', 'mostri', 1, 0, { stato: 'morto' });
  assert.ok(G.raggiungibili(m, [a, morto], a, 1).has('1,0'));
});

test('terreno difficile costa il doppio', () => {
  const m = { cols: 3, rows: 1, celle: [[0, 0, 0]], difficile: new Set(['1,0']) };
  const a = cr('a', 'pg', 0, 0);
  const r = G.raggiungibili(m, [a], a, 5);
  assert.equal(r.get('1,0').costo, 2);
  assert.equal(r.get('2,0').costo, 3);
  assert.ok(!G.raggiungibili(m, [a], a, 2).has('2,0'));
});

test('inPortata e lineaDiVista', () => {
  assert.equal(G.inPortata({ x: 0, y: 0 }, { x: 1, y: 1 }, 1), true);
  assert.equal(G.inPortata({ x: 0, y: 0 }, { x: 2, y: 1 }, 1), false);
  assert.equal(G.inPortata({ x: 0, y: 0 }, { x: 2, y: 1 }, 2), true);
  const m = mappa5();
  assert.equal(G.lineaDiVista(m, { x: 0, y: 1 }, { x: 4, y: 1 }), false);
  assert.equal(G.lineaDiVista(m, { x: 0, y: 0 }, { x: 4, y: 0 }), true);
});
