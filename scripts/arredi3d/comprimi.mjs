/* Stringe la geometria dei file di art/arredi con meshoptimizer 1.3.0 (MIT, meshopt_encoder.mjs accanto a questo file). Senza perdite:
   dopo aver scritto rilegge tutto e controlla che ogni triangolo sia identico. La legge sciogli() in js/arredi3d.js.
   node scripts/arredi3d/comprimi.mjs file.js ...            stringe sul posto (un file già stretto resta com'è)
   node scripts/arredi3d/comprimi.mjs --dati file.js         scrive su uscita i dati com'erano prima di stringerli (per scripts/asset/unisci.py) */
import fs from 'fs';
import { createRequire } from 'module';
import { MeshoptEncoder as E } from './meshopt_encoder.mjs';
const A = createRequire(import.meta.url)('../../js/arredi3d.js');
await Promise.all([E.ready, A.pronto3d()]);
const PASSO = A.PASSO_VERTICE, allinea = (n) => (4 - (n % 4)) % 4;

function apri(f) {
  const s = fs.readFileSync(f, 'utf8'), i = s.search(/\]=\{"/) + 2, j = s.lastIndexOf('})(typeof');
  return { testa: s.slice(0, i), d: JSON.parse(s.slice(i, j)), coda: s.slice(j) };
}
/* i triangoli in ordine, con tutti i dati di ogni angolo: due file uguali qui sono uguali sullo schermo */
const angoli = (m) => Array.from(m.ind, (v) => [m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2], m.uv[v * 2], m.uv[v * 2 + 1], m.nor[v * 3], m.nor[v * 3 + 1], m.nor[v * 3 + 2], m.lume[v]].join());
const triangoli = (m) => { const a = angoli(m), t = []; for (let i = 0; i < a.length; i += 3) { const k = [a[i], a[i + 1], a[i + 2]], g = k.indexOf(k.reduce((x, y) => (y < x ? y : x))); t.push(k[g] + ';' + k[(g + 1) % 3] + ';' + k[(g + 2) % 3]); } return t.sort(); };

function stringi(f) {
  const { testa, d, coda } = apri(f);
  if (d.forma) { console.log(f, 'già stretto'); return; }
  const parti = [], prima = A.sciogli(d);
  const modelli = prima.map((m, k) => {
    const [posto, n] = E.reorderMesh(Uint32Array.from(m.ind), true, true), b = new Uint8Array(n * PASSO), vista = new DataView(b.buffer);
    for (let v = 0; v < m.v; v++) {
      if (!(posto[v] < n)) continue; // un vertice che nessun triangolo usa
      const o = posto[v] * PASSO;
      for (let q = 0; q < 3; q++) { vista.setInt16(o + q * 2, m.pos[v * 3 + q], true); vista.setInt8(o + 10 + q, m.nor[v * 3 + q]); }
      vista.setUint16(o + 6, m.uv[v * 2], true); vista.setUint16(o + 8, m.uv[v * 2 + 1], true); vista.setUint8(o + 13, m.lume[v]);
    }
    const ind = new Uint32Array(m.ind);
    for (let i = 0; i < ind.length; i++) ind[i] = posto[ind[i]];
    const cv = E.encodeVertexBuffer(b, n, PASSO), ci = E.encodeIndexBuffer(new Uint8Array(ind.buffer), ind.length, 4);
    parti.push(cv, ci);
    return { ...d.modelli[k], v: n, cv: cv.length, ci: ci.length };
  });
  const nuovo = { ...d, forma: 'meshopt1', modelli, geo: Buffer.concat(parti).toString('base64') };
  A.sciogli(nuovo).forEach((m, k) => { const a = triangoli(m), b = triangoli(prima[k]); if (a.length !== b.length || a.some((x, i) => x !== b[i])) throw new Error(f + ': ' + m.n + ' cambia, non scrivo'); });
  fs.writeFileSync(f, testa + JSON.stringify(nuovo) + coda);
  console.log(f, 'geometria', d.geo.length >> 10, '->', nuovo.geo.length >> 10, 'KB');
}
function comeprima(f) {
  const { d } = apri(f);
  if (!d.forma) return d;
  const parti = [], byte = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
  for (const m of A.sciogli(d)) parti.push(byte(m.pos), byte(m.uv), byte(m.nor), byte(m.lume), Buffer.alloc(allinea(m.v * 14)), byte(m.ind), Buffer.alloc(allinea(m.i * 2)));
  const { forma, ...resto } = d;
  return { ...resto, modelli: d.modelli.map(({ cv, ci, ...m }) => m), geo: Buffer.concat(parti).toString('base64') };
}
const [primo, ...altri] = process.argv.slice(2);
if (primo === '--dati') process.stdout.write(JSON.stringify(comeprima(altri[0])));
else [primo, ...altri].forEach(stringi);
