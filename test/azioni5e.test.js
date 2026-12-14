const test = require('node:test');
const assert = require('node:assert/strict');

const CB = require('../js/dnd5e/combat5e.js');
const CO = require('../js/dnd5e/condizioni5e.js');
const G = require('../js/dnd5e/griglia5e.js');

const d20 = (n) => (n - 1) / 20 + 0.01;
const dado = (n, f) => (n - 1) / f + 0.001;
function seqRng(values) {
  let i = 0;
  return () => {
    if (i >= values.length) throw new Error(`rng esaurito dopo ${i} chiamate`);
    return values[i++];
  };
}
function mappaCon(cols, rows, muri = []) {
  const celle = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (const [x, y] of muri) celle[y][x] = 1;
  return { cols, rows, celle };
}
const spada = { id: 'spada', nome: 'Spada', tipo: 'mischia', bonus: 5, danno: [1, 8, 3], tipoDanno: 'tagliente', portata: 1, gittata: null };
const pugnale = { id: 'pugnale', nome: 'Pugnale', tipo: 'mischia', bonus: 5, danno: [1, 4, 3], tipoDanno: 'perforante', portata: 1, gittata: null, leggera: true };
const accetta = { id: 'accetta', nome: 'Accetta', tipo: 'mischia', bonus: 5, danno: [1, 6, 3], tipoDanno: 'tagliente', portata: 1, gittata: null, leggera: true };
const artiglio = { id: 'artiglio', nome: 'Artiglio', tipo: 'mischia', bonus: 3, danno: [1, 6, 1], tipoDanno: 'tagliente', portata: 1, gittata: null };

function creatura(id, lato, x, y, extra = {}) {
  return {
    id, lato, nome: id, x, y, taglia: 'media', vel: 6, ca: 12, hp: 20, hpMax: 20, hpTemp: 0,
    stats: { FOR: 10, DES: 10, COS: 10, SAG: 10 }, livello: 1, classe: lato === 'pg' ? 'guerriero' : undefined,
    attacchi: [lato === 'pg' ? spada : artiglio], resistenze: [], immunita: [], vulnerabilita: [], competenze: [],
    condizioni: [], stato: 'attivo', reazione: true, schivata: false, morte: { successi: 0, fallimenti: 0 },
    ...extra
  };
}
function scontro(creature, iniziative, mappa = mappaCon(8, 6)) {
  return CB.creaScontro({ mappa, creature, rng: seqRng(iniziative.map(d20)) });
}

test('prono: rialzarsi costa metà velocità; strisciare costa il doppio', () => {
  const p = creatura('p', 'pg', 0, 0);
  const m = creatura('m', 'mostri', 7, 5);
  const s = scontro([p, m], [20, 1]);
  CO.aggiungi(p, 'prono');
  assert.equal(CB.azione(s, { tipo: 'muovi', a: { x: 4, y: 0 } }).errore, 'non_raggiungibile');
  assert.equal(CB.azione(s, { tipo: 'muovi', a: { x: 3, y: 0 } }).ok, true);
  assert.equal(s.turno.movimento, 0);
  const q = creatura('q', 'pg', 0, 0);
  const s2 = scontro([q, creatura('m', 'mostri', 7, 5)], [20, 1]);
  CO.aggiungi(q, 'prono');
  assert.equal(CB.azione(s2, { tipo: 'rialzati' }).ok, true);
  assert.equal(s2.turno.movimento, 3);
  assert.equal(CO.ha(q, 'prono'), false);
});

test('afferrare: TS fallito blocca il bersaglio, chi afferra lo trascina a costo doppio; liberarsi', () => {
  const p = creatura('p', 'pg', 2, 2, { stats: { FOR: 16, DES: 10, COS: 10, SAG: 10 } });
  const m = creatura('m', 'mostri', 3, 2);
  const s = scontro([p, m], [20, 1]);
  assert.equal(CB.cdManovra(p), 13);
  const r = CB.azione(s, { tipo: 'afferra', bersaglio: 'm' }, { rng: seqRng([d20(5)]) });
  assert.equal(r.ok, true);
  assert.equal(CO.ha(m, 'afferrato'), true);
  assert.equal(s.turno.azione, false);
  assert.equal(CB.azione(s, { tipo: 'muovi', a: { x: 0, y: 2 } }).ok, true);
  assert.deepEqual([p.x, m.x], [0, 1]);
  assert.equal(s.turno.movimento, 2);
  CB.azione(s, { tipo: 'fine' });
  assert.equal(CB.azione(s, { tipo: 'muovi', a: { x: 1, y: 4 } }).errore, 'velocita_zero');
  const l = CB.azione(s, { tipo: 'liberati' }, { rng: seqRng([d20(15)]) });
  assert.equal(l.ok, true);
  assert.equal(CO.ha(m, 'afferrato'), false);
});

