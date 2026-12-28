const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/carta-nemico5e.js');
const NV = require('../js/dnd5e/nemici-v2.js');

const scheda = NV.scheda('harkul') || Object.values(NV.NEMICI).find((n) => n.strato === 0);
const creatura = { id: 'm1', tipoMostro: scheda.id, ca: scheda.ca, hp: 5, hpMax: 10, multiattacco: 2,
  attacchi: [{ nome: 'Morso', bonus: 4, danno: [1, 6, 2], tipoDanno: 'perforante', gittata: null },
             { nome: 'Fionda', bonus: 3, danno: [1, 4, 0], tipoDanno: 'contundente', gittata: [6, 24] }],
  manovre: ['spingi_via'], resistenze: ['freddo'], immunita: [], vulnerabilita: ['radioso'] };
const pedina = { id: 'm1', tipo: 'mostro', nome: 'Harkul 1', hp: 5, hpMax: 10, condizioni: ['Prono', 'Avvelenato'] };

test('datiCarta: nome, ritratto, PF con percentuale, CA', () => {
  const d = C.datiCarta(pedina, creatura, scheda);
  assert.equal(d.nome, 'Harkul 1');
  assert.equal(d.img, scheda.img);
  assert.equal(d.hp, 5);
  assert.equal(d.hpMax, 10);
  assert.equal(d.pct, 50);
  assert.equal(d.ca, scheda.ca);
});

test('datiCarta: azioni brevi da attacchi, multiattacco e manovre', () => {
  const d = C.datiCarta(pedina, creatura, scheda);
  const t = d.azioni.map((a) => a.nome + ': ' + a.testo);
  assert.deepEqual(t, [
    'Multiattacco: 2 attacchi per azione',
    'Morso: per colpire +4 · Sangue 1 dado da 6 +2, perforante',
    'Fionda: per colpire +3 · Sangue 1 dado da 4, contundente · a distanza 6 caselle (fino a 24 con svantaggio)',
    'Spingi via: manovra'
  ]);
});

test('datiCarta: condizioni attive e difese', () => {
  const d = C.datiCarta(pedina, creatura, scheda);
  assert.deepEqual(d.condizioni, ['Prono', 'Avvelenato']);
  assert.deepEqual(d.difese, ['Resiste: freddo', 'Vulnerabile: radioso']);
});

test('datiCarta: valori mancanti non rompono la carta', () => {
  const d = C.datiCarta({ id: 'x', nome: 'Ombra' }, null, null);
  assert.equal(d.nome, 'Ombra');
  assert.equal(d.img, null);
  assert.equal(d.pct, 0);
  assert.deepEqual(d.azioni, []);
  assert.deepEqual(d.condizioni, []);
  const morto = C.datiCarta({ ...pedina, hp: -3 }, creatura, scheda);
  assert.equal(morto.pct, 0);
  assert.equal(morto.hp, 0);
});

test('html: testo sicuro (niente HTML iniettato), X da chiudere, barra PF', () => {
  const d = C.datiCarta({ ...pedina, nome: '<img src=x onerror=1>' }, creatura, scheda);
  const h = C.html(d, 'art/x.webp');
  assert.ok(!h.includes('<img src=x'));
  assert.ok(h.includes('&lt;img src=x'));
  assert.ok(h.includes('class="cn-x"'));
  assert.ok(h.includes('aria-label="Chiudi"'));
  assert.ok(h.includes('width:50%'));
  assert.ok(h.includes('5 / 10'));
});

test('riaprire: non si riapre se è appena stata chiusa toccando lo stesso nemico', () => {
  assert.equal(C.daRiaprire({ id: 'm1', t: 1000 }, 'm1', 1500), false);
  assert.equal(C.daRiaprire({ id: 'm1', t: 1000 }, 'm1', 1800), true);
  assert.equal(C.daRiaprire({ id: 'm2', t: 1000 }, 'm1', 1100), true);
  assert.equal(C.daRiaprire(null, 'm1', 0), true);
});

test('carta alleato: PF e CA dalla creatura, attacchi e incantesimi con nomi dal catalogo', () => {
  const crea = { id: 'p1', lato: 'pg', nome: 'Il Muro', hp: 9, hpMax: 14, ca: 17,
    attacchi: [{ nome: 'Spada lunga', bonus: 5, danno: [1, 8, 3], tipoDanno: 'tagliente' }, { nome: "Colpo senz'armi", bonus: 4, danno: [0, 1, 3], tipoDanno: 'contundente' }],
    incantesimi: ['dardo', 'ignoto'] };
  const cat = { dardo: { nome: 'Dardo di fuoco', livello: 0 } };
  const d = C.datiAlleato({ id: 'p1', tipo: 'pg', nome: 'Il Muro', hp: 9, hpMax: 14, condizioni: ['a terra'] }, crea, cat);
  assert.equal(d.alleato, true);
  assert.equal(d.nome, 'Il Muro');
  assert.equal(d.hp, 9);
  assert.equal(d.ca, 17);
  assert.deepEqual(d.condizioni, ['a terra']);
  assert.deepEqual(d.azioni.map((a) => a.nome), ['Spada lunga', "Colpo senz'armi", 'Dardo di fuoco', 'Ignoto']);
  assert.equal(d.azioni[1].testo, 'per colpire +4 · Sangue 3, contundente');
  assert.equal(d.azioni[2].testo, 'trucchetto (gratis, a volontà)');
});

test('carta alleato: il ritratto passato come HTML sostituisce l\'immagine', () => {
  const h = C.html({ ...C.datiAlleato({ id: 'p1', nome: 'Ilse', hp: 3, hpMax: 10 }, null, null), ritrattoHtml: '<svg class="rt"></svg>' }, null);
  assert.match(h, /<svg class="rt"><\/svg>/);
  assert.doesNotMatch(h, /cn-img/);
});

test('glossario nella carta: niente sigle nude, Vita e Classe Armatura con il «?»', () => {
  const G = require('../js/glossario5e.js');
  const h = C.html(C.datiCarta(pedina, creatura, scheda), null);
  assert.deepEqual(G.sigleNude(h), []);
  assert.match(h, /data-gl="pf"/);
  assert.match(h, /data-gl="ca"/);
});

test('la carta dice il tratto del nemico, in una frase', () => {
  const NV = require('../js/dnd5e/nemici-v2.js');
  const c = require('../js/dnd5e/creatura5e.js').daMostro(NV.scheda('pellun'), { x: 0, y: 0 }, 'm1');
  const CN = require('../js/carta-nemico5e.js');
  const d = CN.datiCarta({ id: 'm1', nome: 'Pellun' }, c, NV.scheda('pellun'));
  assert.equal(d.tratto.nome, 'Scoppia');
  assert.match(CN.html(d, null), /cn-tratto.*Scoppia/);
  assert.doesNotMatch(CN.html(CN.datiCarta({ id: 'p' }, null, null), null), /cn-tratto/);
});
