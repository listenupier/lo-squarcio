const test = require('node:test');
const assert = require('node:assert/strict');
const PR = require('../js/dnd5e/progressione5e.js');

test('progressione 1-20: PE, livello e bonus di competenza (+2 fino a +6)', () => {
  assert.equal(PR.PE_LIVELLO.length, 20);
  assert.equal(PR.livelloDaPe(0), 1);
  assert.equal(PR.livelloDaPe(6500), 5);
  assert.equal(PR.livelloDaPe(355000), 20);
  assert.equal(PR.competenza(1), 2);
  assert.equal(PR.competenza(5), 3);
  assert.equal(PR.competenza(9), 4);
  assert.equal(PR.competenza(13), 5);
  assert.equal(PR.competenza(17), 6);
  assert.equal(PR.competenza(20), 6);
});

test('PF con COS retroattiva e point buy 27 punti', () => {
  assert.equal(PR.pfLivello(10, 2, 1), 12);
  assert.equal(PR.pfLivello(10, 2, 5), 12 + 4 * (6 + 2));
  assert.equal(PR.verificaPointBuy({ FOR: 15, DES: 14, COS: 13, INT: 12, SAG: 10, CAR: 8 }).ok, true);
  assert.equal(PR.verificaPointBuy({ FOR: 15, DES: 15, COS: 15, INT: 15, SAG: 8, CAR: 8 }).ok, false);
});

test('multiclasse 5e: prerequisiti 13, livello incantatore combinato e Attacco Extra non cumulabile', () => {
  const pgOk = { classe: 'guerriero', stats: { FOR: 14, DES: 10, COS: 12, INT: 14, SAG: 10, CAR: 8 } };
  const pgNo = { classe: 'guerriero', stats: { FOR: 14, DES: 10, COS: 12, INT: 10, SAG: 10, CAR: 8 } };
  assert.equal(PR.puoMulticlasse(pgOk, 'mago').ok, true);
  assert.equal(PR.puoMulticlasse(pgNo, 'mago').ok, false);
  assert.equal(PR.livelloIncantatoreMulticlasse({ mago: 5, paladino: 4, ladro: 3 }), 7); // 5 + floor(4/2) + 0
  assert.equal(PR.attaccoExtraMulticlasse({ guerriero: 5, paladino: 5 }), 2); // non si sommano
  assert.equal(PR.attaccoExtraMulticlasse({ guerriero: 11, paladino: 5 }), 3); // guerriero 11 vince
});
