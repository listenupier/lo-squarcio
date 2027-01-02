'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs');
const { testo, DOVE } = require('../scripts/catalogo-fonte.js');
test('il catalogo della fonte di verità dice quello che c\'è nel gioco (node scripts/catalogo-fonte.js)', () => {
  const t = testo();
  assert.strictEqual(fs.readFileSync(DOVE, 'utf8'), t);
  assert.ok(!/undefined|\[object|NaN/.test(t));
});
