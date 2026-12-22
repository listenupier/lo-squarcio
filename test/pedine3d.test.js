const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
globalThis.SQ_STILE3D = require('../js/stile3d.js');
const S = globalThis.SQ_STILE3D;
const A = require('../js/arredi3d.js');
const P = require('../js/pedine3d.js');
const B = require('../js/board3d.js');
const D5 = require('../js/dnd5e/data5e.js');
const NEMICI = require('../js/dnd5e/nemici-v2.js');

globalThis.SQ_PEDINE_DATI = {};
const cartella = path.join(__dirname, '..', 'art', 'pedine');
const kit = (gruppo) => {
  const f = /^\d+$/.test(gruppo) ? `strato_${String(Number(gruppo) + 1).padStart(2, '0')}.js` : gruppo + '.js';
  if (!globalThis.SQ_PEDINE_DATI[gruppo]) require(path.join(cartella, f));
  const modelli = {};
  for (const m of A.sciogli(globalThis.SQ_PEDINE_DATI[gruppo])) modelli[m.n] = m;
  return { modelli };
};
class Attributo { constructor(array, passo) { this.array = array; this.count = array.length / passo; } }
class Geometria { constructor() { this.attributi = {}; this.userData = {}; } setAttribute(n, a) { this.attributi[n] = a; } setIndex(a) { this.indice = a; } }
const FINTO = { BufferGeometry: Geometria, BufferAttribute: Attributo };
const costruisci = (aspetto) => { const r = P.ricetta(aspetto); assert.ok(r, JSON.stringify(aspetto)); return P.geometria(FINTO, kit(r.gruppo), r); };

test('pedine: ogni classe con ogni razza, uomo e donna, ha la sua figura', () => {
  const visti = new Set();
  for (const classe of Object.keys(D5.CLASSI)) for (const razza of Object.keys(D5.RAZZE)) for (const genere of ['m', 'f']) {
    const g = costruisci({ classe, razza, genere });
    assert.ok(g, `${classe} ${razza} ${genere}`);
    assert.ok(g.userData.altezza > 0.5 && g.userData.altezza < 1.6, `${classe} ${razza} alto ${g.userData.altezza}`);
    visti.add(P.ricetta({ classe, razza, genere }).chiave);
  }
  assert.equal(visti.size, Object.keys(D5.CLASSI).length * Object.keys(D5.RAZZE).length * 2);
});

test('pedine: ogni nemico e ogni boss ha la sua figura, leggera', () => {
  let n = 0;
  for (const m of Object.values(NEMICI.NEMICI || NEMICI)) {
    if (!m || !m.id) continue;
    const g = costruisci({ nemico: m.id, strato: m.strato });
    assert.ok(g, m.id);
    assert.ok(g.indice.array.length / 3 < 5000, `${m.id}: ${g.indice.array.length / 3} triangoli`);
    n += 1;
  }
  assert.ok(n >= 50, String(n));
});

test('pedine: ci sono tutti gli alleati', () => {
  for (const a of ['falenide', 'portuale', 'aldous', 'cantiniere', 'condannato', 'cenere', 'adepto', 'selvana', 'servo', 'vael']) assert.ok(costruisci({ alleato: a }), a);
});

test('pedine: senza aspetto riconosciuto nessuna ricetta, così resta il ritratto', () => {
  for (const a of [null, {}, { classe: 'mago' }, { razza: 'boh', classe: 'mago' }, { nemico: 'harkul' }]) assert.equal(P.ricetta(a), null);
});

test('pedine: ogni file resta sotto 1,8 MB', () => {
  for (const f of fs.readdirSync(cartella)) assert.ok(fs.statSync(path.join(cartella, f)).size < 1.8e6, f);
});

test('stile: dodici tinte, e in ognuna scuro < medio < bagliore', () => {
  assert.equal(S.PALETTE.length, 12);
  const l = (n) => { const [r, g, b] = S.rgb(n); return r * 0.3 + g * 0.59 + b * 0.11; };
  for (const p of S.PALETTE) assert.ok(l(p.scuro) + 0.1 < l(p.medio) && l(p.medio) + 0.2 < l(p.bagliore), p.nome);
});

test('stile: ai vertici sovrapposti la normale liscia è la stessa (contorno senza buchi)', () => {
  const m = { v: 3, pos: new Int16Array([5, 6, 7, 5, 6, 7, -9, 0, 1]), nor: new Int8Array([127, 0, 0, 0, 127, 0, 0, 0, 127]) };
  const l = S.lisce(m);
  assert.deepEqual([...l.slice(0, 3)], [...l.slice(3, 6)]);
  assert.deepEqual([...l], [90, 90, 0, 90, 90, 0, 0, 0, 127]);
});

test('base dei nemici: otto punte dentro la casella, diversa dal cerchio degli eroi', () => {
  const r = B.puntiStella(0.5, 0.39).map(([x, y]) => Math.hypot(x, y));
  assert.equal(r.length, 16);
  assert.ok(Math.max(...r) <= 0.5 + 1e-9 && Math.min(...r) < 0.4);
});
