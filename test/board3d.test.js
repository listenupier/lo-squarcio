const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SQ_BOARD3D = require('../js/board3d.js');

test('gridToWorld e worldToGrid fanno round-trip esatto su griglie pari, dispari e tileSize diverso', () => {
  const cases = [
    { cols: 14, rows: 10, tileSize: 1 },
    { cols: 9, rows: 7, tileSize: 1 },
    { cols: 12, rows: 12, tileSize: 2.5 }
  ];

  for (const { cols, rows, tileSize } of cases) {
    for (let gy = 0; gy < rows; gy++) {
      for (let gx = 0; gx < cols; gx++) {
        const w = SQ_BOARD3D.gridToWorld(gx, gy, cols, rows, tileSize);
        assert.equal(typeof w.x, 'number');
        assert.equal(typeof w.z, 'number');
        const g = SQ_BOARD3D.worldToGrid(w.x, w.z, cols, rows, tileSize);
        assert.deepEqual(g, { x: gx, y: gy });
      }
    }
  }

  // Centro di una griglia 5x5 a tileSize=1 deve stare nell'origine (0, 0)
  assert.deepEqual(SQ_BOARD3D.gridToWorld(2, 2, 5, 5, 1), { x: 0, z: 0 });
  assert.deepEqual(SQ_BOARD3D.worldToGrid(0.2, -0.2, 5, 5, 1), { x: 2, y: 2 });
});

test('calcolaColoreFog restituisce i colori attesi per buio (0), penombra (1) e luce (2)', () => {
  // nebbia ossidiana-fumo coerente con --bg-0: distingue il buio dai muri senza ingrigire il tavolo
  assert.equal(SQ_BOARD3D.calcolaColoreFog(0), 'rgba(9,7,6,0.92)');
  assert.equal(SQ_BOARD3D.calcolaColoreFog(1), 'rgba(14,11,9,0.58)');
  assert.equal(SQ_BOARD3D.calcolaColoreFog(2), 'rgba(0,0,0,0)');
  // Valori sconosciuti o negativi trattati come buio
  assert.equal(SQ_BOARD3D.calcolaColoreFog(undefined), 'rgba(9,7,6,0.92)');
});

test('bordiConfine: solo i lati delle celle raggiungibili che danno fuori dall\'insieme', () => {
  const B = SQ_BOARD3D.bordiConfine;
  assert.deepEqual(B([]), []);
  const uno = B([{ x: 2, y: 3 }]).map((e) => e.lato).sort();
  assert.deepEqual(uno, ['e', 'n', 'o', 's']);
  // due celle affiancate: il lato in comune non è un confine
  const due = B([{ x: 0, y: 0 }, { x: 1, y: 0 }]);
  assert.equal(due.length, 6);
  assert.ok(!due.some((e) => e.x === 0 && e.lato === 'e'));
  assert.ok(!due.some((e) => e.x === 1 && e.lato === 'o'));
});

test('vistaIniziale: dall\'alto su schermo stretto o verticale, inclinata su schermo largo; scelta esplicita vince', () => {
  const V = SQ_BOARD3D.vistaIniziale;
  assert.equal(V({ larghezza: 390, altezza: 400 }), 'topdown');
  assert.equal(V({ larghezza: 1100, altezza: 540 }), 'iso');
  assert.equal(V({ larghezza: 390, altezza: 400, vista: 'iso' }), 'iso');
  assert.equal(V({}), 'iso');
});

test('init headless senza THREE restituisce controller sicuro e gestisce toggleVista e requestRender', async () => {
  const ctrl = SQ_BOARD3D.init(null, {
    onCellClick: () => {},
    onTokenClick: () => {},
    isMobile: true
  });

  assert.ok(ctrl);
  assert.equal(typeof ctrl.caricaMappa, 'function');
  assert.equal(typeof ctrl.aggiornaPedine, 'function');
  assert.equal(typeof ctrl.aggiornaFog, 'function');
  assert.equal(typeof ctrl.evidenziaCelle, 'function');
  assert.equal(typeof ctrl.toggleVista, 'function');
  assert.equal(typeof ctrl.animaDado3D, 'function');
  assert.equal(typeof ctrl.requestRender, 'function');
  assert.equal(typeof ctrl.dispose, 'function');

  // Chiamate su mappa/pedine/fog/evidenzia non devono lanciare in headless
  ctrl.caricaMappa({
    cols: 4,
    rows: 4,
    celle: [
      [1, 1, 1, 1],
      [1, 0, 0, 1],
      [1, 0, 2, 1],
      [1, 1, 1, 1]
    ],
    muri: [],
    luci: [{ x: 1, y: 1, raggioChiara: 2, raggioPenombra: 4 }]
  }, 0);

  ctrl.aggiornaPedine([
    { id: 'pg1', nome: 'Kael', x: 1, y: 1, hp: 10, maxHp: 12, tipo: 'pg', turno: true },
    { id: 'm1', nome: 'Ombra', x: 2, y: 1, hp: 8, maxHp: 8, tipo: 'mostro' }
  ]);
  ctrl.aggiornaFog(new Uint8Array(16).fill(2));
  ctrl.evidenziaCelle([{ x: 1, y: 2 }], [{ x: 2, y: 1 }]);

  // toggleVista commuta tra isometrica ('iso') e top-down ('topdown')
  assert.equal(ctrl.getVista(), 'iso');
  assert.equal(ctrl.toggleVista(), 'topdown');
  assert.equal(ctrl.getVista(), 'topdown');
  assert.equal(ctrl.toggleVista(), 'iso');

  // requestRender non lancia e restituisce true/schedula senza loop infinito
  assert.doesNotThrow(() => ctrl.requestRender());

  // animaDado3D restituisce una Promise risolta
  const res = await ctrl.animaDado3D(20, { crit: true, fumble: false });
  assert.equal(res.valore, 20);
  assert.equal(res.crit, true);

  assert.doesNotThrow(() => ctrl.dispose());
});

