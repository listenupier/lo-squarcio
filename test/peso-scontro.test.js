const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const P = require('../js/persona3d.js'), K = require('../js/corpo3d.js');
const testo = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');

test('a scontro chiuso la memoria video si libera davvero', () => {
  const s = testo('board3d.js'), i = s.indexOf('renderer.dispose();');
  assert.ok(i > 0 && s.slice(i, i + 400).includes('renderer.forceContextLoss()'));
});
test('il foglio di un personaggio è il più piccolo che contiene i suoi pezzi, senza sovrapporli', () => {
  const lati = [1024, 1024, 1024, 1024, 512, 512], f = P.disponi(lati);
  assert.ok(f.W * f.H < 4096 * 2048, f.W + 'x' + f.H);
  f.posti.forEach(([x, y, l], i) => { assert.equal(l, lati[i]); assert.ok(x + l <= f.W && y + l <= f.H);
    f.posti.forEach(([a, b, m], j) => { if (j > i) assert.ok(x + l <= a || a + m <= x || y + l <= b || b + m <= y); }); });
});
test('sul telefono le immagini delle armi si dimezzano, tranne quella con la maschera della pietra', () => {
  const im = { naturalWidth: 1024, naturalHeight: 1024 }, prima = [globalThis.matchMedia, globalThis.document];
  globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {} }) }) };
  try {
    globalThis.matchMedia = () => ({ matches: true });
    assert.equal(K.perTelefono(im, 'colore').width, 512);
    assert.equal(K.perTelefono(im, 'luce'), im);
    globalThis.matchMedia = () => ({ matches: false });
    assert.equal(K.perTelefono(im, 'colore'), im);
  } finally { [globalThis.matchMedia, globalThis.document] = prima; }
});
