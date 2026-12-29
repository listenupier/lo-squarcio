'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const ES = require('../js/dnd5e/esplora5e.js');
const { LUOGHI, STORIA } = require('../js/content/esplora_v2.js');
const CB = require('../js/dnd5e/combat5e.js');
const L5 = require('../js/scontro5e-live.js');
const DEMO = require('../js/scontro5e-demo.js');
const R5 = require('../js/dnd5e/rules5e.js');
const RO = require('../js/dnd5e/roba5e.js');

const TIPI = ['muro', 'ombra', 'corda', 'scintilla', 'segnato', 'muro', 'ombra', 'corda'];
function partita(n, luogo, seed = 7, segni = {}) {
  const S = { strato: 2, membri: [], pgs: {}, log: [], c: { segni } };
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, livello: 2 }); Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, nome: p.nome + i }); S.membri.push(p.id); S.pgs[p.id] = p; }
  const d = Object.values(STORIA).find((x) => x.luogo === luogo);
  L5.avvia(S, d.scontro.map((id) => [id]), 'evento', { seed, variante: { tipo: 'esplora', luogo } });
  return S;
}
const finisci = (S) => { const st = S.combat5e, rng = L5.rngDi(st); for (let i = 0; i < 2500 && !st.scontro.finito; i++) { const d = { scontro: st.scontro, log: st.log, eventi: st.eventi, selezione: null, modo: null }; DEMO.giocaAssente(d, rng); DEMO.giocaMostri(d, rng); } return st.scontro; };
const frutteto = (n = 2, segni) => partita(n, 'c05_frutteto', 7, segni).combat5e.scontro;
const eroi = (s) => Object.values(s.creature).filter((c) => c.lato === 'pg');
const L = LUOGHI.c05_frutteto, H = { emetti() {}, vinci() {}, perdi() {}, ferisci(s, c, q) { c.hp -= q; } };
const apri = (s) => { for (const k of Object.keys(L.stanze)) if (!s.esplora.scoperte.includes(k)) s.esplora.scoperte.push(k); s.esplora.nascosti = {}; };
const accanto = (s, c, q) => { for (let y = q.y - 1; y <= q.y + 1; y++) for (let x = q.x - 1; x <= q.x + 1; x++) if ((s.mappa.celle[y] || [])[x] === 0 && !Object.values(s.creature).some((o) => o !== c && o.x === x && o.y === y)) { c.x = x; c.y = y; return; } };
const senza = (segno, s, v) => { s.esplora.frutti.segni.push(segno); s.esplora.passo = v; };

