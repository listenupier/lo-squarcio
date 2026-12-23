// Interfaccia AAA: scelta del tema (?ui=aaa, ricordata) e contrasto dei token per ogni tema.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const T = require('../js/tema-ui.js');

test('?ui=aaa attiva la nuova interfaccia con il tema predefinito', () => {
  assert.deepEqual(T.leggiTema('?ui=aaa', null), { ui: 'aaa', tema: T.TEMA_PREDEFINITO });
});
test('?ui=aaa&tema=vo sceglie il tema; un tema sconosciuto torna al predefinito', () => {
  assert.equal(T.leggiTema('?ui=aaa&tema=vo', null).tema, 'vo');
  assert.equal(T.leggiTema('?ui=aaa&tema=z', null).tema, T.TEMA_PREDEFINITO);
});
test('la scelta salvata vale finché l\'indirizzo non dice altro; ?ui=classica la spegne', () => {
  assert.deepEqual(T.leggiTema('', { ui: 'aaa', tema: 'vo' }), { ui: 'aaa', tema: 'vo' });
  assert.deepEqual(T.leggiTema('', { ui: 'aaa', tema: 'vecchio' }), { ui: 'aaa', tema: 'vo' });
  assert.deepEqual(T.leggiTema('?ui=classica', { ui: 'aaa', tema: 'vo' }), { ui: 'classica', tema: null });
});
test('ogni tema ha un nome da mostrare', () => {
  for (const k of Object.keys(T.TEMI)) assert.ok(T.TEMI[k].nome.length > 2);
});

/* contrasto WCAG: ogni blocco di tema in css/aaa.css */
const css = fs.readFileSync(__dirname + '/../css/aaa.css', 'utf8');
const blocco = (k) => {
  const m = css.match(new RegExp('html\\[data-ui=aaa\\]\\[data-tema=' + k + '\\]\\{([^}]*)\\}'));
  assert.ok(m, 'blocco del tema ' + k);
  return m[1];
};
const tok = (b, n) => { const m = b.match(new RegExp('--' + n + ':\\s*(#[0-9a-fA-F]{6})')); assert.ok(m, '--' + n); return m[1]; };
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const lum = (h) => { const n = parseInt(h.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

for (const k of Object.keys(T.TEMI)) {
  test(`tema ${k}: testi leggibili su tutti i fondi (4,5:1)`, () => {
    const b = blocco(k);
    for (const s of ['bg-0', 'bg-1', 'bg-2', 'bg-3']) {
      for (const i of ['ink-1', 'ink-2', 'crimson-l', 'acc']) assert.ok(ratio(tok(b, i), tok(b, s)) >= 4.5, `${i} su ${s}: ${ratio(tok(b, i), tok(b, s)).toFixed(2)}`);
    }
    for (const s of ['bg-0', 'bg-1', 'bg-2']) assert.ok(ratio(tok(b, 'ink-3'), tok(b, s)) >= 4.5, `ink-3 su ${s}`);
  });
  test(`tema ${k}: testo del pulsante principale leggibile (4,5:1)`, () => {
    const b = blocco(k);
    assert.ok(ratio(tok(b, 'prim-ink'), tok(b, 'prim-bg')) >= 4.5);
  });
  test(`tema ${k}: filetti delle cornici visibili sul fondo (3:1)`, () => {
    const b = blocco(k);
    assert.ok(ratio(tok(b, 'trim-hi'), tok(b, 'bg-1')) >= 3);
  });
}

test('senza scelta vale la nuova; chi ha scelto la classica la ritrova', () => {
  assert.equal(T.leggiTema('', null).ui, 'aaa');
  assert.equal(T.leggiTema('?t=ABCD', null).ui, 'aaa');
  assert.equal(T.leggiTema('', { ui: 'classica', tema: null }).ui, 'classica');
  assert.equal(T.leggiTema('?ui=aaa', { ui: 'classica', tema: null }).ui, 'aaa');
});