test('afferrare: TS riuscito non afferra; bersaglio di due taglie più grande rifiutato; mostri solo con la manovra in scheda', () => {
  const p = creatura('p', 'pg', 2, 2, { stats: { FOR: 16, DES: 10, COS: 10, SAG: 10 } });
  const m = creatura('m', 'mostri', 3, 2);
  const g = creatura('g', 'mostri', 2, 3, { taglia: 'enorme' });
  const s = scontro([p, m, g], [20, 1, 2]);
  assert.equal(CB.azione(s, { tipo: 'afferra', bersaglio: 'g' }).errore, 'bersaglio_troppo_grande');
  CB.azione(s, { tipo: 'afferra', bersaglio: 'm' }, { rng: seqRng([d20(13)]) });
  assert.equal(CO.ha(m, 'afferrato'), false);
  CB.azione(s, { tipo: 'fine' });
  assert.equal(CB.azione(s, { tipo: 'spingi', bersaglio: 'p', modo: 'prono' }).errore, 'manovra_non_disponibile');
});

test('spingere: a terra oppure indietro di un quadretto; contro un muro non si può spingere indietro', () => {
  const p = creatura('p', 'pg', 2, 2, { stats: { FOR: 16, DES: 10, COS: 10, SAG: 10 }, livello: 5 });
  const m = creatura('m', 'mostri', 3, 2);
  const s = scontro([p, m], [20, 1], mappaCon(8, 6, [[5, 2]]));
  assert.equal(CB.azione(s, { tipo: 'spingi', bersaglio: 'm', modo: 'indietro' }, { rng: seqRng([d20(2)]) }).ok, true);
  assert.equal(m.x, 4);
  assert.equal(CB.azione(s, { tipo: 'muovi', a: { x: 3, y: 2 } }).ok, true);
  assert.equal(CB.azione(s, { tipo: 'spingi', bersaglio: 'm', modo: 'indietro' }).errore, 'spinta_impossibile');
  assert.equal(CB.azione(s, { tipo: 'spingi', bersaglio: 'm', modo: 'prono' }, { rng: seqRng([d20(2)]) }).ok, true);
  assert.equal(CO.ha(m, 'prono'), true);
});

test('due armi: azione bonus con un\'altra arma leggera, senza modificatore al danno', () => {
  const p = creatura('p', 'pg', 2, 2, { attacchi: [pugnale, accetta, spada] });
  const m = creatura('m', 'mostri', 3, 2, { hp: 50, hpMax: 50 });
  const s = scontro([p, m], [20, 1]);
  assert.equal(CB.azione(s, { tipo: 'attacca', bersaglio: 'm', attacco: 'accetta', bonus: true }).errore, 'serve_attacco_leggero');
  CB.azione(s, { tipo: 'attacca', bersaglio: 'm', attacco: 'pugnale' }, { rng: seqRng([d20(15), dado(2, 4)]) });
  assert.equal(m.hp, 50 - 5);
  assert.equal(CB.azione(s, { tipo: 'attacca', bersaglio: 'm', attacco: 'pugnale', bonus: true }).errore, 'serve_altra_arma_leggera');
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'm', attacco: 'accetta', bonus: true }, { rng: seqRng([d20(15), dado(4, 6)]) });
  assert.equal(r.ok, true);
  assert.equal(m.hp, 45 - 4);
  assert.equal(CB.azione(s, { tipo: 'attacca', bersaglio: 'm', attacco: 'accetta', bonus: true }).errore, 'nessuna_azione_bonus');
});

test('aiuto: il prossimo alleato attacca con vantaggio, poi l\'aiuto è consumato', () => {
  const a = creatura('a', 'pg', 2, 2);
  const b = creatura('b', 'pg', 2, 3);
  const m = creatura('m', 'mostri', 3, 2, { hp: 50, hpMax: 50 });
  const s = scontro([a, b, m], [20, 15, 1]);
  assert.equal(CB.azione(s, { tipo: 'aiuto', bersaglio: 'm' }).ok, true);
  CB.azione(s, { tipo: 'fine' });
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'm' }, { rng: seqRng([d20(2), d20(14), dado(1, 8)]) });
  const ev = r.eventi.find((e) => e.tipo === 'attacco');
  assert.equal(ev.tiro.valore, 14);
  assert.ok(ev.motivi.includes('un alleato ti aiuta'));
  assert.equal(CO.ha(m, 'aiuto'), false);
});

