/* Campagna v2: la mente dei PG 5e è la Sanità (niente Eco a schermo); sotto metà compare uno Stigma, sotto 20 una follia indefinita. */
const test = require('node:test');
const assert = require('node:assert/strict');

globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js');
const R5 = require('../js/dnd5e/rules5e.js');

let seed = 11;
SQ.rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

function pg5(S) {
  const p = R5.creaDaArchetipo('muro', { id: 'p0', owner: 'd0', nome: 'Bran' });
  Object.assign(p, { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 20, zaino: [] });
  assert.equal(SQ.applica(S, { type: 'unisci', pg: p }, { dev: 'd0' }), null);
  return S.pgs.p0;
}

test('sotto metà Sanità compare uno Stigma, una volta sola, con nome dalla lista', () => {
  const S = SQ.nuovaCampagna('T'), p = pg5(S);
  p.san = p.sanMax; p.stigmi = [];
  const perMeta = Math.ceil((p.sanMax / 2 + 1) / 3);
  SQ._.eco(S, p, perMeta);
  assert.ok(p.san < p.sanMax / 2);
  assert.equal(p.stigmi.length, 1);
  assert.ok(SQ.STIGMI.some((s) => s.id === p.stigmi[0]));
  SQ._.eco(S, p, 1);
  assert.equal(p.stigmi.length, 1);
  assert.ok(S.log.some((l) => /Stigma/.test(l.txt)));
});

test('sotto 20 di Sanità arriva una follia indefinita, una volta sola', () => {
  const S = SQ.nuovaCampagna('T'), p = pg5(S);
  p.san = 22; p.follieIndefinite = [];
  SQ._.eco(S, p, 1); // -3 → 19
  assert.equal(p.san, 19);
  assert.equal(p.follieIndefinite.length, 1);
  SQ._.eco(S, p, 1);
  assert.equal(p.follieIndefinite.length, 1);
});

test('il riepilogo degli effetti parla di Sanità, non di Eco, per i PG 5e', () => {
  const S = SQ.nuovaCampagna('T'), p = pg5(S);
  assert.equal(SQ.testoMente(p, 2), '−6 Sanità');
  assert.equal(SQ.testoMente(p, -1), '+3 Sanità');
  assert.equal(SQ.testoMente({ eco: 0 }, 2), '+2 Eco');
});

test('nella v2 il sangue dei Selvani (c11) toglie lo Stigma', () => {
  const CV = require('../js/content/campagna_v2.js');
  const V = { capitoli: [], scene: [{ id: 'c11_cura', scelte: [{ t: 'Accettate il sangue', ok: { segno: 'c11_sangue_preso', eco: -1 } }] }] };
  const out = CV.adatta(V, null);
  assert.equal(out.scene[0].scelte[0].ok.togliStigma, true);
});
