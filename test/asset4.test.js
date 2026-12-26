/* Asset montati da scripts/asset/importa.py: elenco generato dai dati del gioco e file sul disco. */
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const D = require('../js/asset4.js'), E = require('../scripts/asset/elenco.js'), art = (f) => fs.existsSync(path.join(__dirname, '../art', f));
const { voci } = E.elenco();

test('tutto quello che risulta montato è davvero sul disco e il gioco lo conosce', () => {
  const noti = { has: (n) => voci.some((v) => v.id === n) || /^(generici\/[a-z]+-(uomo|donna)-[a-z]+|em_[a-z]+|pg_[a-z_]+)$/.test(n) }; // razze e classi in attesa: montate, non ancora nel gioco
  for (const [n, d] of Object.entries(D.figure)) { assert.ok(noti.has(n), n); for (const l of ['fronte', 'retro']) { assert.ok(art(`scontro/${n}-${l}.webp`), n); assert.ok(d[l].lati > 0.2 && d[l].piede > 0 && d[l].piede < 1, n); } }
  for (const n of D.immagini) { assert.ok(noti.has(n), n); assert.ok(art(n + '.webp'), n); }
  for (const n of D.icone) assert.ok(art(`icone/${n}.svg`), n);
});

test('elenco: ogni nemico, strato, finale e arma speciale ha la sua voce, senza doppioni', () => {
  const ids = voci.map((v) => v.id);
  assert.equal(new Set(ids).size, ids.length);
  const N = require('../js/dnd5e/nemici-v2.js').NEMICI;
  for (const n of Object.values(N)) { assert.ok(ids.includes(n.id), n.id); assert.ok(ids.includes(n.img), n.img); }
  assert.equal(voci.filter((v) => v.tipo === 'strato').length, 12);
  assert.equal(voci.filter((v) => v.gruppo === 'Finali').length, 31);
  assert.equal(voci.filter((v) => v.gruppo === 'Armi speciali').length, Object.keys(require('../js/dnd5e/armi-speciali5e.js').SPECIALI).length);
});

test('l\'oggetto che si usa in ogni strato è chiesto a ChatGPT col nome che il gioco cerca', () => {
  const M = require('../js/mapgen.js'), O = require('../js/dnd5e/stanza5e.js').OGGETTI;
  for (let s = 2; s < 12; s++) {
    const tipi = new Set();
    for (let seed = 1; seed < 12; seed++) for (const o of M.generaStanza({ strato: s, seed, cols: 12, rows: 9 }).oggetti || []) tipi.add(o.tipo);
    const r = E.RICETTE[s];
    assert.deepEqual([...tipi], [r.si_usa.replace(/-/g, '_')], r.nome);
    assert.ok(O[[...tipi][0]]);
    assert.equal(r.oggetti[r.si_usa][0], 'blocco2', r.nome); // disponi() lo cerca lì
    assert.match(E.prompt(s + 1), new RegExp(r.si_usa + ':.*deve esserci'));
  }
});

test('richieste per ChatGPT: strati 3-12, un oggetto almeno per ogni uso, nomi che l\'importatore riconosce', () => {
  const ids = new Set(voci.map((v) => v.id));
  for (let n = 3; n <= 12; n++) {
    const usi = new Set(Object.values(E.RICETTE[n - 1].oggetti).map((o) => o[0]));
    for (const u of Object.keys(E.USI)) assert.ok(usi.has(u), n + ' ' + u);
    const p = E.prompt(n);
    assert.ok(!p.includes('undefined'), 'descrizione mancante ' + n);
    for (const [, f] of p.matchAll(/([a-z0-9_-]+)-(?:fronte|retro)\.png/g)) assert.ok(ids.has(f), f);
    for (const [, f] of p.matchAll(/\b((?:nemico|m)_[a-z0-9_]+)\.png/g)) assert.ok(ids.has(f), f);
  }
});

test('ambientazioni: ogni strato da 3 a 12 ha un suolo e una forma suoi, e la richiesta li ripete', () => {
  const tutti = E.ambienti(), visti = { suolo: new Set(), forma: new Set(), luce: new Set() };
  for (let n = 3; n <= 12; n++) {
    const r = E.RICETTE[n - 1], p = E.prompt(n);
    for (const k of ['suolo', 'forma', 'intorno', 'luce']) {
      assert.ok(tutti.includes(r.ambiente[k]), r.nome + ' ' + k);
      assert.ok(p.includes(r.ambiente[k]), r.nome + ' ' + k + ' nella richiesta');
      if (visti[k]) visti[k].add(r.ambiente[k]);
    }
    assert.match(p, /immagine d'insieme/);
    assert.doesNotMatch(p, /PIETRA, PNG|grigi di pietra/);
    assert.doesNotMatch(r.pavimento, /selciato|lastre|lastricato|pavé/);
  }
  for (const k of Object.keys(visti)) assert.equal(visti[k].size, 10);
  assert.match(tutti, /ambiente-03-corvenne\.png/);
  assert.match(tutti, /ambiente-12-il-baratro\.png/);
});
