const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const D5 = require('../js/dnd5e/data5e.js');

test('data5e espone 21 razze, 13 classi mappate su emblemi art/ e 5 archetipi', () => {
  assert.equal(Object.keys(D5.RAZZE).length, 21);
  assert.equal(Object.keys(D5.CLASSI).length, 13);
  assert.equal(D5.ARCHETIPI.length, 5);
  assert.equal(Object.keys(D5.CONDIZIONI).length, 14);
  assert.equal(Object.keys(D5.ABILITA).length, 18);
  assert.equal(D5.STRATI_LUCE.length, 12);
  for (const c of Object.values(D5.CLASSI)) {
    assert.ok(c.emblema && c.emblema.startsWith('em_'));
    assert.ok([6, 8, 10, 12].includes(c.dv));
  }
  for (const a of D5.ARCHETIPI) {
    assert.ok(D5.RAZZE[a.razza], `razza mancante: ${a.razza}`);
    assert.ok(D5.CLASSI[a.classe], `classe mancante: ${a.classe}`);
  }
});

test('tabelle Eco, Semi di Paura, Strati Luce e XP livelli rispettano le soglie 5e', () => {
  assert.equal(D5.ECO_FOLLIA_BREVE.length, 6);
  assert.equal(D5.ECO_FOLLIA_LUNGA.length, 6);
  assert.equal(D5.SEMI_PAURA.length, 6);
  assert.deepEqual(D5.XP_LIVELLI, [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000]);

  const luciAttese = [
    'chiara', 'chiara',
    'penombra', 'penombra', 'penombra',
    'buio', 'buio', 'buio', 'buio',
    'buio_eco', 'buio_eco', 'buio_eco'
  ];
  assert.deepEqual(D5.STRATI_LUCE.map((s) => s.strato), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  assert.deepEqual(D5.STRATI_LUCE.map((s) => s.luce), luciAttese);
});

test('riferimenti incrociati di abilità, armi, armature, incantesimi e archetipi sono coerenti', () => {
  const statsValide = new Set(['FOR', 'DES', 'COS', 'INT', 'SAG', 'CAR']);
  for (const ab of Object.values(D5.ABILITA)) {
    assert.ok(statsValide.has(ab.stat), `stat invalida per abilità ${ab.id}: ${ab.stat}`);
  }
  for (const c of Object.values(D5.CLASSI)) {
    assert.ok(statsValide.has(c.statPri), `statPri invalida: ${c.id}`);
    assert.ok(c.statInc === null || statsValide.has(c.statInc), `statInc invalida: ${c.id}`);
    assert.equal(c.ts.length, 2, `2 TS attesi per ${c.id}`);
    for (const t of c.ts) assert.ok(statsValide.has(t), `TS invalido per ${c.id}: ${t}`);
    for (const abId of c.abilitaScelta) {
      assert.ok(D5.ABILITA[abId], `abilità mancante ${abId} in ${c.id}`);
    }
    assert.ok(Array.isArray(c.privilegi) && c.privilegi.length >= 5, `privilegi mancanti in ${c.id}`);
  }
  for (const r of Object.values(D5.RAZZE)) {
    assert.equal(r.vel, ['elfo', 'goliath'].includes(r.id) ? 7 : 6);
    assert.ok([0, 18, 36].includes(r.scurovisione));
    assert.ok(r.bonusHpLivello === 0 || r.bonusHpLivello === 1);
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'art', `pg_${r.skinDefault}.webp`)), `skin mancante: ${r.skinDefault}`);
  }
  for (const c of Object.values(D5.CLASSI)) {
    assert.ok(fs.existsSync(path.join(__dirname, '..', 'art', `${c.emblema}.webp`)), `emblema mancante: ${c.emblema}`);
  }
  const semiSet = new Set(D5.SEMI_PAURA.map((s) => s.id));
  for (const { id, classe, semePaura } of D5.ARCHETIPI) {
    const a = { ...D5.DOTAZIONE[classe], id, semePaura };
    for (const w of a.armi) assert.ok(D5.ARMI[w], `arma mancante in archetipo ${a.id}: ${w}`);
    if (a.armatura) assert.ok(D5.ARMATURE[a.armatura], `armatura mancante in archetipo ${a.id}: ${a.armatura}`);
    for (const sp of a.incantesimi) assert.ok(D5.INCANTESIMI[sp], `incantesimo mancante in archetipo ${a.id}: ${sp}`);
    for (const ab of a.abilita) assert.ok(D5.ABILITA[ab], `abilità mancante in archetipo ${a.id}: ${ab}`);
    assert.ok(semiSet.has(a.semePaura), `semePaura mancante in archetipo ${a.id}: ${a.semePaura}`);
  }
  for (const w of Object.values(D5.ARMI)) {
    assert.ok(Array.isArray(w.danno) && w.danno.length === 2, `danno invalido per arma ${w.id}`);
    assert.ok(statsValide.has(w.stat), `stat invalida per arma ${w.id}`);
    assert.ok(Array.isArray(w.proprieta), `proprieta mancanti per arma ${w.id}`);
  }
  for (const ar of Object.values(D5.ARMATURE)) {
    assert.equal(typeof ar.caBase, 'number', `caBase mancante per armatura ${ar.id}`);
    assert.ok(['leggera', 'media', 'pesante', 'scudo'].includes(ar.tipo), `tipo invalido per armatura ${ar.id}`);
  }
  assert.ok(Object.keys(D5.INCANTESIMI).length >= 35);
});

test('export browser IIFE popola globalThis.SQ_DND5E quando module non è definito', () => {
  const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'dnd5e', 'data5e.js'), 'utf8');
  const sandbox = { globalThis: {} };
  vm.runInNewContext(code, sandbox);
  assert.ok(sandbox.globalThis.SQ_DND5E);
  assert.equal(Object.keys(sandbox.globalThis.SQ_DND5E.RAZZE).length, 21);
});
