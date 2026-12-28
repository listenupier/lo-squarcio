/* Gioco installato: decisioni di js/app.js, elenco di scripts/app-installabile.py, sw.js con memoria e rete finte. */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm');
const { execFileSync } = require('child_process');
const A = require('../js/app.js');
const ROOT = path.join(__dirname, '..');

test('versioni al tavolo: conta il codice, non i disegni', () => {
  const mia = { v: '20261224100000', codice: 'aa' };
  assert.equal(A.confronta(mia, { v: '20261224120000', codice: 'bb' }), 'avanti');
  assert.equal(A.confronta(mia, { v: '20261224080000', codice: 'bb' }), 'indietro');
  assert.equal(A.confronta(mia, { v: '20261224120000', codice: 'aa' }), null);
  assert.equal(A.confronta(mia, undefined), null, 'pagine aperte prima di oggi non dicono la versione');
  assert.equal(A.confronta(undefined, mia), null);
});

test('non si ricarica mai a metà partita, né mentre si scrive', () => {
  assert.equal(A.siPuo({ casa: true, scrive: false, nascostoMs: 0 }), true);
  assert.equal(A.siPuo({ casa: true, scrive: true, nascostoMs: 1e9 }), false);
  assert.equal(A.siPuo({ casa: false, scrive: false, nascostoMs: 30000 }), false);
  assert.equal(A.siPuo({ casa: false, scrive: false, nascostoMs: 700000 }), true);
});

test('come si installa su ogni apparecchio', () => {
  const ios = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15';
  assert.equal(A.comeInstallare({ installato: true, ua: ios }), null);
  assert.equal(A.comeInstallare({ finestra: true, ua: 'Android Chrome' }), 'finestra');
  assert.equal(A.comeInstallare({ ua: ios }), 'iphone');
  assert.equal(A.comeInstallare({ ua: mac, tocchi: 5 }), 'iphone', 'iPad si presenta come Mac');
  assert.equal(A.comeInstallare({ ua: mac, tocchi: 0 }), 'mac');
  assert.equal(A.comeInstallare({ ua: 'Mozilla/5.0 (Windows NT 10.0) Firefox/130' }), 'menu');
});

