/* Alleggerisce i modelli liberi (Poly Haven, CC0) e li mette in un pacchetto solo per js/arredo-stanze4.js.
   Uso: node alleggerisci.mjs <cartella dei modelli> <cartella con node_modules/meshoptimizer> <uscita>
   Scrive <uscita>/arredi.bin e /tmp/stanze-slot.json, che serve a foglio.py. La semplificazione sceglie fra i vertici
   già esistenti, quindi le coordinate dei colori restano esatte. */
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [, , MODELLI, MOD, FUORI] = process.argv;
const { MeshoptSimplifier: S } = await import(pathToFileURL(path.join(MOD, 'node_modules/meshoptimizer/index.js')));
await S.ready;
const conf = JSON.parse(fs.readFileSync(new URL('./pezzi.json', import.meta.url))), LATO = conf.lato, BORDO = 3;
const TIPI = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, QUANTI = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const mul = (a, b) => { const o = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let t = 0; for (let k = 0; k < 4; k++) t += a[k * 4 + r] * b[c * 4 + k]; o.push(t); } return o; };
function matrice(n) {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [a, b, c] = n.scale || [1, 1, 1], [p, q, r] = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0, 2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, p, q, r, 1];
}
function leggi(dir) {
  const g = JSON.parse(fs.readFileSync(path.join(dir, 'a.gltf'))), buf = g.buffers.map((b) => fs.readFileSync(path.join(dir, decodeURIComponent(b.uri)))), gruppi = new Map();
  const acc = (i) => {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], T = TIPI[a.componentType], q = QUANTI[a.type], b = buf[v.buffer], passo = v.byteStride || q * T.BYTES_PER_ELEMENT, o = new T(a.count * q);
    for (let k = 0; k < a.count; k++) { const da = b.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0) + k * passo; o.set(new T(b.buffer.slice(da, da + q * T.BYTES_PER_ELEMENT)), k * q); }
    return o;
  };
  const giro = (i, m) => {
    const n = g.nodes[i], w = mul(m, matrice(n));
    if (n.mesh !== undefined) for (const p of g.meshes[n.mesh].primitives) {
      const mat = g.materials[p.material];
      if (mat.alphaMode === 'BLEND') continue; // vetri
      const foto = g.images[g.textures[mat.pbrMetallicRoughness.baseColorTexture.index].source].uri;
      if (!gruppi.has(foto)) gruppi.set(foto, { foto, pos: [], nor: [], uv: [], ind: [] });
      const o = gruppi.get(foto), base = o.pos.length / 3, P = acc(p.attributes.POSITION), N = acc(p.attributes.NORMAL), U = acc(p.attributes.TEXCOORD_0);
      for (let k = 0; k < P.length; k += 3) {
        const [x, y, z] = [P[k], P[k + 1], P[k + 2]], [a, b, c] = [N[k], N[k + 1], N[k + 2]];
        for (let r = 0; r < 3; r++) o.pos.push(w[r] * x + w[4 + r] * y + w[8 + r] * z + w[12 + r]);
        const v = [0, 1, 2].map((r) => w[r] * a + w[4 + r] * b + w[8 + r] * c), l = Math.hypot(...v) || 1; o.nor.push(...v.map((t) => t / l));
      }
      for (const t of U) o.uv.push(t); for (const t of acc(p.indices)) o.ind.push(t + base);
    }
    for (const f of n.children || []) giro(f, w);
  };
  for (const i of g.scenes[g.scene || 0].nodes) giro(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  return [...gruppi.values()].map(riporta);
}
/* foto ripetute: ogni triangolo torna nel primo riquadro, i vertici di confine si sdoppiano */
function riporta(q) {
  const o = { foto: q.foto, pos: [], nor: [], uv: [], ind: [] }, gia = new Map();
  for (let i = 0; i < q.ind.length; i += 3) {
    const t = [q.ind[i], q.ind[i + 1], q.ind[i + 2]], g = [0, 1].map((k) => Math.floor((q.uv[t[0] * 2 + k] + q.uv[t[1] * 2 + k] + q.uv[t[2] * 2 + k]) / 3));
    for (const v of t) {
      const c = v + '|' + g;
      if (!gia.has(c)) { gia.set(c, o.pos.length / 3); for (let k = 0; k < 3; k++) { o.pos.push(q.pos[v * 3 + k]); o.nor.push(q.nor[v * 3 + k]); } o.uv.push(q.uv[v * 2] - g[0], q.uv[v * 2 + 1] - g[1]); }
      o.ind.push(gia.get(c));
    }
  }
  return o;
}
// i riquadri del foglio: prima i grandi, a file
const richieste = [];
const dati = Object.entries(conf.pezzi).map(([nome, c]) => { const gr = leggi(path.join(MODELLI, c.da)); gr.forEach((q, i) => richieste.push({ nome, i, lato: i ? c.slot / 2 : c.slot, foto: c.foto ? 'materiale:' + c.foto : path.join(MODELLI, c.da, q.foto) })); return { nome, c, gr }; });
richieste.sort((a, b) => b.lato - a.lato);
{ let q = 0; for (const r of richieste) { const u = (r.lato / 128) ** 2; const m = q; let x = 0, y = 0; for (let b = 0; b < 8; b++) { x |= ((m >> (2 * b)) & 1) << b; y |= ((m >> (2 * b + 1)) & 1) << b; } r.x = x * 128; r.y = y * 128; q += u; } if (q > (LATO / 128) ** 2) throw new Error('foglio pieno: ' + q); }
const testa = { lato: LATO, pezzi: {} }, POS = [], NOR = [], UV = [], IND = [], MAT = [];
for (const { nome, c, gr } of dati) {
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9]; for (const q of gr) q.pos.forEach((v, i) => { min[i % 3] = Math.min(min[i % 3], v); max[i % 3] = Math.max(max[i % 3], v); });
  const k = c.alto ? c.alto / (max[1] - min[1]) : c.largo / Math.max(max[0] - min[0], max[2] - min[2]), ky = c.basso ? c.basso / (max[1] - min[1]) : k, tutti = gr.reduce((t, q) => t + q.ind.length, 0), v0 = POS.length / 3, i0 = IND.length;
  gr.forEach((q, i) => {
    const s = richieste.find((r) => r.nome === nome && r.i === i), n = q.pos.length / 3, P = new Float32Array(q.pos), A = new Float32Array(n * 5);
    for (let v = 0; v < n; v++) { A.set(q.nor.slice(v * 3, v * 3 + 3), v * 5); A[v * 5 + 3] = q.uv[v * 2]; A[v * 5 + 4] = q.uv[v * 2 + 1]; }
    const meta = Math.max(12, Math.round((c.tri * 3 * q.ind.length) / tutti / 3) * 3), tieni = new Uint32Array(q.ind);
    let [ind] = q.ind.length > meta ? S.simplifyWithAttributes(tieni, P, 3, A, 5, [0.3, 0.3, 0.3, 0.6, 0.6], null, meta, 1, ['Prune']) : [tieni];
    if (ind.length < meta * 0.6) [ind] = S.simplifyWithAttributes(tieni, P, 3, A, 5, [0.3, 0.3, 0.3, 0.6, 0.6], null, meta, 1, []); // tanti pezzi piccoli: «Prune» li toglierebbe tutti
    if (ind.length > meta * 1.3) [ind] = S.simplify(tieni, P, 3, meta, 1, ['Permissive']);
    if (ind.length > meta * 1.3) [ind] = S.simplifySloppy(tieni, P, 3, null, meta, 1);
    const nuovo = new Map(), l = (s.lato - BORDO * 2) / LATO;
    let fuori = 0;
    for (const v of ind) {
      if (!nuovo.has(v)) {
        nuovo.set(v, POS.length / 3);
        POS.push((P[v * 3] - (min[0] + max[0]) / 2) * k, (P[v * 3 + 1] - min[1]) * ky, (P[v * 3 + 2] - (min[2] + max[2]) / 2) * k); NOR.push(...q.nor.slice(v * 3, v * 3 + 3)); MAT.push(c.materia);
        let a = q.uv[v * 2], b = q.uv[v * 2 + 1]; if (a < -0.01 || a > 1.01 || b < -0.01 || b > 1.01) fuori++;
        a = Math.min(1, Math.max(0, a)); b = Math.min(1, Math.max(0, b));
        UV.push((s.x + BORDO) / LATO + a * l, 1 - ((s.y + BORDO) / LATO + b * l));
      }
      IND.push(nuovo.get(v) - v0);
    }
    if (fuori) console.log('  attenzione,', nome, fuori, 'coordinate fuori dal riquadro');
  });
  const v = POS.length / 3 - v0; if (v > 65535) throw new Error(nome);
  testa.pezzi[nome] = { v0, v, i0, i: IND.length - i0, m: [0, 1, 2].map((a) => +((max[a] - min[a]) * (a === 1 ? ky : k)).toFixed(3)) };
  console.log(nome.padEnd(10), String(tutti / 3).padStart(7), '→', (IND.length - i0) / 3, testa.pezzi[nome].m.join(' × '));
}
testa.v = POS.length / 3; testa.i = IND.length;
let h = Buffer.from(JSON.stringify(testa)); h = Buffer.concat([h, Buffer.alloc((4 - (h.length + 4) % 4) % 4, 32)]);
const n4 = Buffer.alloc(4); n4.writeUInt32LE(h.length);
const b = (T, a, f) => Buffer.from(T.from(a, f).buffer), pari = (x) => Buffer.concat([x, Buffer.alloc((4 - x.length % 4) % 4)]);
fs.writeFileSync(path.join(FUORI, 'arredi.bin'), Buffer.concat([n4, h, pari(b(Int16Array, POS, (x) => Math.round(x * 12000))), pari(b(Uint16Array, UV, (x) => Math.round(x * 65535))), pari(b(Uint16Array, IND, (x) => x)), pari(b(Int8Array, NOR, (x) => Math.round(x * 127))), pari(b(Uint8Array, MAT, (x) => x))]));
fs.writeFileSync('/tmp/stanze-slot.json', JSON.stringify({ lato: LATO, slot: richieste }));
console.log('in tutto', testa.i / 3, 'triangoli,', testa.v, 'vertici');
