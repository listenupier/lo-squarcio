'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/dnd5e/enigmi5e.js');

/* gioca le mosse giuste fino in fondo e conta quanto costa */
function gioca(e) {
  let costo = 0;
  for (let i = 0; i < 80 && !e.fatto; i++) { const m = E.prossima(e), r = E.muovi(e, m); assert.ok(r.ok, `${e.tipo}: ${JSON.stringify(m)} ${r.errore}`); costo += r.costo; }
  return costo;
}
/* mosse buone che servono, per livello: tarate su 3-5 passi a gesto */
const ATTESE = { tubi: [[4, 5], [6, 8], [9, 11]], catenaccio: [[4, 5], [7, 9], [11, 14]], anelli: [[3, 5], [5, 7], [8, 10]], mosaico: [[4, 4], [7, 7], [11, 11]], combinazione: [[1, 7], [1, 8], [1, 10]], lampade: [[3, 4], [5, 6], [6, 7]], bilancia: [[2, 2], [3, 3], [4, 4]], ingranaggi: [[2, 2], [3, 3], [4, 4]], scrigno: [[6, 6], [6, 6], [6, 6]], ampolle: [[3, 4], [5, 6], [7, 8]] };

for (const tipo of E.NOMI) test(`${tipo}: ogni seme si risolve, con la lunghezza giusta per il livello`, () => {
  for (const liv of [1, 2, 3]) for (let s = 0; s < 40; s++) {
    const e = E.crea(tipo, s, liv);
    assert.equal(e.fatto, false);
    const c = gioca(e), [a, b] = ATTESE[tipo][liv - 1];
    assert.ok(e.fatto, `${tipo} ${liv} seme ${s} non finisce`);
    assert.ok(c >= a && c <= b, `${tipo} ${liv} seme ${s}: ${c} mosse`);
    assert.equal(E.prossima(e), null);
    assert.equal(E.muovi(e, {}).ok, false);
  }
});

test('stesso seme stesso rompicapo; semi diversi, rompicapo diversi', () => {
  for (const t of E.NOMI) {
    assert.deepEqual(E.crea(t, 'x', 2), E.crea(t, 'x', 2));
    assert.ok(new Set([...Array(30).keys()].map((s) => JSON.stringify(E.crea(t, s, 2).d))).size > 12, t);
  }
});

test('lo stato è solo JSON: chi riprende la partita trova il rompicapo a metà', () => {
  for (const t of E.NOMI) {
    const e = E.crea(t, 5, 2);
    E.muovi(e, E.prossima(e));
    const f = JSON.parse(JSON.stringify(e));
    assert.deepEqual(f, e);
    gioca(f);
    assert.ok(f.fatto, t);
  }
});

test('da una posizione pasticciata si esce sempre', () => {
  const r = E.caso('pasticcio'), n = (k) => Math.floor(r() * k);
  const a_caso = { tubi: (d) => ({ c: n(d.w * d.h) }), catenaccio: (d) => ({ i: n(d.f.length), a: n(6) }), anelli: () => ({ i: n(3), v: n(2) ? 1 : -1 }), mosaico: (d) => ({ a: n(d.p.length), b: n(d.p.length) }), combinazione: (d) => ({ c: [...Array(d.n)].map(() => n(d.k)) }), lampade: (d) => ({ c: n(d.l.length) }), bilancia: (d) => ({ i: n(d.pesi.length) }), ingranaggi: (d) => ({ i: n(d.ruote.length), p: n(d.perni.length + 1) - 1 }), scrigno: () => ({ f: n(6) }), ampolle: () => ({ da: n(3), a: n(3) }) };
  for (const t of E.NOMI) for (let s = 0; s < 25; s++) {
    const e = E.crea(t, 'p' + s, 1 + (s % 3));
    for (let i = 0; i < 12 && !e.fatto; i++) E.muovi(e, a_caso[t](e.d));
    gioca(e);
    assert.ok(e.fatto, `${t} ${s}`);
  }
});

test('mosse storte: non cambiano niente e non costano', () => {
  for (const t of E.NOMI) for (const m of [null, 7, {}, { c: 99 }, { c: -1 }, { i: 99, a: 0 }, { a: 'x', b: 2 }, { f: 9 }, { da: 0, a: 0 }, { c: [1] }]) {
    const e = E.crea(t, 1, 1), prima = JSON.stringify(e);
    assert.equal(E.muovi(e, m).ok, false, `${t} ${JSON.stringify(m)}`);
    assert.equal(JSON.stringify(e), prima);
  }
});

