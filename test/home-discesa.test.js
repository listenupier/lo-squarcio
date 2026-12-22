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
  const main = fotogrammi(false).find(([s]) => s.includes('.hv-main'))[1];
  assert.strictEqual(main[1].opacity, 0);
  assert.ok(main[1].offset <= 0.25);
});

test('i volti della home si ritagliano, non si stirano', () => {
  const css = require('fs').readFileSync(require('path').join(__dirname, '../css/home-v2.css'), 'utf8');
  const regola = css.match(/\.hv-volto img[^{]*\{([^}]*)\}/);
  assert.ok(regola, 'manca la regola dei volti');
  assert.match(regola[1], /object-fit:cover/);
  assert.doesNotMatch(css, /object-fit:fill[^}]*hv-volto/);
});

test('anche «Scendi» della creazione apre la discesa', () => {
  assert.ok(AZIONI.includes('.c4 [data-u="crea"]'));
  assert.ok(fotogrammi(false).some(([s]) => s.includes('.c4-main')));
});
