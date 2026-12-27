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

test('ogni potere e magia ha il suo simbolo, sul disco e diverso dagli altri', () => {
  const PV = require('../js/dnd5e/privilegi5e.js'), ST = require('../js/dnd5e/strade5e.js'), D5 = require('../js/dnd5e/data5e.js'), AL = require('../js/dnd5e/albero5e.js');
  const voci = [...Object.values(PV.POTERI).flat().map((p) => ['pot:' + p.id, p.nome]),
    ...Object.keys(ST.STRADE).map((k) => ['pot:str_' + k, ST.STRADE[k].sei.nome]),
    ...Object.values(D5.INCANTESIMI).map((i) => ['mag:' + i.id, i.nome]), ...Object.values(AL.TUTTI).filter((x) => x.potere).map((x) => ['pot:nodo_' + x.id, x.n])];
  assert.ok(AL && voci.length > 80, String(voci.length));
  const visti = new Map();
  for (const [k, nome] of voci) {
    const src = /src="([^"]+)"/.exec(SV.iconaPotere(k, nome))[1];
    assert.match(src, /art\/icone\//, `${k} (${nome}) usa il simbolo generico`);
    const s = fs.readFileSync(path.join(__dirname, '..', src), 'utf8');
    assert.ok(!visti.has(s), `${nome} ha lo stesso simbolo di ${visti.get(s)}`);
    visti.set(s, nome);
  }
});

test('ogni reperto ha il suo simbolo', () => {
  const ctx = {}; require('vm').createContext(ctx);
  require('vm').runInContext(fs.readFileSync(path.join(__dirname, '../js/icons.js'), 'utf8'), ctx);
  const RP = require('../js/dnd5e/reperti5e.js');
  for (const id of [...Object.keys(RP.REPERTI), ...Object.keys(RP.DUBBI)]) assert.ok(ctx.SQ_ICO['o_' + id], id);
});
