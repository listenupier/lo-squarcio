const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const carica = (ridotto = false) => {
  const ctx = { Math, matchMedia: () => ({ matches: ridotto }) };
  ctx.globalThis = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/dado3d.js'), 'utf8'), ctx);
  return ctx.SQ_DADO3D;
};

test('dado: arresto con piccolo rimbalzo breve (150-350ms), parte e torna a riposo', () => {
  const D3 = carica();
  assert.ok(D3.ASSESTA_MS >= 150 && D3.ASSESTA_MS <= 350);
  const k = D3.assesto();
  assert.ok(k.length >= 3);
  assert.equal(k[0].transform, 'none');
  assert.equal(k[k.length - 1].transform, 'none');
  // il salto resta piccolo: al massimo 10px
  const salti = k.map((f) => Number((/translateY\((-?[\d.]+)px\)/.exec(f.transform) || [0, 0])[1]));
  assert.ok(Math.min(...salti) >= -10 && Math.min(...salti) < 0);
});

test('dado: con "riduci movimento" niente rotazione né dado fisico', async () => {
  const D3 = carica(true);
  assert.equal(D3.ridotto(), true);
  assert.equal(await D3.fisico(12), false);
  assert.equal(carica(false).ridotto(), false);
});
