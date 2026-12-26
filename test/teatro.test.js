'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const T = require('../js/teatro.js'), R = require('../js/content/teatro_v2.js');
const { carica } = require('../scripts/controlla-contenuti.js');
const scene = Object.values(carica().scene), perId = new Map(scene.map((s) => [s.id, s]));

test('il verbo della scelta decide che cosa si vede', () => {
  const casi = { 'Passate dietro la guardia': 'dietro', 'Passate alle sue spalle in silenzio': 'dietro', 'Passate davanti alla guardia': 'davanti',
    'Restate nascosti e ascoltate': 'nasconde', 'Restate in silenzio': 'aspetta', 'Chiedete come si chiama': 'parla', 'Avvicinatevi alla cassa': 'avvicina',
    'Bruciate il frammento': 'brucia', 'Colpite per primi': 'colpisce', 'Lasciate il diario dov\'è': 'lascia', 'Tirate dritto verso le scale': 'va', 'Leggete il registro': 'esamina', '{eroe} mette mano alla gru': 'esamina' };
  for (const [t, atto] of Object.entries(casi)) assert.equal(T.attoDi(t), atto, t);
});

test('ogni scelta della campagna ha la sua azione, e non sono tutte uguali', () => {
  const conta = {}; let n = 0;
  for (const s of scene) for (const o of s.scelte || []) { const a = T.attoScelta(s.id, s.scelte, o.t); assert.ok(T.ATTI.includes(a), s.id + ': ' + a); conta[a] = (conta[a] || 0) + 1; n++; }
  assert.ok(conta.esamina / n < 0.45, `troppe scelte senza un verbo riconosciuto: ${conta.esamina} su ${n}`);
});

test('la regia parla di scene, scelte, azioni e disegni che esistono', () => {
  for (const [id, r] of Object.entries(R.SCENE)) {
    const s = perId.get(id); assert.ok(s, 'scena inesistente ' + id);
    if (r.chi) assert.ok(R.FIGURE[r.chi], id + ': figura inesistente ' + r.chi);
    for (const [i, a] of Object.entries(r.atti || {})) { assert.ok(s.scelte[i], `${id}: scelta ${i}`); assert.ok(T.ATTI.includes(a), id + ': ' + a); }
  }
  for (const f of Object.values(R.FIGURE)) assert.ok(fs.existsSync(path.join(__dirname, '../art', f.file + '.webp')), f.file);
});

test('da uno a otto eroi stanno a sinistra, ognuno al suo posto', () => {
  for (let n = 1; n <= 8; n++) {
    const p = T.posti(n); assert.equal(p.length, n);
    assert.ok(p.every((a) => a.x >= 5 && a.x <= 50), JSON.stringify(p));
    assert.equal(new Set(p.map((a) => a.x + '|' + a.z)).size, n);
  }
});

test('riuscita e fallimento si vedono diversi e l\'azione finisce sempre', () => {
  const L = { npc: { x: 70, z: 0.2 }, punto: { x: 58, z: 0.5 } };
  for (const a of T.ATTI) {
    const si = T.copione(a, true, L), no = T.copione(a, false, L);
    assert.notDeepEqual(si, no, a); assert.ok(si.length);
    for (const P of [si, no]) assert.ok(T.durata(P, 8) > 1000 && T.durata(P, 8) < 9000, a + ' ' + T.durata(P, 8));
  }
});

test('chi passa dietro resta più lontano del personaggio e, se riesce, esce dall\'altra parte', () => {
  const L = { npc: { x: 70, z: 0.2 }, punto: { x: 58, z: 0.5 } }, m = T.copione('dietro', true, L).filter((p) => p.a);
  assert.ok(m.every((p) => p.a.z > L.npc.z)); assert.ok(m.at(-1).a.x > 100);
  assert.ok(T.copione('dietro', false, L).filter((p) => p.a).at(-1).a.x < L.npc.x);
});

test('un punto del disegno segue il fondo quando il palco è stretto', () => {
  assert.equal(T.sulPalco(50, 470, 390), 50);
  assert.ok(T.sulPalco(60, 470, 390) > 60);
  assert.equal(T.sulPalco(60, 844, 390), 60);
});
