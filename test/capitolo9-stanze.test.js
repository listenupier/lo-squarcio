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
  const S = { strato: 4, membri: [], pgs: {}, log: [], c: { segni } };
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, livello: 3 }); Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, nome: p.nome + i }); S.membri.push(p.id); S.pgs[p.id] = p; }
  const d = Object.values(STORIA).find((x) => x.luogo === luogo);
  L5.avvia(S, d.scontro.map((id) => [id]), 'evento', { seed, variante: { tipo: 'esplora', luogo } });
  return S;
}
const finisci = (S) => { const st = S.combat5e, rng = L5.rngDi(st); for (let i = 0; i < 2500 && !st.scontro.finito; i++) { const d = { scontro: st.scontro, log: st.log, eventi: st.eventi, selezione: null, modo: null }; DEMO.giocaAssente(d, rng); DEMO.giocaMostri(d, rng); } return st.scontro; };
const torre = (n = 2, segni) => partita(n, 'c09_campane', 7, segni).combat5e.scontro;
const eroi = (s) => Object.values(s.creature).filter((c) => c.lato === 'pg');
const L = LUOGHI.c09_campane, H = { emetti() {}, vinci() {}, perdi() {}, ferisci(s, c, q) { c.hp -= q; }, ko: (x) => ({ ok: false, errore: x }), ok: (e) => ({ ok: true, eventi: e }) };
const mostro = (s, x, y, id = 'mm') => { const m = { ...JSON.parse(JSON.stringify(eroi(s)[0])), id, lato: 'mostri', nome: 'Nuvren', hp: 40, hpMax: 40, x, y, condizioni: [] }; delete m.san; s.creature[id] = m; s.ordine.push(id); return m; };

const metti = (s, i, x, y) => Object.assign(eroi(s)[i], { x, y });
const giro = (s, r) => { const ev = [], h = { ...H, emetti: (_, l, e) => l.push(e) }; s.esplora.annuncio = null; s.round = r; ES.fineGiro(s, ev, () => 0.99, h); return ev; };
const G = require('../js/dnd5e/griglia5e.js');

