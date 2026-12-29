'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const FE = require('../js/dnd5e/ferite5e.js');
const ES = require('../js/dnd5e/esplora5e.js');
const T = require('../js/content/ferite_v2.js');
const { LUOGHI } = require('../js/content/esplora_v2.js');
const CB = require('../js/dnd5e/combat5e.js');
const L5 = require('../js/scontro5e-live.js');
const R5 = require('../js/dnd5e/rules5e.js');
const RV = require('../js/content/ritmo_v2.js');

function partita(n, seed = 7) {
  const S = { strato: 0, membri: [], pgs: {}, log: [] };
  for (let i = 0; i < n; i++) {
    const p = Object.assign(R5.creaDaArchetipo(['muro', 'ombra', 'corda', 'scintilla'][i % 4], { id: 'p' + i, livello: 1 }), { v5e: true, stato: 'ok', owner: 'd' + i });
    S.membri.push(p.id); S.pgs[p.id] = p;
  }
  L5.avvia(S, [['sodd']], 'evento', { seed, variante: RV.OBIETTIVI.c02 });
  return S;
}
const campo = (n, seed) => partita(n, seed).combat5e.scontro;
const dado = (v) => () => v;
const metti = (s, x, y) => Object.assign(CB.attivo(s), { x, y });
const spalanca = (s, id, ...stanze) => { const p = s.esplora.porte.find((q) => q.id === id); p.aperta = true; s.mappa.celle[p.y][p.x] = 0; s.esplora.scoperte.push(...stanze); return p; };
const mostro = (s, x, y) => { const m = { ...Object.values(s.esplora.nascosti).flat()[0], id: 'mx', x, y, stato: 'attivo' }; s.creature.mx = m; s.ordine.push('mx'); return m; };
const H = { emetti: (s, ev, e) => ev.push(e) };

test('il corpo: il primo crollo non mette fuori gioco, il secondo sì, e la compagnia continua', () => {
  const s = campo(2), c = CB.attivo(s), ev = [];
  c.hp = 0; c.stato = 'privo_di_sensi';
  assert.equal(FE.danno(s, c, { inflitti: 9 }, false, ev, dado(0.5), H), true);
  assert.equal(c.stato, 'attivo'); assert.equal(c.hp, Math.ceil(c.hpMax / 2)); assert.ok(c.ferite.includes('grave'));
  assert.equal(FE.curabili(c).includes('grave'), false, 'non si toglie con un gesto');
  c.hp = 0; c.stato = 'privo_di_sensi';
  FE.danno(s, c, { inflitti: 9 }, false, ev, dado(0.5), H);
  assert.equal(c.fuori, 'corpo'); assert.notEqual(c.stato, 'attivo');
  assert.equal(CB.controllaFine(s, []), false);
});

test('un colpo forte lascia una ferita con un nome, mai più di due, e le ferite non inchiodano', () => {
  const s = campo(1), c = CB.attivo(s), ev = [];
  for (let i = 0; i < 5; i++) { c.hp = 5; FE.danno(s, c, { inflitti: Math.ceil(c.hpMax * 0.4) }, false, ev, dado(0), H); }
  assert.equal(c.ferite.length, FE.MASSIMO);
  assert.equal(new Set(c.ferite).size, 2);
  c.ferite = ['grave', 'gamba', 'passo']; c.vel = 3;
  CB.azione(s, { tipo: 'fine' }, { rng: dado(0.5) });
  while (CB.attivo(s).id !== c.id) CB.azione(s, { tipo: 'fine' }, { rng: dado(0.5) });
  assert.ok(s.turno.corsa >= 2);
});

test('la mente: chi crolla riceve uno scopo che vede solo lui; al secondo crollo è fuori', () => {
  const S = partita(3), s = S.combat5e.scontro, c = s.creature.p1, ev = [];
  FE.perdi(s, c, 99, ev, dado(0.2), H);
  assert.ok(c.scopo); assert.equal(c.stato, 'attivo'); assert.ok(c.san >= c.sanMax * 0.5);
  assert.ok(!JSON.stringify(ev).includes(FE.scopo(c).testo), 'il registro di tutti non lo dice');
  assert.equal(L5.vista(S, 'd1').scopo.testo, FE.scopo(c).testo);
  assert.equal(L5.vista(S, 'd0').scopo, null);
  assert.ok(!JSON.stringify(L5.vista(S, 'd0')).includes(FE.scopo(c).testo));
  FE.perdi(s, c, 99, ev, dado(0.2), H);
  assert.equal(c.fuori, 'mente');
});

