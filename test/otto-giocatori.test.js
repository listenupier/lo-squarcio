// Partite fino a 8 giocatori: posti al tavolo, nemici, mappa, attese.
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js');
const L5 = require('../js/scontro5e-live.js');
const R5 = require('../js/dnd5e/rules5e.js');
const D5 = require('../js/dnd5e/data5e.js');
const DM = require('../js/scontro5e-demo.js');
const G = require('../js/dnd5e/griglia5e.js');
const LV = require('../js/lobby-v4.js');

const ARC = D5.ARCHETIPI.map((a) => a.id);
const eroe = (i) => Object.assign(R5.creaDaArchetipo(ARC[i % ARC.length], { id: 'p' + i, owner: 'd' + i, nome: 'Eroe ' + i }), { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 20, zaino: [] });
function tavolo(n) {
  const S = SQ.nuovaCampagna('Prova');
  for (let i = 0; i < n; i++) assert.equal(SQ.applica(S, { type: 'unisci', pg: eroe(i) }, { dev: 'd' + i }), null, 'giocatore ' + (i + 1));
  return S;
}

test('al tavolo si siedono in 8, il nono resta fuori, chi c\'è già può rientrare', () => {
  assert.equal(SQ.MAX_GIOCATORI, 8);
  assert.equal(LV.POSTI_MAX, 8);
  const S = tavolo(8);
  assert.match(SQ.applica(S, { type: 'unisci', pg: eroe(8) }, { dev: 'd8' }), /pieno/);
  assert.equal(S.membri.length, 8);
  assert.ok(!S.pgs.p8);
  assert.equal(SQ.applica(S, { type: 'unisci', pg: eroe(3) }, { dev: 'd3' }), null);
  assert.equal(S.membri.length, 8);
});

test('scontro da 5 a 8: posti liberi per tutti, eroi e nemici da parti opposte, al massimo 6 nemici', () => {
  const D = [null, { cols: 8, rows: 5 }, { cols: 8, rows: 6 }];
  for (const n of [5, 6, 7, 8]) for (let seed = 1; seed <= 25; seed++) for (const variante of D) {
    const S = tavolo(n);
    S.strato = seed % 12;
    const st = L5.avvia(S, [[require('../js/dnd5e/nemici-v2.js').comuni(S.strato)[0].id]], 'evento', { seed, variante });
    const cs = Object.values(st.scontro.creature), pg = cs.filter((c) => c.lato === 'pg'), nem = cs.filter((c) => c.lato === 'mostri');
    assert.equal(pg.length, n);
    assert.ok(nem.length >= 5 && nem.length <= 6, `${n} giocatori, ${nem.length} nemici`);
    assert.equal(st.scontro.mappa.cols, (variante ? variante.cols : 12) + 2);
  }
});

test('partenza a 8: nessuno sovrapposto o dentro un muro, distanza di almeno 3 caselle fra gli schieramenti', () => {
  const MP = require('../js/mapgen.js');
  for (let seed = 1; seed <= 60; seed++) for (const [cols, rows] of [[14, 9], [12, 9], [12, 8], [10, 6], [10, 7]]) {
    const m = MP.generaStanza({ strato: seed % 12, seed, cols, rows }), occ = new Set();
    const pg = DM.celleLibere(m, m.spawnPg, 8, occ), nem = DM.celleLibere(m, m.spawnMostri, 6, occ);
    assert.equal(pg.length + nem.length, 14);
    for (const c of [...pg, ...nem]) assert.ok(G.libera(m, c.x, c.y));
    assert.ok(Math.min(...pg.flatMap((p) => nem.map((q) => G.distanza(p, q)))) >= 3, `seed ${seed} ${cols}x${rows}`);
  }
});

test('turno: in tanti si aspetta meno prima di passare', () => {
  assert.equal(L5.tempoTurno(1), 90000);
  assert.equal(L5.tempoTurno(4), 90000);
  assert.equal(L5.tempoTurno(5), 60000);
  assert.equal(L5.tempoTurno(8), 60000);
});
