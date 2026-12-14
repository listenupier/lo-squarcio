const test = require('node:test');
const assert = require('node:assert/strict');

globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js');
const L5 = require('../js/scontro5e-live.js');
const R5 = require('../js/dnd5e/rules5e.js');
const CB = require('../js/dnd5e/combat5e.js');

let seed = 5;
SQ.rng = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const M = { dev: 'host', master: true };

function pg5(id, owner, arch) {
  const p = R5.creaDaArchetipo(arch, { id, owner, nome: id });
  p.v5e = true; p.genere = 'm'; p.gilda = 'cavatore'; p.lumite = 20; p.zaino = p.zaino || p.equip || [];
  return p;
}
function gruppo(n = 2, v5 = true) {
  const S = SQ.nuovaCampagna('Test');
  const archi = ['muro', 'ombra', 'corda', 'scintilla', 'segnato'];
  for (let i = 0; i < n; i++) {
    const id = 'p' + i, dev = 'd' + i;
    const p = v5 || i > 0 ? pg5(id, dev, archi[i]) : SQ.nuovoPg({ id, owner: dev, nome: id, razza: 'gravano', gilda: 'lanterna' });
    assert.equal(SQ.applica(S, { type: 'unisci', pg: p }, { dev }), null);
  }
  SQ.applica(S, { type: 'scendi', strato: 0 }, M);
  return S;
}
const aTurno = (S) => CB.attivo(S.combat5e.scontro);
const devDi = (S) => S.pgs[aTurno(S).id].owner;

test('scontro 5e parte se tutti i PG sono 5e, con giocatori+1 mostri', () => {
  const S = gruppo(2);
  assert.equal(SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M), null);
  assert.ok(S.combat5e, 'combat5e');
  assert.equal(S.combat, null);
  const mostri = Object.values(S.combat5e.scontro.creature).filter((c) => c.lato !== 'pg');
  assert.equal(mostri.length, 3);
});

test('gruppo misto o vecchio salvataggio: resta il vecchio combattimento', () => {
  const S = gruppo(2, false);
  assert.equal(SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M), null);
  assert.ok(S.combat);
  assert.ok(!S.combat5e);
});

test('lo stato sopravvive a JSON e riprende', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const S2 = JSON.parse(JSON.stringify(S));
  assert.ok(L5.pronto(S2));
  assert.equal(typeof S2.combat5e.scontro.orrore, 'function');
  const v = L5.vista(S2, 'd0');
  assert.ok(v);
});

test('solo il padrone del PG di turno agisce', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const mio = devDi(S);
  const altro = mio === 'd0' ? 'd1' : 'd0';
  assert.equal(SQ.applica(S, { type: 's5e', k: 'bottone', tipo: 'fine' }, { dev: altro }), 'Non è il tuo turno');
  assert.equal(SQ.applica(S, { type: 's5e', k: 'bottone', tipo: 'fine' }, { dev: mio }), null);
});

test('vista: solo chi è di turno ha azioni', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const mio = devDi(S), altro = mio === 'd0' ? 'd1' : 'd0';
  assert.equal(L5.vista(S, mio).tuoTurno, true);
  assert.equal(L5.vista(S, altro).tuoTurno, false);
  assert.deepEqual(L5.vista(S, altro).azioni, []);
});

test('dopo 90 secondi il PG si difende e passa', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const st = S.combat5e;
  const prima = aTurno(S).id;
  const t0 = st.turnoT;
  assert.equal(L5.tick(S, t0 + 1000), 'nulla');
  assert.equal(aTurno(S).id, prima);
  L5.tick(S, t0 + L5.TEMPO_TURNO + 1000);
  assert.notEqual(`${st.scontro.round}:${st.scontro.idx}`, st.turnoK === '' ? '' : null);
  assert.ok(aTurno(S).id !== prima || st.scontro.round > 1);
});

test('vittoria: XP, ritorno al gioco normale, PG in piedi', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const st = S.combat5e;
  for (const c of Object.values(st.scontro.creature)) if (c.lato !== 'pg') { c.hp = 0; c.stato = 'morto'; }
  st.scontro.finito = true; st.scontro.esito = 'vittoria';
  const xp0 = S.pgs.p0.xp;
  SQ._.fine5e(S);
  assert.equal(S.combat5e, null);
  assert.ok(S.pgs.p0.xp > xp0, 'xp');
  assert.equal(S.pgs.p0.stato, 'ok');
});

test('sconfitta: si torna in città, PG recuperati', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const st = S.combat5e;
  for (const c of Object.values(st.scontro.creature)) if (c.lato === 'pg') { c.hp = 0; c.stato = 'a_terra'; }
  st.scontro.finito = true; st.scontro.esito = 'sconfitta';
  SQ._.fine5e(S);
  assert.equal(S.combat5e, null);
  assert.ok(!S.combat);
  assert.ok(S.fase !== 'combattimento');
});

test('PG con Sanità a 0 torna con poca Sanità', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const c = S.combat5e.scontro.creature.p0;
  c.san = 0; c.stato = 'perduto';
  L5.riportaNeiPg(S);
  assert.equal(S.pgs.p0.stato, 'recuperato');
  assert.ok(S.pgs.p0.san >= 5);
});

test('lo stato si clona (BroadcastChannel) e si serializza senza funzioni', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  assert.doesNotThrow(() => structuredClone(S));
  assert.ok(!JSON.stringify(S).includes('function'));
});

test('XP per grado di sfida crescono', () => {
  assert.equal(L5.xpPerGs(1), 200);
  assert.equal(L5.xpPerGs(5), 1800);
  assert.equal(L5.xpPerGs(0.5), 100);
});

test('durante lo scontro: niente nuovo mostro, lascia o unisci', () => {
  const S = gruppo(2);
  SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M);
  const sc = S.combat5e.scontro;
  assert.equal(SQ.applica(S, { type: 'm.nemico', id: 'ratto' }, M), 'Combattimento in corso');
  assert.equal(SQ.applica(S, { type: 'lascia', pid: 'p0' }, { dev: 'd0' }), 'Combattimento in corso');
  assert.equal(S.combat5e.scontro, sc);
});
