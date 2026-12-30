const test = require('node:test');
const assert = require('node:assert');
const V4 = require('../js/scontro-v4.js');

test('ordine di turno parte da chi agisce e salta i caduti', () => {
  const sc = { idx: 1, ordine: ['a', 'b', 'c', 'd'], creature: {
    a: { id: 'a', nome: 'Borin', lato: 'pg', stato: 'attivo' }, b: { id: 'b', nome: 'Harkul', lato: 'mostri', stato: 'attivo' },
    c: { id: 'c', nome: 'Sodd', lato: 'mostri', stato: 'morto' }, d: { id: 'd', nome: 'Lyra', lato: 'pg', stato: 'attivo' } } };
  assert.deepEqual(V4.ordine(sc), ['Harkul', 'Lyra', 'Borin']);
});

test('ultimo tiro: numero ed esito leggibili', () => {
  assert.equal(V4.ultimoTiro({ eventi: [{ tipo: 'colpo', tiro: { tot: 17 }, inflitti: 4, colpito: true }] }), '17 · −4 Sangue');
  assert.equal(V4.ultimoTiro({ eventi: [{ tipo: 'mancato', tiro: 9 }] }), '9 · mancato');
  assert.equal(V4.ultimoTiro({ eventi: [] }), '');
});

test('il nemico mostrato è quello scelto, poi quello a portata', () => {
  const v = { pedine: [{ id: 'm1', tipo: 'mostro', nome: 'Harkul', x: 1, y: 1, hp: 9, hpMax: 13 }, { id: 'm2', tipo: 'mostro', nome: 'Sodd', x: 4, y: 4, hp: 2, hpMax: 12 }],
    selezione: null, celleAttacco: [{ x: 1, y: 1 }] };
  const sc = { creature: { m1: { ca: 12 }, m2: { ca: 11 } } };
  assert.equal(V4.nemicoInVista(v, sc).nome, 'Harkul');
  assert.equal(V4.nemicoInVista(v, sc).ca, 12);
  assert.equal(V4.nemicoInVista({ ...v, celleAttacco: [] }, sc).nome, 'Sodd');
});

test('la vista ha mappa, gruppo e Fine turno nel turno del giocatore', () => {
  const v = { round: 1, tuoTurno: true, risorse: { movimento: 6, azione: true }, pedine: [], celleAttacco: [], log: ['a'], eventi: [] };
  const h = V4.vista(v, { titolo: 'Tocca a Borin', div: { prioritarie: [], manovre: [] }, pan: null, sc: null });
  for (const k of ['id="board3d-s5e"', 'id="fascia5e-slot"', 'data-u="s5e:fine"', 'Passi 6', 'board3d-wrap']) assert.ok(h.includes(k), k);
});

test('finché rotola l\'ultimo dado non si legge già se si è vinto o perso', () => {
  const v = { round: 2, tuoTurno: false, esito: 'vittoria', risorse: {}, pedine: [], celleAttacco: [], log: [], eventi: [] };
  const ctx = { div: { prioritarie: [], manovre: [] }, pan: null, sc: null };
  assert.doesNotMatch(V4.vista(v, { ...ctx, titolo: 'Ultimo colpo', ultimo: true }), /Scontro vinto/);
  assert.match(V4.vista(v, { ...ctx, titolo: 'Vittoria' }), /Scontro vinto/);
});

test('scontro v4: comandi con spiegazione, poteri in vista con icona e usi', () => {
  const SV = require('../js/scontro-v4.js');
  const v = { tuoTurno: true, round: 1, risorse: { azione: true, movimento: 6 }, celleAttacco: [{ x: 1, y: 1 }], pedine: [], log: [] };
  const div = { prioritarie: [{ k: 'pot:recupera_fiato', n: 'Recupera fiato', resto: 1, ok: true, d: '1d10 + livello' }], manovre: [] };
  const h = SV.vista(v, { titolo: 'Tocca a Borin', div, pan: null, sc: null, zaino: '<p>z</p>' });
  assert.match(h, /colpisci chi è accanto/);
  assert.match(h, /art\/icone\/poteri\/recupera-fiato\.svg/);
  assert.match(h, /1 rimasto/);
  assert.match(h, /s5e_pannello:zaino/);
});

