const test = require('node:test');
const assert = require('node:assert/strict');
const AM = require('../js/dnd5e/ambiente5e.js');

test('ambiente 5e: cadute 1d6/3m max 20d6 e soffocamento', () => {
  const zero = AM.dannoCaduta(2, () => 0.5);
  assert.equal(zero.dadi, 0);
  assert.equal(zero.danno, 0);
  const dieci = AM.dannoCaduta(9, () => 0.5); // 3d6, ogni dado 4 -> 12
  assert.equal(dieci.dadi, 3);
  assert.equal(dieci.danno, 12);
  const max = AM.dannoCaduta(120, () => 0); // tetto 20d6, ogni dado 1 -> 20
  assert.equal(max.dadi, 20);
  assert.equal(max.danno, 20);
  assert.equal(AM.turniSoffocamento(-1), 1);
  assert.equal(AM.turniSoffocamento(3), 3);
});

test('sfinimento SRD 5.2 (-2 al d20 per livello, morte a 6) e marcia forzata', () => {
  assert.deepEqual(AM.sfinimento52(0), { livello: 0, malusD20: 0, malusVel: 0, morto: false });
  assert.deepEqual(AM.sfinimento52(3), { livello: 3, malusD20: -6, malusVel: -4.5, morto: false });
  assert.equal(AM.sfinimento52(6).morto, true);
  assert.equal(AM.marciaForzata(2).cd, 12);
});

test('oggetti con CA, PF e soglia di danno', () => {
  const porta = { ca: 15, hp: 18, soglia: 10 };
  const r1 = AM.dannoOggetto(porta, 8);
  assert.equal(r1.inflitti, 0);
  assert.equal(r1.rotto, false);
  const r2 = AM.dannoOggetto(porta, 20);
  assert.equal(r2.inflitti, 20);
  assert.equal(r2.rotto, true);
});
