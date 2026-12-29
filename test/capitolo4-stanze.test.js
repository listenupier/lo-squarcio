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
const dogana = (n = 2, segni) => partita(n, 'c04_dogana', 7, segni).combat5e.scontro;
const eroi = (s) => Object.values(s.creature).filter((c) => c.lato === 'pg');
const rito = LUOGHI.c04_dogana.rito;
const H = { emetti() {}, vinci() {}, perdi() {} };
/* apre la stanza del rito e mette l'eroe di turno accanto al tavolo */
function alTavolo(s) {
  const k = s.mappa.stanze[rito.y][rito.x];
  for (const c of (s.esplora.nascosti[k] || [])) { s.creature[c.id] = c; s.ordine.push(c.id); }
  delete s.esplora.nascosti[k]; s.esplora.scoperte.push(k);
  const c = CB.attivo(s);
  for (let y = rito.y - 1; y <= rito.y + 1; y++) for (let x = rito.x - 1; x <= rito.x + 1; x++) if ((s.mappa.celle[y] || [])[x] === 0 && !Object.values(s.creature).some((o) => o !== c && o.x === x && o.y === y)) { c.x = x; c.y = y; }
  return c;
}

test('la dogana comincia con un rito da fermare, e lo dice con i giri che mancano', () => {
  const s = dogana();
  assert.equal(ES.passo(s).tipo, 'ferma'); assert.ok(s.esplora.mancano >= 5);
  assert.match(ES.testo(s), /mancano \d+ giri/);
  const m = s.esplora.mancano; giro(s); assert.equal(s.esplora.mancano, m - 1);
});
test('chi scrive sta al suo tavolo, non si muove, non attacca e non si elude', () => {
  const s = dogana(), c = alTavolo(s), o = s.creature.officiante, da = [o.x, o.y];
  assert.ok(o.officia); assert.equal(o.tipoMostro, rito.officiante.id);
  assert.notEqual((ES.daEludere(s, c) || {}).id, 'officiante');
  const hp = eroi(s).map((q) => q.hp).join(); s.esplora.arrivi = []; s.esplora.annuncio = null;
  for (const m of Object.values(s.creature)) if (m.lato !== 'pg' && !m.officia) delete s.creature[m.id]; s.ordine = s.ordine.filter((id) => s.creature[id]);
  giro(s); assert.deepEqual([o.x, o.y], da); assert.equal(eroi(s).map((q) => q.hp).join(), hp);
});
test('rovinare le tavolette ferma il rito, e i mostri se ne vanno', () => {
  const s = dogana(); alTavolo(s);
  for (let i = 0; i < 40 && ES.passo(s).tipo === 'ferma'; i++) { const c = CB.attivo(s); if (c.lato === 'pg' && ES.accanto(c, [rito]) && s.turno.azione) assert.ok(CB.azione(s, { tipo: 'esamina', id: rito.id }, { rng: () => 0.94 }).ok); else { s.esplora.mancano = 9; CB.azione(s, { tipo: 'fine' }, { rng: () => 0.94 }); } }
  assert.equal(ES.passo(s).id, 'nome'); assert.ok(ES.segni(s).includes('c04_tavoletta_spezzata'));
  assert.equal(Object.values(s.creature).filter((c) => c.lato !== 'pg').length, 0);
});
test('abbattere chi scrive ferma il rito lo stesso', () => {
  const s = dogana(); alTavolo(s); const o = s.creature.officiante; o.hp = 0; o.stato = 'morto'; ES.arrivati(s, [], H);
  assert.equal(ES.passo(s).id, 'nome'); assert.ok(ES.segni(s).includes('c04_tavoletta_spezzata'));
});
test('se il tempo finisce non si perde: i nomi sono scritti, costa Eco, e chi scriveva combatte', () => {
  const s = dogana(); alTavolo(s); s.esplora.mancano = 1; const eco = eroi(s).map((c) => c.san);
  giro(s);
  assert.equal(s.finito, false); assert.equal(ES.passo(s).id, 'nome'); assert.ok(ES.segni(s).includes('c04_nomi_scritti'));
  assert.ok(eroi(s).every((c, i) => c.san < eco[i])); assert.ok(!s.creature.officiante.officia);
});
test('il nome sveglia Dovren, qualunque sia la risposta', () => {
  const nome = LUOGHI.c04_dogana.scelte.find((q) => q.id === 'nome');
  for (const v of nome.vie) assert.ok(v.fa === 'sveglia' && (!v.ko || v.ko.fa === 'sveglia'), v.n);
});
test('i piatti: serve la quota, e metà di qua e metà di là', () => {
  const s = dogana(4), p = LUOGHI.c04_dogana.passi.findIndex((q) => q.piatti), P = LUOGHI.c04_dogana.passi[p].piatti, l = eroi(s);
  s.esplora.passo = p; const k = s.mappa.stanze[P[0].celle[0].y][P[0].celle[0].x]; s.esplora.scoperte.push(k);
  l.slice(0, 3).forEach((c, i) => Object.assign(c, P[0].celle[i])); ES.arrivati(s, [], H);
  assert.equal(s.esplora.passo, p, 'tutti da una parte non vale'); assert.match(ES.testo(s), /3.*0/);
  Object.assign(l[2], P[1].celle[0]); ES.arrivati(s, [], H);
  assert.equal(s.esplora.passo, p, 'esserci non basta: conta la fine del giro');
  s.esplora.mancano = 1; for (const c of eroi(s)) c.san = 99; s.esplora.agguato = []; giro(s);
  assert.equal(s.esplora.passo, p + 1); assert.ok(s.esplora.porte.find((q) => q.id === '6').aperta, 'la porta bassa si raggiunge anche se qualcuno è a terra sulla soglia'); assert.ok(ES.calmo(s));
});
test('da soli basta salire su un piatto', () => {
  const s = dogana(1), p = LUOGHI.c04_dogana.passi.findIndex((q) => q.piatti); s.esplora.passo = p;
  Object.assign(eroi(s)[0], LUOGHI.c04_dogana.passi[p].piatti[1].celle[0]); s.esplora.mancano = 1; giro(s); assert.equal(s.esplora.passo, p + 1);
});
test('Dovren colpisce un giro sì e uno no: quando legge si corre, e lo si vede prima', () => {
  const s = dogana(3), m = s.esplora.agguato[0], IA = require('../js/dnd5e/ia-mostri5e.js');
  s.esplora.agguato = []; s.creature[m.id] = m; s.ordine.push(m.id); m.sveglio = s.round;
  const c = eroi(s)[0]; m.x = c.x + 1; m.y = c.y;
  assert.ok(ES.posa(s, m)); assert.equal(ES.voglie(s).find((v) => v.m === m.id).posa, LUOGHI.c04_dogana.agguato.posa.ora);
  s.indice = s.ordine.indexOf(m.id); if (s.turno) s.turno.id = m.id; s.idx = s.indice;
  const v = eroi(s).map((o) => o.hp); assert.ok(IA.giocaTurno(s, { rng: () => 0.9 }).some((e) => e.parola === 'legge')); assert.deepEqual(eroi(s).map((o) => o.hp), v);
  s.round = m.sveglio + 1; assert.equal(ES.posa(s, m), null);
  s.round = m.sveglio + 2; assert.ok(ES.posa(s, m)); m.annuncio = { tipo: 'x' }; assert.equal(ES.posa(s, m), null, 'un colpo annunciato cade lo stesso');
});
test('i piatti stanno nelle due metà che Dovren pesa', () => {
  const L = LUOGHI.c04_dogana, meta = L.pianta[0].length / 2, P = L.passi.find((q) => q.piatti).piatti;
  assert.ok(P[0].celle.every((q) => q.x + 0.5 < meta)); assert.ok(P[1].celle.every((q) => q.x + 0.5 > meta)); assert.ok(P.every((q) => q.celle.length >= 6));
});
test('al palo si arriva solo se uno di voi ha alzato la voce', () => {
  const s = partita(2, 'c04_mattina').combat5e.scontro, palo = LUOGHI.c04_mattina.scelte.find((q) => q.id === 'palo'), c = CB.attivo(s), v = palo.vie.find((x) => x.se === 'c04_piazza_parlato');
  assert.equal(ES.viaPer(s, c, v), false); s.esplora.frutti.segni.push('c04_piazza_parlato'); assert.equal(ES.viaPer(s, c, v), true);
});
test('la storia pesa: chi vi ha seguito alza l\'allarme, chi sa la strada trova Dovren più debole', () => {
  assert.ok(dogana(2, { c04_inseguiti: 1 }).esplora.allarme > dogana().esplora.allarme);
  assert.ok(dogana(2, { c04_strada_a_mente: 1 }).esplora.agguato[0].hpMax < dogana().esplora.agguato[0].hpMax);
});
test('la mattina si attraversa in pace, in uno e in otto', () => {
  for (const n of [1, 8]) { const s = finisci(partita(n, 'c04_mattina')); assert.equal(s.esito, 'vittoria', 'in ' + n); assert.ok(s.round < 22, s.round + ' giri'); }
});
test('la dogana si vince, e non resta mai ferma', () => {
  for (const n of [1, 3, 8]) { let v = 0; for (let k = 1; k <= 5; k++) { const s = finisci(partita(n, 'c04_dogana', k * 13)); assert.ok(s.finito, `in ${n}, seme ${k * 13}: ferma a «${ES.testo(s)}»`); v += s.esito === 'vittoria'; } assert.ok(v >= 3, `in ${n}: ${v} su 5`); }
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
  S.c.cap = 3; for (let i = 0; i < n; i++) C.applica(S, { type: 'pronto', pid: 'p' + i }, { dev: 'd' + i });
  return S;
}
const chiudi = (S) => { const s = S.combat5e.scontro; s.finito = true; s.esito = 'vittoria'; SQ._.fine5e(S); C.applica(S, { type: 'tick' }, { dev: 'host' }); };
const vota = (S) => { for (const k of ['0', '1']) C.applica(S, { type: 'voto', pid: 'p' + k, v: C.scelte(S, C.scena(S))[0].i }, { dev: 'd' + k }); };
const passa = (S) => { const v = C.votazione(S); if (v && v.tipo === 'avanti') C.applica(S, { type: 'avanti', pid: 'p0' }, { dev: 'd0' }); else vota(S); };
const dove = (S) => (S.combat5e ? S.combat5e.scontro.esplora?.luogo || 'scontro' : S.c.scena || S.c.fase);

test('la piazza si apre, poi la mappa si gioca, poi la dogana; e il capitolo finisce', () => {
  const S = campagna(); assert.equal(dove(S), 'c04_mattina');
  Object.assign(S.combat5e.scontro.esplora.frutti, { segni: ['c04_piazza_r2'], oggetti: ['x_guanto'] });
  chiudi(S); assert.ok(S.pgs.p0.zaino.includes('x_guanto') || S.pgs.p1.zaino.includes('x_guanto'), 'il guanto è di qualcuno'); assert.equal(S.c.segni.c04_piazza_r2, 1);
  assert.equal(dove(S), 'c04_mappa'); assert.ok(C.gioco(S), 'la mappa si gioca ancora in squadra');
  S.c.giochi = { ...(S.c.giochi || {}), c04_mappa: 'bene' };
  assert.equal(C.scelte(S, C.scena(S)).length, 1);
  for (let i = 0; i < 4 && !S.combat5e; i++) passa(S);
  assert.equal(dove(S), 'c04_dogana'); chiudi(S);
  for (let i = 0; i < 8 && S.c.cap === 3; i++) S.combat5e ? chiudi(S) : passa(S);
  assert.equal(S.c.cap, 4);
});
test('una partita salvata a metà del capitolo vecchio continua fino in fondo', () => {
  for (const id of ['c04_piazza', 'c04_palo', 'c04_portico', 'm1_voce', 'm1_luogo', 'c04_mappa', 'c04_nome', 'c04_partenza']) {
    let S = campagna(); S.combat5e = null; Object.assign(S.c, { dopo: null, ritorno: null, fase: 'scena', scena: id, voti: {}, esito: null, giochi: { c04_mappa: 'bene' } }); delete S.c.soglia; S = JSON.parse(JSON.stringify(S));
    assert.ok(C.scelte(S, C.scena(S)).length > 1, id + ': le scelte di prima');
    for (let g = 0; S.c.cap === 3 && g < 40; g++) S.combat5e ? chiudi(S) : passa(S);
    assert.equal(S.c.cap, 4, id + ' si è fermata in ' + dove(S));
  }
});
test('nessun segno del capitolo vecchio va perso', () => {
  const { segni } = require('../js/content/esplora_v2.js'), ho = new Set(segni());
  for (const x of ['c04_piazza_parlato', 'c04_piazza_taciuta', 'c04_piazza_r2', 'c04_palo_libero', 'c04_palo_r2', 'c04_prezzo_saputo', 'c04_strada_saputa', 'c04_ysmera_ignorata', 'c04_portico_r3', 'c04_mappa_r0', 'c04_mappa_r1', 'c04_mappa_r2', 'c04_nome_dato', 'c04_nome_negato', 'c04_porta_bassa', 'c03_aldric_debito', 'c04_tre_nomi']) assert.ok(ho.has(x), x);
});
