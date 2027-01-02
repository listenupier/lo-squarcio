/* Il Baratro — materiali fotografici dello scontro (accesi con la luce viva; ?materiali=calcolati li spegne). Foto CC0 di Poly Haven, elenco in ASSETS.md,
   scaricate e portate ai toni del gioco da scripts/materiali/scarica.py.
   È l'unico punto che sa da dove vengono le foto: per cambiarle, o per toglierle, basta questo file. Senza foto la luce viva
   torna da sola ai materiali calcolati. */
(function (root) {
  'use strict';
  const VERSIONE = '20261225a';
  const LATO = 512;
  /* il suolo di ogni strato, secondo «pavimento» di scripts/asset/strati.json. suolo: uno o due materiali mescolati a chiazze;
     passo: quante caselle copre una foto; pezze: i due suoli non a chiazze ma a riquadri di tante caselle, come lamiere, assi o tappeti; lastre: quanto si vedono le lastre dipinte sulla mappa; vene: quanta lumite color osso;
     segno: quello che la foto non ha, disegnato da js/luce4.js (marmo, griglia, feltro, polvere) */
  const SUOLI = [
    { suolo: ['rock_tile_floor'], passo: [6.4, 6.4] },
    { suolo: ['monastery_stone_floor'], passo: [6, 6] },
    { suolo: ['mud_forest', 'roots'], passo: [4, 5] },
    { suolo: ['rocky_trail', 'rock_ground'], passo: [3.6, 4.4] },
    { suolo: ['roof_slates_02', 'weathered_planks'], passo: [5, 3], pezze: [4, 2] },
    { suolo: ['rock_04', 'rocky_trail'], passo: [4.4, 3.4], segno: 'polvere' },
    { suolo: ['hessian_230', 'rough_linen'], passo: [1.5, 1.2], pezze: [1.7, 1.3], segno: 'feltro' },
    { suolo: ['aerial_beach_01', 'shell_floor_01'], passo: [5, 3.4] },
    { suolo: ['metal_plate_02', 'metal_plate_02'], passo: [3, 2.3], pezze: [2, 3], segno: 'griglia' },
    { suolo: ['marble_01'], passo: [4.6, 4.6], segno: 'marmo' },
    { suolo: ['mud_cracked_dry_03', 'shell_floor_01'], passo: [4.2, 3.4] },
    { suolo: ['bark_willow', 'rock_face'], passo: [5, 4.2], vene: 0.8 }
  ];
  /* piani della pila: 0 e 1 suolo, 2 muri e oggetti di pietra, 3 legno, 4 ferro, 5 corda e tela */
  const COMUNI = ['broken_wall', 'rough_wood', 'metal_plate_02', 'hessian_230'];
  const attivi = (search) => new URLSearchParams(search || '').get('materiali') !== 'calcolati';
  const pila = (strato, altro) => { const s = (altro || SUOLI[strato] || SUOLI[0]).suolo; return [s[0], s[1] || s[0], ...COMUNI]; };

  const immagine = (nome) => new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = () => no(new Error('materiale non trovato: ' + nome));
    i.src = (nome.includes('/') ? '' : 'art/materiali/') + nome + '.webp?v=' + VERSIONE;
  });
  /* quattro riquadri grigi affiancati → un'immagine sola: r, g pendenza, b ruvidezza, a altezza */
  function ricomponi(quattro, lato) {
    const fuori = new Uint8Array(lato * lato * 4);
    for (let y = 0; y < lato; y++) for (let x = 0; x < lato; x++) for (let k = 0; k < 4; k++) fuori[(y * lato + x) * 4 + k] = quattro[(y * lato * 4 + x + k * lato) * 4];
    return fuori;
  }
  function leggi(img, w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    return g.getImageData(0, 0, w, h).data;
  }
  /* le foto di uno strato, già sulla scheda grafica: { colore, rilievo, passo, due, pezze, lastre, vene, butta } */
  async function carica(THREE, strato, altro) { // altro: un suolo diverso da quello dello strato, stessa forma di SUOLI
    const nomi = pila(strato, altro), unici = [...new Set(nomi)];
    const img = await Promise.all(unici.flatMap((n) => [immagine(n + '-c'), immagine(n + '-r')]));
    const uno = LATO * LATO * 4, colore = new Uint8Array(uno * nomi.length), rilievo = new Uint8Array(uno * nomi.length);
    unici.forEach((n, i) => {
      const c = leggi(img[i * 2], LATO, LATO), r = ricomponi(leggi(img[i * 2 + 1], LATO * 4, LATO), LATO);
      nomi.forEach((m, k) => { if (m === n) { colore.set(c, uno * k); rilievo.set(r, uno * k); } });
    });
    const [a, b] = [colore, rilievo].map((dati) => {
      const t = new THREE.DataArrayTexture(dati, LATO, LATO, nomi.length);
      t.format = THREE.RGBAFormat;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = 4;
      t.needsUpdate = true;
      return t;
    });
    const s = altro || SUOLI[strato] || SUOLI[0];
    return { colore: a, rilievo: b, passo: s.passo, due: s.suolo.length > 1, pezze: s.pezze || null, lastre: s.lastre || 0, vene: s.vene || 0, segno: s.segno || '', butta() { a.dispose(); b.dispose(); } };
  }

  const API = { VERSIONE, LATO, SUOLI, COMUNI, attivi, pila, ricomponi, carica };
  if (typeof module !== 'undefined') module.exports = API;
  else root.SQ_MATERIALI4 = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
