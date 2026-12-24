const test = require('node:test');
const assert = require('node:assert/strict');
const CB = require('../js/dnd5e/combat5e.js');
const CR = require('../js/dnd5e/creatura5e.js');
const R5 = require('../js/dnd5e/rules5e.js');
const G = require('../js/dnd5e/griglia5e.js');
const NV = require('../js/dnd5e/nemici-v2.js');
const IA = require('../js/dnd5e/ia-mostri5e.js');
const ST = require('../js/dnd5e/stanza5e.js');
const DEMO = require('../js/scontro5e-demo.js');
const MAP = require('../js/mapgen.js');
const A3 = require('../js/arredi3d.js');

// argano in 4,1 e 5,1; il carico cade attorno a 6,4
const mappa = (tipo) => {
  const celle = Array.from({ length: 8 }, () => Array(12).fill(0));
  celle[1][4] = celle[1][5] = 1;
  return { cols: 12, rows: 8, celle, oggetti: tipo ? [{ id: 'og1', tipo, celle: [{ x: 4, y: 1 }, { x: 5, y: 1 }], mira: { x: 6, y: 4 } }] : [] };
};
const pg = (id, razza, x, y, extra = {}) => Object.assign(CR.daPg(R5.creaPg({ id, nome: id, razza, classe: 'guerriero', armi: ['spada_lunga'] }), { x, y }), { hp: 60, hpMax: 60, ispirazioneUsata: true }, extra);
const mostro = (id, x, y, uid = 'm1', extra = {}) => Object.assign(CR.daMostro(NV.scheda(id), { x, y }, uid), extra);
const scontro = (creature, tipo) => { let i = 0; return CB.creaScontro({ mappa: mappa(tipo), creature, rng: () => (i++ === 0 ? 0.99 : 0.02) }); };
const basso = { rng: () => 0.05 };

test('mappe: ogni strato ha il suo oggetto, sempre raggiungibile, e il modello che lo disegna; caselle ingombre ovunque, mai sotto chi comincia', () => {
  let senza = 0;
  const fs = require('fs'), tipi = Object.keys(ST.OGGETTI);
  const modello = (n, s) => ['', 'v4'].some((v) => { const f = `${__dirname}/../art/arredi/strato_${String(s + 1).padStart(2, '0')}${v}.js`; return fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes(`"n":"${n}"`); });
  assert.deepEqual(tipi.map(modello), Array(12).fill(true));
  for (let s = 0; s < 12; s++) for (const [cols, rows] of [[8, 5], [10, 8], [12, 8]]) for (let seed = 1; seed <= 25; seed++) {
    const m = MAP.generaStanza({ strato: s, seed: seed * 37, cols, rows });
    assert.deepEqual(JSON.parse(JSON.stringify(m)).difficile, m.difficile);
    const spawn = [...m.spawnPg, ...m.spawnMostri].map((c) => `${c.x},${c.y}`);
    for (const k of m.difficile) { const [x, y] = k.split(',').map(Number); assert.equal(m.celle[y][x], 0); assert.ok(!spawn.includes(k)); }
    if (!m.oggetti.length) { senza++; continue; }
    const o = m.oggetti[0], via = G.raggiungibili(m, [], { id: 'x', ...m.spawnPg[0] }, 99);
    assert.equal(o.tipo, tipi[s]);
    assert.ok(o.celle.every((c) => m.celle[c.y][c.x] === 1) && G.distanza(o.celle[0], o.celle[1]) === 1);
    assert.ok([...via.keys()].some((k) => { const [x, y] = k.split(',').map(Number); return o.celle.some((c) => G.distanza(c, { x, y }) <= 1); }));
    for (const c of m.spawnMostri) assert.ok(via.has(`${c.x},${c.y}`));
  }
  assert.ok(senza <= 12, 'quasi ogni stanza ha il suo oggetto: ' + senza);
});

test('il modello dell\'argano sta sulle sue due caselle ed è l\'unico in campo; i pezzi a terra segnano solo il terreno ingombro', () => {
  const modelli = [{ n: 'argano', uso: 'blocco2' }, { n: 'cassa lunga', uso: 'blocco2' }, { n: 'cassa', uso: 'blocco' }, { n: 'corda', uso: 'minuto' }];
  for (let seed = 1; seed < 25; seed++) {
    const m = MAP.generaStanza({ strato: 0, seed, cols: 10, rows: 8 }), posti = A3.disponi(m, modelli, { vista: 'sud' });
    if (!m.oggetti.length) continue;
    const [a, b] = m.oggetti[0].celle, ar = posti.filter((p) => p.m === 0);
    assert.equal(ar.length, 1);
    assert.deepEqual([ar[0].x + 4.5, ar[0].z + 3.5], [(a.x + b.x) / 2, (a.y + b.y) / 2]);
    for (const p of posti.filter((q) => q.uso === 'minuto')) assert.ok(m.difficile.includes(`${Math.round(p.x + 4.5)},${Math.round(p.z + 3.5)}`));
  }
});

