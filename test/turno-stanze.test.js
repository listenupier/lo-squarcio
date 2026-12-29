'use strict';
/* Luoghi a stanze: due azioni a testa, muoversi è un'azione, i mostri si eludono; cose da spartire, trovare, passare; passaggio segreto. */
const test = require('node:test');
const assert = require('node:assert/strict');
const ES = require('../js/dnd5e/esplora5e.js');
const RO = require('../js/dnd5e/roba5e.js');
const CB = require('../js/dnd5e/combat5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const L5 = require('../js/scontro5e-live.js');
const DEMO = require('../js/scontro5e-demo.js');
const RV = require('../js/content/ritmo_v2.js');
const { ROBA, INIZIO } = require('../js/content/roba_v2.js');
const { LUOGHI } = require('../js/content/esplora_v2.js');

const TIPI = ['muro', 'ombra', 'corda', 'scintilla', 'segnato', 'muro', 'ombra', 'corda'];
function partita(n, seed = 7) {
  const S = { strato: 0, membri: [], pgs: {}, log: [] };
  for (let i = 0; i < n; i++) {
    const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, livello: 1 });
    Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, nome: p.nome + i });
    S.membri.push(p.id); S.pgs[p.id] = p;
  }
  L5.avvia(S, [['sodd']], 'evento', { seed, variante: RV.OBIETTIVI.c02 });
  return S.combat5e.scontro;
}
const dado = (v) => () => v;
const eroi = (s) => Object.values(s.creature).filter((c) => c.lato === 'pg');
const senzaMazzo = (s) => { s.esplora.roba = []; return s; };
function mostro(s, x, y, id = 'mx') { const m = JSON.parse(JSON.stringify(Object.values(s.esplora.nascosti).flat()[0])); Object.assign(m, { id, x, y, reazione: true, stato: 'attivo' }); s.creature[id] = m; s.ordine.push(id); return m; }
const metti = (s, x, y) => { const c = CB.attivo(s); eroi(s).filter((o) => o !== c).forEach((o, i) => { o.x = 4; o.y = 7 + i; }); c.x = x; c.y = y; return c; };

test('muoversi costa un\'azione e dà i passi; quelli che avanzano restano, anche dopo aver fatto altro', () => {
  const s = senzaMazzo(partita(1)), c = metti(s, 0, 7), corsa = s.turno.corsa;
  assert.equal(CB.passiDisponibili(s, c), corsa * 2); assert.equal(CB.passiVicini(s, c), corsa);
  assert.equal(CB.azione(s, { tipo: 'muovi', a: { x: 2, y: 7 } }).ok, true);
  assert.equal(s.turno.azioni, 1); assert.equal(s.turno.movimento, corsa - 2);
  assert.equal(CB.azione(s, { tipo: 'apri', id: '4' }).ok, true); assert.equal(s.turno.azioni, 0);
  assert.equal(CB.azione(s, { tipo: 'muovi', a: { x: 2, y: 5 } }).ok, true, 'finisce il movimento lasciato a metà');
  assert.equal(CB.azione(s, { tipo: 'apri', id: '2' }).ok, false);
});

test('eludere: chi riesce passa libero, chi fallisce e viene preso perde l\'azione e resta lì, e il mostro ci prova una volta per giro', () => {
  const s = senzaMazzo(partita(1)), c = metti(s, 2, 8), m = mostro(s, 1, 7); c.hp = c.hpMax = 60;
  assert.ok(ES.daEludere(s, c).p > 0 && ES.daEludere(s, c).p <= 1);
  const r = CB.azione(s, { tipo: 'muovi', a: { x: 4, y: 9 } }, { rng: dado(0.99) });
  assert.equal(r.ok, true); assert.deepEqual([c.x, c.y], [4, 9]); assert.equal(m.reazione, true); assert.equal(c.hp, 60);
  Object.assign(c, { x: 2, y: 8, ca: 1 }); Object.assign(s.turno, { azioni: 2, azione: true, movimento: 0, elusi: [] });
  c.ca = 1; const seq = [0.05, 0.9]; let k = 0;
  CB.azione(s, { tipo: 'muovi', a: { x: 4, y: 9 } }, { rng: () => (k < 1 ? seq[k++] : 0.9) });
  assert.deepEqual([c.x, c.y], [2, 8]); assert.ok(c.hp < 60); assert.equal(s.turno.azioni, 1); assert.equal(s.turno.movimento, 0); assert.equal(m.reazione, false);
  assert.equal(ES.daEludere(s, c), null, 'ha già colpito: adesso si passa');
  assert.equal(CB.azione(s, { tipo: 'muovi', a: { x: 4, y: 9 } }).ok, true); assert.deepEqual([c.x, c.y], [4, 9]);
});

