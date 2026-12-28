const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../js/scena4.js');

test('lo stile v4 vale solo con ?ui=aaa e solo sugli strati in prova', () => {
  assert.equal(S.scelta('?ui=aaa', 'classica', 0), null);
  assert.equal(S.scelta('', undefined, 0), null);
  assert.ok(S.scelta('', 'aaa', 9));
  for (let s = 0; s < 12; s++) assert.equal(Boolean(S.scelta('?strati=pronti', 'aaa', s)), S.STRATI.includes(s)); // si riempie da solo man mano che arrivano i disegni
  assert.ok(S.scelta('?strati=pronti', 'aaa', 1));
  assert.equal(S.scelta('', 'classica', 9), null);
  assert.deepEqual(S.scelta('', 'aaa', 0), { seTutti: true, figure: 'auto', eroe3d: false, corpo3d: true, mostri3d: true, otto: false });
  for (const q of ['?eroe=dipinto', '?figure=dipinte']) assert.equal(S.scelta(q, 'aaa', 0).corpo3d || S.scelta(q, 'aaa', 0).mostri3d, false); // come si spegne
  assert.equal(S.scelta('', 'aaa', 10).corpo3d, true); assert.equal(S.scelta('', 'aaa', 11).corpo3d, false);
  const N = require('../js/dnd5e/nemici-v2.js'), M = require('../js/mostri3d.js'); for (const s of S.VERI) for (const e of N.ELENCO.filter((e) => e[0] === s)) assert.ok(M.MOSTRI[N.slug(e[1])], e[1] + ' non ha il modello');
  assert.equal(S.scelta('?eroe=vero', 'aaa', 0).corpo3d, true);
  assert.equal(S.scelta('?eroe=8lati', 'aaa', 0).otto, true);
  assert.equal(S.scelta('?figure=modelli&eroe=8lati', 'aaa', 0).otto, false);
  assert.equal(S.scelta('?eroe=3d', 'aaa', 0).eroe3d, true);
  assert.equal(S.scelta('?figure=dipinte', 'aaa', 0).eroe3d, false);
  assert.equal(S.scelta('?figure=dipinte', 'aaa', 0).figure, 'dipinte');
  assert.equal(S.scelta('?figure=boh', 'aaa', 0).figure, 'auto');
});

test('8 lati: solo chi è stato fotografato, e il lato giusto da ogni parte del tavolo', () => {
  const b = S.conOtto(S.DIPINTE.borin);
  assert.ok(b.otto);
  assert.equal(S.conOtto(S.DIPINTE.maren), S.DIPINTE.maren);
  assert.equal(S.conOtto(null), null);
  for (const n of Object.keys(S.OTTO)) assert.ok(fs.existsSync(path.join(__dirname, '../art/scontro', n + '-otto.webp')), n);
  const G = Math.PI / 4;
  assert.deepEqual([0, 1, 2, 4, 6, 7].map((k) => S.latoOtto(k * G, 0)), [0, 1, 2, 4, 6, 7]);
  assert.equal(S.latoOtto(-G, 0), 7);
  assert.equal(S.latoOtto(-Math.PI, 0), 4);
  assert.equal(S.latoOtto(-Math.PI / 2, -Math.PI / 2), 0); // telefono in verticale: il campo si guarda dal lato corto
  const q = S.angoli(b, 1, false), y = q.figura.map((p) => p[1]);
  assert.equal(q.specchiata, false);
  assert.ok(Math.min(...y) < 0 && Math.min(...y) > -0.25);
  assert.ok(Math.abs(q.figura[0][0] + q.figura[1][0]) < 1e-9); // l'asse sta nel mezzo: girandosi non scivola
});

test('figure dipinte: ognuno per conto suo, eroi e nemici', () => {
  assert.equal(S.dipinta({ razza: 'nano', classe: 'guerriero' }).file, 'borin');
  assert.equal(S.dipinta({ razza: 'ignota', classe: 'monaco' }), null);
  assert.ok(S.dipinta({ razza: 'ignota', classe: 'monaco' }, true)); // ?figure=dipinte: in prestito
  assert.equal(S.dipinta({ nemico: 'sodd', strato: 0 }).file, 'sodd');
  assert.equal(S.dipinta({ nemico: 'mai_disegnato', strato: 0 }), null);
});

