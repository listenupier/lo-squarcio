const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../js/glossario5e.js');

test('glossario: si trova per chiave, sigla, nome esteso o alias, senza badare a maiuscole', () => {
  assert.equal(G.trova('CA').estesa, 'Classe Armatura');
  assert.equal(G.trova('classe armatura').k, 'ca');
  assert.equal(G.trova('Tiro salvezza').k, 'ts');
  assert.equal(G.trova('mod').k, 'bonus');
  assert.equal(G.trova('round').breve, 'Giro');
  assert.equal(G.trova('azione bonus').k, 'azione_bonus');
  assert.equal(G.trova('Sv'), null);
  assert.equal(G.trova(null), null);
});

test('glossario: ogni voce ha nome breve, nome esteso e una frase di massimo 90 caratteri, senza sigle', () => {
  const chiavi = new Set();
  for (const v of G.VOCI) {
    assert.ok(v.k && v.breve && v.estesa && v.spiega, v.k);
    assert.ok(v.spiega.length <= 90, `${v.k}: ${v.spiega.length} caratteri`);
    assert.deepEqual(G.sigleNude(v.spiega), [], `${v.k} usa sigle nella spiegazione`);
    assert.ok(!chiavi.has(v.k), `chiave doppia ${v.k}`);
    chiavi.add(v.k);
  }
  for (const k of ['ca', 'cd', 'pf', 'ts', 'bonus', 'critico', 'fumble', 'vantaggio', 'svantaggio', 'round', 'azione_bonus', 'reazione', 'slot', 'trucchetto', 'for', 'des', 'cos', 'int', 'sag', 'car']) assert.ok(chiavi.has(k), k);
});

test('glossario: dadi scritti per esteso', () => {
  assert.equal(G.dadiChiari(1, 8, 3), '1 dado da 8 +3');
  assert.equal(G.dadiChiari(2, 6, 0), '2 dadi da 6');
  assert.equal(G.dadiChiari(1, 4, -1), '1 dado da 4 −1');
  assert.equal(G.dadiChiari(0, 1, 3), '3');
});

test('glossario: le sigle dentro un elemento del glossario sono spiegate, le altre no', () => {
  assert.deepEqual(G.sigleNude('Vita 8/10 · CA 14 · 1d8+3 · FORZA'), ['CA', '1d8']);
  assert.deepEqual(G.sigleNude(`Classe Armatura 14 ${G.q('ca')} · <button data-gl="ca">CA</button>`), []);
  assert.match(G.q('pf'), /class="gl-q" data-gl="pf" aria-label="Cos'è: Vita \(punti ferita\)">\?<\/button>/);
  assert.equal(G.q('nulla'), '');
  assert.match(G.termine('round', 'Giro 3'), /data-gl="round">Giro 3</);
});

test('glossario: testi controllati (dado, fascia) senza sigle nude', () => {
  const vm = require('node:vm');
  const fs = require('node:fs');
  const path = require('node:path');
  const ctx = { Math, matchMedia: () => ({ matches: false }) };
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/dado3d.js'), 'utf8'), ctx);
  const D3 = ctx.SQ_DADO3D;
  const e = { tipo: 'colpo', colpito: true, crit: true, inflitti: 9, dadiDanno: [6, 3], tipoDanno: 'tagliente',
    tiro: { dado: 'd20', valore: 20, dadi: [20], mod: 5, totale: 25, contro: 15, vantaggio: null, esito: 'critico' } };
  const m = D3.modelloTiro(e);
  for (const t of [m.riga, m.esito.testo, m.danno, m.modo]) assert.deepEqual(G.sigleNude(t), [], t);
  const F = require('../js/fascia-gruppo5e.js');
  const [x] = F.membri({ pedine: [{ id: 'p', tipo: 'pg', nome: 'Ilse', hp: 3, hpMax: 10 }] }, { creature: { p: { id: 'p', lato: 'pg', ca: 14 } } });
  assert.deepEqual(G.sigleNude(F.etichette(x).join(' · ')), []);
});
