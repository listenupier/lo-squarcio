const test = require('node:test');
const assert = require('node:assert/strict');
const NV = require('../js/dnd5e/nemici-v2.js');
const CR = require('../js/dnd5e/creatura5e.js');

test('48 nemici v2: 4 per strato (3 comuni + 1 capo), id unici, più 2 boss', () => {
  const tutti = Object.values(NV.NEMICI);
  assert.equal(tutti.length, 50);
  assert.equal(NV.ELENCO.length, 48);
  for (let s = 0; s < 12; s++) {
    assert.equal(NV.comuni(s).length, 3, `strato ${s}`);
    assert.ok(NV.capo(s) && NV.capo(s).elite);
  }
  assert.ok(NV.scheda('tsathoggua') && NV.scheda('nyarlathotep'));
});

test('ogni scheda è valida per il motore e ha l\'id immagine dei prompt', () => {
  for (const n of Object.values(NV.NEMICI)) {
    const c = CR.daMostro(n, { x: 1, y: 1 }, 'm1');
    assert.ok(c.hp > 0 && c.ca >= 10 && c.attacchi.length >= 1 && c.attacchi[0].bonus > 0, n.id);
    assert.ok(Array.isArray(c.attacchi[0].danno) && c.attacchi[0].danno.length === 3, n.id);
  }
  assert.equal(NV.scheda('harkul').img, 'nemico_01_harkul');
  assert.equal(NV.scheda('yhuun').img, 'nemico_12_yhuun');
});

test('curva regolare: il capo ha sempre più vita dei comuni e cresce con lo strato', () => {
  let prev = 0;
  for (let s = 0; s < 12; s++) {
    const m = Math.max(...NV.comuni(s).map((n) => n.hp));
    assert.ok(NV.capo(s).hp > m, `capo strato ${s}`);
    // Yhuun è il primo di due capi nello stesso capitolo: dura meno di Vhaalor apposta
    if (NV.capo(s).id !== 'yhuun') assert.ok(NV.capo(s).hp > prev, `strato ${s}`);
    prev = NV.capo(s).hp;
  }
});

test('i primi capi sono battibili da un gruppo di livello 1-3', () => {
  const N = require('../js/dnd5e/nemici-v2.js');
  assert.ok(N.capo(0).hp <= 20);
  assert.equal(N.capo(0).attacchi[0].danno[0], 1);
  assert.ok(N.capo(1).hp > N.capo(0).hp);
});

test('boss finali Tsathoggua (C23) e Nyarlathotep (C24): schede complete con img, 2 attacchi e tratti leggendari', () => {
  for (const id of ['tsathoggua', 'nyarlathotep']) {
    const b = NV.scheda(id);
    assert.ok(b.img && require('fs').existsSync(require('path').join(__dirname, '..', 'art', b.img + '.webp')), id + ' img');
    assert.ok(b.attacchi.length >= 2, id + ' almeno 2 attacchi');
    assert.equal(b.resistenzeLeggendarie, 3, id + ' resistenze leggendarie');
    assert.equal(b.azioniLeggendarie, 3, id + ' azioni leggendarie');
    assert.ok(b.ricarica && b.ricarica.min >= 5, id + ' ricarica');
  }
});
