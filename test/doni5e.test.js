// Abilità speciali scelte alla creazione: una volta a giro, gratis, su di sé o su un compagno vicino
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = globalThis.SQ_DATA || require('../js/data.js');
const R5 = require('../js/dnd5e/rules5e.js'), CR = require('../js/dnd5e/creatura5e.js'), CB = require('../js/dnd5e/combat5e.js');
const CO = require('../js/dnd5e/condizioni5e.js'), PV = require('../js/dnd5e/privilegi5e.js'), DN = require('../js/dnd5e/danno5e.js');
const DO = require('../js/dnd5e/doni5e.js'), SQ = require('../js/rules.js');

const mappa = { cols: 12, rows: 12, celle: Array.from({ length: 12 }, () => Array(12).fill(0)) };
const pg = (id, dono) => Object.assign(R5.creaEroe({ id, owner: 'd', nome: id, razza: 'nano', classe: 'guerriero', livello: 1 }), { dono });
function scena(dono) {
  const a = CR.daPg(pg('Ada', dono), { x: 2, y: 2 }), b = CR.daPg(pg('Bea'), { x: 3, y: 2 }), l = CR.daPg(pg('Leo'), { x: 9, y: 9 });
  const m = { ...CR.daPg(pg('Mostro'), { x: 4, y: 2 }), lato: 'mostri', id: 'm', ca: 10, hp: 60, hpMax: 60 };
  const s = CB.creaScontro({ mappa, creature: [a, b, l, m], rng: () => 0.5 });
  s.ordine = ['Ada', 'Bea', 'Leo', 'm']; s.idx = 0;
  s.turno = { movimento: 6, movimentoTot: 6, azione: true, bonus: true, attacchiRimasti: 0 };
  return { s, a: s.creature.Ada, b: s.creature.Bea, l: s.creature.Leo, m: s.creature.m, usa: (chi) => CB.azione(s, { tipo: 'potere', id: dono, bersaglio: chi }, { rng: () => 0.5 }) };
}

test('ogni abilità si usa una volta a giro, senza spendere azione o azione bonus, e solo su chi è vicino', () => {
  for (const d of DO.DONI) {
    const q = scena(d.id), chi = d.nemico ? 'm' : 'Bea';
    if (!d.nemico) assert.equal(q.usa('Leo').ok, false, d.id + ' lontano');
    assert.equal(q.usa(chi).ok, true, d.id);
    assert.ok(q.s.turno.azione && q.s.turno.bonus, d.id);
    assert.equal(q.usa(chi).errore, 'dono_usato', d.id);
    q.s.round++;
    assert.equal(q.usa(chi).ok, true, d.id + ' al giro dopo');
  }
});
test('Un dado in più: due dadi al prossimo tiro, poi si consuma', () => {
  const q = scena('dono_dado'); q.usa('Bea');
  const r = () => DN.fontiVantaggio(q.b, q.m, q.b.attacchi[0], { creature: [] }).vantaggio;
  assert.equal(r(), true); PV.dopoAttacco(q.b, { segni: [] }, q.m); assert.equal(r(), false);
});
test('Fare scudo: +2 alla Difesa, finisce quando ricomincia il turno di chi protegge', () => {
  const q = scena('dono_riparo'); q.usa('Bea');
  assert.equal(DN.tiraAttacco(q.m, q.b, q.m.attacchi[0], { rng: () => 0.5 }).ca, q.b.ca + 2);
  CO.scadenze([q.b], 'inizio', 'Ada'); assert.equal(DO.difesa(q.b), 0);
});
test('Dare il passo: due caselle, subito a sé e al prossimo turno a un compagno', () => {
  const q = scena('dono_passo'); q.usa('Ada'); assert.equal(q.s.turno.movimento, 8);
  const z = scena('dono_passo'); z.usa('Bea'); CB.azione(z.s, { tipo: 'fine' }, { rng: () => 0.5 });
  assert.equal(CB.attivo(z.s).id, 'Bea'); assert.equal(z.s.turno.movimento, z.b.vel + 2);
  CB.azione(z.s, { tipo: 'fine' }, { rng: () => 0.5 }); assert.equal(CO.ha(z.b, 'slancio'), false);
});
test('Voce calma: ridà Sanità senza superare il massimo, toglie la paura, tre volte a scontro', () => {
  const q = scena('dono_voce'); q.b.san = q.b.sanMax - 1; CO.aggiungi(q.b, 'spaventato'); q.usa('Bea');
  assert.equal(q.b.san, q.b.sanMax); assert.equal(CO.ha(q.b, 'spaventato'), false);
  for (let i = 0; i < 2; i++) { q.s.round++; assert.equal(q.usa('Bea').ok, true); }
  q.s.round++; assert.equal(q.usa('Bea').errore, 'potere_finito');
});
test('Punto debole: il primo colpo a segno fa più male e lo consuma; Stringere i denti non si somma', () => {
  const q = scena('dono_debole'); q.usa('m');
  const r = DN.tiraAttacco(q.b, q.m, { ...q.b.attacchi[0], bonus: 30 }, { rng: () => 0.5, creature: [] });
  assert.ok(r.note.some((n) => n.startsWith('Punto debole'))); PV.dopoAttacco(q.b, r, q.m); assert.equal(CO.ha(q.m, 'punto_debole'), false);
  const z = scena('dono_fiato'); z.usa('Bea'); const v = z.b.hpTemp; z.s.round++; z.usa('Bea'); assert.equal(z.b.hpTemp, v);
});
test('la scheda tiene l\'abilità, una inventata si scarta, e si cambia solo al campo', () => {
  const S = SQ.nuovaCampagna('Prova'), p = { ...pg('a', 'dono_dado'), v5e: true };
  assert.equal(SQ.applica(S, { type: 'unisci', pg: p }, { dev: 'd' }), null);
  assert.equal(S.pgs.a.dono, 'dono_dado');
  assert.equal(SQ.pulisciPg ? SQ.pulisciPg({ ...p, dono: 'x' }, 'd').dono : undefined, undefined);
  S.fase = 'stanza'; assert.ok(SQ.applica(S, { type: 'dono', pid: 'a', dono: 'dono_voce' }, { dev: 'd' }));
  S.fase = 'citta'; assert.equal(SQ.applica(S, { type: 'dono', pid: 'a', dono: 'dono_voce' }, { dev: 'd' }), null);
  assert.equal(S.pgs.a.dono, 'dono_voce');
});

test('nella storia non ci sono eroi pronti: si parte dalla creazione, con una delle sei abilità', () => {
  const fs = require('fs'), path = require('path'), leggi = (f) => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
  const ui = leggi('ui.js'), D = require('../js/dnd5e/doni5e.js');
  for (const x of ['rapida:', 'data-u="pronto', 'Eroi pronti', 'EROI_RAPIDI', 'modo:archetipo']) assert.ok(!ui.includes(x), x);
  assert.ok(!leggi('crea-v4.js').includes('pronti'));
  assert.ok(D.def(require('../js/dnd5e/creazione5e.js').aCaso(() => 0.5).dono));
  for (const d of D.DONI) assert.ok(fs.existsSync(path.join(__dirname, `../art/icone/poteri/${d.icona}.svg`)), d.icona);
});
