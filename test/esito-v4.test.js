const test = require('node:test');
const assert = require('node:assert');
const E = require('../js/esito-v4.js');

test('esito dal tiro dello scontro: numero, bonus, totale e tipo', () => {
  const d = E.daModello({ dadi: [{ n: 14 }], conti: { nat: 14, mod: 5, tot: 19, contro: 15 }, esito: { testo: 'Colpito', cls: 'ok' }, danno: '4 + 3 → 7 Sangue' });
  assert.deepStrictEqual(d, { nat: 14, mod: 5, tot: 19, contro: 15, tipo: 'ok', testo: 'Colpito', nota: '4 + 3 → 7 Sangue', frase: '', nemico: false });
});

test('colpo di un nemico: si legge chi attacca e chi perde Vita', () => {
  const d = E.daModello({ conti: { nat: 13, mod: 2, tot: 15 }, esito: { testo: 'Colpito', cls: 'ok' }, frase: 'Harkul attacca Borin', subisce: 'Borin perde 3 Sangue', nemico: true, danno: '3 Sangue' });
  const h = E.html(d);
  assert.ok(h.includes('Harkul attacca Borin') && h.includes('Borin perde 3 Sangue') && h.includes('nemico'));
});

test('20 e 1 naturali hanno un tipo proprio anche se il motore non lo dice', () => {
  assert.strictEqual(E.daModello({ conti: { nat: 20, mod: 0, tot: 20 }, esito: { testo: 'Colpito', cls: 'ok' } }).tipo, 'crit');
  assert.strictEqual(E.daModello({ conti: { nat: 1, mod: 3, tot: 4 }, esito: { testo: 'Mancato', cls: 'ko' } }).tipo, 'fumble');
});

test('senza tiro del d20 non c’è niente da mostrare', () => {
  assert.strictEqual(E.daModello({ dadi: [], esito: { testo: 'Colpito', cls: 'ok' } }), null);
  assert.strictEqual(E.daModello(null), null);
});

test('prova della storia: dal lampo del dado', () => {
  const d = E.daFlash({ k: 'dado', d: 12, tot: 15, ok: true, esito: 'Riuscito' });
  assert.deepStrictEqual(d, { nat: 12, mod: 3, tot: 15, contro: null, tipo: 'ok', testo: 'Riuscito', nota: '' });
  assert.strictEqual(E.daFlash({ k: 'scena' }), null);
});

test('html: numero, bonus col segno, totale ed esito scappati', () => {
  const h = E.html({ nat: 9, mod: -1, tot: 8, contro: 13, tipo: 'ko', testo: '<b>Fallito', nota: '' });
  assert.match(h, /class="es4 ko"/);
  assert.match(h, /es4-nat">9</);
  assert.match(h, /− 1/);
  assert.match(h, /es4-tot">8</);
  assert.match(h, /contro 13/);
  assert.ok(!h.includes('<b>Fallito'));
  const c = E.html({ nat: 20, mod: 4, tot: 24, contro: null, tipo: 'crit', testo: 'Critico!', nota: '' });
  assert.match(c, /Venti naturale/);
  assert.ok(!/es4-mod/.test(E.html({ nat: 7, mod: 0, tot: 7, contro: null, tipo: 'ok', testo: 'Ok', nota: '' })));
});

test('sotto il totale resta il conto spiegato: dado + bonus', () => {
  const h = E.html({ nat: 13, mod: 2, tot: 15, contro: 12, tipo: 'ok', testo: 'Riuscito', nota: '' });
  assert.match(h, /class="es4-sotto">dado 13 \+ 2 · contro 12</);
  const m = E.html({ nat: 9, mod: -1, tot: 8, contro: null, tipo: 'ko', testo: 'Fallito', nota: '' });
  assert.match(m, /class="es4-sotto">dado 9 − 1</);
  assert.ok(!/es4-sotto/.test(E.html({ nat: 7, mod: 0, tot: 7, contro: null, tipo: 'ok', testo: 'Ok', nota: '' })));
});
