const { test } = require('node:test');
const assert = require('node:assert');
const T = require('../js/terra4.js');
const M = require('../js/mapgen.js');
const mappa = { id: 't', cols: 5, rows: 4, celle: [[0, 0, 0, 0, 0], [0, 0, 2, 0, 0], [0, 1, 0, 0, 0], [0, 0, 0, 0, 0]] };

test('terreno: ripetibile, dentro i limiti, niente sporge sopra il piano delle pedine', () => {
  const a = T.scolpisci(mappa), b = T.scolpisci(mappa);
  assert.deepEqual(a.pos, b.pos);
  let alto = -9, basso = 9;
  for (let i = 1; i < a.pos.length; i += 3) { alto = Math.max(alto, a.pos[i]); basso = Math.min(basso, a.pos[i]); }
  assert.ok(alto <= 0.015, 'alto ' + alto);
  assert.equal(basso, -T.ABISSO);
  assert.ok(Math.max(...a.ind) < a.pos.length / 3);
});
test('le facce di sopra guardano in su, e la casella vuota resta un buco', () => {
  for (const giro of [0, -Math.PI / 2]) {
    const { pos, nor, ind } = T.scolpisci(mappa, { giro });
    let su = 0;
    for (let k = 0; k < ind.length; k += 3) {
      const c = [0, 1, 2].map((j) => (pos[ind[k] * 3 + j] + pos[ind[k + 1] * 3 + j] + pos[ind[k + 2] * 3 + j]) / 3);
      if (nor[ind[k] * 3 + 1] > 0.9) { su++; assert.ok(!(Math.abs(c[0]) < 0.5 && Math.abs(c[2] + 0.5) < 0.5), 'pietra sul vuoto'); }
      assert.ok(nor[ind[k] * 3 + 1] > -0.01);
    }
    assert.ok(su > 50);
  }
});
test('costo contenuto sulla mappa vera più grande', () => {
  const m = M.generaStanza({ strato: 0, seed: 7, cols: 12, rows: 9 });
  assert.ok(T.scolpisci(m).ind.length / 3 < 24000);
});