test('si comincia lavorando all\'argano: chi riesce lo fa girare, chi sbaglia fa rumore', () => {
  const s = frutteto(3); assert.equal(ES.passo(s).tipo, 'lavora'); assert.match(ES.testo(s), /0 di 4/);
  apri(s); const c = CB.attivo(s); accanto(s, c, L.rito); s.esplora.gonfi = [];
  s.turno.azioni = 2; s.turno.azione = true; const a = s.esplora.allarme;
  assert.ok(CB.azione(s, { tipo: 'esamina', id: 'argano' }, { rng: () => 0.01 }).ok); assert.equal(s.esplora.rotti || 0, 0); assert.equal(s.esplora.allarme, a + 1);
  s.turno.azione = true; assert.ok(CB.azione(s, { tipo: 'esamina', id: 'argano' }, { rng: () => 0.95 }).ok); assert.equal(s.esplora.rotti, 1); assert.match(ES.testo(s), /1 di 4/);
  s.esplora.rotti = 3; s.turno.azione = true; CB.azione(s, { tipo: 'esamina', id: 'argano' }, { rng: () => 0.95 }); assert.equal(ES.passo(s).id, 'gabbia');
});
test('le chiavi di Maelis contano: l\'argano parte già avanti', () => {
  assert.equal(frutteto(3, { c05_chiavi_prese: 1 }).esplora.rotti, 2); assert.equal(frutteto(3, { c05_chiavi_prese: 1, c05_lucchetti: 1 }).esplora.rotti, 3);
  assert.ok(frutteto(3, { c05_maelis_sospetta: 1 }).esplora.allarme > frutteto(3).esplora.allarme);
});
test('la scelta decide dove si corre: venduto al cancello, salvato alla breccia', () => {
  const s = frutteto(2), t = frutteto(2); senza('c05_prigioniero_ceduto', s, 2); senza('c05_prigioniero_salvato', t, 2); apri(s); apri(t);
  assert.match(ES.testo(s), /cancello dei Ceneri/); assert.match(ES.testo(t), /breccia/);
  const k = (z) => z.mappa.stanze[ES.passo(z).celle[0].y][ES.passo(z).celle[0].x]; assert.equal(k(s), 'c'); assert.equal(k(t), 'm');
  for (const p of [ES.passo(s), ES.passo(t)]) assert.ok(p.celle.filter((q) => s.mappa.celle[q.y][q.x] === 0).length >= 6, 'ci stanno in otto');
});
test('il cantiniere cammina accanto a chi lo guida, e senza di lui non si arriva', () => {
  const s = frutteto(2); senza('c05_prigioniero_salvato', s, 2); apri(s); const [a, b] = eroi(s), z = ES.passo(s).celle.filter((q) => s.mappa.celle[q.y][q.x] === 0);
  s.esplora.porta = a.id; const lui = () => ES.vista(s).gente.find((q) => q.id === 'gabbia'); assert.ok(Math.max(Math.abs(lui().x - a.x), Math.abs(lui().y - a.y)) === 1); assert.match(ES.testo(s), new RegExp('lo guida ' + a.nome));
  Object.assign(b, z[0]); ES.arrivati(s, [], H); assert.equal(s.esplora.passo, 2); Object.assign(a, z[1]); ES.arrivati(s, [], H); assert.equal(s.esplora.passo, 3); assert.ok(ES.calmo(s)); assert.equal(s.esplora.gonfi.length, 0, 'all\'alba i frutti dormono');
});
test('un frutto gonfio scoppia sotto chi ci passa, eroe o mostro, e poi non c\'è più', () => {
  const s = frutteto(2), [a, b] = eroi(s), f = s.esplora.gonfi[0], n = s.esplora.gonfi.length; a.x = f.x; a.y = f.y; b.x = f.x - 1; b.y = f.y + 1; const hp = [a.hp, b.hp], al = s.esplora.allarme;
  ES.calpesta(s, a, [[f.x, f.y]], [], () => 0.5, H); assert.ok(a.hp < hp[0] && b.hp < hp[1]); assert.equal(s.esplora.gonfi.length, n - 1); assert.equal(s.esplora.allarme, al + 1);
  assert.ok(!s.mappa.difficile.includes(`${f.x},${f.y}`));
});
test('un frutto si stacca da accanto e si tira addosso a un mostro', () => {
  const s = frutteto(2), c = CB.attivo(s), f = s.esplora.gonfi[0]; accanto(s, c, f); s.turno.azione = true;
  assert.ok(ES.gesti(s, c).some((g) => g.tipo === 'cogli')); assert.ok(CB.azione(s, { tipo: 'cogli', id: '' }, { rng: () => 0.5 }).ok);
  assert.ok(!s.esplora.gonfi.some((q) => q.x === f.x && q.y === f.y)); const r = RO.inMano(s, c).find((q) => q.che === 'frutto'); assert.ok(r);
  const m = { ...JSON.parse(JSON.stringify(eroi(s)[1])), id: 'mm', lato: 'mostri', nome: 'Pellun', hp: 40, hpMax: 40, x: c.x, y: c.y + 1, condizioni: [] }; s.creature.mm = m; s.ordine.push('mm');
  s.turno.azione = true; assert.ok(CB.azione(s, { tipo: 'usa', id: r.id }, { rng: () => 0.5 }).ok); assert.ok(m.hp < 40); assert.ok(!RO.inMano(s, c).some((q) => q.che === 'frutto'));
});
test('la strada proposta gira intorno ai frutti quando può', () => {
  const s = frutteto(1); assert.equal(s.mappa.difficile.length, L.frutti.length);
  for (const f of L.frutti) assert.equal(s.mappa.celle[f.y][f.x], 0, `${f.x},${f.y} è pavimento`);
});
test('una partita salvata senza frutti si apre lo stesso', () => {
  const s = frutteto(2); delete s.esplora.gonfi; assert.deepEqual(ES.vista(s).gonfi, []); ES.calpesta(s, eroi(s)[0], [[6, 6]], [], () => 0.5, H);
});
test('il padiglione si attraversa in pace, in uno e in otto', () => {
  for (const n of [1, 8]) { const s = finisci(partita(n, 'c05_padiglione')); assert.equal(s.esito, 'vittoria', 'in ' + n); assert.ok(s.round < 22, s.round + ' giri'); }
});
test('il frutteto si vince, e non resta mai fermo', () => {
  for (const n of [1, 3, 8]) { let v = 0; for (let k = 1; k <= 5; k++) { const s = finisci(partita(n, 'c05_frutteto', k * 13)); assert.ok(s.finito, `in ${n}, seme ${k * 13}: fermo a «${ES.testo(s)}»`); v += s.esito === 'vittoria'; } assert.ok(v >= 3, `in ${n}: ${v} su 5`); }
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
  S.c.cap = 4; for (let i = 0; i < n; i++) C.applica(S, { type: 'pronto', pid: 'p' + i }, { dev: 'd' + i });
  return S;
}
const chiudi = (S) => { const s = S.combat5e.scontro; s.finito = true; s.esito = 'vittoria'; SQ._.fine5e(S); C.applica(S, { type: 'tick' }, { dev: 'host' }); };
const vota = (S) => { for (const k of ['0', '1']) C.applica(S, { type: 'voto', pid: 'p' + k, v: C.scelte(S, C.scena(S))[0].i }, { dev: 'd' + k }); };
const passa = (S) => { const v = C.votazione(S); if (v && v.tipo === 'avanti') C.applica(S, { type: 'avanti', pid: 'p0' }, { dev: 'd0' }); else vota(S); };
const dove = (S) => (S.combat5e ? S.combat5e.scontro.esplora?.luogo || 'scontro' : S.c.scena || S.c.fase);

test('prima il tè con Maelis, poi il padiglione, poi il frutteto; e il capitolo finisce', () => {
  const S = campagna(); assert.equal(dove(S), 'c05_biblioteca'); assert.ok(C.gioco(S)); S.c.giochi = { ...(S.c.giochi || {}), c05_biblioteca: 'bene' };
  assert.equal(C.scelte(S, C.scena(S)).length, 1);
  for (let i = 0; i < 4 && !S.combat5e; i++) passa(S);
  assert.equal(dove(S), 'c05_padiglione'); chiudi(S);
  for (let i = 0; i < 8 && dove(S) !== 'c05_frutteto'; i++) passa(S);
  assert.equal(dove(S), 'c05_frutteto'); chiudi(S);
  for (let i = 0; i < 8 && S.c.cap === 4; i++) S.combat5e ? chiudi(S) : passa(S);
  assert.equal(S.c.cap, 5);
});
test('una partita salvata a metà del capitolo vecchio continua fino in fondo', () => {
  for (const id of ['c05_biblioteca', 'c05_tazza', 'c05_prigione', 'c05_alba', 'c05_dopo']) {
    let S = campagna(); S.combat5e = null; Object.assign(S.c, { dopo: null, ritorno: null, fase: 'scena', scena: id, voti: {}, esito: null, giochi: { c05_biblioteca: 'bene' } }); delete S.c.soglia; S = JSON.parse(JSON.stringify(S));
    assert.ok(C.scelte(S, C.scena(S)).length > 1, id + ': le scelte di prima');
    for (let g = 0; S.c.cap === 4 && g < 40; g++) S.combat5e ? chiudi(S) : passa(S);
    assert.equal(S.c.cap, 5, id + ' si è fermata in ' + dove(S));
  }
});
test('nessun segno del capitolo vecchio va perso', () => {
  const { segni } = require('../js/content/esplora_v2.js'), ho = new Set(segni());
  for (const x of ['c05_te_bevuto', 'c05_patto_rifiutato', 'c05_porta_aperta', 'c05_cantiniere_saputo', 'c05_conto_letto', 'c05_tazza_r3', 'c05_chiavi_prese', 'c05_prigioniero_ceduto', 'c05_patto_accettato', 'c05_prigioniero_salvato', 'c05_candele', 'c05_maelis_confida', 'c05_alba_r2', 'c05_dopo_r0', 'c05_dopo_r1', 'c05_due_croci']) assert.ok(ho.has(x), x);
});
