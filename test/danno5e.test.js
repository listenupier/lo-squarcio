const test = require('node:test');
const assert = require('node:assert/strict');

const DN = require('../js/dnd5e/danno5e.js');

function seqRng(values) {
  let i = 0;
  return () => {
    if (i >= values.length) throw new Error(`rng esaurito dopo ${i} chiamate`);
    return values[i++];
  };
}
// d20 = floor(v*20)+1  -> v = (n-1)/20 + 0.01
const d20 = (n) => (n - 1) / 20 + 0.01;
const dado = (n, facce) => (n - 1) / facce + 0.001;

const pg = (extra = {}) => ({ id: 'p', lato: 'pg', x: 0, y: 0, ca: 12, hp: 10, hpMax: 10, hpTemp: 0, stato: 'attivo',
  resistenze: [], immunita: [], vulnerabilita: [], condizioni: [], morte: { successi: 0, fallimenti: 0 }, ...extra });
const mostro = (extra = {}) => ({ id: 'm', lato: 'mostri', x: 1, y: 0, ca: 12, hp: 10, hpMax: 10, hpTemp: 0, stato: 'attivo',
  resistenze: [], immunita: [], vulnerabilita: [], condizioni: [], ...extra });
const spada = { id: 'spada', tipo: 'mischia', bonus: 4, danno: [1, 8, 2], tipoDanno: 'tagliente', portata: 1, gittata: null };
const arco = { id: 'arco', tipo: 'distanza', bonus: 4, danno: [1, 6, 2], tipoDanno: 'perforante', portata: 1, gittata: [16, 64] };

test('20 naturale colpisce e raddoppia i dadi; 1 manca sempre', () => {
  const a = pg();
  const b = mostro({ ca: 30 });
  const r = DN.tiraAttacco(a, b, spada, { creature: [a, b], rng: seqRng([d20(20), dado(3, 8), dado(5, 8)]) });
  assert.equal(r.colpito, true);
  assert.equal(r.crit, true);
  assert.equal(r.danni, 3 + 5 + 2);
  const m = DN.tiraAttacco(a, mostro({ ca: 5 }), spada, { creature: [a], rng: seqRng([d20(1)]) });
  assert.equal(m.colpito, false);
  assert.equal(m.danni, 0);
});

test('colpisce se il totale eguaglia la CA', () => {
  const a = pg();
  const b = mostro({ ca: 14 });
  const r = DN.tiraAttacco(a, b, spada, { creature: [a, b], rng: seqRng([d20(10), dado(4, 8)]) });
  assert.equal(r.tot, 14);
  assert.equal(r.colpito, true);
  assert.equal(r.danni, 6);
});

test('fuori portata e fuori gittata lunga sono rifiutati', () => {
  const a = pg();
  assert.equal(DN.tiraAttacco(a, mostro({ x: 2 }), spada, { creature: [], rng: Math.random }).errore, 'fuori_portata');
  assert.equal(DN.tiraAttacco(a, mostro({ x: 65 }), arco, { creature: [], rng: Math.random }).errore, 'fuori_gittata');
});

test('fonti di svantaggio: gittata lunga, nemico adiacente, Schivata; vantaggio contro privo di sensi', () => {
  const a = pg();
  const lontano = mostro({ x: 20 });
  assert.equal(DN.fontiVantaggio(a, lontano, arco, { creature: [a, lontano] }).svantaggio, true);
  const vicino = mostro({ id: 'v', x: 1, y: 1 });
  const bers = mostro({ x: 8 });
  assert.equal(DN.fontiVantaggio(a, bers, arco, { creature: [a, vicino, bers] }).svantaggio, true);
  assert.equal(DN.fontiVantaggio(a, mostro({ schivata: true }), spada, { creature: [] }).svantaggio, true);
  assert.equal(DN.fontiVantaggio(mostro(), pg({ stato: 'privo_di_sensi' }), spada, { creature: [] }).vantaggio, true);
  const pulito = DN.fontiVantaggio(a, mostro(), spada, { creature: [a, mostro()] });
  assert.equal(pulito.vantaggio, false);
  assert.equal(pulito.svantaggio, false);
});

