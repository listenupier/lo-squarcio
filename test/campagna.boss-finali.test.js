'use strict';
/* I boss finali devono poter essere battuti: prima della scala per numero di giocatori ogni gruppo si fermava al capitolo 23. */
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js');
const NV = require('../js/dnd5e/nemici-v2.js');
const R5 = require('../js/dnd5e/rules5e.js');
const L5 = require('../js/scontro5e-live.js');

const pgs = (n) => ['muro', 'corda', 'ombra', 'scintilla', 'segnato'].slice(0, n).map((a, i) => {
  const p = R5.creaDaArchetipo(a, { id: 'p' + i, owner: 'd' + i, nome: 'P' + i, livello: 11 });
  p.v5e = true; p.stato = 'ok'; p.gilda = 'cavatore'; p.zaino = [];
  return p;
});
const stato = (n) => { const l = pgs(n); return { strato: 11, membri: l.map((p) => p.id), pgs: Object.fromEntries(l.map((p) => [p.id, p])), log: [] }; };

test('il boss finale segue il numero di giocatori: più siete, più vita e azioni leggendarie', () => {
  for (const id of ['tsathoggua', 'nyarlathotep']) {
    let prima = 0;
    for (let n = 1; n <= 5; n++) {
      const b = NV.perGiocatori(NV.scheda(id), n);
      assert.ok(b.hp > prima); prima = b.hp;
      assert.equal(b.hp, b.maxHp);
      assert.deepEqual(b.resistenze, []);
    }
  }
  assert.equal(NV.scheda('tsathoggua').hp, 235, 'la scheda originale non cambia');
  const g = NV.scheda('gruvar');
  assert.equal(NV.perGiocatori(g, 1), g, 'gli altri nemici restano uguali');
});

test('nello scontro vero il boss finale è solo e scalato', () => {
  for (const n of [1, 2, 5]) {
    const S = stato(n);
    const st = L5.avvia(S, [['nyarlathotep']], 'evento', { seed: 5 });
    const m = Object.values(st.scontro.creature).filter((c) => c.lato !== 'pg');
    assert.equal(m.length, 1);
    assert.equal(m[0].hpMax, Math.round(NV.perGiocatori(NV.scheda('nyarlathotep'), n).hp * L5.tempra(11, n, true, S.membri.map((id) => S.pgs[id].classe)).vita));
  }
});

test('dopo una disfatta nessuno riparte con la mente a pezzi', () => {
  const S = stato(2);
  S.pgs.p0.stato = 'recuperato'; S.pgs.p0.san = 5;
  S.pgs.p1.san = 0;
  SQ._sconfitta(S);
  for (const p of Object.values(S.pgs)) assert.ok(p.san >= p.sanMax * 0.7, p.nome + ' ' + p.san);
});
