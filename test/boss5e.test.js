/* Boss finali: azioni leggendarie, ricarica dell'attacco speciale e resistenze leggendarie nello scontro 5e. */
const test = require('node:test');
const assert = require('node:assert/strict');
const CB = require('../js/dnd5e/combat5e.js');
const CR = require('../js/dnd5e/creatura5e.js');
const CO = require('../js/dnd5e/condizioni5e.js');
const IA = require('../js/dnd5e/ia-mostri5e.js');
const NV = require('../js/dnd5e/nemici-v2.js');

const mappa = (cols = 10, rows = 8) => ({ cols, rows, celle: Array.from({ length: rows }, () => Array(cols).fill(0)) });
const pg = (id, x, y, extra = {}) => ({
  id, lato: 'pg', nome: id, x, y, taglia: 'media', vel: 6, ca: 10, hp: 60, hpMax: 60, hpTemp: 0,
  stats: { FOR: 10, DES: 10, COS: 10, INT: 10, SAG: 10, CAR: 10 }, livello: 5, classe: 'guerriero',
  attacchi: [{ id: 'spada', nome: 'Spada', tipo: 'mischia', bonus: 5, danno: [1, 8, 3], tipoDanno: 'tagliente', portata: 1, gittata: null }],
  resistenze: [], immunita: [], vulnerabilita: [], condizioni: [], stato: 'attivo', reazione: true, schivata: false,
  morte: { successi: 0, fallimenti: 0 }, ...extra
});
const boss = (id, pos) => CR.daMostro(NV.scheda(id), pos, id);
/* rng fisso: iniziativa decisa da «primo», poi tutto a metà */
const scontroCon = (creature, primo) => {
  const s = CB.creaScontro({ mappa: mappa(), creature, rng: () => 0.5 });
  s.idx = s.ordine.indexOf(primo);
  return s;
};

test('il boss nasce con azioni e resistenze leggendarie e l\'attacco speciale carico', () => {
  const b = boss('tsathoggua', { x: 4, y: 4 });
  assert.equal(b.azioniLeggendarie, 3);
  assert.equal(b.azioniLeggendarieMax, 3);
  assert.equal(b.resistenzeLeggendarie, 3);
  assert.equal(b.ricarica.pronta, true);
  assert.equal(b.ricarica.nome, 'Marea del Pozzo');
});

test('alla fine del turno di un personaggio il boss vicino usa un\'azione leggendaria e lo attacca', () => {
  const b = boss('tsathoggua', { x: 4, y: 4 });
  const a = pg('eroe', 5, 4);
  const s = scontroCon([a, b], 'eroe');
  const r = CB.azione(s, { tipo: 'fine' }, { rng: () => 0.9 });
  assert.equal(r.ok, true);
  const legg = r.eventi.filter((e) => e.leggendaria);
  assert.equal(legg.length, 1);
  assert.equal(legg[0].da, b.id);
  assert.equal(legg[0].a, 'eroe');
  assert.ok(legg[0].tiro, 'il colpo leggendario ha il suo d20 da mostrare');
  // subito dopo tocca al boss: le azioni leggendarie tornano piene
  assert.equal(CB.attivo(s).id, b.id);
  assert.equal(b.azioniLeggendarie, 3);
});

test('senza bersagli a portata il boss non spreca azioni leggendarie; al suo turno tornano a 3', () => {
  const b = boss('tsathoggua', { x: 0, y: 0 });
  const a = pg('eroe', 9, 7);
  const s = scontroCon([a, b], 'eroe');
  b.azioniLeggendarie = 1;
  const r = CB.azione(s, { tipo: 'fine' }, { rng: () => 0.9 });
  assert.equal(r.eventi.filter((e) => e.leggendaria).length, 0);
  assert.equal(CB.attivo(s).id, b.id);
  assert.equal(b.azioniLeggendarie, 3); // ripristinate all'inizio del suo turno
});

test('attacco speciale a ricarica: colpisce tutti i personaggi vicini con un tiro salvezza, poi va ricaricato', () => {
  const b = boss('tsathoggua', { x: 4, y: 4 });
  const a = pg('a', 5, 4), c = pg('c', 4, 6), lontano = pg('z', 0, 0);
  lontano.x = 9; lontano.y = 0;
  const s = scontroCon([a, c, lontano, b], b.id);
  s.turno = { movimento: b.vel, azione: true, bonus: true, attacchiRimasti: 0, disimpegno: false, leggeraUsata: null };
  const hpPrima = [a.hp, c.hp, lontano.hp];
  const r = CB.azione(s, { tipo: 'ricarica' }, { rng: () => 0.2 }); // TS bassi: falliscono
  assert.equal(r.ok, true);
  assert.ok(a.hp < hpPrima[0] && c.hp < hpPrima[1], 'i vicini prendono danno');
  assert.equal(lontano.hp, hpPrima[2], 'chi è lontano no');
  assert.equal(b.ricarica.pronta, false);
  assert.equal(CB.azione(s, { tipo: 'ricarica' }, { rng: () => 0.2 }).ok, false);
});

