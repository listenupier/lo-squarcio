'use strict';
/* Ogni finale deve poter uscire da una partita vera: i segni usati qui sono solo quelli che le scene lasciano davvero. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const F = require('../js/content/finali_v2.js');
const V2 = require('../js/content/campagna_v2.js');
const NV = require('../js/dnd5e/nemici-v2.js');
const D5 = require('../js/dnd5e/data5e.js');

const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/content/vault_v2_storia.js'), 'utf8'), ctx);
const scene = V2.adatta(ctx.SQ_VAULT_V2, NV).scene;
const segniDi = (e) => [].concat((e && e.segno) || [], (e && e.segni) || []);
const lasciati = new Set(require('../js/content/esplora_v2.js').segni());
for (const s of scene) for (const o of s.scelte || []) for (const e of [o.ok, o.ko]) segniDi(e).forEach((g) => lasciati.add(g));

const ALTRI = ['c05_prigioniero_ceduto', 'c24_sigillo_condiviso', 'c23_nomi_detti',
  'c23_tsathoggua_chiuso', 'c16_maelis_tradita', 'c24_inganno', 'c19_debito_pagato'];
const aperta = (req, g) => !req || ((!req.segno || g[req.segno]) && (!req.nonSegno || !g[req.nonSegno]));

test('i segni che decidono il finale li lascia davvero una scena', () => {
  for (const g of ALTRI) assert.ok(lasciati.has(g), g);
});

test('tutti i 31 finali si raggiungono dalle scelte dell\'ultimo Cancello', () => {
  const nome = scene.find((s) => s.id === 'c24_nome');
  const visti = new Set();
  for (let k = 0; k < 1 << ALTRI.length; k++) {
    const prima = { c22_servi_capiti: 1, c21_nome_bruciato: 1, c03_lumite_intatta: 1, c07_nomi_letti: 1, c09_nome_tenuto: 1, c13_testimone_liberato: 1, c18_nome_pronunciato: 1 };
    ALTRI.forEach((a, i) => { if (k >> i & 1) prima[a] = 1; });
    for (const o of nome.scelte) {
      if (!aperta(o.req, prima)) continue;
      for (const e of [o.ok, o.ko]) {
        if (!e) continue;
        const segni = { ...prima };
        segniDi(e).forEach((g) => { segni[g] = 1; });
        for (const background of D5.BACKGROUND.map((b) => b.id)) for (const [san, n] of [[50, 0], [10, 0], [50, 2]]) {
          const pg = { stato: 'ok', san, background, stigmi: Array(n).fill('x') };
          visti.add(F.selezionaFinale({ membri: ['a'], pgs: { a: pg }, c: { segni } }).n);
        }
      }
    }
  }
  assert.deepStrictEqual(F.FINALI.map((f) => f.n).filter((n) => !visti.has(n)), []);
});
