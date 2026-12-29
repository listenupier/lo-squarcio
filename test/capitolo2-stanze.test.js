'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const ES = require('../js/dnd5e/esplora5e.js');
const { LUOGHI, STORIA } = require('../js/content/esplora_v2.js');
const L5 = require('../js/scontro5e-live.js');
const DEMO = require('../js/scontro5e-demo.js');
const R5 = require('../js/dnd5e/rules5e.js');

const TIPI = ['muro', 'ombra', 'corda', 'scintilla', 'segnato', 'muro', 'ombra', 'corda'];
function partita(n, luogo, seed = 7, segni = {}) {
  const S = { strato: 0, membri: [], pgs: {}, log: [], c: { segni } };
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, livello: 1 }); Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, nome: p.nome + i }); S.membri.push(p.id); S.pgs[p.id] = p; }
  const d = Object.values(STORIA).find((x) => x.luogo === luogo);
  L5.avvia(S, d.scontro.map((id) => [id]), 'evento', { seed, variante: { tipo: 'esplora', luogo } });
  return S;
}
const finisci = (S) => { const st = S.combat5e, rng = L5.rngDi(st); for (let i = 0; i < 2500 && !st.scontro.finito; i++) { const d = { scontro: st.scontro, log: st.log, eventi: st.eventi, selezione: null, modo: null }; DEMO.giocaAssente(d, rng); DEMO.giocaMostri(d, rng); } return st.scontro; };
/* ---- La campagna ---- */
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js'), C = require('../js/campagna.js'), V2 = require('../js/content/campagna_v2.js'), NV = require('../js/dnd5e/nemici-v2.js');
const ctx = {}; vm.createContext(ctx); for (const f of ['vault_v2_storia', 'png', 'varie']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/content/' + f + '.js'), 'utf8'), ctx);
const A = V2.adatta(ctx.SQ_VAULT_V2, NV); Object.assign(ctx, { SQ_STORIA1: { capitoli: A.capitoli, scene: A.scene }, SQ_STORIA2: { capitoli: [], scene: [], finali: A.finali }, SQ_STORIA3: { capitoli: [], scene: [] } });
function campagna(n = 2) {
  C.carica(ctx); const S = C.nuova('T');
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, owner: 'd' + i, nome: 'P' + i }); Object.assign(p, { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 20, zaino: [] }); C.applica(S, { type: 'unisci', pg: p }, { dev: 'd' + i }); }
  S.c.cap = 1; for (let i = 0; i < n; i++) C.applica(S, { type: 'pronto', pid: 'p' + i }, { dev: 'd' + i });
  return S;
}
const chiudi = (S) => { const s = S.combat5e.scontro; s.finito = true; s.esito = 'vittoria'; SQ._.fine5e(S); C.applica(S, { type: 'tick' }, { dev: 'host' }); };
const vota = (S) => { for (const k of ['0', '1']) C.applica(S, { type: 'voto', pid: 'p' + k, v: C.scelte(S, C.scena(S))[0].i }, { dev: 'd' + k }); };
const passa = (S) => { const v = C.votazione(S); if (v && v.tipo === 'avanti') C.applica(S, { type: 'avanti', pid: 'p0' }, { dev: 'd0' }); else vota(S); };
const dove = (S) => (S.combat5e ? S.combat5e.scontro.esplora?.luogo || 'scontro' : S.c.scena || S.c.fase);


test('la cantina si apre dalla storia, con i suoi sussurri e con le scelte di prima al tavolo', () => {
  const L = LUOGHI.c02_sotto, V = LUOGHI.cantina_ferri; assert.equal(L.scelte.length, V.scelte.length + 1); assert.equal(V.pianta[7][0], 'a', 'quella vecchia non cambia');
  const t = L.scelte[0]; assert.equal(L.pianta[t.y][t.x], 'A');
  for (const x of ['c02_maestra_ascoltata', 'c02_ferri_r1', 'c02_maestra_pietosa', 'c02_inosservati', 'id_arch_pagina']) assert.ok(t.vie.some((v) => v.segno === x), x);
  const S = campagna(); for (let i = 0; i < 6 && !S.combat5e; i++) { if (C.gioco(S)) S.c.giochi = { ...(S.c.giochi || {}), c02_cella: 'bene' }; passa(S); }
  assert.equal(dove(S), 'c02_sotto'); assert.ok(ES.cose(S.combat5e.scontro).some((g) => g.id === 'tavolo'));
  chiudi(S); for (let i = 0; i < 4 && !C.scena(S); i++) passa(S); assert.equal(dove(S), 'c02_diario');
});
test('una partita salvata nella scena vecchia, o a metà della cantina vecchia, continua', () => {
  let S = campagna(); S.combat5e = null; Object.assign(S.c, { dopo: null, ritorno: null, fase: 'scena', scena: 'c02_ferri', voti: {}, esito: null, giochi: { c02_cella: 'bene' } }); S = JSON.parse(JSON.stringify(S));
  assert.ok(C.scelte(S, C.scena(S)).length > 2); for (let i = 0; i < 4 && !S.combat5e; i++) passa(S); assert.equal(dove(S), 'cantina_ferri');
  S = JSON.parse(JSON.stringify(S)); assert.ok(!ES.cose(S.combat5e.scontro).some((g) => g.id === 'tavolo'), 'la scelta è già stata fatta');
  chiudi(S); for (let i = 0; i < 4 && !C.scena(S); i++) passa(S); assert.equal(dove(S), 'c02_diario');
});
test('si vince ancora, in uno, in tre e in otto', () => { for (const n of [1, 3, 8]) { let v = 0; for (let k = 1; k <= 5; k++) v += finisci(partita(n, 'c02_sotto', k * 13)).esito === 'vittoria'; assert.ok(v >= 3, `in ${n}: ${v} su 5`); } });
