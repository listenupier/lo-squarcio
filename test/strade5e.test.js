const test = require('node:test');
const assert = require('node:assert/strict');
globalThis.SQ_DATA = globalThis.SQ_DATA || require('../js/data.js');
const CB = require('../js/dnd5e/combat5e.js');
const CR = require('../js/dnd5e/creatura5e.js');
const CO = require('../js/dnd5e/condizioni5e.js');
const SP = require('../js/dnd5e/armi-speciali5e.js');
const D5 = require('../js/dnd5e/data5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const NV = require('../js/dnd5e/nemici-v2.js');
const PV = require('../js/dnd5e/privilegi5e.js');
const STR = require('../js/dnd5e/strade5e.js');
const DEMO = require('../js/scontro5e-demo.js');
const SG = require('../js/dnd5e/segni5e.js');
const G4 = require('../js/gesti4.js');
const SQ = require('../js/rules.js');

const mappa = () => ({ cols: 12, rows: 8, celle: Array.from({ length: 8 }, () => Array(12).fill(0)) });
const STATS = { FOR: 16, DES: 14, COS: 14, INT: 14, SAG: 14, CAR: 14 };
const ARMI = { ranger: ['arco_lungo', 'spada_corta'], ladro: ['stocco'], mago: ['bastone'] };
const scheda = (strada, livello = 6, id = 'a') => { const classe = STR.def(strada).classe; return Object.assign(R5.creaPg({ id, nome: id, razza: 'nano', classe, livello, stats: STATS, armi: ARMI[classe] || ['mazza'], incantesimi: ['dardo_fuoco'] }), { v5e: true, strada }); };
const eroe = (strada, livello, x = 4, y = 4, extra = {}) => Object.assign(CR.daPg(scheda(strada, livello), { x, y }), extra);
const amico = (x, y, extra = {}) => Object.assign(CR.daPg(Object.assign(scheda('muraglia', 1, 'b')), { x, y }), extra);
const nemico = (x, y, uid = 'm1', extra = {}) => Object.assign(CR.daMostro(NV.scheda('sodd'), { x, y }, uid), { tratto: null, hp: 200, hpMax: 200, ca: 5 }, extra);
const scontro = (...creature) => { let i = 0; return CB.creaScontro({ mappa: mappa(), creature, rng: () => (i++ === 0 ? 0.99 : 0.02) }); };
const potere = (s, strada, bersaglio, tiro = 0.5) => CB.azione(s, { tipo: 'potere', id: 'str_' + strada, bersaglio }, { rng: () => tiro });

const TRE = ['guerriero', 'ladro', 'mago', 'barbaro', 'ranger', 'warlock', 'chierico', 'stregone', 'bardo', 'paladino', 'druido', 'monaco', 'ecomante']; // la terza strada lavora con i segni per terra (test/segni5e.test.js)
test('due strade per ogni classe, tre per chi ha quella dei segni, complete, con testi per chi non conosce D&D e un\'animazione per ogni potere', () => {
  for (const cl of Object.keys(D5.CLASSI)) assert.equal(STR.perClasse(cl).length, TRE.includes(cl) ? 3 : 2, cl);
  for (const x of Object.values(STR.STRADE)) {
    assert.ok(x.nome && x.breve && x.tre.t && x.sei.desc && x.dieci.t);
    assert.ok(!/\b\d+d\d+\b/.test(x.tre.t + x.sei.desc + x.dieci.t), x.id + ': i dadi si scrivono per esteso');
    assert.ok(G4.POTERI['str_' + x.id], x.id);
  }
});

test('ogni strada: niente prima del 3, effetto al 3, potere al 6, secondo effetto al 10; valgono solo per la propria classe', () => {
  for (const x of Object.values(STR.STRADE)) {
    const n = (l) => [STR.effetti({ classe: x.classe, strada: x.id, livello: l }).length, STR.poteri(x.classe, l, x.id).length];
    assert.deepEqual([n(2), n(3), n(6), n(10)], [[0, 0], [1, 0], [1, 1], [2, 1]]);
    assert.equal(STR.di({ classe: x.classe === 'mago' ? 'ladro' : 'mago', strada: x.id, livello: 9 }), null);
  }
});

test('tutti i poteri delle strade si usano una volta, costano il giusto e lasciano lo stato salvabile', () => {
  for (const x of Object.values(STR.STRADE)) {
    const a = eroe(x.id, 6, 4, 4, { hp: 20 }), b = amico(3, 4, { hp: 0, stato: 'privo_di_sensi' }), m = nemico(5, 4), s = scontro(a, b, m, nemico(5, 5, 'm2'));
    for (const k in a.slot) a.slot[k] = 0;
    if (x.id === 'scriba_luoghi') SG.metti(s, 'brace', [[5, 4]], a, 2);
    if (x.id === 'filo_teso') SG.metti(s, 'laccio', [[6, 4]], a, 9);
    if (x.id === 'semina') SG.metti(s, 'seme', [[5, 4]], a, 9);
    if (x.id === 'miccia') m.cariche = { n: 2, di: a.id };
    const el = PV.elenco(s, a).find((p) => p.id === 'str_' + x.id);
    assert.ok(el && el.ok, x.id + ' ' + (el && el.motivo));
    const r = potere(s, x.id, 'm1');
    assert.ok(r.ok, x.id + ' ' + r.errore);
    assert.ok(r.eventi.some((e) => e.tipo === 'buff' && e.potere === 'str_' + x.id));
    if (x.sei.costo === 'bonus') assert.deepEqual([s.turno.azione, s.turno.bonus], [true, false], x.id);
    else assert.deepEqual([s.turno.azione, s.turno.bonus], [false, true], x.id);
    s.turno.azione = s.turno.bonus = true;
    assert.equal(potere(s, x.id, 'm1').errore, 'potere_finito');
    assert.deepEqual(JSON.parse(JSON.stringify(a.condizioni)), a.condizioni);
    for (const e of r.eventi) if (e.testo) assert.ok(!/undefined|NaN|null/.test(e.testo), e.testo);
  }
});

test('le aree colpiscono solo i nemici dentro, e chi resiste subisce metà', () => {
  const a = eroe('sangue_caldo', 6), b = amico(5, 5), v = nemico(6, 4), l = nemico(7, 4, 'm2'), s = scontro(a, b, v, l), hp = b.hp;
  potere(s, 'sangue_caldo', null, 0.01);
  assert.ok(v.hp < 200 && l.hp === 200 && b.hp === hp);
  const senza = scontro(eroe('sangue_caldo', 6), nemico(9, 4));
  assert.equal(potere(senza, 'sangue_caldo').errore, 'nessun_bersaglio');
  const f = eroe('frana', 6), m = nemico(5, 4), t = scontro(f, m);
  potere(t, 'frana', null, 0.01);
  assert.ok(CO.ha(m, 'prono'));
});

test('effetti sempre attivi: qualche strada per ogni tipo di gancio', () => {
  // guardia: +1 ai compagni accanto, non a sé
  const g = eroe('muraglia', 3), b = amico(5, 4);
  assert.deepEqual([SP.caInPiu(b, [g, b]), SP.caInPiu(g, [g, b])], [1, 0]);
  // CA sulla scheda
  assert.equal(R5.calcolaCA(scheda('pietra', 3)), R5.calcolaCA({ ...scheda('pietra', 3), strada: null }) + 1);
  // passo
  assert.equal(eroe('mille_mani', 3).vel, eroe('pietra', 3).vel + 1);
  // atterra, solo il primo colpo
  const f = eroe('frana', 3), q = nemico(5, 4), t = scontro(f, q);
  CB.azione(t, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.7 });
  assert.ok(CO.ha(q, 'prono'));
  // non cade
  const c = eroe('ceppo', 10, 4, 4, { hp: 3 }), k = nemico(5, 4, 'm1', { attacchi: [{ id: 'x', nome: 'x', tipo: 'mischia', bonus: 50, danno: [0, 1, 20], tipoDanno: 'fuoco', portata: 1, gittata: null }] }), z = scontro(k, c);
  CB.azione(z, { tipo: 'attacca', bersaglio: 'a' }, { rng: () => 0.5 });
  assert.deepEqual([c.hp, c.stato], [1, 'attivo']);
});

