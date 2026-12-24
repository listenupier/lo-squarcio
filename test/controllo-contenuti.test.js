// Il controllo di tutta la campagna: nessun errore, e gli errori veri li trova
const test = require('node:test');
const assert = require('node:assert/strict');
const { carica, controlla } = require('../scripts/controlla-contenuti.js');

test('la campagna non ha errori che fermano la partita', () => { assert.deepEqual(controlla().errori, []); });

test('trova destinazioni, nemici, abilità, oggetti sbagliati e nomi doppi', () => {
  const d = carica(), s = JSON.parse(JSON.stringify(d.scene.find((x) => x.id === 'c01_scale')));
  s.id = 'c01_prova';
  Object.assign(s.scelte[0].prova, { abilita: 'volare', cd: 40, stat: undefined });
  Object.assign(s.scelte[0].ok, { vai: 'c99_nulla', scontro: ['drago_rosa'], oggetto: 'spadone_finto' });
  const { errori, avvisi } = controlla({ capitoli: d.capitoli, scene: [...d.scene, s, s] }), tutto = errori.join('\n');
  for (const x of ['c99_nulla', 'drago_rosa', 'volare', 'senza caratteristica', 'difficoltà 40', 'spadone_finto', 'due scene']) assert.ok(tutto.includes(x), x);
  assert.ok(avvisi.some((a) => a.tipo === 'scena irraggiungibile' && a.dove === 'c01_prova'));
});

test('storia e mappa parlano dello stesso posto (canone, 24 dicembre)', () => {
  const VIA = { c09: /valle|tomb[ae]/i, c10: /valle|gola di cenere/i, c11: /palafitt[ae]\b(?!")|locanda|passerell/i, c12: /palafitt[ae]\b|passerell|pescator/i, c17: /pianura|sotto la cenere/i, c18: /pianura/i };
  const LUOGO = { c09_valle: /città annegata.*campanili/s, c10_piazza: /torre maggiore/, c11_palafitte: /miniera di cristallo/, c12_tempio: /binari/, c17_pianura: /celle.*catene/s, c17_notte: /catene/ };
  const NOMI = { c09_cappella: 'Nuvren', c10_piazza: 'Ghel', c11_stigma: 'Tilmar', c12_tempio: 'Dolgrim', c17_pianura: 'Zhurak', c17_accampamento: 'Vorgul' };
  const { scene } = carica(), S = Object.fromEntries(scene.map((s) => [s.id, s]));
  const parole = (x) => (typeof x === 'string' ? (/^c\d\d_\w+$/.test(x) ? [] : [x]) : x && typeof x === 'object' ? Object.values(x).flatMap(parole) : []);
  for (const s of scene) { const re = VIA[s.cap]; if (re) for (const t of parole(s)) assert.doesNotMatch(t, re, s.id); }
  for (const [id, re] of Object.entries(LUOGO)) assert.match(S[id].testo, re, id);
  for (const [id, n] of Object.entries(NOMI)) assert.ok(S[id].testo.includes(n), `${id} nomina ${n}`);
});
