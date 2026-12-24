const test = require('node:test');
const assert = require('node:assert/strict');

const CB = require('../js/dnd5e/combat5e.js');

const d20 = (n) => (n - 1) / 20 + 0.01;
const dado = (n, f) => (n - 1) / f + 0.001;
function seqRng(values) {
  let i = 0;
  return () => {
    if (i >= values.length) throw new Error(`rng esaurito dopo ${i} chiamate`);
    return values[i++];
  };
}
const costante = (v) => () => v;

function mappaVuota(cols = 8, rows = 6) {
  return { cols, rows, celle: Array.from({ length: rows }, () => Array(cols).fill(0)) };
}
const spada = { id: 'spada', nome: 'Spada', tipo: 'mischia', bonus: 5, danno: [1, 8, 3], tipoDanno: 'tagliente', portata: 1, gittata: null };
const artiglio = { id: 'artiglio', nome: 'Artiglio', tipo: 'mischia', bonus: 3, danno: [1, 6, 1], tipoDanno: 'tagliente', portata: 1, gittata: null };

function creatura(id, lato, x, y, extra = {}) {
  return {
    id, lato, nome: id, x, y, taglia: 'media', vel: 6, ca: 12, hp: 20, hpMax: 20, hpTemp: 0,
    stats: { DES: 10 }, livello: 1, classe: lato === 'pg' ? 'guerriero' : undefined,
    attacchi: [lato === 'pg' ? spada : artiglio], resistenze: [], immunita: [], vulnerabilita: [],
    condizioni: [], stato: 'attivo', reazione: true, schivata: false, morte: { successi: 0, fallimenti: 0 },
    ...extra
  };
}

// Iniziativa: un d20 per creatura, nell'ordine dell'array
function scontro(creature, iniziative, mappa = mappaVuota()) {
  return CB.creaScontro({ mappa, creature, rng: seqRng(iniziative.map(d20)) });
}

test('iniziativa: ordine decrescente, pareggio per DES poi per id', () => {
  const a = creatura('a', 'pg', 0, 0, { stats: { DES: 10 } });
  const b = creatura('b', 'pg', 0, 1, { stats: { DES: 14 } });
  const m = creatura('m', 'mostri', 7, 5, { stats: { DES: 10 } });
  const z = creatura('z', 'mostri', 7, 4, { stats: { DES: 10 } });
  const s = scontro([a, b, m, z], [15, 13, 5, 15]);
  // a=15, b=13+2=15, m=5, z=15 -> b (DES 14) poi a, z (id) poi m
  assert.deepEqual(s.ordine, ['b', 'a', 'z', 'm']);
  assert.equal(CB.attivo(s).id, 'b');
  assert.equal(s.turno.movimento, 6);
  assert.equal(s.round, 1);
});

test('muovi oltre il movimento o su un alleato: errore e stato invariato', () => {
  const a = creatura('a', 'pg', 0, 0);
  const b = creatura('b', 'pg', 1, 0);
  const m = creatura('m', 'mostri', 7, 5);
  const s = scontro([a, b, m], [20, 10, 1]);
  const prima = JSON.stringify(s);
  assert.equal(CB.azione(s, { tipo: 'muovi', a: { x: 7, y: 0 } }).ok, false);
  assert.equal(CB.azione(s, { tipo: 'muovi', a: { x: 1, y: 0 } }).ok, false);
  assert.equal(JSON.stringify(s), prima);
  const r = CB.azione(s, { tipo: 'muovi', a: { x: 3, y: 0 } });
  assert.equal(r.ok, true);
  assert.equal(s.creature.a.x, 3);
  assert.equal(s.turno.movimento, 3);
});

