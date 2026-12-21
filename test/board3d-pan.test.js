// Il tabellone non scivola fuori dallo schermo: lo spostamento resta dentro la mappa.
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../js/board3d.js');

test('limitaPan: se la mappa entra tutta, resta centrata', () => {
  assert.equal(B.limitaPan(4, 5, 6), 0);
  assert.equal(B.limitaPan(-3, 5, 5), 0);
});

test('limitaPan: mappa più grande dello schermo, ci si sposta solo fino al bordo', () => {
  assert.equal(B.limitaPan(1, 8, 5), 1);
  assert.equal(B.limitaPan(10, 8, 5), 3);
  assert.equal(B.limitaPan(-10, 8, 5), -3);
});