test('export browser IIFE popola globalThis.SQ_BOARD3D quando module non è definito', () => {
  const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'board3d.js'), 'utf8');
  const sandbox = { globalThis: {} };
  vm.runInNewContext(code, sandbox);
  assert.ok(sandbox.globalThis.SQ_BOARD3D);
  assert.equal(typeof sandbox.globalThis.SQ_BOARD3D.init, 'function');
  assert.equal(typeof sandbox.globalThis.SQ_BOARD3D.gridToWorld, 'function');
  assert.equal(typeof sandbox.globalThis.SQ_BOARD3D.worldToGrid, 'function');
  assert.equal(typeof sandbox.globalThis.SQ_BOARD3D.calcolaColoreFog, 'function');
});

test('anim.ritardoOnda: 90ms per passo di distanza (Chebyshev) dal personaggio, tetto a 6 passi', () => {
  const { ritardoOnda, ONDA_PASSO_MS } = SQ_BOARD3D.anim;
  assert.ok(ONDA_PASSO_MS >= 80 && ONDA_PASSO_MS <= 120);
  assert.equal(ritardoOnda({ x: 3, y: 3 }, { x: 3, y: 3 }), 0);
  assert.equal(ritardoOnda({ x: 4, y: 3 }, { x: 3, y: 3 }), ONDA_PASSO_MS);
  assert.equal(ritardoOnda({ x: 5, y: 1 }, { x: 3, y: 3 }), 2 * ONDA_PASSO_MS);
  assert.equal(ritardoOnda({ x: 30, y: 3 }, { x: 0, y: 3 }), 6 * ONDA_PASSO_MS);
  assert.equal(ritardoOnda({ x: 4, y: 3 }, null), 0);
});

test('anim.entrataCella: ease-out da trasparente e piccola a opacità e scala piene', () => {
  const { entrataCella } = SQ_BOARD3D.anim;
  const a = entrataCella(0), m = entrataCella(0.5), b = entrataCella(1), oltre = entrataCella(3);
  assert.equal(a.opacita, 0);
  assert.ok(a.scala < 1 && a.scala >= 0.5);
  assert.equal(b.opacita, 1);
  assert.equal(b.scala, 1);
  assert.deepEqual(oltre, b);
  // ease-out: a metà tempo è già oltre la metà del percorso
  assert.ok(m.opacita > 0.5);
});

test('anim.pulsazione e anim.rimbalzo partono e finiscono a riposo e restano piccoli', () => {
  const { pulsazione, rimbalzo } = SQ_BOARD3D.anim;
  assert.equal(pulsazione(0), 1);
  assert.equal(pulsazione(1), 1);
  assert.ok(pulsazione(0.5) > 1 && pulsazione(0.5) <= 1.2);
  assert.equal(rimbalzo(0), 0);
  assert.equal(rimbalzo(1), 0);
  let max = 0;
  for (let t = 0; t <= 1; t += 0.01) max = Math.max(max, rimbalzo(t));
  assert.ok(max > 0 && max <= 0.12);
});

test('anim.durate restano brevi (150-350ms)', () => {
  const { ENTRATA_MS, PULSA_MS, RIMBALZO_MS } = SQ_BOARD3D.anim;
  for (const d of [ENTRATA_MS, PULSA_MS, RIMBALZO_MS]) assert.ok(d >= 150 && d <= 350, String(d));
});

