/* Cerca tavole per il «catenaccio» (js/dnd5e/enigmi5e.js, BANCA) e le scrive nel file. Uso: node scripts/enigmi-banca.js [quante per livello]
   Trovarle è lento e sul telefono non si fa: qui si cercano una volta, tutte risolvibili e con la lunghezza giusta. */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const E = require('../js/dnd5e/enigmi5e.js'), C = E.TIPI.catenaccio, N = 6;
const QUANTE = Number(process.argv[2]) || 24, FASCE = [null, [4, 5], [7, 9], [11, 14]], PEZZI = [null, [6, 8], [8, 10], [9, 12]];
const r = E.caso('banca'), tra = (a, b) => a + Math.floor(r() * (b - a + 1));
function tavola(n) {
  const f = [[0, tra(0, 1), 2, 2]];
  for (let t = 0; f.length < n && t < 200; t++) {
    const v = r() < 0.6 ? 1 : 0, l = r() < 0.65 ? 2 : 3, x = tra(0, v ? N - 1 : N - l), y = tra(0, v ? N - l : N - 1);
    if (!v && y === 2) continue; // un ferro sdraiato sulla stessa fila non si sposterebbe mai
    const g = C.piene(f, -1);
    if ([...Array(l).keys()].every((k) => !g[(y + (v ? k : 0)) * N + x + (v ? 0 : k)])) f.push([v, x, y, l]);
  }
  return f;
}
const banca = [null, [], [], []];
for (let giro = 0; banca.slice(1).some((l) => l.length < QUANTE); giro++) {
  const liv = [1, 2, 3].find((l) => banca[l].length < QUANTE), f = tavola(tra(...PEZZI[liv])), s = C.risolvi(f);
  if (!s) continue;
  const l = [1, 2, 3].find((q) => s.passi >= FASCE[q][0] && s.passi <= FASCE[q][1]);
  if (l && banca[l].length < QUANTE) banca[l].push(f.map((q) => q.join('')).join(''));
}
const file = path.join(__dirname, '../js/dnd5e/enigmi5e.js');
fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/const BANCA = \[null, .*?\];/s, `const BANCA = [null, ${banca.slice(1).map((l) => `'${l.join(' ')}'`).join(',\n    ')}];`));
console.log(banca.slice(1).map((l) => l.length).join(' '));
