const test = require('node:test');
const assert = require('node:assert/strict');

const CB = require('../js/dnd5e/combat5e.js');
const IA = require('../js/dnd5e/ia-mostri5e.js');

const d20 = (n) => (n - 1) / 20 + 0.01;
function seqRng(values) {
  let i = 0;
  return () => values[i++ % values.length];
}
const mappa = (cols = 10, rows = 6) => ({ cols, rows, celle: Array.from({ length: rows }, () => Array(cols).fill(0)) });
const artiglio = { id: 'artiglio', nome: 'Artiglio', tipo: 'mischia', bonus: 3, danno: [1, 6, 1], tipoDanno: 'tagliente', portata: 1, gittata: null };
const fionda = { id: 'fionda', nome: 'Fionda', tipo: 'distanza', bonus: 3, danno: [1, 4, 1], tipoDanno: 'contundente', portata: 1, gittata: [6, 24] };
const spada = { id: 'spada', nome: 'Spada', tipo: 'mischia', bonus: 5, danno: [1, 8, 3], tipoDanno: 'tagliente', portata: 1, gittata: null };

function cr(id, lato, x, y, extra = {}) {
  return {
    id, lato, nome: id, x, y, taglia: 'media', vel: 6, ca: 12, hp: 20, hpMax: 20, hpTemp: 0, stats: { DES: 10 },
    livello: 1, classe: 'guerriero', attacchi: [lato === 'pg' ? spada : artiglio], resistenze: [], immunita: [],
    vulnerabilita: [], condizioni: [], stato: 'attivo', reazione: true, schivata: false, morte: { successi: 0, fallimenti: 0 },
    ...extra
  };
}
// mostro sempre primo all'iniziativa
function scontro(creature, m = mappa()) {
  const ini = creature.map((c) => (c.lato === 'pg' ? d20(2) : d20(20)));
  let i = 0;
  return CB.creaScontro({ mappa: m, creature, rng: () => ini[i++] });
}
const attacchi = (ev) => ev.filter((e) => e.tipo === 'attacco');

test('mostro adiacente attacca il PG più ferito senza muoversi', () => {
  const m = cr('m', 'mostri', 3, 3);
  const sano = cr('sano', 'pg', 4, 3);
  const ferito = cr('ferito', 'pg', 2, 3, { hp: 5 });
  const s = scontro([m, sano, ferito]);
  assert.equal(IA.scegliBersaglio(s, m).id, 'ferito');
  const ev = IA.giocaTurno(s, { rng: seqRng([0.5]) });
  assert.equal(attacchi(ev).length, 1);
  assert.equal(attacchi(ev)[0].a, 'ferito');
  assert.equal(ev.filter((e) => e.tipo === 'muovi').length, 0);
  assert.equal(m.x, 3);
});

test('mostro lontano si avvicina e attacca nello stesso turno', () => {
  const m = cr('m', 'mostri', 0, 0);
  const p = cr('p', 'pg', 5, 0);
  const s = scontro([m, p]);
  const ev = IA.giocaTurno(s, { rng: seqRng([0.5]) });
  assert.equal(m.x, 4);
  assert.equal(attacchi(ev).length, 1);
  assert.equal(CB.attivo(s).id, 'p');
});

test('nessun PG raggiungibile: si avvicina al più vicino e chiude il turno', () => {
  const m = cr('m', 'mostri', 0, 0);
  const p = cr('p', 'pg', 9, 5);
  const s = scontro([m, p]);
  const ev = IA.giocaTurno(s, { rng: seqRng([0.5]) });
  assert.equal(attacchi(ev).length, 0);
  assert.equal(m.x, 6);
  assert.equal(Math.max(Math.abs(m.x - p.x), Math.abs(m.y - p.y)), 3);
  assert.equal(CB.attivo(s).id, 'p');
});

test('dietro un muro a U il mostro segue il percorso vero e non si blocca', () => {
  // muro verticale in x=3 da y=0 a y=4: per arrivare al PG bisogna girare sotto (y=5)
  const m0 = mappa(8, 6);
  for (let y = 0; y <= 4; y++) m0.celle[y][3] = 1;
  const m = cr('m', 'mostri', 2, 0);
  const p = cr('p', 'pg', 4, 0);
  const s = scontro([m, p], m0);
  IA.giocaTurno(s, { rng: seqRng([0.5]) });
  assert.ok(m.x >= 3, `fermo in ${m.x},${m.y}`); // ha girato intorno al muro
  CB.azione(s, { tipo: 'fine' }, { rng: seqRng([0.5]) });
  IA.giocaTurno(s, { rng: seqRng([0.5]) });
  assert.ok(Math.max(Math.abs(m.x - p.x), Math.abs(m.y - p.y)) <= 1);
});

test('mostro a distanza con linea di vista tira senza muoversi', () => {
  const m = cr('m', 'mostri', 0, 0, { attacchi: [fionda, artiglio] });
  const p = cr('p', 'pg', 5, 0);
  const s = scontro([m, p]);
  const ev = IA.giocaTurno(s, { rng: seqRng([0.5]) });
  assert.equal(m.x, 0);
  assert.equal(attacchi(ev).length, 1);
  assert.equal(attacchi(ev)[0].attacco, 'fionda');
});

