'use strict';
/* Le pareti delle stanze sono solo aspetto: non escono dalla rientranza del muro, non coprono, non pesano. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const V = require('../js/veste-stanze.js');
const { LUOGHI } = require('../js/content/esplora_v2.js');

test('ogni pavimento usato ha la sua parete, e ogni parete usa pezzi che esistono', () => {
  for (const [id, L] of Object.entries(LUOGHI)) for (const [k, s] of Object.entries(L.stanze)) assert.ok(V.VESTI[s.suolo], `${id} ${k}: ${s.suolo}`);
  for (const v of Object.values(V.VESTI)) { for (const p of [...v.muro, v.fianco]) assert.ok(V.PEZZI[p], p); assert.ok(V.PIEDI[v.terra]); }
});

test('nessun pezzo sporge nella casella: resta fra il muro e il bordo', () => {
  const T = new Proxy({}, { get: () => 1 });
  for (const [nome, disegna] of Object.entries(V.PEZZI)) for (let seme = 0; seme < 8; seme++) {
    let n = seme, max = -9, alto = 0; const r = () => (n = (n * 16807 + 11) % 2147483647) / 2147483647, p = (x, y, z) => { max = Math.max(max, z); alto = Math.max(alto, y); };
    const c = { acceso: 7, blocco: (x, y, z, l, h, q) => p(x, y + h, z + q / 2), ramo: (a, b, ra, rb) => { p(a[0], a[1], a[2] + ra); p(b[0], b[1], b[2] + rb); }, palla: (x, y, z, q, t, k = 1) => p(x, y + q * k, z + q), foglia: (x, y, z) => p(x, y, z) };
    disegna(c, T, { x: 0, z: 0, h: 0.62, r, luce: true });
    assert.ok(max <= 0.23, `${nome} sporge ${max}`); assert.ok(alto <= 0.8, `${nome} alto ${alto}`); assert.equal(c.acceso, 7, `${nome} lascia accesa la luce`);
  }
});

test('la geometria delle stanze si disegna prima della tinta dei tappeti, o i tappeti restano grigi e nascondono i bordi del movimento', () => {
  assert.match(fs.readFileSync(__dirname + '/../js/board3d.js', 'utf8'), /mesh\.renderOrder = -0\.95/);
});
