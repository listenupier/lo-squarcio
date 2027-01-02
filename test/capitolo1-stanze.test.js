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
  const S = { strato: 0, membri: [], pgs: {}, log: [], c: { segni } };
  for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, livello: 1 }); Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, nome: p.nome + i }); S.membri.push(p.id); S.pgs[p.id] = p; }
  const d = Object.values(STORIA).find((x) => x.luogo === luogo);
  L5.avvia(S, d.scontro.map((id) => [id]), 'evento', { seed, variante: { tipo: 'esplora', luogo } });
  return S;
}
const accantoA = (s, c, q) => { for (let y = q.y - 1; y <= q.y + 1; y++) for (let x = q.x - 1; x <= q.x + 1; x++) if ((s.mappa.celle[y] || [])[x] === 0 && !Object.values(s.creature).some((o) => o !== c && o.x === x && o.y === y)) { c.x = x; c.y = y; return; } assert.fail('nessun posto accanto'); };
const fa = (s, id, via, tiro = 0.99) => { const c = CB.attivo(s), L = ES.luogoDi(s.esplora.luogo), q = L.scelte.find((x) => x.id === id); accantoA(s, c, q); s.esplora.scoperte = [...new Set([...s.esplora.scoperte, s.mappa.stanze[q.y][q.x]])]; s.turno.azioni = 2; s.turno.azione = true; return CB.azione(s, { tipo: 'esamina', id, via }, { rng: () => tiro }); };
const finisci = (S) => { const st = S.combat5e, rng = L5.rngDi(st); for (let i = 0; i < 2500 && !st.scontro.finito; i++) { const d = { scontro: st.scontro, log: st.log, eventi: st.eventi, selezione: null, modo: null }; DEMO.giocaAssente(d, rng); if (!st.scontro.finito && CB.attivo(st.scontro).lato !== 'pg') DEMO.giocaMostri(d, rng); } return st.scontro; };

