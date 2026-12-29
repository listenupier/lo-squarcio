'use strict';
/* Turni: a ogni round il gioco sceglie a caso l'ordine degli eroi, uno alla volta; tempo per turno regolabile o spento (Pietro, 29 dicembre). */
const test = require('node:test');
const assert = require('node:assert/strict');
const R5 = require('../js/dnd5e/rules5e.js');
const CB = require('../js/dnd5e/combat5e.js');
const L5 = require('../js/scontro5e-live.js');
const C = require('../js/campagna.js');
const V4 = require('../js/scontro-v4.js');
const { STORIA } = require('../js/content/esplora_v2.js');
const CALMO = 'c04_mattina', NOTTE = 'c04_dogana';

const TIPI = ['muro', 'ombra', 'corda', 'scintilla', 'segnato', 'muro', 'ombra', 'corda'];
function tavolo(n) {
  const S = { strato: 0, membri: [], pgs: {}, log: [], ospite: 'd0', c: { segni: {} } };
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, livello: 2 }); Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, nome: 'Eroe ' + i }); S.membri.push(p.id); S.pgs[p.id] = p; }
  return S;
}
function lotta(n, { seed = 3, luogo, regole } = {}) {
  const S = tavolo(n), d = luogo && Object.values(STORIA).find((x) => x.luogo === luogo);
  if (regole) S.regole = regole;
  L5.avvia(S, d ? d.scontro.map((id) => [id]) : [['sodd']], 'evento', { seed, variante: d ? { tipo: 'esplora', luogo } : null });
  for (const c of Object.values(S.combat5e.scontro.creature)) c.hp = c.hpMax = 4000;
  return S;
}
const eroi = (s) => s.ordine.filter((id) => /^p\d$/.test(id));
const fine = (S) => { const id = CB.attivo(S.combat5e.scontro).id; return L5.applica(S, { k: 'bottone', tipo: 'fine' }, { dev: S.pgs[id].owner }); };
function giri(S, n) {
  const s = S.combat5e.scontro, visti = [];
  while (visti.length < n && !s.finito) {
    const r = s.round, turni = [];
    while (s.round === r && !s.finito) { turni.push(CB.attivo(s).id); assert.equal(fine(S), null); }
    visti.push(turni.join());
  }
  return visti;
}

test('valori di partenza: a caso, 60 secondi; da soli senza tempo', () => {
  assert.equal(C.regola(tavolo(3), 'ordineTurni'), 'caso');
  assert.equal(C.regola(tavolo(3), 'tempoTurno'), 60);
  assert.equal(C.regola(tavolo(1), 'tempoTurno'), 0);
  assert.deepEqual(C.REGOLE.tempoTurno.voci.map((x) => x.v), [0, 30, 45, 60, 90, 120]);
  assert.deepEqual(C.REGOLE.ordineTurni.voci.map((x) => x.v), ['caso', 'insieme']);
});

test('a ogni round tutti giocano una volta, uno alla volta, in ordini diversi', () => {
  for (const [n, luogo] of [[3], [8], [4, NOTTE], [8, NOTTE]]) {
    const S = lotta(n, { luogo }), s = S.combat5e.scontro;
    assert.equal(CB.blocco(s).length, 1);
    const g = giri(S, 6);
    for (const x of g) assert.deepEqual(x.split(',').sort(), eroi(s).slice().sort());
    assert.ok(new Set(g).size > 1, `${n} ${luogo || ''}: ${g.join(' | ')}`);
  }
});

test('stesso seme, stesso ordine: tutti i telefoni e i salvataggi vanno d\'accordo', () => {
  assert.deepEqual(giri(lotta(5), 4), giri(lotta(5), 4));
});

test('i mostri restano dov\'erano nell\'ordine: si mescolano solo gli eroi', () => {
  const S = lotta(4), s = S.combat5e.scontro, posti = () => s.ordine.map((id) => (/^p\d$/.test(id) ? 'e' : id)).join();
  const prima = posti();
  giri(S, 1);
  if (!s.finito) assert.equal(posti(), prima);
});

