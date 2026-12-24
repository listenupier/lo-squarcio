// Luce, Mano Magica e Rinascita servono davvero; Silenzio e Individuazione del Magico non si offrono a nessuno
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = require('../js/data.js');
const D5 = require('../js/dnd5e/data5e.js');
const MG = require('../js/dnd5e/magia5e.js');
const CB = require('../js/dnd5e/combat5e.js');
const DEMO = require('../js/scontro5e-demo.js');

function scena(inc) {
  const demo = DEMO.avvia({ strato: 4, seed: 5, giocatori: 2 }), s = demo.scontro, c = Object.values(s.creature).find((x) => x.lato === 'pg');
  s.idx = s.ordine.indexOf(c.id); s.turno = { movimento: 6, azione: true, bonus: true, attacchiRimasti: 0 };
  c.incantesimi = [inc]; c.slotMax = c.slot = { 1: 2, 2: 2, 3: 2 };
  const amico = Object.values(s.creature).find((x) => x.lato === 'pg' && x !== c);
  return { demo, s, c, amico, voce: () => MG.elenco(s, c)[0], lancia: (x) => CB.azione(s, { tipo: 'incantesimo', id: inc, ...x }, { rng: () => 0.5 }) };
}

test('nessuna classe può imparare una magia che non si lancia', () => {
  for (const k of Object.keys(D5.CLASSI)) {
    const ids = MG.imparabili(k, 20).map((x) => x.id).concat(MG.iniziali(k));
    assert.ok(!ids.includes('silenzio') && !ids.includes('individuazione_magico'), k);
  }
  for (const a of D5.ARCHETIPI) for (const i of a.incantesimi || []) assert.ok(MG.lanciabile(D5.INCANTESIMI[i]) || MG.REAZIONI.includes(i), i);
});

test('Luce allarga quello che si vede', () => {
  const { demo, s, c, lancia } = scena('luce'); for (const x of Object.values(s.creature)) if (x.lato === 'pg') x.scurovisione = 0;
  const chiare = () => [...DEMO.vista(demo).visibilita].filter((v) => v > 0).length, prima = chiare();
  assert.equal(lancia({ bersaglio: c.id }).ok, true); assert.ok(chiare() > prima);
});

test('Mano Magica usa un oggetto a 6 caselle, e senza oggetti non si spreca l\'azione', () => {
  const { s, c, voce, lancia } = scena('mano_magica');
  s.oggetti = [{ id: 'o1', tipo: 'cresta', celle: [{ x: c.x, y: c.y > 4 ? c.y - 4 : c.y + 4 }], zona: [], usato: false }];
  assert.equal(voce().ok, true); assert.equal(lancia({}).ok, true); assert.equal(s.oggetti[0].usato, true); assert.equal(s.turno.azione, false);
  s.turno.azione = true; assert.equal(voce().ok, false); assert.equal(lancia({}).errore, 'nessun_oggetto'); assert.equal(s.turno.azione, true);
});

test('Rinascita rialza solo chi è morto', () => {
  const { s, c, amico, voce, lancia } = scena('rinascita');
  amico.x = c.x; amico.y = c.y + 1; for (const m of Object.values(s.creature)) if (m.lato !== 'pg' && m.x === amico.x && m.y === amico.y) m.x = 0;
  assert.equal(voce().ok, false); assert.equal(lancia({ bersaglio: amico.id }).ok, false);
  amico.stato = 'morto'; amico.hp = 0;
  assert.equal(voce().ok, true); assert.equal(lancia({ bersaglio: amico.id }).ok, true);
  assert.equal(amico.stato, 'attivo'); assert.equal(amico.hp, 1); assert.equal(c.slot[3], 1);
});
