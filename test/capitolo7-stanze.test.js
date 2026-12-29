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
  const S = { strato: 3, membri: [], pgs: {}, log: [], c: { segni } };
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, livello: 3 }); Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, nome: p.nome + i }); S.membri.push(p.id); S.pgs[p.id] = p; }
  const d = Object.values(STORIA).find((x) => x.luogo === luogo);
  L5.avvia(S, d.scontro.map((id) => [id]), 'evento', { seed, variante: { tipo: 'esplora', luogo } });
  return S;
}
const finisci = (S) => { const st = S.combat5e, rng = L5.rngDi(st); for (let i = 0; i < 2500 && !st.scontro.finito; i++) { const d = { scontro: st.scontro, log: st.log, eventi: st.eventi, selezione: null, modo: null }; DEMO.giocaAssente(d, rng); DEMO.giocaMostri(d, rng); } return st.scontro; };
const archivio = (n = 2, segni) => partita(n, 'c07_archivio', 7, segni).combat5e.scontro;
const eroi = (s) => Object.values(s.creature).filter((c) => c.lato === 'pg');
const L = LUOGHI.c07_archivio, H = { emetti() {}, vinci() {}, perdi() {}, ferisci(s, c, q) { c.hp -= q; }, ko: (x) => ({ ok: false, errore: x }), ok: (e) => ({ ok: true, eventi: e }) };
const mostro = (s, x, y, id = 'mm') => { const m = { ...JSON.parse(JSON.stringify(eroi(s)[0])), id, lato: 'mostri', nome: 'Lurr', hp: 40, hpMax: 40, x, y, condizioni: [] }; delete m.san; s.creature[id] = m; s.ordine.push(id); return m; };

