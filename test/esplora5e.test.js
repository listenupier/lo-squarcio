'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const ES = require('../js/dnd5e/esplora5e.js');
const { LUOGHI } = require('../js/content/esplora_v2.js');
const CB = require('../js/dnd5e/combat5e.js');
const G = require('../js/dnd5e/griglia5e.js');
const L5 = require('../js/scontro5e-live.js');
const DEMO = require('../js/scontro5e-demo.js');
const R5 = require('../js/dnd5e/rules5e.js');
const RV = require('../js/content/ritmo_v2.js');

const TIPI = ['muro', 'ombra', 'corda', 'scintilla', 'segnato', 'muro', 'ombra', 'corda'];
function partita(n, seed = 7) {
  const S = { strato: 0, membri: [], pgs: {}, log: [] };
  for (let i = 0; i < n; i++) {
    const p = R5.creaDaArchetipo(TIPI[i], { id: 'p' + i, livello: 1 });
    Object.assign(p, { v5e: true, stato: 'ok', owner: 'd' + i, nome: p.nome + i });
    S.membri.push(p.id); S.pgs[p.id] = p;
  }
  L5.avvia(S, [['sodd']], 'evento', { seed, variante: RV.OBIETTIVI.c02 });
  return S;
}
const mostri = (s) => Object.values(s.creature).filter((c) => c.lato !== 'pg');
const eroe = (s, x, y) => { const c = CB.attivo(s); c.x = x; c.y = y; return c; };
const dado = (v) => () => v;

test('ogni luogo è disegnato bene: righe pari, porte fra due stanze, punti su un posto occupato, tutto raggiungibile', () => {
  for (const [id, L] of Object.entries(LUOGHI)) {
    const m = ES.mappaDi(id), larga = L.pianta[0].length;
    assert.ok(L.pianta.every((r) => r.length === larga), id);
    const porte = ES.porteDi(m);
    assert.equal(new Set(porte.map((p) => p.id)).size, porte.length);
    for (const p of porte) assert.equal(new Set(p.tra).size, 2, `${id}: porta ${p.id}`);
    for (const p of [...(L.punti || []), ...(L.persone || [])]) for (const q of p.celle || [p]) assert.match(L.pianta[q.y][q.x], /[A-Z]/, `${id}: ${p.id}`);
    for (const q of L.meta ? L.meta.celle : []) assert.match(L.pianta[q.y][q.x], /[A-Z]/);
    for (const k of new Set(m.stanze.flat().filter((x) => /[a-z]/.test(x)))) assert.ok(L.stanze[k], `${id}: stanza ${k}`);
    m.stanze.forEach((r, y) => r.forEach((k, x) => { for (const [a, b] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const q = (m.stanze[y + b] || [])[x + a]; if (/[a-z]/.test(k) && /[a-z]/.test(q || '') && !m.celle[y][x] && !m.celle[y + b][x + a]) assert.equal(k, q, `${id}: da ${x},${y} si passa a ${x + a},${y + b} senza porta`); } }));
    if (L.botola) assert.equal(m.celle[L.botola.y][L.botola.x], 0);
    assert.ok(L.meta || (L.passi && L.passi.length), `${id}: serve uno scopo`);
    assert.ok(m.spawnPg.length >= 8, 'ci stanno otto eroi');
    for (const p of porte) m.celle[p.y][p.x] = 0;
    const da = { id: 'x', ...m.spawnPg[0], lato: 'pg' }, vie = G.raggiungibili(m, [], da, 999);
    m.celle.forEach((r, y) => r.forEach((v, x) => { if (v === 0 && (x !== da.x || y !== da.y)) assert.ok(vie.has(`${x},${y}`), `${id}: ${x},${y} non si raggiunge`); }));
    for (const p of [...(L.punti || []), ...(L.scelte || [])]) assert.ok(ES.accanto && [...vie.keys()].some((k) => { const [x, y] = k.split(',').map(Number); return ES.accanto({ x, y }, p.celle || [p]); }), `${id}: ${p.id}`);
  }
});

