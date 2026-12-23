const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../js/visioni5e.js');
const SA = require('../js/dnd5e/sanita5e.js');

const pg = (id, san, extra = {}) => ({ id, nome: 'E' + id, v5e: true, stats: {}, stato: 'ok', san, sanMax: 60, ...extra });
const scelte = [
  { t: 'Bussate', ok: { testo: 'x' }, ko: { testo: 'y', scontro: ['sodd'] } },
  { t: 'Aspettate', ok: { testo: 'x' } },
  { t: 'Pregate', ok: { testo: 'x', eco: 1 } }
];

test('solo sotto il 30% di Sanità, e solo per chi è in piedi', () => {
  assert.equal(V.attiva(pg('a', 18)), false);
  assert.equal(V.attiva(pg('a', 17)), true);
  assert.equal(V.attiva(pg('a', 17, { stato: 'recuperato' })), false);
  assert.equal(V.scena({ seme: 1, scena: 's', pg: pg('a', 40), scelte }), null);
  assert.equal(V.lotta({ seme: 1, giro: 1, pg: pg('a', 40) }), null);
});

test('stessa scena, stessa visione; eroi diversi vedono cose diverse', () => {
  const f = (id, scena) => V.scena({ seme: 7, scena, pg: pg(id, 10), scelte, compagni: ['Bo'] }).testo;
  assert.equal(f('a', 's1'), f('a', 's1'));
  let diverse = 0;
  for (let i = 0; i < 40; i++) if (f('a', 's' + i) !== f('b', 's' + i)) diverse++;
  assert.ok(diverse > 30);
});

test('le frasi sulle scelte dicono il vero circa metà delle volte, e il campo «vera» non mente a noi', () => {
  let vere = 0, tot = 0;
  for (let i = 0; i < 2000; i++) {
    const v = V.scena({ seme: i, scena: 's', pg: pg('a', 10), scelte, compagni: ['Bo'] });
    assert.ok(!/\{|undefined/.test(v.testo), v.testo);
    if (!V.VERO[v.tipo]) continue;
    const o = scelte.find((x) => v.testo.includes(`«${x.t}»`));
    assert.equal(V.VERO[v.tipo](o), v.vera);
    tot++; vere += v.vera;
  }
  assert.ok(tot > 700 && vere / tot > 0.42 && vere / tot < 0.58, `${vere}/${tot}`);
});

test('da soli nessuna visione nomina compagni; nello scontro un sussurro ogni due giri e nessun numero', () => {
  let n = 0;
  for (let g = 1; g <= 400; g++) {
    const v = V.lotta({ seme: 3, giro: g, pg: pg('a', 5) });
    if (v) { n++; assert.ok(!/\{|\d/.test(v.testo)); }
    const s = V.scena({ seme: g, scena: 's', pg: pg('a', 5) });
    assert.equal(s.tipo, 'luogo');
  }
  assert.equal(n, 200);
});

test('il segno che si impara: occhio crepato e lettere che tremano solo quando la visione mente', () => {
  const vera = V.html({ testo: 'a', vera: true }), falsa = V.html({ testo: 'a', vera: false });
  assert.ok(vera.includes('class="visione vera"') && !vera.includes('M17 1l'));
  assert.ok(falsa.includes('class="visione"') && falsa.includes('M17 1l'));
});

test('il segno c\'è sempre e il testo non può inserire codice nella pagina', () => {
  const h = V.html({ testo: '<img src=x>' }, 'B<o');
  assert.match(h, /visione-occhio/);
  assert.match(V.html({ testo: 'a' }), /Solo tu lo vedi/);
  assert.ok(!h.includes('<img') && h.includes('Solo B&lt;o lo vede'));
  assert.equal(V.html(null), '');
});

test('notti storte: dallo strato 3, a turno, due da cinque giocatori in su, da soli una ogni tre capitoli; mai sotto quello che si ha già', () => {
  const rng = () => 0.4, S = { strato: 1, c: { cap: 2 } }, g = ['a', 'b', 'c', 'd'].map((i) => pg(i, 60));
  assert.deepEqual(V.notte(S, g, rng), []);
  S.strato = 2;
  const visti = [];
  for (let i = 0; i < 8; i++) { g.forEach((p) => { p.san = 60; }); const [p] = V.notte(S, g, rng); assert.equal(p.san, 17); assert.ok(V.attiva(p)); visti.push(p.id); }
  assert.deepEqual([...visti].sort(), ['a', 'a', 'b', 'b', 'c', 'c', 'd', 'd']);
  assert.equal(V.notte({ strato: 5, c: { cap: 1 } }, ['a', 'b', 'c', 'd', 'e'].map((i) => pg(i, 60)), rng).length, 2);
  assert.equal(V.notte({ strato: 5, c: { cap: 10 } }, [pg('a', 60)], rng).length, 0);
  assert.equal(V.notte({ strato: 5, c: { cap: 12 } }, [pg('a', 60)], rng).length, 1);
  const basso = pg('a', 6); V.notte({ strato: 5, c: { cap: 12 } }, [basso], rng); assert.equal(basso.san, 6);
  assert.deepEqual(JSON.parse(JSON.stringify(S.c.notti)), S.c.notti);
});

test('una sola vista non porta a zero chi ha più di 5 di Sanità', () => {
  const c = { id: 'a', nome: 'A', stats: { SAG: 10 }, san: 6, sanMax: 50, condizioni: [], tsCompetenti: [] };
  const r = SA.tiroSanita(c, { id: 'm', cr: 30 }, { rng: () => 0.01 });
  assert.equal(r.riuscito, false);
  assert.ok(c.san >= 1 && !r.perduto);
});