test('ogni tre giri l\'acqua prende una stanza, nell\'ordine scritto, e lo si sa dall\'inizio del giro', () => {
  const s = torre(3), e = s.esplora; e.passo = 1; s.round = 2; assert.equal(ES.marea(s), null); assert.doesNotMatch(ES.allarme(s), /l'acqua (entra|prende)/);
  s.round = 3; assert.equal(ES.marea(s), 'b'); assert.match(ES.allarme(s), /un'altra stanza/); e.scoperte.push('b'); assert.match(ES.allarme(s), /la navata/);
  const ev = giro(s, 4); assert.deepEqual(ES.sommerse(s), ['b']); assert.ok(ev.some((x) => x.fa === 'marea' && /la navata/.test(x.testo))); assert.deepEqual(ES.vista(s).sommerse, ['b']);
  giro(s, 5); giro(s, 6); assert.equal(e.acqua, 1); for (const r of [7, 10, 13, 16, 19]) giro(s, r); assert.deepEqual(ES.sommerse(s), L.marea.stanze, 'non sale oltre'); assert.ok(!L.marea.stanze.includes('a'));
});
test('in acqua un passo ne costa due, tranne ai campanari; a fine giro il freddo toglie Vita solo a chi c\'è dentro', () => {
  const s = torre(2), e = s.esplora; e.passo = 1; e.scoperte.push('b'); e.acqua = 1; ES.bagna(s); metti(s, 0, 1, 6); metti(s, 1, 7, 7);
  const [c, d] = eroi(s); c.passoLieve = false; c.agile = false; const quante = (x) => G.raggiungibili(s.mappa, [], x, 2).size, prima = quante(c); assert.ok(quante({ ...c, passoLieve: true }) > prima);
  const v = [c.hp, d.hp]; giro(s, 5); assert.equal(c.hp, v[0] - L.marea.danno); assert.equal(d.hp, v[1]);
  const m = [...Object.values(e.nascosti).flat(), ...e.arrivi]; assert.ok(m.length && m.every((x) => x.tipoMostro === 'nuvren' && x.passoLieve));
});
test('la campana piccola fa scendere l\'acqua di una stanza, una volta per giro, e si sente', () => {
  const s = torre(2), e = s.esplora, c = CB.attivo(s); e.passo = 1; const suona = () => ES.gesti(s, c).find((g) => g.tipo === 'rintocca');
  Object.assign(c, { x: 6, y: 5 }); assert.ok(!suona(), 'senza acqua non serve'); e.acqua = 2; ES.bagna(s); const n = s.mappa.difficile.length; assert.ok(suona());
  const a = e.allarme; assert.equal(CB.azione(s, { tipo: 'rintocca', id: '' }).ok, true); assert.deepEqual(ES.sommerse(s), ['b']); assert.equal(e.allarme, a + 1); assert.ok(s.mappa.difficile.length < n); assert.ok(!suona(), 'già suonata');
  s.round += 1; assert.ok(suona()); Object.assign(c, { x: 8, y: 8 }); assert.ok(!suona(), 'da lontano no');
});
test('l\'acqua si salva e riparte uguale; un salvataggio senza acqua si completa', () => {
  const s = torre(3); s.esplora.passo = 1; giro(s, 4); const u = JSON.parse(JSON.stringify(s)); giro(s, 7); giro(u, 7); assert.deepEqual(u.mappa.difficile, s.mappa.difficile); assert.equal(u.esplora.acqua, 2);
  const w = torre(3); delete w.esplora.acqua; assert.deepEqual(ES.vista(w).sommerse, []);
  const altro = partita(2, 'c08_galleria').combat5e.scontro; assert.equal(ES.marea(altro, 3), null); assert.deepEqual(ES.sommerse(altro), []);
});
test('le assi rimettono in piedi la passerella, Ghel si stacca, la campana grande apre la torre, e lì l\'acqua non c\'è più', () => {
  const s = torre(3), e = s.esplora, c = CB.attivo(s); assert.ok(!s.regola, 'niente corrente dove c\'è già la marea'); assert.equal(e.agguato[0].tipoMostro, 'ghel');
  e.scoperte.push('b', 'c', 'd', 'e'); e.passo = 1; e.trovati = 2; e.messi = 1; Object.assign(c, { x: 13, y: 6 }); s.turno.azione = true;
  assert.equal(CB.azione(s, { tipo: 'esamina', id: 'pontile' }).ok, true); assert.equal(ES.passo(s).tipo, 'lavora'); assert.ok(Object.values(s.creature).some((m) => m.tipoMostro === 'ghel'));
  e.rotti = 9; e.acqua = 3; ES.arrivati(s, [], H); assert.equal(ES.passo(s).tipo, 'arriva'); assert.ok(e.porte.find((p) => p.id === '1').aperta);
  eroi(s).forEach((o, i) => Object.assign(o, { x: 12 + i % 2, y: 1 + (i > 1) })); ES.arrivati(s, [], H); assert.ok(ES.calmo(s)); assert.deepEqual(ES.sommerse(s), []); assert.ok(!s.mappa.difficile.length);
});
test('le passerelle si attraversano in pace, in uno e in otto; la torre si vince', () => {
  for (const n of [1, 8]) assert.equal(finisci(partita(n, 'c09_passerelle')).esito, 'vittoria', 'in ' + n);
  for (const n of [1, 3, 8]) { let v = 0; for (let k = 1; k <= 5; k++) { const s = finisci(partita(n, 'c09_campane', k * 13)); assert.ok(s.finito, `in ${n}: fermo a «${ES.testo(s)}»`); v += s.esito === 'vittoria'; } assert.ok(v >= 3, `in ${n}: ${v} su 5`); }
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
  S.c.cap = 8; for (let i = 0; i < n; i++) C.applica(S, { type: 'pronto', pid: 'p' + i }, { dev: 'd' + i });
  return S;
}
const chiudi = (S) => { const s = S.combat5e.scontro; s.finito = true; s.esito = 'vittoria'; SQ._.fine5e(S); C.applica(S, { type: 'tick' }, { dev: 'host' }); };
const vota = (S) => { for (const k of ['0', '1']) C.applica(S, { type: 'voto', pid: 'p' + k, v: C.scelte(S, C.scena(S))[0].i }, { dev: 'd' + k }); };
const passa = (S) => { const v = C.votazione(S); if (v && v.tipo === 'avanti') C.applica(S, { type: 'avanti', pid: 'p0' }, { dev: 'd0' }); else vota(S); };
const dove = (S) => (S.combat5e ? S.combat5e.scontro.esplora?.luogo || 'scontro' : S.c.scena || S.c.fase);

test('prima le passerelle, poi il volto da disegnare, poi la torre; e il capitolo finisce', () => {
  const S = campagna(); for (let i = 0; i < 4 && !S.combat5e; i++) passa(S);
  assert.equal(dove(S), 'c09_passerelle'); chiudi(S); for (let i = 0; i < 4 && dove(S) !== 'c09_guarigione'; i++) passa(S);
  assert.equal(dove(S), 'c09_guarigione'); assert.ok(C.gioco(S)); S.c.giochi = { ...(S.c.giochi || {}), c09_guarigione: 'bene' };
  for (let i = 0; i < 4 && !S.combat5e; i++) passa(S);
  assert.equal(dove(S), 'c09_campane'); chiudi(S); for (let i = 0; i < 8 && S.c.cap === 8; i++) S.combat5e ? chiudi(S) : passa(S);
  assert.equal(S.c.cap, 9);
});
test('una partita salvata a metà del capitolo vecchio continua fino in fondo', () => {
  for (const id of ['c09_valle', 'c09_cappella', 'c09_offerta', 'c09_guarigione', 'c09_sera']) {
    let S = campagna(); S.combat5e = null; Object.assign(S.c, { dopo: null, ritorno: null, fase: 'scena', scena: id, voti: {}, esito: null, giochi: { c09_guarigione: 'bene' } }); delete S.c.soglia; S = JSON.parse(JSON.stringify(S));
    assert.ok(C.scelte(S, C.scena(S)).length > 1, id + ': le scelte di prima');
    for (let g = 0; S.c.cap === 8 && g < 40; g++) {
      // I Nuvren possono abbattere i due eroi al primo giro, prima del comando di chiusura.
      if (S.c.fase === 'citta') {
        assert.ok(S.disfatte && S.c.ritorno, 'ritorno inatteso senza scontro da riprendere');
        for (const pid of S.membri) C.applica(S, {type:'pronto',pid}, {dev:S.pgs[pid].owner});
      } else if (S.combat5e) chiudi(S);
      else passa(S);
    }
    assert.equal(S.c.cap, 9, id + ' si è fermata in ' + dove(S));
  }
});
test('nessun segno del capitolo vecchio va perso', () => {
  const { segni } = require('../js/content/esplora_v2.js'), ho = new Set(segni());
  for (const x of ['c09_santi_ascoltati', 'c09_valle_r1', 'c09_valle_r2', 'c09_nomi_spiegati', 'c09_santi_veri', 'c09_cappella_r2', 'c09_cappella_r3', 'c09_ferita_curata', 'c09_nome_tenuto', 'c09_volto_tenuto', 'c09_guarigione_r1', 'c09_volto_perso', 'c09_volto_inciso', 'c09_fuoco_visto', 'c09_sera_r2']) assert.ok(ho.has(x), x);
  assert.ok(LUOGHI.c09_passerelle.scelte.some((q) => q.vie.some((v) => (v.segni || []).includes('id_chir_gratis'))));
});
