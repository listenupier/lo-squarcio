const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const E = require('../js/eroe3d.js');
for (const chi of Object.keys(E.CHI)) require('../' + E.CHI[chi]);
const DATI = Object.fromEntries(Object.keys(E.CHI).map((c) => [c, E.sciogli(globalThis.SQ_EROI3D_DATI[c])]));
const piega = (d, m) => { const p = new Float32Array(d.v * 3), n = new Float32Array(d.v * 3); E.piega(d, m, p, n, new Float32Array(d.ossa * 12)); return p; };

for (const [chi, d] of Object.entries(DATI)) test(chi + ' 3D: dati coerenti e leggeri', () => {
  assert.equal(d.pos.length, d.v * 3);
  assert.ok(Math.max(...d.ind) < d.v && d.i / 3 < 6000);
  for (let v = 0; v < d.v; v++) assert.ok(Math.abs(d.pesi[v * 3] + d.pesi[v * 3 + 1] + d.pesi[v * 3 + 2] - 1) < 0.01);
  assert.ok(fs.statSync(path.join(__dirname, '../', E.CHI[chi])).size < 500e3);
});
for (const [chi, d] of Object.entries(DATI)) test(chi + ' 3D: nessun movimento lo deforma o lo solleva; i movimenti che finiscono tornano a riposo', () => {
  const fermo = piega(d, [['riposo', 0, 1]]);
  for (const nome of Object.keys(d.moti)) for (let t = 0; t < 1; t += 0.1) {
    const p = piega(d, [[nome, t, 1]]);
    let basso = 9;
    for (let i = 0; i < p.length; i += 3) { assert.ok(Math.hypot(p[i], p[i + 1], p[i + 2]) < 1.7, nome); basso = Math.min(basso, p[i + 1]); }
    assert.ok(basso > -0.09 && basso < (chi === 'veyrn' ? 0.3 : 0.09), `${nome} a ${t.toFixed(1)}: piedi a ${basso.toFixed(3)}`);
  }
  for (const nome of ['attacca', 'colpito', 'potere']) piega(d, [[nome, 1, 1]]).forEach((v, i) => assert.ok(Math.abs(v - fermo[i]) < 0.02, nome));
});
test('mosse: i pesi sommano sempre a 1, camminata senza salto tra un passo e il successivo', () => {
  for (let t = 0.02; t < 1; t += 0.05) assert.ok(Math.abs(E.mosse(0, null, { nome: 'affondo', t }).reduce((s, m) => s + m[2], 0) - 1) < 1e-6);
  for (const d of Object.values(DATI)) {
  const a = piega(d, [['cammina', 0.999, 1]]), b = piega(d, [['cammina', 1.001, 1]]);
  a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 0.02));
  }
});