test('attacchi di opportunità: dentro la portata no, uscirne sì una volta, con Disimpegno no', () => {
  const a = creatura('a', 'pg', 2, 2);
  const m = creatura('m', 'mostri', 3, 2);
  let s = scontro([a, m], [20, 1]);
  // gira intorno al mostro restando adiacente: (2,2)->(2,3)->(3,3)
  const r1 = CB.azione(s, { tipo: 'muovi', a: { x: 3, y: 3 } }, { rng: costante(0.01) });
  assert.equal(r1.ok, true);
  assert.equal(r1.eventi.filter((e) => e.tipo === 'opportunita').length, 0);
  // si allontana: un solo attacco (tiro 1 = manca), poi la reazione è spesa
  const r2 = CB.azione(s, { tipo: 'muovi', a: { x: 3, y: 5 } }, { rng: costante(0.01) });
  assert.equal(r2.eventi.filter((e) => e.tipo === 'opportunita').length, 1);
  assert.equal(s.creature.m.reazione, false);

  s = scontro([creatura('a', 'pg', 2, 2), creatura('m', 'mostri', 3, 2)], [20, 1]);
  assert.equal(CB.azione(s, { tipo: 'disimpegno' }).ok, true);
  const r3 = CB.azione(s, { tipo: 'muovi', a: { x: 0, y: 2 } }, { rng: costante(0.01) });
  assert.equal(r3.eventi.filter((e) => e.tipo === 'opportunita').length, 0);
});

test('attacco di opportunità che abbatte il PG ferma il movimento', () => {
  const a = creatura('a', 'pg', 2, 2, { hp: 2 });
  const m = creatura('m', 'mostri', 3, 2);
  const s = scontro([a, m], [20, 1]);
  const r = CB.azione(s, { tipo: 'muovi', a: { x: 0, y: 2 } }, { rng: seqRng([d20(19), dado(6, 6)]) });
  assert.equal(r.ok, true);
  assert.equal(s.creature.a.stato, 'privo_di_sensi');
  assert.equal(s.creature.a.x, 2);
});

test('guerriero di livello 5: due attacchi con una sola azione, il terzo è rifiutato', () => {
  const a = creatura('a', 'pg', 2, 2, { livello: 5 });
  const m = creatura('m', 'mostri', 3, 2, { hp: 100, hpMax: 100 });
  const s = scontro([a, m], [20, 1]);
  const rng = costante(0.3);
  assert.equal(CB.azione(s, { tipo: 'attacca', bersaglio: 'm' }, { rng }).ok, true);
  assert.equal(s.turno.azione, false);
  assert.equal(CB.azione(s, { tipo: 'attacca', bersaglio: 'm' }, { rng }).ok, true);
  const r3 = CB.azione(s, { tipo: 'attacca', bersaglio: 'm' }, { rng });
  assert.equal(r3.ok, false);
  assert.equal(r3.errore, 'nessuna_azione');
});

test('attacco fuori portata non consuma l\'azione', () => {
  const s = scontro([creatura('a', 'pg', 0, 0), creatura('m', 'mostri', 5, 5)], [20, 1]);
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'm' }, { rng: costante(0.5) });
  assert.equal(r.ok, false);
  assert.equal(r.errore, 'fuori_portata');
  assert.equal(s.turno.azione, true);
});

test('Scatto raddoppia il movimento e consuma l\'azione; Schivata dura fino al prossimo turno', () => {
  const a = creatura('a', 'pg', 0, 0);
  const s = scontro([a, creatura('m', 'mostri', 7, 5)], [20, 1]);
  assert.equal(CB.azione(s, { tipo: 'scatto' }).ok, true);
  assert.equal(s.turno.movimento, 12);
  assert.equal(CB.azione(s, { tipo: 'schivata' }).ok, false);

  const s2 = scontro([creatura('a', 'pg', 0, 0), creatura('m', 'mostri', 7, 5)], [20, 1]);
  CB.azione(s2, { tipo: 'schivata' });
  assert.equal(s2.creature.a.schivata, true);
  CB.azione(s2, { tipo: 'fine' }, { rng: costante(0.5) });
  assert.equal(CB.attivo(s2).id, 'm');
  assert.equal(s2.creature.a.schivata, true);
  CB.azione(s2, { tipo: 'fine' }, { rng: costante(0.5) });
  assert.equal(CB.attivo(s2).id, 'a');
  assert.equal(s2.creature.a.schivata, false);
  assert.equal(s2.round, 2);
});

test('l\'ultimo nemico che cade chiude lo scontro e blocca le mosse successive', () => {
  const a = creatura('a', 'pg', 2, 2, { livello: 5 });
  const m = creatura('m', 'mostri', 3, 2, { hp: 1, hpMax: 1 });
  const s = scontro([a, m], [20, 1]);
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'm' }, { rng: seqRng([d20(15), dado(2, 8)]) });
  assert.equal(r.ok, true);
  assert.equal(s.finito, true);
  assert.equal(s.esito, 'vittoria');
  assert.ok(r.eventi.some((e) => e.tipo === 'fine'));
  const dopo = CB.azione(s, { tipo: 'attacca', bersaglio: 'm' }, { rng: costante(0.5) });
  assert.equal(dopo.errore, 'scontro_finito');
});

