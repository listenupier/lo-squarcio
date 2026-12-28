'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const GU = require('../js/dnd5e/guardia5e.js');
const CB = require('../js/dnd5e/combat5e.js');
const D = require('../js/scontro5e-demo.js');
const L5 = require('../js/scontro5e-live.js');
const R5 = require('../js/dnd5e/rules5e.js');
const RV = require('../js/content/ritmo_v2.js');

function campo(n = 2, conMostro = true) {
  const S = { strato: 0, membri: [], pgs: {}, log: [] };
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(['muro', 'ombra', 'corda'][i], { id: 'p' + i, livello: 3 }); Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i }); S.membri.push(p.id); S.pgs[p.id] = p; }
  L5.avvia(S, [['sodd']], 'evento', { seed: 5, variante: RV.OBIETTIVI.c02 });
  const s = S.combat5e.scontro, pg = Object.values(s.creature).filter((c) => c.lato === 'pg');
  let m = null;
  if (conMostro) {
    m = { ...JSON.parse(JSON.stringify(pg[0])), id: 'm1', nome: 'Sodd', lato: 'nemici', guardia: undefined, hp: 60, hpMax: 60, ca: 10, taglia: 'media', condizioni: [], tratto: null, attacchi: [{ id: 'morso', nome: 'Morso', tipo: 'mischia', portata: 1, bonus: 5, danni: '1d8+3', tipoDanno: 'perforante' }] };
    s.creature.m1 = m; s.ordine.push('m1');
    Object.assign(pg[0], { x: 1, y: 7 }); Object.assign(m, { x: 2, y: 7 }); if (pg[1]) Object.assign(pg[1], { x: 1, y: 8 });
    s.idx = s.ordine.indexOf(pg[0].id);
    s.turno = { id: pg[0].id, movimento: 6, movimentoTot: 6, azione: true, bonus: true, attacchiRimasti: 0, gesto: true };
  }
  return { s, pg, m };
}
const H = (reg) => ({ emetti: (s, ev, e) => ev.push(e), infliggi: (s, a, b, q) => reg.push([b.id, q]), ok: (eventi) => ({ ok: true, eventi }), ko: (errore) => ({ ok: false, errore, eventi: [] }) });

test('la guardia si sceglie gratis, resta, e si vede solo quando c\'è un nemico', () => {
  assert.deepEqual(GU.guardie(campo(2, false).s, campo(2, false).pg[0]), []);
  const { s, pg } = campo();
  assert.ok(CB.azione(s, { tipo: 'guardia', id: 'contrattacca' }).ok);
  assert.equal(pg[0].guardia, 'contrattacca');
  assert.ok(s.turno.azione && s.turno.gesto);
  assert.ok(D.vista({ scontro: s, log: [], eventi: [] }).azioni.find((a) => /^gua:/.test(a.k)).n === GU.GUARDIE.contrattacca.n);
  assert.equal(GU.guardie(campo(1).s, campo(1).pg[0]).some((g) => g.id === 'copri'), false);
});

test('chi schiva dimezza se resiste, una volta sola a giro; il critico non si schiva', () => {
  const { s, pg, m } = campo(1), ev = [];
  const r = { crit: false, tipoDanno: 'perforante' };
  assert.equal(GU.para(s, m, pg[0], m.attacchi[0], { ...r, crit: true }, 10, ev, () => 0.99, H([])), 10);
  assert.equal(GU.para(s, m, pg[0], m.attacchi[0], r, 10, ev, () => 0.99, H([])), 5);
  assert.equal(GU.para(s, m, pg[0], m.attacchi[0], r, 10, ev, () => 0.99, H([])), 10);
});

test('chi fa da scudo prende metà del colpo del compagno accanto', () => {
  const { s, pg, m } = campo(), reg = [];
  pg[1].guardia = 'copri';
  assert.equal(GU.para(s, m, pg[0], m.attacchi[0], { crit: false, tipoDanno: 'perforante' }, 9, [], () => 0, H(reg)), 5);
  assert.deepEqual(reg, [[pg[1].id, 4]]);
  assert.equal(pg[1].reazione, false);
});

test('chi risponde colpisce il mostro che lo ha mancato', () => {
  const { s, pg, m } = campo(1), colpi = [];
  pg[0].guardia = 'contrattacca';
  GU.risponde(s, m, pg[0], [], Math.random, (...a) => colpi.push(a));
  GU.risponde(s, m, pg[0], [], Math.random, (...a) => colpi.push(a));
  assert.equal(colpi.length, 1);
  assert.equal(colpi[0][1], pg[0]);
});

test('un colpo pieno dà tre scelte, e una sola per turno', () => {
  const { s, pg, m } = campo(1);
  s.turno.pieno = 'm1';
  s.esplora.fuochi = [{ x: 3, y: 7, eta: 0 }];
  const e = GU.effetti(s, pg[0]).map((x) => x.id);
  assert.ok(e.includes('atterra') && e.includes('sbilancia'));
  assert.ok(CB.azione(s, { tipo: 'pieno', id: 'atterra' }).ok);
  assert.ok(m.condizioni.some((c) => c.id === 'prono'));
  assert.equal(CB.azione(s, { tipo: 'pieno', id: 'sbilancia' }).ok, false);
});

test('spinto nel fuoco, il mostro brucia', () => {
  const { s, pg, m } = campo(1), stanza = s.mappa.stanze;
  let q = null;
  for (let y = 1; y < s.mappa.rows && !q; y++) for (let x = 1; x < s.mappa.cols - 2 && !q; x++) if ([0, 1, 2].every((i) => s.mappa.celle[y][x + i] === 0 && stanza[y][x + i] === s.esplora.scoperte[0])) q = { x, y };
  Object.assign(pg[0], q); Object.assign(m, { x: q.x + 1, y: q.y });
  s.esplora.fuochi = [{ x: q.x + 2, y: q.y, eta: 0 }];
  s.turno.pieno = 'm1';
  assert.equal(GU.consiglia(s, pg[0]), 'spingi');
  assert.ok(CB.azione(s, { tipo: 'pieno', id: 'spingi' }, { rng: () => 0.5 }).ok);
  assert.ok(m.x > q.x + 1 && m.hp < 60);
});

test('un colpo che supera di cinque la difesa diventa pieno; di misura no', () => {
  for (const [dado, si] of [[0.93, true], [0.05, false]]) {
    const { s, pg, m } = campo(1); m.ca = 12;
    CB.azione(s, { tipo: 'attacca', bersaglio: 'm1', attacco: GU.lama(pg[0]).id }, { rng: () => dado });
    assert.equal(Boolean(s.turno.pieno), si);
  }
});
