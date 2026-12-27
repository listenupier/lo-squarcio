// Mercato 5e: solo ciò che la classe sa usare, prezzi in lumite, acquisto aggiorna armi/armatura/scudo.
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/dnd5e/mercato5e.js');

const pg = (classe, extra = {}) => ({ classe, lumite: 500, armi: ['pugnale'], armatura: null, scudo: false, ...extra });

test('il mago non vede spadoni né armature pesanti', () => {
  const v = M.catalogo(pg('mago')).map((x) => x.id);
  assert.ok(v.includes('bastone'));
  assert.ok(!v.includes('spadone'));
  assert.ok(!v.includes('armatura_piastre'));
  assert.ok(!v.includes('scudo'));
});

test('il guerriero compra una spada lunga e una cotta di maglia', () => {
  const p = pg('guerriero');
  assert.equal(M.compra(p, 'arma:spada_lunga'), null);
  assert.ok(p.armi.includes('spada_lunga'));
  assert.equal(M.compra(p, 'armatura:cotta_maglia'), null);
  assert.equal(p.armatura, 'cotta_maglia');
  assert.equal(M.compra(p, 'scudo:scudo'), null);
  assert.equal(p.scudo, true);
  assert.ok(p.lumite < 500);
});

test('niente doppioni, niente lumite in rosso, niente oltre 4 armi', () => {
  const p = pg('guerriero', { lumite: 10 });
  assert.equal(M.compra(p, 'arma:pugnale'), "Ce l'hai già");
  assert.equal(M.compra(p, 'arma:spadone'), 'Lumite insufficiente');
  const q = pg('guerriero', { armi: ['pugnale', 'lancia', 'mazza', 'spadone'] });
  assert.match(M.compra(q, 'arma:spada_lunga'), /4 armi/);
  assert.equal(M.compra(pg('mago'), 'arma:spadone'), 'Non in vendita per la tua classe');
});

test('al campo costa di più', () => {
  const citta = M.catalogo(pg('guerriero')).find((x) => x.id === 'spadone').prezzo;
  const campo = M.catalogo(pg('guerriero'), { campo: true }).find((x) => x.id === 'spadone').prezzo;
  assert.ok(campo > citta);
});

test('in città il PG 5e compra dal mercato con l\'azione compra5e; in scena no', () => {
  globalThis.SQ_DATA = require('../js/data.js');
  const SQ = require('../js/rules.js'), C = require('../js/campagna.js'), R5 = require('../js/dnd5e/rules5e.js');
  C.carica({ SQ_STORIA1: { capitoli: [{ id: 'c01', strato: 0, titolo: 'Prova', apertura: 's1', stanze: 0, chiave: [] }],
    scene: [{ id: 's1', titolo: 'Scena', testo: 'x', scelte: [{ t: 'Via', ok: { testo: 'ok' } }] }] } });
  const S = C.nuova('Prova');
  const p = R5.creaPg({ id: 'p0', nome: 'Bran', razza: 'umano', classe: 'guerriero', stats: { FOR: 15, DES: 12, COS: 14, INT: 8, SAG: 10, CAR: 10 }, competenze: [], armi: ['spada_lunga'] });
  Object.assign(p, { v5e: true, owner: 'd0', genere: 'm', gilda: 'cavatore', lumite: 100, zaino: [] });
  C.applica(S, { type: 'unisci', pg: p }, { dev: 'd0' });
  const q = S.pgs.p0;
  assert.ok(!C.applica(S, { type: 'compra5e', pid: 'p0', k: 'arma:ascia_battaglia' }, { dev: 'd0' }));
  assert.ok(q.armi.includes('ascia_battaglia'));
  assert.equal(q.lumite, 65);
  assert.equal(C.applica(S, { type: 'compra5e', pid: 'p0', k: 'arma:spadone' }, { dev: 'altro' }), 'Non tuo');
  C.applica(S, { type: 'pronto', pid: 'p0' }, { dev: 'd0' });
  assert.match(C.applica(S, { type: 'compra5e', pid: 'p0', k: 'arma:spadone' }, { dev: 'd0' }), /città/);
});

test('consiglio: la difesa migliore tra quelle che si possono pagare, niente se non serve', () => {
  const R = require('../js/dnd5e/rules5e.js'), Mc = require('../js/dnd5e/mercato5e.js');
  const p = R.creaDaArchetipo('corda', { id: 'a', owner: 'd', nome: 'Maren' });
  p.lumite = 0; assert.equal(Mc.consiglio(p), null);
  p.lumite = 5000; const c = Mc.consiglio(p), prima = R.calcolaCA(p), lum = p.lumite;
  assert.ok(c && c.piu > 0 && c.prezzo > 0); assert.equal(p.lumite, lum);
  assert.equal(Mc.compra(p, c.k), null); assert.equal(R.calcolaCA(p), prima + c.piu);
  for (let i = 0, x; i < 5 && (x = Mc.consiglio(p)); i++) Mc.compra(p, x.k);
  assert.equal(Mc.consiglio(p), null);
});
