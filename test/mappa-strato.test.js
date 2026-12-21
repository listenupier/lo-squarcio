// Mappa di strato: stato di ogni nodo e stile inciso su ardesia (zero oro, zero marrone).
const test = require('node:test');
const assert = require('node:assert/strict');
const MS = require('../js/mappa-strato.js');

const nodo = (o) => ({ id: 1, tipo: 'stanza', visto: true, fatto: false, ...o });

test('statoNodo: attuale vince su tutto, poi raggiungibile, fondo, visitato, ignoto', () => {
  const rg = new Set([2]);
  assert.equal(MS.statoNodo(nodo({ id: 1 }), { pos: 1, raggiungibili: rg }), 'attuale');
  assert.equal(MS.statoNodo(nodo({ id: 2, visto: false }), { pos: 1, raggiungibili: rg }), 'raggiungibile');
  assert.equal(MS.statoNodo(nodo({ id: 3, tipo: 'fondo', visto: false }), { pos: 1, raggiungibili: rg }), 'fondo');
  assert.equal(MS.statoNodo(nodo({ id: 4, fatto: true }), { pos: 1, raggiungibili: rg }), 'visitato');
  assert.equal(MS.statoNodo(nodo({ id: 5, visto: false }), { pos: 1, raggiungibili: rg }), 'ignoto');
  assert.equal(MS.statoNodo(nodo({ id: 6 }), { pos: 1, raggiungibili: rg }), 'visto');
});

test('STILE: ogni stato ha fondo, bordo e icona; nessun colore oro, giallo o marrone', () => {
  const caldo = (hex) => {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return r > b + 24 && g > b + 12; // giallo/oro/marrone: rosso e verde sopra il blu
  };
  for (const s of ['attuale', 'raggiungibile', 'fondo', 'visitato', 'ignoto', 'visto']) {
    const st = MS.STILE[s];
    assert.ok(st && st.fondo && st.bordo && st.icona, s);
    for (const c of [st.fondo, st.bordo, st.icona]) if (c.startsWith('#')) assert.ok(!caldo(c), s + ' ' + c);
  }
});

test('BERSAGLIO_TOCCO: area di tocco del nodo almeno 44px a 390px di larghezza', () => {
  // viewBox largo 320 disegnato su ~366px utili: scala ~1.14
  assert.ok(MS.BERSAGLIO_TOCCO * 2 * (366 / 320) >= 44);
});

test('etichetta: testo breve e leggibile per lettori di schermo', () => {
  assert.match(MS.etichetta('raggiungibile', 2), /Vota questa stanza, 2 voti/);
  assert.equal(MS.etichetta('attuale', 0), 'Siete qui');
  assert.equal(MS.etichetta('ignoto', 0), 'Stanza non ancora vista');
});
