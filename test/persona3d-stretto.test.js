const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), zlib = require('node:zlib'), { execFileSync } = require('node:child_process');
const P = require('../js/persona3d.js'), PEZZI = path.join(__dirname, '../art/persona3d/pezzi/'), STRUMENTO = path.join(__dirname, '../scripts/personaggi3d/comprimi.mjs');
const leggi = (f) => { const b = fs.readFileSync(f); return P.leggiPezzo(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const CAMPI = ['rif', 'num', 'di', 'uv', 'tri', 'sotto', 'ossa', 'pesi'];

test('un pezzo stretto si rilegge identico, e si può riportare com\'era', async () => {
  await P.pronto3d();
  const casa = fs.mkdtempSync(path.join(os.tmpdir(), 'stretto-'));
  try {
    for (const nome of ['corpo', 'pettorale', 'mirak']) { // corpo e abito (con "sotto"), mostro
      const f = path.join(casa, nome + '.bin');
      fs.writeFileSync(f, execFileSync('node', [STRUMENTO, '--prima', PEZZI + nome + '.bin'], { maxBuffer: 1e8 }));
      const largo = fs.readFileSync(f), prima = leggi(f); assert.equal(prima.forma, undefined);
      execFileSync('node', [STRUMENTO, f]);
      const dopo = leggi(f); assert.equal(dopo.forma, 'meshopt1');
      for (const k of CAMPI) assert.deepEqual(dopo[k], prima[k], nome + ' ' + k);
      for (const k of ['n', 'p', 't', 's', 'scala', 'lato']) assert.deepEqual(dopo[k], prima[k], nome + ' ' + k);
      assert.ok(fs.statSync(f).size < largo.length * 0.6, nome);
      assert.ok(execFileSync('node', [STRUMENTO, '--prima', f], { maxBuffer: 1e8 }).equals(largo), nome + ' torna com\'era');
    }
  } finally { fs.rmSync(casa, { recursive: true }); }
});

test('Mirak nel gioco è stretto e pesa meno di 230 KB con gzip', () => {
  const b = fs.readFileSync(PEZZI + 'mirak.bin');
  assert.match(b.subarray(0, 300).toString('latin1'), /"forma":"meshopt1"/);
  assert.ok(zlib.gzipSync(b).length < 230e3, zlib.gzipSync(b).length + ' byte');
});

test('nel gioco tutti i pezzi sono stretti, tranne il corpo', async () => { await P.pronto3d(); // corpo.bin lo legge anche scripts/personaggi3d/teste.py, che conosce solo il tipo largo
  const larghi = fs.readdirSync(PEZZI).filter((f) => f.endsWith('.bin') && f !== 'corpo.bin' && !leggi(PEZZI + f).forma);
  assert.deepEqual(larghi, [], 'da stringere: node scripts/personaggi3d/comprimi.mjs art/persona3d/pezzi/{' + larghi + '}');
});
