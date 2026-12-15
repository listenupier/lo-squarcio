const test = require('node:test');
const assert = require('node:assert/strict');
const EV2 = require('../js/content/eventi_v2.js');

const VIETATI = /\b(Orlo|Taglio|Squarcio|oscuro|oscura|terribile|misterioso|misteriosa|antico|antica|epico|epica|inquietante|sinistro|sinistra)\b/i;

test('eventi v2: coprono tutti gli strati 0-11, struttura valida e canone pulito', () => {
  assert.ok(Array.isArray(EV2) && EV2.length >= 12);
  const coperti = new Set();
  for (const e of EV2) {
    assert.ok(e.id && e.titolo && e.testo && Array.isArray(e.strati) && e.strati.length > 0, 'campi mancanti in ' + e.id);
    assert.ok(Array.isArray(e.scelte) && e.scelte.length >= 2, 'meno di 2 scelte in ' + e.id);
    assert.ok(!VIETATI.test(e.titolo + ' ' + e.testo), 'parola vietata in ' + e.id);
    for (const s of e.strati) coperti.add(s);
    for (const sc of e.scelte) {
      assert.ok(sc.t && sc.ok && sc.ok.testo && sc.ok.vai === 'continua', 'ok non valido in ' + e.id);
      assert.ok(!VIETATI.test(sc.t + ' ' + sc.ok.testo), 'parola vietata in scelta di ' + e.id);
      if (sc.prova) {
        assert.ok(sc.ko && sc.ko.testo && sc.ko.vai === 'continua', 'ko mancante con prova in ' + e.id);
        assert.ok(!VIETATI.test(sc.ko.testo), 'parola vietata in ko di ' + e.id);
      }
    }
  }
  for (let s = 0; s <= 11; s++) assert.ok(coperti.has(s), 'strato non coperto: ' + s);
});
