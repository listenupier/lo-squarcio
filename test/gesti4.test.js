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
  assert.ok(G.durata(40) <= 2400);
  assert.equal(G.durata(0), 0);
});
test('strada: curva senza spigoli, passa vicino ai centri e finisce esattamente sull\'arrivo', () => {
  const s = G.strada([{ x: 0, z: 0 }, { x: 1, z: 0 }, { x: 2, z: 0 }, { x: 2, z: 1 }, { x: 2, z: 2 }]);
  assert.deepEqual([s[0].x, s[0].z], [0, 0]);
  assert.deepEqual([s[s.length - 1].x, s[s.length - 1].z], [2, 2]);
  const L = s[s.length - 1].d;
  assert.ok(Math.min(...s.map((p) => Math.hypot(p.x - 2, p.z))) < 0.4);
  let prima = null;
  for (let d = 0.01; d < L; d += L / 200) {
    const p = G.sullaStrada(s, d), a = Math.atan2(p.dz, p.dx);
    if (prima !== null) assert.ok(Math.abs(a - prima) < 0.45, 'svolta di colpo');
    prima = a;
  }
});
test('andamento: parte e si ferma piano, non torna mai indietro, i passi sono interi', () => {
  assert.equal(G.andamento(0), 0);
  assert.ok(Math.abs(G.andamento(1) - 1) < 1e-9);
  let p = 0;
  for (let t = 0.01; t <= 1; t += 0.01) { const v = G.andamento(t); assert.ok(v >= p && v - p < 0.02); p = v; }
  assert.ok(G.andamento(0.05) < 0.02);
  for (const c of [1, 2.4, 6]) assert.ok(Number.isInteger(G.quantiPassi(c)));
  assert.ok(Math.abs(G.cammina(G.quantiPassi(3) / 2).passo) < 1e-9, 'arriva con i piedi a terra');
});
test('ogni potere di classe ha il suo effetto', () => {
  const ids = new Set(Object.values(PV.PRIVILEGI || PV.POTERI || {}).flat().map((p) => p.id).filter(Boolean));
  assert.ok(ids.size > 10);
  for (const id of ids) assert.ok(G.POTERI[id], 'manca ' + id);
  for (const p of Object.values(G.POTERI)) assert.ok(G.GESTI[p.gesto]);
});
