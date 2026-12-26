// Più partite sullo stesso telefono, e riprenderne una dopo settimane.
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../js/partite.js');

const memoria = (spazio = Infinity) => {
  const m = new Map();
  return { m, get: (k, f = null) => (m.has(k) ? JSON.parse(m.get(k)) : f), set(k, v) { const t = JSON.stringify(v); if (t.length > spazio) return false; m.set(k, t); return true; }, del: (k) => m.delete(k) };
};
const stato = (nome, altro = {}) => ({ v: 3, nome, membri: ['a', 'b'], pgs: { a: { id: 'a', nome: 'Borin', owner: 'd1' }, b: { id: 'b', nome: 'Lyra', owner: 'd2' } }, c: { cap: 2, fase: 'scena', scena: 's1', seme: 7 }, ...altro });

test('una partita nuova non cancella quella di prima, e ognuna tiene il suo codice', () => {
  const A = P.crea(memoria()), uno = stato('Giovedì'), due = stato('Colleghi');
  assert.ok(A.salva(uno, { code: 'AAAA', ruolo: 'ospita', ora: 1000 }));
  assert.ok(A.salva(due, { code: 'BBBB', ruolo: 'ospite', ora: 2000 }));
  assert.notEqual(uno.idPartita, due.idPartita);
  assert.deepEqual(A.elenco('d1').map((x) => [x.nome, x.code, x.ruolo, x.cap]), [['Colleghi', 'BBBB', 'ospite', 2], ['Giovedì', 'AAAA', 'ospita', 2]]);
  assert.equal(A.apri(uno.idPartita).S.nome, 'Giovedì');
  assert.equal(A.apri(uno.idPartita).code, 'AAAA');
});

test('l\'elenco dice con quale eroe si gioca e chi sono i compagni', () => {
  const A = P.crea(memoria()); A.salva(stato('Giovedì'), { code: 'AAAA', ruolo: 'ospite' });
  const x = A.elenco('d2')[0];
  assert.equal(x.mio, 'Lyra'); assert.deepEqual(x.compagni, ['Borin']);
  assert.equal(A.elenco('sconosciuto')[0].mio, null);
});

test('salvare di nuovo aggiorna la stessa partita; le finite vanno in fondo; togli la cancella', () => {
  const A = P.crea(memoria()), s = stato('Giovedì'), f = stato('Vecchia');
  A.salva(s, { code: 'AAAA', ruolo: 'ospita', ora: 1 }); s.c.cap = 5; A.salva(s, { code: 'AAAA', ruolo: 'ospita', ora: 2 });
  f.c.fase = 'epilogo'; A.salva(f, { code: 'CCCC', ruolo: 'ospita', ora: 9 });
  assert.deepEqual(A.elenco().map((x) => [x.nome, x.cap, x.finita]), [['Giovedì', 5, false], ['Vecchia', 2, true]]);
  A.togli(f.idPartita);
  assert.equal(A.elenco().length, 1); assert.equal(A.apri(f.idPartita), null);
});

test('chi è solo ospite di un tavolo con la versione vecchia (senza id) non inventa un id suo', () => {
  const A = P.crea(memoria()), s = stato('Giovedì');
  assert.equal(A.salva(s, { code: 'AAAA', ruolo: 'ospite' }), true);
  assert.equal(s.idPartita, undefined);
  s.c.cap = 3; A.salva(s, { code: 'AAAA', ruolo: 'ospite' });
  assert.equal(A.elenco().length, 1); assert.equal(A.elenco()[0].cap, 3);
  // poi chi ospita si aggiorna e l'id arriva: resta una partita sola
  s.idPartita = 'q'.repeat(20); A.salva(s, { code: 'AAAA', ruolo: 'ospite' });
  assert.deepEqual(A.elenco().map((x) => x.id), ['q'.repeat(20)]);
});

test('la partita salvata prima dell\'archivio entra nell\'elenco col suo codice', () => {
  const L = memoria(); L.set('sq_lobby', stato('Di prima')); L.set('sq_hostcode', 'K7QX');
  const A = P.crea(L); A.raccogli(5); A.raccogli(6);
  assert.deepEqual(A.elenco().map((x) => [x.nome, x.code, x.ruolo]), [['Di prima', 'K7QX', 'ospita']]);
  assert.equal(L.get('sq_lobby').idPartita, A.elenco()[0].id);
});

test('memoria piena: lo dice e lascia intatta la copia di prima', () => {
  const L = memoria(900), A = P.crea(L), s = stato('Giovedì');
  assert.equal(A.salva(s, { code: 'AAAA', ruolo: 'ospita' }), true);
  s.log = ['x'.repeat(2000)]; s.c.cap = 9;
  assert.equal(A.salva(s, { code: 'AAAA', ruolo: 'ospita' }), false);
  assert.equal(A.apri(s.idPartita).S.c.cap, 2); assert.equal(A.elenco()[0].cap, 2);
});

test('id: lungo, casuale, solo lettere e cifre', () => {
  const ids = new Set(Array.from({ length: 200 }, P.nuovoId));
  assert.equal(ids.size, 200); for (const i of ids) assert.match(i, /^[a-z0-9]{20}$/);
});

test('dopo due settimane il voto lasciato a metà non scade appena si riapre', () => {
  const C = { SCENE: { s1: {} }, CAP: [{}, {}, {}] }, s = stato('Giovedì'), ora = 14 * 864e5;
  s.c.votoT = 5; s.c.turnoT = 5; s.c.voti = { a: 0 };
  P.risveglia(s, C, ora);
  assert.equal(s.c.votoT, ora); assert.equal(s.c.turnoT, ora); assert.deepEqual(s.c.voti, { a: 0 });
});

test('scena tolta da un aggiornamento: si riparte dalla sosta del capitolo, con gli eroi intatti', () => {
  const C = { SCENE: { altra: {} }, CAP: [{}, {}, {}] }, s = stato('Giovedì'); s.c.voti = { a: 1 };
  assert.equal(P.risveglia(s, C, 1), 'scena');
  assert.equal(s.c.fase, 'citta'); assert.equal(s.c.scena, null); assert.equal(s.c.cap, 2); assert.deepEqual(s.c.voti, {}); assert.equal(s.fase, 'citta');
  assert.equal(P.risveglia(stato('Buona'), { SCENE: { s1: {} }, CAP: [{}, {}, {}] }, 1), null);
});
