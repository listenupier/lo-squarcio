const test = require('node:test');
const assert = require('node:assert');
const V4 = require('../js/scontro-v4.js');

test('ordine di turno parte da chi agisce e salta i caduti', () => {
  const sc = { idx: 1, ordine: ['a', 'b', 'c', 'd'], creature: {
    a: { id: 'a', nome: 'Borin', lato: 'pg', stato: 'attivo' }, b: { id: 'b', nome: 'Harkul', lato: 'mostri', stato: 'attivo' },
    c: { id: 'c', nome: 'Sodd', lato: 'mostri', stato: 'morto' }, d: { id: 'd', nome: 'Lyra', lato: 'pg', stato: 'attivo' } } };
  assert.deepEqual(V4.ordine(sc), ['Harkul', 'Lyra', 'Borin']);
});

test('ultimo tiro: numero ed esito leggibili', () => {
  assert.equal(V4.ultimoTiro({ eventi: [{ tipo: 'colpo', tiro: { tot: 17 }, inflitti: 4, colpito: true }] }), '17 · −4 vita');
  assert.equal(V4.ultimoTiro({ eventi: [{ tipo: 'mancato', tiro: 9 }] }), '9 · mancato');
  assert.equal(V4.ultimoTiro({ eventi: [] }), '');
});

test('il nemico mostrato è quello scelto, poi quello a portata', () => {
  const v = { pedine: [{ id: 'm1', tipo: 'mostro', nome: 'Harkul', x: 1, y: 1, hp: 9, hpMax: 13 }, { id: 'm2', tipo: 'mostro', nome: 'Sodd', x: 4, y: 4, hp: 2, hpMax: 12 }],
    selezione: null, celleAttacco: [{ x: 1, y: 1 }] };
  const sc = { creature: { m1: { ca: 12 }, m2: { ca: 11 } } };
  assert.equal(V4.nemicoInVista(v, sc).nome, 'Harkul');
  assert.equal(V4.nemicoInVista(v, sc).ca, 12);
  assert.equal(V4.nemicoInVista({ ...v, celleAttacco: [] }, sc).nome, 'Sodd');
});

test('la vista ha mappa, gruppo e Fine turno nel turno del giocatore', () => {
  const v = { round: 1, tuoTurno: true, risorse: { movimento: 6, azione: true }, pedine: [], celleAttacco: [], log: ['a'], eventi: [] };
  const h = V4.vista(v, { titolo: 'Tocca a Borin', div: { prioritarie: [], manovre: [] }, pan: null, sc: null });
  for (const k of ['id="board3d-s5e"', 'id="fascia5e-slot"', 'data-u="s5e:fine"', 'Passi 6', 'board3d-wrap']) assert.ok(h.includes(k), k);
});

test('finché rotola l\'ultimo dado non si legge già se si è vinto o perso', () => {
  const v = { round: 2, tuoTurno: false, esito: 'vittoria', risorse: {}, pedine: [], celleAttacco: [], log: [], eventi: [] };
  const ctx = { div: { prioritarie: [], manovre: [] }, pan: null, sc: null };
  assert.doesNotMatch(V4.vista(v, { ...ctx, titolo: 'Ultimo colpo', ultimo: true }), /Scontro vinto/);
  assert.match(V4.vista(v, { ...ctx, titolo: 'Vittoria' }), /Scontro vinto/);
});