test('razza o classe nuova: la figura montata dall\'importatore basta, senza toccare il codice', () => {
  const f = (file) => ({ file, alto: 1, guarda: 1, fronte: { lati: 0.5, piede: 0.5 }, retro: { lati: 0.5, piede: 0.5 } });
  const nuove = ['generici/provarazza-donna-corazzato', 'generici/umano-uomo-provaclasse'];
  for (const n of nuove) S.DIPINTE[n] = f(n);
  try {
  assert.equal(S.dipinta({ razza: 'provarazza', classe: 'paladino', genere: 'f' }).file, nuove[0]);
  assert.equal(S.dipinta({ razza: 'provarazza', classe: 'paladino', genere: 'm' }), null);
  assert.equal(S.dipinta({ razza: 'umano', classe: 'provaclasse', genere: 'm' }).file, nuove[1]);
  assert.equal(S.dipinta({ razza: 'umano', classe: 'mago', genere: 'm' }).file, 'generici/umano-uomo-incantatore');
  } finally { for (const n of nuove) delete S.DIPINTE[n]; }
});

test('eroi generici: ogni razza, genere e classe del gioco ha la sua figura, fronte e retro', () => {
  const D = require('../js/dnd5e/data5e.js'), visti = new Set();
  for (const razza of Object.keys(D.RAZZE)) for (const classe of Object.keys(D.CLASSI)) for (const genere of ['m', 'f']) {
    const d = S.dipinta({ razza, classe, genere });
    assert.ok(d && d.alto > 0.8 && d.alto < 1.4, `${razza} ${classe} ${genere}`);
    visti.add(d.file);
    for (const l of ['fronte', 'retro']) {
      assert.ok(d[l].lati > 0.3 && d[l].piede > 0.3 && d[l].piede < 0.7, d.file);
      assert.ok(fs.existsSync(path.join(__dirname, '../art/scontro', d.file + '-' + l + '.webp')), d.file + ' ' + l);
    }
  }
  assert.ok(visti.size >= 54);
  assert.equal(S.dipinta({ alleato: 'nessuno' }), null);
  assert.equal(S.dipinta({ razza: 'nano', classe: 'guerriero', genere: 'm' }).file, 'borin');
  assert.equal(S.dipinta({ razza: 'nano', classe: 'guerriero', genere: 'f' }).file, 'generici/nano-donna-corazzato');
});

test('ogni figura dipinta ha il suo file, e il prestito copre tutte le classi', () => {
  for (const d of Object.values(S.DIPINTE)) for (const l of ['fronte', 'retro']) assert.ok(fs.existsSync(path.join(__dirname, '../art/scontro', d.file + '-' + l + '.webp')), d.file + ' ' + l);
  assert.equal(Object.keys(S.PRESTITO).length, 13);
});

test('la sagoma poggia sulla casella e l\'ombra cade in basso a sinistra da ogni lato', () => {
  for (const d of Object.values(S.DIPINTE)) for (const v of [1, -1]) for (const spalle of [false, true]) {
    const q = S.angoli(d, v, spalle);
    assert.ok(Math.min(...q.figura.map((p) => p[1])) <= 0 && Math.min(...q.figura.map((p) => p[1])) > -0.2);
    const larga = q.figura[1][0] - q.figura[0][0];
    assert.ok(Math.abs(larga - d.alto * d[spalle ? 'retro' : 'fronte'].lati) < 1e-9);
    assert.ok(q.ombra[0][0] < q.figura[0][0] && q.ombra[0][2] > 0);
  }
});

test('telefono in verticale: si guarda dal lato corto, e il campo entra tutto', () => {
  assert.equal(S.giro(1200, 700, 10, 8), 0);
  assert.notEqual(S.giro(370, 420, 10, 8), 0);
  const z = S.zoomAdatto(370 / 420, 11, 10, 8, S.giro(370, 420, 10, 8));
  assert.ok((11 / z) * (370 / 420) >= 8 && 11 / z >= 10 * S.SIN);
  const a = S.assi(S.giro(370, 420, 10, 8));
  assert.ok(Math.abs(a.dx * a.vx + a.dz * a.vz) < 1e-9);
});

test('figure in fila: si scostano a lati alterni, chi è solo resta al centro', () => {
  const posti = [{ id: 'a', x: 0, y: 4 }, { id: 'b', x: 0, y: 5 }, { id: 'c', x: 0, y: 6 }, { id: 'd', x: 3, y: 6 }];
  const pc = S.sfalsa(posti, 0);
  assert.equal(pc.a, -pc.b);
  assert.equal(pc.a, pc.c);
  assert.ok(Math.abs(pc.a) > 0.1 && Math.abs(pc.a) < 0.3);
  assert.equal(pc.d, 0);
  assert.equal(S.sfalsa(posti, -Math.PI / 2).a, 0); // sul telefono la stessa fila sta affiancata
});

