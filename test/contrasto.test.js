// Contrasto WCAG AA dei colori principali di css/pulito.css: testo normale 4,5:1, testo grande e icone 3:1.
// Se qualcuno cambia un token e scende sotto soglia, questo test fallisce.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');

const css = fs.readFileSync(__dirname + '/../css/pulito.css', 'utf8');
const token = (nome) => {
  const m = css.match(new RegExp('--' + nome + ':(#[0-9a-fA-F]{6})'));
  assert.ok(m, 'token mancante: --' + nome);
  return m[1];
};
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

test('rapporto di contrasto: valori noti (bianco/nero 21, uguali 1)', () => {
  assert.equal(Math.round(ratio('#ffffff', '#000000')), 21);
  assert.equal(ratio('#777777', '#777777'), 1);
});

const SUPERFICI = ['c0', 'c1', 'c2', 'c3', 'c4'];
for (const s of SUPERFICI) {
  test(`testo e testo secondario leggibili su --${s}`, () => {
    assert.ok(ratio(token('testo'), token(s)) >= 4.5, 'testo su ' + s);
    assert.ok(ratio(token('testo2'), token(s)) >= 4.5, 'testo2 su ' + s);
    assert.ok(ratio(token('ott-l'), token(s)) >= 4.5, 'ottone chiaro su ' + s);
    assert.ok(ratio(token('rub-l'), token(s)) >= 4.5, 'rubino chiaro su ' + s);
  });
}

test('testo terziario (barra in basso, segnaposto) almeno 4,5 sui fondi scuri', () => {
  for (const s of ['c0', 'c1', 'c2']) assert.ok(ratio(token('testo3'), token(s)) >= 4.5, s);
});

test('bianco sul pulsante principale rubino (anche lo scuro del gradiente)', () => {
  assert.ok(ratio('#ffffff', token('rub')) >= 4.5);
  assert.ok(ratio('#ffffff', token('rub-s')) >= 4.5);
});

test('pulsante disabilitato resta leggibile (AA) sul suo fondo', () => {
  const m = css.match(/\.bt:disabled[^{]*\{[^}]*color:(#[0-9a-fA-F]{6})[^}]*var\(--c1\)/);
  assert.ok(m, 'colore del disabilitato non trovato');
  assert.ok(ratio(m[1], token('c1')) >= 4.5);
});

test('ottone e verde-acqua usati come segni (filetti, movimento) almeno 3:1 sul fondo', () => {
  assert.ok(ratio(token('ott'), token('c1')) >= 3);
  assert.ok(ratio(token('acqua'), token('c1')) >= 3);
});
