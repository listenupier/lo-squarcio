// Magie che prima non facevano niente: Luce, Mano Magica, Rinascita, Silenzio e Individuazione del Magico
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = require('../js/data.js');
const D5 = require('../js/dnd5e/data5e.js');
const MG = require('../js/dnd5e/magia5e.js');
const CB = require('../js/dnd5e/combat5e.js');
const DEMO = require('../js/scontro5e-demo.js');
const CO = require('../js/dnd5e/condizioni5e.js');
const ST = require('../js/dnd5e/stanza5e.js');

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
    for (const i of ids) assert.ok(MG.lanciabile(D5.INCANTESIMI[i]) || MG.REAZIONI.includes(i) || MG.SEMPRE.includes(i), k + ' ' + i);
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

test('Silenzio spegne il colpo che un capo prepara, e finché tiene non ne prepara altri', () => {
  const { s, c, voce, lancia } = scena('silenzio'), m = Object.values(s.creature).find((x) => x.lato !== 'pg');
  for (const x of Object.values(s.creature)) if (x !== m && x.lato !== 'pg') delete s.creature[x.id];
  s.ordine = s.ordine.filter((id) => s.creature[id]); s.idx = s.ordine.indexOf(c.id); s.mappa.muri = []; Object.assign(m, { x: c.x + 1, y: c.y, ruolo: 'minion', ricarica: null });
  assert.equal(voce().ok, false, 'contro chi non prepara colpi non si spreca'); assert.equal(lancia({ bersaglio: m.id }).ok, false); assert.equal(c.slot[2], 2);
  Object.assign(m, { ruolo: 'capo', annuncio: { tipo: 'zona', nome: 'un colpo pesante', celle: [{ x: c.x, y: c.y }] } });
  assert.equal(voce().ok, true); assert.equal(lancia({ bersaglio: m.id }).ok, true);
  assert.equal(m.annuncio, null); assert.ok(CO.ha(m, 'silenziato')); assert.equal(c.concentrazione && c.concentrazione.spell || c.concentrazione && c.concentrazione.id, 'silenzio');
  const H = { emetti() {}, ok: () => ({ ok: true }), ko: (e) => ({ ok: false, errore: e }) };
  assert.equal(ST.annuncia(s, m, [], H).ok, false);
  CO.togli(m, 'silenziato'); assert.equal(ST.annuncia(s, m, [], H).ok, true);
});

test('Individuazione del Magico non si lancia: chi la sa sente la magia nelle prove, e vale una volta sola', () => {
  const C = require('../js/campagna.js'), p = { stats: { INT: 14, SAG: 10 }, livello: 1, competenze: [], incantesimi: [] };
  const b = (q, ab) => C._bonusProva(q, ab);
  const q = { ...p, incantesimi: ['individuazione_magico'] };
  assert.equal(b(q, 'arcano') - b(p, 'arcano'), 2); assert.equal(b(q, 'indagare') - b(p, 'indagare'), 2); assert.equal(b(q, 'atletica') - b(p, 'atletica'), 0);
  assert.ok(MG.imparabili('mago', 1).some((x) => x.id === 'individuazione_magico')); assert.equal(MG.lanciabile(D5.INCANTESIMI.individuazione_magico), false);
});
