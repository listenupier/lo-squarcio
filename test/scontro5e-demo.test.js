const test = require('node:test');
const assert = require('node:assert/strict');

// I moduli del browser si appoggiano a globalThis come nella pagina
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

function nuova(seed = 7) {
  return DEMO.avvia({ strato: 1, seed, rng: mulberry(seed) });
}
const pgDiTurno = (demo) => CB.attivo(demo.scontro);

test('avvia: 2 PG e 3 mostri su caselle libere e diverse; tocca a un PG', () => {
  const demo = nuova();
  const cs = Object.values(demo.scontro.creature);
  assert.equal(cs.filter((c) => c.lato === 'pg').length, 2);
  assert.equal(cs.filter((c) => c.lato === 'mostri').length, 3);
  const posti = new Set(cs.map((c) => `${c.x},${c.y}`));
  assert.equal(posti.size, 5);
  for (const c of cs) assert.ok(G.libera(demo.scontro.mappa, c.x, c.y));
  if (!demo.scontro.finito) assert.equal(pgDiTurno(demo).lato, 'pg');
});

test('tocco su un muro: messaggio e nessun cambiamento', () => {
  const demo = nuova();
  const m = demo.scontro.mappa;
  let muro = null;
  for (let y = 0; y < m.rows && !muro; y++) for (let x = 0; x < m.cols && !muro; x++) if (m.celle[y][x] !== 0) muro = { x, y };
  assert.ok(muro);
  const prima = JSON.stringify(demo.scontro);
  const r = DEMO.tocca(demo, muro, { rng: mulberry(1) });
  assert.ok(r.messaggio);
  assert.equal(r.demo.selezione, null);
  assert.equal(JSON.stringify(r.demo.scontro), prima);
});

test('movimento a due tocchi: il primo mostra, il secondo muove', () => {
  const demo = nuova();
  const p = pgDiTurno(demo);
  const raggiunte = G.raggiungibili(demo.scontro.mappa, Object.values(demo.scontro.creature), p, demo.scontro.turno.movimento);
  const [k] = [...raggiunte.keys()];
  const [x, y] = k.split(',').map(Number);
  const da = { x: p.x, y: p.y };
  let r = DEMO.tocca(demo, { x, y }, { rng: mulberry(2) });
  assert.equal(r.demo.selezione.tipo, 'muovi');
  assert.ok(Array.isArray(r.demo.selezione.anteprima.percorso));
  assert.ok(Array.isArray(r.demo.selezione.anteprima.opportunita));
  assert.deepEqual({ x: p.x, y: p.y }, da);
  r = DEMO.tocca(r.demo, { x, y }, { rng: mulberry(2) });
  assert.deepEqual({ x: p.x, y: p.y }, { x, y });
  assert.equal(r.demo.selezione, null);
});

test('attacco a due tocchi con probabilità di colpire', () => {
  const demo = nuova();
  const p = pgDiTurno(demo);
  const m = Object.values(demo.scontro.creature).find((c) => c.lato === 'mostri');
  // porta il mostro accanto al PG per la prova
  const vicino = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]
    .map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy }))
    .find((c) => G.libera(demo.scontro.mappa, c.x, c.y) &&
      !Object.values(demo.scontro.creature).some((o) => o.x === c.x && o.y === c.y));
  m.x = vicino.x;
  m.y = vicino.y;
  m.ca = p.attacchi[0].bonus + 5; // serve 5 o più: 16/20
  let r = DEMO.tocca(demo, { x: m.x, y: m.y }, { rng: mulberry(3) });
  assert.equal(r.demo.selezione.tipo, 'attacca');
  assert.equal(r.demo.selezione.anteprima.probabilita, 0.8);
  assert.equal(demo.scontro.turno.azione, true);
  r = DEMO.tocca(r.demo, { x: m.x, y: m.y }, { rng: mulberry(3) });
  assert.equal(demo.scontro.turno.azione, false);
  assert.ok(demo.log.some((t) => /colpisce|manca/.test(t)));
});

test('toccare un mostro nascosto nella nebbia non lo rivela', () => {
  const demo = nuova();
  demo.scontro.round = 2; // dal secondo round vale la nebbia
  const p = pgDiTurno(demo);
  const m = Object.values(demo.scontro.creature).find((c) => c.lato === 'mostri');
  // porta il mostro nell'angolo più lontano e spegne la scurovisione dei PG
  Object.values(demo.scontro.creature).forEach((c) => { if (c.lato === 'pg') c.scurovisione = 0; });
  const mp = demo.scontro.mappa;
  let lontano = null;
  for (let y = 0; y < mp.rows; y++) for (let x = 0; x < mp.cols; x++) {
    if (!G.libera(mp, x, y) || Object.values(demo.scontro.creature).some((o) => o.x === x && o.y === y)) continue;
    if (!lontano || G.distanza({ x, y }, p) > G.distanza(lontano, p)) lontano = { x, y };
  }
  m.x = lontano.x;
  m.y = lontano.y;
  assert.ok(G.distanza(m, p) > 4);
  const r = DEMO.tocca(demo, { x: m.x, y: m.y }, { rng: mulberry(4) });
  assert.equal(r.messaggio, 'Non vedi nulla lì.');
  assert.ok(!r.messaggio.includes(m.nome));
});