test('colpire non chiede di eludere, e si può fare due volte', () => {
  const s = senzaMazzo(partita(1)), c = metti(s, 2, 8), m = mostro(s, 2, 7); m.hp = m.hpMax = 200;
  let n = 0;
  while (CB.azione(s, { tipo: 'attacca', bersaglio: 'mx' }, { rng: dado(0.5) }).ok) n++;
  assert.ok(n >= 2); assert.equal(s.turno.azioni, 0); assert.ok(c);
});

test('un turno salvato con azione e gesto diventa due azioni', () => {
  const s = senzaMazzo(partita(1)), c = metti(s, 0, 7);
  s.turno = { movimento: 3, movimentoTot: 6, azione: true, bonus: true, attacchiRimasti: 0, gesto: true, disimpegno: false };
  assert.equal(CB.passiDisponibili(s, c), 3 + 2 * c.vel); assert.equal(s.turno.azioni, 2); assert.equal('gesto' in s.turno, false);
});

test('all\'inizio ci si spartisce una cosa a testa, gratis; chi non sceglie la riceve a fine giro', () => {
  for (const n of [1, 3, 8]) {
    const s = partita(n), m = RO.mucchio(s);
    assert.equal(m.length, n === 1 ? 4 : Math.max(2, n));
    const c = CB.attivo(s), g = ES.gesti(s, c).filter((x) => x.tipo === 'spartisci');
    assert.equal(g.length, m.length);
    assert.equal(CB.azione(s, { tipo: 'spartisci', id: m[0].id }).ok, true); assert.equal(s.turno.azioni, 2);
    assert.equal(CB.azione(s, { tipo: 'rimetti', id: m[0].id }).ok, true); assert.equal(RO.mucchio(s).length, m.length);
    CB.azione(s, { tipo: 'spartisci', id: m[0].id });
    for (let i = 0; i < 40 && s.round === 1; i++) CB.azione(s, { tipo: 'fine' }, { rng: dado(0.5) });
    assert.equal(RO.mucchio(s).length, 0);
    assert.ok(eroi(s).every((o) => RO.inMano(s, o).length >= 1));
    assert.equal(ES.gesti(s, c).some((x) => ['spartisci', 'rimetti'].includes(x.tipo)), false);
  }
});

test('raccogliere e passare sono la stessa azione, e chi cade lascia tutto a terra', () => {
  const s = partita(2), c = metti(s, 3, 7), o = eroi(s).find((q) => q !== c); s.round = 2;
  s.esplora.roba = [{ id: 'r1', che: 'mannaia', di: null, x: 3, y: 8 }, { id: 'r2', che: 'unguento', di: null, x: 2, y: 7 }];
  assert.equal(CB.azione(s, { tipo: 'prendi', id: '' }).ok, true); assert.equal(s.turno.azioni, 1); assert.equal(RO.inMano(s, c).length, 2);
  assert.equal(CB.azione(s, { tipo: 'passa', id: 'r1.' + o.id }).ok, true); assert.equal(s.turno.azioni, 1, 'scambio già cominciato');
  assert.deepEqual(RO.inMano(s, o).map((r) => r.che), ['mannaia']);
  c.hp = 1;
  assert.equal(CB.azione(s, { tipo: 'usa', id: 'r2' }, { rng: dado(0.5) }).ok, true); assert.ok(c.hp > 1); assert.equal(RO.inMano(s, c).length, 0);
  o.stato = 'privo_di_sensi'; RO.cadono(s, [], { emetti() {} });
  assert.deepEqual([s.esplora.roba[0].di, s.esplora.roba[0].x], [null, o.x]);
});

