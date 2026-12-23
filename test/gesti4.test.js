const { test } = require('node:test');
const assert = require('node:assert');
const G = require('../js/gesti4.js');
const PV = require('../js/dnd5e/privilegi5e.js');

test('ogni gesto parte e finisce dalla posa ferma, senza scatti a metà', () => {
  for (const n of Object.keys(G.GESTI)) {
    assert.deepEqual(G.gesto(n, 0), G.FERMA, n);
    assert.deepEqual(G.gesto(n, 1), G.FERMA, n);
    let prima = G.FERMA;
    for (let t = 0; t <= 1.0001; t += 1 / 120) {
      const p = G.gesto(n, t);
      for (const k in p) { assert.ok(Number.isFinite(p[k]), n + ' ' + k); assert.ok(Math.abs(p[k] - prima[k]) < 0.16, `${n}: ${k} salta a ${t.toFixed(2)}`); }
      prima = p;
    }
  }
});
test('affondo: prima si tira indietro, poi arriva addosso; il colpo subito spinge via', () => {
  assert.ok(G.gesto('affondo', 0.2).avanti < 0);
  assert.ok(G.gesto('affondo', G.GESTI.affondo.colpo).avanti > 0.4);
  assert.ok(G.gesto('contraccolpo', 0.15).avanti > 0.2);
});
test('piegaPunto: ferma non cambia niente; i piedi restano a terra quando il busto si sporge', () => {
  assert.deepEqual(G.piegaPunto(0.2, 0.9, 1.4, 0.8, G.FERMA, 1), [0.2, 0.9]);
  const p = G.somma({ piega: 0.2 });
  assert.deepEqual(G.piegaPunto(0.1, 0, 1.4, 0.8, p, 1), [0.1, 0]);
  assert.ok(G.piegaPunto(0, 1.4, 1.4, 0.8, p, 1)[0] > 0.2);
  assert.ok(G.piegaPunto(0, 1.4, 1.4, 0.8, p, -1)[0] < -0.2);
});
test('camminata: si alza un piede alla volta', () => {
  const p = G.somma(G.cammina(0.25)), y = (x) => G.piegaPunto(x, 0, 1.4, 0.8, { ...p, inclina: 0 }, 1)[1];
  assert.ok(y(0.2) > 0.05);
  assert.equal(y(-0.2), 0);
});
test('andature: lo scatto è più rapido del passo, i percorsi lunghi hanno un tetto', () => {
  assert.ok(G.durata(4, 'scatto') < G.durata(4));
  assert.ok(G.durata(40) <= 1500);
});
test('ogni potere di classe ha il suo effetto', () => {
  const ids = new Set(Object.values(PV.PRIVILEGI || PV.POTERI || {}).flat().map((p) => p.id).filter(Boolean));
  assert.ok(ids.size > 10);
  for (const id of ids) assert.ok(G.POTERI[id], 'manca ' + id);
  for (const p of Object.values(G.POTERI)) assert.ok(G.GESTI[p.gesto]);
});