test('scontro v4: turno di un alleato mostra cosa fa e la sua scheda', () => {
  const SV = require('../js/scontro-v4.js');
  const v = { tuoTurno: false, turnoDiPg: true, turnoDi: 'Maren', round: 2, risorse: {}, pedine: [], log: ['Borin colpisce.', 'Maren lancia Benedizione.'] };
  assert.strictEqual(SV.cheFa(v), 'Maren lancia Benedizione.');
  const h = SV.vista(v, { titolo: 'Attendi', div: { prioritarie: [], manovre: [] }, pan: 'alleato', sc: null, alleato: '<div class="sk4c">x</div>' });
  assert.match(h, /Scheda <small>di Maren/);
  assert.match(h, /sv4-foglio/);
  assert.match(h, /Maren lancia Benedizione/);
});

test('scontro v4: icona di potere sconosciuto ripiega su quella generica', () => {
  const SV = require('../js/scontro-v4.js');
  assert.match(SV.iconaPotere('pot:mai_visto'), /art\/comandi\/poteri\.svg/);
  assert.match(SV.iconaPotere('pot:ira'), /art\/icone\/poteri\/ira\.svg/);
});

const cr = (id, lato, stato = 'attivo', alleato = false) => ({ id, nome: id, lato, stato, alleato });
const scena = (idx, insieme) => ({ idx, insieme, ordine: ['a', 'm', 'k', 'g', 'b', 'd'], creature: { a: cr('a', 'pg'), m: cr('m', 'mostri'), k: cr('k', 'pg', 'privo_di_sensi'), g: cr('g', 'pg', 'attivo', true), b: cr('b', 'pg'), d: cr('d', 'pg') } });

test('prossimi eroi: salta nemici, caduti e alleati mossi dal gioco', () => {
  assert.deepEqual(V4.prossimiEroi(scena(0)), ['b']);
  assert.deepEqual(V4.prossimiEroi(scena(5)), ['a']);
  assert.deepEqual(V4.prossimiEroi({ ...scena(0), finito: true }), []);
});

test('eroi insieme: il prossimo turno è di tutto il gruppo, e nell\'ordine occupano un posto solo', () => {
  assert.deepEqual(V4.prossimiEroi(scena(0, true)), ['b', 'd']);
  assert.deepEqual(V4.prossimiEroi(scena(4, true)), ['a'], 'chi agisce già ora non è «il prossimo»');
  assert.deepEqual(V4.ordine(scena(4, true)), ['b + d', 'a', 'm', 'k', 'g']);
  assert.equal(V4.titolo({ tuoTurno: true, turnoDi: 'b', insieme: ['b', 'd'] }), 'Tocca a b, con d');
  assert.equal(V4.titolo({ tuoTurno: false, turnoDi: 'b', insieme: ['b', 'd', 'a'] }), 'Attendi: b, d e a');
  assert.equal(V4.titolo({ tuoTurno: true, turnoDi: 'b', insieme: [] }), 'Tocca a b');
});

test('l\'obiettivo diverso dal solito si legge sotto il titolo, finché lo scontro è aperto', () => {
  const v = { round: 1, tuoTurno: true, risorse: { movimento: 6, azione: true }, pedine: [], celleAttacco: [], log: [], eventi: [], obiettivo: 'Raggiungete il cancello: 0 di 3 a fine giro' };
  const ctx = { titolo: 'Tocca a Borin', div: { prioritarie: [], manovre: [] }, pan: null, sc: null };
  assert.match(V4.vista(v, ctx), /class="sv4-ob"[^>]*>Raggiungete il cancello: 0 di 3 a fine giro</);
  assert.doesNotMatch(V4.vista({ ...v, obiettivo: 'Abbatteteli tutti' }, ctx), /sv4-ob/);
  assert.doesNotMatch(V4.vista({ ...v, esito: 'vittoria', tuoTurno: false }, ctx), /sv4-ob/);
});

