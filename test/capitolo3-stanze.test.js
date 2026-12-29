'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const ES = require('../js/dnd5e/esplora5e.js');
const { LUOGHI, STORIA } = require('../js/content/esplora_v2.js');
const CB = require('../js/dnd5e/combat5e.js');
const L5 = require('../js/scontro5e-live.js');
const DEMO = require('../js/scontro5e-demo.js');
const R5 = require('../js/dnd5e/rules5e.js');

const TIPI = ['muro', 'ombra', 'corda', 'scintilla', 'segnato', 'muro', 'ombra', 'corda'];
function partita(n, luogo, seed = 7, segni = {}) {
  const S = { strato: 1, membri: [], pgs: {}, log: [], c: { segni } };
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, livello: 2 }); Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, nome: p.nome + i }); S.membri.push(p.id); S.pgs[p.id] = p; }
  const d = Object.values(STORIA).find((x) => x.luogo === luogo);
  L5.avvia(S, d.scontro.map((id) => [id]), 'evento', { seed, variante: { tipo: 'esplora', luogo } });
  return S;
}
const finisci = (S) => { const st = S.combat5e, rng = L5.rngDi(st); for (let i = 0; i < 2500 && !st.scontro.finito; i++) { const d = { scontro: st.scontro, log: st.log, eventi: st.eventi, selezione: null, modo: null }; DEMO.giocaAssente(d, rng); DEMO.giocaMostri(d, rng); } return st.scontro; };
const giro = (s, rng = () => 0.5) => { const r = s.round; for (let i = 0; i < 40 && !s.finito && s.round === r; i++) CB.azione(s, { tipo: 'fine' }, { rng }); };
const notte = (n = 2, segni) => partita(n, 'c03_buio', 7, segni).combat5e.scontro;
const lei = (s) => Object.values(s.creature).find((c) => c.protetto);
const accanto = (s, c, q) => { for (let y = q.y - 1; y <= q.y + 1; y++) for (let x = q.x - 1; x <= q.x + 1; x++) if ((s.mappa.celle[y] || [])[x] === 0 && !Object.values(s.creature).some((o) => o !== c && o.x === x && o.y === y)) { c.x = x; c.y = y; return; } };
const pulisci = (s) => { s.esplora.arrivi = []; };

test('la notte: Ilwen è in campo, dalla parte degli eroi, senza turno di gioco', () => {
  const s = notte(), p = lei(s);
  assert.equal(p.lato, 'pg'); assert.ok(p.alleato); assert.equal(p.nome, 'Ilwen'); assert.ok(p.aspetto, 'si disegna in 3D come gli eroi');
  assert.equal(ES.passo(s).tipo, 'proteggi'); assert.ok(s.esplora.mancano > 4);
  assert.match(ES.testo(s), /Ilwen.*giri/);
});
test('ogni giro ne manca uno, e all\'alba i mostri se ne vanno', () => {
  const s = notte(); pulisci(s); const m = s.esplora.mancano;
  giro(s); assert.equal(s.esplora.mancano, m - 1);
  for (let i = 0; i < m && ES.passo(s).tipo === 'proteggi'; i++) giro(s);
  assert.equal(s.finito, false); assert.equal(ES.passo(s).tipo, 'scelta'); assert.ok(ES.calmo(s));
  assert.equal(Object.values(s.creature).filter((c) => c.lato !== 'pg').length, 0);
});
test('se cade resta due giri per rialzarla; chi è accanto la rialza con un\'azione', () => {
  const s = notte(), p = lei(s); pulisci(s); p.hp = 0; p.stato = 'privo_di_sensi'; ES.caduto(s, [], { emetti() {} });
  assert.equal(s.esplora.giu, 2);
  const c = CB.attivo(s); accanto(s, c, p);
  assert.ok(ES.gesti(s, c).some((g) => g.tipo === 'solleva'));
  assert.ok(CB.azione(s, { tipo: 'solleva', id: p.id }, { rng: () => 0.5 }).ok);
  assert.equal(p.stato, 'attivo'); assert.equal(p.hp, Math.ceil(p.hpMax / 2)); assert.equal(s.esplora.giu, 0);
});
test('se nessuno la rialza la notte è persa, e finché è a terra l\'alba non arriva', () => {
  const s = notte(), p = lei(s); pulisci(s); p.hp = 0; p.stato = 'privo_di_sensi'; ES.caduto(s, [], { emetti() {} }); s.esplora.mancano = 1;
  giro(s); assert.equal(s.finito, false); assert.equal(ES.passo(s).tipo, 'proteggi');
  giro(s); assert.equal(s.esito, 'sconfitta');
});
test('i mostri dichiarano di cercare lei', () => {
  const s = notte(); const m = s.esplora.arrivi[0]; m.x = 5; m.y = 5; m.voglia = 'caro'; s.creature[m.id] = m;
  assert.equal(ES.cercato(s, m).nome, 'Ilwen');
});
test('chi vi deve qualcosa accorcia la notte, ma mai sotto un giro', () => {
  assert.equal(notte(2, { c03_portuali: 1 }).esplora.mancano, notte().esplora.mancano - 1);
  const s = notte(); s.esplora.mancano = 1; ES.accorcia(s, 5, [], { emetti() {} }); assert.equal(s.esplora.mancano, 1);
});
test('una via con «se» si vede solo se la storia l\'ha preparata', () => {
  const v = LUOGHI.c03_buio.scelte.flatMap((q) => q.vie).find((x) => x.se), a = notte(), b = notte(2, { [v.se]: 1 });
  assert.equal(ES.viaPer(a, CB.attivo(a), v), false); assert.equal(ES.viaPer(b, CB.attivo(b), v), true);
});
test('la sera si attraversa in pace, in uno e in otto', () => {
  for (const n of [1, 8]) { const s = finisci(partita(n, 'c03_sera')); assert.equal(s.esito, 'vittoria', 'in ' + n); assert.ok(s.round < 22, s.round + ' giri'); }
});
test('la notte si vince, e non resta mai ferma', () => {
  for (const n of [1, 3, 8]) { let v = 0; for (let k = 1; k <= 5; k++) { const s = finisci(partita(n, 'c03_buio', k * 13)); assert.ok(s.finito); v += s.esito === 'vittoria'; } assert.ok(v >= 3, `in ${n}: ${v} su 5`); }
});