test('nascondersi: rifiutato se un nemico ti vede; dietro un muro riesce con 15, dà vantaggio e si perde attaccando', () => {
  const p = creatura('p', 'pg', 0, 0, { stats: { FOR: 10, DES: 14, COS: 10, SAG: 10 } });
  const m = creatura('m', 'mostri', 4, 0, { hp: 50, hpMax: 50 });
  const s = scontro([p, m], [20, 1], mappaCon(8, 6, [[2, 0], [2, 1], [2, 2]]));
  // muro tra i due: copertura totale
  const r = CB.azione(s, { tipo: 'nascondi' }, { rng: seqRng([d20(13)]) });
  assert.equal(r.ok, true);
  assert.equal(CO.ha(p, 'invisibile'), true);
  CB.azione(s, { tipo: 'fine' });
  assert.equal(CO.ha(p, 'invisibile'), true, 'percezione passiva 10 non basta contro 15');
  CB.azione(s, { tipo: 'fine' });
  p.x = 3;
  const a = CB.azione(s, { tipo: 'attacca', bersaglio: 'm' }, { rng: seqRng([d20(3), d20(16), dado(1, 8)]) });
  assert.ok(a.eventi.find((e) => e.tipo === 'attacco').motivi.includes('sei nascosto'));
  assert.equal(CO.ha(p, 'invisibile'), false);

  const q = creatura('q', 'pg', 0, 0);
  const s2 = scontro([q, creatura('m', 'mostri', 4, 0)], [20, 1]);
  assert.equal(CB.azione(s2, { tipo: 'nascondi' }).errore, 'sei_visto');
});

test('nascondersi: un nemico che ti vede con Percezione passiva alta ti trova al suo turno', () => {
  const p = creatura('p', 'pg', 0, 0, { stats: { FOR: 10, DES: 14, COS: 10, SAG: 10 } });
  const m = creatura('m', 'mostri', 4, 0, { stats: { FOR: 10, DES: 10, COS: 10, SAG: 30 } });
  const s = scontro([p, m], [20, 1], mappaCon(8, 6, [[2, 0], [2, 1], [2, 2]]));
  CB.azione(s, { tipo: 'nascondi' }, { rng: seqRng([d20(13)]) });
  m.x = 0;
  m.y = 3;
  const r = CB.azione(s, { tipo: 'fine' });
  assert.ok(r.eventi.some((e) => e.tipo === 'trovato'));
  assert.equal(CO.ha(p, 'invisibile'), false);
});

test('preparare: il PG colpisce da solo il nemico che entra in portata', () => {
  const p = creatura('p', 'pg', 0, 0);
  const m = creatura('m', 'mostri', 4, 0, { hp: 50, hpMax: 50 });
  const s = scontro([p, m], [20, 1]);
  assert.equal(CB.azione(s, { tipo: 'prepara' }).ok, true);
  CB.azione(s, { tipo: 'fine' });
  const r = CB.azione(s, { tipo: 'muovi', a: { x: 1, y: 0 } }, { rng: seqRng([d20(15), dado(2, 8)]) });
  const ev = r.eventi.find((e) => e.tipo === 'preparato');
  assert.ok(ev);
  assert.equal(m.hp, 50 - 5);
  assert.equal(p.reazione, false);
  assert.equal(p.preparato, null);
});

test('incapacitato: niente azioni e niente attacchi di opportunità', () => {
  const p = creatura('p', 'pg', 0, 0);
  const m = creatura('m', 'mostri', 1, 0);
  const s = scontro([p, m], [20, 1]);
  CO.aggiungi(m, 'stordito');
  const r = CB.azione(s, { tipo: 'muovi', a: { x: 0, y: 4 } });
  assert.equal(r.ok, true);
  assert.equal(r.eventi.some((e) => e.tipo === 'opportunita'), false);
  CB.azione(s, { tipo: 'fine' });
  assert.equal(CB.azione(s, { tipo: 'attacca', bersaglio: 'p' }).errore, 'incapacitato');
});

