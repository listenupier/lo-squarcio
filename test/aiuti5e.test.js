const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../js/aiuti5e.js');

const base = { tuoTurno: true, celleAttacco: [], azioni: [], pg: [{ san: 50, sanMax: 50 }], risorse: { azione: true, attacchiRimasti: 1, movimento: 6 } };

test('primo aiuto: benvenuto; una volta visto non torna', () => {
  assert.equal(A.prossimo(base, {}).id, 'benvenuto');
  assert.equal(A.prossimo(base, { benvenuto: true }), null);
});
test('gli aiuti compaiono quando servono', () => {
  const v = { ...base, celleAttacco: [{ x: 1, y: 1 }] };
  assert.equal(A.prossimo(v, { benvenuto: true }).id, 'nemici_rossi');
  const inc = { ...base, azioni: [{ k: 'inc:x', incantesimo: true }] };
  assert.equal(A.prossimo(inc, { benvenuto: true }).id, 'incantesimi');
  const eco = { ...base, tuoTurno: false, pg: [{ san: 40, sanMax: 50 }] };
  assert.equal(A.prossimo(eco, {}).id, 'eco');
  const fine = { ...base, risorse: { azione: false, attacchiRimasti: 0, movimento: 0 } };
  assert.equal(A.prossimo(fine, { benvenuto: true }).id, 'fine_turno');
});
test('«niente aiuti» spegne tutto', () => {
  assert.equal(A.prossimo(base, { tutti: true }), null);
});
