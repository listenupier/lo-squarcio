const test = require('node:test');
const assert = require('node:assert');
const { fotogrammi, DURATA, AZIONI } = require('../js/home-discesa.js');

test('la discesa dura circa due secondi e mezzo', () => {
  assert.strictEqual(DURATA, 2450);
});

test('la discesa parte da lobby, eroe e ripresa della partita', () => {
  for (const u of ['"nuova"', '"rapida:', '"riapri"']) assert.ok(AZIONI.includes(u), u);
});

test('sul telefono lo sfondo fa solo zoom, sul PC anche si sposta', () => {
  const fondo = (tel) => fotogrammi(tel).find(([s]) => s === '.hv-fondo')[1][1].transform;
  assert.strictEqual(fondo(true), 'scale(2.2)');
  assert.match(fondo(false), /translate/);
});

test('i comandi spariscono nel primo quinto della discesa', () => {
  const main = fotogrammi(false).find(([s]) => s === '.hv-main')[1];
  assert.strictEqual(main[1].opacity, 0);
  assert.ok(main[1].offset <= 0.25);
});
