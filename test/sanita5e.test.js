const test = require('node:test');
const assert = require('node:assert/strict');

const SA = require('../js/dnd5e/sanita5e.js');
const CB = require('../js/dnd5e/combat5e.js');
const CO = require('../js/dnd5e/condizioni5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const CR = require('../js/dnd5e/creatura5e.js');

const d20 = (n) => (n - 1) / 20 + 0.01;
const dado = (n, f) => (n - 1) / f + 0.001;
function seqRng(values) {
  let i = 0;
  return () => {
    if (i >= values.length) throw new Error(`rng esaurito dopo ${i} chiamate`);
    return values[i++];
  };
}
const mappa = (cols = 8, rows = 6) => ({ cols, rows, celle: Array.from({ length: rows }, () => Array(cols).fill(0)) });
const artiglio = { id: 'artiglio', nome: 'Artiglio', tipo: 'mischia', bonus: 3, danno: [1, 6, 1], tipoDanno: 'tagliente', portata: 1, gittata: null };
function pg(id, x, y, extra = {}) {
  return { id, lato: 'pg', nome: id, x, y, taglia: 'media', vel: 6, ca: 12, hp: 20, hpMax: 20, hpTemp: 0,
    stats: { FOR: 10, DES: 10, COS: 10, SAG: 10 }, livello: 1, classe: 'guerriero', attacchi: [artiglio],
    resistenze: [], immunita: [], vulnerabilita: [], competenze: [], condizioni: [], stato: 'attivo', reazione: true,
    schivata: false, morte: { successi: 0, fallimenti: 0 }, san: 50, sanMax: 50, ...extra };
}
function mostro(id, tipo, x, y, extra = {}) {
  return { ...pg(id, x, y), lato: 'mostri', tipoMostro: tipo, cr: 1, san: undefined, sanMax: undefined, classe: undefined, ...extra };
}

test('SAN iniziale = SAG x 5, al massimo 100; il PG nuovo ha SAN e stigmi vuoti', () => {
  assert.equal(SA.sanIniziale({ stats: { SAG: 13 } }), 65);
  assert.equal(SA.sanIniziale({ stats: { SAG: 24 } }), 100);
  const p = R5.creaPg({ classe: 'guerriero', razza: 'umano', stats: { SAG: 12 } });
  assert.equal(p.san, p.stats.SAG * 5);
  assert.equal(p.sanMax, p.san);
  assert.deepEqual(p.stigmi, []);
  const c = CR.daPg(p, { x: 0, y: 0 });
  assert.equal(c.san, p.san);
});

test('tabella della bibbia: CD e dadi persi per GS', () => {
  assert.deepEqual(SA.perditaPerGs(0.25), { cd: 11, dadi: [1, 2] });
  assert.deepEqual(SA.perditaPerGs(2), { cd: 12, dadi: [1, 3] });
  assert.deepEqual(SA.perditaPerGs(4), { cd: 13, dadi: [1, 4] });
  assert.deepEqual(SA.perditaPerGs(7), { cd: 15, dadi: [1, 6] });
  assert.deepEqual(SA.perditaPerGs(9), { cd: 16, dadi: [1, 8] });
  assert.deepEqual(SA.perditaPerGs(13), { cd: 18, dadi: [1, 10] });
  assert.deepEqual(SA.perditaPerGs(16), { cd: 19, dadi: [2, 8] });
  assert.deepEqual(SA.perditaPerGs(23), { cd: 22, dadi: [2, 10] });
  assert.deepEqual(SA.perditaPerGs(24), { cd: 23, dadi: [3, 10] });
  assert.deepEqual(SA.perditaPerGs(30), { cd: 26, dadi: [4, 10] });
});

test('TS di Saggezza riuscito: nessuna perdita; fallito: perde i dadi', () => {
  const p = pg('p', 0, 0);
  const m = mostro('m', 'ratto', 1, 0, { cr: 3 });
  const ok = SA.tiroSanita(p, m, { rng: seqRng([d20(15)]) });
  assert.equal(ok.riuscito, true);
  assert.equal(ok.perdita, 0);
  assert.equal(p.san, 50);
  const ko = SA.tiroSanita(p, m, { rng: seqRng([d20(5), dado(3, 4)]) });
  assert.equal(ko.riuscito, false);
  assert.equal(ko.perdita, 3);
  assert.equal(p.san, 47);
});

test('perdita di 10 o più in un colpo: follia temporanea da tabella per 1d10 round', () => {
  const p = pg('p', 0, 0);
  // effetto 1 = stordito (paralisi del terrore), durata 4
  const r = SA.applicaPerdita(p, 12, { rng: seqRng([dado(1, 4), dado(4, 10)]) });
  assert.equal(r.follia.effetto, 'paralisi');
  assert.equal(CO.ha(p, 'stordito'), true);
  assert.equal(SA.folliaAttiva(p).dati.turni, 4);
  for (let i = 0; i < 4; i++) CO.tickTurni(p);
  assert.equal(CO.ha(p, 'stordito'), false);
  assert.equal(SA.folliaAttiva(p), null);
});

test('SAN sotto 20: follia indefinita una volta sola; SAN 0: il personaggio si perde', () => {
  const p = pg('p', 0, 0, { san: 22 });
  const r = SA.applicaPerdita(p, 3, { rng: seqRng([dado(2, 3)]) });
  assert.equal(p.san, 19);
  assert.ok(r.indefinita);
  assert.equal(p.follieIndefinite.length, 1);
  SA.applicaPerdita(p, 1, { rng: seqRng([]) });
  assert.equal(p.follieIndefinite.length, 1);
  const q = pg('q', 0, 0, { san: 5 });
  const z = SA.applicaPerdita(q, 8, { rng: seqRng([dado(1, 3)]) });
  assert.equal(q.san, 0);
  assert.equal(q.stato, 'perduto');
  assert.ok(z.perduto);
});

test('scontro: prima vista di un tipo di mostro, un tiro per PG; lo stesso tipo non fa tirare di nuovo', () => {
  const a = pg('a', 0, 0);
  const b = pg('b', 0, 2);
  const m1 = mostro('m1', 'ratto', 5, 0);
  const m2 = mostro('m2', 'ratto', 5, 2);
  const s = CB.creaScontro({ mappa: mappa(), creature: [a, b, m1, m2], rng: seqRng([d20(20), d20(15), d20(2), d20(1)]) });
  SA.collega(s);
  const ev = SA.controlla(s, { rng: seqRng([d20(5), dado(2, 3), d20(18)]) });
  assert.equal(ev.filter((e) => e.tipo === 'sanita').length, 2);
  assert.equal(a.san, 48);
  assert.equal(b.san, 50);
  assert.equal(SA.controlla(s, { rng: seqRng([]) }).length, 0);
});

test('scontro: un mostro dietro un muro non fa tirare finché non lo vedi', () => {
  const m = mappa();
  for (let y = 0; y < 6; y++) m.celle[y][3] = 1;
  const a = pg('a', 0, 0);
  const z = mostro('z', 'pescatore', 6, 0);
  const s = CB.creaScontro({ mappa: m, creature: [a, z], rng: seqRng([d20(20), d20(1)]) });
  SA.collega(s);
  assert.equal(SA.controlla(s, { rng: seqRng([]) }).length, 0);
  m.celle[0][3] = 0;
  m.celle[1][3] = 0;
  assert.equal(SA.controlla(s, { rng: seqRng([d20(18)]) }).length, 1);
});

test('il collegamento allo scontro fa i controlli da solo dopo ogni mossa', () => {
  const a = pg('a', 0, 0);
  const z = mostro('z', 'ratto', 6, 0);
  const s = CB.creaScontro({ mappa: mappa(), creature: [a, z], rng: seqRng([d20(20), d20(1)]) });
  SA.collega(s);
  const r = CB.azione(s, { tipo: 'muovi', a: { x: 1, y: 0 } }, { rng: seqRng([d20(18)]) });
  assert.ok(r.eventi.some((e) => e.tipo === 'sanita'));
});

test('follia furia: il PG attacca la creatura più vicina, anche un alleato', () => {
  const a = pg('a', 2, 2);
  const b = pg('b', 3, 2, { hp: 30, hpMax: 30 });
  const z = mostro('z', 'ratto', 7, 5);
  const s = CB.creaScontro({ mappa: mappa(), creature: [a, b, z], rng: seqRng([d20(20), d20(10), d20(1)]) });
  CO.aggiungi(a, 'follia', { fonte: 'sanita', dati: { effetto: 'furia', turni: 3 } });
  const ev = SA.turnoFolle(s, { rng: seqRng([d20(15), dado(3, 6), d20(10)]) });
  const att = ev.find((e) => e.tipo === 'attacco');
  assert.equal(att.a, 'b');
  assert.notEqual(CB.attivo(s).id, 'a');
});

test('follia fuga: il PG scatta lontano dalla fonte', () => {
  const a = pg('a', 5, 2);
  const z = mostro('z', 'ratto', 6, 2);
  const s = CB.creaScontro({ mappa: mappa(12, 6), creature: [a, z], rng: seqRng([d20(20), d20(1)]) });
  CO.aggiungi(a, 'follia', { fonte: 'sanita', dati: { effetto: 'fuga', turni: 3, da: 'z' } });
  CO.aggiungi(a, 'spaventato', { fonte: 'follia' });
  SA.turnoFolle(s, { rng: () => 0.99 });
  assert.ok(Math.max(Math.abs(a.x - 6), Math.abs(a.y - 2)) >= 5);
  assert.ok(a.x < 5);
});

test('revisione: «forzato» vale solo in furia; impazzire nel proprio turno non brucia un round; SAN 0 resta perduto', () => {
  const a = pg('a', 2, 2);
  const b = pg('b', 3, 2);
  const z = mostro('z', 'ratto', 7, 5, { cr: 30 });
  const s = CB.creaScontro({ mappa: mappa(), creature: [a, b, z], rng: seqRng([d20(20), d20(10), d20(1)]) });
  assert.equal(CB.azione(s, { tipo: 'attacca', bersaglio: 'b', forzato: true }).errore, 'bersaglio_non_valido');
  SA.collega(s);
  // CD 26: entrambi falliscono, 4d10 = 40, follia paralisi 1 round, poi follia indefinita
  SA.controlla(s, { rng: seqRng([d20(1), 0.99, 0.99, 0.99, 0.99, dado(1, 4), dado(1, 10), 0.5, d20(20), 0.99, 0.99, 0.99, 0.99, dado(1, 4), dado(1, 10), 0.5]) });
  assert.equal(SA.folliaAttiva(a).dati.turni, 2);
  const morto = CR.daPg({ ...R5.creaPg({ classe: 'guerriero', razza: 'umano' }), san: 0 }, { x: 0, y: 0 });
  assert.equal(morto.stato, 'perduto');
});
