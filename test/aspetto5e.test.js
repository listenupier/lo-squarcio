'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const A = require('../js/dnd5e/aspetto5e.js'), P = require('../js/persona3d.js'), R = require('../js/ricetta3d.js'), D5 = require('../js/dnd5e/data5e.js'), CZ = require('../js/dnd5e/creazione5e.js'), SQ = require('../js/rules.js'), R5 = require('../js/dnd5e/rules5e.js');
const veste = (a) => P.veste(a, R.ricetta(a), 5), nomi = (a) => veste(a).pezzi.map((p) => p.nome);
const base = { razza: 'umano', genere: 'm', classe: 'guerriero', veste: 0 }, look = (q, razza = 'umano') => A.pulisci(q, razza);

test('ogni razza ha le sue pelli, e dal caso esce sempre un aspetto valido', () => {
  for (const razza of Object.keys(D5.RAZZE)) for (const genere of ['m', 'f']) for (let i = 0; i < 8; i++) {
    assert.ok(A.PELLI[razza].length >= 4, razza);
    const l = A.aCaso(razza, genere); assert.deepEqual(A.pulisci(l, razza), l);
    if (genere === 'f') assert.equal(l.barba, 'nessuna');
  }
});
test('i valori strani tornano a quelli di base, il niente resta niente', () => {
  assert.equal(A.pulisci(undefined, 'umano'), null);
  assert.deepEqual(A.pulisci({ capelli: '<b>', pelle: 99, alto: 7, segno: 3 }, 'umano'), { capelli: 'rasati', crini: 'nero', barba: 'nessuna', pelle: 0, stoffa: 'classe', segno: 'nessuno', alto: 0, largo: 0, cappuccio: true });
});
test('ogni scelta cambia davvero il corpo 3D', () => {
  const nome = (q) => P.nome(veste({ ...base, look: look(q) })), prima = nome({});
  for (const q of [{ capelli: 'coda' }, { capelli: 'corti', crini: 'rame' }, { barba: 'lunga' }, { barba: 'baffi' }, { pelle: 3 }, { stoffa: 'viola' }, { segno: 'cicatrice' }]) assert.notEqual(nome(q), prima, JSON.stringify(q));
  const alto = (q) => R.ricetta({ ...base, look: look(q) }).corpo;
  assert.ok(alto({ alto: 1 }).alto > alto({}).alto && alto({ alto: -1 }).alto < alto({}).alto);
  assert.ok(alto({ largo: 1 }).largo > 1 && alto({ largo: -1 }).largo < 1 && alto({}).largo === 1);
});
test('la stoffa scelta si vede in ogni classe e abito', () => {
  for (const classe of Object.keys(D5.CLASSI)) for (const v of CZ.VESTI[classe]) for (const genere of ['m', 'f']) {
    const a = { razza: 'umano', genere, classe, veste: v };
    assert.ok(veste({ ...a, look: look({ stoffa: 'viola' }) }).pezzi.some((p) => p.tinta === A.tintaStoffa('viola')), classe + v + genere);
  }
});
test('col mantello niente capelli che lo bucano, col cappuccio alzato niente capelli; abbassato sì', () => {
  assert.ok(!nomi({ ...base, look: look({ capelli: 'lunghi' }) }).includes('capelli_lunghi'));
  const ladro = { razza: 'elfo', genere: 'f', classe: 'ladro', veste: 1 }, su = nomi({ ...ladro, look: look({ capelli: 'corti' }, 'elfo') }), giu = nomi({ ...ladro, look: look({ capelli: 'corti', cappuccio: false }, 'elfo') });
  assert.ok(su.includes('cappuccio') && !su.some((n) => /^capelli/.test(n)));
  assert.ok(!giu.includes('cappuccio') && giu.includes('cappuccio_giu') && giu.includes('capelli_corti'));
});
test('si offre solo ciò che si vede', () => {
  for (const razza of Object.keys(D5.RAZZE)) for (const genere of ['m', 'f']) for (const classe of Object.keys(D5.CLASSI)) for (const v of CZ.VESTI[classe]) for (const cappuccio of [true, false]) {
    const a = { razza, genere, classe, veste: v, look: look({ cappuccio }, razza) }, o = A.opzioni(a, P.copre(a, R.ricetta(a))), con = (q) => P.nome(veste({ ...a, look: { ...a.look, ...q } }));
    for (const [campo, l] of [['capelli', o.capelli], ['barba', o.barbe], ['segno', o.segni], ['pelle', o.pelli]]) assert.equal(new Set(l.map((x) => con({ [campo]: x.id }))).size, l.length, [razza, genere, classe, v, campo].join(' '));
    for (const n of veste(a).pezzi) assert.ok(fs.existsSync(path.join(__dirname, '../art/persona3d/pezzi', n.nome + '.bin')), n.nome);
  }
});
test('nessuno supera l\'altezza che copre chi sta dietro', () => {
  for (const razza of Object.keys(D5.RAZZE)) assert.ok(R.ricetta({ ...base, razza, look: look({ alto: 1 }, razza) }).corpo.alto <= A.MASSIMO, razza);
});
test('l\'aspetto arriva al tavolo pulito; chi non ce l\'ha resta senza', () => {
  const siede = (extra) => { const S = SQ.nuovaCampagna('T'); SQ.applica(S, { type: 'unisci', pg: Object.assign(R5.creaEroe({ id: 'p', owner: 'd', razza: 'umano', classe: 'mago' }), { v5e: true, genere: 'm', gilda: 'cavatore', zaino: [] }, extra) }, { dev: 'd' }); return S.pgs.p; };
  assert.equal('look' in siede({}), false);
  assert.deepEqual(siede({ look: { capelli: 'corti', pelle: 2, sporco: '<img>' } }).look, look({ capelli: 'corti', pelle: 2 }));
});
