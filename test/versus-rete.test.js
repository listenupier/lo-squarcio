/* Versus: rete a più telefoni. Ogni «telefono» è un contesto JS separato con il vero js/net.js,
   collegato agli altri da una finta PeerJS in memoria. Si controlla che ognuno riceva solo la sua vista
   e che una partita intera si giochi passando solo dalla rete. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const FILE = ['js/net.js', 'js/dnd5e/nemici-v2.js', 'js/versus/carte-versus.js', 'js/versus/regole-versus.js', 'js/versus/bot-versus.js', 'js/versus/sessione-versus.js']
  .map((f) => [f, fs.readFileSync(path.join(__dirname, '..', f), 'utf8')]);

/* Finta PeerJS: un server di segnalazione in memoria, messaggi copiati e consegnati in modo asincrono */
function reteFinta() {
  const peers = new Map(); let anon = 0; const coda = [];
  const consegna = (fn) => coda.push(fn);
  const emitter = () => { const h = {}; return { on(e, f) { (h[e] = h[e] || []).push(f); }, emit(e, ...a) { (h[e] || []).forEach((f) => f(...a)); } }; };
  class Conn {
    constructor(peer, altro) { Object.assign(this, emitter()); this.peer = peer; this.altro = altro; this.open = false; }
    send(x) { if (!this.open) throw new Error('chiusa'); const c = JSON.parse(JSON.stringify(x)), o = this.altro; consegna(() => o.open && o.emit('data', c)); }
    close() { if (!this.open) return; this.open = false; const o = this.altro; o.open = false; consegna(() => { this.emit('close'); o.emit('close'); }); }
  }
  class Peer {
    constructor(id, opts) {
      Object.assign(this, emitter());
      if (typeof id !== 'string') id = 'anon-' + (++anon);
      this.id = id; this.destroyed = false; this.conns = [];
      if (peers.has(id)) { consegna(() => this.emit('error', { type: 'unavailable-id' })); return; }
      peers.set(id, this); consegna(() => this.emit('open', id));
    }
    connect(id) {
      const dst = peers.get(id), a = new Conn(this, null);
      this.conns.push(a);
      if (!dst || dst.destroyed) { consegna(() => this.emit('error', { type: 'peer-unavailable' })); return a; }
      const b = new Conn(dst, a); a.altro = b; dst.conns.push(b);
      consegna(() => { dst.emit('connection', b); a.open = b.open = true; b.emit('open'); a.emit('open'); });
      return a;
    }
    reconnect() {}
    destroy() { this.destroyed = true; peers.delete(this.id); this.conns.forEach((c) => c.close()); }
  }
  async function svuota(max = 20000) { let n = 0; while (coda.length && n++ < max) { coda.shift()(); await null; } }
  return { Peer, svuota, peers };
}

function telefono(rete, nome) {
  const ctx = { console, setTimeout, clearTimeout, setInterval, clearInterval, JSON, Math, Date, Object, Array, Set, Map, String, Number, Promise, URLSearchParams };
  ctx.window = ctx; ctx.Peer = rete.Peer;
  ctx.location = { search: '' };
  ctx.document = { addEventListener() {}, visibilityState: 'visible' };
  ctx.navigator = {};
  vm.createContext(ctx);
  for (const [f, src] of FILE) vm.runInContext(src, ctx, { filename: f });
  ctx.nome = nome; return ctx;
}

