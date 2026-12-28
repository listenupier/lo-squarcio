'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../js/enigmi3d.js'), S = require('../js/enigmi.js'), E = require('../js/dnd5e/enigmi5e.js'), T = require('../js/content/enigmi_v2.js');
const fs = require('node:fs'), path = require('node:path');

test('ingranaggi: nel punto di contatto il dente di una cade nel vuoto dell\'altra', () => {
  for (const [ra, rb] of [[0.8, 0.7], [1.2, 0.95], [0.6, 1]]) for (let k = 0; k < 12; k++) {
    const fi = k * 0.61, ta = k * 0.37, a = { x: 1, y: 2, r: ra }, b = { x: 1 + Math.cos(fi) * (ra + rb), y: 2 + Math.sin(fi) * (ra + rb), r: rb }, tb = V.ingrana(a, b, ta);
    const pa = (fi - ta) * V.denti(ra) / (2 * Math.PI), pb = (fi + Math.PI - tb) * V.denti(rb) / (2 * Math.PI), s = (((pa + pb) % 1) + 1) % 1;
    assert.ok(Math.abs(s - 0.5) < 1e-9);
  }
});
test('gli anelli prendono la via più corta', () => { assert.equal(V.corto(7, 0, 8), 1); assert.equal(V.corto(0, 11, 12), -1); assert.equal(V.corto(3, 3, 8), 0); });
test('ogni tipo ha i suoi testi, e i dipinti del mosaico ci sono davvero', () => {
  for (const t of E.NOMI) for (const k of ['nome', 'testo', 'regola', 'tocco', 'finito']) assert.ok(T.TIPI[t][k], `${t} ${k}`);
  for (const q of T.QUADRI) assert.ok(fs.existsSync(path.join(__dirname, '..', q)), q);
});
test('il tocco si ferma prima di partire: mosse finite, turno di un altro, mossa che non si può', () => {
  const e = E.crea('tubi', 3, 2), v = (o) => ({ e, passi: 2, puoIndizio: false, ...o }), c = E.prossima(e).c, prima = JSON.stringify(e);
  assert.equal(S.prova(v({}), { c }).ok, true);
  assert.match(S.prova(v({ passi: 0 }), { c }).perche, /finito le mosse/);
  assert.match(S.prova(v({ guarda: 'Maren' }), { c }).perche, /Maren/);
  assert.match(S.prova(v({}), { c: e.d.fissi[0] }).perche, /arrugginita/);
  assert.equal(JSON.stringify(e), prima);
  E.muovi(e, { c }); // il pezzo già pagato si gira ancora anche a mosse finite
  if (!e.fatto) assert.equal(S.prova(v({ passi: 0 }), { c }).ok, true);
});
