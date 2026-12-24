/* Il freno sui capi (js/scontro5e-live.js, FRENO): tarato sulla campagna intera, non sullo scontro singolo. */
const test = require('node:test'), assert = require('node:assert/strict');
globalThis.SQ_DATA = require('../js/data.js');
const L = require('../js/scontro5e-live.js'), NV = require('../js/dnd5e/nemici-v2.js'), R5 = require('../js/dnd5e/rules5e.js');
const vitaCapo = (strato, id, n) => {
  const pg = ['muro', 'corda', 'ombra', 'scintilla', 'segnato'].slice(0, n).map((a, i) => Object.assign(R5.creaDaArchetipo(a, { id: 'p' + i, owner: 'd' + i, nome: 'P' + i }), { v5e: true, stato: 'ok', zaino: [] }));
  const st = L.avvia({ strato, membri: pg.map((p) => p.id), pgs: Object.fromEntries(pg.map((p) => [p.id, p])), smarriti: [] }, [[id]], 'evento', { seed: 7 });
  return Object.values(st.scontro.creature).find((c) => c.lato === 'mostri').hpMax;
};
test('da soli e contro i primi due capi il freno non cambia niente', () => {
  for (let s = 0; s < 11; s++) assert.equal(L.freno(s, 'x', 1), 1);
  for (let n = 1; n <= 8; n++) { assert.equal(L.freno(0, 'gruvar', n), 1); assert.equal(L.freno(1, 'dovren', n), 1); }
});
test('il freno non rinforza mai e non scende sotto 0,4', () => {
  for (const id of ['x', 'tsathoggua', 'nyarlathotep', 'yhuun']) for (let s = 0; s < 12; s++) for (let n = 1; n <= 9; n++) { const f = L.freno(s, id, n); assert.ok(f >= 0.4 && f <= 1, `${id} ${s} ${n}: ${f}`); }
});
test('in 4 il capo del quinto strato ha meno vita che senza freno; il boss segue il suo nome', () => {
  const id = NV.capo(4).id, con = vitaCapo(4, id, 4);
  globalThis.SQ_FRENO = {}; const senza = vitaCapo(4, id, 4); delete globalThis.SQ_FRENO;
  assert.ok(con < senza * 0.75 && con > senza * 0.65, `${con} ${senza}`);
  assert.ok(L.freno(11, 'tsathoggua', 5) < 1); assert.equal(L.freno(11, 'nyarlathotep', 5), 1);
});
test('contro Aurgon in 6 e 7 si frena anche la scorta; altrove, e negli scontri senza capo, no', () => {
  assert.ok(L.frenoScorta(5, 7) < 1 && L.frenoScorta(5, 7) >= 0.6); assert.equal(L.frenoScorta(5, 4), 1); assert.equal(L.frenoScorta(4, 7), 1);
  const vita = (ids, f) => { const pg = Array.from({ length: 7 }, (_, i) => Object.assign(R5.creaDaArchetipo(['muro', 'corda', 'ombra'][i % 3], { id: 'p' + i, owner: 'd' + i, nome: 'P' + i }), { v5e: true, stato: 'ok', zaino: [] }));
    if (f) globalThis.SQ_FRENO = f; const st = L.avvia({ strato: 5, membri: pg.map((p) => p.id), pgs: Object.fromEntries(pg.map((p) => [p.id, p])), smarriti: [] }, ids.map((x) => [x]), 'evento', { seed: 7 }); delete globalThis.SQ_FRENO;
    return Object.values(st.scontro.creature).find((c) => c.tipoMostro === 'dolgrim' || /Dolgrim/.test(c.nome)).hpMax; };
  assert.ok(vita(['aurgon', 'dolgrim']) < vita(['aurgon', 'dolgrim'], {}));
  assert.equal(vita(['dolgrim']), vita(['dolgrim'], {}));
});
