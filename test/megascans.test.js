const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../js/megascans.js');
const A = require('../js/arredi3d.js');
const L = require('../js/luce4.js');
const MAP = require('../js/mapgen.js');

const BASE = ['lume', 'orlo', 'lanterna_curva', 'ponte_rotto', 'palo_corde', 'masso', 'sassi'].map((n, k) => ({ n, uso: ['luce', 'pozza', 'fondo', 'fondo', 'blocco', 'blocco', 'minuto'][k], peso: 1, base: 1 }));
const MEGA = [['masso_tundra', 'blocco'], ['cengia', 'blocco2'], ['sassi_misti', 'minuto'], ['parete', 'fondo'], ['roccia_bordo', 'bordo'], ['crepa', 'crepa']].map(([n, uso]) => ({ n, uso, peso: 1, base: 1 }));

test('megascans: spento se non lo si chiede, e solo sugli strati che ce l\'hanno', () => {
  for (const s of ['', '?ui=aaa', '?megascans=0']) assert.equal(G.attivo(s, 3), false);
  assert.equal(G.attivo('?megascans', 3), true);
  assert.equal(G.attivo('?megascans=1', 0), false);
});

test('megascans: dei vecchi arredi restano lumi, orli e ponti', () => {
  const u = G.unisci(MEGA, BASE, 3);
  assert.equal(u.quanti, MEGA.length);
  assert.deepEqual(u.modelli.slice(0, MEGA.length), MEGA);
  assert.deepEqual(u.modelli.slice(MEGA.length).map((m) => m.n), ['lume', 'orlo', 'lanterna_curva', 'ponte_rotto']);
});

test('megascans: spartisci divide i posti fra le due mesh senza perderne', () => {
  const u = G.unisci(MEGA, BASE, 3), m = MAP.generaStanza({ strato: 3, seed: 7, cols: 12, rows: 9 });
  const posti = A.disponi(m, u.modelli, { vista: 'sud' }), [mega, base] = G.spartisci(posti, u.quanti);
  assert.equal(mega.length + base.length, posti.length);
  assert.ok(mega.every((p) => u.modelli[p.m] === MEGA[p.m]));
  assert.ok(base.every((p) => BASE.includes(u.modelli[u.quanti + p.m])));
});

test('megascans: crepe ripetibili, solo su caselle libere', () => {
  for (const seed of [1, 5, 9]) {
    const m = MAP.generaStanza({ strato: 3, seed, cols: 12, rows: 9 }), c = G.crepe(m, MEGA);
    assert.deepEqual(c, G.crepe(m, MEGA));
    for (const p of c) assert.equal(m.celle[Math.round(p.z + (m.rows - 1) / 2)][Math.round(p.x + (m.cols - 1) / 2)], 0);
  }
  assert.deepEqual(G.crepe({ cols: 2, rows: 1, celle: [[0, 0]] }, []), []);
});

test('megascans: ricomponi mette normale, ruvidezza e ombra al loro posto, con la riga 0 in basso', () => {
  // 2x2 riquadri da 1 pixel: sopra nx ny, sotto ruvidezza e ombra
  assert.deepEqual([...G.ricomponi(Uint8Array.from([10, 0, 0, 0, 20, 0, 0, 0, 30, 0, 0, 0, 40, 0, 0, 0]), 1)], [10, 20, 30, 40]);
  const lato = 2, w = 4, px = new Uint8Array(w * w * 4);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) px[(y * w + x) * 4] = y * w + x;
  assert.deepEqual([...G.ricomponi(px, lato)].slice(0, 4), [4, 6, 12, 14]);
});

test('megascans: lo shader degli arredi cambia solo se gli si passa il rilievo', () => {
  assert.ok(!L.LUCE_SCENA(false, null).includes('uMega'));
  assert.ok(L.LUCE_SCENA(false, null, false, true).includes('uMega'));
  assert.ok(!L.LUCE_SCENA(true, null, false, true).includes('uMega'));
});

test('megascans: sul vuoto restano le rocce, non gli alberi', () => {
  const mod = [{ n: 'albero_morto' }, { n: 'parete' }];
  assert.deepEqual(G.conTerra([{ m: 0, y: -1.1 }, { m: 1, y: -1.1 }, { m: 0, y: 0.2 }, { m: 0 }], mod).map((p) => p.m), [1, 0, 0]);
});