test('si comincia in una stanza sola: nessun nemico in campo, ma lo scontro non finisce', () => {
  for (const n of [1, 3, 8]) {
    const s = partita(n).combat5e.scontro;
    assert.equal(mostri(s).length, 0);
    assert.deepEqual(s.esplora.scoperte, ['a']);
    assert.equal(Object.values(s.esplora.nascosti).flat().length, n >= 5 ? 2 : 1, 'quasi vuoto: gli altri arrivano dopo');
    assert.equal(CB.blocco(s).length, n, 'tutti gli eroi insieme');
    assert.equal(CB.controllaFine(s, []), false);
  }
});

test('la porta chiusa ferma passi e vista; aperta scopre la stanza e chi c\'è dentro, che agisce dopo gli eroi', () => {
  const S = partita(2), s = S.combat5e.scontro, c = eroe(s, 2, 7);
  assert.equal(G.raggiungibili(s.mappa, [], c, 99).has('2,5'), false);
  assert.equal(CB.azione(s, { tipo: 'apri', id: '4' }).ok, true);
  assert.ok(s.esplora.scoperte.includes('c'));
  assert.equal(G.raggiungibili(s.mappa, [], c, 99).has('2,5'), true);
  assert.equal(s.turno.azioni, 1, 'aprire costa un\'azione'); assert.equal(s.turno.movimento, ES.spazio(s.turno), 'e fa entrare');
  eroe(s, 1, 4);
  assert.equal(mostri(s).length, 0);
  assert.equal(CB.azione(s, { tipo: 'apri', id: '2' }).ok, true);
  assert.equal(mostri(s).length, 1);
  assert.equal(s.ordine.indexOf(mostri(s)[0].id), s.ordine.length - 1);
});

test('esaminare: con calma si può sbagliare ma non ci si blocca, in fretta riesce e fa rumore', () => {
  const s = partita(1).combat5e.scontro, e = s.esplora;
  for (const p of e.porte.filter((q) => ['4', '2'].includes(q.id))) { p.aperta = true; s.mappa.celle[p.y][p.x] = 0; }
  e.scoperte.push('c', 'd'); e.nascosti = { f: e.nascosti.f || [] };
  const p = e.punti.find((q) => q.id === 'sacchi'), a0 = e.allarme;
  p.pieno = true;
  eroe(s, 1, 1);
  const cd0 = ES.cose(s).find((o) => o.id === 'sacchi').cd;
  assert.equal(CB.azione(s, { tipo: 'esamina', id: 'sacchi' }, { rng: dado(0.01) }).ok, true);
  assert.equal(p.fatto, false); assert.equal(e.allarme, a0 + 1);
  assert.equal(ES.cose(s).find((o) => o.id === 'sacchi').cd, cd0 - 5);
  assert.equal(s.turno.azioni, 1);
  Object.assign(s.turno, { azioni: 0, azione: false });
  assert.equal(CB.azione(s, { tipo: 'esamina', id: 'sacchi' }).errore, 'nessuna_azione');
  Object.assign(s.turno, { azioni: 1, azione: true });
  assert.equal(CB.azione(s, { tipo: 'esamina', id: 'sacchi', fretta: true }, { rng: dado(0.01) }).ok, true);
  assert.equal(p.fatto, true); assert.equal(e.trovati, 1); assert.equal(e.allarme, a0 + 3);
});

test('la grata chiude lo scontro anche con nemici in piedi', () => {
  const s = partita(2).combat5e.scontro, e = s.esplora;
  e.scoperte.push('f'); eroe(s, 12, 1);
  s.turno.azione = true;
  assert.equal(CB.azione(s, { tipo: 'esamina', id: 'grata' }).errore, 'manca_pezzo');
  e.trovati = e.serve;
  for (let i = 0; i < e.serve; i++) { s.turno.azione = true; assert.equal(CB.azione(s, { tipo: 'esamina', id: 'grata' }).ok, true); }
  assert.equal(s.esito, 'vittoria');
});

