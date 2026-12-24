// La Sanità degli altri non arriva sui telefoni, ma chi prende il tavolo ritrova tutto
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js');
const SG = require('../js/segreti.js');
const L5 = require('../js/scontro5e-live.js');
const { comuni } = require('../js/dnd5e/nemici-v2.js');
const R5 = require('../js/dnd5e/rules5e.js');

function tavolo() {
  const S = SQ.nuovaCampagna('Prova');
  for (const i of [0, 1, 2]) {
    const p = Object.assign(R5.creaPg({ id: 'p' + i, owner: 'd' + i, nome: 'Èroe ' + i, razza: 'umano', classe: 'mago', livello: 1, stats: { FOR: 10, DES: 12, COS: 12, INT: 14, SAG: 12, CAR: 10 }, armi: ['pugnale'], incantesimi: [] }), { v5e: true, genere: 'f', gilda: 'cavatore', lumite: 5, zaino: [] });
    assert.equal(SQ.applica(S, { type: 'unisci', pg: p }, { dev: 'd' + i }), null);
    S.pgs['p' + i].san = 20 + i;
  }
  return S;
}

test('ognuno riceve solo la sua Sanità, e lo stato vero non cambia', () => {
  const S = tavolo(); L5.avvia(S, [[comuni(0)[0].id]], 'evento', { seed: 3 });
  const prima = JSON.stringify(S), C = SG.perTelefono(S, 'd1');
  assert.equal(JSON.stringify(S), prima);
  assert.equal(C.pgs.p1.san, 21); assert.equal(C.pgs.p0.san, undefined); assert.equal(C.pgs.p0.eco, undefined);
  assert.equal(C.combat5e.scontro.creature.p0.san, undefined); assert.ok(Number.isFinite(C.combat5e.scontro.creature.p1.san));
  assert.ok(!/"san":2[02]/.test(JSON.stringify(C)));
  assert.doesNotThrow(() => L5.vista(C, 'd1'));
});

test('chi prende il tavolo riapre tutto, anche in mezzo a uno scontro', () => {
  const S = tavolo(); L5.avvia(S, [[comuni(0)[0].id]], 'evento', { seed: 3 });
  const vero = JSON.parse(JSON.stringify(S));
  assert.deepEqual(SG.riapri(JSON.parse(JSON.stringify(SG.perTelefono(S, 'd2')))), vero);
});

test('nell\'epilogo tutti vedono lo stesso finale', () => {
  const S = tavolo(); S.c = { fase: 'epilogo', segni: {} };
  assert.equal(SG.perTelefono(S, 'd1').pgs.p0.san, 20);
});

test('una busta rovinata non ferma la partita', () => {
  const C = SG.perTelefono(tavolo(), 'd0'); C.sigillo = '%%%';
  assert.doesNotThrow(() => SG.riapri(C)); assert.equal(C.sigillo, undefined);
});
