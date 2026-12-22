// Effetti dell'interfaccia AAA: inclinazione delle carte calcolata dalla posizione del dito o del mouse.
const test = require('node:test');
const assert = require('node:assert/strict');
const FX = require('../js/ui-fx.js');

test('al centro la carta resta piatta', () => {
  const r = FX.inclinazione(50, 50, 100, 100, 8);
  assert.equal(r.rx, 0); assert.equal(r.ry, 0);
  assert.equal(r.gx, 50); assert.equal(r.gy, 50);
});

test('in alto a destra si inclina verso chi guarda, al massimo di max gradi', () => {
  const r = FX.inclinazione(100, 0, 100, 100, 8);
  assert.equal(r.ry, 8); assert.equal(r.rx, 8);
  assert.equal(r.gx, 100); assert.equal(r.gy, 0);
});

test('fuori dalla carta il valore è limitato', () => {
  const r = FX.inclinazione(-50, 300, 100, 100, 6);
  assert.equal(r.ry, -6); assert.equal(r.rx, -6);
  assert.equal(r.gx, 0); assert.equal(r.gy, 100);
});

test('dimensioni nulle non danno NaN', () => {
  const r = FX.inclinazione(10, 10, 0, 0, 8);
  assert.deepEqual(r, { rx: 0, ry: 0, gx: 50, gy: 50 });
});
