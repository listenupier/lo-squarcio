const test = require('node:test');
const assert = require('node:assert/strict');

const S = require('../js/ai-schema.js');

const rawAzione = (o = {}) => ({
  narrazione: 'La corda si tende. Il peso scende di un palmo e poi si ferma.',
  richiesta_tiro: { chi: 'kael', tipo: 'abilita', stat: 'SAG', abilita: 'percezione', cd: 13 },
  effetti: { eco: 1, hp: -2, lumite: -5, condizione: null },
  mostro: null,
  scelte_rapide: ['Sonda la corda', 'Taglia la fune', 'Scendi in cordata'],
  ...o
});

const rawDialogo = (o = {}) => ({
  battuta: '«Uno, due, tre. Ok. Scendo io per prima.»',
  emozione: 'paura',
  intonazione: 'tesa',
  conseguenze: {
    relazioni: [{ pngId: 'nessa', delta: 1 }],
    segni: ['nessa_con_voi'],
    oggetti: [{ id: 'corda', azione: 'prendi' }],
    stati: []
  },
  ...o
});

test('validaAzione normalizza e clampa effetti, tiro e scelte', () => {
  const r = S.validaAzione(rawAzione());
  assert.equal(r.ok, true);
  assert.equal(r.dati.effetti.eco, 1);
  assert.equal(r.dati.effetti.hp, -2);
  assert.equal(r.dati.richiesta_tiro.cd, 13);
  assert.equal(r.dati.richiesta_tiro.stat, 'SAG');
  assert.equal(r.dati.scelte_rapide.length, 3);
});

test('validaAzione clampa numeri fuori scala e taglia i testi lunghi', () => {
  const r = S.validaAzione(rawAzione({
    narrazione: 'A'.repeat(900),
    effetti: { eco: 99, hp: -50, lumite: 120, condizione: null },
    richiesta_tiro: { chi: 'kael', tipo: 'ts', stat: 'COS', cd: 40 }
  }));
  assert.equal(r.ok, true);
  assert.ok(r.dati.narrazione.length <= 600);
  assert.equal(r.dati.effetti.eco, 3);
  assert.equal(r.dati.effetti.hp, -12);
  assert.equal(r.dati.effetti.lumite, 30);
  assert.equal(r.dati.richiesta_tiro.cd, 22);
});

test('validaAzione rifiuta JSON rotto, narrazione vuota e scelte insufficienti', () => {
  assert.equal(S.validaAzione('{rotta').ok, false);
  assert.equal(S.validaAzione(null).ok, false);
  assert.equal(S.validaAzione(rawAzione({ narrazione: '   ' })).ok, false);
  // le scelte rapide sono facoltative: una risposta senza scelte resta valida
  assert.equal(S.validaAzione(rawAzione({ scelte_rapide: [] })).ok, true);
  assert.equal(S.validaAzione(rawAzione({ scelte_rapide: ['Una sola'] })).ok, true);
});

test('validaAzione normalizza una statistica sconosciuta a SAG', () => {
  const r = S.validaAzione(rawAzione({ richiesta_tiro: { chi: 'kael', tipo: 'abilita', stat: 'xyz', cd: 12 } }));
  assert.equal(r.dati.richiesta_tiro.stat, 'SAG');
});

test('validaDialogo legge battuta e conseguenze ammesse', () => {
  const r = S.validaDialogo(rawDialogo());
  assert.equal(r.ok, true);
  assert.ok(r.dati.battuta.includes('Scendo io'));
  assert.deepEqual(r.dati.conseguenze.relazioni, [{ pngId: 'nessa', delta: 1 }]);
  assert.deepEqual(r.dati.conseguenze.segni, ['nessa_con_voi']);
  assert.deepEqual(r.dati.conseguenze.oggetti, [{ id: 'corda', azione: 'prendi' }]);
});

test('validaDialogo rifiuta battuta vuota e delta fuori scala', () => {
  assert.equal(S.validaDialogo(rawDialogo({ battuta: '' })).ok, false);
  const r = S.validaDialogo(rawDialogo({
    conseguenze: { relazioni: [{ pngId: 'nessa', delta: 7 }], segni: [], oggetti: [], stati: [] }
  }));
  assert.equal(r.dati.conseguenze.relazioni[0].delta, 1);
});

test('validaNarrativa accetta testo e titolo opzionale', () => {
  const r = S.validaNarrativa({ titolo: 'Il pozzo', testo: 'Ililità scende dalla corda.' });
  assert.equal(r.ok, true);
  assert.equal(r.dati.titolo, 'Il pozzo');
  assert.equal(S.validaNarrativa({ testo: '' }).ok, false);
});

test('validaControCanone scarta id sconosciuti e mostri di altro strato', () => {
  const canone = {
    png: { nessa: true },
    oggetti: { corda: true },
    mostri: { topo_sentina: { s: 0 } },
    segni: { nessa_con_voi: true }
  };
  const d = S.validaDialogo(rawDialogo({
    conseguenze: {
      relazioni: [{ pngId: 'nessa', delta: 1 }, { pngId: 'inesistente', delta: 1 }],
      segni: ['nessa_con_voi', 'segno_ignoto'],
      oggetti: [{ id: 'corda', azione: 'prendi' }, { id: 'artefatto', azione: 'prendi' }],
      stati: []
    }
  })).dati;
  const sub = S.validaControCanone(d, canone, { strato: 0 });
  assert.equal(sub.dati.conseguenze.relazioni.length, 1);
  assert.deepEqual(sub.dati.conseguenze.segni, ['nessa_con_voi']);
  assert.equal(sub.dati.conseguenze.oggetti.length, 1);
  assert.equal(sub.scartati.length, 3);
});

test('validaControCanone scarta un mostro che non appartiene allo strato', () => {
  const canone = { png: {}, oggetti: {}, mostri: { topo_sentina: { s: 0 } }, segni: {} };
  const d = S.validaAzione(rawAzione({ mostro: 'topo_sentina' })).dati;
  const sub = S.validaControCanone(d, canone, { strato: 3 });
  assert.equal(sub.dati.mostro, null);
  assert.ok(sub.scartati[0].includes('altro strato'));
});

test('validaAzione: JSON dentro ```json``` e esiti del tiro', () => {
  const raw = '```json\n' + JSON.stringify({ narrazione: 'Ci provate.', richiesta_tiro: { abilita: 'Atletica', stat: 'FOR', cd: 13 }, esiti: { ok: 'Cede.', ko: 'Niente.' } }) + '\n```';
  const r = S.validaAzione(raw);
  assert.equal(r.ok, true);
  assert.deepEqual(r.dati.esiti, { ok: 'Cede.', ko: 'Niente.' });
  // senza tiro gli esiti non servono
  assert.equal(S.validaAzione(JSON.stringify({ narrazione: 'x', esiti: { ok: 'a', ko: 'b' } })).dati.esiti, null);
});
