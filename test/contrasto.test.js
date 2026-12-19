// Contrasto WCAG AA dei colori principali di css/baratro.css: testo normale 4,5:1, testo grande e segni UI 3:1.
// Se qualcuno cambia un token e scende sotto soglia, questo test fallisce.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');

const css = fs.readFileSync(__dirname + '/../css/baratro.css', 'utf8');
const token = (nome) => {
  const m = css.match(new RegExp('--' + nome + '\\s*:\\s*(#[0-9a-fA-F]{6})'));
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

const SUPERFICI = ['bg-0', 'bg-1', 'bg-2', 'bg-3'];
for (const s of SUPERFICI) {
  test(`testo primario, secondario, oro chiaro e rubino chiaro leggibili su --${s}`, () => {
    assert.ok(ratio(token('ink-1'), token(s)) >= 4.5, 'ink-1 su ' + s);
    assert.ok(ratio(token('ink-2'), token(s)) >= 4.5, 'ink-2 su ' + s);
    assert.ok(ratio(token('gold-bright'), token(s)) >= 4.5, 'gold-bright su ' + s);
    assert.ok(ratio(token('crimson-l'), token(s)) >= 4.5, 'crimson-l su ' + s);
  });
}

test('testo terziario (--ink-3) almeno 4,5 sui fondi scuri principali', () => {
  for (const s of ['bg-0', 'bg-1', 'bg-2']) assert.ok(ratio(token('ink-3'), token(s)) >= 4.5, 'ink-3 su ' + s);
});

test('bianco sul pulsante principale rubino (--crimson e --crimson-s) almeno 4,5:1', () => {
  assert.ok(ratio('#ffffff', token('crimson')) >= 4.5, 'bianco su crimson');
  assert.ok(ratio('#ffffff', token('crimson-s')) >= 4.5, 'bianco su crimson-s');
});

test('pulsante disabilitato resta leggibile (AA) sul suo fondo', () => {
  const m = css.match(/\.bt:disabled[^{]*\{[^}]*;\s*color\s*:\s*(var\(--ink-3\)|#[0-9a-fA-F]{6})/);
  assert.ok(m, 'colore del disabilitato non trovato');
  const col = m[1] === 'var(--ink-3)' ? token('ink-3') : m[1];
  assert.ok(ratio(col, token('bg-1')) >= 4.5, 'disabilitato su bg-1');
});

test('bronzo, oro, lumite, eco e sage usati come segni UI almeno 3:1 sui fondi scuri', () => {
  for (const bg of ['bg-0', 'bg-1']) {
    assert.ok(ratio(token('bronze'), token(bg)) >= 3, 'bronze su ' + bg);
    assert.ok(ratio(token('gold'), token(bg)) >= 3, 'gold su ' + bg);
    assert.ok(ratio(token('lumite'), token(bg)) >= 3, 'lumite su ' + bg);
    assert.ok(ratio(token('eco'), token(bg)) >= 3, 'eco su ' + bg);
    assert.ok(ratio(token('sage'), token(bg)) >= 3, 'sage su ' + bg);
  }
});

test('layout guard: SVG in .scelta-fascia ridimensionati e #fascia5e.in-flusso azzera transform/width desktop', () => {
  assert.match(css, /\.scelta-fascia\s+\.tx\s+svg\{[^}]*width:16px/);
  assert.match(css, /#fascia5e\.in-flusso\{[^}]*width:auto!important[^}]*transform:none!important/);
});
