const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../js/conto-vista.js');
const ORA = new Date(2026, 11, 26, 21).getTime(), G = 864e5;
const voce = (x) => ({ id: 'a1', nome: 'Giovedì', cap: 2, t: ORA - 14 * G, finita: false, mio: 'Lyra', compagni: ['Borin', 'Pip'], ...x });

test('da quanto tempo è ferma', () => {
  assert.equal(V.quando(ORA - 3600e3, ORA), 'oggi'); assert.equal(V.quando(ORA - G, ORA), 'ieri');
  assert.equal(V.quando(ORA - 3 * G, ORA), '3 giorni fa'); assert.equal(V.quando(ORA - 14 * G, ORA), 'il 12 dicembre');
});
test('la riga dice eroe, compagni, capitolo; i nomi non portano HTML', () => {
  const h = V.elenco([voce({ nome: '<img src=x>' })], { capitoli: 24, ora: ORA });
  assert.match(h, /Giochi Lyra con Borin e Pip\. Capitolo 3 di 24, il 12 dicembre/); assert.doesNotMatch(h, /<img/); assert.match(h, /partita:a1/); assert.doesNotMatch(h, /<details/);
});
test('la prima in vista, le altre dietro un tocco; nessuna partita, nessun riquadro', () => {
  assert.match(V.elenco([voce(), voce({ id: 'b' }), voce({ id: 'c', finita: true })], { capitoli: 24, ora: ORA }), /Altre 2 partite/);
  assert.equal(V.elenco([], { capitoli: 24 }), '');
});