async function tavolo(nGiocatori, seme) {
  const rete = reteFinta(); let ora = 1000;
  const host = telefono(rete, 'Ada');
  const ricevute = { d0: [] };
  const H = host.SQ_VSSESS.ospita({ net: host.SQ_NET, codice: 'ABCD', dev: 'd0', nome: 'Ada', vocazione: 'esule', seme, ora: () => ora, senzaTimer: true, onVista: (V) => ricevute.d0.push(V) });
  const client = [];
  for (let i = 1; i < nGiocatori; i++) {
    const t = telefono(rete, 'G' + i), dev = 'd' + i; ricevute[dev] = []; const errori = [];
    const C = t.SQ_VSSESS.entra({ net: t.SQ_NET, codice: 'ABCD', dev, nome: 'G' + i, vocazione: 'predone', onVista: (V) => ricevute[dev].push(V), onErrore: (e) => errori.push(e) });
    client.push({ t, C, dev, errori });
    await rete.svuota();
  }
  return { rete, host, H, client, ricevute, avanza: (ms) => { ora += ms; }, get ora() { return ora; } };
}
const plain = (x) => JSON.parse(JSON.stringify(x));
const ultima = (T, dev) => T.ricevute[dev][T.ricevute[dev].length - 1];

test('rete: i telefoni entrano nel tavolo dalla rete e l\'host inizia', async () => {
  const T = await tavolo(4, 3);
  assert.equal(T.H.S.giocatori.length, 4);
  assert.deepEqual(plain(T.H.S.giocatori.map((g) => g.nome)), ['Ada', 'G1', 'G2', 'G3']);
  assert.equal(T.H.azione({ type: 'inizia' }), null);
  await T.rete.svuota();
  for (const dev of ['d0', 'd1', 'd2', 'd3']) { const V = ultima(T, dev); assert.equal(V.fase, 'gioco'); assert.equal(V.io, dev); assert.ok(V.giocatori.find((g) => g.id === dev).mano.length >= 8); }
});

test('rete: nessun telefono riceve mai le carte in mano agli altri né i mazzi', async () => {
  const T = await tavolo(3, 5);
  T.H.azione({ type: 'inizia' }); await T.rete.svuota();
  // qualche turno guidato dai bot, ognuno sul proprio telefono e con la sola vista ricevuta
  for (let passo = 0; passo < 300; passo++) {
    let mosso = false;
    for (const c of [{ dev: 'd0' }, ...T.client]) {
      const V = ultima(T, c.dev); if (!V || V.fase !== 'gioco') continue;
      const a = T.host.SQ_VSBOT.azione(V, c.dev); if (!a) continue;
      if (c.dev === 'd0') T.H.azione(a); else c.C.manda(a);
      await T.rete.svuota(); mosso = true; break;
    }
    if (!mosso) { T.avanza(61000); T.H.tick(); await T.rete.svuota(); }
  }
  let viste = 0;
  for (const dev in T.ricevute) for (const V of T.ricevute[dev]) {
    viste++;
    assert.equal(V.io, dev);
    assert.equal(V.rngS, undefined);
    assert.equal(typeof V.mazzi.soglie, 'number');
    if (V.legge === 'occhi') continue; // la Legge che scopre le mani
    for (const g of V.giocatori) if (g.id !== dev) assert.equal(g.mano.length, 0, `${dev} vede la mano di ${g.id}`);
  }
  assert.ok(viste > 50, 'viste ricevute ' + viste);
});

test('rete: una partita intera a 4 telefoni arriva alla vittoria passando solo dalla rete', async () => {
  const T = await tavolo(4, 11);
  T.H.azione({ type: 'inizia' }); await T.rete.svuota();
  let passi = 0;
  while (T.H.S.fase === 'gioco' && passi++ < 6000) {
    let mosso = false;
    for (const c of [{ dev: 'd0' }, ...T.client]) {
      const V = ultima(T, c.dev); if (!V || V.fase !== 'gioco') continue;
      let a = T.host.SQ_VSBOT.azione(V, c.dev); if (!a) continue;
      const prima = T.H.S.seq;
      if (c.dev === 'd0') { if (T.H.azione(a)) T.H.azione(V.finestra ? { type: 'passo' } : { type: 'fine' }); }
      else { c.C.manda(a); await T.rete.svuota(); if (T.H.S.seq === prima) c.C.manda(V.finestra ? { type: 'passo' } : { type: 'fine' }); }
      await T.rete.svuota();
      if (T.H.S.seq !== prima) { mosso = true; break; }
    }
    if (!mosso) { T.avanza(61000); T.H.tick(); await T.rete.svuota(); }
  }
  assert.equal(T.H.S.fase, 'fine', 'passi ' + passi);
  for (const dev of ['d0', 'd1', 'd2', 'd3']) { const V = ultima(T, dev); assert.equal(V.fase, 'fine'); assert.equal(V.vincitore, T.H.S.vincitore); }
});

