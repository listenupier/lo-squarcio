const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const carica = (ridotto = false, conDom = false) => {
  const ctx = {
    Math,
    matchMedia: () => ({ matches: ridotto }),
    document: { body: null },
    innerWidth: 400,
    innerHeight: 800,
    devicePixelRatio: 1,
    addEventListener() {},
    requestAnimationFrame(f) { ctx.prossimo = f; return 1; },
    setTimeout() { return 1; }
  };
  if (conDom) {
    const cv = {
      id: '', width: 0, height: 0, style: {}, isConnected: true,
      setAttribute() {},
      getContext: () => ({
        setTransform() {}, clearRect() {}, save() {}, restore() {}, translate() {}, scale() {},
        beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {}, stroke() {},
        ellipse() {}, arc(x, y, r) { if (r < 0) throw new RangeError('raggio negativo'); }, fillRect() {}, strokeText() {}, fillText() {},
        createRadialGradient: () => ({ addColorStop() {} })
      })
    };
    ctx.document = {
      body: { classList: { add() {} }, appendChild() {} },
      createElement: () => cv,
      getElementById: () => null,
      querySelector: () => null
    };
  }
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/vfx.js'), 'utf8'), ctx);
  ctx.SQ_VFX.fotogramma = (ora) => { const f = ctx.prossimo; ctx.prossimo = null; f?.(ora); return !!ctx.prossimo; };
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
  assert.ok(b.dy < 0 && b.dy >= -60);
  assert.ok(m.dy < b.dy * 0.5);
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

test('numero fluttuante: testo e colore per danno, cura e critico (palette baratro)', () => {
  const V = carica();
  assert.deepEqual({ ...V.stileNumero(7) }, { testo: '−7', col: '#EC7A7E', px: 26 });
  assert.deepEqual({ ...V.stileNumero(5, { tipo: 'cura' }) }, { testo: '+5', col: '#4EB869', px: 26 });
  assert.deepEqual({ ...V.stileNumero(12, { crit: true }) }, { testo: '−12', col: '#EFEAE2', px: 34 });
});

test('numero fluttuante: «mancato» è un testo breve e spento', () => {
  const V = carica();
  const s = V.stileNumero(0, { tipo: 'mancato' });
  assert.equal(s.testo, 'mancato');
  assert.ok(s.px < 26);
  assert.equal(s.col, '#888480');
});

test('colpoSuPunto: disegna fendenti, archi, magia e cura su coordinate schermo senza errori', () => {
  const V = carica(false, true);
  assert.equal(typeof V.colpoSuPunto, 'function');
  assert.equal(V.colpoSuPunto(120, 200, 'lama', { crit: true }), true);
  assert.equal(V.colpoSuPunto(120, 200, 'arco'), true);
  assert.equal(V.colpoSuPunto(120, 200, 'arcano'), true);
  assert.equal(V.colpoSuPunto(120, 200, 'cura'), true);
  assert.equal(V.colpoSuPunto(120, 200, 'scudo'), true);
  assert.equal(V.colpoSuPunto(120, 200, 'mancato'), true);
});

test('colpoSuPunto con "riduci movimento": non lancia particelle continue', () => {
  const V = carica(true, true);
  assert.equal(V.colpoSuPunto(120, 200, 'lama', { crit: true }), false);
});

test('passoFrame: le scritte durano lo stesso tempo anche se il telefono rallenta i fotogrammi', () => {
  const V = carica();
  assert.equal(V.passoFrame(16.7), 1);
  assert.ok(Math.abs(V.passoFrame(33.4) - 2) < 1e-9);
  assert.equal(V.passoFrame(5), 1);
  assert.equal(V.passoFrame(1000), 30);
  assert.equal(V.passoFrame(NaN), 1);
});

test('mappa v4: danno, cura, critico e colpo a vuoto si leggono diversi', () => {
  const V = carica();
  const o = { osso: true };
  assert.equal(V.stileNumero(0, { ...o, tipo: 'mancato', difesa: 'parata' }).testo, 'Parato');
  assert.equal(V.stileNumero(0, { ...o, tipo: 'mancato', difesa: 'schivata' }).testo, 'Schivato');
  assert.equal(V.stileNumero(0, { ...o, tipo: 'mancato', difesa: 'vuoto' }).testo, 'Mancato');
  assert.equal(V.stileNumero(4, { ...o, tipo: 'cura' }).testo, '+4');
  const c = V.stileNumero(12, { ...o, crit: true }), n = V.stileNumero(12, o);
  assert.ok(c.px > n.px && c.ms > n.ms && c.sopra);
});

test('un fotogramma che arriva in ritardo non ferma gli effetti per il resto dello scontro', () => {
  const V = carica(false, true);
  assert.equal(V.aggiungi({ T: 1e6, disegna() {} }), true);
  for (let i = 0; i < 20; i++) V.pezzi.brace(10, 10, '#fff');
  assert.equal(V.fotogramma(1000), true);
  assert.equal(V.fotogramma(6000), true, 'dopo cinque secondi di pausa il disegno continua');
});
