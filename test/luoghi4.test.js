const { test } = require('node:test');
const assert = require('node:assert');
const L = require('../js/luoghi4.js');
const M = require('../js/mapgen.js');
const T = require('../js/terra4.js');
const S = require('../js/scena4.js');

for (let s = 0; s < 12; s++) for (const giro of [0, -Math.PI / 2]) {
  test(`${L.FORME[s].nome}${giro ? ', da ovest' : ''}: ripetibile, piano nel campo, leggero`, () => {
    const m = M.generaStanza({ strato: s, seed: 7, cols: 12, rows: 9 }), F = L.forma(s, m, giro), a = L.attorno(s, m, giro), p = L.semina(s, m, giro);
    assert.deepEqual(p.pos, L.semina(s, m, giro).pos);
    for (const [x, z] of [[0, 0], [5.9, -4.4], [6, 4.5], [-6, 0]]) assert.equal(F.quota(x, z), 0);
    assert.ok(a.pos.every(Number.isFinite) && a.nor.every(Number.isFinite) && p.pos.every(Number.isFinite) && p.nor.every(Number.isFinite));
    assert.ok(Math.max(...a.ind) < a.pos.length / 3 && p.ind.reduce((x, y) => Math.max(x, y), 0) < p.pos.length / 3);
    assert.ok((a.ind.length + p.ind.length) / 3 < 32000, 'troppi triangoli');
    // dal lato di chi guarda niente sale tanto da coprire il campo
    for (let q = -5; q <= 5; q++) for (const d of [0.5, 1, 1.5]) assert.ok((giro ? F.quota(-6 - d, q * 0.8) : F.quota(q, 4.5 + d)) < 0.45);
    if (F.specchio) { assert.ok(S.liquido(F.specchio.tipo)); assert.ok(a.acqua && a.acqua.riva.every((r) => r >= 0 && r <= 1)); }
    // sulle caselle: solo cose basse, mai sopra una buca
    for (let i = 0; i < p.pos.length; i += 3) {
      const [x, y, z] = [p.pos[i], p.pos[i + 1], p.pos[i + 2]];
      if (Math.abs(x) < 5.4 && Math.abs(z) < 3.9) assert.ok(y < 0.33, `${y} a ${x},${z}`);
    }
  });
}
test('terreno del luogo e campo scolpito diventano una maglia sola', () => {
  const m = M.generaStanza({ strato: 3, seed: 7, cols: 12, rows: 9 }), campo = T.scolpisci(m, { solo: true, unito: true });
  for (let i = 0; i < campo.pos.length; i += 3) assert.ok(Math.abs(campo.pos[i]) <= 6 && Math.abs(campo.pos[i + 2]) <= 4.5);
});
