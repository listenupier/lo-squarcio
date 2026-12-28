const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), path = require('path');
const C = require('../js/corpo3d.js'), G = require('../js/gesti4.js');
const K3 = require('../js/colpi3d.js');
const qui = (f) => path.join(__dirname, '..', f), buf = (f) => { const b = fs.readFileSync(qui(f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const lontano = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mass = (a) => a.reduce((x, y) => Math.max(x, y), 0);
const chi = C.CHI.borin;

test('Borin: file coerente e leggero', () => {
  const b = buf(chi.file + '.bin'), d = C.leggi(b);
  assert.ok(b.byteLength + fs.statSync(qui(chi.file + '.webp')).size < 1.6e6);
  assert.ok(d.v < 65536 && mass(d.ind) < d.v && d.corpo < d.i);
  assert.ok(mass(d.quali) < C.NOMI.length);
  for (let v = 0; v < d.v; v++) assert.equal(d.pesi[v * 4] + d.pesi[v * 4 + 1] + d.pesi[v * 4 + 2] + d.pesi[v * 4 + 3], 255);
});
test('le ossa non si allungano mai, in nessuna mossa', () => {
  const pose = [C.riposo(0), C.riposo(2500)];
  for (let i = 0; i < 20; i++) pose.push(C.cammina(i / 20, 0.8), C.preso(i * 45, 1, 0.1, 0.2), C.para(i / 20), C.caduta(i * 75), C.rialzata(i * 140, 0, 0), C.colpoVero(i * 75, C.avanza(i * 75) * 0.5, 0.5));
  for (const p of pose) {
    const { P, R } = C.scheletro(p, chi);
    for (const n of C.NOMI) {
      const [padre, q] = C.OSSA[n];
      assert.ok(R[n].every(Number.isFinite), n);
      if (padre) assert.ok(Math.abs(lontano(P[n], P[padre]) - lontano(q, C.OSSA[padre][1])) < 0.012, n);
    }
  }
});
test('camminando il piede a terra non scivola: arretra quanto il corpo avanza', () => {
  const passo = 0.8, t0 = 0.05, t1 = 0.2, z = (c) => C.scheletro(C.cammina(c, passo), chi).P.piedeD[2];
  const S = Math.min(0.3, passo * 0.42);
  assert.ok(Math.abs((z(t0) - z(t1)) - S * (t1 - t0) / 0.42) < 0.01);
});
test('nel colpo l\'ascia cala veloce, il colpo arriva quando lo dice il gesto, e alla fine si torna in posa', () => {
  assert.equal(Math.round(G.GESTI.colpo3d.colpo * G.GESTI.colpo3d.ms), C.COLPO.impatto);
  assert.equal(G.GESTI.colpo3d.ms, C.COLPO.ms);
  const testa = (ms) => { const m = new Array(16); C.matriceArma(C.scheletro(C.colpoVero(ms, 0, 0), chi), chi, 'D', 1 / chi.metri, m); return [m[12] + m[4] * 0.5, m[13] + m[5] * 0.5, m[14] + m[6] * 0.5]; };
  const v = (a, b) => lontano(testa(a), testa(b)) / (b - a);
  assert.ok(testa(430)[1] > 0.35, 'in alto a fine carica');
  assert.ok(testa(700)[1] < -0.1, 'in basso dopo il colpo');
  assert.ok(v(500, 550) > 4 * v(150, 300) || v(500, 550) > 0.006);
  assert.ok(v(580, 620) < v(500, 550) / 4, 'fermo sul bersaglio');
  const a = {}, fine = C.mossa({ now: 5000, seme: 1, gesto: { nome: 'colpo3d', ms: 1499, t: 0.999, avanti: 0, dMax: 0.5 } }, a), r = C.mossa({ now: 5000, seme: 1 }, {});
  assert.ok(lontano(fine.manoD.a, r.manoD.a) < 0.05);
});
test('le armi rifatte hanno un modello intero per grado, con metallo e rilievo', () => {
  for (const id of C.RIFATTE) for (let g = 0; g < 4; g++) {
    const a = C.leggiArma(buf('art/armi3d/' + C.fileArma(id, g) + '.glb'));
    assert.deepEqual(Object.keys(a.parti), ['arma']);
    assert.equal(Boolean(a.presa2), require('../js/dnd5e/data5e.js').ARMI[id].proprieta.includes('due_mani'), id);
    assert.deepEqual(Object.keys(a.foto), g > 1 ? ['colore', 'rilievo', 'orm', 'luce'] : ['colore', 'rilievo', 'orm']);
  }
  assert.equal(C.fileArma('ascia_bipenne', 2), 'ascia_bipenne');
});
test('le armi 3D si leggono e i gradi si sommano', () => {
  for (const id of ['ascia_bipenne']) {
    const a = C.leggiArma(buf('art/armi3d/' + id + '.glb'));
    assert.deepEqual(Object.keys(a.parti).sort(), ['arma', 'grado1', 'grado2', 'grado3']);
    assert.ok(a.foto.colore.dati.byteLength > 1000);
    assert.ok(a.presa2);
  }
  assert.equal(C.armaDi({ id: 'inesistente', grado: 9 }).id, 'ascia_battaglia');
  assert.equal(C.armaDi({ id: 'spadone', grado: 9 }).grado, 3);
});
test('chi cade resta steso, si rialza senza scatti e finisce in guardia', () => {
  const alto = (p) => C.scheletro(p, chi).P.testa[1];
  assert.ok(alto(C.caduta(0)) > 0.1 && alto(C.caduta(5000)) < -0.25);
  assert.deepEqual(C.caduta(5000), C.caduta(9000));
  const fine = C.scheletro(C.rialzata(C.RIALZA.ms, 0, 0), chi).P, r = C.scheletro(C.attesa(0, 0), chi).P;
  for (const n of ['testa', 'manoD', 'piedeS']) assert.ok(lontano(fine[n], r[n]) < 0.02, n);
  for (const f of [C.caduta, (t) => C.rialzata(t, 0, 0)]) for (let t = 0; t < 2780; t += 16) assert.ok(lontano(C.scheletro(f(t), chi).P.testa, C.scheletro(f(t + 16), chi).P.testa) < 0.085, 'scatto a ' + t);
});
test('con un arma a due mani la sinistra sta davvero sul manico', () => {
  const c2 = { ...chi, presa2: [0, -0.35, 0] };
  for (const p of [C.mossa({ now: 0, seme: 0, due: true }, {}), C.colpoVero(330, 0, 0), C.colpoVero(560, 0, 0)]) {
    const sk = C.scheletro(p, c2), m = new Array(16), s = new Array(16);
    C.matriceArma(sk, c2, 'D', 1 / c2.metri, m); C.matriceArma(sk, c2, 'S', 1 / c2.metri, s);
    const q = [m[12] - m[4] * 0.35, m[13] - m[5] * 0.35, m[14] - m[6] * 0.35];
    assert.ok(lontano(q, [s[12], s[13], s[14]]) < 0.03);
  }
});
test('le stesse mosse valgono per un corpo con altre misure: ossa intere, piedi a terra', () => {
  const alto = { bacino: 0.03, busto: 0.1, testa: 0.36, manto: 0.3, braccio: 0.3, avamb: 0.12, mano: -0.02, coscia: 0.01, gamba: -0.24, piede: -0.455 }, lato = { braccio: 0.1, avamb: 0.16, mano: 0.2, coscia: 0.055, gamba: 0.055, piede: 0.055 };
  const ossa = Object.fromEntries(C.NOMI.map((n) => { const k = n.replace(/[DS]$/, ''); return [n, [C.OSSA[n][0], [(lato[k] || 0) * (n.endsWith('D') ? -1 : 1), alto[k], 0]]]; }));
  const lui = { ...chi, ossa, gambe: 1.82 };
  for (const p of [C.attesa(0), C.colpoVero(560, 0.1, 0.2), C.preso(200, 1, 0.1, 0.14), C.para(0.3), C.caduta(3000), C.corri(0.3, 0.8)]) {
    const { P } = C.scheletro(p, lui);
    for (const n of C.NOMI) if (ossa[n][0]) assert.ok(Math.abs(lontano(P[n], P[ossa[n][0]]) - lontano(ossa[n][1], ossa[ossa[n][0]][1])) < 0.02, n);
    for (const n of C.NOMI) assert.ok(P[n][1] > -0.55, n + ' sotto il pavimento');
  }
  assert.ok(C.scheletro(C.caduta(3000), lui).P.testa[1] < -0.2, 'a terra è steso');
});
test('ogni colpo tiene le ossa intere e i piedi a terra, e finisce nella guardia da cui è partito', () => {
  for (const nome of ['taglio', 'affondo', 'ampio', 'arco', 'magia']) {
    const due = nome === 'ampio', fine = K3[nome].ms || C.COLPO.ms;
    for (let t = 0; t <= fine; t += 20) {
      const { P } = C.scheletro(C.colpoDi(nome, t, 0, 0.3, due), chi);
      for (const n of C.NOMI) { const [padre, q] = C.OSSA[n]; assert.ok(P[n].every(Number.isFinite) && P[n][1] > -0.5, nome + n + t); if (padre) assert.ok(Math.abs(lontano(P[n], P[padre]) - lontano(q, C.OSSA[padre][1])) < 0.012, nome + ' ' + n + ' ' + t); }
    }
    const a = C.scheletro(C.colpoDi(nome, 0, 0, 0.3, due), chi).P, z = C.scheletro(C.colpoDi(nome, fine, 0, 0.3, due), chi).P;
    assert.ok(lontano(a.manoD, z.manoD) < 0.01, nome);
  }
  for (const t of [0, 100, 250, 500, 760]) { const { P } = C.scheletro(C.schiva(t, 0.1, 0.2), chi); assert.ok(P.testa.every(Number.isFinite)); }
});
