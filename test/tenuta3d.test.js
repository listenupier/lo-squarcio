/* Armi tenute nel modo giusto: arco e corda, aste in piedi, balestre, lanci. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
globalThis.SQ_CORPO3D = require('../js/corpo3d.js'); const C = globalThis.SQ_CORPO3D, T = require('../js/tenuta3d.js'), R = require('../js/ricetta3d.js');
const pos = (id, g) => { const b = fs.readFileSync(path.join(__dirname, '../art/armi3d', `${id}_${g}.glb`)), l = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + l)), a = j.accessors[j.meshes[0].primitives[0].attributes.POSITION], o = 28 + l + (j.bufferViews[a.bufferView].byteOffset || 0) + (a.byteOffset || 0); return Array.from({ length: a.count * 3 }, (_, i) => b.readFloatLE(o + i * 4)); };
test('la corda si trova in ogni arco e grado, e tirandola il legno sta fermo', () => {
  for (const id in T.ARCHI) for (let g = 0; g < 4; g++) {
    const p = pos(id, g), q = T.corda(p, id), m = p.slice();
    assert.ok(q.length > 4 && q.length < 90, `${id} ${g}: ${q.length}`); assert.ok(q.some(([, w]) => w === 1));
    T.tendi(m, p, q, [0, 0, -0.4]); assert.ok(Math.min(...m.filter((_, i) => i % 3 === 2)) < -0.45); T.tendi(m, p, q, [0, 0, 0]); assert.deepStrictEqual(m, p);
  }
});
test('ogni arma ha una tenuta e un tiro che esiste', () => {
  const K = require('../js/colpi3d.js'); for (const f in R.FAMIGLIE) assert.ok(K[T.tiro(f)].ms);
  assert.equal(T.tenuta('lancia'), 'asta'); assert.equal(T.tenuta('spadone'), ''); assert.equal(T.tenuta('arco_corto'), 'arco');
});
test('la freccia si vede solo dall\'incocco allo scocco; l\'arma lanciata torna in mano; nessuna mossa fa numeri strani', () => {
  for (const [fam, ten] of [['arco', 'arco'], ['balestra', 'balestra'], ['balestra', 'pistola'], ['lancio', ''], ['affondo', 'asta'], ['calata', 'asta']]) for (const nome of ['tiro3d', 'colpo3d', 'magia3d', 'preso3d', 'parata', 'scarto']) {
    const m = {}; for (let i = 0; i <= 40; i++) {
      const t = i / 40, P = C.mossa({ now: 1000 + i * 30, seme: 1, arma: fam, tenuta: ten, gesto: { nome, t, ms: t * 1500, avanti: 0, dMax: 0.2 } }, m), sk = C.scheletro(P, C.CHI.borin);
      for (const n of C.NOMI) assert.ok(sk.P[n].every(Number.isFinite) && sk.R[n].every(Number.isFinite), fam + nome + n);
      if (nome === 'tiro3d') { if (fam === 'arco' && t > 0.3 && t < 0.49) assert.ok(P.incocca > 0.5 && P.tesa > 0.5); if (t > 0.51 || t < 0.1) assert.ok(!(P.incocca > 0.5)); if (fam === 'lancio') assert.equal(P.vuota > 0.5, t > 0.501 && t < 0.846); } else assert.ok(!P.tesa && !P.vuota);
      if (ten === 'arco') assert.ok(P.manoS.arma, 'arco storto in ' + nome);
    }
  }
});
test('un\'asta lunga in mano a chi è basso non buca il pavimento', () => { assert.ok(T.scorre(0.8, 1.28) > 0.2); assert.equal(T.scorre(0.7, 1.9), 0); });