test('il turno termina sempre con un attore attivo diverso o con lo scontro finito', () => {
  const m = cr('m', 'mostri', 0, 0, { multiattacco: 2 });
  const p = cr('p', 'pg', 1, 0, { hp: 1 });
  const s = scontro([m, p]);
  IA.giocaTurno(s, { rng: seqRng([0.9, 0.9, 0.9]) });
  assert.equal(s.finito, true);
  assert.equal(s.esito, 'sconfitta');
});

test('il mostro ignora il PG nascosto e va sull\'altro', () => {
  const CO = require('../js/dnd5e/condizioni5e.js');
  const m = cr('m', 'mostri', 3, 3);
  const nascosto = cr('n', 'pg', 4, 3, { hp: 2 });
  const altro = cr('a', 'pg', 8, 3);
  CO.aggiungi(nascosto, 'invisibile', { fonte: 'nascondersi', dati: { furtivita: 30 } });
  const s = scontro([m, nascosto, altro]);
  assert.equal(IA.scegliBersaglio(s, m).id, 'a');
});

test('mostro con la manovra in scheda afferra prima di colpire; prono si rialza', () => {
  const CO = require('../js/dnd5e/condizioni5e.js');
  const m = cr('m', 'mostri', 3, 3, { manovre: ['afferra'], multiattacco: 2, stats: { FOR: 16, DES: 10 }, cr: 1 });
  const p = cr('p', 'pg', 4, 3, { stats: { FOR: 8, DES: 8 } });
  CO.aggiungi(m, 'prono');
  const s = scontro([m, p]);
  const ev = IA.giocaTurno(s, { rng: seqRng([0.05]) });
  assert.ok(ev.some((e) => e.tipo === 'rialzati'));
  assert.ok(ev.some((e) => e.tipo === 'afferra'));
  assert.equal(CO.ha(p, 'afferrato'), true);
});

/* Pietro, 25 dic: «i bot attaccano sempre lo stesso alleato» */
const bersagliDi = (s, m, turni) => {
  const chi = [];
  for (let i = 0; i < turni; i++) {
    while (CB.attivo(s) !== m) CB.azione(s, { tipo: 'fine' }, { rng: seqRng([0.5]) });
    chi.push(attacchi(IA.giocaTurno(s, { rng: seqRng([0.01]) }))[0].a);
  }
  return chi;
};
test('un nemico con tre eroi addosso non colpisce sempre lo stesso', () => {
  const m = cr('m', 'mostri', 3, 3);
  const s = scontro([m, cr('a', 'pg', 4, 3, { hp: 9 }), cr('b', 'pg', 2, 3), cr('c', 'pg', 3, 2)]);
  const chi = bersagliDi(s, m, 6);
  assert.equal(chi[0], 'a'); // il primo resta il più ferito
  for (const id of ['a', 'b', 'c']) assert.equal(chi.filter((x) => x === id).length, 2, chi.join());
});
test('due nemici comuni nello stesso giro si dividono i bersagli', () => {
  const m = cr('m1', 'mostri', 3, 3), n = cr('m2', 'mostri', 3, 4);
  const s = scontro([m, n, cr('a', 'pg', 4, 3, { hp: 9 }), cr('b', 'pg', 2, 3)]);
  const uno = attacchi(IA.giocaTurno(s, { rng: seqRng([0.01]) }))[0].a, due = attacchi(IA.giocaTurno(s, { rng: seqRng([0.01]) }))[0].a;
  assert.notEqual(uno, due);
});
test('bruto e capo tengono il loro modo, ma non oltre due volte di fila', () => {
  for (const ruolo of ['bruto', 'capo']) {
    const m = cr('m', 'mostri', 3, 3, { ruolo });
    const s = scontro([m, cr('a', 'pg', 4, 3, { hp: 60, hpMax: 60 }), cr('b', 'pg', 2, 3, { hp: 90, hpMax: 90 })]);
    s.merito = { a: 50 };
    const chi = bersagliDi(s, m, 6);
    assert.deepEqual(chi.slice(0, 2), ['a', 'a'], ruolo);
    assert.ok(!/a,a,a|b,b,b/.test(chi.join()), ruolo + ' ' + chi.join());
  }
});
test('un nemico comune non volta le spalle a chi ha addosso al primo cambio', () => {
  const m = cr('m', 'mostri', 3, 3);
  const s = scontro([m, cr('a', 'pg', 4, 3), cr('b', 'pg', 6, 3, { hp: 5 })]);
  assert.equal(IA.scegliBersaglio(s, m).id, 'a');
  s.mirati = ['a', 'a'];
  assert.equal(IA.scegliBersaglio(s, m).id, 'b');
});
test('un solo eroe resta il bersaglio, e la memoria non cresce', () => {
  const m = cr('m', 'mostri', 3, 3), s = scontro([m, cr('a', 'pg', 4, 3, { hp: 90 })]);
  assert.equal(bersagliDi(s, m, 6).join(), 'a,a,a,a,a,a');
  assert.ok(s.mirati.length <= 2);
});