test('manifest: icone e schermate esistono con la misura dichiarata, orizzontale', () => {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
  assert.equal(m.orientation, 'landscape'); assert.equal(m.start_url, './'); assert.equal(m.scope, './');
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  for (const i of m.icons) {
    const b = fs.readFileSync(path.join(ROOT, i.src));
    assert.equal(`${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, i.sizes, i.src);
  }
  for (const s of m.screenshots) assert.ok(fs.existsSync(path.join(ROOT, s.src)), s.src);
});

/* ---------- elenco ---------- */
const SCRIPT = path.join(ROOT, 'scripts/app-installabile.py');
function cartella(js = 'uno') {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'app-'));
  const scrivi = (f, t) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), t); };
  scrivi('index.html', '<link rel="stylesheet" href="css/a.css"><script src="js/x.js?v=vecchio"></script>');
  scrivi('css/a.css', 'a{}'); scrivi('js/x.js', js); scrivi('art/m.webp', 'mostro');
  fs.copyFileSync(path.join(ROOT, 'sw.js'), path.join(d, 'sw.js'));
  return d;
}
const elenca = (d, v) => { execFileSync('python3', [SCRIPT, d, v]); return JSON.parse(fs.readFileSync(path.join(d, 'sw.js'), 'utf8').match(/const ELENCO = (.*);\/\*ELENCO\*\//)[1]); };

test('elenco: impronte negli indirizzi, base senza figure, controllo della cartella', () => {
  const d = cartella(), e = elenca(d, '1'), html = fs.readFileSync(path.join(d, 'index.html'), 'utf8');
  assert.ok(html.includes(`js/x.js?v=${e.file['js/x.js']}"`)); assert.ok(html.includes(`css/a.css?v=${e.file['css/a.css']}"`));
  assert.ok(html.includes(`window.SQ_VERSIONE={"v":"1","codice":"${e.codice}"}`));
  assert.ok(e.base.includes('index.html') && e.base.includes('js/x.js') && !e.base.includes('art/m.webp') && e.file['art/m.webp']);
  assert.ok(!('sw.js' in e.file));
  execFileSync('python3', [SCRIPT, '--controlla', d]);
  fs.writeFileSync(path.join(d, 'js/x.js'), 'copiato a mano');
  assert.throws(() => execFileSync('python3', [SCRIPT, '--controlla', d], { stdio: 'pipe' }), /js\/x\.js/);
});

test('elenco: un disegno nuovo non cambia la versione del codice, un js sì', () => {
  const a = elenca(cartella(), '1'), d = cartella(); fs.writeFileSync(path.join(d, 'art/m.webp'), 'altro');
  assert.equal(elenca(d, '2').codice, a.codice);
  assert.notEqual(elenca(cartella('due'), '2').codice, a.codice);
});

/* ---------- service worker ---------- */
const BASE = 'https://gioco.test/demo/';
function telefono() {
  const dati = new Map(), url = (q) => (typeof q === 'string' ? q : q.url);
  const memoria = {
    match: async (q) => dati.get(url(q))?.clone(), put: async (q, r) => { dati.set(url(q), r); },
    keys: async () => [...dati.keys()].map((u) => ({ url: u })), delete: async (q) => dati.delete(url(q)),
  };
  /* apre la versione pubblicata nella cartella d; rete.dir è ciò che risponde il server */
  return { dati, apri(d, rete) {
    const h = {}, chiesti = [];
    const self = { location: { href: BASE + 'sw.js' }, addEventListener: (t, f) => { h[t] = f; }, clients: { claim: async () => {} }, skipWaiting() {} };
    const fetch = async (u) => { const f = new URL(u).pathname.slice('/demo/'.length); chiesti.push(f); if (!rete.dir) throw new TypeError('senza rete'); const p = path.join(rete.dir, f); return fs.existsSync(p) ? new Response(fs.readFileSync(p)) : new Response('', { status: 404 }); };
    vm.runInNewContext(fs.readFileSync(path.join(d, 'sw.js'), 'utf8'), { self, fetch, caches: { open: async () => memoria }, crypto, URL, Response, Object, Set, Map, Array, Uint8Array, Promise, Error, decodeURIComponent });
    const evento = async (t, x = {}) => { const att = []; let r; h[t]({ ...x, waitUntil: (p) => att.push(p), respondWith: (p) => { r = p; } }); const out = r && await r; await Promise.all(att); return out; };
    return { chiesti, installa: () => evento('install'), attiva: () => evento('activate'),
      chiedi: async (f, headers) => { const r = await evento('fetch', { request: new Request(BASE + f, { headers }) }); return r && r.text(); } };
  } };
}

test('installato: si apre senza rete, con qualunque ?t=; i file sconosciuti passano oltre', async () => {
  const d = cartella(); elenca(d, '1'); const rete = { dir: d }, w = telefono().apri(d, rete);
  await w.installa(); await w.attiva(); rete.dir = null;
  assert.match(await w.chiedi('?t=K7QX'), /SQ_VERSIONE/); assert.equal(await w.chiedi('js/x.js?v=qualsiasi'), 'uno');
  assert.equal(await w.chiedi('altro.html'), undefined);
  assert.equal(await w.chiedi('art/m.webp', { range: 'bytes=0-' }), undefined);
  await assert.rejects(w.chiedi('art/m.webp'));
});

test('le figure restano dopo averle viste una volta', async () => {
  const d = cartella(); elenca(d, '1'); const rete = { dir: d }, w = telefono().apri(d, rete); await w.installa();
  await w.chiedi('art/m.webp'); rete.dir = null;
  assert.equal(await w.chiedi('art/m.webp'), 'mostro');
});

test('aggiornamento: scarica solo ciò che è cambiato, poi butta il vecchio', async () => {
  const d1 = cartella(), d2 = cartella('due'); elenca(d1, '1'); elenca(d2, '2');
  const t = telefono(), rete = { dir: d1 }, w1 = t.apri(d1, rete); await w1.installa(); await w1.attiva();
  rete.dir = d2; const w2 = t.apri(d2, rete); await w2.installa();
  assert.deepEqual([...w2.chiesti].sort(), ['index.html', 'js/x.js']);
  assert.equal(await w1.chiedi('js/x.js'), 'uno', 'chi gioca resta intero sulla versione di prima');
  await w2.attiva(); assert.equal(await w2.chiedi('js/x.js'), 'due');
  assert.equal([...t.dati.keys()].filter((k) => k.includes('js/x.js')).length, 1);
});

test('pubblicazione a metà: la versione nuova viene rifiutata, quella di prima resta', async () => {
  const d1 = cartella(), d2 = cartella('due'); elenca(d1, '1'); elenca(d2, '2');
  const t = telefono(), rete = { dir: d1 }, w1 = t.apri(d1, rete); await w1.installa(); await w1.attiva();
  await assert.rejects(t.apri(d2, rete).installa(), /elenco/); /* il server ha ancora i file vecchi */
  rete.dir = null; assert.equal(await w1.chiedi('js/x.js'), 'uno');
});

test('ogni telefono dichiara la sua versione al tavolo', () => {
  const ui = fs.readFileSync(path.join(ROOT, 'js/ui.js'), 'utf8'), net = fs.readFileSync(path.join(ROOT, 'js/net.js'), 'utf8');
  assert.match(ui, /type:'stato',ver:window\.SQ_VERSIONE/); assert.equal(net.match(/type:'ciao',ver:root\.SQ_VERSIONE/g).length, 2);
});

test('home senza rete: le tre figure di riserva esistono e si scaricano con la base', () => {
  const nomi = fs.readFileSync(path.join(ROOT, 'js/ui.js'), 'utf8').match(/RISERVA_VETRINA=\[(.*?)\]/)[1].match(/[a-z-]+/g), regola = fs.readFileSync(SCRIPT, 'utf8').match(/BASE = re\.compile\(r'(.*)'\)/)[1];
  assert.equal(nomi.length, 3);
  for (const n of nomi) { const f = `art/crea/figure/${n}.webp`; assert.ok(fs.existsSync(path.join(ROOT, f)), f); assert.match(f, new RegExp(regola)); }
});