test('il luogo reagisce a fine giro: annuncia, manda qualcuno, e alla fine apre tutto', () => {
  const s = partita(1, 3).combat5e.scontro, visti = [];
  assert.match(ES.allarme(s), /qualcuno sale/);
  for (let i = 0; i < 200 && !s.finito; i++) {
    const c = CB.attivo(s);
    if (c.lato === 'pg') { c.hp = c.hpMax; c.stato = 'attivo'; c.san = 50; }
    visti.push(...CB.azione(s, { tipo: 'fine' }, { rng: dado(0.5) }).eventi.filter((x) => x.tipo === 'luogo' && !x.piccolo).map((x) => x.fa));
    if (visti.length === 1) assert.ok(mostri(s).length >= 1, 'il primo è salito');
  }
  assert.deepEqual(visti, ['arrivo', 'buio', 'arrivo', 'buio', 'assalto', 'arrivo', 'perso']);
  assert.equal(Object.values(s.esplora.nascosti).flat().length, 0);
});

test('sulla mappa le stanze chiuse sono buie e dei nemici nascosti la vista non dice niente', () => {
  const S = partita(3), v = L5.vista(S, 'd0'), s = S.combat5e.scontro;
  assert.equal(v.visibilita[2 * 15 + 6], 0);
  assert.ok(v.visibilita[8 * 15 + 2] > 0);
  assert.equal(v.pedine.filter((p) => p.tipo === 'mostro').length, 0);
  assert.equal(v.nemici, 0);
  assert.equal(v.tuoTurno, true);
  assert.match(v.obiettivo, /Scoprite che cosa sale/);
  assert.deepEqual(v.luogo.porte.filter((p) => p.vista).map((p) => p.id), ['4']);
  assert.equal(s.insieme, true);
});

test('due tocchi: da lontano ci si avvicina, da accanto la porta dice che cosa si sente e poi si apre', () => {
  const S = partita(1), st = S.combat5e, s = st.scontro;
  eroe(s, 0, 7);
  const tocca = (x, y) => { assert.equal(L5.applica(S, { k: 'tocca', x, y }, { dev: 'd0' }), null); return st.msg.d0; };
  assert.match(tocca(2, 6), /porta è chiusa.*Catene.*accanto/);
  tocca(2, 6);
  assert.ok(ES.accanto(CB.attivo(s), [{ x: 2, y: 6 }]));
  assert.match(tocca(2, 6), /Tocca di nuovo per aprirla/);
  tocca(2, 6);
  assert.ok(s.esplora.scoperte.includes('c'));
  assert.ok(L5.vista(S, 'd0').azioni.some((a) => a.k === 'dom:maestra:0') === ES.accanto(CB.attivo(s), [{ x: 4, y: 8 }]));
});

test('giocato da solo dal gioco si arriva in fondo da uno a otto eroi, anche ripreso da un salvataggio', () => {
  for (const n of [1, 2, 4, 8]) for (const seed of [1, 2, 3]) {
    const S = partita(n, seed), rng = L5.rngDi(S.combat5e);
    for (let i = 0; i < 900 && !S.combat5e.scontro.finito; i++) {
      if (i === 20) { S.combat5e = JSON.parse(JSON.stringify(S.combat5e)); L5.pronto(S); }
      const st = S.combat5e, demo = { scontro: st.scontro, log: st.log, eventi: st.eventi, selezione: null, modo: null };
      DEMO.giocaAssente(demo, rng);
    }
    assert.ok(S.combat5e.scontro.finito, `${n} eroi, seme ${seed}`);
    assert.ok(S.combat5e.scontro.round <= 25, `${n} eroi: ${S.combat5e.scontro.round} giri`);
  }
});

