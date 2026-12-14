const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const carica = (ridotto = false) => {
  const ctx = { Math, matchMedia: () => ({ matches: ridotto }), document: { body: null } };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/vfx.js'), 'utf8'), ctx);
  return ctx.SQ_VFX;
};

test('numero fluttuante: compare, sale con ease-out e svanisce', () => {
  const V = carica();
  assert.equal(typeof V.numeroFluttuante, 'function');
  const a = V.statoNumero(0), m = V.statoNumero(0.5), b = V.statoNumero(1);
  assert.equal(a.alpha, 0);
  assert.equal(a.dy, 0);
  assert.equal(b.alpha, 0);
  assert.ok(m.alpha > 0.8);
  assert.ok(b.dy < 0 && b.dy >= -60);           // sale di poco
  assert.ok(m.dy < b.dy * 0.5);                // ease-out: a metà è già oltre metà salita
});

test('numero fluttuante con "riduci movimento": resta fermo, cambia solo opacità', () => {
  const V = carica(true);
  for (const t of [0, 0.3, 0.6, 1]) {
    const s = V.statoNumero(t);
    assert.equal(s.dy, 0);
    assert.equal(s.scala, 1);
  }
  assert.ok(V.statoNumero(0.5).alpha > 0.8);
});

test('numero fluttuante: testo e colore per danno, cura e critico', () => {
  const V = carica();
  assert.deepEqual({ ...V.stileNumero(7) }, { testo: '−7', col: '#ff6b6b', px: 26 });
  assert.deepEqual({ ...V.stileNumero(5, { tipo: 'cura' }) }, { testo: '+5', col: '#8fe8b8', px: 26 });
  assert.equal(V.stileNumero(12, { crit: true }).px, 34);
});

test('numero fluttuante: «mancato» è un testo breve e spento', () => {
  const V = carica();
  const s = V.stileNumero(0, { tipo: 'mancato' });
  assert.equal(s.testo, 'mancato');
  assert.ok(s.px < 26);
  assert.equal(s.col, '#a89f8c');
});