/* ---------- Corvenne: pezzi Poly Haven, CC0, con il loro interruttore ---------- */
test('polyhaven: Corvenne si accende con il suo interruttore, non con quello dei pezzi Fab', () => {
  assert.equal(G.attivo('?polyhaven=1', 2), true);
  assert.equal(G.attivo('?megascans=1', 2), false);
  assert.equal(G.attivo('?polyhaven=1', 3), false);
  for (const s of ['', '?polyhaven=0']) assert.equal(G.attivo(s, 2), false);
  assert.equal(G.suoli('?polyhaven=1', 2), null); // il suolo di Corvenne resta il suo
});

test('polyhaven: i file di Corvenne stanno in art/, quelli Fab mai', () => {
  assert.match(G.indirizzo(2, false), /^art\/arredi\/polyhaven\/strato_03\.js/);
  assert.match(G.indirizzo(2, true), /^art\/arredi\/polyhaven\/strato_03b\.js/);
  assert.match(G.indirizzo(3, false), /^megascans\/strato_04\.js/);
});

test('polyhaven: a Corvenne restano gabbia, lucciole, canne, frutti ed erba di sempre', () => {
  const base = ['ceppo', 'gabbia', 'lucciole', 'canne', 'frutti', 'erba', 'grande_albero0'].map((n) => ({ n }));
  assert.deepEqual(G.unisci([], base, 2).modelli.map((m) => m.n), ['gabbia', 'lucciole', 'canne', 'frutti', 'erba']);
});

test('polyhaven: i due file di Corvenne sono sani, leggeri e hanno il tronco che si usa', async () => {
  await A.pronto3d();
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../art/arredi/polyhaven');
  for (const [f, k, tetto] of [['strato_03.js', '2mega', 3e6], ['strato_03b.js', '2megab', 1.2e6]]) {
    const testo = fs.readFileSync(path.join(dir, f), 'utf8'), r = {};
    assert.ok(testo.length < tetto, f + ' pesa ' + testo.length);
    assert.match(testo.slice(0, 200), /CC0/);
    new Function('globalThis', testo)(r);
    const mod = A.sciogli(r.SQ_ARREDI_DATI[k]);
    assert.ok(mod.some((m) => m.n === 'tronco_caduto' && m.uso === 'blocco2'));
    for (const uso of ['blocco', 'blocco2', 'minuto', 'fondo', 'bordo']) assert.ok(mod.some((m) => m.uso === uso), uso);
    for (const m of mod) {
      assert.ok(Math.max(...m.ind) < m.v, m.n);
      if (m.uso !== 'blocco' && m.uso !== 'blocco2') continue;
      let x = 0, z = 0, y = 0;
      for (let i = 0; i < m.v; i++) { x = Math.max(x, Math.abs(m.pos[i * 3])); y = Math.max(y, m.pos[i * 3 + 1]); z = Math.max(z, Math.abs(m.pos[i * 3 + 2])); }
      assert.ok(x / 2000 <= (m.uso === 'blocco' ? 0.62 : 1.12) && z / 2000 <= 0.62, m.n + ' esce dalla sua casella'); // la figura non deve mentire sulle caselle piene
      assert.ok(y / 2000 >= 0.6, m.n + ' troppo basso per dire «qui non si passa»');
    }
  }
});

test('scansioni: i fotogrammi lenti mentre la scena si prepara non abbassano la nitidezza', () => {
  const r = require('../js/board3d.js').creaRegolatore();
  for (let i = 0; i < 5; i++) r.misura(90); // due saltati, tre raccolti
  r.scaldati(10);
  for (let i = 0; i < 10; i++) assert.equal(r.misura(400), false);
  for (let i = 0; i < 60; i++) assert.equal(r.misura(12), false);
  assert.equal(r.livello, 0);
  for (let i = 0; i < 200 && !r.livello; i++) r.misura(90); // lento davvero: scende come prima
  assert.equal(r.livello, 1);
});

test('scena: il tono non può diventare un numero non valido (un solo punto così annerisce un quadrato intero)', () => {
  const testo = require('fs').readFileSync(require('path').join(__dirname, '../js/scena4.js'), 'utf8');
  assert.match(testo, /float tono=max\(chiaroreV\(diffuseColor\.rgb\),0\.\)/);
});
