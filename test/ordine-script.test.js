'use strict';
/* Nel browser i file si caricano nell'ordine di index.html: chi prende un modulo in cima al file deve trovarlo già caricato.
   Con node non si vede (require carica da solo), sul telefono il gioco si ferma. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const R = path.join(__dirname, '..');

test('ogni modulo preso all\'avvio è già stato caricato, nell\'ordine di index.html', () => {
  const file = [...fs.readFileSync(path.join(R, 'index.html'), 'utf8').matchAll(/<script[^>]*src="(js\/[^"?]+)/g)].map((m) => m[1]);
  const chi = {}, guai = [];
  file.forEach((f, i) => { for (const m of fs.readFileSync(path.join(R, f), 'utf8').matchAll(/(?:root|window)\.(SQ_[A-Z0-9_]+)\s*=[^=]/g)) chi[m[1]] ??= i; });
  file.forEach((f, i) => {
    for (const m of fs.readFileSync(path.join(R, f), 'utf8').matchAll(/^ {2}const \w+ = isNode \? require\([^)]*\) : root\.(SQ_[A-Z0-9_]+);/gm))
      if (chi[m[1]] === undefined || chi[m[1]] > i) guai.push(`${f} vuole ${m[1]}`);
  });
  assert.ok(file.length > 30 && Object.keys(chi).length > 20);
  assert.deepEqual(guai, []);
});
test('i luoghi a stanze ci sono già quando si costruisce la campagna: se no la storia resta quella vecchia', () => {
  const h = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8'), a = (f) => h.indexOf('js/content/' + f + '.js');
  assert.ok(a('esplora_v2_atto1') > 0 && a('esplora_v2_atto1') < a('esplora_v2') && a('esplora_v2') < a('campagna_v2'));
});