test('gli scopi segreti si possono finire tutti e nessuno chiede di perdere', () => {
  const cose = new Set(['fretta', 'pezzo', 'porta', 'vicino', 'solo']);
  for (const x of T.SCOPI) assert.ok(x.onore || (cose.has(x.conta) && x.serve > 0), x.id);
  assert.ok(T.SCOPI.some((x) => x.da === 1), 'ce n\'è uno anche per chi gioca da solo');
});

test('la paura arriva a ogni giro da un mostro entro tre caselle e in vista, non attraverso una porta chiusa', () => {
  const s = campo(1), c = metti(s, 2, 7);
  mostro(s, 2, 5);
  assert.equal(ES.spavento(s, c), null, 'la porta è chiusa');
  spalanca(s, '4', 'c');
  assert.equal(ES.spavento(s, c).id, 'mx');
  c.y = 9; assert.equal(ES.spavento(s, c), null, 'troppo lontano');
  c.y = 7; c.retti = ['mx']; assert.equal(ES.spavento(s, c), null, 'chi ha retto non lo teme più');
});

test('la paura si può evitare: coprire quella cosa vale per tutti, abbassare gli occhi dà due dadi', () => {
  const s = campo(2), c = metti(s, 8, 5);
  spalanca(s, '4', 'c'); s.esplora.nascosti = {};
  assert.equal(ES.spavento(s, c).id, 'appeso');
  assert.equal(CB.azione(s, { tipo: 'occhi' }).ok, true); assert.equal(c.occhiBassi, true);
  Object.assign(s.turno, { azioni: 2, azione: true });
  assert.equal(CB.azione(s, { tipo: 'copri', id: 'appeso' }).ok, true);
  assert.equal(ES.spavento(s, c), null);
});

test('parlare: ogni domanda una volta sola, alcune si sbloccano, e la prima svela l\'obiettivo', () => {
  const s = campo(1), c = metti(s, 3, 8), e = s.esplora, qui = () => ES.cose(s).find((o) => o.id === 'maestra').domande.map((d) => d.i);
  assert.equal(ES.testo(s), LUOGHI.cantina_ferri.mistero);
  assert.deepEqual(qui(), [0, 1]);
  assert.equal(CB.azione(s, { tipo: 'parla', id: 'maestra', via: 2 }).ok, false);
  assert.equal(CB.azione(s, { tipo: 'parla', id: 'maestra', via: 0 }).ok, true);
  assert.equal(e.capito, true); assert.match(ES.testo(s), /perni/);
  assert.equal(e.punti.filter((p) => p.segnato && p.pieno).length, 1);
  Object.assign(s.turno, { azioni: 2, azione: true });
  assert.equal(CB.azione(s, { tipo: 'parla', id: 'maestra', via: 1 }).ok, true);
  assert.equal(e.indizi, 1); assert.deepEqual(qui(), [2]);
  assert.ok(c);
});

test('un indizio salva la prova mancata di poco, due quella mancata di molto, mai al buio', () => {
  for (const [r, costo] of [[0.3, 1], [0.01, 2]]) {
    const s = campo(1), e = s.esplora, c = metti(s, 1, 1);
    c.stats.INT = 10; c.competenze = [];
    spalanca(s, '4', 'c'); spalanca(s, '2', 'd'); e.nascosti = {};
    assert.equal(CB.azione(s, { tipo: 'esamina', id: 'sacchi' }, { rng: dado(r) }).ok, true);
    assert.equal(ES.salvabile(s, c), null, 'senza indizi no');
    e.indizi = 2;
    assert.equal(ES.salvabile(s, c).costo, costo);
    e.buie = ['d']; assert.equal(ES.salvabile(s, c), null);
    assert.equal(CB.azione(s, { tipo: 'assisti', id: 'd' }).ok, true, 'fare luce');
    assert.equal(CB.azione(s, { tipo: 'indizio' }).ok, true);
    assert.equal(e.indizi, 2 - costo); assert.equal(e.punti.find((p) => p.id === 'sacchi').fatto, true);
  }
});

