// L'albero dei potenziamenti: nodi, fucina, tempra e magie; ogni voce deve cambiare qualcosa che si usa nello scontro
const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = globalThis.SQ_DATA || require('../js/data.js');
const CB = require('../js/dnd5e/combat5e.js');
const CR = require('../js/dnd5e/creatura5e.js');
const CO = require('../js/dnd5e/condizioni5e.js');
const D5 = require('../js/dnd5e/data5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const MG = require('../js/dnd5e/magia5e.js');
const NV = require('../js/dnd5e/nemici-v2.js');
const PV = require('../js/dnd5e/privilegi5e.js');
const SP = require('../js/dnd5e/armi-speciali5e.js');
const STR = require('../js/dnd5e/strade5e.js');
const AL = require('../js/dnd5e/albero5e.js');
const G4 = require('../js/gesti4.js');
const SQ = require('../js/rules.js');

const mappa = () => ({ cols: 12, rows: 8, celle: Array.from({ length: 8 }, () => Array(12).fill(0)) });
const ARMI = { mago: ['bastone'], guerriero: ['spada_lunga'] };
const scheda = (classe, livello, extra = {}) => Object.assign(R5.creaPg({ id: 'a', nome: 'a', razza: 'nano', classe, livello, stats: { FOR: 16, DES: 14, COS: 14, INT: 16, SAG: 14, CAR: 14 }, armi: ARMI[classe] || ['mazza'], incantesimi: ['dardo_fuoco', 'mani_brucianti'] }), { v5e: true, gilda: 'cavatore', genere: 'm', zaino: [], lumite: 5000, ...extra });
const nemico = (x, y, uid = 'm1') => Object.assign(CR.daMostro(NV.scheda('sodd'), { x, y }, uid), { tratto: null, hp: 200, hpMax: 200, ca: 5 });
const scontro = (...creature) => { let i = 0; return CB.creaScontro({ mappa: mappa(), creature, rng: () => (i++ === 0 ? 0.99 : 0.02) }); };
const tavolo = (pg, fase = 'citta') => { const S = SQ.nuovaCampagna('Prova'); assert.equal(SQ.applica(S, { type: 'unisci', pg }, { dev: 'd' }), null); S.fase = fase; return { S, p: S.pgs.a, fai: (z) => SQ.applica(S, { pid: 'a', ...z }, { dev: 'd' }) }; };
// i nodi fino a questo compreso, con la strada che serve
const fino = (id) => { const l = []; for (let x = AL.def(id); x; x = AL.def(x.dopo)) l.unshift(x.id); return l; };
const con = (id, livello = 12) => { const x = AL.def(id); return scheda(x.classe, livello, { nodi: fino(id), strada: x.strada || STR.perClasse(x.classe)[0].id }); };

test('ogni nodo è completo, scritto per chi non conosce D&D, e i poteri nuovi hanno un gesto', () => {
  for (const x of Object.values(AL.TUTTI)) {
    assert.ok(x.n && x.t && x.ico && x.c >= 1 && x.liv >= 1, x.id);
    assert.equal([x.fx, x.potere, x.mod].filter(Boolean).length, 1, x.id);
    assert.ok(!/\d+d\d+/.test(x.t), x.id + ': i dadi si scrivono per esteso');
    if (x.dopo) assert.ok(AL.def(x.dopo).liv <= x.liv, x.id);
    if (x.strada) assert.ok(x.liv >= STR.DAL, x.id);
    if (x.potere) assert.ok(G4.POTERI['nodo_' + x.id], x.id + ': manca il gesto');
  }
});

test('una regola sola: ogni classe ha quattro rami e le sue strade, e la riga decide livello e costo', () => {
  assert.deepEqual(Object.keys(AL.NODI).sort(), Object.keys(D5.CLASSI).sort());
  for (const [k, a] of Object.entries(AL.NODI)) {
    assert.equal(a.rami.length, 4, k);
    for (const r of a.rami) assert.deepEqual(r.nodi.map((x) => [x.liv, x.c]), [[1, 1], [3, 1], [6, 2]], k + r.nome);
    assert.deepEqual(Object.keys(a.strade).sort(), STR.perClasse(k).map((s) => s.id).sort(), k);
    for (const l of Object.values(a.strade)) assert.deepEqual(l.map((x) => [x.liv, x.c]), [[3, 1], [6, 2], [10, 3]], k);
  }
  assert.equal(Object.keys(AL.TUTTI).length, 13 * 18 + 6 * 3, 'nessun id ripetuto');
});

test('un nodo che migliora un potere arriva quando quel potere c\'è già', () => {
  for (const x of Object.values(AL.TUTTI)) if (x.mod) assert.ok(PV.diPg(CR.daPg(con(x.id, x.liv), { x: 1, y: 1 })).some((p) => p.id === x.mod.potere), x.id);
});

test('i pulsanti nuovi di ogni classe funzionano in uno scontro', () => {
  for (const x of Object.values(AL.TUTTI)) if (x.potere) {
    const a = CR.daPg(con(x.id), { x: 4, y: 4 }), m = nemico(5, 4), s = scontro(a, m);
    if (x.id === 'strattone') { const z = nemico(8, 4); z.id = 'm2'; s.creature.m2 = z; m.corda = { con: ['m2'], fino: 9, di: a.id }; z.corda = { con: ['m1'], fino: 9, di: a.id }; }
    const amico = x.potere.bersaglio === 'alleato' && x.potere.fai.some((f) => f.f === 'scambio'); // si usa su un compagno, non su un nemico
    if (amico) continue;
    const r = CB.azione(s, { tipo: 'potere', id: 'nodo_' + x.id, bersaglio: 'm1' }, { rng: () => 0.02 });
    assert.ok(r.ok, x.id + r.errore); assert.ok(r.eventi.some((e) => e.tipo === 'danno') || (s.mappa.segni || []).length, x.id); // ferisce, o lascia un segno per terra
    for (const e of r.eventi) if (e.testo) assert.ok(!/undefined|NaN|null/.test(e.testo), e.testo);
  }
});

test('Voci e sconto dell\'Ecomante salgono con i nodi', () => {
  const voci = (nodi) => CR.daPg({ ...scheda('ecomante', 6), nodi }, { x: 1, y: 1 }).voci;
  assert.equal(voci(fino('folla')) - voci([]), 2);
});

test('ogni nodo cambia davvero la creatura che entra nello scontro', () => {
  const foto = (p) => { const c = CR.daPg(p, { x: 1, y: 1 }); return JSON.stringify([c.speciali || [], c.vel, R5.calcolaCA(p), c.poteri, PV.diPg(c).map((q) => [q.id, q.fai, q.piu, q.desc])]); };
  for (const x of Object.values(AL.TUTTI)) {
    const p = con(x.id), senza = { ...p, nodi: p.nodi.slice(0, -1) };
    assert.notEqual(foto(p), foto(senza), x.id);
  }
});

test('un nodo chiede livello, nodo sopra, strada e punti; al campo si ricomincia', () => {
  const { S, p, fai } = tavolo(scheda('guerriero', 1));
  assert.equal(fai({ type: 'nodo', nodo: 'falciata' }), 'Prima serve Spazzata');
  assert.equal(fai({ type: 'nodo', nodo: 'slancio' }), 'Prima serve Primo colpo');
  assert.equal(fai({ type: 'nodo', nodo: 'spalla_a_spalla' }), 'Serve la strada Muraglia');
  assert.equal(fai({ type: 'nodo', nodo: '__proto__' }), 'Nodo non valido');
  assert.equal(fai({ type: 'nodo', nodo: 'spazzata' }), null);
  assert.equal(fai({ type: 'nodo', nodo: 'spazzata' }), 'Ce l\'hai già');
  assert.equal(fai({ type: 'nodo', nodo: 'occhi_aperti' }), 'Nessun punto da spendere');
  S.fase = 'mappa'; assert.match(fai({ type: 'nodi_via' }), /campo/);
  S.fase = 'citta'; assert.equal(fai({ type: 'nodi_via' }), null);
  assert.equal(p.nodi, undefined); assert.equal(SQ.puntiPendenti(p), 1);
});

test('cambiando strada i suoi nodi tornano punti', () => {
  const { p, fai } = tavolo(scheda('guerriero', 8, { strada: 'muraglia', xp: D5.XP_LIVELLI[7] }));
  const n = SQ.puntiPendenti(p);
  for (const id of ['spazzata', 'spalla_a_spalla', 'muro_largo']) assert.equal(fai({ type: 'nodo', nodo: id }), null, id);
  assert.equal(SQ.puntiPendenti(p), n - 4);
  assert.equal(fai({ type: 'strada', strada: 'boia' }), null);
  assert.deepEqual(p.nodi, ['spazzata']); assert.equal(SQ.puntiPendenti(p), n - 1);
});

test('una scheda truccata tiene solo i nodi che può pagare', () => {
  const { p } = tavolo(scheda('guerriero', 2, { xp: D5.XP_LIVELLI[1], nodi: ['ultimo_in_piedi', 'spazzata', 'spazzata', 'occhi_aperti', 'fiato_lungo', 'inventato'] }));
  assert.deepEqual(p.nodi, ['spazzata', 'occhi_aperti']);
});

test('Spazzata, Falciata e Da capo: colpisce i vicini, li getta a terra, si usa due volte', () => {
  const a = CR.daPg(con('da_capo'), { x: 4, y: 4 }), m = nemico(5, 4), m2 = nemico(4, 5, 'm2'), lontano = nemico(9, 4, 'm3'), s = scontro(a, m, m2, lontano);
  const usa = () => { s.turno.azione = true; return CB.azione(s, { tipo: 'potere', id: 'nodo_spazzata' }, { rng: () => 0.02 }); };
  const r = usa();
  assert.ok(r.ok, r.errore); assert.ok(m.hp < 200 && m2.hp < 200); assert.equal(lontano.hp, 200); assert.ok(CO.ha(m, 'prono'));
  assert.ok(usa().ok); assert.equal(usa().errore, 'potere_finito');
  for (const e of r.eventi) if (e.testo) assert.ok(!/undefined|NaN|null/.test(e.testo), e.testo);
});

test('Recupera fiato cresce con i suoi tre nodi', () => {
  const cura = (nodi) => { const a = Object.assign(CR.daPg({ ...scheda('guerriero', 9), nodi }, { x: 4, y: 4 }), { hp: 5 }), s = scontro(a, nemico(8, 4)); CO.aggiungi(a, 'spaventato', { fonte: 'm1' }); assert.ok(CB.azione(s, { tipo: 'potere', id: 'recupera_fiato' }, { rng: () => 0.5 }).ok); return a; };
  const base = cura([]), uno = cura(fino('fiato_lungo')), tre = cura(fino('fiato_per_tutti'));
  assert.equal(uno.hp - base.hp, 9); assert.ok(CO.ha(uno, 'spaventato')); assert.ok(!CO.ha(tre, 'spaventato')); assert.equal(tre.hpTemp, 13);
});

test('Slancio dà tre passi e non fa pagare chi si allontana', () => {
  const a = CR.daPg(con('slancio'), { x: 4, y: 4 }), s = scontro(a, nemico(5, 4)); s.turno.azione = false; const prima = s.turno.movimento;
  assert.ok(CB.azione(s, { tipo: 'potere', id: 'impeto' }, { rng: () => 0.5 }).ok);
  assert.deepEqual([s.turno.movimento - prima, s.turno.disimpegno, s.turno.azione], [3, true, true]);
});

test('fucina al campo: +1 a colpire e ai danni, livello e lumite bastano; la vecchia fucina abbassa il prezzo', () => {
  const { S, p, fai } = tavolo(scheda('guerriero', 4, { xp: D5.XP_LIVELLI[3], lumite: 1000 })), prima = CR.attaccoDaArma(p, 'spada_lunga');
  assert.equal(fai({ type: 'potenzia', slot: 'arma:spada_lunga' }), null); assert.equal(p.lumite, 930);
  S.sede = { fucina: 1 };
  assert.equal(fai({ type: 'potenzia', slot: 'arma:spada_lunga' }), null); assert.equal(p.lumite, 930 - 108);
  const dopo = CR.attaccoDaArma(p, 'spada_lunga');
  assert.deepEqual([dopo.bonus - prima.bonus, dopo.danno[2] - prima.danno[2]], [2, 2]);
  assert.equal(fai({ type: 'potenzia', slot: 'arma:spada_lunga' }), 'Serve il livello 8');
  S.fase = 'mappa'; assert.match(fai({ type: 'potenzia', slot: 'arma:spada_lunga' }), /campo/);
});

test('tempra: da +2 e dal livello 5; vale solo per quell\'arma', () => {
  const { p, fai } = tavolo(scheda('guerriero', 5, { xp: D5.XP_LIVELLI[4], armi: ['spada_lunga', 'mazza'], potenz: { spada_lunga: 1 } }));
  assert.equal(fai({ type: 'tempra', arma: 'spada_lunga', tempra: 'brace' }), 'Prima portala a +2');
  assert.equal(fai({ type: 'potenzia', slot: 'arma:spada_lunga' }), null);
  assert.equal(fai({ type: 'tempra', arma: 'spada_lunga', tempra: 'toString' }), 'Tempra non valida');
  assert.equal(fai({ type: 'tempra', arma: 'spada_lunga', tempra: 'brace' }), null);
  const c = CR.daPg(p, { x: 4, y: 4 }), m = nemico(5, 4), [spada, mazza] = c.attacchi;
  assert.equal(spada.tipoDanno, 'fuoco'); assert.notEqual(mazza.tipoDanno, 'fuoco');
  const extra = (a) => SP.danniExtra(c, m, a, { rng: () => 0.5, creature: [c, m] }).danni;
  assert.ok(extra(spada) > 0); assert.equal(extra(mazza), 0);
});

test('le quattro tempre funzionano in uno scontro vero', () => {
  for (const t of Object.keys(AL.TEMPRE)) {
    const a = Object.assign(CR.daPg(scheda('guerriero', 5, { potenz: { spada_lunga: 2 }, tempre: { spada_lunga: t } }), { x: 4, y: 4 }), { hp: 5 }), m = nemico(5, 4), s = scontro(a, m);
    const r = CB.azione(s, { tipo: 'attacca', attacco: 'spada_lunga', bersaglio: 'm1' }, { rng: () => 0.87 });
    assert.ok(r.ok, r.errore);
    if (t === 'sete') assert.ok(a.hp > 5);
    if (t === 'fiele') assert.ok(CO.ha(m, 'avvelenato'));
    if (t === 'filo') assert.ok(r.eventi.some((e) => e.crit || (e.tiro && e.tiro.esito === 'critico')), 'critico con 18');
  }
});

test('una magia affinata colpisce meglio e fa più male, le altre no', () => {
  const { p, fai } = tavolo(scheda('mago', 4, { xp: D5.XP_LIVELLI[3] })), F = D5.INCANTESIMI.dardo_fuoco, M = D5.INCANTESIMI.mani_brucianti;
  const foto = () => { const c = CR.daPg(p, { x: 1, y: 1 }); return [MG.bonusAttacco(c, F), MG.dadiDanno(c, F)[2], MG.cdIncantesimi(c, M), MG.dadiDanno(c, M)[2]]; };
  const a = foto();
  assert.equal(fai({ type: 'potenzia', slot: 'magia:dardo_fuoco' }), null);
  assert.deepEqual(foto().map((x, i) => x - a[i]), [1, 1, 0, 0]);
  assert.equal(fai({ type: 'potenzia', slot: 'magia:mani_brucianti' }), null);
  assert.deepEqual(foto().map((x, i) => x - a[i]), [1, 1, 1, 2]);
  assert.equal(fai({ type: 'potenzia', slot: 'magia:palla_fuoco' }), 'Niente da potenziare');
});
