/* I mostri 3D: file al loro posto, montaggio senza punte, zampe a terra e mosse senza strappi. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
globalThis.SQ_CORPO3D = require('../js/corpo3d.js'); const K = globalThis.SQ_CORPO3D, P = require('../js/persona3d.js'), M = require('../js/mostri3d.js');
const CASA = path.join(__dirname, '../art/persona3d/'), apri = (f, leggi) => { const b = fs.readFileSync(CASA + f); return leggi(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
for (const [nome, mostro] of Object.entries(M.MOSTRI)) {
  const { cosa, alto } = mostro;
  const corpo = apri('corpi/' + cosa.corpo + '.bin', P.leggiCorpo);
  test(nome + ': ha tutti i file e si monta', () => {
    assert.ok(alto > 0.5 && fs.existsSync(CASA + 'pelle/' + cosa.pelle.file + '.webp'));
    for (const p of cosa.pezzi) assert.ok(fs.existsSync(CASA + 'pezzi/' + p.nome + '.webp'));
    const g = P.monta(corpo, ['corpo', ...cosa.pezzi.map((p) => p.nome)].map((n) => ({ pezzo: apri('pezzi/' + n + '.bin', P.leggiPezzo) })));
    assert.ok(g.ind.length / 3 < 30000, g.ind.length / 3 + " triangoli"); for (const v of g.pos) assert.ok(Math.abs(v) < 1.4);
  });
  test(nome + ': mosse finite, continue, col palmo a terra', () => {
    const m = {}; let prima = null;
    const passo = (st) => { const sk = K.scheletro(M.mossa({ seme: 1, mostro, chi: corpo, ...st }, m), corpo); for (const n of K.NOMI) { assert.ok(sk.P[n].every(Number.isFinite) && sk.R[n].every(Number.isFinite), n); if (prima) assert.ok(Math.hypot(...sk.P[n].map((v, i) => v - prima[n][i])) < (st.gesto ? 0.4 : 0.22), n + ' salta a ' + st.now); } prima = sk.P; return sk; };
    for (let t = 0; t < 600; t += 16) passo({ now: t });
    const bassa = Math.min(prima.manoS[1], prima.manoD[1]); assert.ok(bassa < -0.27 && bassa > -0.52, 'mano a ' + bassa); // la mano enorme di Gruvar ha il polso alto
    for (let t = 0; t < 900; t += 16) passo({ now: 600 + t, moto: { fatta: t / 900 * 2, lunga: 2 } });
    for (let t = 0; t < 1500; t += 16) passo({ now: 1500 + t, gesto: { nome: 'colpo3d', ms: t, t: t / 1500, avanti: 0, dMax: 0.4 } });
    for (let t = 0; t < 900; t += 16) passo({ now: 3000 + t, gesto: { nome: 'preso3d', ms: t, t: t / 900, avanti: 0, dMax: 0.2 } });
  });
  test(nome + ': muore a terra, dentro il pavimento no', () => {
    let prima = null;
    for (let t = 0; t <= 1500; t += 16) { const sk = K.scheletro(M.caduta(t, corpo, mostro), corpo); for (const n of K.NOMI) { assert.ok(sk.P[n].every(Number.isFinite), n); assert.ok(sk.P[n][1] > -0.55, n + ' sotto il pavimento a ' + t); if (prima) assert.ok(Math.hypot(...sk.P[n].map((v, i) => v - prima[n][i])) < 0.2, n + ' strappa a ' + t); } prima = sk.P; }
    assert.ok(prima.busto[1] < -0.2, 'il busto resta alto'); assert.deepStrictEqual(M.caduta(1e6, corpo, mostro), M.caduta(1500, corpo, mostro));
    const r = K.scheletro(M.rialzata(5000, 0, 1, corpo, mostro), corpo); assert.ok(r.P.busto[1] > prima.busto[1]);
  });
}
