const test = require('node:test');
const assert = require('node:assert');
const B = require('../js/board3d.js');

const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

test('caselle di movimento in osso monocromo: niente tinta (r, g, b vicini)', () => {
  const C = B.COLORI_MOVIMENTO;
  assert.ok(C, 'COLORI_MOVIMENTO esportato');
  for (const k of ['cella', 'cellaPercorso', 'confine']) {
    const [r, g, b] = rgb(C[k]);
    assert.ok(Math.max(r, g, b) - Math.min(r, g, b) <= 24, k + ' deve essere neutro/osso');
    assert.ok(r >= g && g >= b, k + ' osso: caldo appena, mai verde o blu');
  }
});

test('contorno del movimento tratteggiato, per distinguerlo dall\'anello pieno del turno', () => {
  const t = B.trattiBordo(1);
  assert.ok(t.length >= 2, 'almeno due tratti per lato');
  const pieno = t.reduce((s, x) => s + x.lungo, 0);
  assert.ok(pieno < 0.8 && pieno > 0.4, 'copre tra 40% e 80% del lato');
  for (const x of t) assert.ok(Math.abs(x.centro) + x.lungo / 2 <= 0.5 + 1e-9, 'resta dentro il lato');
});
