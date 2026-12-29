/* I corpi 3D dei personaggi creati: ogni combinazione di razza, genere, classe e abito deve avere tutti i suoi file, vestirsi senza strappi e pesare poco. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { MUSI } = require('../js/dnd5e/aspetto5e.js');
const P = require('../js/persona3d.js'), R = require('../js/ricetta3d.js'), K = require('../js/corpo3d.js');
const CASA = path.join(__dirname, '../art/persona3d/'), memo = {};
const apri = (f, leggi) => memo[f] || (memo[f] = leggi((b => b.buffer.slice(b.byteOffset, b.byteOffset + b.length))(fs.readFileSync(CASA + f))));
const corpo = (n) => apri('corpi/' + n + '.bin', P.leggiCorpo), pezzo = (n) => apri('pezzi/' + n + '.bin', P.leggiPezzo);
const tutti = (fa) => { for (const razza of Object.keys(R.RAZZE)) for (const genere of 'mf') for (const classe of Object.keys(R.CLASSI)) for (const veste of [0, 1, 2]) fa({ razza, genere, classe, veste }); };

test('ogni personaggio che si può creare ha corpo, pelle e abiti', () => {
  let n = 0;
  tutti((a) => { for (let seme = 0; seme < 4; seme++) {
    const c = P.veste(a, R.ricetta(a), seme), dove = JSON.stringify(a);
    assert.ok(fs.existsSync(CASA + 'corpi/' + c.corpo + '.bin') && fs.existsSync(CASA + 'pelle/' + c.pelle.file + '.webp'), dove);
    for (const p of c.pezzi) assert.ok(fs.existsSync(CASA + 'pezzi/' + p.nome + '.bin') && fs.existsSync(CASA + 'pezzi/' + (p.immagine || p.nome) + '.webp'), dove + p.nome);
    assert.equal(new Set(c.pezzi.map((p) => p.nome)).size, c.pezzi.length); n++;
  } });
  assert.equal(n, Object.keys(R.RAZZE).length * 2 * 13 * 3 * 4);
});
test('chi non è una scheda completa resta alla figura dipinta', () => { assert.equal(P.veste({ razza: 'centauro', classe: 'mago' }, R.ricetta({ razza: 'centauro', classe: 'mago' })), null); });
test('stesso nome, stesso aspetto; un cambio d\'abito cambia il corpo', () => {
  const a = { razza: 'elfo', genere: 'f', classe: 'mago' }, v = (x, n) => P.nome(P.veste(x, R.ricetta(x), P.seme(n)));
  assert.equal(v(a, 'Ilma'), v(a, 'Ilma')); assert.notEqual(v(a, 'Ilma'), v({ ...a, veste: 0 }, 'Ilma')); assert.notEqual(v(a, 'Ilma'), v({ ...a, genere: 'm' }, 'Ilma'));
});
test('gli abiti seguono ogni corpo: niente punte, piedi a terra, pesi giusti', async () => {
  await P.pronto3d();
  for (const razza of Object.keys(R.RAZZE)) for (const genere of 'mf') for (const classe of ['guerriero', 'mago', 'barbaro', 'ladro', 'warlock']) {
    const a = { razza, genere, classe }, c = P.veste(a, R.ricetta(a), 1), g = P.monta(corpo(c.corpo), [pezzo('corpo'), ...c.pezzi.map((p) => pezzo(p.nome))].map((pz) => ({ pezzo: pz }))), dove = razza + genere + classe;
    let giu = 9, su = -9, lato = 0;
    for (let i = 0; i < g.pos.length; i += 3) { giu = Math.min(giu, g.pos[i + 1]); su = Math.max(su, g.pos[i + 1]); lato = Math.max(lato, Math.abs(g.pos[i]), Math.abs(g.pos[i + 2])); }
    assert.ok(giu > -0.56 && giu < -0.49, dove + ' piedi ' + giu); assert.ok(su > 0.48 && su < 0.75, dove + ' testa ' + su); assert.ok(lato < 0.62, dove + ' largo ' + lato);
    assert.ok(g.ind.length / 3 < 32000, dove + ' triangoli ' + g.ind.length / 3);
    for (const i of g.ind) assert.ok(i < g.pos.length / 3);
    for (let i = 0; i < g.pesi.length; i += 4) assert.equal(g.pesi[i] + g.pesi[i + 1] + g.pesi[i + 2] + g.pesi[i + 3], 255);
    for (const u of g.uv) assert.ok(u >= 0 && u <= 1);
  }
});
test('le armature si vedono addosso a ogni corpo, stanno nel conto dei triangoli e non si sovrappongono agli abiti', async () => {
  await P.pronto3d();
  let n = 0;
  for (const [armatura, segno, elmo] of [['armatura_piastre', 'piastre_busto', 1], ['cuoio_borchiato', 'cuoio_busto'], ['armatura_cuoio', 'conciato'], ['giaco_maglia', 'giaco'], ['corazza_scaglie', 'scaglie'], ['corazza_piastre', 'petto'], ['mezza_piastra', 'mezza_spalla', 1], ['cotta_maglia', 'cotta', 1], ['corazza_strisce', 'strisce', 1]]) for (const volti of [false, true]) {
    if (volti) P.volti = true;
    try {
      tutti((x) => {
        if (x.veste) return;
        const a = { ...x, armatura }, c = P.veste(a, R.ricetta(a), 1), nomi = c.pezzi.map((p) => p.nome), dove = JSON.stringify(a);
        assert.ok(nomi.includes(segno), dove); assert.ok(!nomi.some((p) => ['pettorale', 'spallacci', 'mantello_lungo', 'mantello_corto'].includes(p)), dove + nomi);
        if (elmo) { assert.equal(nomi.some((p) => /_elmo$|^cotta_cappuccio$/.test(p)), !MUSI.includes(a.razza), dove); if (!MUSI.includes(a.razza)) assert.ok(!nomi.some((p) => /^capelli|^cappuccio/.test(p)), dove + nomi); }
        const g = P.monta(corpo(c.corpo), [{ pezzo: pezzo('corpo') }, ...c.pezzi.map((p) => ({ ...p, pezzo: pezzo(p.nome) }))]);
        assert.ok(g.ind.length / 3 < 32000, dove + ' triangoli ' + g.ind.length / 3); n++;
      });
    } finally { delete P.volti; }
  }
  assert.equal(n, 9 * 2 * Object.keys(R.RAZZE).length * 2 * 13);
});
test('le mosse valgono per ogni corpo: ossa complete e mani che arrivano dove devono', () => {
  for (const razza of Object.keys(R.RAZZE)) for (const s of 'mf') {
    const c = corpo(razza + '_' + s);
    assert.deepEqual(Object.keys(c.ossa).sort(), [...K.NOMI].sort());
    for (const posa of [K.attesa(0), K.colpoVero(560, 0, 0), K.caduta(1500), K.corri(0.3, 0.8)]) for (const x of K.matrici(K.scheletro(posa, c), new Float32Array(16 * 16))) assert.ok(Number.isFinite(x));
    const sk = K.scheletro(K.attesa(0), c); assert.ok(Math.abs(sk.P.piedeD[1] - c.ossa.piedeD[1][1]) < 0.03, razza + s + ' il piede resta a terra');
  }
});
test('le immagini di un personaggio stanno in un foglio solo, senza sovrapporsi', () => {
  const f = P.disponi([1024, 128, 256, 512, 1024, 512, 512, 256]);
  assert.ok(f.W <= 2048 && f.H <= 2048);
  f.posti.forEach(([x, y, l], i) => f.posti.forEach(([a, b, m], j) => assert.ok(i === j || x + l <= a || a + m <= x || y + l <= b || b + m <= y)));
});
test('per ombra e sagoma bastano pochi triangoli, e la figura resta grande uguale', () => {
  const a = { razza: 'nano', genere: 'f', classe: 'paladino' }, c = P.veste(a, R.ricetta(a), 1), g = P.monta(corpo(c.corpo), [pezzo('corpo'), ...c.pezzi.map((p) => pezzo(p.nome))].map((pz) => ({ pezzo: pz }))), l = P.leggero(g);
  assert.ok(l.length < g.ind.length * 0.45, 'ne restano ' + l.length / g.ind.length);
  const alto = (ind) => { let s = -9, b = 9; for (const i of ind) { s = Math.max(s, g.pos[i * 3 + 1]); b = Math.min(b, g.pos[i * 3 + 1]); } return s - b; };
  assert.ok(Math.abs(alto(l) - alto(g.ind)) < 0.04);
});

test('il viso ha gli stessi punti a destra e a sinistra: se si taglia, bocca e naso vengono storti', () => {
  const p = pezzo('corpo');
  for (const nome of ['umano_m', 'elfo_f', 'nano_m', 'orco_m']) {
    const c = corpo(nome), pos = P.indossa(p, c), usati = new Set([...p.tri].map((i) => p.di[i])), viso = [...usati].filter((v) => pos[v * 3 + 1] > 0.385 && pos[v * 3 + 1] < 0.42 && pos[v * 3 + 2] > 0.055 && Math.abs(pos[v * 3]) < 0.025);
    assert.ok(viso.length > 200, nome + ' punti del viso ' + viso.length);
    for (const v of viso) assert.ok([...usati].some((w) => Math.hypot(pos[v * 3] + pos[w * 3], pos[v * 3 + 1] - pos[w * 3 + 1], pos[v * 3 + 2] - pos[w * 3 + 2]) < 0.004), nome + ' manca lo specchio di ' + v);
  }
});

test('teste prese dai dipinti: un pezzo solo al posto di viso, occhi e capelli, senza buchi sul collo e leggere', () => {
  P.volti = true;
  try {
    let n = 0;
    tutti((a) => {
      if (!['umano_m', 'elfo_f'].includes(a.razza + '_' + a.genere)) return;
      for (let seme = 0; seme < 3; seme++) {
        const c = P.veste(a, R.ricetta(a), seme), nomi = c.pezzi.map((p) => p.nome), chi = JSON.stringify(a);
        assert.equal(nomi.filter((x) => x === 'testa_' + a.razza + '_' + a.genere).length, 1, chi); assert.ok(!nomi.some((x) => /^(occhi|capelli|barba|baffi)/.test(x)), chi);
        const g = P.monta(corpo(c.corpo), [pezzo('corpo'), ...nomi.map(pezzo)].map((pz, i) => ({ pezzo: pz, testa: /^testa_/.test(nomi[i - 1] || '') })));
        assert.ok(g.ind.length / 3 < 32000, chi); n++;
      }
    });
    assert.equal(n, 2 * 13 * 3 * 3);
  } finally { delete P.volti; }
  assert.ok(P.veste({ razza: 'umano', genere: 'm', classe: 'guerriero' }, R.ricetta({ razza: 'umano', genere: 'm', classe: 'guerriero' }), 1).pezzi.some((p) => p.nome === 'occhi'), 'senza richiesta restano i volti di prima');
});

test('figure intere dal dipinto: spente di norma, un pezzo solo, leggere, con le ossa di tutte le mosse', () => {
  const a = { razza: 'umano', genere: 'm', classe: 'guerriero' }, K = require('../js/corpo3d.js');
  assert.ok(!P.veste(a, R.ricetta(a), 1).base, 'spenta senza richiesta');
  P.interi = true;
  try {
    const c = P.veste(a, R.ricetta(a), 1), chi = corpo(c.corpo), p = pezzo(c.base), g = P.monta(chi, [{ pezzo: p }]);
    assert.deepEqual(Object.keys(chi.ossa).sort(), K.NOMI.slice().sort());
    assert.ok(p.t <= 20000 && p.n < 65536);
    for (let i = 0; i < p.p; i++) assert.equal(p.pesi[i * 4] + p.pesi[i * 4 + 1] + p.pesi[i * 4 + 2] + p.pesi[i * 4 + 3], 255);
    // mentre cammina nessun lato si allunga: niente strappi fra mano e gonna o fra mantello e gambe
    const M = K.matrici(K.scheletro(K.cammina(0.12, 1), chi), new Float32Array(256)), q = new Float32Array(g.pos.length);
    for (let i = 0; i < g.pos.length / 3; i++) for (let j = 0; j < 4; j++) { const w = g.pesi[i * 4 + j] / 255, o = g.ossa[i * 4 + j] * 16; for (let r = 0; r < 3; r++) q[i * 3 + r] += w * (M[o + r] * g.pos[i * 3] + M[o + 4 + r] * g.pos[i * 3 + 1] + M[o + 8 + r] * g.pos[i * 3 + 2] + M[o + 12 + r]); }
    const lato = (v, x, y) => Math.hypot(v[x * 3] - v[y * 3], v[x * 3 + 1] - v[y * 3 + 1], v[x * 3 + 2] - v[y * 3 + 2]);
    let tirati = 0;
    for (let i = 0; i < g.ind.length; i++) { const x = g.ind[i], y = g.ind[i - i % 3 + (i + 1) % 3]; if (lato(q, x, y) - lato(g.pos, x, y) > 0.08) tirati++; }
    assert.equal(tirati, 0);
    assert.ok(P.veste({ ...a, razza: 'elfo' }, R.ricetta({ ...a, razza: 'elfo' }), 1).pezzi.length > 0, 'chi non ha la figura intera resta com’era');
  } finally { delete P.interi; }
});
