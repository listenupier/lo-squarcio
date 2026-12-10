const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

const D5 = require('../js/dnd5e/data5e.js');
const R = require('../js/dnd5e/rules5e.js');

function seqRng(values) {
  let i = 0;
  return () => {
    if (i >= values.length) throw new Error(`rng esaurito dopo ${i} chiamate`);
    return values[i++];
  };
}

test('mod, pb e livelloDaXp seguono le formule SRD 5.2', () => {
  assert.equal(R.mod(8), -1);
  assert.equal(R.mod(10), 0);
  assert.equal(R.mod(15), 2);
  assert.equal(R.mod(20), 5);

  assert.equal(R.pb(1), 2);
  assert.equal(R.pb(4), 2);
  assert.equal(R.pb(5), 3);
  assert.equal(R.pb(8), 3);
  assert.equal(R.pb(9), 4);
  assert.equal(R.pb(12), 4);

  assert.equal(R.livelloDaXp(0), 1);
  assert.equal(R.livelloDaXp(299), 1);
  assert.equal(R.livelloDaXp(300), 2);
  assert.equal(R.livelloDaXp(6500), 5);
  assert.equal(R.livelloDaXp(100000), 12);
});

test('tiraD20: vantaggio, svantaggio, annullamento (1 solo tiro), sfinimento, crit e fumble', () => {
  // Vantaggio: tira 2d20 e prende il massimo (0.1 -> 3, 0.7 -> 15)
  const v = R.tiraD20({ vantaggio: true, bonus: 3, rng: seqRng([0.1, 0.7]) });
  assert.deepEqual(v.dadi, [3, 15]);
  assert.equal(v.scelto, 15);
  assert.equal(v.tot, 18);
  assert.equal(v.crit, false);
  assert.equal(v.fumble, false);

  // Svantaggio: tira 2d20 e prende il minimo (0.9 -> 19, 0.0 -> 1)
  const s = R.tiraD20({ svantaggio: true, sfinimento: 2, rng: seqRng([0.9, 0.0]) });
  assert.deepEqual(s.dadi, [19, 1]);
  assert.equal(s.scelto, 1);
  assert.equal(s.tot, -3); // 1 - 2*2
  assert.equal(s.fumble, true);

  // Vantaggio + Svantaggio si annullano: rng chiamato UNA sola volta
  let calls = 0;
  const both = R.tiraD20({
    vantaggio: true,
    svantaggio: true,
    rng: () => { calls++; return 0.99; }
  });
  assert.equal(calls, 1);
  assert.deepEqual(both.dadi, [20]);
  assert.equal(both.scelto, 20);
  assert.equal(both.crit, true);
});

test('tiraDadi raddoppia i dadi sul critico ma non il bonus fisso', () => {
  const norm = R.tiraDadi([2, 6, 3], { rng: seqRng([0.0, 0.99]) });
  assert.deepEqual(norm.tiri, [1, 6]);
  assert.equal(norm.tot, 10);

  const crit = R.tiraDadi([2, 6, 3], { crit: true, rng: seqRng([0.5, 0.5, 0.5, 0.5]) });
  assert.equal(crit.tiri.length, 4);
  assert.equal(crit.tot, 19); // 4*4 + 3
});

