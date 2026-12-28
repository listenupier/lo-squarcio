/* Chi si stacca dal tavolo (26 dicembre 2026): rientra nel suo eroe anche a metà scontro, e intanto nessuno lo aspetta */
const test = require('node:test'), assert = require('node:assert/strict');
globalThis.SQ_DATA = require('../js/data.js');
const vm = require('vm'), fs = require('fs'), path = require('path');
const SQ = require('../js/rules.js'), C = require('../js/campagna.js'), R5 = require('../js/dnd5e/rules5e.js'), D5 = require('../js/dnd5e/data5e.js'), CB = require('../js/dnd5e/combat5e.js'), L5 = require('../js/scontro5e-live.js'), NV = require('../js/dnd5e/nemici-v2.js'), V2 = require('../js/content/campagna_v2.js');
const ctx = {}; vm.createContext(ctx);
for (const f of ['vault_v2_storia', 'png', 'varie']) vm.runInContext(fs.readFileSync(path.join(__dirname, `../js/content/${f}.js`), 'utf8'), ctx);
const A = V2.adatta(ctx.SQ_VAULT_V2, NV);
ctx.SQ_STORIA1 = { capitoli: A.capitoli, scene: A.scene }; ctx.SQ_STORIA2 = { capitoli: [], scene: [], finali: A.finali }; ctx.SQ_STORIA3 = { capitoli: [], scene: [] };
C.carica(ctx);

const ARC = D5.ARCHETIPI.map((a) => a.id);
const pg = (i, extra) => Object.assign(R5.creaDaArchetipo(ARC[i % ARC.length], { id: 'p' + i, owner: 'd' + i, nome: 'Eroe' + i }), { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 20, zaino: [] }, extra);
function tavolo(n) { const S = C.nuova('Prova'); for (let i = 0; i < n; i++) assert.equal(C.applica(S, { type: 'unisci', pg: pg(i) }, { dev: 'd' + i }), null); return S; }
function lotta(n, seed = 3) { const S = tavolo(n); L5.avvia(S, [[NV.comuni(0)[0].id]], 'evento', { seed }); return S; }
const via = (S, i, fa = 60000) => { S.assenti = { ...(S.assenti || {}), ['p' + i]: Date.now() - fa }; };
const tick = (S) => C.applica(S, { type: 'tick' }, { dev: 'host' });
const chi = (S) => CB.attivo(S.combat5e.scontro).id;

test('a metà scontro un altro telefono riprende l\'eroe di chi si è staccato, e gioca subito', () => {
  const S = lotta(3), id = chi(S), i = +id.slice(1);
  S.assenti = {};
  assert.equal(C.applica(S, { type: 'riprendi', pid: id }, { dev: 'nuovo' }), 'Lo sta giocando un altro telefono');
  via(S, i, 1000);
  assert.equal(C.applica(S, { type: 'riprendi', pid: id }, { dev: 'nuovo' }), null);
  assert.equal(S.pgs[id].owner, 'nuovo'); assert.ok(!S.assenti[id]);
  assert.equal(L5.vista(S, 'nuovo').tuoTurno, true);
  assert.equal(C.applica(S, { type: 's5e', k: 'bottone', tipo: 'schivata' }, { dev: 'nuovo' }), null);
  assert.notEqual(C.applica(S, { type: 's5e', k: 'bottone', tipo: 'fine' }, { dev: 'd' + i }), null, 'il telefono di prima non comanda più');
});

test('si può riprendere anche un eroe che risulta collegato, ma solo insistendo; mai due eroi', () => {
  const S = tavolo(3); S.assenti = {};
  assert.equal(C.applica(S, { type: 'riprendi', pid: 'p1', forza: true }, { dev: 'nuovo' }), null);
  assert.equal(C.applica(S, { type: 'riprendi', pid: 'p2', forza: true }, { dev: 'nuovo' }), 'Hai già un personaggio al tavolo');
});

test('il turno di chi si è staccato lo gioca il gioco dopo dieci secondi, non dopo novanta', () => {
  const S = lotta(3), st = S.combat5e, id = chi(S), k = () => `${st.scontro.round}:${st.scontro.idx}`, prima = k();
  via(S, +id.slice(1), 3000); st.turnoT = Date.now() - 5000;
  tick(S); assert.equal(k(), prima, 'prima gli si lascia il tempo di rientrare');
  via(S, +id.slice(1), 11000); tick(S);
  assert.notEqual(k(), prima); assert.ok(st.scontro.log.some((r) => String(r.testo || r).includes(S.pgs[id].nome)), 'nel turno ha fatto qualcosa');
});

test('con tutti staccati tranne uno lo scontro arriva sempre in fondo, da 2 a 8 eroi', () => {
  for (const n of [2, 3, 5, 8]) for (const seed of [1, 2, 3, 4]) {
    const S = lotta(n, seed), st = S.combat5e; for (let i = 1; i < n; i++) via(S, i);
    let g = 0;
    for (; g < 1500 && S.combat5e && !st.scontro.finito; g++) {
      st.turnoT = Date.now() - 5000; st.soloT = 0;
      if (CB.blocco(st.scontro).includes('p0')) L5.applica(S, { k: 'bottone', tipo: 'fine' }, { dev: 'd0' }); else tick(S);
    }
    assert.ok(st.scontro.finito, `fermo: ${n} eroi, seme ${seed}`);
  }
});

