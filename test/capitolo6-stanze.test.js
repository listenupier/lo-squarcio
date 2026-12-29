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
  const S = { strato: 2, membri: [], pgs: {}, log: [], c: { segni } };
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, livello: 2 }); Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, nome: p.nome + i }); S.membri.push(p.id); S.pgs[p.id] = p; }
  const d = Object.values(STORIA).find((x) => x.luogo === luogo);
  L5.avvia(S, d.scontro.map((id) => [id]), 'evento', { seed, variante: { tipo: 'esplora', luogo } });
  return S;
}
const finisci = (S) => { const st = S.combat5e, rng = L5.rngDi(st); for (let i = 0; i < 2500 && !st.scontro.finito; i++) { const d = { scontro: st.scontro, log: st.log, eventi: st.eventi, selezione: null, modo: null }; DEMO.giocaAssente(d, rng); DEMO.giocaMostri(d, rng); } return st.scontro; };
const sogno = (n = 2, segni) => partita(n, 'c06_sogno', 7, segni).combat5e.scontro;
const eroi = (s) => Object.values(s.creature).filter((c) => c.lato === 'pg');
const L = LUOGHI.c06_sogno, H = { emetti() {}, vinci() {}, perdi() {}, ferisci(s, c, q) { c.hp -= q; }, ko: (x) => ({ ok: false, errore: x }), ok: (e) => ({ ok: true, eventi: e }) };
const mostro = (s, x, y, id = 'mm') => { const m = { ...JSON.parse(JSON.stringify(eroi(s)[0])), id, lato: 'mostri', nome: 'Isvar', hp: 40, hpMax: 40, x, y, condizioni: [] }; delete m.san; s.creature[id] = m; s.ordine.push(id); return m; };

const metti = (s, i, x, y) => Object.assign(eroi(s)[i], { x, y });
const giro = (s, r) => { const ev = [], h = { ...H, emetti: (_, l, e) => l.push(e) }; s.esplora.annuncio = null; s.round = r; ES.fineGiro(s, ev, () => 0.99, h); return ev; };