test('PG privo di sensi tira contro la morte al suo turno; il mostro morto esce dall\'ordine', () => {
  const a = creatura('a', 'pg', 0, 0, { hp: 0, stato: 'privo_di_sensi' });
  const b = creatura('b', 'pg', 0, 1);
  const m1 = creatura('m1', 'mostri', 7, 5);
  const m2 = creatura('m2', 'mostri', 7, 4, { hp: 1, hpMax: 1 });
  const s = scontro([b, a, m1, m2], [20, 15, 10, 5]);
  assert.equal(CB.attivo(s).id, 'b');
  // b passa: tocca ad a, che tira contro la morte (5 = fallimento) e passa a m1
  const r = CB.azione(s, { tipo: 'fine' }, { rng: seqRng([d20(5)]) });
  assert.ok(r.eventi.some((e) => e.tipo === 'ts_morte' && e.id === 'a'));
  assert.equal(s.creature.a.morte.fallimenti, 1);
  assert.equal(CB.attivo(s).id, 'm1');
  s.creature.m2.stato = 'morto';
  CB.azione(s, { tipo: 'fine' }, { rng: costante(0.5) });
  assert.ok(!s.ordine.includes('m2'));
});

test('sconfitta quando nessun PG resta attivo; chiudi riscrive i PF nel PG originale', () => {
  const ref = { id: 'a', hp: 20, stato: 'ok' };
  const a = creatura('a', 'pg', 2, 2, { hp: 3, ref });
  const m = creatura('m', 'mostri', 3, 2);
  const s = scontro([m, a], [20, 1]);
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'a' }, { rng: seqRng([d20(15), dado(6, 6)]) });
  assert.equal(r.ok, true);
  assert.equal(s.esito, 'sconfitta');
  CB.chiudi(s);
  assert.equal(ref.hp, 0);
  assert.equal(ref.stato, 'privo_di_sensi');
});

test('colpo a vuoto: la grafica sa se è stato parato, schivato o solo sbagliato', () => {
  const sorgente = require('node:fs').readFileSync(require('node:path').join(__dirname, '../js/dnd5e/combat5e.js'), 'utf8');
  const difesaDi = new Function('return ' + sorgente.match(/const difesaDi = (.*);/)[1])();
  assert.equal(difesaDi({ modDes: 1 }, { tot: 15 }), 'parata');
  assert.equal(difesaDi({ modDes: 1 }, { tot: 10 }), 'vuoto');
  assert.equal(difesaDi({ modDes: 1 }, { tot: 15, fumble: true }), 'vuoto');
  assert.equal(difesaDi({ modDes: 1, schivata: true }, { tot: 15 }), 'schivata');
});

test('colpo mancato: la frase dice la soglia vera, non solo la Classe Armatura della scheda', () => {
  // Velocità: +2. Tiro 9 + 5 = 14, che supera 12 ma serviva 15
  const m = creatura('m', 'mostri', 3, 2, { ca: 13, condizioni: [{ id: 'velocizzato', fonte: 'x' }] });
  let s = scontro([creatura('a', 'pg', 2, 2), m], [20, 1]);
  let r = CB.azione(s, { tipo: 'attacca', bersaglio: 'm' }, { rng: seqRng([d20(9)]) });
  let ev = r.eventi.find((e) => e.a === 'm');
  assert.equal(ev.colpito, false);
  assert.equal(ev.testo, 'a manca m: fa 14, serviva almeno 15 (Classe Armatura 13, più 2 per ripari e protezioni).');
  s = scontro([creatura('a', 'pg', 2, 2), creatura('m', 'mostri', 3, 2)], [20, 1]);
  r = CB.azione(s, { tipo: 'attacca', bersaglio: 'm' }, { rng: seqRng([d20(3)]) });
  ev = r.eventi.find((e) => e.a === 'm');
  assert.equal(ev.testo, 'a manca m: fa 8, serviva almeno 12 (la sua Classe Armatura).');
});