test('anim.chiaveCelle cambia solo quando cambiano celle o origine (niente onda a ogni ridisegno)', () => {
  const { chiaveCelle } = SQ_BOARD3D.anim;
  const k1 = chiaveCelle([{ x: 1, y: 2 }], [{ x: 3, y: 3 }], { x: 1, y: 1 });
  assert.equal(k1, chiaveCelle([{ x: 1, y: 2 }], [{ x: 3, y: 3 }], { x: 1, y: 1 }));
  assert.notEqual(k1, chiaveCelle([{ x: 1, y: 3 }], [{ x: 3, y: 3 }], { x: 1, y: 1 }));
  assert.notEqual(k1, chiaveCelle([{ x: 1, y: 2 }], [{ x: 3, y: 3 }], { x: 2, y: 1 }));
  assert.notEqual(k1, chiaveCelle([], [{ x: 1, y: 2 }, { x: 3, y: 3 }], { x: 1, y: 1 }));
});

test('proiettaSuSchermo: da coordinate normalizzate (-1..1) a pixel del riquadro, null se fuori dalla vista', () => {
  const { proiettaSuSchermo } = SQ_BOARD3D;
  const rect = { left: 10, top: 300, width: 200, height: 400 };
  assert.deepEqual(proiettaSuSchermo({ x: 0, y: 0, z: 0 }, rect), { x: 110, y: 500 });
  assert.deepEqual(proiettaSuSchermo({ x: -1, y: 1, z: 0.5 }, rect), { x: 10, y: 300 });
  assert.deepEqual(proiettaSuSchermo({ x: 1, y: -1, z: -0.5 }, rect), { x: 210, y: 700 });
  assert.equal(proiettaSuSchermo({ x: 0, y: 0, z: 1.2 }, rect), null);
  assert.equal(proiettaSuSchermo(null, rect), null);
  assert.equal(proiettaSuSchermo({ x: 0, y: 0, z: 0 }, { left: 0, top: 0, width: 0, height: 0 }), null);
});

test('posizioneSchermo in headless restituisce null senza lanciare', () => {
  const ctrl = SQ_BOARD3D.init(null);
  assert.equal(typeof ctrl.posizioneSchermo, 'function');
  assert.equal(ctrl.posizioneSchermo('m1'), null);
});

test('ritaglioRitratto: copre il cerchio partendo dalla parte alta del ritratto (il volto)', () => {
  const { ritaglioRitratto } = SQ_BOARD3D;
  const r = ritaglioRitratto(574, 768);
  assert.equal(r.sw, r.sh);               // quadrato
  assert.equal(r.sw, 574);                // lato corto intero
  assert.ok(r.sy >= 0 && r.sy + r.sh <= 768);
  assert.ok(r.sy < (768 - 574) / 2);      // spostato verso l'alto
  const l = ritaglioRitratto(800, 400);
  assert.equal(l.sw, 400);
  assert.equal(l.sx, 200);                // orizzontale: centrato
});

test('evidenza pedina: anello che pulsa 3 volte in 1,2s e si spegne; senza tabellone non fa nulla', () => {
  const { anelloEvidenza, EVIDENZA_MS } = SQ_BOARD3D.anim;
  assert.equal(EVIDENZA_MS, 1200);
  assert.equal(anelloEvidenza(0).scala, 1);
  assert.ok(anelloEvidenza(0).opacita > 0.9);
  assert.equal(anelloEvidenza(1).opacita, 0);
  // tre picchi: a 1/6, 3/6, 5/6
  for (const t of [1 / 6, 0.5, 5 / 6]) assert.ok(anelloEvidenza(t).scala > 1.29);
  const ctrl = SQ_BOARD3D.init(null);
  assert.equal(ctrl.evidenziaPedina('p1'), false);
});

test('sceltaQualita: bassa su telefono con pochi core o poca memoria, alta altrove; scelta esplicita vince', () => {
  const Q = SQ_BOARD3D.sceltaQualita;
  assert.equal(Q({ mobile: true, core: 4, memoria: 4 }), 'bassa');
  assert.equal(Q({ mobile: true, core: 8, memoria: 2 }), 'bassa');
  assert.equal(Q({ mobile: true, core: 8, memoria: 8 }), 'alta');
  assert.equal(Q({ mobile: false, core: 2 }), 'alta');
  assert.equal(Q({ mobile: true, core: 2, qualita: 'alta' }), 'alta');
  assert.equal(Q({}), 'alta');
});

test('tonoCella: variazione di luminosità della pietra stabile per mappa e casella, entro ±12%', () => {
  const T = SQ_BOARD3D.tonoCella;
  const a = T('mappa1', 3, 4);
  assert.equal(a, T('mappa1', 3, 4));
  assert.notEqual(T('mappa1', 3, 4), T('mappa1', 4, 3));
  for (let x = 0; x < 10; x++) for (let y = 0; y < 8; y++) { const v = T('m', x, y); assert.ok(v >= 0.88 && v <= 1.12, String(v)); }
});

