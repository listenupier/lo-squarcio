const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const D_LEGACY = require('../js/data.js');
const R5 = require('../js/dnd5e/rules5e.js');
const B = require('../js/dnd5e/bridge.js');

function seqRng(values) {
  let i = 0;
  return () => {
    if (i >= values.length) throw new Error(`rng esaurito dopo ${i} chiamate`);
    return values[i++];
  };
}

test('mappaProvaLegacy mappa FOR e AGI (furtivita, rapidita_mano, acrobazia) secondo contesto', () => {
  assert.deepEqual(
    B.mappaProvaLegacy({ stat: 'FOR', cd: 12 }, 'Spezzate la catena a martellate'),
    { stat5e: 'FOR', abilita: 'atletica', cd: 12 }
  );

  assert.deepEqual(
    B.mappaProvaLegacy({ stat: 'AGI', cd: 13 }, 'Sgattaiolate silenziosi lungo il muro in ombra'),
    { stat5e: 'DES', abilita: 'furtivita', cd: 13 }
  );

  assert.deepEqual(
    B.mappaProvaLegacy({ stat: 'AGI', cd: 11 }, 'Sciogliete il nodo e rubate la chiave'),
    { stat5e: 'DES', abilita: 'rapidita_mano', cd: 11 }
  );

  assert.deepEqual(
    B.mappaProvaLegacy({ stat: 'AGI', cd: 12 }, 'Saltate oltre la fessura prima che crolli'),
    { stat5e: 'DES', abilita: 'acrobazia', cd: 12 }
  );
});

test('mappaProvaLegacy mappa MEN (sociali CAR, indagine/religione INT, percezione SAG)', () => {
  assert.deepEqual(
    B.mappaProvaLegacy({ stat: 'MEN', cd: 11 }, 'Parlate e minacciate il sorvegliante'),
    { stat5e: 'CAR', abilita: 'intimidire', cd: 11 }
  );

  assert.deepEqual(
    B.mappaProvaLegacy({ stat: 'MEN', cd: 12 }, 'Mentite con mezza verità al Consiglio'),
    { stat5e: 'CAR', abilita: 'inganno', cd: 12 }
  );

  assert.deepEqual(
    B.mappaProvaLegacy({ stat: 'MEN', cd: 10 }, 'Chiedete e convincete il barcaiolo'),
    { stat5e: 'CAR', abilita: 'persuasione', cd: 10 }
  );

  assert.deepEqual(
    B.mappaProvaLegacy({ stat: 'MEN', cd: 11 }, 'Esaminate il taglio e leggete il registro'),
    { stat5e: 'INT', abilita: 'indagare', cd: 11 }
  );

  assert.deepEqual(
    B.mappaProvaLegacy({ stat: 'MEN', cd: 12 }, 'Pregate davanti all altare e alle campane'),
    { stat5e: 'INT', abilita: 'religione', cd: 12 }
  );

  assert.deepEqual(
    B.mappaProvaLegacy({ stat: 'MEN', cd: 11 }, 'Guardate il buio oltre la piattaforma'),
    { stat5e: 'SAG', abilita: 'percezione', cd: 11 }
  );
});

test('mappaProvaLegacy preserva direttamente statistiche gia 5e', () => {
  assert.equal(B.mappaProvaLegacy({ stat: 'DES', cd: 12 }, '').stat5e, 'DES');
  assert.equal(B.mappaProvaLegacy({ stat: 'COS', cd: 13 }, '').stat5e, 'COS');
  assert.equal(B.mappaProvaLegacy({ stat: 'INT', cd: 12 }, 'Parlate forte').stat5e, 'INT');
  assert.equal(B.mappaProvaLegacy({ stat: 'SAG', cd: 12 }, '').stat5e, 'SAG');
  assert.equal(B.mappaProvaLegacy({ stat: 'CAR', cd: 12 }, '').stat5e, 'CAR');
});

test('risolviProvaScena delega a SQ_RULES5E.provaAbilita e arricchisce il risultato', () => {
  const ombra = R5.creaDaArchetipo('ombra', { id: 'p1', owner: 'u1' });
  // ombra ha DES 17 (+3) e competenza in furtivita (+2) => bonus +5; tiro 0.45 => 10 => tot 15
  const res = B.risolviProvaScena(
    ombra,
    { stat: 'AGI', cd: 15 },
    'Passate in silenzio nell ombra',
    { rng: seqRng([0.45]) }
  );

  assert.equal(res.ok, true);
  assert.equal(res.tiro, 10);
  assert.equal(res.bonus, 5);
  assert.equal(res.tot, 15);
  assert.equal(res.stat5e, 'DES');
  assert.equal(res.abilita, 'furtivita');
  assert.equal(res.cd, 15);
  assert.equal(res.crit, false);
  assert.equal(res.fumble, false);

  // COS preservato senza errori
  const cosRes = B.risolviProvaScena(ombra, { stat: 'COS', cd: 12 }, 'Resistete al gas', { rng: seqRng([0.99]) });
  assert.equal(cosRes.stat5e, 'COS');
  assert.equal(cosRes.ok, true);
  assert.equal(cosRes.crit, true);
});

