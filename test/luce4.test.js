const test = require('node:test');
const assert = require('node:assert');
const L = require('../js/luce4.js');

test('luce viva: accesa di norma sugli strati previsti, ?luce=spenta mostra lo scontro com\'era', () => {
  assert.equal(L.attiva('', 0), true);
  assert.equal(L.attiva('?ui=aaa&luce=viva', 11), true);
  assert.equal(L.attiva('', 12), false);
  assert.equal(L.attiva('?luce=spenta', 0), false);
});

test('il fuoco trema poco: mai spento, mai un lampo, e senza salti tra due fotogrammi', () => {
  let prima = L.tremolio(0, 1);
  for (let t = 0; t < 60; t += 1 / 30) {
    const v = L.tremolio(t, 1);
    assert.ok(v > 0.8 && v < 1.15, String(v));
    assert.ok(Math.abs(v - prima) < 0.05);
    prima = v;
  }
});

test('i vetri accesi degli arredi diventano lampade: vertici vicini una sola, lontani dal campo nessuna', () => {
  const pos = [1, 1, 1, 1.1, 1.2, 1, -2, 1, 0, 9, 1, 0, 0, 1, 0];
  const lume = [255, 255, 200, 255, 0];
  const l = L.trovaLampade(pos, lume, 0.5, 5, [4, 4]);
  assert.equal(l.length, 2);
  assert.ok(Math.abs(l[0].x - 1.05) < 1e-6 && Math.abs(l[0].y - 0.55) < 1e-6);
  assert.equal(L.trovaLampade(pos, lume, 0.5, 1, [4, 4]).length, 1);
});

test('la resa scende un effetto alla volta: prima la sfocatura, poi il passaggio finale, poi le ombre delle figure', () => {
  const g = L.GRADINI;
  assert.equal(g.length, require('../js/board3d.js').LIVELLI.length);
  assert.deepEqual(g.map((x) => x.sfoca), [true, false, false, false]);
  assert.deepEqual(g.map((x) => x.finale), [true, true, false, false]);
  assert.deepEqual(g.map((x) => x.corpi), [true, true, true, false]);
});

test('riconosce la materia di un pezzo dalla sua tinta', () => {
  const tanti = (c) => Array(20).fill(c);
  assert.equal(L.riconosci(tanti([84, 73, 62])), 0);   // legno
  assert.equal(L.riconosci(tanti([116, 107, 93])), 1); // corda
  assert.equal(L.riconosci(tanti([97, 93, 88])), 2);   // pietra
  assert.equal(L.riconosci(tanti([60, 59, 57])), 3);   // ferro
  // gli angoli bui non cambiano la risposta
  assert.equal(L.riconosci([...tanti([97, 93, 88]), ...tanti([8, 5, 2])]), 2);
});

test('ogni strato ha la sua luce e ogni arredo la sua materia', () => {
  assert.equal(L.LUOGHI.length, 12);
  for (const l of L.LUOGHI) for (const v of [...l.calda, ...l.fredda]) assert.ok(v > 0 && v <= 1);
  assert.equal(L.daNome('scaffale_caduto'), 0);
  assert.equal(L.daNome('libri'), 1);
  assert.equal(L.daNome('macerie'), 2);
  assert.equal(L.daNome('gong_velato'), 3);
  assert.equal(L.daNome('teschi'), 4);
  assert.equal(L.daNome('tentacoli_bassi'), 5);
});

test('le miniature prendono la luce del luogo e la grana si spegne quando la mette il passaggio finale', () => {
  assert.match(L.LUCE_MODELLO, /chiaveF\(vPosto/);
  for (const s of [L.LUCE_MODELLO, L.LUCE_FIGURA, L.LUCE_SCENA(true, null), L.LUCE_SCENA(false, null)]) {
    assert.match(s, /\*uGrana/);
    assert.ok(!s.includes('undefined') && !s.includes('NaN'));
  }
  assert.match(L.GLSL, /uniform float uGrana;/);
});

test('HDR: gli shader non schiacciano la luce, la curva arriva una volta sola e lascia stare i colori normali', () => {
  for (const s of [L.LUCE_SCENA(true, null), L.LUCE_SCENA(false, null), L.LUCE_FIGURA, L.LUCE_MODELLO, L.LUCE_CORPO, L.LUCE_FISICA, L.LUCE_ACQUA]) {
    assert.match(s, /esciF\(ariaF\(/);
    assert.ok(!s.includes('curvaF') && !s.includes('undefined') && !s.includes('NaN'));
  }
  assert.match(L.FISICA, /if\(m<\.7\)return x/);
});

test('ogni strato ha luce del luogo, lumi e umidità; i lumi sono tanti quanti i canali delle ombre cotte', () => {
  for (const l of L.LUOGHI) {
    assert.ok(l.chiave.length === 3 && l.chiave.every((v) => v > 0 && v <= 1), l.nome);
    assert.ok(l.forza > 0 && l.lumi > 0 && l.bagnato >= 0 && l.bagnato <= 1, l.nome);
  }
  assert.equal(L.LAMPADE, 4);
  assert.equal(L.FUOCHI, L.LAMPADE + 2);
});

test('chi guarda: nessuno shader della luce usa cameraPosition, che three lascia a zero nei materiali Lambert', () => {
  for (const c of [L.GLSL, L.FISICA, L.LUCE_SCENA(true, null), L.LUCE_SCENA(false, null), L.LUCE_FIGURA, L.LUCE_MODELLO, L.LUCE_CORPO, L.LUCE_FISICA, L.LUCE_ACQUA]) assert.ok(!/cameraPosition/.test(String(c).replace(/\/\/.*/g, '')));
  assert.ok(L.GLSL.includes('#define OCCHIO'));
});

test('ogni segno del suolo scelto da materiali4 esiste nello shader', () => {
  const M = require('../js/materiali4.js');
  for (const s of M.SUOLI.filter((x) => x.segno)) {
    const c = L.LUCE_SCENA(true, { due: s.suolo.length > 1, pezze: s.pezze || null, segno: s.segno });
    assert.ok(c.length > L.LUCE_SCENA(true, { due: s.suolo.length > 1, pezze: s.pezze || null }).length + 200, s.segno);
  }
});
