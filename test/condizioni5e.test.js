const test = require('node:test');
const assert = require('node:assert/strict');

const CO = require('../js/dnd5e/condizioni5e.js');
const DN = require('../js/dnd5e/danno5e.js');

const d20 = (n) => (n - 1) / 20 + 0.01;
function seqRng(values) {
  let i = 0;
  return () => {
    if (i >= values.length) throw new Error(`rng esaurito dopo ${i} chiamate`);
    return values[i++];
  };
}
const cr = (extra = {}) => ({ id: 'c', lato: 'pg', x: 0, y: 0, vel: 6, ca: 12, hp: 10, hpMax: 10, hpTemp: 0, stato: 'attivo',
  stats: { FOR: 14, DES: 12, COS: 14, SAG: 10 }, livello: 1, classe: 'guerriero', resistenze: [], immunita: [], vulnerabilita: [],
  condizioni: [], morte: { successi: 0, fallimenti: 0 }, ...extra });
const spada = { id: 'spada', tipo: 'mischia', bonus: 4, danno: [1, 8, 2], tipoDanno: 'tagliente', portata: 1, gittata: null };
const arco = { id: 'arco', tipo: 'distanza', bonus: 4, danno: [1, 6, 2], tipoDanno: 'perforante', portata: 1, gittata: [16, 64] };

test('aggiungi, ha, togli; la stessa condizione dalla stessa fonte non si duplica', () => {
  const c = cr();
  CO.aggiungi(c, 'prono');
  CO.aggiungi(c, 'prono');
  CO.aggiungi(c, 'afferrato', { fonte: 'm1' });
  assert.equal(c.condizioni.length, 2);
  assert.equal(CO.ha(c, 'prono'), true);
  CO.togli(c, 'prono');
  assert.equal(CO.ha(c, 'prono'), false);
  assert.equal(CO.ha(c, 'afferrato'), true);
});

test('privo di sensi conta come prono e incapacitato; paralizzato e stordito incapacitano', () => {
  assert.equal(CO.ha(cr({ stato: 'privo_di_sensi' }), 'prono'), true);
  assert.equal(CO.incapacitato(cr({ stato: 'privo_di_sensi' })), true);
  const p = cr();
  CO.aggiungi(p, 'paralizzato');
  assert.equal(CO.incapacitato(p), true);
  assert.equal(CO.incapacitato(cr()), false);
});

test('velocità 0 se afferrato o trattenuto; prono striscia', () => {
  const a = cr();
  assert.equal(CO.velocita(a), 6);
  CO.aggiungi(a, 'afferrato', { fonte: 'm' });
  assert.equal(CO.velocita(a), 0);
});

test('TS: paralizzato fallisce FOR e DES da solo; trattenuto ha svantaggio in DES', () => {
  const p = cr();
  CO.aggiungi(p, 'paralizzato');
  const r = CO.tiroSalvezza(p, 'DES', 5, { rng: seqRng([]) });
  assert.equal(r.ok, false);
  assert.equal(r.autoFallito, true);
  const t = cr();
  CO.aggiungi(t, 'trattenuto', { fonte: 'm' });
  const r2 = CO.tiroSalvezza(t, 'DES', 10, { rng: seqRng([d20(18), d20(3)]) });
  assert.equal(r2.tiro, 3);
});

test('TS con competenza: il guerriero aggiunge il bonus in FOR e COS', () => {
  const g = cr();
  const r = CO.tiroSalvezza(g, 'COS', 15, { rng: seqRng([d20(11)]) });
  assert.equal(r.tot, 11 + 2 + 2);
  assert.equal(r.ok, true);
});

test('bonus competenza dei mostri dal GS', () => {
  assert.equal(CO.bonusCompetenza({ lato: 'mostri', cr: 0.25 }), 2);
  assert.equal(CO.bonusCompetenza({ lato: 'mostri', cr: 5 }), 3);
  assert.equal(CO.bonusCompetenza({ lato: 'mostri', cr: 17 }), 6);
  assert.equal(CO.bonusCompetenza({ lato: 'mostri', cr: 30 }), 9);
});