test('convertiMostroLegacy converte mostri di js/data.js in statblock 5e validi', () => {
  const topo = B.convertiMostroLegacy(D_LEGACY.MOSTRI.topo_sentina, 0);
  assert.equal(topo.nome, 'Topo di sentina');
  assert.equal(topo.strato, 0);
  assert.ok(topo.cr >= 0.25 && topo.cr <= 1);
  assert.ok(topo.ca >= 10);
  assert.equal(topo.hp, 8);
  assert.equal(topo.maxHp, 8);
  assert.equal(topo.vel, 6);
  assert.equal(topo.elite, false);
  assert.equal(topo.eco, 0);
  assert.ok(topo.attacchi.length >= 1);
  assert.equal(topo.attacchi[0].bonus, 2);
  assert.deepEqual(topo.attacchi[0].danno, [1, 4, 1]);

  const appello = B.convertiMostroLegacy(D_LEGACY.MOSTRI.l_appello, 11);
  assert.equal(appello.nome, "L'Appello");
  assert.equal(appello.strato, 11);
  assert.ok(appello.cr >= 8 && appello.cr <= 12);
  assert.ok(appello.ca >= 17);
  assert.equal(appello.hp, 85);
  assert.equal(appello.elite, true);
  assert.equal(appello.abil, 'area');

  // Verifica su tutti i mostri legacy di js/data.js
  for (const [id, m] of Object.entries(D_LEGACY.MOSTRI)) {
    const sb = B.convertiMostroLegacy({ id, ...m }, m.s);
    assert.ok(sb.id, `id mancante per ${id}`);
    assert.ok(sb.ca >= 10, `CA < 10 per ${id}`);
    assert.ok(sb.hp >= 4 && sb.maxHp === sb.hp, `HP invalidi per ${id}`);
    assert.ok(sb.cr >= 0.25 && sb.cr <= 12, `CR fuori range per ${id}: ${sb.cr}`);
    for (const k of ['FOR', 'DES', 'COS', 'INT', 'SAG', 'CAR']) {
      assert.ok(sb.stats[k] >= 1, `stat ${k} invalida per ${id}`);
    }
    assert.ok(Array.isArray(sb.attacchi) && sb.attacchi.length > 0);
  }
});

test('mappaSceltaScena converte sceltaLegacy preservando esiti e mappando prova', () => {
  const sceltaConProva = {
    t: 'Sciogliete il nodo coi denti',
    req: { gilda: 'lame' },
    prova: { stat: 'AGI', cd: 11 },
    ok: { testo: 'Il nodo cede.', xp: 15, vai: 'c1_frammento' },
    ko: { testo: 'Il boia vi vede.', hp: -2, vai: 'c1_frammento' }
  };
  const mappata = B.mappaSceltaScena(sceltaConProva, 'Siete legati in fila sul tavolato.');
  assert.equal(mappata.t, sceltaConProva.t);
  assert.deepEqual(mappata.req, sceltaConProva.req);
  assert.deepEqual(mappata.ok, sceltaConProva.ok);
  assert.deepEqual(mappata.ko, sceltaConProva.ko);
  assert.equal(mappata.prova.stat5e, 'DES');
  assert.equal(mappata.prova.abilita, 'rapidita_mano');
  assert.equal(mappata.prova.cd, 11);

  const sceltaSenzaProva = {
    t: 'Guardate la folla in faccia',
    ok: { testo: 'Nessuno distoglie lo sguardo.', xp: 10, vai: 'c1_frammento' }
  };
  const mappata2 = B.mappaSceltaScena(sceltaSenzaProva, 'Folla silenziosa.');
  assert.equal(mappata2.prova, undefined);
  assert.deepEqual(mappata2.ok, sceltaSenzaProva.ok);
});

test('export browser IIFE popola globalThis.SQ_BRIDGE5E quando module non è definito', () => {
  const dataCode = fs.readFileSync(path.join(__dirname, '..', 'js', 'dnd5e', 'data5e.js'), 'utf8');
  const rulesCode = fs.readFileSync(path.join(__dirname, '..', 'js', 'dnd5e', 'rules5e.js'), 'utf8');
  const bridgeCode = fs.readFileSync(path.join(__dirname, '..', 'js', 'dnd5e', 'bridge.js'), 'utf8');
  const sandbox = { globalThis: {} };
  sandbox.globalThis.globalThis = sandbox.globalThis;
  vm.runInNewContext(dataCode, sandbox);
  vm.runInNewContext(rulesCode, sandbox);
  vm.runInNewContext(bridgeCode, sandbox);
  assert.ok(sandbox.globalThis.SQ_BRIDGE5E);
  assert.equal(
    sandbox.globalThis.SQ_BRIDGE5E.mappaProvaLegacy({ stat: 'FOR', cd: 10 }, '').abilita,
    'atletica'
  );
});
