const test = require('node:test');
const assert = require('node:assert');
const L = require('../js/lobby-v4.js');

test('stato: Pronto/Pronta dopo il gettone, In attesa prima, Al tavolo fuori dalla città', () => {
  assert.equal(L.statoGiocatore({ id: 'a', genere: 'm' }, { a: true }, 'citta'), 'Pronto');
  assert.equal(L.statoGiocatore({ id: 'b', genere: 'f' }, { b: true }, 'citta'), 'Pronta');
  assert.equal(L.statoGiocatore({ id: 'c' }, {}, 'citta'), 'In attesa');
  assert.equal(L.statoGiocatore({ id: 'a' }, { a: true }, 'scena'), 'Al tavolo');
});

test('posti liberi: almeno uno finché il tavolo non è pieno', () => {
  assert.equal(L.postiLiberi(0), 4);
  assert.equal(L.postiLiberi(4), 1);
  assert.equal(L.postiLiberi(5), 1);
  assert.equal(L.postiLiberi(L.POSTI_MAX), 0);
});

test('vista: codice spaziato, righe, posto libero e pulsante', () => {
  const h = L.vista({ codice: 'AR7K2', righe: [{ nome: 'Borin', stato: 'Pronto', pronto: true }], bottone: { attr: 'data-u="x"', testo: 'Comincia la discesa' } });
  for (const k of ['A R 7 K 2', 'Borin', 'Pronto', 'Posto libero', 'Comincia la discesa', 'data-u="copialink"']) assert.ok(h.includes(k), k);
});

test('vista: senza codice dice che la partita è su questo telefono e scappa i nomi', () => {
  const h = L.vista({ codice: '', righe: [{ nome: '<b>x', stato: 'In attesa' }] });
  assert.ok(h.includes('Partita su questo telefono'));
  assert.ok(!h.includes('<b>x'));
});

test('vista: scena con argano in pezzi, «Copia codice» e conto dei posti', () => {
  const h = L.vista({ codice: 'AR7K2', righe: [{ nome: 'Borin', stato: 'Pronto' }, { nome: 'Maren', stato: 'In attesa' }] });
  for (const k of ['art/lobby/fondo.webp', 'mz-telaio', 'mz-corde', 'mz-tam', 'mz-giri', 'Copia codice', `2 / ${L.POSTI_MAX} giocatori`]) assert.ok(h.includes(k), k);
});

test('riga: i nomi lunghi (8+ lettere) sono marcati per stringere il carattere a 8 al tavolo', () => {
  const h = L.vista({ codice: '', righe: [{ nome: 'Gualtiero', stato: 'In attesa' }, { nome: 'Tamsin', stato: 'In attesa' }] });
  assert.match(h, /<b class="lungo">Gualtiero<\/b>/);
  assert.match(h, /<b>Tamsin<\/b>/);
});