test('concentrazione: chi la mantiene tira COS quando viene colpito', () => {
  const p = creatura('p', 'pg', 0, 0);
  const m = creatura('m', 'mostri', 1, 0);
  const s = scontro([m, p], [20, 1]);
  CO.iniziaConcentrazione(p, { id: 'benedizione' });
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'p' }, { rng: seqRng([d20(15), dado(3, 6), d20(2)]) });
  const ev = r.eventi.find((e) => e.tipo === 'concentrazione');
  assert.ok(ev);
  assert.equal(ev.mantenuta, false);
  assert.equal(p.concentrazione, null);
});

test('PG che si rialza con un 20 al tiro contro la morte resta prono', () => {
  const p = creatura('p', 'pg', 0, 0, { hp: 0, stato: 'privo_di_sensi' });
  const q = creatura('q', 'pg', 0, 2);
  const m = creatura('m', 'mostri', 7, 5);
  const s = scontro([q, p, m], [20, 10, 1]);
  CB.azione(s, { tipo: 'fine' }, { rng: seqRng([d20(20)]) });
  assert.equal(p.stato, 'attivo');
  assert.equal(CO.ha(p, 'prono'), true);
});

test('chi cade per un attacco di opportunità mentre attraversa un alleato finisce in una casella libera', () => {
  const corridoio = mappaCon(4, 3, [[0, 0], [1, 0], [3, 0], [0, 2], [1, 2], [2, 2], [3, 2]]);
  const a = creatura('a', 'pg', 1, 1);
  const b = creatura('b', 'pg', 2, 1, { hp: 1, hpMax: 10 });
  const m = creatura('m', 'mostri', 2, 0);
  const s = scontro([b, a, m], [20, 10, 1], corridoio);
  const r = CB.azione(s, { tipo: 'muovi', a: { x: 0, y: 1 } }, { rng: seqRng([d20(15), dado(5, 6)]) });
  assert.ok(r.eventi.some((e) => e.tipo === 'opportunita'));
  assert.equal(b.stato, 'privo_di_sensi');
  assert.equal(new Set([a, b, m].map((c) => `${c.x},${c.y}`)).size, 3);
  assert.ok(G.libera(corridoio, b.x, b.y));
});

test('revisione: chi si libera può muoversi; afferrato ha svantaggio contro altri; nascosto non subisce opportunità; Aiuto scade anche se l\'aiutante cade', () => {
  const p = creatura('p', 'pg', 2, 2);
  const m = creatura('m', 'mostri', 3, 2, { manovre: ['afferra'], stats: { FOR: 16, DES: 10, COS: 10, SAG: 10 } });
  const s = scontro([m, p], [20, 1]);
  CB.azione(s, { tipo: 'afferra', bersaglio: 'p' }, { rng: seqRng([d20(2)]) });
  CB.azione(s, { tipo: 'fine' });
  assert.equal(CB.azione(s, { tipo: 'liberati' }, { rng: seqRng([d20(20)]) }).ok, true);
  assert.equal(CB.azione(s, { tipo: 'muovi', a: { x: 1, y: 2 } }, { rng: seqRng([d20(1), dado(1, 6)]) }).ok, true);

  const DN = require('../js/dnd5e/danno5e.js');
  const a = creatura('a', 'pg', 0, 0);
  const t = creatura('t', 'mostri', 1, 0);
  CO.aggiungi(a, 'afferrato', { fonte: 'altro' });
  assert.equal(DN.fontiVantaggio(a, t, spada, { creature: [] }).svantaggio, true);

  const n = creatura('n', 'pg', 2, 2);
  const g = creatura('g', 'mostri', 3, 2);
  const s2 = scontro([n, g], [20, 1]);
  CO.aggiungi(n, 'invisibile', { fonte: 'nascondersi', dati: { furtivita: 30 } });
  const r = CB.azione(s2, { tipo: 'muovi', a: { x: 0, y: 2 } });
  assert.equal(r.eventi.some((e) => e.tipo === 'opportunita'), false);

  const h = creatura('h', 'pg', 2, 2);
  const k = creatura('k', 'pg', 2, 3);
  const z = creatura('z', 'mostri', 3, 2);
  const s3 = scontro([h, z, k], [20, 10, 1]);
  CB.azione(s3, { tipo: 'aiuto', bersaglio: 'z' });
  h.stato = 'privo_di_sensi'; h.hp = 0;
  CB.azione(s3, { tipo: 'fine' });
  CB.azione(s3, { tipo: 'fine' }, { rng: seqRng([d20(10)]) });
  CB.azione(s3, { tipo: 'fine' }, { rng: seqRng([d20(10)]) });
  assert.equal(CO.ha(z, 'aiuto'), false);
});
