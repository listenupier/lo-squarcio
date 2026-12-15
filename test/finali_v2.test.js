const test = require('node:test');
const assert = require('node:assert/strict');
const FV2 = require('../js/content/finali_v2.js');

test('finali v2: esattamente 31 finali (27 morali A-F + 4 cosmici), tutti completi e senza nomi vecchi', () => {
  assert.equal(FV2.FINALI.length, 31);
  const gruppi = {};
  for (const f of FV2.FINALI) {
    assert.ok(f.id && f.titolo && f.testo && f.gruppo, 'campi mancanti in ' + f.id);
    assert.ok(!/\b(Orlo|Taglio|Squarcio)\b/.test(f.titolo + ' ' + f.testo), 'nome vecchio in ' + f.id);
    gruppi[f.gruppo] = (gruppi[f.gruppo] || 0) + 1;
  }
  assert.equal(gruppi.A, 6);
  assert.equal(gruppi.B, 6);
  assert.equal(gruppi.C, 6);
  assert.equal(gruppi.D, 3);
  assert.equal(gruppi.E, 5);
  assert.equal(gruppi.F, 1);
  assert.equal(gruppi.cosmico, 4);
});

test('selezionaFinale: finale nascosto 27 con sigillo_condiviso, cosmici, e varianti per scelta e background', () => {
  assert.equal(FV2.selezionaFinale({ c: { segni: { sigillo_condiviso: true } } }).n, 27);
  assert.equal(FV2.selezionaFinale({ c: { segni: { risveglio: true } } }).id, 'f29_risveglio');
  assert.equal(FV2.selezionaFinale({ c: { segni: { scelta_finale: 'chiudi' } }, membri: ['p1'], pgs: { p1: { stato: 'ok', bg: 'esule' } } }).n, 4);
  assert.equal(FV2.selezionaFinale({ c: { segni: { scelta_finale: 'apri' } }, membri: ['p1'], pgs: { p1: { stato: 'ok', bg: 'chirurgo' } } }).n, 9);
  assert.equal(FV2.selezionaFinale({ c: { segni: { scelta_finale: 'aperto' } }, membri: ['p1'], pgs: { p1: { stato: 'ok', bg: 'morrel' } } }).n, 17);
  assert.equal(FV2.selezionaFinale({ c: { segni: { scelta_finale: 'sigillo' } }, membri: ['p1'], pgs: { p1: { stato: 'ok', bg: 'predone' } } }).n, 21);
  assert.equal(FV2.selezionaFinale({ c: { segni: { maelis_tradisce: true } } }).n, 25);
  // fallback sicuro anche con stato vuoto
  const def = FV2.selezionaFinale({});
  assert.ok(def && def.titolo && def.testo);
});
