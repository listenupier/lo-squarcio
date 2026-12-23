const test = require('node:test');
const assert = require('node:assert');
const { fotogrammi, DURATA, AZIONI, concludi, daConfermare } = require('../js/home-discesa.js');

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

test('a discesa finita testata e schede tornano visibili anche se la home non c\'è più', () => {
  let annullate = 0, premuti = 0;
  const el = { isConnected: true, dataset: { u: 'rapida:corda' }, click() { premuti++; this.isConnected = false; } };
  concludi({ querySelector: () => null }, el, { annulla: () => annullate++ });
  assert.equal(premuti, 1);
  assert.equal(annullate, 1);
});

test('se la home si ridisegna durante la discesa si preme il pulsante nuovo', () => {
  let vecchio = 0, nuovo = 0;
  const el = { isConnected: false, dataset: { u: 'rapida:corda' }, click() { vecchio++; } };
  const altro = { isConnected: true, dataset: { u: 'rapida:corda' }, click() { nuovo++; } };
  concludi({ querySelector: (s) => (s.split(', ').includes('.hv [data-u="rapida:corda"]') ? altro : null) }, el, { annulla() {} });
  assert.equal(vecchio, 0);
  assert.equal(nuovo, 1);
});

test('i volti della home si ritagliano, non si stirano', () => {
  const css = require('fs').readFileSync(require('path').join(__dirname, '../css/home-v2.css'), 'utf8');
  const regola = css.match(/\.hv-volto img[^{]*\{([^}]*)\}/);
  assert.ok(regola, 'manca la regola dei volti');
  assert.match(regola[1], /object-fit:cover/);
  assert.doesNotMatch(css, /object-fit:fill[^}]*hv-volto/);
});

test('con una partita salvata prima si conferma, poi si scende', () => {
  const doc = (salvata) => ({ querySelector: () => (salvata ? {} : null) });
  const eroe = { dataset: { u: 'rapida:corda' }, textContent: 'Borin' };
  assert.equal(daConfermare(doc(true), eroe), true);
  assert.equal(daConfermare(doc(false), eroe), false);
  assert.equal(daConfermare(doc(true), { dataset: { u: 'rapida:corda', sicuro: '1' }, textContent: 'Borin' }), false);
  assert.equal(daConfermare(doc(true), { dataset: { u: 'nuova' }, textContent: 'Inizia da capo' }), true);
  assert.equal(daConfermare(doc(true), { dataset: { u: 'nuova' }, textContent: 'Sicuro? Tocca di nuovo' }), false);
  assert.equal(daConfermare(doc(true), { dataset: { u: 'riapri' }, textContent: 'Riprendi' }), false);
});

test('anche «Scendi» della creazione apre la discesa', () => {
  assert.ok(AZIONI.includes('.c4 [data-u="crea"]'));
  assert.ok(fotogrammi(false).some(([s]) => s.includes('.c4-main')));
});

test('creazione: se qualcuno si siede durante la discesa e la pagina si ridisegna, si preme il pulsante nuovo', () => {
  let premuti = 0;
  const nuovo = { dataset: { u: 'crea' }, click: () => premuti++ };
  const vecchio = { isConnected: false, dataset: { u: 'crea' }, click: () => assert.fail('pulsante vecchio') };
  concludi({ querySelector: (s) => (s.split(', ').includes('.c4 [data-u="crea"]') ? nuovo : null) }, vecchio, { annulla() {} });
  assert.equal(premuti, 1);
});
