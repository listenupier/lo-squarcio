const test = require('node:test');
const assert = require('node:assert/strict');
const MO = require('../js/dnd5e/mostri5e.js');

test('mostri 5e: PE per GS 0..30 (incluso GS 30 = 155000) e difficoltà scontro', () => {
  assert.equal(MO.peDaGs(0), 10);
  assert.equal(MO.peDaGs(0.25), 50);
  assert.equal(MO.peDaGs(1), 200);
  assert.equal(MO.peDaGs(10), 5900);
  assert.equal(MO.peDaGs(20), 25000);
  assert.equal(MO.peDaGs(30), 155000);
  const d1 = MO.difficoltaScontro([5, 5, 5, 5], [1]);
  assert.equal(d1.grado, 'basso');
  const d2 = MO.difficoltaScontro([5, 5, 5, 5], [10]);
  assert.equal(d2.grado, 'mortale');
});

test('mostri 5e: ricarica 5-6, resistenze leggendarie e azioni leggendarie', () => {
  assert.equal(MO.tiraRicarica(5, () => 0.99).ricaricata, true);
  assert.equal(MO.tiraRicarica(5, () => 0.1).ricaricata, false);
  const boss = { resistenzeLeggendarie: 3, azioniLeggendarie: 3, azioniLeggendarieMax: 3 };
  assert.equal(MO.usaResistenzaLeggendaria(boss), true);
  assert.equal(boss.resistenzeLeggendarie, 2);
  assert.equal(MO.usaAzioneLeggendaria(boss, 2), true);
  assert.equal(boss.azioniLeggendarie, 1);
  assert.equal(MO.usaAzioneLeggendaria(boss, 2), false);
  MO.ripristinaAzioniLeggendarie(boss);
  assert.equal(boss.azioniLeggendarie, 3);
});