test('argano: da accanto, una volta sola, colpisce chiunque sia sotto, amici compresi', () => {
  const a = pg('a', 'nano', 4, 2), b = pg('b', 'nano', 7, 5), n = mostro('sodd', 6, 4, 'm1', { hp: 100, hpMax: 100 }), f = mostro('sodd', 9, 4, 'm2');
  const s = scontro([a, b, n, f], 'argano');
  assert.ok(CB.azione(s, { tipo: 'oggetto', id: 'og1' }, basso).ok);
  assert.ok(n.hp < 100 && b.hp < 60);
  assert.equal(f.hp, f.hpMax);
  assert.ok(n.condizioni.some((x) => x.id === 'prono'));
  assert.equal(s.turno.azione, false);
  s.turno.azione = true;
  assert.equal(CB.azione(s, { tipo: 'oggetto', id: 'og1' }).errore, 'oggetto_usato');
  assert.equal(CB.azione(scontro([pg('a', 'nano', 1, 6), n], 'argano'), { tipo: 'oggetto', id: 'og1' }).errore, 'oggetto_lontano');
  const g = scontro([pg('a', 'gnomo', 4, 2), mostro('sodd', 6, 4)], 'argano');
  CB.azione(g, { tipo: 'oggetto', id: 'og1' }, basso);
  assert.deepEqual([g.turno.azione, g.turno.bonus], [true, false], 'allo gnomo basta l\'azione bonus');
});

test('tocchi: il pulsante dice chi colpisce, poi si usa; toccare l\'oggetto da lontano spiega cosa fa', () => {
  const n = mostro('sodd', 6, 4, 'm1', { hp: 100, hpMax: 100 }), s = scontro([pg('a', 'nano', 4, 2), n], 'argano');
  const demo = { scontro: s, selezione: null, modo: null, log: [], eventi: [], messaggio: '' };
  assert.ok(DEMO.vista(demo).azioni[0].k === 'ogg:og1');
  assert.match(DEMO.bottone(demo, 'ogg:og1', basso).messaggio, /colpisce Sodd/);
  assert.equal(n.hp, 100);
  assert.equal(DEMO.vista(demo).oggetti[0].scelto, true);
  DEMO.tocca(demo, { x: 6, y: 4 }, basso);
  assert.ok(n.hp < 100);
  assert.deepEqual(DEMO.vista(demo).oggetti, []);
  const lontano = { ...demo, scontro: scontro([pg('a', 'nano', 1, 6), mostro('sodd', 6, 4)], 'argano'), modo: null };
  assert.match(DEMO.tocca(lontano, { x: 4, y: 1 }, basso).messaggio, /da accanto/);
});

test('i capi annunciano il colpo e lo scaricano il turno dopo: chi esce dalla zona è salvo', () => {
  const m = mostro('sarvik', 6, 4, 'm1', { tipoMostro: 'capo_di_prova' }), a = pg('a', 'nano', 5, 4), b = pg('b', 'nano', 5, 5), s = scontro([m, a, b]);
  IA.giocaTurno(s, { rng: () => 0.5 });
  assert.equal(m.annuncio.tipo, 'zona');
  const v = DEMO.vista({ scontro: s, log: [], eventi: [] });
  assert.ok(v.pericolo.some((q) => q.x === 5 && q.y === 4));
  assert.match(v.avviso, /zona rossa/);
  assert.deepEqual(JSON.parse(JSON.stringify(m.annuncio)), m.annuncio);
  a.x = 0; a.y = 0;
  CB.azione(s, { tipo: 'fine' }); CB.azione(s, { tipo: 'fine' });
  const r = CB.azione(s, { tipo: 'colpo_annunciato' }, { rng: () => 0.2 });
  assert.deepEqual(r.eventi.filter((e) => e.tipo === 'danno').map((e) => e.a), ['b']);
  assert.equal(m.annuncio, null);
  assert.equal(CB.azione(s, { tipo: 'annuncia' }).ok, false, 'il turno in cui scarica non ne prepara un altro');
  assert.equal(CB.azione(s, { tipo: 'annuncia' }).ok, true);
});