test('nei luoghi tranquilli ci si muove tutti insieme', () => {
  const S = lotta(4, { luogo: CALMO });
  assert.equal(CB.blocco(S.combat5e.scontro).length, 4);
  for (let i = 3; i >= 0; i--) L5.applica(S, { k: 'bottone', tipo: 'fine' }, { dev: 'd' + i });
  if (!S.combat5e.scontro.finito) assert.equal(CB.blocco(S.combat5e.scontro).length, 4);
});

test('chi ospita cambia le regole; gli altri no, e i valori strani non passano', () => {
  const S = lotta(3, { luogo: NOTTE }), s = S.combat5e.scontro;
  assert.match(C.applica(S, { type: 'regola', k: 'tempoTurno', v: 0 }, { dev: 'd1' }), /ospita/);
  for (const [k, v] of [['tempoTurno', 7], ['tempoTurno', '60'], ['ordineTurni', 'boh'], ['toString', 1], ['__proto__', 1]]) assert.ok(C.applica(S, { type: 'regola', k, v }, { dev: 'd0' }));
  assert.ok(!C.applica(S, { type: 'regola', k: 'ordineTurni', v: 'insieme' }, { dev: 'd0' }));
  assert.equal(CB.blocco(s).length, 1, 'il round in corso non cambia');
  giri(S, 1);
  assert.equal(CB.blocco(s).length, 3);
  C.applica(S, { type: 'regola', k: 'ordineTurni', v: 'caso' }, { dev: 'd0' });
  giri(S, 1);
  assert.equal(CB.blocco(s).length, 1);
});

test('senza tempo nessuno perde il turno; col tempo si passa al secondo giusto', () => {
  const S = lotta(3, { regole: { tempoTurno: 0 } }), st = S.combat5e, chi = CB.attivo(st.scontro).id, t0 = st.turnoT;
  assert.equal(L5.limite(S), Infinity);
  assert.equal(L5.tick(S, t0 + 600000), 'nulla');
  assert.equal(CB.attivo(st.scontro).id, chi);
  st.turnoT = Date.now() - 500000;
  assert.ok(!C.applica(S, { type: 'regola', k: 'tempoTurno', v: 30 }, { dev: 'd0' }));
  assert.ok(Date.now() - st.turnoT < 2000, 'acceso a metà turno, l\'orologio riparte');
  assert.equal(L5.limite(S), 30000);
  const k = st.turnoK;
  assert.equal(L5.tick(S, st.turnoT + 29000), 'nulla');
  L5.tick(S, st.turnoT + 31000);
  assert.notEqual(st.turnoK, k);
});

test('senza tempo, chi si stacca viene giocato dal gioco e il giro va avanti', () => {
  const S = lotta(3, { regole: { tempoTurno: 0 } }), st = S.combat5e, s = st.scontro, id = CB.attivo(s).id, k = st.turnoK;
  let ora = st.turnoT + 20000;
  S.assenti = { [id]: st.turnoT };
  for (let i = 0; i < 40 && st.turnoK === k && !s.finito; i++) L5.tick(S, ora += 2000);
  assert.ok(st.turnoK !== k || s.finito);
});

test('una partita salvata prima di questa regola passa all\'ordine a caso dal round dopo', () => {
  let S = lotta(4, { luogo: NOTTE, regole: { ordineTurni: 'insieme', tempoTurno: 60 } });
  assert.equal(CB.blocco(S.combat5e.scontro).length, 4);
  delete S.regole; delete S.combat5e.scontro.ordineTurni;
  S = JSON.parse(JSON.stringify(S)); L5.pronto(S);
  for (let i = 0; i < 4; i++) fine(S);
  assert.equal(S.combat5e.scontro.round, 2);
  assert.equal(CB.blocco(S.combat5e.scontro).length, 1);
});

test('la striscia dell\'ordine non indovina il round dopo', () => {
  const S = lotta(4, { luogo: NOTTE }), s = S.combat5e.scontro;
  assert.equal(V4.ordine(s).length, 4);
  fine(S);
  assert.equal(V4.ordine(s).length, 3);
  fine(S); fine(S);
  assert.deepEqual(V4.prossimiEroi(s), [], 'dopo l\'ultimo il gioco non ha ancora scelto');
});