test('passi: quanti ne restano su quanti, e che cosa si può ancora fare', () => {
  const v = (r, extra) => ({ round: 1, tuoTurno: true, risorse: r, pedine: [], celleAttacco: [], log: [], eventi: [], ...extra });
  const h = V4.vista(v({ movimento: 4, movimentoTot: 6, azione: true }), { titolo: 'x', div: { prioritarie: [], manovre: [] } });
  assert.match(h, /Passi 4 di 6/);
  assert.equal((h.match(/<i class="on">/g) || []).length, 4);
  assert.match(h, /nessuno a portata/);
  assert.match(V4.guida(v({ movimento: 6, movimentoTot: 6, azione: true })), /^Puoi fare 6 passi/);
  assert.equal(V4.guida(v({ movimento: 2, movimentoTot: 6, azione: true })), "Ti restano 2 passi e l'azione.");
  assert.equal(V4.guida(v({ movimento: 0, movimentoTot: 6, azione: true })), "Passi finiti: ti resta l'azione.");
  assert.match(V4.guida(v({ movimento: 0, movimentoTot: 6, azione: false })), /Fine turno/);
  assert.equal(V4.guida(v({ movimento: 0, movimentoTot: 6 }, { tuoTurno: false })), '');
});

test('mentre tira un nemico non si leggono passi e azione propri; l\'ultimo tiro dice chi ha perso Vita', () => {
  const v = { round: 1, tuoTurno: true, risorse: { movimento: 6, movimentoTot: 6, azione: true }, pedine: [], celleAttacco: [], log: [], eventi: [{ tipo: 'colpo', a: 'p', tiro: { tot: 15 }, inflitti: 3, colpito: true }] };
  const sc = { creature: { p: { nome: 'Borin' } } };
  assert.ok(!V4.vista(v, { titolo: 'Harkul attacca Borin', dadoNemico: true, div: { prioritarie: [], manovre: [] } }).includes('Passi'));
  assert.equal(V4.ultimoTiro(v, sc), '15 · Borin −3 Sangue');
});

test('mappa a schermo intero: «Solo la mappa» toglie i comandi e si può tornare indietro', () => {
  const v = { round: 1, tuoTurno: true, risorse: { movimento: 6, azione: true }, pedine: [], celleAttacco: [], log: [], eventi: [] };
  const ctx = { titolo: 'Tocca a Borin', div: { prioritarie: [], manovre: [] }, sc: null };
  assert.match(V4.vista(v, { ...ctx, pan: null }), /s5e_pannello:mappa" aria-pressed="false".*Solo la mappa/);
  const h = V4.vista(v, { ...ctx, pan: 'mappa' });
  assert.match(h, /sv4-con-mappa/);
  assert.match(h, /Mostra i comandi/);
  assert.match(h, /data-u="s5e:fine"/); // il turno si chiude anche così
  assert.doesNotMatch(V4.vista({ ...v, esito: 'vittoria' }, { ...ctx, pan: null }), /s5e_pannello:mappa/);
});

test('«Schermo intero» sta nel menu solo dove il telefono o il PC lo permette', () => {
  const v = { round: 1, tuoTurno: true, risorse: {}, pedine: [], celleAttacco: [], log: [], eventi: [] };
  const ctx = { titolo: 'x', div: { prioritarie: [], manovre: [] }, sc: null, pan: 'menu' };
  assert.match(V4.vista(v, { ...ctx, intero: false }), /s5e_intero">Schermo intero/);
  assert.match(V4.vista(v, { ...ctx, intero: true }), /Esci dallo schermo intero/);
  assert.doesNotMatch(V4.vista(v, { ...ctx, intero: null }), /s5e_intero/);
});