test('creaDaArchetipo, calcolaCA e hpMax per tutte le armature e difese speciali', () => {
  const muro = R.creaDaArchetipo('muro', { id: 'p1', owner: 'u1', nome: 'Bram' });
  assert.equal(muro.nome, 'Bram');
  assert.equal(muro.livello, 1);
  // Cotta di maglia (16) + Scudo (+2) = 18
  assert.equal(R.calcolaCA(muro), 18);
  // Nano (+1/lv) + Guerriero (d10) + COS 16 (+3) = 10 + 3 + 1 = 14
  assert.equal(R.hpMax(muro), 14);
  assert.equal(muro.hp, 14);

  // Lv 3 Nano Guerriero: 14 + 2 * (5 + 1 + 3 + 1) = 34
  muro.livello = 3;
  assert.equal(R.hpMax(muro), 34);

  // Media: cap DES a +2
  const corda = R.creaDaArchetipo('corda', { id: 'p2', owner: 'u2' });
  corda.stats.DES = 16; // +3, ma corazza_scaglie (media, 14) limita a +2 + scudo (+2) = 18
  assert.equal(R.calcolaCA(corda), 18);

  // Leggera: cuoio (11) + DES (+3) = 14
  const ombra = R.creaDaArchetipo('ombra', { id: 'p3', owner: 'u3' });
  assert.equal(R.calcolaCA(ombra), 14);

  // Barbaro senza armatura: 10 + DES + COS (+ scudo se presente)
  const barb = R.creaPg({
    id: 'b1', owner: 'u4', nome: 'Krag', razza: 'orco', classe: 'barbaro',
    stats: { FOR: 16, DES: 14, COS: 16, INT: 8, SAG: 10, CAR: 10 },
    scudo: true
  });
  assert.equal(R.calcolaCA(barb), 10 + 2 + 3 + 2);

  // Monaco senza armatura e senza scudo: 10 + DES + SAG; con scudo perde bonus SAG
  const mon = R.creaPg({
    id: 'm1', owner: 'u5', nome: 'Lin', razza: 'umano', classe: 'monaco',
    stats: { FOR: 10, DES: 16, COS: 12, INT: 10, SAG: 16, CAR: 10 },
    scudo: false
  });
  assert.equal(R.calcolaCA(mon), 16);
  mon.scudo = true;
  assert.equal(R.calcolaCA(mon), 15); // 10 + 3 (DES) + 2 (scudo), niente SAG
});

test('provaAbilita e tiroSalvezza applicano competenza e malus Eco su TS mentali', () => {
  const pg = R.creaDaArchetipo('ombra', { id: 'p3', owner: 'u3' });
  // furtivita usa DES (+3) + competenza (+2) = +5
  const ab = R.provaAbilita(pg, 'furtivita', 15, { rng: seqRng([0.45]) }); // d20 = 10 -> tot 15
  assert.equal(ab.ok, true);
  assert.equal(ab.bonus, 5);
  assert.equal(ab.pbApplicato, 2);
  assert.equal(ab.tot, 15);

  // TS SAG (NON competente per ladro, SAG 13 -> +1) con Eco 4 -> -1 stress = bonus 0
  pg.eco = 4;
  const tsSag = R.tiroSalvezza(pg, 'SAG', 12, { rng: seqRng([0.5]) }); // d20 = 11 -> tot 11
  assert.equal(tsSag.bonus, 0);
  assert.equal(tsSag.ok, false);

  // Eco 7 -> -2 su INT/SAG/CAR, ma 0 malus su DES (competente +2, DES +3 => +5)
  pg.eco = 7;
  const tsCar = R.tiroSalvezza(pg, 'CAR', 10, { rng: seqRng([0.5]) }); // CAR 12 (+1) - 2 = -1
  assert.equal(tsCar.bonus, -1);
  const tsDes = R.tiroSalvezza(pg, 'DES', 15, { rng: seqRng([0.45]) }); // 10 + 5 = 15
  assert.equal(tsDes.bonus, 5);
  assert.equal(tsDes.ok, true);
});

test('applicaEco gestisce soglie Follia Breve (4), Lunga + Cicatrice (7), Smarrito (10) e clamp', () => {
  const pg = R.creaDaArchetipo('scintilla', { id: 'p4', owner: 'u4' });
  const r1 = R.applicaEco(pg, 4, { rng: seqRng([0.0]) });
  assert.equal(r1.eco, 4);
  assert.equal(r1.follia.tipo, 'breve');
  assert.equal(r1.cicatrice, 0);
  assert.equal(r1.smarrito, false);

  // Scendere sotto 4 non toglie cicatrice, salire a 7 aggiunge +1 cicatrice e follia lunga
  const r2 = R.applicaEco(pg, 3, { rng: seqRng([0.2]) });
  assert.equal(r2.eco, 7);
  assert.equal(r2.cicatrice, 1);
  assert.equal(r2.follia.tipo, 'lunga');

  // Non può scendere sotto la cicatrice (1)
  const r3 = R.applicaEco(pg, -10);
  assert.equal(r3.eco, 1);

  // A 10 diventa smarrito
  const r4 = R.applicaEco(pg, 12, { rng: seqRng([0.0]) });
  assert.equal(r4.eco, 10);
  assert.equal(r4.smarrito, true);
  assert.equal(pg.stato, 'smarrito');
});