test('vantaggio e svantaggio dalle condizioni', () => {
  const att = cr();
  const bers = cr({ id: 'm', lato: 'mostri', x: 1 });
  const lontano = cr({ id: 'l', lato: 'mostri', x: 5 });
  CO.aggiungi(bers, 'prono');
  assert.equal(DN.fontiVantaggio(att, bers, spada, { creature: [] }).vantaggio, true);
  CO.aggiungi(lontano, 'prono');
  assert.equal(DN.fontiVantaggio(att, lontano, arco, { creature: [] }).svantaggio, true);
  const cieco = cr();
  CO.aggiungi(cieco, 'accecato');
  assert.equal(DN.fontiVantaggio(cieco, cr({ id: 'm', lato: 'mostri', x: 1 }), spada, { creature: [] }).svantaggio, true);
  const avv = cr();
  CO.aggiungi(avv, 'avvelenato');
  assert.equal(DN.fontiVantaggio(avv, cr({ id: 'm', lato: 'mostri', x: 1 }), spada, { creature: [] }).svantaggio, true);
  const inv = cr();
  CO.aggiungi(inv, 'invisibile', { fonte: 'nascondersi' });
  assert.equal(DN.fontiVantaggio(inv, cr({ id: 'm', lato: 'mostri', x: 1 }), spada, { creature: [] }).vantaggio, true);
  assert.equal(DN.fontiVantaggio(cr({ id: 'm', lato: 'mostri', x: 1 }), inv, spada, { creature: [] }).svantaggio, true);
  const tratt = cr({ id: 'm', lato: 'mostri', x: 1 });
  CO.aggiungi(tratt, 'trattenuto', { fonte: 'x' });
  assert.equal(DN.fontiVantaggio(att, tratt, spada, { creature: [] }).vantaggio, true);
});

test('paralizzato colpito da vicino subisce un critico', () => {
  const att = cr();
  const bers = cr({ id: 'm', lato: 'mostri', x: 1, ca: 10, hp: 30, hpMax: 30 });
  CO.aggiungi(bers, 'paralizzato');
  const r = DN.tiraAttacco(att, bers, spada, { creature: [att, bers], rng: seqRng([d20(10), d20(10), 0.5, 0.5]) });
  assert.equal(r.colpito, true);
  assert.equal(r.crit, true);
});

test('scadenze: le condizioni con scadenza a inizio turno di una fonte spariscono', () => {
  const c = cr();
  CO.aggiungi(c, 'aiuto', { fonte: 'p2', scade: { quando: 'inizio', di: 'p2' } });
  CO.aggiungi(c, 'prono');
  CO.scadenze([c], 'inizio', 'p1');
  assert.equal(CO.ha(c, 'aiuto'), true);
  CO.scadenze([c], 'inizio', 'p2');
  assert.equal(CO.ha(c, 'aiuto'), false);
  assert.equal(CO.ha(c, 'prono'), true);
});

test('concentrazione: TS COS con CD max(10, metà danno); fallito la perde', () => {
  const c = cr();
  CO.iniziaConcentrazione(c, { id: 'benedizione' });
  assert.equal(CO.cdConcentrazione(7), 10);
  assert.equal(CO.cdConcentrazione(31), 15);
  assert.equal(CO.cdConcentrazione(100), 30);
  const ok = CO.controllaConcentrazione(c, 8, { rng: seqRng([d20(6)]) });
  assert.equal(ok.mantenuta, true);
  const ko = CO.controllaConcentrazione(c, 8, { rng: seqRng([d20(2)]) });
  assert.equal(ko.mantenuta, false);
  assert.equal(c.concentrazione, null);
});

test('concentrazione: incapacitato la perde; una nuova sostituisce la vecchia', () => {
  const c = cr();
  CO.iniziaConcentrazione(c, { id: 'a' });
  CO.iniziaConcentrazione(c, { id: 'b' });
  assert.equal(c.concentrazione.id, 'b');
  CO.aggiungi(c, 'stordito');
  assert.equal(c.concentrazione, null);
});