test('una strada convive con un\'arma speciale, e i messaggi hanno il nome giusto', () => {
  const p = Object.assign(scheda('boia', 6), { speciali: { arma: 'ultima_consegna' } });
  const a = CR.daPg(p, { x: 4, y: 4 }), m = nemico(5, 4, 'm1', { hp: 90 }), s = scontro(a, m);
  const r = CB.azione(s, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.7 });
  const testo = r.eventi.map((e) => e.testo || '').join(' ');
  assert.match(testo, /Ultima Consegna \+\d+/);
  assert.match(testo, /Boia \+\d+/);
});

test('scelta: dal livello 3, solo della propria classe, si cambia solo al campo, resta sul telefono nuovo', () => {
  const S = SQ.nuovaCampagna('x'), p = { ...scheda('boia', 2), strada: null, stato: 'ok' };
  assert.ok(!SQ.applica(S, { type: 'unisci', pg: p }, { dev: 'd' }));
  const io = S.pgs.a, fai = (strada, dev = 'd') => SQ.applica(S, { type: 'strada', pid: 'a', strada }, { dev });
  assert.match(fai('boia'), /livello 3/);
  io.livello = 3;
  assert.equal(STR.pendente(io), true);
  assert.equal(fai('frana'), 'Strada non valida');
  assert.equal(fai('boia', 'altro'), 'Non tuo');
  S.fase = 'mappa';
  assert.ok(!fai('boia'));
  assert.equal(STR.pendente(io), false);
  assert.match(fai('muraglia'), /campo/);
  S.fase = 'citta';
  assert.ok(!fai('muraglia'));
  const T = SQ.nuovaCampagna('y');
  SQ.applica(T, { type: 'unisci', pg: JSON.parse(JSON.stringify(io)) }, { dev: 'z' });
  assert.equal(T.pgs.a.strada, 'muraglia');
  SQ.applica(T, { type: 'unisci', pg: { ...JSON.parse(JSON.stringify(io)), id: 'q', strada: 'frana' } }, { dev: 'z' });
  assert.equal(T.pgs.q.strada, undefined);
});

test('il pulsante del potere compare nello scontro e si usa toccando il nemico', () => {
  const a = eroe('fiele', 6), m = nemico(8, 4), s = scontro(a, m), demo = { scontro: s, selezione: null, modo: null, log: [], eventi: [], messaggio: '' };
  assert.ok(DEMO.vista(demo).azioni.some((x) => x.k === 'pot:str_fiele' && x.n === 'Fiala rotta' && x.ok));
  DEMO.bottone(demo, 'pot:str_fiele', { rng: () => 0.05 });
  DEMO.tocca(demo, { x: 8, y: 4 }, { rng: () => 0.05 });
  if (m.hp === 200) DEMO.tocca(demo, { x: 8, y: 4 }, { rng: () => 0.05 });
  assert.ok(m.hp < 200);
});