test('una scelta sulla mappa costa, si fa una volta sola, e lascia un segno che torna nel racconto', () => {
  const testi = [...require('../js/content/conseguenze_v2.js').TESTI, ...require('../js/content/luoghi_v2.js').poi('testi'), ...require('../js/content/indole_v2.js').RICORDI.map((r) => ({ req: { segno: r.segno } })), ...require('../js/content/bivi_v2.js').PESI.map((p) => ({ req: p.se || {} })),
    ...require('../js/content/bivi_v2.js').REGOLE.map((p) => ({ req: p.se || {} })), ...Object.values(LUOGHI).flatMap((L) => (L.scelte || []).flatMap((q) => q.vie)).filter((v) => v.se).map((v) => ({ req: { segno: v.se } })), ...Object.values(require('../js/content/giochi_v2.js').GIOCHI).flatMap((g) => g.righe || []).flatMap((q) => [q.a, q.b]).filter(Boolean).map((x) => ({ req: { segno: x } })), ...Object.values(LUOGHI).flatMap((L) => L.sapute || []).map((q) => ({ req: { segno: q.segno } })), // chi avete aiutato combatte con voi; una via in più in un luogo dopo
    ...require('../js/content/promesse_v2.js').VOCI.map((v) => ({ req: { segno: v.segno } })), ...require('../js/content/identita_v2.js').IDENTITA.filter((v) => v.poi).map((v) => ({ req: { segno: v.ok.segno || (v.ok.segni || [])[0] } }))];
  for (const x of require('../js/content/esplora_v2.js').segni()) assert.ok(testi.some((t) => (t.req || {}).segno === x), x + ' non torna da nessuna parte');
  for (const via of [0, 1]) {
    const s = partita(2).combat5e.scontro, e = s.esplora;
    e.scoperte.push('c', 'd'); e.nascosti = { f: e.nascosti.f || [] };
    const c = eroe(s, 2, 1), a0 = e.allarme, san = c.san;
    assert.equal(CB.azione(s, { tipo: 'esamina', id: 'uomo' }).errore, 'scegli');
    assert.equal(CB.azione(s, { tipo: 'esamina', id: 'uomo', via }).ok, true);
    assert.equal(e.allarme - a0, via ? 0 : 1); assert.equal(san - c.san, via ? 4 : 0);
    assert.ok(!ES.cose(s).some((o) => o.id === 'uomo'));
    assert.deepEqual(ES.segni(s), [via ? 'c02_sacco_chiuso' : 'c02_sacco_aperto', 'c02_in_silenzio']);
  }
});

test('un telefono cade a metà e la partita si riapre da una copia: il luogo si finisce lo stesso', () => {
  const L5 = require('../js/scontro5e-live.js'), R5 = require('../js/dnd5e/rules5e.js'), DEMO = require('../js/scontro5e-demo.js'), CB = require('../js/dnd5e/combat5e.js');
  const va = require('../js/content/ritmo_v2.js').OBIETTIVI.c02;
  let S = { strato: 0, membri: [], pgs: {}, log: [], assenti: {} };
  ['muro', 'ombra', 'corda'].forEach((a, i) => { const p = Object.assign(R5.creaDaArchetipo(a, { id: 'p' + i, livello: 2 }), { v5e: true, stato: 'ok', owner: 'd' + i }); S.membri.push(p.id); S.pgs[p.id] = p; });
  L5.avvia(S, [['sodd']], 'evento', { seed: 5, variante: va });
  let ora = 1e6, mossePresenti = 0, mosseAssente = 0;
  for (let i = 0; i < 4000 && !S.combat5e.scontro.finito; i++) {
    ora += 5000;
    if (i === 6) S.assenti = { p1: ora - 60000 }; // il telefono di p1 si spegne
    if (i % 7 === 0) S = JSON.parse(JSON.stringify(S)); // chi ospita chiude e riapre
    const st = S.combat5e, liberi = CB.blocco(st.scontro).filter((id) => !S.assenti[id]);
    if (liberi.length) {
      const rng = L5.rngDi(st), d = { scontro: st.scontro, log: st.log, eventi: st.eventi, selezione: null, modo: null };
      if (liberi[0] !== CB.attivo(st.scontro).id) CB.passaA(st.scontro, liberi[0], { rng });
      DEMO.giocaAssente(d, rng);
      if (!st.scontro.finito && CB.attivo(st.scontro).lato !== 'pg') DEMO.giocaMostri(d, rng);
      mossePresenti++;
    } else { const prima = JSON.stringify(st.scontro); L5.tick(S, ora); if (JSON.stringify(S.combat5e.scontro) !== prima) mosseAssente++; }
  }
  assert.ok(S.combat5e.scontro.finito, 'non finisce');
  assert.ok(mossePresenti > 3 && mosseAssente > 0, mossePresenti + ' ' + mosseAssente);
});

/* apre una porta del luogo senza passare dalle mosse */
const spalancata = (s, id, stanze) => { const p = s.esplora.porte.find((q) => q.id === id); p.aperta = true; s.mappa.celle[p.y][p.x] = 0; s.esplora.scoperte.push(...stanze); return p; };
const sodd = (s, id, x, y) => { const m = Object.values(s.esplora.nascosti).flat()[0]; s.creature[id] = { ...m, id, x, y }; s.ordine.push(id); return s.creature[id]; };