test('mischia a 1 quadretto contro privo di sensi: il colpo è critico', () => {
  const a = mostro({ x: 1 });
  const b = pg({ stato: 'privo_di_sensi', hp: 0 });
  const r = DN.tiraAttacco(a, b, spada, { creature: [a, b], rng: seqRng([d20(12), d20(3), dado(1, 8), dado(1, 8)]) });
  assert.equal(r.colpito, true);
  assert.equal(r.crit, true);
});

test('resistenza, immunità, vulnerabilità e PF temporanei', () => {
  let b = mostro({ resistenze: ['fuoco'] });
  assert.equal(DN.applicaDanno(b, 9, 'fuoco').inflitti, 4);
  b = mostro({ immunita: ['veleno'] });
  assert.equal(DN.applicaDanno(b, 9, 'veleno').inflitti, 0);
  b = mostro({ vulnerabilita: ['radioso'] });
  assert.equal(DN.applicaDanno(b, 5, 'radioso').inflitti, 10);
  b = mostro({ hpTemp: 5 });
  DN.applicaDanno(b, 8, 'tagliente');
  assert.equal(b.hpTemp, 0);
  assert.equal(b.hp, 7);
});

test('0 PF: mostro muore, PG cade privo di sensi o muore sul colpo', () => {
  const m = mostro({ hp: 3 });
  assert.equal(DN.applicaDanno(m, 5, 'tagliente').stato, 'morto');
  const p1 = pg();
  const r1 = DN.applicaDanno(p1, 15, 'tagliente');
  assert.equal(r1.stato, 'privo_di_sensi');
  assert.equal(p1.hp, 0);
  const p2 = pg();
  const r2 = DN.applicaDanno(p2, 20, 'tagliente');
  assert.equal(r2.stato, 'morto');
  assert.equal(r2.mortoSulColpo, true);
});

test('niente tiri a distanza attraverso un muro', () => {
  const mappa = { cols: 5, rows: 1, celle: [[0, 0, 1, 0, 0]] };
  const a = pg();
  const b = mostro({ x: 4 });
  const r = DN.tiraAttacco(a, b, arco, { creature: [a, b], mappa, rng: Math.random });
  assert.equal(r.errore, 'copertura_totale');
});

test('un PG stabilizzato che subisce danno torna a terra con un fallimento', () => {
  const p = pg({ hp: 0, stato: 'stabilizzato', morte: { successi: 3, fallimenti: 0 } });
  DN.applicaDanno(p, 2, 'tagliente');
  assert.equal(p.stato, 'privo_di_sensi');
  assert.equal(p.morte.fallimenti, 1);
});

test('danno a un PG privo di sensi: un fallimento, due se critico, tre = morto', () => {
  const p = pg({ hp: 0, stato: 'privo_di_sensi' });
  DN.applicaDanno(p, 2, 'tagliente');
  assert.equal(p.morte.fallimenti, 1);
  DN.applicaDanno(p, 2, 'tagliente', { crit: true });
  assert.equal(p.morte.fallimenti, 3);
  assert.equal(p.stato, 'morto');
});

test('copertura: mezza aggiunge 2 alla CA e compare nei motivi; totale rifiuta l\'attacco', () => {
  const celle = Array.from({ length: 5 }, () => Array(8).fill(0));
  celle[2][2] = 1;
  const mappa = { cols: 8, rows: 5, celle };
  const a = pg({ x: 0, y: 2 });
  const b = mostro({ x: 4, y: 2, ca: 12 });
  const r = DN.tiraAttacco(a, b, arco, { creature: [a, b], mappa, rng: seqRng([d20(9)]) });
  assert.equal(r.tot, 13);
  assert.equal(r.ca, 14);
  assert.equal(r.colpito, false);
  assert.ok(r.motivi.some((m) => m.includes('copertura mezza')));
  const celle2 = Array.from({ length: 5 }, () => Array(8).fill(0));
  celle2[1][3] = celle2[2][3] = celle2[3][3] = 1;
  const chiuso = { cols: 8, rows: 5, celle: celle2 };
  const lancia = { ...spada, portata: 9 };
  assert.equal(DN.tiraAttacco(a, b, lancia, { creature: [a, b], mappa: chiuso, rng: Math.random }).errore, 'copertura_totale');
});
