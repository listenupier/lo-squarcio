const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/materiali4.js');
const L = require('../js/luce4.js');
const T = require('../js/terra4.js');
const dir = path.join(__dirname, '..', 'art', 'materiali');

test('materiali: accesi di norma, si spengono a richiesta', () => {
  assert.equal(M.attivi(''), true);
  assert.equal(M.attivi('?materiali=calcolati'), false);
  assert.equal(M.attivi('?luce=viva&materiali=foto'), true);
});
test('ogni strato ha il suo suolo, con foto presenti, leggere e di fonte dichiarata', () => {
  const fonti = JSON.parse(fs.readFileSync(path.join(dir, 'fonti.json'), 'utf8')), asset = fs.readFileSync(path.join(__dirname, '..', 'ASSETS.md'), 'utf8');
  assert.equal(M.SUOLI.length, 12);
  assert.equal(new Set(M.SUOLI.map((s) => s.suolo[0])).size, 12, 'due strati con lo stesso suolo');
  const usati = new Set();
  M.SUOLI.forEach((_, s) => {
    const pila = M.pila(s);
    let peso = 0;
    assert.equal(pila.length, 6);
    for (const n of new Set(pila)) { usati.add(n); for (const k of ['-c', '-r']) peso += fs.statSync(path.join(dir, n + k + '.webp')).size; }
    assert.ok(peso < 1.8e6, `strato ${s + 1}: ${peso}`);
  });
  for (const n of usati) {
    assert.equal(fonti[n].licenza, 'CC0 1.0', n);
    assert.ok(asset.includes(fonti[n].pagina), n + ' manca in ASSETS.md');
  }
  const presenti = fs.readdirSync(dir).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -7));
  assert.deepEqual([...new Set(presenti)].sort(), [...usati].sort(), 'foto che nessuno usa, o che mancano');
});
test('le quattro mappe grigie tornano in un pixel solo', () => {
  const lato = 2, q = new Uint8ClampedArray(lato * lato * 4 * 4);
  for (let y = 0; y < lato; y++) for (let x = 0; x < lato * 4; x++) q[(y * lato * 4 + x) * 4] = 10 * Math.floor(x / lato) + y * 2 + (x % lato);
  assert.deepEqual([...M.ricomponi(q, lato)], [0, 10, 20, 30, 1, 11, 21, 31, 2, 12, 22, 32, 3, 13, 23, 33]);
});
test('senza foto lo shader della luce viva non le nomina', () => {
  for (const p of [true, false]) {
    assert.ok(!/foto|uMat/.test(L.LUCE_SCENA(p)));
    assert.ok(/fotoC/.test(L.LUCE_SCENA(p, { due: true })));
  }
  assert.ok(!L.LUCE_SCENA(true, { due: false }).includes('chiazza'));
});
test('suolo unito: nessun gradino tra le caselle, buchi aperti, più leggero delle lastre', () => {
  const mappa = { id: 'u', cols: 5, rows: 4, celle: [[0, 0, 0, 0, 0], [0, 0, 2, 0, 0], [0, 1, 0, 0, 0], [0, 0, 0, 0, 0]] };
  for (const giro of [0, -Math.PI / 2]) {
    const { pos, nor, ind } = T.scolpisci(mappa, { giro, unito: true }), alte = {};
    for (let k = 0; k < ind.length; k += 3) {
      const t = [ind[k], ind[k + 1], ind[k + 2]], c = [0, 2].map((j) => t.reduce((s, i) => s + pos[i * 3 + j], 0) / 3);
      if (nor[t[0] * 3 + 1] < 0.9) continue;
      assert.ok(!(Math.abs(c[0]) < 0.5 && Math.abs(c[1] + 0.5) < 0.5), 'suolo sul vuoto');
      const [p, q, r] = t.map((i) => [pos[i * 3], pos[i * 3 + 2]]);
      assert.ok((q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0, 'faccia rovesciata');
      if (nor[t[0] * 3 + 1] === 1) for (const i of t) { const k2 = pos[i * 3] + ',' + pos[i * 3 + 2]; if (Number.isInteger(pos[i * 3] * 2) && Number.isInteger(pos[i * 3 + 2])) { alte[k2] ??= pos[i * 3 + 1]; assert.ok(Math.abs(alte[k2] - pos[i * 3 + 1]) < 1e-6, 'gradino'); } }
    }
    assert.ok(Object.keys(alte).length > 60);
    assert.ok(ind.length < T.scolpisci(mappa, { giro }).ind.length / 4);
  }
});