test('ogni tre giri il sogno guarda, e lo si sa dal giro prima', () => {
  const s = sogno(3), e = s.esplora; e.passo = 1; s.round = 1; assert.equal(ES.sguardo(s), null); s.round = 2; assert.match(ES.allarme(s), /prossimo giro il sogno guarda/);
  s.round = 3; assert.ok(ES.sguardo(s)); assert.match(ES.allarme(s), /chi cammina perde 3/); assert.equal(ES.sguardo(partita(2, 'c06_locanda').combat5e.scontro, 3), null);
});
test('chi cammina mentre guarda perde Eco e alza l\'allarme, chi resta fermo la riprende; essere spostati non conta', () => {
  const s = sogno(3), e = s.esplora, c = CB.attivo(s), [a, b] = eroi(s).filter((o) => o !== c); e.passo = 1; s.round = 3;
  for (const o of eroi(s)) { o.sanMax = 60; o.san = 40; } a.x = 9; a.y = 6; // tirato da un compagno
  const v = CB.passiDisponibili(s, c); assert.ok(v > 0); let r = null; for (const [x, y] of [[7, 8], [8, 8], [9, 8], [7, 6], [8, 6]]) { r = CB.azione(s, { tipo: 'muovi', a: { x, y } }); if (r.ok) break; }
  assert.ok(r.ok); assert.equal(c.visto, 3); assert.ok(r.eventi.some((x) => x.parola === 'visto'));
  const al = e.allarme, ev = giro(s, 4); assert.equal(c.san, 40 - L.sguardo.san); assert.equal(a.san, 40 + L.sguardo.riposo); assert.equal(b.san, 40 + L.sguardo.riposo); assert.equal(e.allarme, al + 2, 'uno del giro, uno dello sguardo'); assert.ok(ev.some((x) => x.fa === 'sguardo'));
  giro(s, 5); assert.equal(c.san, 40 - L.sguardo.san, 'negli altri giri niente');
});
test('l\'Eco ripresa non passa il massimo, e un salvataggio a metà giro riparte uguale', () => {
  const s = sogno(2); s.esplora.passo = 1; for (const o of eroi(s)) { o.sanMax = 60; o.san = 59; } eroi(s)[0].visto = 3; const u = JSON.parse(JSON.stringify(s)); giro(s, 4); giro(u, 4);
  assert.equal(eroi(s)[1].san, 60); assert.deepEqual(eroi(u).map((o) => o.san), eroi(s).map((o) => o.san));
});
test('i fili tornano nella tela, il nome davanti allo specchio, poi Sarvik, chi dorme si sveglia, e fuori è giorno', () => {
  const s = sogno(3), e = s.esplora, c = CB.attivo(s); assert.equal(e.agguato[0].tipoMostro, 'sarvik'); e.scoperte.push('t', 'l'); e.passo = 1; e.trovati = 2; e.messi = 1; Object.assign(c, { x: 3, y: 1 }); s.turno.azione = true;
  assert.equal(CB.azione(s, { tipo: 'esamina', id: 'telaio' }).ok, true); assert.equal(ES.passo(s).id, 'nome'); assert.ok(e.agguato.length);
  Object.assign(c, { x: 9, y: 6 }); s.turno.azione = true; s.turno.azioni = 2; assert.equal(CB.azione(s, { tipo: 'esamina', id: 'nome', via: 2 }).ok, true); assert.equal(ES.passo(s).tipo, 'lavora'); assert.ok(Object.values(s.creature).some((m) => m.tipoMostro === 'sarvik'));
  e.rotti = 9; ES.arrivati(s, [], H); assert.equal(ES.passo(s).tipo, 'arriva'); assert.ok(e.porte.find((p) => p.id === '1').aperta);
  eroi(s).forEach((o, i) => Object.assign(o, { x: 12, y: 6 + i })); ES.arrivati(s, [], H); assert.ok(ES.calmo(s)); assert.equal(ES.passo(s).id, 'giorno');
});
test('la locanda si attraversa in pace, in uno e in otto; il sogno si vince', () => {
  for (const n of [1, 8]) assert.equal(finisci(partita(n, 'c06_locanda')).esito, 'vittoria', 'in ' + n);
  for (const n of [1, 3, 8]) { let v = 0; for (let k = 1; k <= 5; k++) { const s = finisci(partita(n, 'c06_sogno', k * 13)); assert.ok(s.finito, `in ${n}: fermo a «${ES.testo(s)}»`); v += s.esito === 'vittoria'; } assert.ok(v >= 3, `in ${n}: ${v} su 5`); }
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
  S.c.cap = 5; for (let i = 0; i < n; i++) C.applica(S, { type: 'pronto', pid: 'p' + i }, { dev: 'd' + i });
  return S;
}
const chiudi = (S) => { const s = S.combat5e.scontro; s.finito = true; s.esito = 'vittoria'; SQ._.fine5e(S); C.applica(S, { type: 'tick' }, { dev: 'host' }); };
const vota = (S) => { for (const k of ['0', '1']) C.applica(S, { type: 'voto', pid: 'p' + k, v: C.scelte(S, C.scena(S))[0].i }, { dev: 'd' + k }); };
const passa = (S) => { const v = C.votazione(S); if (v && v.tipo === 'avanti') C.applica(S, { type: 'avanti', pid: 'p0' }, { dev: 'd0' }); else vota(S); };
const dove = (S) => (S.combat5e ? S.combat5e.scontro.esplora?.luogo || 'scontro' : S.c.scena || S.c.fase);

test('prima la locanda, poi la tela da sciogliere, poi il sogno; e il capitolo finisce', () => {
  const S = campagna(); for (let i = 0; i < 4 && !S.combat5e; i++) passa(S);
  assert.equal(dove(S), 'c06_locanda'); chiudi(S); for (let i = 0; i < 4 && dove(S) !== 'c06_tela'; i++) passa(S);
  assert.equal(dove(S), 'c06_tela'); assert.ok(C.gioco(S)); S.c.giochi = { ...(S.c.giochi || {}), c06_tela: 'bene' };
  for (let i = 0; i < 4 && !S.combat5e; i++) passa(S);
  assert.equal(dove(S), 'c06_sogno'); chiudi(S); for (let i = 0; i < 8 && S.c.cap === 5; i++) S.combat5e ? chiudi(S) : passa(S);
  assert.equal(S.c.cap, 6);
});
test('una partita salvata a metà del capitolo vecchio continua fino in fondo', () => {
  for (const id of ['c06_sonno', 'c06_tela', 'c06_filo', 'c06_risveglio', 'c06_giorno']) {
    let S = campagna(); S.combat5e = null; Object.assign(S.c, { dopo: null, ritorno: null, fase: 'scena', scena: id, voti: {}, esito: null, giochi: { c06_tela: 'bene' } }); delete S.c.soglia; S = JSON.parse(JSON.stringify(S));
    assert.ok(C.scelte(S, C.scena(S)).length > 1, id + ': le scelte di prima');
    for (let g = 0; S.c.cap === 5 && g < 40; g++) S.combat5e ? chiudi(S) : passa(S);
    assert.equal(S.c.cap, 6, id + ' si è fermata in ' + dove(S));
  }
});
test('nessun segno del capitolo vecchio va perso', () => {
  const { segni } = require('../js/content/esplora_v2.js'), ho = new Set(segni());
  for (const x of ['c06_sogno_lungo', 'c06_sogno_breve', 'c06_sonno_r2', 'c06_tela_r0', 'c06_tela_r2', 'c06_tela_r3', 'c06_risaliti', 'c06_ysolde_parlato', 'c06_filo_cucito', 'c06_filo_tagliato', 'c06_nome_tenuto', 'c06_nome_perso', 'c06_giorno_r0', 'c06_subito', 'c06_riposo']) assert.ok(ho.has(x), x);
  assert.ok(LUOGHI.c06_locanda.scelte.some((q) => q.vie.some((v) => (v.segni || []).includes('id_esul_guida'))));
});
