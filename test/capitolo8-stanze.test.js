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
const galleria = (n = 2, segni) => partita(n, 'c08_galleria', 7, segni).combat5e.scontro;
const eroi = (s) => Object.values(s.creature).filter((c) => c.lato === 'pg');
const L = LUOGHI.c08_galleria, H = { emetti() {}, vinci() {}, perdi() {}, ferisci(s, c, q) { c.hp -= q; }, ko: (x) => ({ ok: false, errore: x }), ok: (e) => ({ ok: true, eventi: e }) };
const mostro = (s, x, y, id = 'mm') => { const m = { ...JSON.parse(JSON.stringify(eroi(s)[0])), id, lato: 'mostri', nome: 'Lurr', hp: 40, hpMax: 40, x, y, condizioni: [] }; delete m.san; s.creature[id] = m; s.ordine.push(id); return m; };

const metti = (s, i, x, y) => Object.assign(eroi(s)[i], { x, y });
const suona = (s) => { const ev = [], h = { ...H, emetti: (_, l, e) => l.push(e) }; s.esplora.annuncio = null; s.round = 4; ES.fineGiro(s, ev, () => 0.99, h); return ev; };

test('il corno suona ogni tre giri, e chi è solo e lontano dalle lampade lo sa in tempo', () => {
  const s = galleria(3); s.esplora.passo = 1;
  metti(s, 0, 8, 7); metti(s, 1, 7, 8); metti(s, 2, 8, 8); s.round = 2; assert.equal(ES.corno(s), null); assert.doesNotMatch(ES.allarme(s), /corno/);
  s.round = 3; assert.ok(ES.corno(s)); assert.equal(ES.chiamati(s).length, 0); assert.match(ES.allarme(s), /siete al sicuro/);
  metti(s, 2, 2, 8); s.esplora.scoperte.push('b'); assert.deepEqual(ES.chiamati(s).map((c) => c.id), ['p2']); assert.match(ES.allarme(s), new RegExp(eroi(s)[2].nome + ' è solo'));
  metti(s, 2, 1, 8); assert.equal(ES.chiamati(s).length, 0, 'accanto alla lampada'); s.esplora.buie.push('b'); assert.equal(ES.chiamati(s).length, 1, 'spenta, non protegge');
  eroi(s)[2].lume = true; assert.equal(ES.chiamati(s).length, 0, 'con la lanterna in mano');
});
test('chi risponde fa tre passi verso il corno, senza passare i muri; gli altri restano', () => {
  const s = galleria(3); s.esplora.passo = 1; s.esplora.scoperte.push('b', 'c', 'd');
  for (const id of ['5', '7']) { const p = s.esplora.porte.find((q) => q.id === id); p.aperta = true; s.mappa.celle[p.y][p.x] = 0; }
  metti(s, 0, 8, 7); metti(s, 1, 8, 8); metti(s, 2, 2, 8); const ev = suona(s), c = eroi(s)[2];
  assert.equal(c.x, 5, c.x + ',' + c.y); assert.equal(s.mappa.celle[c.y][c.x], 0); assert.deepEqual([eroi(s)[0].x, eroi(s)[1].x], [8, 8]);
  assert.ok(ev.some((e) => e.tipo === 'muovi' && e.id === 'p2' && e.via.length === 3)); assert.ok(ev.some((e) => /due note/.test(e.testo || '')));
});
test('da soli bastano le lampade, e dove non c\'è il corno non cambia niente', () => {
  const s = galleria(1); s.esplora.passo = 1; s.round = 3; metti(s, 0, 9, 7); assert.equal(ES.chiamati(s).length, 1); metti(s, 0, 6, 8); assert.equal(ES.chiamati(s).length, 0);
  const t = partita(1, 'c07_archivio').combat5e.scontro; for (t.round = 1; t.round < 10; t.round++) assert.equal(ES.corno(t), null);
});
test('un salvataggio a metà giro riparte uguale: il corno non tiene niente fuori dallo stato', () => {
  const s = galleria(3), u = JSON.parse(JSON.stringify(s)); suona(s); suona(u); assert.deepEqual(eroi(s).map((c) => [c.x, c.y]), eroi(u).map((c) => [c.x, c.y]));
});
test('la lista intera chiama Mirak, i nomi giusti gli tolgono la gente, e la galleria si apre da sola', () => {
  const s = galleria(3), e = s.esplora, c = CB.attivo(s); assert.equal(e.agguato[0].tipoMostro, 'mirak'); assert.equal(e.punti.filter((p) => p.pieno).length, 2);
  for (const l of [...Object.values(e.nascosti).flat(), ...e.arrivi]) assert.equal(l.tipoMostro, 'dolven');
  e.passo = 1; e.trovati = 2; e.messi = 1; e.scoperte = ['a', 'c', 'd', 'b', 'e', 'g']; e.nascosti = {}; c.x = 7; c.y = 4; s.turno.azione = true;
  assert.ok(CB.azione(s, { tipo: 'esamina', id: 'banco' }, { rng: () => 0.5 }).ok); assert.equal(e.passo, 2); assert.ok(Object.values(s.creature).some((m) => m.tipoMostro === 'mirak')); assert.match(ES.testo(s), /0 di 4/);
  e.rotti = 3; c.x = 2; c.y = 5; s.turno.azione = true; for (const m of Object.values(s.creature)) if (m.lato !== 'pg') { m.x = 8; m.y = 5; }
  assert.ok(CB.azione(s, { tipo: 'esamina', id: 'nomi' }, { rng: () => 0.95 }).ok); assert.equal(e.passo, 3); assert.ok(e.porte.find((p) => p.id === '1').aperta);
  const z = ES.passo(s).celle; for (const q of z) assert.equal(s.mappa.celle[q.y][q.x], 0, `${q.x},${q.y}`); assert.ok(z.length >= 8);
  eroi(s).forEach((o, i) => Object.assign(o, z[i])); ES.arrivati(s, [], H); assert.equal(e.passo, 4); assert.ok(ES.calmo(s)); assert.equal(ES.corno({ ...s, round: 6 }), null, 'finito il pericolo il corno tace');
});
test('chi ha giurato e prende le schegge rompe il giuramento; chi non ha giurato no', () => {
  const o = L.scelte.find((q) => q.id === 'lampade'), quali = (segni) => { const s = galleria(1); s.esplora.frutti.segni = segni; return o.vie.filter((v) => ES.viaPer(s, eroi(s)[0], v)).map((v) => v.segno || v.n); };
  assert.ok(quali(['c08_bruciare_mai']).includes('c08_giuramento_rotto')); assert.ok(!quali(['c08_bruciare_forse']).includes('c08_giuramento_rotto')); assert.ok(quali([]).length >= 3, 'chi tace può comunque scegliere');
});
test('quello che è successo prima conta', () => {
  assert.equal(galleria(2, { c08_voci_confuse: 1 }).esplora.allarme, 3); assert.equal(galleria(2, { c08_voci_distinte: 1, c07_guardia: 1 }).esplora.indizi, galleria(2).esplora.indizi + 2);
});
test('la nicchia si attraversa in pace, in uno e in otto', () => { for (const n of [1, 8]) { const s = finisci(partita(n, 'c08_nicchia')); assert.equal(s.esito, 'vittoria', 'in ' + n); assert.ok(s.round < 22, s.round + ' giri'); } });
test('le sette lampade sono sette, una per stanza, e si vince senza restare mai fermi', () => {
  const lampade = [...L.arredi, ...L.scelte].filter((q) => q.forma === 'lampione'), st = (q) => L.pianta[q.y][q.x].toLowerCase(); assert.equal(lampade.length, 7); assert.equal(new Set(lampade.map(st)).size, 7);
  for (const n of [1, 3, 8]) { let v = 0; for (let k = 1; k <= 5; k++) { const s = finisci(partita(n, 'c08_galleria', k * 13)); assert.ok(s.finito, `in ${n}: fermo a «${ES.testo(s)}»`); v += s.esito === 'vittoria'; } assert.ok(v >= 3, `in ${n}: ${v} su 5`); }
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
  S.c.cap = 7; for (let i = 0; i < n; i++) C.applica(S, { type: 'pronto', pid: 'p' + i }, { dev: 'd' + i });
  return S;
}
const chiudi = (S) => { const s = S.combat5e.scontro; s.finito = true; s.esito = 'vittoria'; SQ._.fine5e(S); C.applica(S, { type: 'tick' }, { dev: 'host' }); };
const vota = (S) => { for (const k of ['0', '1']) C.applica(S, { type: 'voto', pid: 'p' + k, v: C.scelte(S, C.scena(S))[0].i }, { dev: 'd' + k }); };
const passa = (S) => { const v = C.votazione(S); if (v && v.tipo === 'avanti') C.applica(S, { type: 'avanti', pid: 'p0' }, { dev: 'd0' }); else vota(S); };
const dove = (S) => (S.combat5e ? S.combat5e.scontro.esplora?.luogo || 'scontro' : S.c.scena || S.c.fase);

test('prima la nicchia, poi le voci nella nebbia, poi le lampade; e l\'atto finisce', () => {
  const S = campagna();
  for (let i = 0; i < 4 && !S.combat5e; i++) passa(S);
  assert.equal(dove(S), 'c08_nicchia'); chiudi(S);
  for (let i = 0; i < 4 && dove(S) !== 'c08_corpo'; i++) passa(S);
  assert.equal(dove(S), 'c08_corpo'); assert.ok(!S.combat5e && C.gioco(S)); S.c.giochi = { ...(S.c.giochi || {}), c08_corpo: 'bene' };
  for (let i = 0; i < 4 && !S.combat5e; i++) passa(S);
  assert.equal(S.combat5e.scontro.esplora.luogo, 'c08_galleria'); chiudi(S);
  for (let i = 0; i < 8 && S.c.cap === 7; i++) S.combat5e ? chiudi(S) : passa(S);
  assert.equal(S.c.cap, 8);
});
test('una partita salvata a metà del capitolo vecchio continua fino in fondo', () => {
  for (const id of ['c08_lettura', 'c08_pagina', 'c08_corpo', 'c08_decisione', 'c08_lampade', 'c08_fine_atto']) {
    let S = campagna(); S.combat5e = null; Object.assign(S.c, { dopo: null, ritorno: null, fase: 'scena', scena: id, voti: {}, esito: null, giochi: { c08_corpo: 'bene' } }); delete S.c.soglia; S = JSON.parse(JSON.stringify(S));
    assert.ok(C.scelte(S, C.scena(S)).length > 1, id + ': le scelte di prima');
    for (let g = 0; S.c.cap === 7 && g < 40; g++) S.combat5e ? chiudi(S) : passa(S);
    assert.equal(S.c.cap, 8, id + ' si è fermata in ' + dove(S));
  }
});
test('nessun segno del capitolo vecchio va perso', () => {
  const { segni } = require('../js/content/esplora_v2.js'), ho = new Set(segni());
  for (const x of ['c08_lutto_noto', 'c08_lutto_negato', 'c08_pagina_r0', 'c08_pagina_r2', 'c08_corpo_r0', 'c08_corpo_r1', 'c08_corpo_r2', 'c08_bruciare_mai', 'c08_bruciare_forse', 'c08_lampade_spente', 'c08_giuramento_rotto', 'c08_avviso', 'c08_nome_inciso']) assert.ok(ho.has(x), x);
});

test('caduto il capo, il tempo non fa più perdere; finché è in piedi o deve ancora arrivare sì', () => {
  for (const id of Object.keys(LUOGHI).filter((k) => LUOGHI[k].agguato && (LUOGHI[k].eventi || []).some((v) => v.fa === 'perso'))) {
    const prova = (capo) => {
      const s = partita(2, id).combat5e.scontro; let perso = 0;
      s.esplora.evento = LUOGHI[id].eventi.findIndex((v) => v.fa === 'perso'); s.esplora.allarme = 99; s.round = 50;
      if (capo) { const m = mostro(s, 0, 0, 'capo'); m.capo5 = true; m.stato = capo; if (capo === 'morto') m.hp = 0; s.esplora.agguato = []; }
      ES.fineGiro(s, [], () => 0.99, { ...H, perdi() { perso++; } });
      return { perso, dice: ES.allarme(s) };
    };
    assert.equal(prova('morto').perso, 0, id);
    assert.equal(prova('attivo').perso, 1, id + ' con il capo in piedi');
    assert.equal(prova(null).perso, 1, id + ' con il capo ancora da arrivare');
  }
});