test('ogni terzo giro la roccia tace: chi non fa rumore tiene fermi i mostri', () => {
  const s = archivio(), m = mostro(s, 7, 6); m.hpPrima = 40;
  s.round = 2; assert.ok(!ES.tace(s)); assert.match(ES.allarme(s), /prossimo giro la roccia trattiene/);
  s.round = 3; assert.ok(ES.tace(s)); assert.equal(ES.umore(s, m, () => 0), 'dorme'); assert.match(ES.allarme(s), /se nessuno colpisce/);
  s.turno = { azione: true }; const ev = []; assert.ok(ES.faUmore(s, m, ev, () => 0.5, H).ok);
  s.round = 4; assert.notEqual(ES.umore(s, m, () => 0), 'dorme');
});
test('un colpo rompe il silenzio per tutto il giro, ma solo se lo dà un eroe', () => {
  const s = archivio(), m = mostro(s, 7, 6); m.hpPrima = 40; s.round = 3;
  ES.rompe(s, m, [], H); assert.ok(ES.tace(s));
  const c = CB.attivo(s); m.x = c.x; m.y = c.y - 1; s.turno.azione = true; s.turno.azioni = 2;
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'mm' }, { rng: () => 0.5 }); assert.ok(r.ok, r.errore); assert.ok(!ES.tace(s)); assert.notEqual(ES.umore(s, m, () => 0), 'dorme');
  s.round = 6; assert.ok(ES.tace(s), 'la pausa dopo si ricomincia');
});
test('chi è stato appena ferito non dorme', () => { const s = archivio(), m = mostro(s, 7, 6); m.hpPrima = 40; m.hp = 30; s.round = 3; assert.notEqual(ES.umore(s, m, () => 0), 'dorme'); });
test('nel giro di silenzio l\'allarme non sale', () => {
  for (const [giro, desti, su] of [[3, 0, 0], [3, 3, 1], [2, 0, 1]]) { const s = archivio(); s.esplora.desti = desti; s.round = giro + 1; const a = s.esplora.allarme; ES.fineGiro(s, [], () => 0.99, H); assert.equal(s.esplora.allarme - a, su, `giro ${giro}, rumore ${desti}`); }
});
test('dove non c\'è la pausa non cambia niente', () => { const s = partita(2, 'c05_frutteto').combat5e.scontro; for (s.round = 1; s.round < 8; s.round++) assert.ok(!ES.tace(s)); });
test('le schegge si trovano, l\'arco sveglia Aelwyn, e la nicchia si apre da sola', () => {
  const s = archivio(3), e = s.esplora, c = CB.attivo(s); assert.equal(e.passo, 0); e.passo = 1; assert.match(ES.testo(s), /Trovate le schegge: 0 di 2/);
  assert.ok(e.punti.filter((p) => p.pieno).length === 2); assert.equal(e.agguato.length, 1); assert.equal(e.agguato[0].tipoMostro, 'aelwyn');
  e.passo = 2; e.scoperte = Object.keys(L.stanze).filter((k) => k !== 'n'); e.nascosti = {}; c.x = 6; c.y = 3; s.turno.azione = true;
  assert.ok(CB.azione(s, { tipo: 'esamina', id: 'arco', via: 0 }, { rng: () => 0.9 }).ok);
  assert.equal(e.passo, 3); assert.equal(e.agguato.length, 0); assert.ok(Object.values(s.creature).some((m) => m.tipoMostro === 'aelwyn')); assert.ok(e.porte.find((p) => p.id === '1').aperta);
  const z = ES.passo(s).celle.filter((q) => s.mappa.celle[q.y][q.x] === 0); assert.ok(z.length >= 8, 'ci stanno in otto');
  eroi(s).forEach((o, i) => Object.assign(o, z[i])); ES.arrivati(s, [], H); assert.equal(e.passo, 4); assert.ok(ES.calmo(s));
});
test('quello che è successo prima conta', () => {
  assert.equal(archivio(2, { c07_nomi_svegli: 1 }).esplora.allarme, 3); assert.equal(archivio(2, { c07_maestra_letta: 1, c07_roccia_r2: 1 }).esplora.indizi, archivio(2).esplora.indizi + 2);
});
test('le gallerie si attraversano in pace, in uno e in otto', () => { for (const n of [1, 8]) { const s = finisci(partita(n, 'c07_gallerie')); assert.equal(s.esito, 'vittoria', 'in ' + n); assert.ok(s.round < 22, s.round + ' giri'); } });
test('l\'archivio si vince, e non resta mai fermo', () => {
  for (const n of [1, 3, 8]) { let v = 0; for (let k = 1; k <= 5; k++) { const s = finisci(partita(n, 'c07_archivio', k * 13)); assert.ok(s.finito, `in ${n}: fermo a «${ES.testo(s)}»`); v += s.esito === 'vittoria'; } assert.ok(v >= 3, `in ${n}: ${v} su 5`); }
});
test('chi ha ceduto davanti a un mostro lo conosce: la prova dopo pesa meno, alla terza non si tira più', () => {
  const s = archivio(1), c = eroi(s)[0], m = mostro(s, c.x, c.y - 1); m.tipoMostro = 'lurr'; m.cr = 2; const p1 = ES.provaOrrore(s, c); assert.equal(p1.peso, 2);
  c.ceduti = { lurr: 1 }; const p2 = ES.provaOrrore(s, c); assert.equal(p2.peso, 1); assert.ok(p2.due); assert.ok(p2.cd < p1.cd && p2.p > p1.p);
  c.ceduti = { lurr: 2 }; assert.equal(ES.provaOrrore(s, c), null); m.tipoMostro = 'moroth'; assert.equal(ES.provaOrrore(s, c).peso, 2, 'un\'altra specie fa paura come prima');
  s.round = 2; m.tipoMostro = 'lurr'; delete c.ceduti; c.san = c.sanMax = 90; ES.fineGiro(s, [], () => 0, H); assert.equal(c.ceduti.lurr, 1);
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
  S.c.cap = 6; for (let i = 0; i < n; i++) C.applica(S, { type: 'pronto', pid: 'p' + i }, { dev: 'd' + i });
  return S;
}
const chiudi = (S) => { const s = S.combat5e.scontro; s.finito = true; s.esito = 'vittoria'; SQ._.fine5e(S); C.applica(S, { type: 'tick' }, { dev: 'host' }); };
const vota = (S) => { for (const k of ['0', '1']) C.applica(S, { type: 'voto', pid: 'p' + k, v: C.scelte(S, C.scena(S))[0].i }, { dev: 'd' + k }); };
const passa = (S) => { const v = C.votazione(S); if (v && v.tipo === 'avanti') C.applica(S, { type: 'avanti', pid: 'p0' }, { dev: 'd0' }); else vota(S); };
const dove = (S) => (S.combat5e ? S.combat5e.scontro.esplora?.luogo || 'scontro' : S.c.scena || S.c.fase);

test('prima le gallerie, poi i due nomi della Maestra, poi l\'archivio; e il capitolo finisce', () => {
  const S = campagna();
  for (let i = 0; i < 4 && !S.combat5e; i++) passa(S);
  assert.equal(dove(S), 'c07_gallerie'); chiudi(S);
  for (let i = 0; i < 4 && dove(S) !== 'c07_archivio'; i++) passa(S);
  assert.equal(dove(S), 'c07_archivio'); assert.ok(!S.combat5e && C.gioco(S)); S.c.giochi = { ...(S.c.giochi || {}), c07_archivio: 'bene' };
  for (let i = 0; i < 4 && !S.combat5e; i++) passa(S);
  assert.equal(S.combat5e.scontro.esplora.luogo, 'c07_archivio'); chiudi(S);
  for (let i = 0; i < 8 && S.c.cap === 6; i++) S.combat5e ? chiudi(S) : passa(S);
  assert.equal(S.c.cap, 7);
});
test('una partita salvata a metà del capitolo vecchio continua fino in fondo', () => {
  for (const id of ['c07_roccia', 'c07_archivio', 'c07_arco', 'c07_sanita', 'c07_vigilia']) {
    let S = campagna(); S.combat5e = null; Object.assign(S.c, { dopo: null, ritorno: null, fase: 'scena', scena: id, voti: {}, esito: null, giochi: { c07_archivio: 'bene' } }); delete S.c.soglia; S = JSON.parse(JSON.stringify(S));
    assert.ok(C.scelte(S, C.scena(S)).length > 1, id + ': le scelte di prima');
    for (let g = 0; S.c.cap === 6 && g < 40; g++) S.combat5e ? chiudi(S) : passa(S);
    assert.equal(S.c.cap, 7, id + ' si è fermata in ' + dove(S));
  }
});
test('nessun segno del capitolo vecchio va perso', () => {
  const { segni } = require('../js/content/esplora_v2.js'), ho = new Set(segni());
  for (const x of ['c07_roccia_r0', 'c07_roccia_r2', 'c07_nomi_letti', 'c07_nomi_ignorati', 'c07_archivio_r3', 'c07_arco_r0', 'c07_arco_r1', 'c07_arco_inciso', 'c07_sanita_persa', 'c07_compagno_solo', 'c07_guardia', 'c07_vigilia_r1', 'c07_vigilia_r2']) assert.ok(ho.has(x), x);
});
test('in nessun luogo a stanze un colpo medio toglie più di metà della Vita di un eroe', () => {
  for (const [luogo, d] of Object.entries(LUOGHI)) if (!d.calmo) for (const n of [1, 3, 8]) {
    const storia = Object.values(STORIA).find((x) => x.luogo === luogo); if (!storia) continue;
    const s = partita(n, luogo).combat5e.scontro, e = s.esplora, h = eroi(s).filter((c) => !c.protetto && c.id !== 'protetto'), vita = h.reduce((t, c) => t + c.hpMax, 0) / h.length;
    for (const m of [...Object.values(e.nascosti).flat(), ...e.arrivi, ...e.agguato]) for (const a of m.attacchi) assert.ok(a.danno[0] * (a.danno[1] + 1) / 2 + a.danno[2] <= Math.max(vita * ES.COLPO, a.danno[0] * (a.danno[1] + 1) / 2) + 0.01, `${luogo} in ${n}: ${m.nome}`);
  }
});