test('tubi: girare ancora lo stesso pezzo non costa, quelli arrugginiti non girano', () => {
  const e = E.crea('tubi', 3, 3), libero = e.d.k.findIndex((_, c) => !e.d.fissi.includes(c));
  assert.deepEqual([1, 2, 3, 4].map(() => E.muovi(e, { c: libero }).costo), [1, 0, 0, 0]);
  assert.equal(e.d.fissi.length, 2);
  assert.equal(E.muovi(e, { c: e.d.fissi[0] }).errore, 'arrugginito');
});

test('combinazione: i chiodi contano giusto anche con segni doppi', () => {
  const g = E.TIPI.combinazione.giudica;
  assert.deepEqual(g([1, 2, 3], [1, 3, 0]), { posto: 1, quasi: 1 });
  assert.deepEqual(g([1, 1, 2, 3], [1, 0, 1, 1]), { posto: 1, quasi: 1 });
  assert.deepEqual(g([4, 4, 4, 4], [4, 4, 4, 4]), { posto: 4, quasi: 0 });
  const e = E.crea('combinazione', 2, 1), c = E.prossima(e).c;
  if (!E.muovi(e, { c }).fatto) assert.equal(E.muovi(e, { c }).errore, 'gia_provata');
});

test('ingranaggi: una ruota non entra dove ne urta un\'altra, e tre in cerchio si bloccano', () => {
  const I = E.TIPI.ingranaggi, d = { perni: [{ x: 3, y: 2 }, { x: 3.4, y: 2 }], fisse: [{ x: 1, y: 2, r: 1 }, { x: 5, y: 2, r: 1 }], ruote: [1, 1], su: [-1, -1] };
  assert.equal(I.muovi(d, { i: 0, p: 1 }).errore, 'non_entra');
  assert.equal(I.muovi(d, { i: 0, p: 0 }).costo, 1);
  assert.ok(I.fatto(d));
  assert.equal(I.muovi(d, { i: 1, p: 1 }).errore, 'non_entra');
  const q = Math.sqrt(3), t = { perni: [{ x: 2, y: 0 }, { x: 1, y: q }], fisse: [{ x: 0, y: 0, r: 1 }, { x: 9, y: 9, r: 1 }], ruote: [1, 1], su: [0, 1] };
  assert.equal(I.treno(t), null);
});

test('scrigno: chi sbaglia ricomincia; al livello 3 una faccia tace ma l\'ordine resta uno solo', () => {
  const e = E.crea('scrigno', 4, 3);
  assert.ok(e.d.segni.some((s) => !s) && e.d.segni.some((s) => s && s.v === 'posto'));
  assert.equal(E.TIPI.scrigno.quanti(e.d.segni), 1);
  E.muovi(e, { f: e.d.ordine[0] });
  assert.equal(E.muovi(e, { f: e.d.ordine[0] }).errore, 'gia_premuto');
  assert.equal(E.muovi(e, { f: e.d.ordine[3] }).esito, 'scatta');
  assert.deepEqual(e.d.premuti, []);
});

test('passi: 3 più la caratteristica, più 1 a chi è competente, tra 2 e 7', () => {
  const c = (v, competenze = []) => ({ stats: { INT: v, DES: v }, competenze });
  assert.equal(E.passi(c(10), 'indagare'), 3);
  assert.equal(E.passi(c(16), 'indagare'), 6);
  assert.equal(E.passi(c(16, ['indagare']), 'indagare'), 7);
  assert.equal(E.passi(c(20, ['indagare']), 'indagare'), 7);
  assert.equal(E.passi(c(4), 'indagare'), 2);
  assert.equal(E.passi(null, 'boh'), 3);
});

test('si crea in fretta anche su un telefono lento', () => {
  for (const t of E.NOMI) { const da = performance.now(); for (let s = 0; s < 10; s++) E.crea(t, 'v' + s, 3); const ms = (performance.now() - da) / 10; assert.ok(ms < 60, `${t}: ${ms.toFixed(0)} ms`); }
});
