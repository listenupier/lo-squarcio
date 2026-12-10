const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SQ_DND5E = require('../js/dnd5e/data5e.js');
const SQ_RULES5E = require('../js/dnd5e/rules5e.js');
const SQ_MAPGEN = require('../js/mapgen.js');
const SQ_TUTORIAL = require('../js/tutorial.js');

test('SQ_TUTORIAL.STEP contiene 4 step con struttura valida', () => {
  assert.ok(Array.isArray(SQ_TUTORIAL.STEP));
  assert.equal(SQ_TUTORIAL.STEP.length, 4);
  const attese = ['muovi', 'prova', 'attacca', 'lumite_eco'];
  SQ_TUTORIAL.STEP.forEach((s, i) => {
    assert.ok(s.id, `step ${i} ha id`);
    assert.ok(s.titolo, `step ${i} ha titolo`);
    assert.ok(s.istruzione, `step ${i} ha istruzione`);
    assert.ok(s.consiglio, `step ${i} ha consiglio`);
    assert.equal(s.azioneRichiesta, attese[i]);
  });
});

test('avviaTutorial crea mappa 8x6 deterministica, posiziona PG e 2 Ratti di Sentina', () => {
  const pg = SQ_RULES5E.creaDaArchetipo('muro', { nome: 'Iseo' });
  const st1 = SQ_TUTORIAL.avviaTutorial(pg);
  const st2 = SQ_TUTORIAL.avviaTutorial(pg);

  assert.equal(st1.step, 0);
  assert.equal(st1.completato, false);
  assert.equal(st1.mappa.cols, 8);
  assert.equal(st1.mappa.rows, 6);
  assert.deepEqual(st1.mappa.celle, st2.mappa.celle);
  assert.ok(st1.pgPos && Number.isInteger(st1.pgPos.x) && Number.isInteger(st1.pgPos.y));
  assert.equal(st1.nemici.length, 2);
  st1.nemici.forEach((n) => {
    assert.match(n.nome, /Ratto/i);
    assert.ok(n.hp > 0);
    assert.ok(n.ca > 0);
  });
});

test('avanzaStep rifiuta azioni fuori ordine e non completa prematuramente', () => {
  const pg = SQ_RULES5E.creaDaArchetipo('ombra', { nome: 'Lira' });
  let st = SQ_TUTORIAL.avviaTutorial(pg);

  // Step 0 richiede 'muovi', proviamo 'attacca'
  st = SQ_TUTORIAL.avanzaStep(st, 'attacca');
  assert.equal(st.step, 0);
  assert.equal(st.completato, false);
  assert.ok(st.ultimoEsito);
  assert.equal(st.ultimoEsito.ok, false);

  // Proviamo azione sconosciuta
  st = SQ_TUTORIAL.avanzaStep(st, 'azione_inesistente');
  assert.equal(st.step, 0);
  assert.equal(st.completato, false);
  assert.equal(st.ultimoEsito.ok, false);
});

test('avanzaStep completa tutti i 4 step in sequenza con simulazione reale SQ_RULES5E', () => {
  const pg = SQ_RULES5E.creaDaArchetipo('muro', { nome: 'Iseo' });
  let st = SQ_TUTORIAL.avviaTutorial(pg);
  const posIniziale = { ...st.pgPos };

  // Step 0: muovi
  st = SQ_TUTORIAL.avanzaStep(st, 'muovi');
  assert.equal(st.step, 1);
  assert.equal(st.completato, false);
  assert.equal(st.ultimoEsito.ok, true);
  assert.equal(st.ultimoEsito.azione, 'muovi');
  assert.notDeepEqual(st.pgPos, posIniziale);

  // Step 1: prova
  st = SQ_TUTORIAL.avanzaStep(st, 'prova', { rng: () => 0.75 });
  assert.equal(st.step, 2);
  assert.equal(st.completato, false);
  assert.equal(st.ultimoEsito.ok, true);
  assert.equal(st.ultimoEsito.azione, 'prova');
  assert.ok(Number.isInteger(st.ultimoEsito.tiro));
  assert.ok(Number.isInteger(st.ultimoEsito.tot));
  assert.equal(st.ultimoEsito.cd, 10);
  assert.equal(typeof st.ultimoEsito.successo, 'boolean');

  // Step 2: attacca (rng alto per colpire)
  const hpPrima = st.nemici[0].hp;
  st = SQ_TUTORIAL.avanzaStep(st, 'attacca', { rng: () => 0.9 });
  assert.equal(st.step, 3);
  assert.equal(st.completato, false);
  assert.equal(st.ultimoEsito.ok, true);
  assert.equal(st.ultimoEsito.azione, 'attacca');
  assert.equal(st.ultimoEsito.colpito, true);
  assert.ok(st.nemici[0].hp < hpPrima);

  // Step 3: lumite_eco
  st = SQ_TUTORIAL.avanzaStep(st, 'lumite_eco');
  assert.equal(st.completato, true);
  assert.equal(st.ultimoEsito.ok, true);
  assert.equal(st.ultimoEsito.azione, 'lumite_eco');
});

test('export browser IIFE popola globalThis.SQ_TUTORIAL quando module non è definito', () => {
  const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'tutorial.js'), 'utf8');
  const sandbox = {
    globalThis: {},
    SQ_DND5E,
    SQ_RULES5E,
    SQ_MAPGEN
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox);
  assert.ok(sandbox.SQ_TUTORIAL);
  assert.equal(typeof sandbox.SQ_TUTORIAL.avviaTutorial, 'function');
  assert.equal(typeof sandbox.SQ_TUTORIAL.avanzaStep, 'function');
  assert.equal(sandbox.SQ_TUTORIAL.STEP.length, 4);
});