test('chi lascia scadere un turno si aspetta meno la volta dopo, finché non fa una mossa', () => {
  const S = lotta(2), st = S.combat5e, id = chi(S), i = +id.slice(1), pieno = L5.limite(S);
  st.turnoT = Date.now() - pieno - 1000; tick(S);
  assert.equal(st.lenti[id], 1);
  for (let g = 0; g < 20 && !st.scontro.finito && chi(S) !== id; g++) L5.applica(S, { k: 'bottone', tipo: 'fine' }, { dev: S.pgs[chi(S)].owner });
  if (st.scontro.finito) return;
  assert.ok(L5.limite(S) < pieno);
  L5.applica(S, { k: 'bottone', tipo: 'schivata' }, { dev: 'd' + i });
  assert.equal(L5.limite(S), pieno);
});

test('voti, gettoni e scene personali non aspettano chi si è staccato', () => {
  const S = tavolo(3);
  C.applica(S, { type: 'pronto', pid: 'p0' }, { dev: 'd0' }); C.applica(S, { type: 'pronto', pid: 'p1' }, { dev: 'd1' });
  assert.equal(S.c.fase, 'citta');
  via(S, 2, 5000); tick(S); assert.equal(S.c.fase, 'citta', 'appena caduto: ha il tempo di rientrare');
  via(S, 2, 21000); tick(S); assert.notEqual(S.c.fase, 'citta');
  const sc = Object.values(C.SCENE).find((x) => C.scelte(S, x).length >= 2 && !x.sfondo);
  S.c.fase = 'scena'; S.c.scena = sc.id; S.c.esito = null; S.c.voti = {};
  const v = C.scelte(S, sc)[0].i;
  C.applica(S, { type: 'voto', pid: 'p0', v }, { dev: 'd0' }); assert.ok(!S.c.esito);
  C.applica(S, { type: 'voto', pid: 'p1', v }, { dev: 'd1' }); assert.ok(S.c.esito || S.c.scena !== sc.id);
  for (let k = 0; k < 12; k++) { S.c.lettore = k; assert.notEqual(C.lettore(S).id, 'p2'); }
});

test('se tutti hanno già votato e chi manca si stacca, si va avanti senza i 45 secondi', () => {
  const S = tavolo(3), sc = Object.values(C.SCENE).find((x) => C.scelte(S, x).length >= 2 && !x.sfondo), v = C.scelte(S, sc)[0].i;
  S.c.fase = 'scena'; S.c.scena = sc.id;
  for (const i of [0, 1]) C.applica(S, { type: 'voto', pid: 'p' + i, v }, { dev: 'd' + i });
  tick(S); assert.ok(!S.c.esito); via(S, 2, 0); tick(S); assert.ok(S.c.esito || S.c.scena !== sc.id);
});

test('chi non torna resta al campo e il suo eroe non si perde', () => {
  const S = tavolo(3);
  assert.match(C.applica(S, { type: 'congeda', pid: 'p2' }, { dev: 'd0' }), /non è collegato/);
  via(S, 2, 61000); assert.equal(C.applica(S, { type: 'congeda', pid: 'p2' }, { dev: 'd0' }), null);
  assert.deepEqual(S.membri, ['p0', 'p1']); assert.ok(S.pgs.p2);
  assert.equal(C.applica(S, { type: 'riprendi', pid: 'p2' }, { dev: 'altro' }), null);
  assert.deepEqual(S.membri, ['p0', 'p1', 'p2']);
});

test('richiamare chi si aspetta: il segno arriva, ma non a raffica', () => {
  const S = tavolo(2);
  assert.equal(C.applica(S, { type: 'sollecita', pid: 'p1' }, { dev: 'd0' }), null); assert.equal(S.sollecito.a, 'p1');
  assert.match(C.applica(S, { type: 'sollecita', pid: 'p1' }, { dev: 'd0' }), /Aspetta/);
});

test('chi torna dopo una serata saltata è al passo: livello e lumite come il meno avanti fra i presenti', () => {
  for (const come of ['riprendi', 'unisci']) {
    const S = tavolo(3); via(S, 2); C.applica(S, { type: 'congeda', pid: 'p2' }, { dev: 'd0' });
    S.pgs.p0.xp = 7000; S.pgs.p0.livello = 5; S.pgs.p0.lumite = 300; S.pgs.p1.xp = 2800; S.pgs.p1.livello = 4; S.pgs.p1.lumite = 90;
    const p = S.pgs.p2, hp = p.hpMax;
    assert.equal(C.applica(S, come === 'unisci' ? { type: 'unisci', pg: p } : { type: 'riprendi', pid: 'p2' }, { dev: 'd2' }), null);
    assert.equal(p.livello, 4, come); assert.equal(p.lumite, 90); assert.ok(p.hpMax > hp && p.hp === p.hpMax); assert.ok(!p.riposa);
  }
});
