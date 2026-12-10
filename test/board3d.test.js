const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SQ_BOARD3D = require('../js/board3d.js');

test('gridToWorld e worldToGrid fanno round-trip esatto su griglie pari, dispari e tileSize diverso', () => {
  const cases = [
    { cols: 14, rows: 10, tileSize: 1 },
    { cols: 9, rows: 7, tileSize: 1 },
    { cols: 12, rows: 12, tileSize: 2.5 }
  ];

  for (const { cols, rows, tileSize } of cases) {
    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        const w = SQ_BOARD3D.gridToWorld(gx, gy, cols, rows, tileSize);
        assert.equal(typeof w.x, 'number');
        assert.equal(typeof w.z, 'number');
        const g = SQ_BOARD3D.worldToGrid(w.x, w.z, cols, rows, tileSize);
        assert.deepEqual(g, { x: gx, y: gy });
      }
    }
  }

  // Centro di una griglia 5x5 a tileSize=1 deve stare nell'origine (0, 0)
  assert.deepEqual(SQ_BOARD3D.gridToWorld(2, 2, 5, 5, 1), { x: 0, z: 0 });
  assert.deepEqual(SQ_BOARD3D.worldToGrid(0.2, -0.2, 5, 5, 1), { x: 2, y: 2 });
});

test('calcolaColoreFog restituisce i colori attesi per buio (0), penombra (1) e luce (2)', () => {
  assert.equal(SQ_BOARD3D.calcolaColoreFog(0), 'rgba(10,8,8,0.92)');
  assert.equal(SQ_BOARD3D.calcolaColoreFog(1), 'rgba(10,8,8,0.48)');
  assert.equal(SQ_BOARD3D.calcolaColoreFog(2), 'rgba(0,0,0,0)');
  // Valori sconosciuti o negativi trattati come buio
  assert.equal(SQ_BOARD3D.calcolaColoreFog(undefined), 'rgba(10,8,8,0.92)');
});

test('init headless senza THREE restituisce controller sicuro e gestisce toggleVista e requestRender', async () => {
  const ctrl = SQ_BOARD3D.init(null, {
    onCellClick: () => {},
    onTokenClick: () => {},
    isMobile: true
  });

  assert.ok(ctrl);
  assert.equal(typeof ctrl.caricaMappa, 'function');
  assert.equal(typeof ctrl.aggiornaPedine, 'function');
  assert.equal(typeof ctrl.aggiornaFog, 'function');
  assert.equal(typeof ctrl.evidenziaCelle, 'function');
  assert.equal(typeof ctrl.toggleVista, 'function');
  assert.equal(typeof ctrl.animaDado3D, 'function');
  assert.equal(typeof ctrl.requestRender, 'function');
  assert.equal(typeof ctrl.dispose, 'function');

  // Chiamate su mappa/pedine/fog/evidenzia non devono lanciare in headless
  ctrl.caricaMappa({
    cols: 4,
    rows: 4,
    celle: [
      [1, 1, 1, 1],
      [1, 0, 0, 1],
      [1, 0, 2, 1],
      [1, 1, 1, 1]
    ],
    muri: [],
    luci: [{ x: 1, y: 1, raggioChiara: 2, raggioPenombra: 4 }]
  }, 0);

  ctrl.aggiornaPedine([
    { id: 'pg1', nome: 'Kael', x: 1, y: 1, hp: 10, maxHp: 12, tipo: 'pg', turno: true },
    { id: 'm1', nome: 'Ombra', x: 2, y: 1, hp: 8, maxHp: 8, tipo: 'mostro' }
  ]);
  ctrl.aggiornaFog(new Uint8Array(16).fill(2));
  ctrl.evidenziaCelle([{ x: 1, y: 2 }], [{ x: 2, y: 1 }]);

  // toggleVista commuta tra isometrica ('iso') e top-down ('topdown')
  assert.equal(ctrl.getVista(), 'iso');
  assert.equal(ctrl.toggleVista(), 'topdown');
  assert.equal(ctrl.getVista(), 'topdown');
  assert.equal(ctrl.toggleVista(), 'iso');

  // requestRender non lancia e restituisce true/schedula senza loop infinito
  assert.doesNotThrow(() => ctrl.requestRender());

  // animaDado3D restituisce una Promise risolta
  const res = await ctrl.animaDado3D(20, { crit: true, fumble: false });
  assert.equal(res.valore, 20);
  assert.equal(res.crit, true);

  assert.doesNotThrow(() => ctrl.dispose());
});

test('export browser IIFE popola globalThis.SQ_BOARD3D quando module non è definito', () => {
  const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'board3d.js'), 'utf8');
  const sandbox = { globalThis: {} };
  vm.runInNewContext(code, sandbox);
  assert.ok(sandbox.globalThis.SQ_BOARD3D);
  assert.equal(typeof sandbox.globalThis.SQ_BOARD3D.init, 'function');
  assert.equal(typeof sandbox.globalThis.SQ_BOARD3D.gridToWorld, 'function');
  assert.equal(typeof sandbox.globalThis.SQ_BOARD3D.worldToGrid, 'function');
  assert.equal(typeof sandbox.globalThis.SQ_BOARD3D.calcolaColoreFog, 'function');
});
