/* I GLB delle armi per i personaggi 3D: il lettore del gioco capisce solo questo formato (vedi scripts/oggetti3d/armi_glb.py e, per le armi rifatte, ascia_viva.py). */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const D5 = require('../js/dnd5e/data5e.js');
const DIR = path.join(__dirname, '..', 'art', 'armi3d'), K = require('../js/corpo3d.js');

function leggi(f) {
  const b = fs.readFileSync(f), n = b.readUInt32LE(12), g = JSON.parse(b.subarray(20, 20 + n)), dati = b.subarray(28 + n);
  assert.equal(b.readUInt32LE(0), 0x46546c67); assert.equal(b.readUInt32LE(8), b.length);
  const acc = (i) => {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], k = { SCALAR: 1, VEC2: 2, VEC3: 3 }[a.type], o = v.byteOffset, r = [];
    for (let j = 0; j < a.count * k; j++) r.push(a.componentType === 5123 ? dati.readUInt16LE(o + j * 2) : dati.readFloatLE(o + j * 4));
    return r;
  };
  return { g, acc, peso: b.length };
}

for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.glb'))) {
  test('arma 3D ' + f, () => {
    const rifatta = /_[0-3]\.glb$/.test(f), id = f.slice(0, rifatta ? -6 : -4), { g, acc, peso } = leggi(path.join(DIR, f)), nodi = g.nodes.map((n) => n.name);
    const base = D5.ARMI[K.baseDi(id)], unica = K.baseDi(id) !== id;   // le armi uniche hanno due forme e si tengono come l'arma base
    assert.ok(base, 'arma sconosciuta: ' + id);
    assert.equal(g.materials.length, 1);
    if (!rifatta) assert.ok(!g.extensionsUsed && g.images.length === 1);
    assert.ok(peso < (rifatta ? 520 : 260) * 1024, 'pesa ' + peso);
    for (const n of rifatta ? ['arma'] : ['arma', 'grado1', 'grado2', 'grado3']) assert.ok(nodi.includes(n), 'manca ' + n);
    assert.equal(nodi.includes('presa2'), base.proprieta.includes('due_mani'), 'presa2 solo per le armi a due mani');
    let tri = 0;
    for (const m of g.meshes) {
      const p = m.primitives[0], P = acc(p.attributes.POSITION), N = acc(p.attributes.NORMAL), I = acc(p.indices); let storti = 0; tri += I.length / 3;
      for (let i = 0; i < I.length; i += 3) {
        const [a, b, c] = [0, 1, 2].map((k) => P.slice(I[i + k] * 3, I[i + k] * 3 + 3)), u = b.map((x, k) => x - a[k]), v = c.map((x, k) => x - a[k]);
        const q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], n = N.slice(I[i] * 3, I[i] * 3 + 3);
        if (Math.hypot(...q) > 1e-9 && q[0] * n[0] + q[1] * n[1] + q[2] * n[2] < 0) storti++;
        if (m.name === 'grado2') assert.ok(q[0] * a[0] > 0, 'un segno guarda verso l\'interno');
      }
      assert.equal(storti, 0, m.name + ': facce girate al contrario');
    }
    assert.ok(tri <= (unica ? 7500 : rifatta ? 6500 : 1500), tri + ' triangoli');
  });
}