test('verificaLuceStrato applica regole dei 12 strati, scurovisione, torcia e lumite', () => {
  const umano = R.creaDaArchetipo('corda', { id: 'u', owner: '1' }); // scurovisione 0
  const elfo = R.creaDaArchetipo('scintilla', { id: 'e', owner: '2' }); // scurovisione 18

  // Strato 0 (chiara)
  assert.deepEqual(R.verificaLuceStrato(umano, 0, false, false), { accecato: false, svantaggioPercezione: false, ecoExtra: 0 });
  // Strato 2 (penombra): umano ha svantaggio, elfo no
  assert.deepEqual(R.verificaLuceStrato(umano, 2, false, false), { accecato: false, svantaggioPercezione: true, ecoExtra: 0 });
  assert.deepEqual(R.verificaLuceStrato(elfo, 2, false, false), { accecato: false, svantaggioPercezione: false, ecoExtra: 0 });
  // Strato 5 (buio): umano accecato + 1 ecoExtra, elfo svantaggioPercezione
  assert.deepEqual(R.verificaLuceStrato(umano, 5, false, false), { accecato: true, svantaggioPercezione: true, ecoExtra: 1 });
  assert.deepEqual(R.verificaLuceStrato(elfo, 5, false, false), { accecato: false, svantaggioPercezione: true, ecoExtra: 0 });
  // Torcia in buio (strato 5) illumina completamente
  assert.deepEqual(R.verificaLuceStrato(umano, 5, false, true), { accecato: false, svantaggioPercezione: false, ecoExtra: 0 });
  // Strato 9 (buio_eco): scurovisione inefficace -> accecato + ecoExtra 1
  assert.deepEqual(R.verificaLuceStrato(elfo, 9, false, false), { accecato: true, svantaggioPercezione: true, ecoExtra: 1 });
  // Torcia in buio_eco: niente accecamento né ecoExtra, ma svantaggioPercezione
  assert.deepEqual(R.verificaLuceStrato(elfo, 9, false, true), { accecato: false, svantaggioPercezione: true, ecoExtra: 0 });
  // Lumite penetra tutto incluso buio_eco
  assert.deepEqual(R.verificaLuceStrato(umano, 11, true, false), { accecato: false, svantaggioPercezione: false, ecoExtra: 0 });
});

test('riposoBreve e riposoLungo curano PF, dadi vita, sfinimento ed Eco rispettando cicatrici', () => {
  const pg = R.creaDaArchetipo('muro', { id: 'p1', owner: 'u1' }); // hpMax 14, dv 10, COS +3
  pg.hp = 4;
  pg.eco = 3;
  pg.cicatrice = 1;
  const rb = R.riposoBreve(pg, 1, { rng: seqRng([0.4]) }); // 1d10=5 + 3 = 8
  assert.equal(rb.dadiUsati, 1);
  assert.equal(rb.curati, 8);
  assert.equal(rb.ecoRimossa, 1);
  assert.equal(pg.hp, 12);
  assert.equal(pg.eco, 2);
  assert.equal(pg.dadiVitaDisp, 0);

  // Riposo lungo fallisce senza luogo sicuro o senza razione
  const failLoc = R.riposoLungo(pg, { haRazione: true, luogoSicuro: false });
  assert.equal(failLoc.ok, false);
  const failRaz = R.riposoLungo(pg, { haRazione: false, luogoSicuro: true });
  assert.equal(failRaz.ok, false);

  pg.sfinimento = 2;
  const rl = R.riposoLungo(pg, { haRazione: true, luogoSicuro: true });
  assert.equal(rl.ok, true);
  assert.equal(rl.curati, 2);
  assert.equal(rl.sfinimentoRimosso, 1);
  assert.equal(rl.ecoRimossa, 1); // da 2 a cicatrice 1
  assert.equal(pg.hp, 14);
  assert.equal(pg.sfinimento, 1);
  assert.equal(pg.eco, 1);
  assert.equal(pg.dadiVitaDisp, 1);
});