test('fine turno: i mostri giocano da soli e il turno torna a un PG', () => {
  const demo = nuova();
  for (let i = 0; i < 4 && !demo.scontro.finito; i++) DEMO.bottone(demo, 'fine', { rng: mulberry(10 + i) });
  if (!demo.scontro.finito) assert.equal(pgDiTurno(demo).lato, 'pg');
});

test('vista: pedine nel formato del tabellone, niente mostri nel buio', () => {
  const demo = nuova();
  demo.scontro.round = 2;
  const v = DEMO.vista(demo);
  assert.ok(v.visibilita instanceof Uint8Array);
  const cols = demo.scontro.mappa.cols;
  for (const t of v.pedine) {
    assert.ok(['pg', 'mostro'].includes(t.tipo));
    assert.ok(Number.isFinite(t.hpMax));
    if (t.tipo === 'mostro') {
      const accanto = Object.values(demo.scontro.creature).some((c) => c.lato === 'pg' && c.stato === 'attivo' && G.distanza(c, t) <= 1);
      assert.ok(v.visibilita[t.y * cols + t.x] > 0 || accanto);
    }
  }
  assert.ok(v.pedine.some((t) => t.turno));
  assert.ok(Array.isArray(v.celleMovimento));
  assert.ok(Array.isArray(v.log));
});

test('partita simulata finisce entro 60 round', () => {
  for (const seed of [3, 11, 29]) {
    const demo = nuova(seed);
    const rng = mulberry(seed * 7);
    for (let passo = 0; passo < 2000 && !demo.scontro.finito; passo++) {
      const p = pgDiTurno(demo);
      const nemici = Object.values(demo.scontro.creature).filter((c) => c.lato === 'mostri' && c.stato === 'attivo');
      const vicino = nemici.find((n) => G.distanza(n, p) <= 1);
      if (p.stato === 'attivo' && vicino && demo.scontro.turno.azione) {
        DEMO.tocca(demo, vicino, { rng });
        DEMO.tocca(demo, vicino, { rng });
        continue;
      }
      if (p.stato === 'attivo' && demo.scontro.turno.movimento > 0 && nemici.length) {
        const raggiunte = G.raggiungibili(demo.scontro.mappa, Object.values(demo.scontro.creature), p, demo.scontro.turno.movimento);
        const best = [...raggiunte.keys()].map((k) => k.split(',').map(Number))
          .sort((a, b) => G.distanza({ x: a[0], y: a[1] }, nemici[0]) - G.distanza({ x: b[0], y: b[1] }, nemici[0]))[0];
        if (best && G.distanza({ x: best[0], y: best[1] }, nemici[0]) < G.distanza(p, nemici[0])) {
          DEMO.tocca(demo, { x: best[0], y: best[1] }, { rng });
          DEMO.tocca(demo, { x: best[0], y: best[1] }, { rng });
          continue;
        }
      }
      DEMO.bottone(demo, 'fine', { rng });
    }
    assert.equal(demo.scontro.finito, true, `seed ${seed} non finito`);
    assert.ok(['vittoria', 'sconfitta'].includes(demo.scontro.esito));
    assert.ok(demo.scontro.round <= 60, `seed ${seed}: ${demo.scontro.round} round`);
  }
});

test('Afferra: il pulsante sceglie la modalità, il primo tocco mostra la CD, il secondo agisce', () => {
  const demo = nuova();
  const p = pgDiTurno(demo);
  const m = Object.values(demo.scontro.creature).find((c) => c.lato === 'mostri');
  const vicino = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]
    .map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy }))
    .find((c) => G.libera(demo.scontro.mappa, c.x, c.y) &&
      !Object.values(demo.scontro.creature).some((o) => o.x === c.x && o.y === c.y));
  m.x = vicino.x;
  m.y = vicino.y;
  const v0 = DEMO.vista(demo);
  assert.ok(v0.azioni.find((a) => a.k === 'afferra').ok);
  DEMO.bottone(demo, 'afferra');
  assert.equal(DEMO.vista(demo).modo, 'afferra');
  let r = DEMO.tocca(demo, { x: m.x, y: m.y }, { rng: mulberry(3) });
  assert.match(r.messaggio, /almeno \d+ \(la Difficoltà\)/);
  assert.equal(demo.scontro.turno.azione, true);
  r = DEMO.tocca(demo, { x: m.x, y: m.y }, { rng: mulberry(3) });
  assert.equal(demo.scontro.turno.azione, false);
  assert.equal(demo.modo, null);
  assert.ok(demo.log.some((t) => /afferra|resiste/.test(t)));
});

