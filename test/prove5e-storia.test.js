/* Prove della storia con PG 5e: caratteristica + competenza dell'abilità giusta, non il vecchio calcolo razza+gilda. */
const test = require('node:test');
const assert = require('node:assert/strict');

const prepara = (scelta, pgs, dado) => {
  globalThis.SQ_DATA = require('../js/data.js');
  const SQ = require('../js/rules.js'), C = require('../js/campagna.js'), R5 = require('../js/dnd5e/rules5e.js');
  C.carica({
    SQ_STORIA1: {
      capitoli: [{ id: 'c01', strato: 0, titolo: 'Prova', apertura: 's1', stanze: 0, chiave: [] }],
      scene: [{ id: 's1', titolo: 'Scena', testo: 'Una stanza buia.', scelte: [scelta] }]
    }
  });
  SQ.rng = () => (dado - 1) / 20 + 0.001; // ogni d20 esce «dado»
  const S = C.nuova('Prova');
  pgs.forEach((o, i) => {
    const p = R5.creaPg({ id: 'p' + i, nome: o.nome, razza: 'umano', classe: o.classe || 'guerriero', stats: o.stats, competenze: o.competenze || [] });
    Object.assign(p, { v5e: true, owner: 'd' + i, genere: 'm', gilda: 'cavatore', lumite: 0, zaino: [] });
    C.applica(S, { type: 'unisci', pg: p }, { dev: 'd' + i });
  });
  SQ.attivi(S).forEach((p) => C.applica(S, { type: 'pronto', pid: p.id }, { dev: p.owner }));
  assert.equal(S.c.scena, 's1');
  SQ.attivi(S).forEach((p) => C.applica(S, { type: 'voto', pid: p.id, v: 0 }, { dev: p.owner }));
  return { S, SQ };
};
const st = (o) => ({ FOR: 10, DES: 10, COS: 10, INT: 10, SAG: 10, CAR: 10, ...o });

test('prova «Mente» di osservazione usa SAG + competenza in Percezione', () => {
  const { S } = prepara({ t: 'Osservate le ombre', prova: { stat: 'MEN', cd: 15 }, ok: { testo: 'sì' }, ko: { testo: 'no' } },
    [{ nome: 'Bran', stats: st({ INT: 8, SAG: 16 }), competenze: ['percezione'] }], 10);
  const p = S.c.esito.prova;
  assert.equal(p.d, 10);
  assert.equal(p.tot, 10 + 3 + 2); // SAG +3, competenza +2
  assert.equal(p.abilita, 'percezione');
  assert.equal(S.c.esito.ok, true);
});

test('prova «Mente» per convincere usa CAR (Persuasione)', () => {
  const { S } = prepara({ t: 'Convincete la guardia', prova: { stat: 'MEN', cd: 12 }, ok: { testo: 'sì' }, ko: { testo: 'no' } },
    [{ nome: 'Lira', stats: st({ CAR: 6, SAG: 18 }) }], 12);
  assert.equal(S.c.esito.prova.abilita, 'persuasione');
  assert.equal(S.c.esito.prova.tot, 12 - 2);
  assert.equal(S.c.esito.ok, false);
});

test('tenta la prova chi nel gruppo ha il bonus più alto per quell\'abilità', () => {
  const { S } = prepara({ t: 'Arrampicatevi sulla parete', prova: { stat: 'FOR', cd: 14 }, ok: { testo: 'sì' }, ko: { testo: 'no' } },
    [{ nome: 'Debole', stats: st({ FOR: 8 }) }, { nome: 'Forte', stats: st({ FOR: 16 }), competenze: ['atletica'] }], 9);
  assert.equal(S.c.esito.chi, 'Forte');
  assert.equal(S.c.esito.prova.tot, 9 + 3 + 2);
  assert.equal(S.c.esito.ok, true);
});

test('20 naturale riesce sempre, 1 naturale fallisce sempre', () => {
  const a = prepara({ t: 'Saltate il crepaccio', prova: { stat: 'AGI', cd: 30 }, ok: { testo: 'sì' }, ko: { testo: 'no' } },
    [{ nome: 'A', stats: st({ DES: 8 }) }], 20);
  assert.equal(a.S.c.esito.ok, true);
  const b = prepara({ t: 'Saltate il crepaccio', prova: { stat: 'AGI', cd: 2 }, ok: { testo: 'sì' }, ko: { testo: 'no' } },
    [{ nome: 'B', stats: st({ DES: 20 }) }], 1);
  assert.equal(b.S.c.esito.ok, false);
});