test('un luogo calmo non ha mostri, allarme né gesti, e non finisce da solo', () => {
  const s = partita(3, 'c01_aldrenn').combat5e.scontro;
  assert.equal(Object.values(s.creature).filter((c) => c.lato !== 'pg').length, 0);
  assert.equal(s.finito, false);
  assert.deepEqual(ES.gesti(s, CB.attivo(s)), []);
  for (let k = 0; k < 12; k++) CB.azione(s, { tipo: 'fine' }, { rng: Math.random });
  assert.equal(s.esplora.allarme, 0); assert.equal(s.finito, false);
  assert.match(ES.allarme(s), /nessuno/i);
});
test('gli scopi vengono uno dopo l\'altro: prima la risposta a Venn, poi la porta', () => {
  const s = partita(3, 'c01_aldrenn').combat5e.scontro;
  assert.equal(ES.passo(s).tipo, 'scelta');
  assert.equal(ES.cose(s).some((o) => o.id === 'monete'), false, 'le monete arrivano dopo');
  assert.ok(fa(s, 'incarico', 0).ok);
  assert.equal(ES.passo(s).tipo, 'arriva');
  assert.ok(ES.cose(s).some((o) => o.id === 'monete'));
  assert.equal(ES.vista(s).porte.find((p) => p.id === '1').segnata, true, 'la porta giusta si accende');
  const meta = ES.passo(s).celle; s.esplora.scoperte.push('b', 'p');
  const pg = Object.values(s.creature); pg[0].x = meta[0].x; pg[0].y = meta[0].y;
  s.turno.azione = true; CB.azione(s, { tipo: 'schivata' }, {}); assert.equal(s.finito, false, 'uno su tre non basta');
  pg[1].x = meta[1].x; pg[1].y = meta[1].y; CB.azione(s, { tipo: 'fine' }, {});
  assert.equal(s.esito, 'vittoria');
  assert.deepEqual(ES.segni(s), ['c01_anticipo_preso']);
  assert.equal(ES.incasso(s).lumite, 40);
});
test('una prova andata male chiude la scelta senza lasciare il segno', () => {
  const s = partita(2, 'c01_aldrenn').combat5e.scontro, c = CB.attivo(s), eco = c.san;
  assert.ok(fa(s, 'incarico', 1, 0.01).ok);
  assert.deepEqual(ES.segni(s), []); assert.equal(ES.incasso(s).xp, 0); assert.equal(c.san, eco - 3);
  assert.equal(ES.passo(s).tipo, 'arriva');
});
test('una via riservata la può scegliere solo chi ha quella storia', () => {
  const s = partita(2, 'c01_aldrenn').combat5e.scontro; fa(s, 'incarico', 0);
  assert.equal(fa(s, 'monete', 1).ok, false);
  CB.attivo(s).background = 'archivista'; assert.ok(fa(s, 'monete', 1).ok);
  assert.ok(ES.segni(s).includes('c01_nome_moneta'));
});
function cassa(n = 3) { const s = partita(n, 'c01_haldrim').combat5e.scontro; s.esplora.scoperte.push('c', 'k'); s.esplora.nascosti = {}; s.esplora.trovati = s.esplora.serve; const c = CB.attivo(s); accantoA(s, c, { x: 12, y: 0 }); for (let k = 0; k < s.esplora.serve; k++) { s.turno.azioni = 2; s.turno.azione = true; assert.ok(CB.azione(s, { tipo: 'esamina', id: 'cera' }, {}).ok); } return s; }
test('la cassa: i segni la aprono, poi si decide, poi si scappa', () => {
  const s = cassa(); assert.equal(s.finito, false); assert.equal(ES.passo(s).id, 'cassa');
  assert.equal(s.esplora.agguato.length, 1);
  assert.ok(fa(s, 'cassa', 1).ok);
  assert.equal(Object.values(s.creature).filter((c) => c.lato !== 'pg').length, 0, 'chiusa, non sveglia nessuno');
  assert.equal(ES.passo(s).tipo, 'arriva'); assert.ok(ES.segni(s).includes('c01_cassa_sigillata'));
});
test('aprirla fino in fondo fa scendere il capo; chi l\'ha osservato sa dove colpirlo', () => {
  const s = cassa(), v = s.esplora.agguato[0].hpMax;
  fa(s, 'travi', 0); assert.equal(s.esplora.agguato[0].hpMax, Math.round(v * 0.8));
  fa(s, 'cassa', 0, 0.01);
  const m = Object.values(s.creature).filter((c) => c.lato !== 'pg'); assert.equal(m.length, 1); assert.equal(m[0].tipoMostro, 'harkul');
  assert.ok(ES.segni(s).includes('c01_cassa_aperta'), 'anche se la prova va male la cassa è aperta');
});
test('presa la cassa resta il tempo di scappare: l\'allarme alto si abbassa, quello basso non cambia', () => {
  for (const [prima, dopo] of [[34, 28], [10, 10]]) {
    const s = cassa(); s.esplora.allarme = prima; assert.ok(fa(s, 'cassa', 1).ok);
    assert.equal(ES.passo(s).tipo, 'arriva'); assert.equal(s.esplora.allarme, dopo);
  }
});
test('farla tacere costa due indizi', () => {
  const s = cassa(); assert.equal(fa(s, 'cassa', 3).ok, false); s.esplora.indizi = 2; assert.ok(fa(s, 'cassa', 3).ok); assert.equal(s.esplora.indizi, 0);
});
test('quello che la guardia vi ha detto vale laggiù: un indizio e il passaggio', () => {
  const s = partita(2, 'c01_haldrim', 7, { c01_lampade_r1: 1 }).combat5e.scontro;
  assert.equal(s.esplora.indizi, 1); assert.equal(s.esplora.varco, true);
});
test('chi gioca da solo arriva in fondo ai luoghi calmi, in uno e in otto', () => {
  for (const id of ['c01_aldrenn', 'c01_ritorno']) for (const n of [1, 8]) { const s = finisci(partita(n, id)); assert.equal(s.esito, 'vittoria', `${id} in ${n}`); assert.ok(s.round < 14, `${id} in ${n}: ${s.round} giri`); }
});
test('le cantine si vincono, con la cassa e senza bloccarsi', () => {
  let v = 0; for (let k = 1; k <= 6; k++) { const s = finisci(partita(3, 'c01_haldrim', k * 11)); assert.ok(s.finito, 'non resta mai ferma'); v += s.esito === 'vittoria'; } assert.ok(v >= 4, `${v} su 6`);
});

