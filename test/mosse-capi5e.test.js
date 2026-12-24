const test = require('node:test');
const assert = require('node:assert/strict');
const CB = require('../js/dnd5e/combat5e.js');
const CR = require('../js/dnd5e/creatura5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const NV = require('../js/dnd5e/nemici-v2.js');
const ST = require('../js/dnd5e/stanza5e.js');
const MC = require('../js/dnd5e/mosse-capi5e.js');
const DEMO = require('../js/scontro5e-demo.js');
const CARTA = require('../js/carta-nemico5e.js');

const COLS = 12, ROWS = 9;
const mappa = (muri = []) => {
  const celle = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  for (const [x, y] of muri) celle[y][x] = 1;
  return { cols: COLS, rows: ROWS, celle, oggetti: [] };
};
const pg = (id, x, y) => Object.assign(CR.daPg(R5.creaPg({ id, nome: id, razza: 'nano', classe: 'guerriero', armi: ['spada_lunga'] }), { x, y }), { hp: 200, hpMax: 200, ispirazioneUsata: true });
// il capo comincia per primo e annuncia
function prova(id, dove, posti, muri) {
  let i = 0;
  const m = Object.assign(CR.daMostro(NV.scheda(id), { x: dove[0], y: dove[1] }, 'm1'), { hp: 500, hpMax: 500 });
  const e = posti.map(([x, y], n) => pg('p' + n, x, y));
  const s = CB.creaScontro({ mappa: mappa(muri), creature: [m, ...e], rng: () => (i++ === 0 ? 0.99 : 0.02) });
  assert.equal(CB.attivo(s), m);
  assert.ok(CB.azione(s, { tipo: 'annuncia' }).ok);
  return { s, m, e, tira: (r = 0.1) => CB.azione(s, { tipo: 'colpo_annunciato' }, { rng: () => r }), presi: () => e.filter((c) => c.hp < 200).map((c) => c.id) };
}
const vai = (c, x, y) => { c.x = x; c.y = y; };
const rossa = (s, c) => ST.pericolo(s).some((q) => q.x === c.x && q.y === c.y);
const barcolla = (m) => m.condizioni.some((x) => x.id === 'sbilanciato');

test('ogni capo ha la sua mossa, detta in una frase che dà anche la risposta; lo stato dello scontro resta JSON', () => {
  const capi = Object.values(NV.NEMICI).filter((n) => n.ruolo === 'capo').map((n) => n.id);
  assert.deepEqual(capi.filter((id) => !MC.di(id)), ['gruvar', 'dovren'], 'questi due hanno la loro in stanza5e.js');
  assert.equal(new Set(Object.values(MC.MOSSE).map((M) => M.testo)).size, 10);
  for (const id of Object.keys(MC.MOSSE)) {
    const M = MC.di(id);
    assert.ok(M.testo.length <= 95, id + ' ' + M.testo.length);
    const { s, m } = prova(id, [6, 4], [[5, 4], [4, 6], [8, 5]]);
    assert.equal(m.annuncio.tipo, 'mossa', id);
    assert.deepEqual(JSON.parse(JSON.stringify(m.annuncio)), m.annuncio);
    assert.ok(ST.avviso(s).length > 20 && ST.avviso(s).length <= 110, id + ': ' + ST.avviso(s));
    assert.equal(CARTA.datiCarta({ id: 'm1', nome: m.nome, hp: 1, hpMax: 1 }, m, NV.scheda(id)).tratto.nome, M.nome);
  }
});

test('se nessuno viene preso il capo barcolla', () => {
  const { s, m, tira, presi } = prova('sarvik', [6, 4], [[2, 2], [2, 3]]);
  assert.deepEqual(ST.pericolo(s), []);
  tira();
  assert.deepEqual(presi(), []);
  assert.ok(barcolla(m));
});

test('Sarvik pota chi resta solo', () => {
  const { s, e, tira, presi } = prova('sarvik', [6, 4], [[2, 2], [2, 3], [9, 6]]);
  assert.ok(rossa(s, e[2]) && !rossa(s, e[0]));
  assert.equal(ST.preso(s, e[2], { x: 3, y: 3 }), false, 'si può sapere prima di muoversi');
  assert.deepEqual([e[2].x, e[2].y], [9, 6], 'chiedere non sposta nessuno');
  tira();
  assert.deepEqual(presi(), ['p2']);
});

test('Mirak trascina chi è lontano; chi gli sta vicino è salvo', () => {
  const { m, e, tira, presi } = prova('mirak', [6, 4], [[4, 4], [11, 8]]);
  tira(0.02);
  assert.deepEqual(presi(), ['p1']);
  assert.ok(Math.max(Math.abs(e[1].x - m.x), Math.abs(e[1].y - m.y)) === 1);
});

test('Kordath: salvi addosso a lui o a quattro caselle', () => {
  const { tira, presi } = prova('kordath', [6, 4], [[5, 4], [4, 4], [3, 4], [2, 4]]);
  tira();
  assert.deepEqual(presi(), ['p1', 'p2']);
});

test('Aurgon: cedono la fila e la colonna di dove c\'era più gente', () => {
  const { s, m, e, tira, presi } = prova('aurgon', [6, 4], [[5, 5], [5, 6], [9, 2]]);
  const { x, y } = m.annuncio;
  assert.ok(ST.pericolo(s).every((q) => q.x === x || q.y === y));
  vai(e[0], x + 1, y + 1); vai(e[1], x + 1, y - 1); vai(e[2], x + 3, y);
  tira();
  assert.deepEqual(presi(), ['p2']);
});

test('Menulor cerca un nome: un compagno più vicino lo fa sbagliare', () => {
  let { s, m, e, tira, presi } = prova('menulor', [6, 4], [[4, 4], [3, 6]]);
  const t = s.creature[m.annuncio.chi], altro = e.find((c) => c !== t);
  vai(t, 5, 4); vai(altro, 9, 7);
  assert.deepEqual(ST.pericolo(s), [{ x: 5, y: 4 }]);
  vai(t, 3, 4); vai(altro, 5, 4);
  assert.deepEqual(ST.pericolo(s), []);
  tira();
  assert.deepEqual(presi(), []);
});

test('Emmerac: salvo chi è accanto a un muro o al bordo', () => {
  const { tira, presi } = prova('emmerac', [6, 4], [[4, 4], [4, 6], [0, 4]], [[3, 7]]);
  tira();
  assert.deepEqual(presi(), ['p0']);
});

test('Ithrenn lega i due più vicini: a quattro caselle la catena si spezza', () => {
  let { s, m, e, tira, presi } = prova('ithrenn', [6, 4], [[4, 4], [4, 5], [9, 7]]);
  assert.deepEqual(m.annuncio.due, ['p0', 'p1']);
  assert.match(ST.avviso(s), /p0 e p1/);
  vai(e[1], 8, 4);
  assert.deepEqual(ST.pericolo(s), []);
  vai(e[1], 7, 4); // tre caselle non bastano
  tira();
  assert.deepEqual(presi(), ['p0', 'p1']);
  ({ s, e } = prova('ithrenn', [6, 4], [[4, 4], [4, 5]]));
  e[0].stato = 'privo_di_sensi';
  assert.deepEqual(ST.pericolo(s), [], 'se uno cade la catena non lega più nessuno');
});

test('Kyrmund: il conto torna solo se gli eroi vicini sono pari e almeno due', () => {
  const { s, e, tira, presi } = prova('kyrmund', [6, 4], [[4, 4], [8, 4], [0, 0]]);
  assert.deepEqual(ST.pericolo(s), []);
  vai(e[1], 11, 8);
  assert.deepEqual(ST.pericolo(s), [{ x: 4, y: 4 }]);
  vai(e[0], 0, 4);
  assert.equal(ST.pericolo(s).length, 3, 'nessuno vicino: pagano tutti');
  tira();
  assert.equal(presi().length, 3);
});

test('Vhaalor fa pagare chi lo ferisce mentre tende la mano, e prima di colpire si viene avvisati', () => {
  const { s, m, e, tira, presi } = prova('vhaalor', [6, 4], [[5, 4], [7, 4]]);
  assert.deepEqual(ST.pericolo(s), []);
  CB.azione(s, { tipo: 'fine' });
  const c = CB.attivo(s), demo = { scontro: s, selezione: null, modo: null, log: [], eventi: [], messaggio: '' };
  assert.match(DEMO.tocca(demo, { x: 6, y: 4 }, { rng: () => 0.9 }).messaggio, /te la farà pagare/);
  DEMO.tocca(demo, { x: 6, y: 4 }, { rng: () => 0.9 });
  assert.ok(m.hp < 500);
  assert.deepEqual(m.annuncio.paga, [c.id]);
  assert.ok(rossa(s, c));
  while (CB.attivo(s) !== m) CB.azione(s, { tipo: 'fine' });
  tira();
  assert.deepEqual(presi(), [c.id]);
});

test('Yhuun: salvo chi è in fila con lui', () => {
  const { tira, presi } = prova('yhuun', [6, 4], [[2, 4], [9, 5], [6, 7], [6, 1]]);
  tira();
  assert.deepEqual(presi(), ['p2', 'p3']);
});

test('da soli, contro chi chiede un compagno, resta il colpo pesante di sempre', () => {
  for (const id of ['sarvik', 'menulor', 'ithrenn', 'kyrmund']) assert.equal(prova(id, [6, 4], [[4, 4]]).m.annuncio.tipo, 'zona', id);
  for (const id of ['mirak', 'kordath', 'aurgon', 'emmerac', 'vhaalor', 'yhuun']) assert.equal(prova(id, [6, 4], [[4, 4]]).m.annuncio.tipo, 'mossa', id);
});

test('l\'oggetto di ogni strato conosce il suo capo: danno doppio e colpo interrotto', () => {
  for (const [tipo, T] of Object.entries(ST.OGGETTI)) {
    let i = 0;
    const m = Object.assign(CR.daMostro(NV.scheda(T.di), { x: 6, y: 4 }, 'm1'), { hp: 500, hpMax: 500, resistenze: [], immunita: [], vulnerabilita: [], annuncio: { tipo: 'zona', nome: 'x', celle: [] } });
    const s = CB.creaScontro({ mappa: { ...mappa([[4, 1], [5, 1]]), oggetti: [{ id: 'og1', tipo, celle: [{ x: 4, y: 1 }, { x: 5, y: 1 }], mira: { x: 6, y: 4 } }] }, creature: [pg('a', 4, 2), m], rng: () => (i++ === 0 ? 0.99 : 0.02) });
    assert.ok(CB.azione(s, { tipo: 'oggetto', id: 'og1' }, { rng: () => 0.99 }).ok, tipo);
    assert.equal(500 - m.hp, T.dadi[0] * T.dadi[1] * 2, tipo);
    assert.equal(m.annuncio, null);
  }
});
