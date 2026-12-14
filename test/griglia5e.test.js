const test = require('node:test');
const assert = require('node:assert/strict');

const G = require('../js/dnd5e/griglia5e.js');

// 5x5, muro in (2,1)
function mappa5() {
  const celle = Array.from({ length: 5 }, () => Array(5).fill(0));
  celle[1][2] = 1;
  return { cols: 5, rows: 5, celle };
}
function mappaCon(cols, rows, muri) {
  const celle = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (const [x, y] of muri) celle[y][x] = 1;
  return { cols, rows, celle };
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

test('copertura: campo aperto nessuna, colonna in mezzo mezza, feritoia tre quarti, muro pieno totale', () => {
  const m = mappaCon(8, 5, []);
  assert.equal(G.copertura(m, [], { x: 0, y: 2 }, { x: 4, y: 2 }).livello, 0);
  const colonna = mappaCon(8, 5, [[2, 2]]);
  const r = G.copertura(colonna, [], { x: 0, y: 2 }, { x: 4, y: 2 });
  assert.equal(r.livello, 1);
  assert.equal(r.bonusCa, 2);
  // feritoia: muro con un solo varco, attaccante di sbieco
  const feritoia = mappaCon(8, 5, [[3, 0], [3, 1], [3, 3], [3, 4]]);
  const f = G.copertura(feritoia, [], { x: 2, y: 0 }, { x: 4, y: 2 });
  assert.equal(f.nome, 'tre quarti');
  assert.equal(f.bonusCa, 5);
  // tre muri in colonna fra i due: niente passa
  assert.equal(G.copertura(mappaCon(8, 5, [[3, 1], [3, 2], [3, 3]]), [], { x: 0, y: 2 }, { x: 4, y: 2 }).livello, 3);
  const pieno = mappaCon(8, 5, [[2, 0], [2, 1], [2, 2], [2, 3], [2, 4]]);
  const t = G.copertura(pieno, [], { x: 0, y: 2 }, { x: 4, y: 2 });
  assert.equal(t.livello, 3);
  assert.equal(t.nome, 'totale');
});

test('copertura: una creatura in mezzo dà mezza copertura, i morti no', () => {
  const m = mappaCon(8, 5, []);
  const mezzo = { id: 'x', x: 2, y: 2, stato: 'attivo' };
  assert.equal(G.copertura(m, [mezzo], { id: 'a', x: 0, y: 2 }, { id: 'b', x: 4, y: 2 }).livello, 1);
  assert.equal(G.copertura(m, [{ ...mezzo, stato: 'morto' }], { id: 'a', x: 0, y: 2 }, { id: 'b', x: 4, y: 2 }).livello, 0);
});
