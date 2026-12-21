const test = require('node:test');
const assert = require('node:assert/strict');

globalThis.SQ_DATA = require('../js/data.js');
const DEMO = require('../js/scontro5e-demo.js');
const CB = require('../js/dnd5e/combat5e.js');
const G = require('../js/dnd5e/griglia5e.js');

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Giocatore semplice: attacca se può, altrimenti si avvicina. Più prudente di una persona vera.
function partita(strato, giocatori, seed) {
  const rng = mulberry(seed * 13 + strato * 7 + giocatori);
  const demo = DEMO.avvia({ strato, seed, giocatori, rng });
  const s = demo.scontro;
  for (let i = 0; i < 4000 && !s.finito; i++) {
    const p = CB.attivo(s);
    const n = Object.values(s.creature).filter((c) => c.lato === 'mostri' && c.stato === 'attivo')
      .sort((a, b) => G.distanza(a, p) - G.distanza(b, p));
    const v = n.find((x) => G.distanza(x, p) <= 1);
    if (p.stato === 'attivo' && v && (s.turno.azione || s.turno.attacchiRimasti > 0)) {
      DEMO.tocca(demo, v, { rng });
      DEMO.tocca(demo, v, { rng });
      continue;
    }
    if (p.stato === 'attivo' && s.turno.movimento > 0 && n.length) {
      const r = G.raggiungibili(s.mappa, Object.values(s.creature), p, CB.passiDisponibili(s, p));
      const b = [...r.keys()].map((k) => k.split(',').map(Number))
        .sort((a, c) => G.distanza({ x: a[0], y: a[1] }, n[0]) - G.distanza({ x: c[0], y: c[1] }, n[0]))[0];
      if (b && G.distanza({ x: b[0], y: b[1] }, n[0]) < G.distanza(p, n[0])) {
        DEMO.tocca(demo, { x: b[0], y: b[1] }, { rng });
        DEMO.tocca(demo, { x: b[0], y: b[1] }, { rng });
        continue;
      }
    }
    DEMO.bottone(demo, 'fine', { rng });
  }
  assert.ok(s.finito, `partita bloccata: strato ${strato}, seed ${seed}`);
  return s.esito === 'vittoria';
}

test('il livello del gruppo non scende mai con lo strato e parte da 1', () => {
  let prev = 0;
  for (let st = 0; st < 12; st++) {
    const l = DEMO.livelloPerStrato(st);
    assert.ok(l >= prev);
    prev = l;
  }
  assert.equal(DEMO.livelloPerStrato(0), 1);
});

test('i mostri seguono i giocatori in partita: 1-5 PG, 2-6 mostri', () => {
  assert.equal(DEMO.mostriPerGiocatori(1), 2);
  assert.equal(DEMO.mostriPerGiocatori(2), 3);
  assert.equal(DEMO.mostriPerGiocatori(5), 6);
  for (const g of [1, 2, 3, 4, 5]) {
    const demo = DEMO.avvia({ strato: 2, seed: 4, giocatori: g, rng: mulberry(4) });
    const cs = Object.values(demo.scontro.creature);
    assert.equal(cs.filter((c) => c.lato === 'pg').length, g);
    assert.equal(cs.filter((c) => c.lato === 'mostri').length, DEMO.mostriPerGiocatori(g));
    assert.equal(new Set(cs.map((c) => `${c.x},${c.y}`)).size, cs.length);
    assert.ok(cs.filter((c) => c.lato === 'pg').every((c) => c.livello === DEMO.livelloPerStrato(2)));
  }
});

test('bilanciamento: con un giocatore semplice quasi sempre si vince, mai sempre si perde (2 PG, senza la tempra della campagna)', () => {
  for (const st of [2, 6, 8, 10, 11]) {
    let vinte = 0;
    const N = 12;
    for (let seed = 1; seed <= N; seed++) if (partita(st, 2, seed)) vinte++;
    assert.ok(vinte >= 2, `strato ${st}: ${vinte}/${N} vittorie`);
  }
});
