#!/usr/bin/env node
/* Simboli di magie, poteri, condizioni, menu e reperti, da game-icons.net (CC BY 3.0, vedi CREDITS.md).
   Quale simbolo per quale nome: simboli.json. Uso:
     npm pack @iconify-json/game-icons && tar xzf iconify-json-game-icons-*.tgz
     node scripts/icone/genera.js <cartella package>
   Scrive art/icone/<gruppo>/<nome>.svg; i reperti vanno in js/icons.js come o_<id>. Un'icona consegnata da ChatGPT con lo stesso nome la sostituisce. */
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..'), OSSO = '#E4DAC2';
const pacchetto = process.argv[2];
if (!pacchetto) { console.error('serve la cartella del pacchetto @iconify-json/game-icons'); process.exit(1); }
const { icons } = JSON.parse(fs.readFileSync(path.join(pacchetto, 'icons.json'), 'utf8'));
const { reperti, ...gruppi } = require('./simboli.json');
const corpo = (n) => { if (!icons[n]) throw new Error('simbolo inesistente: ' + n); return icons[n].body; };

let n = 0;
for (const [g, voci] of Object.entries(gruppi)) {
  const dir = path.join(R, 'art/icone', g);
  fs.mkdirSync(dir, { recursive: true });
  for (const [nome, simbolo] of Object.entries(voci)) {
    fs.writeFileSync(path.join(dir, nome + '.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="24" height="24">${corpo(simbolo).replace(/currentColor/g, OSSO)}</svg>\n`);
    n++;
  }
}

const f = path.join(R, 'js/icons.js');
let righe = fs.readFileSync(f, 'utf8').split('\n').filter((r) => !/^"o_[rx]_/.test(r));
const nuove = Object.entries(reperti).map(([id, s]) => `"o_${id}":(cls)=>'<svg class="'+(cls||'')+'" viewBox="0 0 512 512" aria-hidden="true" fill="currentColor">${corpo(s)}</svg>',`);
righe.splice(1, 0, ...nuove);
fs.writeFileSync(f, righe.join('\n'));
console.log(`${n} icone in art/icone, ${nuove.length} reperti in js/icons.js`);
