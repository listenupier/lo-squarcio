/* I mostri 3D: file al loro posto, montaggio senza punte, zampe a terra e mosse senza strappi. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
globalThis.SQ_CORPO3D = require('../js/corpo3d.js'); const K = globalThis.SQ_CORPO3D, P = require('../js/persona3d.js'), M = require('../js/mostri3d.js');
const CASA = path.join(__dirname, '../art/persona3d/'), apri = (f, leggi) => { const b = fs.readFileSync(CASA + f); return leggi(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
for (const [nome, mostro] of Object.entries(M.MOSTRI)) {
  const { cosa, alto } = mostro;
  const corpo = apri('corpi/' + cosa.corpo + '.bin', P.leggiCorpo), NOMI = corpo.nomi || K.NOMI, petto = mostro.petto || 'busto';
  test(nome + ': ha tutti i file e si monta', async () => {
    await P.pronto3d(); // i pezzi stretti vogliono il decodificatore pronto
    assert.ok(alto > 0.5 && fs.existsSync(CASA + 'pelle/' + cosa.pelle.file + '.webp'));
    for (const p of cosa.pezzi) assert.ok(fs.existsSync(CASA + 'pezzi/' + p.nome + '.webp'));
    const g = P.monta(corpo, [cosa.base || 'corpo', ...cosa.pezzi.map((p) => p.nome)].map((n) => ({ pezzo: apri('pezzi/' + n + '.bin', P.leggiPezzo) })));
    assert.ok(g.ind.length / 3 < 30000, g.ind.length / 3 + " triangoli"); for (const v of g.pos) assert.ok(Math.abs(v) < (cosa.base ? 4.1 : 1.4));
  });
  test(nome + ': mosse finite, continue, col palmo a terra', () => {
    const m = {}; let prima = null;
    const passo = (st) => { const sk = K.scheletro(M.mossa({ seme: 1, mostro, chi: corpo, ...st }, m), corpo); for (const n of NOMI) { assert.ok(sk.P[n].every(Number.isFinite) && sk.R[n].every(Number.isFinite), n); if (prima) assert.ok(Math.hypot(...sk.P[n].map((v, i) => v - prima[n][i])) < (corpo.nomi ? 0.42 : st.gesto ? 0.4 : 0.22), n + ' salta a ' + st.now); } prima = sk.P; return sk; };
    for (let t = 0; t < 600; t += 16) passo({ now: t });
    if (!corpo.nomi) { const bassa = Math.min(prima.manoS[1], prima.manoD[1]); assert.ok(bassa < -0.27 && bassa > -0.52, 'mano a ' + bassa); } // la mano enorme di Gruvar ha il polso alto
    for (let t = 0; t < 900; t += 16) passo({ now: 600 + t, moto: { fatta: t / 900 * 2, lunga: 2 } });
    for (let t = 0; t < 1500; t += 16) passo({ now: 1500 + t, gesto: { nome: 'colpo3d', ms: t, t: t / 1500, avanti: 0, dMax: 0.4 } });
    for (let t = 0; t < 900; t += 16) passo({ now: 3000 + t, gesto: { nome: 'preso3d', ms: t, t: t / 900, avanti: 0, dMax: 0.2 } });
  });
  test(nome + ': muore a terra, dentro il pavimento no', () => {
    let prima = null;
    for (let t = 0; t <= 1500; t += 16) { const sk = K.scheletro(M.caduta(t, corpo, mostro), corpo); for (const n of NOMI) { assert.ok(sk.P[n].every(Number.isFinite), n); assert.ok(sk.P[n][1] > -0.55, n + ' sotto il pavimento a ' + t); if (prima) assert.ok(Math.hypot(...sk.P[n].map((v, i) => v - prima[n][i])) < (corpo.nomi ? 0.3 : 0.2), n + ' strappa a ' + t); } prima = sk.P; }
    assert.ok(prima[petto][1] < -0.2, 'il busto resta alto'); assert.deepStrictEqual(M.caduta(1e6, corpo, mostro), M.caduta(1500, corpo, mostro));
    const r = K.scheletro(M.rialzata(5000, 0, 1, corpo, mostro), corpo); assert.ok(r.P[petto][1] > prima[petto][1]);
  });
}
test('veyrn: ossa sempre alla stessa distanza, nessuna sotto il pavimento, i pesi arrivano a ogni osso', () => {
  const { cosa, fa } = M.MOSTRI.veyrn, corpo = apri('corpi/veyrn.bin', P.leggiCorpo), pezzo = apri('pezzi/' + cosa.base + '.bin', P.leggiPezzo), S = require('../js/serpe3d.js');
  assert.strictEqual(corpo.nomi.length, S.OSSA + S.LEMBI); assert.deepStrictEqual([...new Set(pezzo.ossa)].sort((a, b) => a - b), corpo.nomi.map((_, i) => i));
  for (const p of [fa.attesa(700, 2, corpo), fa.corri(0.3, 0.72, corpo), fa.colpo(0.28, corpo), fa.colpo(0.37, corpo), fa.urto(1, 0, 0, 1, corpo), fa.caduta(700, corpo), fa.caduta(1500, corpo)]) {
    const { P: q, R } = K.scheletro(p, corpo).sk || K.scheletro(p, corpo);
    for (let i = 1; i < S.OSSA; i++) { const d = Math.hypot(...q['v' + i].map((v, k) => v - q['v' + (i - 1)][k])); assert.ok(d > S.LUNGO / 27 * 0.6 && d < S.LUNGO / 27 * 1.25, 'tratto ' + i + ': ' + d); assert.ok(q['v' + i][1] > -0.5 && Math.abs(Math.hypot(...R['v' + i]) - 1) < 1e-6); }
  }
  assert.ok(K.scheletro({}, corpo).P.v27[2] > 3.6, 'senza posa resta dritto e non si rompe');
});

test('il gesto di un mostro: chi schiva non attacca, e la magia parte a metà del gesto, sull\'urto della mossa', () => {
  const G = require('../js/corpo3d.js').gestoMostro;
  for (const nome of ['preso3d', 'contraccolpo', 'scarto', 'parata']) assert.equal(G({ nome, t: 0.3 }).colpito, true, nome);
  assert.ok(G({ nome: 'scarto', t: 0.3 }).forza < 1);
  for (const nome of ['magia3d', 'tiro3d']) { assert.equal(G({ nome, t: 0.5 }).colpito, false); assert.ok(Math.abs(G({ nome, t: 0.5 }).ms / 1500 - 0.37) < 1e-9); assert.ok(Math.abs(G({ nome, t: 1 }).ms - 1500) < 1e-6); }
  assert.equal(G({ nome: 'colpo3d', ms: 555, t: 0.1 }).ms, 555);
});
