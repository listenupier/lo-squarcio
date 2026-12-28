'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const V = require('../js/arredi-stanze.js'), E3 = require('../js/esplora3d.js'), ES = require('../js/dnd5e/esplora5e.js'), { LUOGHI } = require('../js/content/esplora_v2.js');
const file = (f) => path.join(__dirname, '../art/stanze', f);
const b = fs.readFileSync(file('arredi.bin')), d = V.leggi(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
const mappa = ES.mappaDi('cantina_ferri'), L = LUOGHI.cantina_ferri;
const tutte = [...new Set(mappa.stanze.flatMap((r) => [...r]).filter((k) => /[a-z]/.test(k)))];
const stato = (scoperte, coperte = []) => ({ scoperte, porte: [], coperte });

test('ogni ricetta usa pezzi che esistono, e ogni pezzo ha forma e provenienza', () => {
  const fonti = JSON.parse(fs.readFileSync(file('fonti.json'))).pezzi;
  for (const [f, r] of Object.entries(V.RICETTE)) for (const [nome] of r) assert.ok(d.pezzi[nome], f + ': ' + nome);
  for (const [n, p] of Object.entries(d.pezzi)) { assert.ok(p.i >= 100 * 3, n + ' è sparito alleggerendolo'); assert.ok(fonti[n], n); }
});
test('gli oggetti restano nelle loro caselle e non coprono la fila dietro', () => {
  for (const f of Object.keys(V.RICETTE)) {
    const g = V.monta(d, [{ forma: f, x: 0, z: 0 }]), largo = f === 'registri' || f === 'grata' ? 1 : 0.5;
    for (let i = 0; i < g.pos.length; i += 3) {
      assert.ok(Math.abs(g.pos[i]) <= largo + 0.06, `${f} esce di lato: ${g.pos[i]}`);
      assert.ok(Math.abs(g.pos[i + 2]) <= 0.56, `${f} esce in profondità: ${g.pos[i + 2]}`);
      assert.ok(g.pos[i + 1] >= -0.08 && g.pos[i + 1] <= 1.12, `${f} in altezza: ${g.pos[i + 1]}`);
    }
  }
});
test('nelle stanze chiuse non c\'è niente; le caselle piene hanno il loro riparo', () => {
  assert.equal(V.elenco(mappa, L, stato([])).length, 0);
  const una = V.elenco(mappa, L, stato(['a'])), z0 = 7 - (mappa.rows - 1) / 2;
  assert.ok(una.length && una.every((c) => c.z >= z0 && c.x < 5 - (mappa.cols - 1) / 2 + 0.01));
  const cose = V.elenco(mappa, L, stato(tutte)), prese = new Set([...L.punti, ...(L.scelte || []), ...(L.persone || []), ...(L.paure || []), ...(L.enigmi || []).filter((q) => q.forma), L.meta, L.botola].filter(Boolean).flatMap((p) => p.celle || [p]).map((q) => q.x + ',' + q.y));
  let piene = 0;
  mappa.celle.forEach((r, y) => r.forEach((v, x) => { if (v === 1 && /[a-z]/.test(mappa.stanze[y][x]) && !prese.has(x + ',' + y)) piene++; }));
  assert.equal(cose.filter((c) => c.riparo).length, piene);
});
test('ciò che è stato coperto con un telo non mostra più il modello', () => {
  const p = L.paure.find((q) => V.RICETTE[q.forma]);
  if (p) assert.equal(V.elenco(mappa, L, stato(tutte, [p.id])).length, V.elenco(mappa, L, stato(tutte)).length - 1);
});
test('tutto il luogo scoperto pesa poco: triangoli e file', () => {
  const g = V.monta(d, V.elenco(mappa, L, stato(tutte)));
  assert.ok(g.ind.length / 3 < 45000, g.ind.length / 3 + ' triangoli');
  assert.ok(b.length + fs.statSync(file('arredi.webp')).size < 1e6);
  assert.ok(g.ind.every((i) => i < g.pos.length / 3) && g.pos.every(Number.isFinite));
});
test('con i modelli i blocchi si fanno da parte, senza lasciano tutto com\'era', () => {
  const l = stato(tutte), senza = E3.costruisci(mappa, l, null).ind.length, con = E3.costruisci(mappa, l, V).ind.length;
  assert.ok(con < senza);
  for (const f of Object.keys(E3.RESTI)) assert.ok(V.RICETTE[f] && E3.FORME[f], f);
});
