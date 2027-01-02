// Negozio: vetrina, vendita, merce in arrivo, schermata. Le figure degli oggetti ci sono tutte.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const M = require('../js/dnd5e/mercato5e.js'), N = require('../js/negozio.js'), R5 = require('../js/dnd5e/rules5e.js'), D5 = require('../js/dnd5e/data5e.js');
globalThis.SQ_DATA = require('../js/data.js');
const SQ = require('../js/rules.js'), C = require('../js/campagna.js');

const eroe = (arc = 'muro', extra = {}) => Object.assign(R5.creaDaArchetipo(arc, { id: 'p0', owner: 'd0', nome: 'Borin' }), { v5e: true, owner: 'd0', genere: 'm', gilda: 'cavatore', lumite: 500, zaino: [] }, extra);

test('vende le armi a metà prezzo, mai l\'ultima, e il potenziamento va perso', () => {
  const p = eroe('muro', { armi: ['spada_lunga', 'pugnale'], potenz: { pugnale: 2, spada_lunga: 1 }, lumite: 0 });
  assert.equal(M.valore('arma:pugnale'), 7);
  assert.equal(M.vendi(p, 'arma:pugnale'), null);
  assert.deepEqual(p.armi, ['spada_lunga']);
  assert.equal(p.lumite, 7);
  assert.deepEqual(p.potenz, { spada_lunga: 1 });
  assert.match(M.vendi(p, 'arma:spada_lunga'), /ultima/);
  assert.match(M.vendi(p, 'arma:lancia'), /Non ce l/);
  assert.match(M.vendi(p, 'armatura:scudo'), /Non si/);
});

test('comprare e rivendere non fa mai guadagnare', () => {
  for (const campo of [false, true]) for (const v of M.catalogo(eroe(), { campo }).filter((x) => x.tipo === 'arma')) assert.ok(M.valore(v.k) < v.prezzo, v.k);
});

test('vendi5e passa dalla campagna: solo il proprietario, solo in città o al campo', () => {
  C.carica({ SQ_STORIA1: { capitoli: [{ id: 'c01', strato: 0, titolo: 'Prova', apertura: 's1', stanze: 0, chiave: [] }], scene: [{ id: 's1', titolo: 'Scena', testo: 'x', scelte: [{ t: 'Via', ok: { testo: 'ok' } }] }] } });
  const S = C.nuova('Prova');
  C.applica(S, { type: 'unisci', pg: eroe('muro', { armi: ['spada_lunga', 'pugnale'], lumite: 20 }) }, { dev: 'd0' });
  const q = S.pgs.p0; q.armi = ['spada_lunga', 'pugnale']; q.lumite = 20;
  assert.equal(C.applica(S, { type: 'vendi5e', pid: 'p0', k: 'arma:pugnale' }, { dev: 'altro' }), 'Non tuo');
  assert.ok(!C.applica(S, { type: 'vendi5e', pid: 'p0', k: 'arma:pugnale' }, { dev: 'd0' }));
  assert.equal(q.lumite, 27);
  C.applica(S, { type: 'pronto', pid: 'p0' }, { dev: 'd0' });
  assert.match(C.applica(S, { type: 'vendi5e', pid: 'p0', k: 'arma:spada_lunga' }, { dev: 'd0' }), /città/);
});

test('pozioni: assortimento con scorte a inizio partita e dopo due e cinque capitoli; niente che non serve a un eroe 5e', () => {
  const dopo = (fama) => SQ.pozioni5e({ fama, sede: {} });
  const ora = (l) => l.filter((x) => !x.tra).map((x) => x.id);
  assert.deepEqual(ora(dopo(0)), ['impacco_scolo', 'bende', 'tonico']);
  assert.deepEqual(dopo(0).filter((x) => x.tra).map((x) => [x.id, x.tra]), [['sigillo_cera', 2], ['razione_minatori', 2], ['incenso', 2], ['fiala_aria', 2], ['rosario_sale', 5], ['elisir', 5], ['sale_nero', 5]]);
  assert.equal(dopo(2).find((x) => x.id === 'incenso').tra, 1);
  assert.deepEqual(ora(dopo(10)).length, 10);
  // quello che è in vetrina si può davvero comprare
  for (const f of [0, 4, 10]) for (const id of ora(dopo(f))) assert.ok(SQ.negozio({ fama: f, sede: {} }, true).includes(id));
});

test('altrui: le armi e le armature che la classe non sa usare, e nessuna in tutti e due gli elenchi', () => {
  const p = eroe('scintilla'), miei = M.catalogo(p).map((x) => x.k), altri = M.altrui(p).map((x) => x.k);
  assert.ok(altri.includes('armatura:armatura_piastre'));
  assert.equal(miei.length + altri.length, Object.keys(D5.ARMI).length + Object.keys(D5.ARMATURE).length);
  assert.ok(!altri.some((k) => miei.includes(k)));
});

