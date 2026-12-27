const { test } = require('node:test');
const assert = require('node:assert');
const R = require('../js/ricetta3d.js'), D5 = require('../js/dnd5e/data5e.js'), CR = require('../js/dnd5e/creazione5e.js');

test('ogni personaggio che si può creare ha una ricetta completa', () => {
  let n = 0;
  for (const razza of Object.keys(D5.RAZZE)) for (const classe of Object.keys(D5.CLASSI)) for (const genere of ['m', 'f']) for (const veste of CR.VESTI[classe]) {
    const r = R.ricetta({ razza, classe, genere, veste, armi: D5.DOTAZIONE[classe].armi.map((id) => ({ id })), scudo: D5.DOTAZIONE[classe].scudo });
    assert.ok(r && r.corpo.alto > 0.8 && r.abito.base === R.BASI[veste] && r.abito.pezzi.length, [razza, classe]);
    for (const k of ['gambe', 'spalle', 'massa', 'muscoli', 'testa']) assert.ok(r.corpo[k] >= 0 && r.corpo[k] <= 1);
    assert.ok(r.mani.destra || r.mani.sinistra, classe);
    n++;
  }
  assert.ok(n > 300);
});
test('due classi con lo stesso abito non sembrano uguali, uomo e donna nemmeno', () => {
  const f = (o) => JSON.stringify(R.ricetta({ razza: 'umano', genere: 'm', ...o }));
  const tutte = Object.keys(D5.CLASSI).map((classe) => f({ classe, veste: 1 }));
  assert.equal(new Set(tutte).size, tutte.length);
  assert.notEqual(f({ classe: 'mago' }), f({ classe: 'mago', genere: 'f' }));
  assert.ok(!R.ricetta({ razza: 'nano', classe: 'guerriero', genere: 'f' }).corpo.tratti.includes('barba_lunga'));
});
test('tutte le armi hanno una mossa e finiscono nella mano giusta', () => {
  for (const id of Object.keys(D5.ARMI)) assert.ok(R.FAMIGLIE[R.famiglia(id)].includes(id), id);
  assert.equal(R.famiglia('mai_vista', { tipo: 'mischia', proprieta: ['due_mani'] }), 'ampio');
  assert.equal(R.mani([{ id: 'arco_lungo' }]).sinistra.id, 'arco_lungo');
  assert.deepEqual(R.mani([{ id: 'spadone' }], true).sinistra, null);
  assert.equal(R.mani([{ id: 'spada_lunga' }], true).sinistra.id, 'scudo');
  assert.equal(R.mani([{ id: 'scimitarra' }, { id: 'pugnale' }]).sinistra.id, 'pugnale');
});
test('chi non è un personaggio non ha ricetta', () => assert.equal(R.ricetta({ nemico: 'ghoul' }), null));
