'use strict';
/* In tanti attorno al tavolo qualcuno tocca sempre un attimo dopo: il suo tocco non deve valere per la scena seguente, né sembrare un guasto. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
globalThis.SQ_DATA = require('../js/data.js');
const NV = require('../js/dnd5e/nemici-v2.js');
const V2 = require('../js/content/campagna_v2.js');
const C = require('../js/campagna.js');
const R5 = require('../js/dnd5e/rules5e.js');

const ctx = {};
vm.createContext(ctx);
for (const f of ['vault_v2_storia', 'png', 'varie']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/content/' + f + '.js'), 'utf8'), ctx);
const A = V2.adatta(ctx.SQ_VAULT_V2, NV);
C.carica({ ...ctx, SQ_STORIA1: { capitoli: A.capitoli, scene: A.scene }, SQ_STORIA2: { capitoli: [], scene: [], finali: A.finali }, SQ_STORIA3: { capitoli: [], scene: [] } });

function tavolo(scena) {
  const S = C.nuova('T');
  ['muro', 'corda', 'muro'].forEach((tipo, i) => {
    const p = R5.creaDaArchetipo(tipo, { id: 'p' + i, owner: 'd' + i, nome: 'Eroe ' + i });
    Object.assign(p, { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 0, zaino: [] });
    C.applica(S, { type: 'unisci', pg: p }, { dev: 'd' + i });
  });
  S.fase = 'mappa';
  S.c.fase = 'scena';
  S.c.scena = scena;
  S.c.cap = 0;
  S.strato = C.CAP[0].strato;
  return S;
}
const manda = (S, i, a) => C.applica(S, { pid: 'p' + i, ...a }, { dev: 'd' + i });

test('un voto toccato nella scena di prima non vale per quella nuova', () => {
  const S = tavolo('c01_anticipo');
  assert.ok(!manda(S, 0, { type: 'voto', da: 'c01_anticipo', v: 0 }));
  assert.deepEqual(S.c.voti, { p0: 0 });
  S.c.voti = {};
  S.c.scena = 'c01_lampade';
  assert.equal(manda(S, 1, { type: 'voto', da: 'c01_anticipo', v: 0 }), 'Gli altri hanno già scelto');
  assert.deepEqual(S.c.voti, {});
});

test('il voto arrivato a scelta fatta dice che cosa è successo', () => {
  const S = tavolo('c01_anticipo');
  for (const i of [0, 1, 2]) manda(S, i, { type: 'voto', da: 'c01_anticipo', v: 0 });
  assert.ok(S.c.esito);
  assert.equal(manda(S, 2, { type: 'voto', da: 'c01_anticipo', v: 1 }), 'Gli altri hanno già scelto');
});

test('due «avanti» insieme: il secondo non fa niente e non dà errore', () => {
  const S = tavolo('c01_anticipo');
  for (const i of [0, 1, 2]) manda(S, i, { type: 'voto', da: 'c01_anticipo', v: 0 });
  assert.ok(!manda(S, 0, { type: 'avanti' }));
  const dove = S.c.scena;
  assert.equal(manda(S, 1, { type: 'avanti' }), 'nulla'); // chi ospita non rimanda niente
  assert.equal(S.c.scena, dove);
});

test('se il copione va avanti durante un controllo a vuoto, gli altri telefoni lo devono sapere', () => {
  const S = tavolo('c01_anticipo');
  assert.equal(C.applica(S, { type: 'tick' }, { dev: 'host' }), 'nulla');
  S.fase = 'citta';
  assert.equal(C.applica(S, { type: 'tick' }, { dev: 'host' }), null);
  assert.equal(S.c.fase, 'citta');
});