/* ---- La campagna: si entra nei luoghi, e chi aveva salvato a metà capitolo va avanti ---- */
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js'), C = require('../js/campagna.js'), V2 = require('../js/content/campagna_v2.js'), NV = require('../js/dnd5e/nemici-v2.js');
const ctx = {}; vm.createContext(ctx); for (const f of ['vault_v2_storia', 'png', 'varie']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/content/' + f + '.js'), 'utf8'), ctx);
const A = V2.adatta(ctx.SQ_VAULT_V2, NV); Object.assign(ctx, { SQ_STORIA1: { capitoli: A.capitoli, scene: A.scene }, SQ_STORIA2: { capitoli: [], scene: [], finali: A.finali }, SQ_STORIA3: { capitoli: [], scene: [] } });
function campagna(n = 2) { C.carica(ctx); const S = C.nuova('T'); for (let i = 0; i < n; i++) { const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, owner: 'd' + i, nome: 'P' + i }); Object.assign(p, { v5e: true, genere: 'm', gilda: 'cavatore', lumite: 20, zaino: [] }); C.applica(S, { type: 'unisci', pg: p }, { dev: 'd' + i }); } for (let i = 0; i < n; i++) C.applica(S, { type: 'pronto', pid: 'p' + i }, { dev: 'd' + i }); return S; }
const chiudi = (S, segni = []) => { const s = S.combat5e.scontro; s.esplora.segni = [...(s.esplora.segni || []), ...segni]; s.finito = true; s.esito = 'vittoria'; SQ._.fine5e(S); C.applica(S, { type: 'tick' }, { dev: 'host' }); };
const dove = (S) => (S.combat5e ? S.combat5e.scontro.esplora.luogo : S.c.scena || S.c.fase);

test('il capitolo intero: la sala, le cantine, il ritorno; quello che si trova passa avanti', () => {
  const S = campagna(); assert.equal(dove(S), 'c01_aldrenn'); assert.equal(S.combat5e.scontro.esplora.scoperte.length, 1);
  S.c.segni.c01_nome_moneta = 1; const xp = S.pgs.p0.xp; chiudi(S);
  assert.equal(S.pgs.p0.xp, xp, 'un luogo calmo non regala vittorie');
  assert.equal(dove(S), 'c01_haldrim');
  assert.ok(S.combat5e.scontro.esplora.avvisi.some((a) => /Ysolde/.test(a.testo)), 'la moneta torna sulle scale');
  chiudi(S); for (let i = 0; i < 4 && S.c.scena; i++) { const sc = C.scena(S), v = C.votazione(S); if (v.tipo === 'avanti') C.applica(S, { type: 'avanti', pid: 'p0' }, { dev: 'd0' }); else for (const k of ['0', '1']) C.applica(S, { type: 'voto', pid: 'p' + k, v: C.scelte(S, sc)[0].i }, { dev: 'd' + k }); }
  assert.equal(dove(S), 'c01_ritorno'); chiudi(S);
  assert.equal(dove(S), 'haldrim_uscite');
  assert.equal(S.c.cap, 0);
  for (const k of ['0','1']) assert.ok(!C.applica(S, {type:'voto', pid:'p'+k, v:0, da:'haldrim_uscite'}, {dev:'d'+k}));
  assert.equal(C.votazione(S).tipo, 'avanti');
  assert.ok(!C.applica(S, {type:'avanti',pid:'p0'}, {dev:'d0'}));
  assert.equal(S.c.viaHaldrim, 'alto');
  for (const id of S.membri) assert.equal(S.pgs[id].scorza, 4);
  assert.equal(S.c.cap, 1); assert.equal(S.c.fase, 'citta');
});
test('una partita salvata a metà del capitolo vecchio continua, scena per scena, fino in fondo', () => {
  for (const id of ['c01_sala', 'c01_anticipo', 'c01_lampade', 'c01_scale', 'c01_cantine', 'c01_cassa', 'c01_risalita']) {
    let S = campagna(); S.combat5e = null; Object.assign(S.c, { dopo: null, ritorno: null, fase: 'scena', scena: id, voti: {}, esito: null }); S = JSON.parse(JSON.stringify(S));
    assert.ok(C.scelte(S, C.scena(S)).length, id);
    let g = 0; while (S.c.cap === 0 && g++ < 40) {
      if (S.combat5e) { chiudi2(S); continue; }
      const v = C.votazione(S);
      if (S.c.luogo && !S.c.esito && S.c.scena === 'c01_cantine') S.c.luogo.aperta = true;
      if (v && v.tipo === 'avanti') C.applica(S, { type: 'avanti', pid: 'p0' }, { dev: 'd0' });
      else for (const k of ['0', '1']) C.applica(S, { type: 'voto', pid: 'p' + k, v: C.scelte(S, C.scena(S))[0].i }, { dev: 'd' + k });
    }
    assert.equal(S.c.cap, 1, id + ' si è fermata in ' + dove(S));
  }
});
function chiudi2(S) { const s = S.combat5e.scontro; s.finito = true; s.esito = 'vittoria'; SQ._.fine5e(S); C.applica(S, { type: 'tick' }, { dev: 'host' }); }