test('tsMorte gestisce successi, fallimenti, 1 naturale (2 fallimenti) e 20 naturale (1 PF)', () => {
  const pg = R.creaDaArchetipo('corda', { id: 'p2', owner: 'u2' });
  pg.hp = 0;
  pg.stato = 'privo_di_sensi';

  const r1 = R.tsMorte(pg, { rng: seqRng([0.0]) }); // 1 -> 2 fallimenti
  assert.equal(r1.fallimenti, 2);
  assert.equal(r1.stato, 'privo_di_sensi');

  const r2 = R.tsMorte(pg, { rng: seqRng([0.99]) }); // 20 -> rialzato a 1 PF
  assert.equal(r2.rialzato, true);
  assert.equal(r2.stato, 'attivo');
  assert.equal(pg.hp, 1);

  pg.hp = 0;
  pg.stato = 'privo_di_sensi';
  R.tsMorte(pg, { rng: seqRng([0.5]) }); // 11 -> 1 succ
  R.tsMorte(pg, { rng: seqRng([0.5]) }); // 11 -> 2 succ
  const r3 = R.tsMorte(pg, { rng: seqRng([0.5]) }); // 11 -> 3 succ = stabilizzato
  assert.equal(r3.stato, 'stabilizzato');

  pg.morte = { successi: 0, fallimenti: 0 };
  pg.stato = 'privo_di_sensi';
  R.tsMorte(pg, { rng: seqRng([0.0]) }); // 2 fail
  const r4 = R.tsMorte(pg, { rng: seqRng([0.1]) }); // 3 fail = morto
  assert.equal(r4.stato, 'morto');
});

test('distanzaGriglia (Chebyshev) e attaccoArma (colpito, critico, fumble)', () => {
  assert.equal(R.distanzaGriglia({ x: 2, y: 3 }, { x: 5, y: 4 }), 3);
  assert.equal(R.distanzaGriglia({ x: 0, y: 0 }, { x: 4, y: 4 }), 4);

  const att = R.creaDaArchetipo('muro', { id: 'p1', owner: 'u1' }); // FOR +3, PB +2 => +5
  const bersaglio = { ca: 15 };

  // Tiro 10 + 5 = 15 -> colpisce, 1d8 (5) + 3 = 8
  const hit = R.attaccoArma(att, bersaglio, 'ascia_battaglia', { rng: seqRng([0.45, 0.5]) });
  assert.equal(hit.colpito, true);
  assert.equal(hit.crit, false);
  assert.equal(hit.danni, 8);
  assert.equal(hit.tipoDanno, 'tagliente');

  // Tiro 20 -> critico (2d8 + 3)
  const crit = R.attaccoArma(att, bersaglio, 'ascia_battaglia', { rng: seqRng([0.99, 0.5, 0.5]) });
  assert.equal(crit.colpito, true);
  assert.equal(crit.crit, true);
  assert.equal(crit.danni, 13); // 5+5+3

  // Tiro 1 -> fumble manca sempre
  const miss = R.attaccoArma(att, { ca: 2 }, 'ascia_battaglia', { rng: seqRng([0.0]) });
  assert.equal(miss.colpito, false);
  assert.equal(miss.fumble, true);
  assert.equal(miss.danni, 0);
});

test('export browser IIFE popola globalThis.SQ_RULES5E quando module non è definito', () => {
  const dataCode = fs.readFileSync(path.join(__dirname, '..', 'js', 'dnd5e', 'data5e.js'), 'utf8');
  const rulesCode = fs.readFileSync(path.join(__dirname, '..', 'js', 'dnd5e', 'rules5e.js'), 'utf8');
  const sandbox = { globalThis: {} };
  sandbox.globalThis.globalThis = sandbox.globalThis;
  vm.runInNewContext(dataCode, sandbox);
  vm.runInNewContext(rulesCode, sandbox);
  assert.ok(sandbox.globalThis.SQ_RULES5E);
  assert.equal(sandbox.globalThis.SQ_RULES5E.mod(14), 2);
});

test('SQ.applica unisci preserva razza, classe, stats e campi 5e di un PG 5e', () => {
  const SQ = require('../js/rules.js');
  const S = SQ.nuovaCampagna('Test 5e');
  const pg5e = {
    ...R.creaDaArchetipo('ombra', { id: 'pg5e_1', owner: 'dev1', nome: 'Lira' }),
    v5e: true
  };
  assert.equal(pg5e.stato, 'ok');
  const err = SQ.applica(S, { type: 'unisci', pg: pg5e }, { dev: 'dev1' });
  assert.equal(err, null);
  const salvato = S.pgs['pg5e_1'];
  assert.ok(salvato);
  assert.equal(salvato.v5e, true);
  assert.equal(salvato.razza, pg5e.razza);
  assert.equal(salvato.classe, pg5e.classe);
  assert.deepEqual(salvato.stats, pg5e.stats);
  assert.equal(salvato.stato, 'ok');
  assert.equal(salvato.hpMax, pg5e.hpMax);
  assert.equal(SQ.attivi(S).length, 1);
});