test('un giocatore non può annunciare né scaricare colpi da capo', () => {
  const s = scontro([pg('a', 'nano', 5, 4), mostro('sodd', 6, 4)]);
  assert.equal(CB.azione(s, { tipo: 'annuncia' }).ok, false);
  assert.equal(CB.azione(s, { tipo: 'colpo_annunciato' }).ok, false);
});

test('Gruvar: il carico lo prende in pieno e interrompe il colpo; sotto metà Vita strappa l\'argano e arriva a due caselle', () => {
  const m = mostro('gruvar', 6, 4, 'm1', { hp: 100, hpMax: 100, annuncio: { tipo: 'zona', nome: 'la catena', celle: [{ x: 4, y: 2 }] } });
  const s = scontro([pg('a', 'nano', 4, 2), m], 'argano');
  const r = CB.azione(s, { tipo: 'oggetto', id: 'og1' }, { rng: () => 0.99 });
  assert.equal(m.hp, 76, '2 dadi da 6, raddoppiati');
  assert.equal(m.annuncio, null);
  assert.ok(r.eventi.some((e) => e.parola === 'interrotto'));
  const g = mostro('gruvar', 5, 2, 'm1', { hp: 60, hpMax: 100 }), t = scontro([pg('a', 'nano', 4, 2), g], 'argano');
  g.hp = 51; g.ca = 1;
  CB.azione(t, { tipo: 'attacca', bersaglio: 'm1' }, { rng: () => 0.6 });
  assert.equal(g.attacchi[0].portata, 2);
  assert.equal(t.oggetti[0].usato, true);
});

test('Dovren pesa la stanza: cade il lato con più eroi, in equilibrio si sbilancia lui; da soli bisogna cambiare lato', () => {
  const prova = (xs) => {
    const m = mostro('dovren', 6, 0), e = xs.map((x, i) => pg('p' + i, 'nano', x, 6)), s = scontro([m, ...e]);
    assert.ok(CB.azione(s, { tipo: 'annuncia' }).ok);
    return { m, e, s };
  };
  const tira = (s) => CB.azione(s, { tipo: 'colpo_annunciato' }, { rng: () => 0.3 });
  let { m, e, s } = prova([1, 2, 3, 8]);
  assert.equal(ST.piattoCheCade(s, m), 0);
  assert.ok(ST.pericolo(s).length && ST.pericolo(s).every((q) => q.x < 6));
  tira(s);
  assert.deepEqual(e.map((c) => c.hp < 60), [true, true, true, false]);
  ({ m, e, s } = prova([1, 2, 3, 8]));
  e[2].x = 9;
  assert.deepEqual(ST.pericolo(s), [], 'spostandosi la zona rossa si spegne subito');
  tira(s);
  assert.ok(e.every((c) => c.hp === 60));
  assert.ok(m.condizioni.some((x) => x.id === 'sbilanciato'));
  ({ m, e, s } = prova([2]));
  assert.equal(ST.pericolo(s).every((q) => q.x < 6), true);
  e[0].x = 7;
  tira(s);
  assert.equal(e[0].hp, 60);
});

test('da sei giocatori in su i capi hanno colpi rapidi, detti sulla carta dello scontro; fino a cinque no', () => {
  globalThis.SQ_DATA = globalThis.SQ_DATA || require('../js/data.js');
  const L5 = require('../js/scontro5e-live.js');
  for (const [n, rapidi] of [[4, 0], [5, 0], [6, 1], [7, 1], [8, 2]]) {
    const l = Array.from({ length: n }, (_, i) => Object.assign(R5.creaPg({ id: 'p' + i, nome: 'P' + i, razza: 'nano', classe: 'guerriero', livello: 4, armi: ['spada_lunga'] }), { v5e: true, stato: 'ok', owner: 'd' + i, zaino: [] }));
    const st = L5.avvia({ strato: 3, membri: l.map((p) => p.id), pgs: Object.fromEntries(l.map((p) => [p.id, p])), log: [] }, [['mirak']], 'evento', { seed: 5 });
    const capo = Object.values(st.scontro.creature).find((c) => c.ruolo === 'capo');
    assert.equal(capo.azioniLeggendarieMax, rapidi, n + ' giocatori');
    assert.equal(L5.trattiInCampo(st).some((t) => t.nome === 'Colpi rapidi'), rapidi > 0);
  }
});