test('rete: chi perde la connessione e rientra con lo stesso telefono ritrova la sua mano', async () => {
  const T = await tavolo(3, 9);
  T.H.azione({ type: 'inizia' }); await T.rete.svuota();
  const c = T.client[0], mano = plain(T.H.S.giocatori.find((g) => g.id === c.dev).mano);
  c.C.chiudi(); await T.rete.svuota();
  const nuovo = telefono(T.rete, 'G1bis'); const viste = [];
  nuovo.SQ_VSSESS.entra({ net: nuovo.SQ_NET, codice: 'ABCD', dev: c.dev, nome: 'G1', onVista: (V) => viste.push(V) });
  await T.rete.svuota();
  assert.ok(viste.length >= 1);
  assert.deepEqual(plain(viste[viste.length - 1].giocatori.find((g) => g.id === c.dev).mano), mano);
  assert.equal(T.H.S.giocatori.length, 3, 'nessun doppione');
  // e riceve anche gli aggiornamenti successivi
  const n = viste.length; T.H.S.turno.chi === 'd0' ? T.H.azione({ type: 'varca' }) : null; await T.rete.svuota();
  if (T.H.S.turno.chi === 'd0') assert.ok(viste.length >= n);
});

test('rete: un\'azione non valida torna come errore solo a chi l\'ha mandata', async () => {
  const T = await tavolo(3, 2);
  T.H.azione({ type: 'inizia' }); await T.rete.svuota();
  const fuori = T.client.find((c) => T.H.S.turno.chi !== c.dev);
  fuori.C.manda({ type: 'varca' }); await T.rete.svuota();
  assert.equal(fuori.errori.length, 1);
  assert.match(fuori.errori[0], /varcare/);
  for (const c of T.client) if (c !== fuori) assert.equal(c.errori.length, 0);
});

test('rete: i bot aggiunti dall\'host giocano da soli sul telefono dell\'host', async () => {
  const T = await tavolo(2, 4);
  assert.equal(T.H.aggiungiBot(), null); assert.equal(T.H.aggiungiBot(), null);
  assert.equal(T.H.S.giocatori.filter((g) => g.bot).length, 2);
  T.H.azione({ type: 'inizia' }); await T.rete.svuota();
  for (let i = 0; i < 400 && T.H.S.fase === 'gioco'; i++) {
    const chi = T.H.S.turno.chi, umano = !T.H.S.giocatori.find((g) => g.id === chi).bot;
    if (T.H.S.prep) { T.H.azione({ type: 'pronto' }); T.client[0].C.manda({ type: 'pronto' }); }
    else if (umano && !T.H.S.finestra) {
      const V = ultima(T, chi), a = T.host.SQ_VSBOT.azione(V, chi);
      if (a) { if (chi === 'd0') T.H.azione(a); else T.client[0].C.manda(a); }
    } else if (T.H.S.finestra) {
      for (const dev of ['d0', 'd1']) if (!T.H.S.finestra.passati.includes(dev)) { if (dev === 'd0') T.H.azione({ type: 'passo' }); else T.client[0].C.manda({ type: 'passo' }); }
    }
    await T.rete.svuota(); T.avanza(1500); T.H.tick(); await T.rete.svuota();
  }
  assert.ok(T.H.S.log.some((l) => /bot/.test(l.txt) && /varca/.test(l.txt)), 'i bot hanno giocato');
});