test('la ricarica torna con 5-6 sul d6 all\'inizio del turno del boss', () => {
  const b = boss('tsathoggua', { x: 0, y: 0 });
  const a = pg('eroe', 9, 7);
  const s = scontroCon([a, b], 'eroe');
  b.ricarica.pronta = false;
  CB.azione(s, { tipo: 'fine' }, { rng: () => 0.95 }); // d6 = 6
  assert.equal(b.ricarica.pronta, true);
  const s2 = scontroCon([pg('eroe', 9, 7), boss('tsathoggua', { x: 0, y: 0 })], 'eroe');
  const b2 = s2.creature.tsathoggua;
  b2.ricarica.pronta = false;
  CB.azione(s2, { tipo: 'fine' }, { rng: () => 0.1 }); // d6 = 1
  assert.equal(b2.ricarica.pronta, false);
});

test('l\'IA del boss annuncia l\'attacco speciale e lo scarica il turno dopo: chi esce dalla zona è salvo', () => {
  const b = boss('nyarlathotep', { x: 4, y: 4 });
  const a = pg('a', 5, 4), c = pg('c', 4, 5);
  const s = scontroCon([a, c, b], b.id);
  s.turno = { movimento: b.vel, azione: true, bonus: true, attacchiRimasti: 0, disimpegno: false, leggeraUsata: null };
  const primo = IA.giocaTurno(s, { rng: () => 0.3 });
  assert.ok(!primo.some((e) => e.tipo === 'ricarica_usata'));
  assert.equal(b.annuncio.tipo, 'ricarica');
  assert.ok(b.annuncio.celle.some((q) => q.x === a.x && q.y === a.y));
  a.x = 11; a.y = 0; a.hp = c.hp = a.hpMax = c.hpMax = 300;
  while (CB.attivo(s) !== b) CB.azione(s, { tipo: 'fine' }, { rng: () => 0.3 });
  const ev = IA.giocaTurno(s, { rng: () => 0.3 });
  assert.ok(ev.some((e) => e.tipo === 'ricarica_usata'));
  assert.ok(ev.some((e) => e.a === 'c' && e.inflitti > 0));
  assert.ok(!ev.some((e) => e.a === 'a' && e.tipo === 'danno'));
  assert.equal(b.ricarica.pronta, false);
});

test('resistenza leggendaria: un tiro salvezza fallito del boss diventa riuscito, finché ne ha', () => {
  const b = boss('tsathoggua', { x: 0, y: 0 });
  const r = CO.tiroSalvezza(b, 'DES', 30, { rng: () => 0.01 });
  assert.equal(r.ok, true);
  assert.equal(r.leggendaria, true);
  assert.equal(b.resistenzeLeggendarie, 2);
  b.resistenzeLeggendarie = 0;
  assert.equal(CO.tiroSalvezza(b, 'DES', 30, { rng: () => 0.01 }).ok, false);
  const p = pg('eroe', 1, 1);
  assert.equal(CO.tiroSalvezza(p, 'DES', 30, { rng: () => 0.01 }).ok, false); // i personaggi no
});

test('tana: all\'inizio di ogni giro il boss scatena un effetto della tana su tutti i personaggi, mai lo stesso due volte di fila', () => {
  const b = boss('tsathoggua', { x: 0, y: 0 });
  assert.ok(Array.isArray(b.tana) && b.tana.length >= 2, 'il boss finale ha una tana');
  const a = pg('eroe', 9, 7);
  const s = scontroCon([a, b], 'eroe');
  // fine del giro: chi agisce per ultimo passa e si apre il giro 2
  s.idx = s.ordine.length - 1;
  const giro = s.round;
  const r = CB.azione(s, { tipo: 'fine' }, { rng: () => 0.1 });
  assert.equal(s.round, giro + 1);
  const t1 = r.eventi.filter((e) => e.tipo === 'tana');
  assert.equal(t1.length, 1);
  s.idx = s.ordine.length - 1;
  const r2 = CB.azione(s, { tipo: 'fine' }, { rng: () => 0.1 });
  const t2 = r2.eventi.filter((e) => e.tipo === 'tana');
  assert.equal(t2.length, 1);
  assert.notEqual(t1[0].effetto, t2[0].effetto);
});

test('tana: chi fallisce il tiro salvezza subisce l\'effetto, chi riesce prende metà danni', () => {
  const b = boss('nyarlathotep', { x: 0, y: 0 });
  const a = pg('eroe', 9, 7);
  const s = scontroCon([a, b], 'eroe');
  const danno = b.tana.find((t) => t.tipo === 'danno');
  b.tanaUltima = b.tana.findIndex((t) => t !== danno); // il prossimo effetto è quello di danno
  s.idx = s.ordine.length - 1;
  const hp = a.hp;
  CB.azione(s, { tipo: 'fine' }, { rng: () => 0.05 });
  assert.ok(a.hp < hp);
});