test('danni a parole: minimo, massimo e di solito, con la caratteristica e il potenziamento', () => {
  const p = eroe('muro', { armi: ['spadone'], potenz: { spadone: 1 } }); p.stats.FOR = 16;
  assert.deepEqual(N.danni(p, 'spadone'), { min: 6, max: 16, media: 11 });
  p.stats.FOR = 6; p.potenz = {}; assert.ok(N.danni(p, 'pugnale').min >= 0);
});

test('la schermata: lumite, prezzo, confronto, merce in arrivo, testo del giocatore scappato', () => {
  const p = eroe('muro', { nome: '<b>x', lumite: 40, armi: ['pugnale'] });
  const S = { fama: 0, sede: {}, pgs: { p0: p }, membri: ['p0'] };
  const h = (tab, sc) => N.vista({ p, S, campo: false, tab, scelta: sc, SQ, OGGETTI: SQ_DATA.OGGETTI });
  assert.match(N.borsa(40), />40</); // la lumite sta in alto, fuori dalla schermata, uguale dappertutto
  assert.match(h('arma', 'arma:spada_lunga'), /Spada lunga/);
  assert.match(h('arma', 'arma:spada_lunga'), /compra5e/);
  assert.match(h('arma', 'arma:spada_lunga'), /Ti restano <b>5<\/b>/);
  assert.match(h('armatura', 'armatura:armatura_piastre'), /Ti mancano <b>280<\/b>/);
  assert.match(h('armatura'), /Difesa/);
  assert.match(h('consumo', 'pozione:elisir'), /tra 5 capitoli/);
  assert.ok(!/"type":"compra"/.test(h('consumo', 'pozione:elisir')));
  assert.match(h('mie'), /Pugnale/);
  assert.ok(!h('mie').includes('<b>x'));
});

test('ogni cosa in vendita ha la sua figura, registrata e su disco', () => {
  const IMG = {}; const src = fs.readFileSync(path.join(__dirname, '../js/img.js'), 'utf8'); new Function('window', src + ';').call({ ...{} }, IMG);
  const ids = [...Object.keys(D5.ARMI), ...Object.keys(D5.ARMATURE), ...SQ.pozioni5e({ fama: 0 }).map((x) => x.id)];
  for (const id of ids) { assert.ok(fs.existsSync(path.join(__dirname, `../art/o_${id}.webp`)), 'manca o_' + id); assert.match(src, new RegExp(`\\b${id}\\b`), 'non registrata ' + id); }
});

test('ogni arma ha i tre aspetti da potenziata, fatti dal disegno che c\'è adesso', () => {
  const reg = require('../scripts/oggetti3d/potenziate.json'), crypto = require('node:crypto');
  const IMG = {}; new Function('window', fs.readFileSync(path.join(__dirname, '../js/img.js'), 'utf8') + ';').call(IMG, IMG);
  for (const id of Object.keys(D5.ARMI)) {
    const f = path.join(__dirname, `../art/o_${id}.webp`);
    assert.equal(crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'), reg[id], `${id} ha un disegno nuovo: rilanciare scripts/oggetti3d/potenzia.py ${id}`);
    for (const g of [1, 2, 3]) { assert.ok(fs.existsSync(path.join(__dirname, `../art/o_${id}_${g}.webp`)), `${id} +${g}`); assert.ok(IMG.SQ_IMG.ha(`o_${id}_${g}`), `${id} +${g} non registrata`); }
  }
});

test('l\'arma potenziata si vede diversa nel negozio, la tempra la colora, e si sceglie quella da tenere in mano', () => {
  const IMG = {}; new Function('window', fs.readFileSync(path.join(__dirname, '../js/img.js'), 'utf8') + ';').call(IMG, IMG); globalThis.SQ_IMG = IMG.SQ_IMG;
  try {
    assert.match(N.immagine('spadone', '', 2), /o_spadone_2\.webp/); assert.match(N.immagine('spadone'), /o_spadone\.webp/);
    assert.match(N.immagine('spadone', '', 3, 'brace'), /tp-brace.*o_spadone_3/);
    const p = eroe('muro', { armi: ['spada_lunga', 'spadone'], potenz: { spadone: 3 } });
    const h = N.vista({ p, S: { fama: 0 }, campo: false, tab: 'mie', scelta: 'arma:spadone', SQ, OGGETTI: SQ_DATA.OGGETTI });
    assert.match(h, /in mano/); assert.match(h, /impugna5e/); assert.match(h, /ng-gradi/); assert.match(h, /Anche di striscio/);
  } finally { delete globalThis.SQ_IMG; }
});