/* ---- La campagna ---- */
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js'), C = require('../js/campagna.js'), V2 = require('../js/content/campagna_v2.js'), NV = require('../js/dnd5e/nemici-v2.js');
const ctx = {}; vm.createContext(ctx); for (const f of ['vault_v2_storia', 'png', 'varie']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/content/' + f + '.js'), 'utf8'), ctx);
const A = V2.adatta(ctx.SQ_VAULT_V2, NV); Object.assign(ctx, { SQ_STORIA1: { capitoli: A.capitoli, scene: A.scene }, SQ_STORIA2: { capitoli: [], scene: [], finali: A.finali }, SQ_STORIA3: { capitoli: [], scene: [] } });
function campagna(n = 2) {
  C.carica(ctx); const S = C.nuova('T');
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, owner: 'd' + i, nome: 'P' + i }); Object.assign(p, { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 20, zaino: [] }); C.applica(S, { type: 'unisci', pg: p }, { dev: 'd' + i }); }
  S.c.cap = 2; for (let i = 0; i < n; i++) C.applica(S, { type: 'pronto', pid: 'p' + i }, { dev: 'd' + i });
  return S;
}
const chiudi = (S) => { const s = S.combat5e.scontro; s.finito = true; s.esito = 'vittoria'; SQ._.fine5e(S); C.applica(S, { type: 'tick' }, { dev: 'host' }); };
const vota = (S) => { for (const k of ['0', '1']) C.applica(S, { type: 'voto', pid: 'p' + k, v: C.scelte(S, C.scena(S))[0].i }, { dev: 'd' + k }); };
const passa = (S) => { const v = C.votazione(S); if (v && v.tipo === 'avanti') C.applica(S, { type: 'avanti', pid: 'p0' }, { dev: 'd0' }); else vota(S); };
const dove = (S) => (S.combat5e ? S.combat5e.scontro.esplora?.luogo || 'scontro' : S.c.scena || S.c.fase);

test('prima la nave, poi il porto si apre; dopo la sera la notte, e il capitolo finisce', () => {
  const S = campagna(); assert.equal(dove(S), 'c03_porto'); assert.ok(C.gioco(S), 'la nave appesa si gioca ancora');
  S.c.giochi = { ...(S.c.giochi || {}), c03_porto: 'bene' }; S.c.segni.c03_nave_salva = 1;
  assert.equal(C.scelte(S, C.scena(S)).length, 1, 'una scelta sola: andare');
  for (let i = 0; i < 4 && !S.combat5e; i++) passa(S);
  assert.equal(dove(S), 'c03_sera'); chiudi(S); assert.equal(dove(S), 'c03_buio'); chiudi(S);
  for (let i = 0; i < 8 && S.c.cap === 2; i++) S.combat5e ? chiudi(S) : passa(S);
  assert.equal(S.c.cap, 3);
});
test('una partita salvata a metà del capitolo vecchio continua fino in fondo', () => {
  for (const id of ['c03_porto', 'c03_reti', 'c03_taverna', 'c03_aldous', 'c03_lumite', 'c03_notte']) {
    let S = campagna(); S.combat5e = null; Object.assign(S.c, { dopo: null, ritorno: null, fase: 'scena', scena: id, voti: {}, esito: null, giochi: { c03_porto: 'bene' } }); delete S.c.soglia; S = JSON.parse(JSON.stringify(S));
    assert.ok(C.scelte(S, C.scena(S)).length > 1, id + ': le scelte di prima');
    for (let g = 0; S.c.cap === 2 && g < 40; g++) S.combat5e ? chiudi(S) : passa(S);
    assert.equal(S.c.cap, 3, id + ' si è fermata in ' + dove(S));
  }
});