test('chi si muove si volta: di spalle solo se va soprattutto lontano da chi guarda', () => {
  assert.deepEqual(S.orienta(3, 0, 0), { verso: 1, spalle: false });
  assert.deepEqual(S.orienta(-1, -3, 0), { verso: -1, spalle: true });
  assert.deepEqual(S.orienta(2, -2, 0), { verso: 1, spalle: false });
  assert.deepEqual(S.orienta(0, 2, 0), { verso: 0, spalle: false });
  assert.deepEqual(S.orienta(3, 1, -Math.PI / 2), { verso: 1, spalle: true }); // visto dal lato corto, lontano è verso est
});

test('telefono in orizzontale: caselle da circa 50 pixel, e i comandi appoggiati sulla mappa non coprono il campo', () => {
  const z = S.zoomAdatto(530 / 345, 11, 10, 8, 0);
  const casella = (345 * z) / 11;
  assert.ok(casella > 47 && casella < 54, casella);
  const m = { sopra: 0.12, sotto: 0.1, sinistra: 0, destra: 0 };
  const zm = S.zoomAdatto(530 / 345, 11, 10, 8, 0, m);
  assert.ok(zm < z && (8 * S.SIN * 345 * zm) / 11 < 345 * (1 - m.sopra - m.sotto));
});

test('arredi v4: ogni pezzo sta nelle sue caselle e il tabellone resta leggero', async () => {
  const A = require('../js/arredi3d.js');
  await A.pronto3d();
  delete globalThis.SQ_ARREDI_DATI;
  require('../art/arredi/strato_01v4.js');
  const modelli = A.sciogli(globalThis.SQ_ARREDI_DATI['0v4']);
  delete globalThis.SQ_ARREDI_DATI;
  for (const uso of ['blocco', 'blocco2', 'luce', 'minuto', 'fondo', 'bordo']) assert.ok(modelli.some((m) => m.uso === uso), uso);
  for (const m of modelli) {
    assert.ok(m.i / 3 < 3500, m.n);
    if (m.uso !== 'blocco' && m.uso !== 'blocco2') continue;
    for (let i = 0; i < m.v; i++) {
      assert.ok(Math.abs(m.pos[i * 3]) <= (m.uso === 'blocco2' ? 1 : 0.5) * 2000 && Math.abs(m.pos[i * 3 + 2]) <= 0.5 * 2000, m.n);
    }
  }
});

test('ogni strato acceso ha le sue pietre, il fondale e gli arredi', () => {
  assert.equal(S.nomeStrato(1), 'strato-02');
  for (const s of S.STRATI) {
    assert.ok(S.SCENE[s].lastre > 1);
    for (const n of [...S.pietre(s), S.nomeStrato(s) + '-fondale']) assert.ok(fs.existsSync(path.join(__dirname, '../art/scontro', n + '.webp')), n);
    assert.ok(fs.existsSync(path.join(__dirname, '../art/arredi', S.nomeStrato(s).replace('-', '_') + 'v4.js')));
  }
});

test('strati non ancora disegnati: pietra di uno già fatto e il loro sfondo provvisorio, tutti sul disco', () => {
  for (let s = 0; s < 12; s++) {
    assert.ok(S.scena(s).lastre > 1);
    assert.equal(Boolean(S.scena(s).prestito), !S.STRATI.includes(s));
    for (const n of [...S.pietre(s), S.nomeFondale(s)]) assert.ok(fs.existsSync(path.join(__dirname, '../art/scontro', n + '.webp')), n);
  }
});

test('ogni eroe che si può creare ha un volto dipinto', () => {
  const D5 = require('../js/dnd5e/data5e.js'), eroi = new Set(['borin', 'maren', 'pip', 'lyra', 'vesper']);
  for (const razza of Object.keys(D5.RAZZE)) for (const classe of Object.keys(D5.CLASSI)) for (const genere of ['m', 'f']) {
    const f = S.dipinta({ razza, classe, genere }).file;
    const volto = f.startsWith('generici/') ? `volti/${f.slice(9)}.webp` : eroi.has(f) ? `home/${f}.webp` : '';
    assert.ok(volto && fs.existsSync(path.join(__dirname, '../art', volto)), `${razza} ${classe} ${genere}: ${f}`);
  }
});
