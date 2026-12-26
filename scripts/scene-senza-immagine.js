'use strict';
/* Quali scene della storia non hanno un'immagine loro, e quali immagini si vedono in più scene.
   Uso: node scripts/scene-senza-immagine.js [c01 c02 …] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { carica } = require('./controlla-contenuti.js');

function esamina(scene, img) {
  const usi = new Map(), senza = [];
  for (const s of scene) {
    const file = img.scena(s);
    if (file === 'scena_' + s.id) continue;
    senza.push(s.id);
    const nome = file || 'sfondo dello strato ' + (s.strato || (s.strati || []).join(', ') || '?');
    usi.set(nome, [...(usi.get(nome) || []), s.id]);
  }
  return { totale: scene.length, senza, ripetute: [...usi].filter(([, l]) => l.length > 1).sort((a, b) => b[1].length - a[1].length) };
}

function immagini() {
  const w = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/img.js'), 'utf8'), w);
  return w.SQ_IMG;
}

if (require.main === module) {
  const capitoli = process.argv.slice(2);
  const scene = Object.values(carica().scene).filter((s) => !capitoli.length || capitoli.some((c) => s.id.startsWith(c + '_')));
  const r = esamina(scene, immagini());
  console.log(`${r.totale} scene: ${r.totale - r.senza.length} con un'immagine propria, ${r.senza.length} senza.`);
  console.log('Senza: ' + r.senza.join(' '));
  for (const [nome, l] of r.ripetute) console.log(`Ripetuta ${l.length} volte, ${nome}: ${l.join(' ')}`);
}
module.exports = { esamina, immagini };
