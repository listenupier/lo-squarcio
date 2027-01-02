'use strict';
/* Fuori dalle stanze: strade, porto, frutteto, grotte; e i muri di pietra attorno a quelle chiuse. Solo i conti */
const test = require('node:test');
const assert = require('node:assert');
const ES = require('../js/esterni.js');
const MU = require('../js/mura.js');
const E3 = require('../js/esplora3d.js');
const E5 = require('../js/dnd5e/esplora5e.js');
const { LUOGHI } = require('../js/content/esplora_v2.js');
const tutto = (id, scoperte = Object.keys(LUOGHI[id].stanze)) => { const mappa = E5.mappaDi(id); return { mappa, l: { scoperte, porte: E5.porteDi(mappa).map((p) => ({ ...p, aperta: false, vista: true })), cose: [], botola: null } }; };

test('ogni luogo aperto esiste, e così ogni sua stanza', () => {
  for (const [id, A] of Object.entries(ES.APERTI)) { assert.ok(LUOGHI[id], id); for (const k of Object.keys(A)) assert.ok(LUOGHI[id].stanze[k], id + ' ' + k); }
});

test('quello che non è scoperto non lascia vedere il suo esterno', () => {
  for (const id of Object.keys(ES.APERTI)) {
    const { mappa, l } = tutto(id, []), R = ES.ANELLO;
    for (let y = -R; y < mappa.rows + R; y++) for (let x = -R; x < mappa.cols + R; x++) assert.ok(!ES.fuori(mappa, l, x, y), id);
    const v = ES.velo(mappa, l); // dentro la mappa ci pensano i coperchi delle stanze
    for (let j = 0; j < v.h; j++) for (let i = 0; i < v.w; i++) if (i <= R || j <= R || i >= R + mappa.cols || j >= R + mappa.rows) assert.equal(v.a[j * v.w + i], 1, id);
    assert.equal(Object.keys(ES.distese(mappa, l)).length, 0);
  }
});

test('il velo va da 0 a 1, e dove c\'è un esterno scoperto si apre', () => {
  for (const id of Object.keys(ES.APERTI)) {
    const { mappa, l } = tutto(id), v = ES.velo(mappa, l);
    assert.equal(v.a.length, v.w * v.h); assert.ok(v.a.every((a) => a >= 0 && a <= 1)); assert.ok(v.a.some((a) => a < 0.5), id);
  }
});

test('quanto è chiuso: 1 in cantina, 0 in strada', () => {
  const c = tutto('c02_sotto'); assert.equal(ES.chiuso(c.mappa, c.l), 1);
  for (const [id, A] of Object.entries(ES.APERTI)) { const k = Object.keys(A)[0], { mappa, l } = tutto(id, [k]); assert.equal(ES.chiuso(mappa, l), 0, id); }
});

test('la roccia attorno combacia fra una casella e l\'altra, anche dove il muro scende', () => {
  const T = { PIETRA: 0, PIETRA2: 1, CIMA: 12 }, r = () => 0.5, punti = (z, h) => {
    const p = [], c = { blocco() {}, pietra() {}, ramo() {}, palla() {}, faccia: (q) => p.push(...q) };
    MU.esterno(c, T, 3, z, 'e', h, r, 1, 0.3, true, 0.1); return p.map((a) => a.map((n) => n.toFixed(3)).join());
  };
  const a = punti(0, 1), b = new Set(punti(1, 0.9)), lungo = [...new Set(a)].filter((q) => b.has(q));
  assert.ok(lungo.length >= 6, 'punti in comune: ' + lungo.length);
});

test('sul telefono ogni luogo pesa meno che al computer', () => {
  for (const id of ['c02_sotto', 'c05_frutteto', 'c01_haldrim']) { const { mappa, l } = tutto(id), n = (q) => E3.costruisci(mappa, l, undefined, q).pos.length; assert.ok(n(false) < n(true) * 0.9, id); }
});
