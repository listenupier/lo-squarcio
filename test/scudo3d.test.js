/* Lo scudo e la seconda arma: stanno sull'avambraccio sinistro di ogni corpo, senza entrare nel petto, e la mano sinistra non corre più sul manico. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const K = require('../js/corpo3d.js'), P = require('../js/persona3d.js'), R = require('../js/ricetta3d.js');
globalThis.SQ_CORPO3D = K; const S = require('../js/scudo3d.js'); globalThis.SQ_SCUDO3D = S;
const chi = (n) => { const b = fs.readFileSync(path.join(__dirname, '../art/persona3d/corpi/' + n + '.bin')); return P.leggiCorpo(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const nomi = Object.keys(R.RAZZE).flatMap((r) => [r + '_m', r + '_f']);

test('ogni classe ha uno scudo con la sua immagine', () => { for (const c of Object.keys(R.CLASSI)) for (const a of [undefined, 'armatura_cuoio', 'giaco_maglia', 'corazza_strisce']) assert.ok(fs.existsSync(path.join(__dirname, '../art/persona3d/scudi/' + S.forma(c, a) + '.webp'))); });
test('la forma è chiusa e sta nell\'immagine', () => {
  for (const f of ['tondo', 'goccia']) {
    const g = S.geometria(f), n = g.pos.length / 3, lati = new Map();
    for (const u of g.uv) assert.ok(u >= 0 && u <= 1);
    for (const i of g.ind) assert.ok(i < n);
    const k = (i) => [0, 1, 2].map((a) => Math.round(g.pos[i * 3 + a] * 1e4)).join();
    for (let t = 0; t < g.ind.length; t += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const x = k(g.ind[t + a]), y = k(g.ind[t + b]); if (x !== y) lati.set(x + '|' + y, (lati.get(x + '|' + y) || 0) + 1); }
    for (const l of lati.keys()) assert.ok(lati.has(l.split('|').reverse().join('|')), f + ' aperto');
  }
});
test('in guardia lo scudo sta davanti al fianco sinistro e guarda avanti, su ogni corpo', () => {
  for (const n of nomi) {
    const c = chi(n), sk = K.scheletro(S.tieni(K.attesa(0), 'scudo', '', 0, 0), c), m = S.matrice(sk, c, []);
    assert.ok(m.every(Number.isFinite), n);
    const r = Math.hypot(m[8], m[9], m[10]); assert.ok(m[10] / r > 0.6, n + ' guarda ' + m[10] / r);
    assert.ok(m[14] > 0.05 && m[12] > -0.05, n + ' posto ' + m.slice(12, 15)); assert.ok(m[13] - r > -0.5, n + ' tocca terra');
  }
});
test('parando lo scudo sale; a due mani la presa non cambia', () => {
  const c = chi('umano_m'), y = (t, fa) => { const sk = K.scheletro(S.tieni(K.para(t), 'scudo', fa, t, 0), c); return S.matrice(sk, c, [])[13] - sk.P.braccioS[1]; }; // dalla spalla: il corpo intanto si abbassa
  assert.ok(y(0.3, 'para') > y(0, 'para') + 0.08);
  const p = K.para(0.3); assert.equal(S.tieni(p, null, 'para', 0.3, 0), p); assert.ok(!S.tieni(p, 'scudo', 'para', 0.3, 0).asta);
});
