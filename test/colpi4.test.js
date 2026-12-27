// Che cosa parte e quanto ci mette: js/colpi4.js, e gli eventi che lo dicono alla mappa (js/scontro5e-demo.js).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/colpi4.js');
const G4 = require('../js/gesti4.js');
const D5 = require('../js/dnd5e/data5e.js');
const NV = require('../js/dnd5e/nemici-v2.js');
const DEMO = require('../js/scontro5e-demo.js');
const CB = require('../js/dnd5e/combat5e.js');

const arma = (id, dist) => C.aspetto({ arma: id, attacco: { ...D5.ARMI[id], tipoDanno: D5.ARMI[id].dannoTipo }, dist });
test('ogni arma vola con la sua forma: il giavellotto non è una freccia né un dardo', () => {
  assert.equal(arma('giavellotto', 5).cosa, 'asta');
  assert.equal(arma('arco_lungo', 5).cosa, 'freccia');
  assert.equal(arma('balestra_leggera', 5).cosa, 'dardo');
  assert.equal(arma('pugnale', 4).cosa, 'lama');
  assert.equal(arma('pugnale', 1).come, 'mischia');
  assert.equal(arma('lancia', 1).segno, 'punta');
  assert.equal(arma('martello_guerra', 1).segno, 'botta');
  assert.equal(C.gesto(arma('giavellotto', 5)), 'lancio');
  assert.equal(C.gesto(arma('arco_corto', 5)), 'tiro');
});
test('ogni colpo ha un gesto che esiste e un volo di durata sensata', () => {
  const casi = [...Object.keys(D5.ARMI).flatMap((id) => [arma(id, 1), arma(id, 6)]),
    ...Object.values(D5.INCANTESIMI).filter((m) => m.dannoTipo).map((magia) => C.aspetto({ magia, dist: 6 }))];
  for (let i = 0; i < 12; i++) for (const m of NV.comuni(i).concat(NV.capo(i))) for (const a of m.attacchi) casi.push(C.aspetto({ attacco: { ...a, tipoDanno: a.tipo, tipo: a.gittata ? 'distanza' : 'mischia' }, dist: a.gittata ? 5 : 1 }));
  for (const c of casi) {
    for (const crit of [false, true]) assert.ok(G4.GESTI[C.gesto(c, crit)].colpo, JSON.stringify(c));
    if (c.come === 'volo') assert.ok(C.voloMs(c) >= 100 && C.voloMs(c) <= 620, JSON.stringify(c));
    if (c.elem) assert.ok(C.ELEMENTI[c.elem]);
  }
});
test('le magie ad area hanno un effetto sulle caselle', () => {
  for (const m of Object.values(D5.INCANTESIMI)) if (m.area) assert.ok(C.ELEMENTI[C.ZONE[m.id]], m.id);
});
test('una mossa arriva alla mappa con la strada vera, casella per casella', () => {
  const demo = DEMO.avvia({ giocatori: 2, seed: 3, rng: () => 0.5 }), s = demo.scontro, c = CB.attivo(s);
  if (c.lato !== 'pg') return;
  const v = DEMO.vista(demo), da = [c.x, c.y], q = v.celleMovimento.slice().sort((a, b) => Math.hypot(b.x - c.x, b.y - c.y) - Math.hypot(a.x - c.x, a.y - c.y))[0];
  DEMO.tocca(demo, q, { rng: () => 0.5 }); DEMO.tocca(demo, q, { rng: () => 0.5 });
  const e = demo.eventi.filter((x) => x.tipo === 'passo' && x.a === c.id).pop();
  assert.ok(e, 'manca il passo');
  assert.deepEqual(e.da, da);
  assert.deepEqual(e.via[e.via.length - 1], [c.x, c.y]);
  let p = da;
  for (const k of e.via) { assert.equal(Math.max(Math.abs(k[0] - p[0]), Math.abs(k[1] - p[1])), 1); assert.equal(s.mappa.celle[k[1]][k[0]], 0); p = k; }
});
