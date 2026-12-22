const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../js/scena4.js');

test('lo stile v4 vale solo con ?ui=aaa e solo sugli strati in prova', () => {
  assert.equal(S.scelta('?ui=aaa', 'classica', 0), null);
  assert.equal(S.scelta('', undefined, 0), null);
  assert.equal(S.scelta('', 'aaa', 1), null);
  assert.deepEqual(S.scelta('', 'aaa', 0), { figure: 'auto' });
  assert.equal(S.scelta('?figure=dipinte', 'aaa', 0).figure, 'dipinte');
  assert.equal(S.scelta('?figure=boh', 'aaa', 0).figure, 'auto');
});

test('figure dipinte: mai mescolate con le miniature', () => {
  const borin = { razza: 'nano', classe: 'guerriero' }, altro = { razza: 'umano', classe: 'monaco' }, sodd = { nemico: 'sodd', strato: 0 };
  assert.equal(S.dipinta(borin).file, 'borin');
  assert.equal(S.dipinta(altro), null);
  assert.ok(S.usaDipinte('auto', [borin, sodd]));
  assert.ok(!S.usaDipinte('auto', [borin, altro, sodd]));
  assert.ok(S.usaDipinte('dipinte', [borin, altro, sodd]));
  assert.ok(!S.usaDipinte('modelli', [borin]));
  assert.ok(!S.usaDipinte('auto', []));
});

test('ogni figura dipinta ha il suo file, e il prestito copre tutte le classi', () => {
  for (const d of Object.values(S.DIPINTE)) assert.ok(fs.existsSync(path.join(__dirname, '../art/scontro', d.file + '.webp')), d.file);
  assert.equal(Object.keys(S.PRESTITO).length, 12);
});

test('la sagoma poggia sulla casella e l\'ombra cade in basso a sinistra da ogni lato', () => {
  for (const d of Object.values(S.DIPINTE)) for (const v of [1, -1]) {
    const q = S.angoli(d, v);
    assert.ok(Math.min(...q.figura.map((p) => p[1])) <= 0 && Math.min(...q.figura.map((p) => p[1])) > -0.2);
    const larga = q.figura[1][0] - q.figura[0][0];
    assert.ok(Math.abs(larga - d.alto * d.lati) < 1e-9);
    assert.ok(q.ombra[0][0] < q.figura[0][0] && q.ombra[0][2] > 0);
  }
});

test('telefono in verticale: si guarda dal lato corto, e il campo entra tutto', () => {
  assert.equal(S.giro(1200, 700, 10, 8), 0);
  assert.notEqual(S.giro(370, 420, 10, 8), 0);
  const z = S.zoomAdatto(370 / 420, 11, 10, 8, S.giro(370, 420, 10, 8));
  assert.ok((11 / z) * (370 / 420) >= 8 && 11 / z >= 10 * S.SIN);
  const a = S.assi(S.giro(370, 420, 10, 8));
  assert.ok(Math.abs(a.dx * a.vx + a.dz * a.vz) < 1e-9);
});
