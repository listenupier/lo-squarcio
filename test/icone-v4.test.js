const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const IC = require('../js/icone-condizioni.js');
const SV = require('../js/scontro-v4.js');

test('condizione: icona e nome sempre insieme', () => {
  assert.match(IC.chip('avvelenato'), /condizioni\/avvelenato\.svg.*avvelenato<\/span>/);
  assert.match(IC.chip('a terra'), /condizioni\/prono\.svg.*a terra/);
  assert.match(IC.chip('nascosto'), /condizioni\/invisibile\.svg/);
  assert.equal(IC.chip('benedetto'), '<span class="cnd">benedetto</span>');
  assert.equal(IC.lista(['<x>']), '<span class="cnd">&lt;x&gt;</span>');
});

test('ogni icona di condizione esiste sul disco', () => {
  for (const n of ['accecato', 'prono', 'privo di sensi', 'stordito', 'trattenuto']) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', IC.file(n))), n);
  }
});

test('incantesimo: icona dal nome italiano', () => {
  assert.match(SV.iconaPotere('mag:dardo_fuoco', 'Dardo di Fuoco'), /incantesimi\/dardo-di-fuoco\.svg/);
  assert.match(SV.iconaPotere('mag:armatura_agathys', 'Armatura di Agathys'), /incantesimi\/armatura-di-agathys\.svg/);
  assert.match(SV.iconaPotere('mag:x', 'Invisibilità'), /incantesimi\/invisibilita\.svg/);
  assert.match(SV.iconaPotere('pot:ira', 'Ira'), /poteri\/ira\.svg/);
  assert.match(SV.iconaPotere('mag:x', 'Sconosciuto'), /comandi\/poteri\.svg/);
});

test('icone scaricate pulite: niente script né metadati', () => {
  for (const d of ['incantesimi', 'condizioni']) {
    const dir = path.join(__dirname, '..', 'art', 'icone', d);
    for (const f of fs.readdirSync(dir)) {
      const s = fs.readFileSync(path.join(dir, f), 'utf8');
      assert.doesNotMatch(s, /<script|<metadata|on\w+=|href/i, f);
    }
  }
});
