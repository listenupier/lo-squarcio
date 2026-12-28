/* Stringe la geometria di un pezzo di art/persona3d/pezzi con meshoptimizer 1.3.0 (lo stesso compressore degli arredi). Senza perdite:
   prima di scrivere rilegge e controlla che ogni numero sia identico. Lo legge leggiPezzo() in js/persona3d.js, insieme ai file com'erano.
   node scripts/personaggi3d/comprimi.mjs file.bin ...            stringe sul posto (un file già stretto resta com'è)
   node scripts/personaggi3d/comprimi.mjs --prima file.bin > x    ridà il file com'era */
import fs from 'fs';
import { createRequire } from 'module';
import { MeshoptEncoder as E } from '../arredi3d/meshopt_encoder.mjs';
const P = createRequire(import.meta.url)('../../js/persona3d.js');
await Promise.all([E.ready, P.pronto3d()]);

const CAMPI = ['rif', 'num', 'di', 'uv', 'tri', 'sotto', 'ossa', 'pesi'], byte = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
const apri = (f) => { const b = fs.readFileSync(f); return P.leggiPezzo(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const testa = (p, altro) => {
  const t = { ...p, ...altro }; for (const k of CAMPI) delete t[k];
  let s = JSON.stringify(t); while ((Buffer.byteLength(s) + 4) % 4) s += ' ';
  const n = Buffer.alloc(4); n.writeUInt32LE(Buffer.byteLength(s)); return Buffer.concat([n, Buffer.from(s)]);
};
/* colonne affiancate: ogni riga ha i numeri di un punto solo, larga un multiplo di 4 */
function righe(quanti, passo, colonne) {
  const r = new Uint8Array(quanti * passo);
  for (const [a, da, largo] of colonne) { const b = byte(a); for (let i = 0; i < quanti; i++) r.set(b.subarray(i * largo, (i + 1) * largo), i * passo + da); }
  return E.encodeVertexBuffer(r, quanti, passo);
}
function stringi(f) {
  const p = apri(f), prima = fs.statSync(f).size;
  if (p.forma) return console.log(f, 'già stretto');
  const punti = righe(p.p, P.PASSO_PUNTO, [[p.rif, 0, 6], [p.num, 6, 12], [p.ossa, 18, 4], [p.pesi, 22, 4]]), divisi = righe(p.n, P.PASSO_DIVISO, [[p.di, 0, 2], [p.uv, 4, 4]]);
  const tri = E.encodeIndexSequence(byte(Uint32Array.from(p.tri)), p.tri.length, 4);
  const fuori = Buffer.concat([testa(p, { forma: 'meshopt1', cp: punti.length, cd: divisi.length, ct: tri.length }), byte(p.sotto), punti, divisi, tri]);
  const q = P.leggiPezzo(fuori.buffer.slice(fuori.byteOffset, fuori.byteOffset + fuori.length));
  for (const k of CAMPI) if (q[k].constructor !== p[k].constructor || Buffer.compare(byte(q[k]), byte(p[k]))) throw new Error(f + ': ' + k + ' cambia, non scrivo');
  fs.writeFileSync(f, fuori); console.log(f, prima >> 10, '->', fuori.length >> 10, 'KB');
}
const [primo, ...altri] = process.argv.slice(2);
if (primo === '--prima') { const p = apri(altri[0]); process.stdout.write(Buffer.concat([testa(p, { forma: undefined, cp: undefined, cd: undefined, ct: undefined }), ...CAMPI.map((k) => byte(p[k]))])); }
else [primo, ...altri].filter(Boolean).forEach(stringi);