test('le cose che si portano contano: due dadi, danno, luce', () => {
  const s = senzaMazzo(partita(1)), c = metti(s, 2, 8); mostro(s, 2, 7);
  const p = ES.daEludere(s, c).p; s.esplora.roba = [{ id: 'r1', che: 'grembiule', di: c.id }];
  assert.ok(ES.daEludere(s, c).p > p);
  s.esplora.roba = [{ id: 'r1', che: 'mannaia', di: c.id }];
  assert.equal(RO.forza(s, c, { tipo: 'mischia' }), 2); assert.equal(RO.forza(s, c, { tipo: 'distanza' }), 0);
  for (const [id, D] of Object.entries(ROBA)) { assert.ok(D.n && D.d && D.fa, id); assert.equal(Boolean(D.usa), Boolean(D.testo), id); }
  for (const id of INIZIO.concat(...Object.values(LUOGHI).map((L) => L.roba || []))) assert.ok(ROBA[id], id);
});

test('il passaggio segreto si scopre frugando, porta dall\'altra parte e apre la stanza', () => {
  const s = senzaMazzo(partita(1)), e = s.esplora, V = LUOGHI.cantina_ferri.varco;
  for (const q of [V.a, V.b]) assert.equal(s.mappa.celle[q.y][q.x], 0);
  e.scoperte.push('c', 'd'); e.nascosti = {}; const c = metti(s, 3, 1);
  assert.equal(ES.gesti(s, c).some((g) => g.tipo === 'varco'), false);
  assert.equal(CB.azione(s, { tipo: 'esamina', id: V.punto, fretta: true }, { rng: dado(0.5) }).ok, true); assert.equal(e.varco, true);
  assert.equal(CB.azione(s, { tipo: 'varco', id: '' }).ok, true);
  assert.equal(s.mappa.stanze[c.y][c.x], 'f'); assert.ok(e.scoperte.includes('f'));
});

test('un compagno si tira via dai mostri senza che debba eluderli', () => {
  const s = senzaMazzo(partita(2)), c = metti(s, 0, 9), o = eroi(s).find((q) => q !== c); Object.assign(o, { x: 1, y: 8 }); mostro(s, 2, 7);
  assert.equal(CB.azione(s, { tipo: 'tira', id: o.id }).ok, true);
  assert.ok(Math.max(Math.abs(o.x - 2), Math.abs(o.y - 7)) > 1); assert.equal(s.turno.azioni, 1);
});

test('lo schermo: due azioni in cima, caselle vicine dentro quelle lontane, niente scatto né disimpegno', () => {
  const s = partita(1), v = DEMO.vista({ scontro: s, log: [], eventi: [], selezione: null, modo: null });
  assert.equal(v.risorse.azioni, 2); assert.ok(v.celleVicine.length && v.celleVicine.length <= v.celleMovimento.length);
  const V4 = require('../js/scontro-v4.js');
  assert.ok(V4);
});

test('ogni mostro dichiara chi cerca, il nome cambia quando ci si muove, e poi ci va davvero', () => {
  const IA = require('../js/dnd5e/ia-mostri5e.js');
  const s = senzaMazzo(partita(3)), [a, b, c] = eroi(s), m = mostro(s, 2, 7);
  Object.assign(a, { x: 0, y: 9 }); Object.assign(b, { x: 3, y: 8 }); Object.assign(c, { x: 4, y: 8 });
  m.voglia = 'luce'; c.lume = true; assert.equal(ES.cercato(s, m).id, c.id);
  c.lume = false; a.lume = true; assert.equal(ES.cercato(s, m).id, a.id); assert.equal(IA.scegliBersaglio(s, m).id, a.id);
  m.voglia = 'ferito'; b.hp = 1; assert.equal(ES.cercato(s, m).id, b.id);
  m.voglia = 'vicino'; assert.ok(ES.vista(s).voglie[0].n);
});

test('la prova d\'orrore si vede prima: contro chi, quanto serve, e la moneta dà due dadi', () => {
  const s = senzaMazzo(partita(1)), c = metti(s, 2, 8); s.creature = { [c.id]: c }; assert.equal(ES.provaOrrore(s, c), null);
  const m = mostro(s, 2, 7), x = ES.provaOrrore(s, c); assert.equal(x.cosa, m.nome); assert.ok(x.p > 0 && x.p < 1 && x.cd > 10);
  s.esplora.roba = [{ id: 'r1', che: 'moneta', di: c.id }]; assert.ok(ES.provaOrrore(s, c).p > x.p);
});
