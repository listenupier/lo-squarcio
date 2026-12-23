/* Passare il tavolo (js/net.js, prendi): un ospite prende lo stesso codice quando il telefono che ospita sparisce. */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const codice = fs.readFileSync(path.join(__dirname, '../js/net.js'), 'utf8');
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
// aspetta un fatto, non un tempo: sotto carico i tempi fissi facevano fallire la prova
const finche = async (vero) => { for (let i = 0; i < 500 && !vero(); i++) await dorme(10); };

// finto PeerJS: un registro di codici in comune tra più telefoni; lib = velocità degli orologi
function rete() {
  const ids = new Map();
  class Em { constructor() { this.h = {}; } on(e, f) { (this.h[e] = this.h[e] || []).push(f); return this; } emit(e, x) { (this.h[e] || []).slice().forEach((f) => f(x)); } }
  class Conn extends Em { constructor() { super(); this.open = false; } send(x) { if (!this.open) throw Error('chiusa'); this.altro.emit('data', x); } close() { if (!this.open) return; this.open = false; this.altro.open = false; this.emit('close'); this.altro.emit('close'); } }
  class Peer extends Em {
    constructor(id) { super(); this.conn = []; const mio = typeof id === 'string' ? id : null; setTimeout(() => { if (this.destroyed) return; if (mio && ids.has(mio)) return this.emit('error', { type: 'unavailable-id' }); if (mio) { ids.set(mio, this); this.id = mio; } this.open = true; this.emit('open'); }, 1); }
    connect(id) { const a = new Conn(), b = new Conn(); a.altro = b; b.altro = a; setTimeout(() => { const o = ids.get(id); if (!o) return this.emit('error', { type: 'peer-unavailable' }); o.emit('connection', b); this.conn.push(a); o.conn.push(b); a.open = b.open = true; b.emit('open'); a.emit('open'); }, 1); return a; }
    reconnect() {} destroy() { if (this.destroyed) return; this.destroyed = true; this.open = false; if (this.id) ids.delete(this.id); this.conn.forEach((c) => c.close()); }
  }
  // orologi 100 volte più veloci
  const telefono = () => {
    const root = { Peer, location: { search: '' }, URLSearchParams, document: { addEventListener() {} }, navigator: {}, console, Date, setTimeout: (f, ms) => setTimeout(f, (ms || 0) / 100), clearTimeout, Map, Set, Promise };
    root.window = root; vm.runInNewContext(codice.replace('})(this);', '})(window);'), root); return root.SQ_NET;
  };
  // corrente staccata: il codice si libera, i canali degli ospiti restano «aperti» e muti
  const spegni = (id) => { const o = ids.get(id); ids.delete(id); o.destroyed = true; o.conn.forEach((c) => { c.emit = () => {}; c.altro.peerConnection = { iceConnectionState: 'disconnected' }; c.altro.emit('iceStateChanged', 'disconnected'); }); };
  return { telefono, ids, spegni };
}

test('il telefono che ospita si spegne: un ospite prende il codice e gli altri rientrano da soli', async () => {
  const R = rete(), a = R.telefono(), b = R.telefono(), c = R.telefono(), visti = [];
  const risponde = (nome) => (m, dev, risp) => { if (m.type === 'ciao') risp({ type: 'stato', S: nome }); };
  a.host('PRVA', 'a', risponde('da a'), () => {}); await dorme(20);
  b.client('PRVA', 'b', () => {}, () => {}); c.client('PRVA', 'c', (m) => visti.push(m.S), () => {}); await finche(() => visti.length && a.collegati === 2);
  assert.deepEqual(visti, ['da a']);
  a.chiudi(); await dorme(20);
  assert.ok(b.prendi((peer) => b.host('PRVA', 'b', risponde('da b'), () => {}, { peer }), () => assert.fail('doveva riuscire')));
  await finche(() => visti.at(-1) === 'da b');
  assert.equal(visti.at(-1), 'da b'); assert.equal(b.collegati, 1);
  b.chiudi(); c.chiudi();
});

test('se il tavolo risponde di nuovo non lo prende nessuno; chi torna col vecchio codice viene avvisato', async () => {
  const R = rete(), a = R.telefono(), b = R.telefono(), d = R.telefono(), esito = [];
  a.host('PRVA', 'a', () => {}, () => {}); await dorme(20);
  b.client('PRVA', 'b', () => {}, () => {}); await finche(() => a.collegati === 1); await dorme(10);
  b.prendi(() => esito.push('preso'), (torna) => esito.push(torna)); await finche(() => esito.length);
  assert.deepEqual(esito, [true]);
  let occupato = 0; d.host('PRVA', 'd', () => {}, () => {}, { occupato: () => { occupato++; d.chiudi(); } }); await finche(() => occupato);
  assert.equal(occupato, 1);
  a.chiudi(); b.chiudi();
});

/* 23 dic 2026, collaudo con 5 telefoni: il telefono che ospita si spegne di colpo e nessuno riceve «chiuso». Il canale resta
   «aperto» e solo iceConnectionState dice che il collegamento è caduto. */
test('telefono spento di colpo: il canale sembra aperto, ma il tavolo passa lo stesso e gli altri rientrano', async () => {
  const R = rete(), a = R.telefono(), b = R.telefono(), c = R.telefono(), visti = [], stati = [], esito = [];
  const risponde = (nome) => (m, dev, risp) => { if (m.type === 'ciao') risp({ type: 'stato', S: nome }); };
  a.host('PRVA', 'a', risponde('da a'), () => {}); await dorme(20);
  b.client('PRVA', 'b', () => {}, () => {}); c.client('PRVA', 'c', (m) => visti.push(m.S), (t) => stati.push(t)); await finche(() => visti.length && a.collegati === 2);
  R.spegni('squarcio-v2-prva');
  assert.ok(b.prendi((peer) => { esito.push('preso'); b.host('PRVA', 'b', risponde('da b'), () => {}, { peer }); }, () => esito.push('niente')));
  await finche(() => visti.at(-1) === 'da b');
  assert.deepEqual(esito, ['preso']);
  assert.equal(visti.at(-1), 'da b'); assert.equal(stati.at(-1), 'Collegato al tavolo PRVA');
  b.chiudi(); c.chiudi();
});