test('ogni eroe ha due azioni, anche uguali; correre è muoversi due volte e il disimpegno non serve', () => {
  const s = partita(3).combat5e.scontro, c = eroe(s, 2, 8);
  assert.equal(s.turno.azioni, 2);
  for (const tipo of ['scatto', 'disimpegno']) assert.equal(CB.azione(s, { tipo }).ok, false);
  assert.equal(CB.azione(s, { tipo: 'schivata' }).ok, true); assert.equal(s.turno.azioni, 1);
  assert.equal(CB.azione(s, { tipo: 'schivata' }).ok, true); assert.equal(s.turno.azione, false);
  assert.equal(CB.azione(s, { tipo: 'schivata' }).errore, 'nessuna_azione');
  const altro = CB.blocco(s).find((id) => id !== c.id);
  assert.equal(CB.conAttivo(s, altro).turno.azioni, 2, 'anche a chi gioca dopo');
  for (const no of ['attacca', 'incantesimo', 'potere', 'schivata', 'nascondi']) assert.equal(ES.GESTI.has(no), false, no);
});

test('origliare dice quanti sono, e chi viene sentito prima salta la sua prima fase', () => {
  const s = partita(1).combat5e.scontro, e = s.esplora;
  const p = e.porte.find((q) => q.tra.includes('a') && q.tra.some((k) => k !== 'a')), k = p.tra.find((x) => x !== 'a');
  if (!(e.nascosti[k] || []).length) { const da = Object.keys(e.nascosti).find((x) => e.nascosti[x].length); e.nascosti[k] = e.nascosti[da]; e.nascosti[da] = []; }
  const quanti = e.nascosti[k].length;
  eroe(s, p.x, p.y + 1);
  const r = CB.azione(s, { tipo: 'origlia', id: p.id });
  assert.equal(r.ok, true); assert.match(r.eventi.at(-1).testo, quanti > 1 ? new RegExp(`Sono in ${quanti}`) : /C'è qualcuno/);
  assert.equal(CB.azione(s, { tipo: 'origlia', id: p.id }).ok, false, 'una volta basta');
  CB.azione(s, { tipo: 'apri', id: p.id });
  assert.ok(mostri(s).length && mostri(s).every((m) => m.colto));
  const f = CB.azione(s, { tipo: 'fine' });
  assert.equal(CB.attivo(s).lato, 'pg', 'tocca di nuovo agli eroi');
  assert.equal(s.round, 2); assert.ok(f.eventi.some((x) => x.parola === 'colto di sorpresa'));
  assert.ok(mostri(s).every((m) => !m.colto), 'vale un giro solo');
});

test('la porta sbarrata ferma i mostri, regge due giri, poi cede e non si chiude più', () => {
  const s = partita(1).combat5e.scontro, e = s.esplora;
  const p0 = e.porte.find((q) => q.tra.includes('a')), k = p0.tra.find((x) => x !== 'a'), p = spalancata(s, p0.id, [k]);
  eroe(s, p.x, p.y + 1);
  assert.equal(ES.gesti(s, CB.attivo(s)).some((g) => g.tipo === 'sbarra'), false, 'senza pericolo non si propone');
  const m = sodd(s, 'm1', p.x, p.y);
  assert.equal(CB.azione(s, { tipo: 'sbarra', id: p.id }).ok, false, 'c\'è uno sulla soglia');
  Object.assign(m, { y: p.y - 1 });
  assert.equal(CB.azione(s, { tipo: 'sbarra', id: p.id }).ok, true);
  assert.equal(s.mappa.celle[p.y][p.x], 1);
  const D = { scontro: s, log: [], eventi: [], selezione: null, modo: null };
  const giro = () => { CB.azione(s, { tipo: 'fine' }); if (CB.attivo(s).lato !== 'pg') DEMO.giocaMostri(D, dado(0.5)); };
  giro(); assert.equal(p.aperta, false); assert.equal(p.sbarrata, 1);
  giro(); assert.equal(p.aperta, true); assert.equal(p.rotta, true);
  assert.equal(ES.gesti(s, CB.attivo(s)).some((g) => g.tipo === 'sbarra'), false);
});

test('fare luce e il dado in più danno due dadi a chi cerca, una volta sola', () => {
  const s = partita(2).combat5e.scontro, e = s.esplora, a = CB.attivo(s), b = s.creature[CB.blocco(s).find((id) => id !== a.id)];
  e.scoperte.push('c', 'd'); a.x = 2; a.y = 1; b.x = 1; b.y = 1;
  const o = ES.cose(s).find((q) => q.id === 'sacchi'), liscio = ES.probabile(b, o, s), k = s.mappa.stanze[1][1];
  assert.equal(CB.azione(s, { tipo: 'assisti', id: k }).ok, true);
  assert.equal(ES.probabile(a, o, s), ES.probabile(a, o), 'non a sé stessi');
  assert.ok(ES.probabile(b, o, s) > liscio);
  const t = CB.conAttivo(s, b.id), dadi = [0.01, 0.95]; let i = 0;
  const r = CB.azione(t, { tipo: 'esamina', id: 'sacchi' }, { rng: () => dadi[i++ % 2] });
  assert.equal(r.ok, true, r.errore);
  assert.equal(t.esplora.punti.find((q) => q.id === 'sacchi').fatto, true, 'vale il dado migliore');
  assert.equal((t.esplora.aiuti || {})[k], undefined);
});

test('riprendere fiato: solo se manca Eco, senza nemici nella stanza, una volta', () => {
  const s = partita(1).combat5e.scontro, c = eroe(s, 2, 8);
  assert.equal(CB.azione(s, { tipo: 'respira' }).ok, false);
  c.san = c.sanMax - 2;
  assert.equal(CB.azione(s, { tipo: 'respira' }).ok, true);
  assert.equal(c.san, c.sanMax); c.san -= 2;
  assert.equal(CB.azione(s, { tipo: 'respira' }).ok, false);
});

test('i cartelli delle fasi: uno per cambio, i mostri prima degli eroi, il luogo parla con gli eroi', () => {
  const V4 = require('../js/scontro-v4.js'), v = (round, nemici, detto = null) => ({ round, nemici, luogo: { detto } }), nomi = (l) => l.map((c) => c.fase).join();
  assert.equal(nomi(V4.cartelli(null, v(1, 0), 'eroi')), '');
  assert.equal(nomi(V4.cartelli('1:eroi', v(1, 0), 'eroi')), '');
  assert.equal(nomi(V4.cartelli('1:eroi', v(2, 0), 'eroi')), 'mostri,eroi');
  assert.equal(nomi(V4.cartelli('1:eroi', v(2, 2), 'eroi')), 'mostri,eroi');
  assert.equal(nomi(V4.cartelli('1:eroi', v(2, 2), 'mostri')), 'mostri');
  const c = V4.cartelli('2:mostri', v(2, 2, { giro: 2, testo: 'Buio.' }), 'eroi');
  assert.equal(nomi(c), 'eroi'); assert.equal(c[0].testo, 'Buio.');
});

test('l\'abilità speciale torna a ogni giro anche nei luoghi a stanze, e non spende azioni', () => {
  const s = partita(1).combat5e.scontro, c = CB.attivo(s), usa = () => CB.azione(s, { tipo: 'potere', id: 'dono_riparo', bersaglio: c.id }).ok;
  c.dono = 'dono_riparo';
  assert.equal(usa(), true); assert.equal(usa(), false, 'una volta a giro');
  assert.equal(s.turno.azioni, 2);
  CB.azione(s, { tipo: 'fine' });
  assert.equal(usa(), true);
});

test('una partita salvata a metà con la versione di prima si riprende: niente schermo rotto, obiettivo già noto', () => {
  const s = partita(3).combat5e.scontro, e = s.esplora;
  for (const k of ['ritmo', 'indizi', 'capito', 'parlato', 'coperte', 'buie', 'annuncio', 'usciti', 'avvisi']) delete e[k];
  const v = ES.vista(s);
  assert.equal(v.indizi, 0); assert.equal(e.capito, true);
  for (let i = 0; i < 40 && !s.esito; i++) CB.azione(s, { tipo: 'fine' });
  assert.ok(s.round > 5 && ES.vista(s));
});