test('un indizio annulla l\'ultima paura, trauma compreso', () => {
  const s = campo(1), c = CB.attivo(s), san = c.san;
  assert.equal(FE.orrore(s, c, 1, 'la prova', [], dado(0.01), H).ok, false);
  assert.ok(c.san < san); assert.equal(c.ferite.length, 1);
  s.esplora.indizi = 1;
  assert.equal(CB.azione(s, { tipo: 'indizio' }).ok, true);
  assert.equal(c.san, san); assert.equal(c.ferite.length, 0);
});

const poi = (primo, resto) => { let n = 0; return () => (n++ ? resto : primo); }; // sbaglia a eludere, poi il mostro colpisce
test('con un mostro addosso un gesto si può perdere, ma colpire no, e una mossa sbagliata non fa tirare', () => {
  const s = campo(1), c = metti(s, 3, 8);
  mostro(s, 3, 7);
  const r = CB.azione(s, { tipo: 'parla', id: 'maestra', via: 0 }, { rng: poi(0.01, 0.9) });
  assert.equal(r.ok, true); assert.equal(s.turno.azioni, 1);
  assert.equal(s.esplora.capito, false, 'non ha potuto parlare');
  Object.assign(s.turno, { azioni: 2, azione: true });
  assert.equal(CB.azione(s, { tipo: 'copri', id: 'niente' }, { rng: dado(0.01) }).ok, false);
  assert.equal(s.turno.azioni, 2);
  assert.equal(CB.azione(s, { tipo: 'attacca', bersaglio: 'mx' }, { rng: dado(0.5) }).ok, true);
  assert.ok(c);
});

test('uccidere i mostri non chiude il luogo; metterci troppo sì, ed è annunciato', () => {
  const s = campo(1), e = s.esplora;
  mostro(s, 9, 9).stato = 'morto';
  assert.equal(CB.controllaFine(s, []), false);
  const L = LUOGHI.cantina_ferri;
  e.evento = L.eventi.length - 1; e.allarme = Math.round(L.eventi.at(-1).a * e.ritmo) - 1;
  assert.match(ES.allarme(s), /finita/);
  CB.azione(s, { tipo: 'fine' }, { rng: dado(0.5) });
  assert.equal(s.esito, 'sconfitta');
});

test('i segnali piccoli si annunciano un giro prima e colpiscono solo chi è lì', () => {
  const s = campo(2), e = s.esplora;
  spalanca(s, '4', 'c'); e.annuncio = 'ganci';
  assert.match(ES.allarme(s), /ganci falciano il corridoio/);
  const dentro = s.creature.p0, fuori = s.creature.p1; Object.assign(dentro, { x: 0, y: 4 }); Object.assign(fuori, { x: 0, y: 8 });
  const v = [dentro.hp, fuori.hp];
  for (let i = 0; i < 6 && s.round === 1; i++) CB.azione(s, { tipo: 'fine' }, { rng: dado(0.3) });
  assert.ok(dentro.hp < v[0]); assert.equal(fuori.hp, v[1]);
});

test('ferite e scopi reggono il salvataggio; a scontro finito restano sull\'eroe, chi è fuori torna al capitolo dopo', () => {
  let S = partita(2); const c = S.combat5e.scontro.creature.p0;
  FE.perdi(S.combat5e.scontro, c, 20, [], dado(0.2), H); const dopo = c.san;
  c.ferite = ['mano', 'tremito'];
  FE.perdi(S.combat5e.scontro, S.combat5e.scontro.creature.p1, 99, [], dado(0.2), H);
  FE.perdi(S.combat5e.scontro, S.combat5e.scontro.creature.p1, 99, [], dado(0.2), H);
  S = JSON.parse(JSON.stringify(S)); L5.pronto(S);
  L5.riportaNeiPg(S);
  assert.deepEqual(S.pgs.p0.ferite, ['mano', 'tremito']);
  assert.ok(S.pgs.p0.san > dopo, 'metà di quello che ha perso lì torna');
  assert.equal(S.pgs.p1.stato, 'recuperato');
});