test('Nascondi in campo aperto: rifiutato con un messaggio chiaro', () => {
  const demo = nuova();
  const p = pgDiTurno(demo);
  const m = Object.values(demo.scontro.creature).find((c) => c.lato === 'mostri');
  m.x = p.x;
  m.y = p.y + 2 < demo.scontro.mappa.rows ? p.y + 2 : p.y - 2;
  if (!G.libera(demo.scontro.mappa, m.x, m.y) || G.copertura(demo.scontro.mappa, [], m, p).livello >= 2) return;
  const r = DEMO.bottone(demo, 'nascondi', { rng: mulberry(1) });
  assert.match(r.messaggio, /Ti vedono/);
  assert.equal(demo.scontro.turno.azione, true);
});

test('Sanità: all\'avvio i PG che vedono un mostro tirano, e la vista mostra la SAN', () => {
  let trovato = false;
  for (let seed = 1; seed <= 20 && !trovato; seed++) {
    const demo = nuova(seed);
    if (demo.log.some((t) => /regge|[Pp]erde \d+ di Eco/.test(t))) trovato = true;
    const v = DEMO.vista(demo);
    assert.ok(v.pg.every((p) => Number.isFinite(p.san) && p.san <= p.sanMax));
  }
  assert.ok(trovato, 'in 20 scontri almeno un tiro di Sanità');
});

test('primo round: tutti i nemici si vedono, anche nel buio', () => {
  const demo = nuova();
  const nem = Object.values(demo.scontro.creature).filter((c) => c.lato === 'mostri' && c.stato === 'attivo');
  const v = DEMO.vista(demo);
  assert.equal(v.pedine.filter((t) => t.tipo === 'mostro').length, nem.length);
});

/* Pietro, 25 dic: «non ho capito quanti movimenti posso fare» */
function arena() {
  const demo = DEMO.avvia({ strato: 0, seed: 7, archetipi: ['muro'], nMostri: 1, cols: 12, rows: 9, rng: mulberry(3) });
  const s = demo.scontro, [p, m] = [Object.values(s.creature).find((c) => c.lato === 'pg'), Object.values(s.creature).find((c) => c.lato !== 'pg')];
  s.mappa.celle = s.mappa.celle.map((r) => r.map(() => 0)); s.mappa.difficile = []; s.oggetti = [];
  Object.assign(p, { x: 1, y: 4, hp: p.hpMax }); s.idx = s.ordine.indexOf(p.id);
  s.turno = { movimento: p.vel, movimentoTot: p.vel, azione: true, bonus: true, attacchiRimasti: 0, disimpegno: false, leggeraUsata: null };
  demo.selezione = null; demo.modo = null;
  return { demo, s, p, m };
}
test('passi: totale del turno, quanti ne restano dopo la mossa, Scatto li aggiunge', () => {
  const { demo, p } = arena();
  const r0 = DEMO.vista(demo).risorse;
  assert.equal(r0.movimento, p.vel); assert.equal(r0.movimentoTot, p.vel);
  assert.match(DEMO.tocca(demo, { x: 1, y: 6 }).messaggio, new RegExp(`^2 passi, poi te ne restano ${p.vel - 2}\\.`));
  DEMO.tocca(demo, { x: 1, y: 6 });
  assert.equal(DEMO.vista(demo).risorse.movimento, p.vel - 2);
  assert.equal(DEMO.vista(demo).risorse.movimentoTot, p.vel);
  DEMO.bottone(demo, 'scatto');
  assert.equal(DEMO.vista(demo).risorse.movimentoTot, 2 * p.vel);
});
test('nemico lontano ma raggiungibile: il primo tocco propone di avvicinarsi, il secondo ci porta accanto', () => {
  const { demo, p, m } = arena();
  Object.assign(m, { x: 1 + p.vel, y: 4 });
  p.attacchi = p.attacchi.filter((a) => a.tipo === 'mischia'); p.incantesimi = [];
  const t = DEMO.tocca(demo, { x: m.x, y: m.y }).messaggio;
  assert.match(t, /è lontano\. Con \d+ pass/);
  assert.equal(demo.selezione.tipo, 'muovi');
  DEMO.tocca(demo, { x: m.x, y: m.y });
  assert.equal(G.distanza(p, m), 1);
  assert.ok(demo.scontro.turno.azione, 'l\'azione resta: ci si è solo avvicinati');
});
test('casella troppo lontana: dice quanti passi servono e se basta Scatto', () => {
  const { demo, p, m } = arena();
  Object.assign(m, { x: 11, y: 0 });
  assert.equal(DEMO.tocca(demo, { x: 1 + p.vel + 1, y: 4 }).messaggio, `Servono ${p.vel + 1} passi, te ne restano ${p.vel}. Con Scatto ci arrivi.`);
});