test('rete locale (?locale, più schede): ogni scheda riceve solo il suo messaggio e il canale è separato dalla campagna', async () => {
  const mk = () => { const ctx = telefono(reteFinta(), 'x'); ctx.location.search = '?locale'; ctx.BroadcastChannel = BroadcastChannel; vm.runInContext(FILE[0][1], ctx); return ctx; };
  const h = mk(), a = mk(), b = mk(), campagna = mk();
  const presi = { a: [], b: [], campagna: [] };
  h.SQ_NET.config({ prefisso: 'squarcio-vs-', canale: 'sqvs-' });
  h.SQ_NET.host('ZZZZ', 'h', (m, dev, risp) => { if (m.type === 'ciao') risp({ type: 'ok', per: dev }); }, () => {});
  for (const [ctx, dev] of [[a, 'a'], [b, 'b']]) { ctx.SQ_NET.config({ prefisso: 'squarcio-vs-', canale: 'sqvs-' }); ctx.SQ_NET.client('ZZZZ', dev, (m) => presi[dev].push(m), () => {}); }
  campagna.SQ_NET.client('ZZZZ', 'c', (m) => presi.campagna.push(m), () => {});
  await new Promise((r) => setTimeout(r, 60));
  h.SQ_NET.diffondiPer((dev) => ({ type: 'privato', per: dev }));
  await new Promise((r) => setTimeout(r, 60));
  assert.deepEqual(presi.a.map((m) => m.per), ['a', 'a']);
  assert.deepEqual(presi.b.map((m) => m.per), ['b', 'b']);
  assert.equal(presi.campagna.length, 0);
  for (const x of [h, a, b, campagna]) x.SQ_NET.chiudi();
});

test('rete: se cade chi è di turno, dopo un po\' gioca il Baratro al posto suo; quando torna riprende lui', async () => {
  const T = await tavolo(3, 6);
  T.H.azione({ type: 'inizia' }); for (const c of T.client) c.C.manda({ type: 'pronto' }); T.H.azione({ type: 'pronto' }); await T.rete.svuota();
  const S = T.H.S, c = T.client[0]; S.turno = { chi: c.dev, fase: 'soglia', stigmaPreso: false, n: 1 };
  T.H.tick(); T.avanza(19000); T.H.tick(); assert.equal(S.turno.chi, c.dev);
  c.C.chiudi(); await T.rete.svuota();
  T.H.tick(); T.avanza(21000); T.H.tick(); await T.rete.svuota();
  assert.equal(S.giocatori.find((g) => g.id === c.dev).assente, 'via');
  for (let i = 0; i < 60 && S.turno.chi === c.dev; i++) { T.avanza(1500); if (S.finestra) { T.H.azione({ type: 'passo' }); T.client[1].C.manda({ type: 'passo' }); await T.rete.svuota(); } T.H.tick(); }
  assert.notEqual(S.turno.chi, c.dev, 'il tavolo va avanti');
  const nuovo = telefono(T.rete, 'G1bis');
  nuovo.SQ_VSSESS.entra({ net: nuovo.SQ_NET, codice: 'ABCD', dev: c.dev, nome: 'G1', onVista() {} }); await T.rete.svuota();
  T.H.tick(); assert.equal(S.giocatori.find((g) => g.id === c.dev).assente, false);
});

test('rete: chi è collegato ma fermo da due minuti nel suo turno non blocca gli altri', async () => {
  const T = await tavolo(2, 8);
  T.H.azione({ type: 'inizia' }); T.client[0].C.manda({ type: 'pronto' }); T.H.azione({ type: 'pronto' }); await T.rete.svuota();
  const S = T.H.S; S.turno = { chi: 'd1', fase: 'soglia', stigmaPreso: false, n: 1 }; S.agguato = null; T.H.tick();
  T.avanza(110000); T.H.tick(); assert.ok(!S.giocatori[1].assente);
  T.avanza(11000); T.H.tick(); assert.equal(S.giocatori[1].assente, 'fermo');
  T.client[0].C.manda({ type: 'fruga' }); await T.rete.svuota(); assert.equal(S.giocatori[1].assente, false, 'basta che si muova');
});
