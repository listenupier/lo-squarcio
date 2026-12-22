const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const vm = require('vm');
const carica = () => { const ctx = {}; vm.createContext(ctx); vm.runInContext(fs.readFileSync(__dirname + '/../js/img.js', 'utf8'), ctx); return ctx.SQ_IMG; };

test('immagine della scena: prima scena_<id>, poi campo img, solo se il file esiste in art/', () => {
  const IMG = carica();
  IMG.files.scena_c01_sala = 1; IMG.files.c01_speciale = 1;
  assert.equal(IMG.scena({ id: 'c01_sala' }), 'scena_c01_sala');
  assert.equal(IMG.scena({ id: 'c01_sala', img: 'c01_speciale' }), 'scena_c01_sala');
  assert.equal(IMG.scena({ id: 'senza_sua', img: 'c01_speciale' }), 'c01_speciale');
  assert.equal(IMG.scena({ id: 'c01_sala', img: 'mancante' }), 'scena_c01_sala');
});

test('scena senza immagine propria: PNG come prima, altrimenti riserva dello strato (undefined)', () => {
  const IMG = carica();
  assert.equal(IMG.scena({ id: 'c99_x' }), undefined);
  assert.equal(IMG.scena({ id: 'ev_1', png: 'bruno' }), 'png_bruno');
  assert.equal(IMG.ha('scena_c99_x'), false);
  assert.equal(IMG.scena(null), undefined);
});

test('variabiliUi: accende solo le variabili degli asset presenti in art/ui', () => {
  const IMG = carica();
  for (const k of Object.keys(IMG.files)) if (k.startsWith('ui/')) delete IMG.files[k]; /* indipendente dagli asset UI presenti in art/ui */
  assert.deepEqual(IMG.variabiliUi(), {});
  IMG.files['ui/ui_bottone_primario'] = 1;
  const v = IMG.variabiliUi();
  assert.deepEqual(Object.keys(v), ['--ui-bottone-primario']);
  assert.match(v['--ui-bottone-primario'], /art\/ui\/ui_bottone_primario\.webp/);
});
