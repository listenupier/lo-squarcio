const { test } = require('node:test');
const assert = require('node:assert');
const C = require('../js/contatore4.js');
test('contatore: spento se non si chiede, e conta giusto anche con qualche scatto', () => {
  assert.equal(C.attivo('?luce=viva'), false);
  assert.equal(C.attivo('?luce=viva&fotogrammi'), true);
  assert.equal(C.conta([]), null);
  assert.deepEqual(C.conta([...Array(90).fill(1000 / 60), ...Array(10).fill(50)]), { solito: 60, peggio: 20 });
});
