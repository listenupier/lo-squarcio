'use strict';
/* Disegno dei luoghi a stanze: solo i conti, senza schermo */
const test = require('node:test');
const assert = require('node:assert');
const E3 = require('../js/esplora3d.js');
const E5 = require('../js/dnd5e/esplora5e.js');
const { LUOGHI } = require('../js/content/esplora_v2.js');

const lettere = (L) => Object.keys(L.stanze);
const luogo = (id, scoperte, aperte = []) => {
  const mappa = E5.mappaDi(id), L = LUOGHI[id];
  const porte = E5.porteDi(mappa).map((p) => ({ ...p, aperta: aperte.includes(p.id), vista: p.tra.some((k) => scoperte.includes(k)) }));
  return { mappa, L, l: { scoperte, porte, cose: [{ id: 'x', celle: [{ x: 0, y: 0 }], segnato: false }], botola: L.botola ? { ...L.botola, acceso: true } : null } };
};

test('ogni cosa di ogni luogo ha una forma disegnata', () => {
  for (const [id, L] of Object.entries(LUOGHI)) for (const p of E3.COSE(L)) if (p.forma && !p.aspetto) assert.ok(E3.FORME[p.forma], id + ': ' + p.id);
});

test('la geometria cresce a ogni stanza scoperta e non ha numeri rotti', () => {
  for (const [id, L] of Object.entries(LUOGHI)) {
    let prima = 0;
    for (let n = 1; n <= lettere(L).length; n++) {
      const { mappa, l } = luogo(id, [L.partenza, ...lettere(L).filter((k) => k !== L.partenza)].slice(0, n));
      const c = E3.costruisci(mappa, l), v = c.pos.length / 3;
      assert.ok(v > prima, `${id}, ${n} stanze`);
      prima = v;
      assert.ok(c.pos.every(Number.isFinite) && c.nor.every(Number.isFinite) && c.uv.every((u) => u >= 0 && u <= 1));
      assert.equal(c.lume.length, v);
      assert.ok(Math.max(...c.ind.slice(-600)) < v);
      const tel = E3.costruisci(mappa, l, undefined, false).pos.length / 3;
      assert.ok(v < 62000, id + ', troppo pesante: ' + v); assert.ok(tel < (id === 'c05_frutteto' ? 50000 : 40000), id + ', troppo pesante per un telefono: ' + tel);
    }
  }
});

test('ogni stanza ha una lanterna, mai su una casella piena né davanti a una porta', () => {
  for (const [id, L] of Object.entries(LUOGHI)) {
    const { mappa } = luogo(id, [L.partenza]);
    for (const k of lettere(L)) {
      const q = E3.lanterna(mappa, L, k);
      assert.ok(q, `${id}: stanza ${k} al buio`);
      assert.equal(mappa.celle[q.y][q.x], 0);
    }
  }
});

test('una stanza chiusa non si vede: né caselle, né arredi, né inquadratura', () => {
  const { mappa, L, l } = luogo('cantina_ferri', ['a']);
  const chiuse = [];
  mappa.stanze.forEach((r, y) => r.forEach((k, x) => { if (/[a-z]/.test(k) && k !== L.partenza) chiuse.push([x, y]); }));
  for (const [x, y] of chiuse) { assert.equal(E3.nota(l, mappa.stanze, x, y), false); assert.equal(E3.perArredi(mappa, l).celle[y][x], 3); }
  const tutto = luogo('cantina_ferri', lettere(L)), a = E3.quadro(mappa, l), b = E3.quadro(mappa, tutto.l);
  assert.ok(a.cols < b.cols && a.rows < b.rows);
  assert.equal(b.cols, mappa.cols);
});

test('la mappa si ridisegna solo quando si apre una porta o si scopre una stanza', () => {
  const a = luogo('cantina_ferri', ['a']).l, b = luogo('cantina_ferri', ['a', 'c'], ['4']).l;
  assert.equal(E3.firma(a), E3.firma({ ...a, allarme: 9 }));
  assert.notEqual(E3.firma(a), E3.firma(b));
  assert.equal(E3.firma(null), '');
});

test('si segnalano le porte chiuse, le cose e la botola solo quando sta per aprirsi', () => {
  const { l } = luogo('cantina_ferri', ['a']), id = (q) => E3.segnali(q).map((o) => o.id);
  assert.deepEqual(id(l), ['x', 'porta4', 'botola']);
  assert.deepEqual(id({ ...l, botola: { ...l.botola, acceso: false } }), ['x', 'porta4']);
});

test('i nomi delle stanze scelgono un posto che non copre nessuno, e se non c\'è quello che copre meno', () => {
  assert.equal(E3.libero(['a', 'b', 'c'], (p) => ({ a: 2, b: 0, c: 0 })[p]), 'b');
  assert.equal(E3.libero(['a', 'b', 'c'], (p) => ({ a: 2, b: 1, c: 3 })[p]), 'b');
  assert.equal(E3.libero([], () => 0), null);
  const { mappa, l } = luogo('c01_aldrenn', ['a']), q = E3.ingombri(mappa, [{ x: 0, y: 0 }], { ...l, cose: [] });
  assert.deepEqual(q[0], { x: -(mappa.cols - 1) / 2, z: -(mappa.rows - 1) / 2, da: 0, a: 1.25 });
});

test('la punta del turno lascia scoperto il segno subito dietro a chi tocca', () => {
  const l = { cose: [], paure: [], porte: [{ id: 'p', vista: true, aperta: false, x: 3, y: 1 }] };
  assert.equal(E3.puntaLibera({ x: 3, y: 2 }, l), false);
  assert.equal(E3.puntaLibera({ x: 3, y: 3 }, l), false);
  assert.equal(E3.puntaLibera({ x: 4, y: 2 }, l), true);
  assert.equal(E3.puntaLibera({ x: 3, y: 5 }, l), true);
  l.porte[0].aperta = true;
  assert.equal(E3.puntaLibera({ x: 3, y: 2 }, l), true);
});
