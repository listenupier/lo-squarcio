const { test } = require('node:test');
const assert = require('node:assert');
const SK = require('../js/scheda-v4.js');

test('quota resta tra 0 e 100 e regge massimo zero', () => {
  assert.strictEqual(SK.quota(7, 14), 50);
  assert.strictEqual(SK.quota(20, 14), 100);
  assert.strictEqual(SK.quota(-3, 14), 0);
  assert.strictEqual(SK.quota(5, 0), 0);
});

test('vista mostra nome, sei caratteristiche, vita e potere', () => {
  const h = SK.vista({ nome: 'Borin', chi: 'Nano, Guerriero', livello: 1, stats: { FOR: 16 }, hp: 14, hpMax: 14, san: 65, sanMax: 65, lumite: 20, ca: 18, oggetti: [{ nome: 'Ascia da battaglia', ico: 'attacca' }], poteri: [{ nome: 'Recupera fiato', sub: '1 volta a scontro' }] });
  assert.match(h, /Borin/);
  assert.strictEqual((h.match(/<li><span>/g) || []).length, 6);
  assert.match(h, /Forza<\/span><b>16/);
  assert.match(h, /Destrezza<\/span><b>10/);
  assert.match(h, /14 \/ 14/);
  assert.match(h, /Sanità/);
  assert.match(h, /<h2>Potere<\/h2>/);
  assert.match(h, /Ascia da battaglia/);
});

test('vista scappa il testo del giocatore', () => {
  const h = SK.vista({ nome: '<img onerror=x>', chi: '', livello: 1, hp: 1, hpMax: 1, ca: 10 });
  assert.ok(!h.includes('<img onerror'));
  assert.match(h, /&lt;img onerror=x&gt;/);
});

test('senza sanità e senza poteri le sezioni spariscono', () => {
  const h = SK.vista({ nome: 'X', chi: '', livello: 2, hp: 3, hpMax: 9, ca: 12 });
  assert.ok(!h.includes('Sanità'));
  assert.ok(!h.includes('sk4-poteri'));
});

test('dalla scheda si cambia l\'arma in mano: bottone solo sulle armi che si possono prendere', () => {
  const base = { nome: 'X', chi: '', livello: 1, hp: 1, hpMax: 1, ca: 10 }, prendi = { type: 'impugna5e', pid: 'a', id: 'stocco' };
  const h = SK.vista({ ...base, oggetti: [{ nome: 'Pugnale', mano: true }, { nome: 'Stocco', mano: false, prendi }, { nome: 'Cuoio' }] });
  assert.equal((h.match(/<button[^>]*sk4-ogg/g) || []).length, 1);
  assert.match(h, /&quot;impugna5e&quot;/); assert.match(h, /Tocca per impugnare/);
  assert.doesNotMatch(SK.vista({ ...base, oggetti: [{ nome: 'Stocco', mano: false }] }), /<button/);
});
