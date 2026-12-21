// Movimento casella per casella, scossa del colpo e mappa di strato: funzioni pure del tabellone 3D.
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../js/board3d.js');

const M = (righe) => ({ cols: righe[0].length, rows: righe.length, celle: righe.map((r) => r.split('').map(Number)) });

test('percorsoGriglia: passi adiacenti dalla partenza (esclusa) all\'arrivo (incluso)', () => {
  const m = M(['0000', '0000', '0000']);
  const p = B.percorsoGriglia(m, { x: 0, y: 0 }, { x: 3, y: 2 });
  assert.equal(p.length, 3);
  assert.deepEqual(p[p.length - 1], { x: 3, y: 2 });
  let prev = { x: 0, y: 0 };
  for (const c of p) { assert.ok(Math.max(Math.abs(c.x - prev.x), Math.abs(c.y - prev.y)) === 1); prev = c; }
});

test('percorsoGriglia: aggira i muri e non taglia gli spigoli', () => {
  const m = M(['000', '010', '000']);
  const p = B.percorsoGriglia(m, { x: 0, y: 1 }, { x: 2, y: 1 });
  for (const c of p) assert.notEqual(m.celle[c.y][c.x], 1);
  let prev = { x: 0, y: 1 };
  for (const c of p) {
    if (c.x !== prev.x && c.y !== prev.y) {
      assert.notEqual(m.celle[prev.y][c.x], 1, 'spigolo tagliato');
      assert.notEqual(m.celle[c.y][prev.x], 1, 'spigolo tagliato');
    }
    prev = c;
  }
  assert.deepEqual(p[p.length - 1], { x: 2, y: 1 });
});

test('percorsoGriglia: stessa casella → vuoto; arrivo irraggiungibile → passi in linea d\'aria', () => {
  const m = M(['010', '010', '010']);
  assert.deepEqual(B.percorsoGriglia(m, { x: 1, y: 1 }, { x: 1, y: 1 }), []);
  const p = B.percorsoGriglia(m, { x: 0, y: 0 }, { x: 2, y: 2 });
  assert.equal(p.length, 2);
  assert.deepEqual(p[1], { x: 2, y: 2 });
});

test('puntoLungoPercorso: estremi esatti, piccolo salto a metà passo, a terra sui nodi', () => {
  const pts = [{ x: 0, z: 0 }, { x: 1, z: 0 }, { x: 1, z: 1 }];
  assert.deepEqual(B.anim.puntoLungoPercorso(pts, 0), { x: 0, z: 0, y: 0 });
  assert.deepEqual(B.anim.puntoLungoPercorso(pts, 1), { x: 1, z: 1, y: 0 });
  const mezzo = B.anim.puntoLungoPercorso(pts, 0.25);
  assert.ok(Math.abs(mezzo.x - 0.5) < 1e-9 && mezzo.z === 0);
  assert.ok(mezzo.y > 0 && mezzo.y <= 0.12);
  assert.equal(B.anim.puntoLungoPercorso(pts, 0.5).y, 0);
  assert.deepEqual(B.anim.puntoLungoPercorso([{ x: 2, z: 3 }], 0.5), { x: 2, z: 3, y: 0 });
});

test('durataPercorso: ~110ms a passo, con tetto per i percorsi lunghi; zero con riduci movimento', () => {
  assert.equal(B.anim.durataPercorso(1), 110);
  assert.equal(B.anim.durataPercorso(4), 440);
  assert.ok(B.anim.durataPercorso(30) <= 900);
  assert.equal(B.anim.durataPercorso(5, true), 0);
});

test('scossaColpo: oscilla e si spegne; lampo cremisi da 1 a 0; niente scossa con riduci movimento', () => {
  const S = B.anim.scossaColpo;
  assert.equal(S(0).dx, 0);
  assert.equal(S(1).dx, 0);
  assert.equal(S(1).lampo, 0);
  assert.equal(S(0).lampo, 1);
  assert.ok(Math.abs(S(0.08).dx) > 0.01);
  assert.equal(S(0.08, true).dx, 0);
  assert.ok(S(0.2, true).lampo > 0);
});

test('fuoriQuadro: vero se il punto è assente o oltre il margine del riquadro', () => {
  const r = { left: 0, top: 0, width: 400, height: 300 };
  assert.equal(B.anim.fuoriQuadro(null, r), true);
  assert.equal(B.anim.fuoriQuadro({ x: 200, y: 150 }, r), false);
  assert.equal(B.anim.fuoriQuadro({ x: 5, y: 150 }, r), true);
  assert.equal(B.anim.fuoriQuadro({ x: 200, y: 299 }, r), true);
});