test('scegliTocco: caselle strette, il tocco si aggancia al centro utile più vicino; comode, vale quella toccata', () => {
  const T = SQ_BOARD3D.scegliTocco;
  const c = (x, lato, extra) => ({ x, y: 0, px: (x + 0.5) * lato, py: 0.5 * lato, ...extra });
  // casella 0 inutile, casella 1 raggiungibile: 5 px prima del confine vale la 1
  assert.deepEqual(T({ x: 28, y: 16 }, 33, [c(1, 33)], { x: 0, y: 0 }), { x: 1, y: 0 });
  // troppo lontano dal centro utile: resta quella toccata
  assert.deepEqual(T({ x: 14, y: 16 }, 33, [c(1, 33)], { x: 0, y: 0 }), { x: 0, y: 0 });
  // tra due caselle utili vince la più vicina, ma il bersaglio ha un piccolo vantaggio
  assert.deepEqual(T({ x: 31, y: 16 }, 33, [c(0, 33), c(1, 33)], { x: 0, y: 0 }), { x: 0, y: 0 });
  assert.deepEqual(T({ x: 31, y: 16 }, 33, [c(0, 33), c(1, 33, { bersaglio: true })], { x: 0, y: 0 }), { x: 1, y: 0 });
  // casella comoda: nessun aggancio
  assert.deepEqual(T({ x: 47, y: 16 }, 48, [c(1, 48, { bersaglio: true })], { x: 0, y: 0 }), { x: 0, y: 0 });
});

test('scegliTocco: un tocco fuori dalla casella selezionata non la conferma mai', () => {
  const sel = { x: 1, y: 0, px: 49.5, py: 16.5, bersaglio: true, selezionata: true };
  assert.deepEqual(SQ_BOARD3D.scegliTocco({ x: 32, y: 16 }, 33, [sel], { x: 0, y: 0 }), { x: 0, y: 0 });
  assert.deepEqual(SQ_BOARD3D.scegliTocco({ x: 34, y: 16 }, 33, [sel], { x: 1, y: 0 }), { x: 1, y: 0 });
});

test('creaRegolatore: veloce non cambia, lento scende e si ferma quando basta', () => {
  const r = SQ_BOARD3D.creaRegolatore();
  for (let i = 0; i < 200; i++) r.misura(16.7);
  assert.equal(r.livello, 0);
  // 45 ms al livello 0, 30 al livello 1, 18 al livello 2: si ferma al 2
  const costo = [45, 30, 18, 12];
  for (let i = 0; i < 300; i++) r.misura(costo[r.livello]);
  assert.equal(r.livello, 2);
});

test('creaRegolatore: se abbassare non serve (telefono bloccato a 30) torna alla resa piena e smette', () => {
  const r = SQ_BOARD3D.creaRegolatore();
  for (let i = 0; i < 300; i++) r.misura(33.3);
  assert.equal(r.livello, 0);
  assert.equal(r.fermo, true);
});

test('creaRegolatore: se nemmeno la resa minima basta lascia i corpi 3D; se non erano loro il peso, li rimette', () => {
  const r = SQ_BOARD3D.creaRegolatore();
  for (let i = 0; i < 400; i++) r.misura(r.piatte ? 20 : 70);
  assert.equal(r.piatte, true); assert.equal(r.livello, 3);
  const b = SQ_BOARD3D.creaRegolatore();
  for (let i = 0; i < 400; i++) b.misura(33.3);
  assert.equal(Boolean(b.piatte), false);
});

test('creaRegolatore: qualche fotogramma lungo isolato non abbassa la resa', () => {
  const r = SQ_BOARD3D.creaRegolatore();
  for (let i = 0; i < 200; i++) r.misura(i % 5 === 0 ? 90 : 16.7);
  assert.equal(r.livello, 0);
});

test('creaRegolatore: su un telefono molto lento bastano poche animazioni brevi per scendere', () => {
  const r = SQ_BOARD3D.creaRegolatore();
  for (let animazione = 0; animazione < 3; animazione++) {
    for (let i = 0; i < 4; i++) r.misura(120);
    r.nuovaSerie();
  }
  assert.ok(r.livello >= 1);
});

test('creaRegolatore: un telefono fermo a 30 al secondo non perde mai i corpi 3D, nemmeno per un attimo', () => {
  const r = SQ_BOARD3D.creaRegolatore();
  let sparite = 0;
  for (let i = 0; i < 600; i++) { r.misura(33.4); if (r.piatte) sparite += 1; }
  assert.equal(sparite, 0); assert.equal(r.livello, 0); assert.equal(r.fermo, true);
});
