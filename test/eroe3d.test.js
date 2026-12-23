const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const E = require('../js/eroe3d.js');
require('../art/scontro/borin3d.js');
const d = E.sciogli(globalThis.SQ_EROI3D_DATI.borin);
const piega = (m) => { const p = new Float32Array(d.v * 3), n = new Float32Array(d.v * 3); E.piega(d, m, p, n, new Float32Array(d.ossa * 12)); return p; };

test('Borin 3D: dati coerenti e leggeri', () => {
  assert.equal(d.pos.length, d.v * 3);
  assert.ok(Math.max(...d.ind) < d.v && d.i / 3 < 6000);
  for (let v = 0; v < d.v; v++) assert.ok(Math.abs(d.pesi[v * 3] + d.pesi[v * 3 + 1] + d.pesi[v * 3 + 2] - 1) < 0.01);
  assert.ok(fs.statSync(path.join(__dirname, '../art/scontro/borin3d.js')).size < 500e3);
});
test('Borin 3D: nessun movimento lo deforma o lo solleva; i movimenti che finiscono tornano a riposo', () => {
  const fermo = piega([['riposo', 0, 1]]);
  for (const nome of Object.keys(d.moti)) for (let t = 0; t < 1; t += 0.1) {
    const p = piega([[nome, t, 1]]);
    let basso = 9;
    for (let i = 0; i < p.length; i += 3) { assert.ok(Math.hypot(p[i], p[i + 1], p[i + 2]) < 1.7, nome); basso = Math.min(basso, p[i + 1]); }
    assert.ok(basso > -0.09 && basso < 0.09, `${nome} a ${t.toFixed(1)}: piedi a ${basso.toFixed(3)}`);
  }
  for (const nome of ['attacca', 'colpito', 'potere']) piega([[nome, 1, 1]]).forEach((v, i) => assert.ok(Math.abs(v - fermo[i]) < 0.02, nome));
});
test('mosse: i pesi sommano sempre a 1, camminata senza salto tra un passo e il successivo', () => {
  for (let t = 0.02; t < 1; t += 0.05) assert.ok(Math.abs(E.mosse(0, null, { nome: 'affondo', t }).reduce((s, m) => s + m[2], 0) - 1) < 1e-6);
  const a = piega([['cammina', 0.999, 1]]), b = piega([['cammina', 1.001, 1]]);
  a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 0.02));
});
