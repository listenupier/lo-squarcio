const test = require('node:test'), assert = require('node:assert');
const I = require('../js/impostazioni.js');
const suoni = { accesi: true, volumi: { effetti: 100, ambiente: 50, musica: 0 }, scossa: false, tavolo: null };
const base = { suoni, account: { entrato: false }, master: { attivo: false, html: '' }, gioco: { come: '' } };
const partita = { nome: '<b>Noi</b>', cap: 3, capitoli: 24, codice: 'K7QX', ospito: true, eroi: [{ id: 'a', nome: 'Borin', mio: true, tiene: true }, { id: 'b', nome: 'Lyra', passa: true }, { id: 'c', nome: 'Pip', via: true }] };
const turni = (ospito) => ({ ospito, regole: [{ k: 'tempoTurno', titolo: 'Tempo', voci: [{ v: 0, n: 'Senza tempo' }, { v: 60, n: '60 secondi' }], ora: 0 }] });

test('nella schermata iniziale niente voci di partita; dentro la partita vengono per prime', () => {
  assert.deepEqual(I.voci(base), ['suoni', 'account', 'master', 'gioco']);
  assert.deepEqual(I.voci({ ...base, partita, turni: turni(true) }).slice(0, 2), ['partita', 'turni']);
  assert.deepEqual(I.voci({ ...base, account: null }), ['suoni', 'master', 'gioco']);
  assert.match(I.vista(base, 'partita'), /data-imp="suoni"[^>]*aria-current/); // usciti dalla partita: si va alla prima voce che c'è
});
test('partita: codice, chi c\'è, passaggio solo a chi è collegato, uscita spiegata, testi protetti', () => {
  const h = I.vista({ ...base, partita }, 'partita');
  assert.match(h, /K7QX/); assert.match(h, /&lt;b&gt;Noi/); assert.doesNotMatch(h, /<b>Noi/);
  assert.match(h, /passa_tavolo:b/); assert.doesNotMatch(h, /passa_tavolo:[ac]/);
  assert.match(h, /Pip<\/b><small>non è collegato/); assert.match(h, /data-u="esci"/); assert.match(h, /Resta salvata/);
});
test('turni: chi ospita sceglie, gli altri leggono; il valore 0 risulta scelto', () => {
  const h = I.vista({ ...base, partita, turni: turni(true) }, 'turni');
  assert.match(h, /aria-pressed="true" data-a="\{&quot;type&quot;:&quot;regola&quot;,&quot;k&quot;:&quot;tempoTurno&quot;,&quot;v&quot;:0\}"/);
  assert.doesNotMatch(h, /disabled/); assert.match(I.vista({ ...base, partita, turni: turni(false) }, 'turni'), /<fieldset disabled>/);
});
test('si torna al tavolo da soli solo subito dopo un ricarico', () => {
  const ora = 1e9;
  assert.equal(I.ricaricoFresco(ora - 3000, ora), true);
  assert.equal(I.ricaricoFresco(ora - 61000, ora), false);
  for (const t of [0, NaN, ora + 5000]) assert.equal(I.ricaricoFresco(t, ora), false);
});
test('la versione si legge come data; senza versione non si scrive niente', () => {
  assert.match(I.versione('20261229113000'), /29 dicembre.*\d\d:30/); assert.equal(I.versione(undefined), '');
});
